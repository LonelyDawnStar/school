// The arena, gallery and demos share one decoder queue keyed by resolved path.
// A mirror match and simultaneous preloads reuse the same pending operation.
const MotionAssets = (() => {
  "use strict";
  const sharedBase = "assets/shared/";
  const catalog = new Map(), queue = [];
  const priority = ["idle", "run", "normal1", "hurt", "guard", "normal2", "normal3"];
  let active = 0, round = null, warmed = false;

  function register(pack, base, ...groups) {
    const entries = [];
    for (const group of groups) {
      for (const [key, action] of Object.entries(group || {})) {
        if (!action.file) continue; // stage cues are metadata, not images
        // Keep independent effect revisions out of the actor and cut-in cache keys.
        const independentFX = group===pack.fx && !!pack.fxRevision && key!=="ball";
        const revision = independentFX ? pack.fxRevision : pack.version;
        const path = base + action.file, url = path + "?v=" + revision;
        let entry = catalog.get(path);
        if (!entry) {
          const rank = priority.indexOf(key);
          entry = {action, url, cell:pack.cell, rank:rank<0 ? priority.length : rank,
            keepDecoded:independentFX && key==="ultimate",
            ultimate:key==="ultimate" || action.action==="ultimate" ||
              (pack.id==="physical-education" && key==="ball")};
          catalog.set(path, entry);
        } else if (entry.url !== url) throw Error("동작 파일 버전 충돌 " + path);
        entries.push(entry);
      }
    }
    return entries;
  }
  const common = globalThis.CC_MOTION;
  const stage = common ? register(common, sharedBase, common.stage) : [];
  const contacts = common ? register(common, sharedBase, common.fx) : [];
  const bySubject = Roster.map(({id, pack, base, flow}) => {
    // Math draws its own contact effects. Only other subjects need the
    // shared flashes and dust if a failed download needs another attempt.
    const actions = register(pack, base, pack.characters[id], pack.fx);
    return flow ? actions : actions.concat(contacts);
  });

  async function read(entry, attempt) {
    const {action, url, cell} = entry;
    const [w,h] = action.size || cell;
    const width = w * action.cols, height = h * Math.ceil(action.count / action.cols) * (action.variants || 1);
    // A cut-in can evict a decoded WebP before impact. Hold one ready bitmap
    // per large finisher, shared by mirrors and copies. A failed first attempt
    // goes through the normal image retry below on the next pass.
    if (entry.keepDecoded && !attempt && typeof createImageBitmap==="function" &&
        typeof fetch==="function" && typeof globalThis.AbortSignal?.timeout==="function" &&
        globalThis.location?.protocol!=="file:") {
      const response = await fetch(url, {signal:AbortSignal.timeout(30000)});
      if (!response.ok) throw Error("시트 로드 실패");
      const bitmap = await createImageBitmap(await response.blob());
      if (bitmap.width !== width || bitmap.height !== height) {
        bitmap.close();
        throw Error("시트 크기가 매니페스트와 다릅니다");
      }
      entry.image = bitmap;
      return;
    }
    const image = new Image();
    image.decoding = "async";
    let timer;
    try {
      await new Promise((resolve,reject) => {
        image.onload = resolve;
        image.onerror = () => reject(Error("시트 로드 실패"));
        if (typeof setTimeout === "function") timer = setTimeout(() => {
          image.removeAttribute("src");
          reject(Error("시트 로드 시간 초과"));
        }, 30000);
        image.src = attempt ? url + "&retry=" + attempt : url;
      });
      if (image.naturalWidth !== width || image.naturalHeight !== height)
        throw Error("시트 크기가 매니페스트와 다릅니다");
      await image.decode?.();
      entry.image = image;
    } finally {
      if (timer != null) clearTimeout(timer);
      image.onload = image.onerror = null;
    }
  }
  async function decode(entry) {
    for (let i=0; i<2; i++) {
      try {
        await read(entry, entry.attempts || 0);
        return;
      } catch (error) {
        entry.attempts = (entry.attempts || 0) + 1;
        if (i===1) {
          entry.failed = true;
          console.warn("[MOTION]", entry.url, error.message);
        }
      }
    }
  }
  function pump() {
    while (active < 4 && queue.length) {
      const entry = queue.shift();
      active++;
      decode(entry).finally(() => {
        entry.finish();
        entry.finish = null;
        active--;
        pump();
      });
    }
  }
  function request(entry) {
    if (!entry.pending) {
      entry.pending = new Promise(resolve => { entry.finish = resolve; });
      queue.push(entry);
    }
    return entry.pending;
  }
  function enqueue(entries) {
    const jobs = Array.from(entries, request);
    // Switching subjects should not wait for the previous pair's preloads.
    queue.sort((a,b) => Number(entries.has(b))-Number(entries.has(a)) || a.rank-b.rank);
    pump();
    return Promise.all(jobs);
  }
  function load(indices = Roster.keys()) {
    if (warmed || typeof Image === "undefined") return Promise.resolve();
    return enqueue(new Set(stage.concat(...Array.from(indices,k=>bySubject[k]))));
  }
  async function preload(progress) {
    // Each resolved path has one queue slot, including shared stage effects.
    // Keep the bounded decoder queue rather than pinning all sheets as bitmaps.
    let done=0;
    const jobs=Array.from(catalog.values(), entry =>
      request(entry).then(()=>progress(++done/catalog.size)));
    pump();
    await Promise.all(jobs);
    warmed=Array.from(catalog.values()).every(entry=>entry.image);
  }
  function prepareRound(indices, copies=[]) {
    if (typeof Image === "undefined") return;
    if (warmed) return Promise.resolve(true);
    const required = new Set(indices.flatMap(k => bySubject[k]));
    for (const k of copies) for (const entry of bySubject[k]) {
      if (entry.ultimate) required.add(entry);
    }
    const pending = Array.from(required).filter(e=>!e.image);
    round = pending.length ? {pending, total:required.size} : null;
    // A new round or an explicit retry reopens only failed files.
    for (const entry of pending) if (entry.failed) {
      entry.failed = false;
      entry.pending = null;
    }
    const current = round;
    const job = enqueue(required);
    stage.forEach(request);
    pump();
    return job.then(() => {
      if (current !== round) return false;
      if (pending.some(e=>e.failed)) return false;
      round = null;
      return true;
    });
  }
  function get(file, base=sharedBase) {
    const entry = catalog.get(base + file);
    if (!entry) return null;
    if (entry.image) return entry.image;
    if (entry.failed || typeof Image === "undefined") return null;
    // A gallery seek or switch can outrun the preload. Move the visible
    // sheet ahead of background work without starting a second request.
    request(entry);
    const index = queue.indexOf(entry);
    if (index > 0) queue.unshift(queue.splice(index, 1)[0]);
    pump();
    return null;
  }
  function failed(file,base=sharedBase) {
    const entry = catalog.get(base + file);
    return !entry || !!entry.failed;
  }
  return {get,load,preload,failed,prepareRound,
    get waiting() { return !!round; },
    get error() { return !!round?.pending.some(e=>e.failed); },
    get progress() {
      return round ? 1-round.pending.filter(e=>!e.image).length/round.total : 1;
    },
  };
})();
