// A sheet is shared by the arena, demo and gallery, even in a mirror match.
// Preload only active subjects and shared effects. The gallery can also ask
// for a single sheet directly. File names are relative to each pack's base.
const MotionAssets = (() => {
  const catalog = new Map(), bySubject = [], queue = [];
  const priority = ["idle", "run", "normal1", "hurt", "guard", "normal2", "normal3"];
  let active = 0;
  function register({pack,base}, id, entries, fallbacks, standby = false) {
    if (!pack || !globalThis.CCMotion) return;
    for (const group of [pack.characters[id],pack.fx,pack.stage]) {
      for (const [key, action] of Object.entries(group || {})) {
        if (!action.file || (action.character && action.character !== id)) continue;
        // Different add-ons may both provide e.g. fx/wave.webp.
        const path = base + action.file, url = path + "?v=" + pack.version;
        let entry = catalog.get(path);
        if (!entry) {
          const rank = priority.indexOf(key);
          entry = {action, url, cell:pack.cell, rank:rank<0 ? priority.length : rank};
          catalog.set(path,entry);
        } else if (entry.url !== url) throw Error("동작 파일 버전 충돌 " + path);
        if (group === pack.characters[id]) {
          // The arena still uses shared effects from the original pack.
          // Only fetch its character sheets if the replacement fails.
          if (standby) {
            fallbacks.set(key, entry);
            continue;
          }
          entry.fallback = fallbacks.get(key);
        }
        entries.push(entry);
      }
    }
  }
  for (const subject of Roster) {
    const entries = [], fallbacks = new Map();
    bySubject.push(entries);
    if (subject.legacy) register(subject.legacy, subject.id, entries, fallbacks, true);
    register(subject, subject.id, entries, fallbacks);
  }

  async function decode(entry) {
    const {action,url,cell} = entry;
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
      console.warn("[MOTION]", action.file, error.message);
    }
  }
  function pump() {
    while (active < 4 && queue.length) {
      const entry = queue.shift();
      active++;
      decode(entry).finally(() => {
        // Chain the backup promise without occupying a decoder while it waits.
        entry.finish(entry.failed && entry.fallback ? request(entry.fallback) : undefined);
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
    const jobs = new Set();
    for (const k of indices) for (const entry of bySubject[k]) jobs.add(request(entry));
    queue.sort((a,b) => a.rank - b.rank);
    pump();
    return Promise.all(jobs);
  }
  function get(file, base="assets/motion06/") {
    const entry = catalog.get(base + file);
    if (!entry) return null;
    if (!entry.pending && typeof Image !== "undefined") {
      request(entry);
      pump();
    }
    return entry.image || null;
  }
  function failed(file,base="assets/motion06/") {
    const entry = catalog.get(base + file);
    return !entry || !!entry.failed;
  }
  return {get,load,failed};
})();
