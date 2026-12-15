// The arena, gallery and demos share one decoder queue keyed by resolved path.
// A mirror match and simultaneous preloads reuse the same pending operation.
const MotionAssets = (() => {
  "use strict";
  const sharedBase = "assets/shared/";
  const catalog = new Map(), queue = [];
  const priority = ["idle", "run", "normal1", "hurt", "guard", "normal2", "normal3"];
  let active = 0;

  function register(pack, base, ...groups) {
    const entries = [];
    for (const group of groups) {
      for (const [key, action] of Object.entries(group || {})) {
        if (!action.file) continue; // stage cues are metadata, not images
        const path = base + action.file, url = path + "?v=" + pack.version;
        let entry = catalog.get(path);
        if (!entry) {
          const rank = priority.indexOf(key);
          entry = {action, url, cell:pack.cell, rank:rank<0 ? priority.length : rank};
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
    // Math draws its own contact effects. Decode shared flashes and dust
    // only when a subject using those images joins the match.
    const actions = register(pack, base, pack.characters[id], pack.fx);
    return flow ? actions : actions.concat(contacts);
  });

  async function decode(entry) {
    const {action, url, cell} = entry;
    const image = new Image();
    image.decoding = "async";
    try {
      await new Promise((resolve,reject) => {
        image.onload = resolve;
        image.onerror = () => reject(Error("시트 로드 실패"));
        image.src = url;
      });
      const [w,h] = action.size || cell;
      if (image.naturalWidth !== w * action.cols ||
          image.naturalHeight !== h * Math.ceil(action.count / action.cols))
        throw Error("시트 크기가 매니페스트와 다릅니다");
      await image.decode?.();
      entry.image = image;
    } catch (error) {
      entry.failed = true;
      console.warn("[MOTION]", url, error.message);
    } finally {
      image.onload = image.onerror = null;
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
  function load(indices = Roster.keys()) {
    if (typeof Image === "undefined") return Promise.resolve();
    const jobs = new Set(stage.map(request));
    for (const k of indices) for (const entry of bySubject[k]) jobs.add(request(entry));
    queue.sort((a,b) => a.rank - b.rank);
    pump();
    return Promise.all(jobs);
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
  return {get,load,failed};
})();
