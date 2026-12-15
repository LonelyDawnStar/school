// One HTMLImageElement per sheet, shared by the arena, demos and art room.
// Don't block entry to the menus on an optional download or decode.
const MotionAssets = (() => {
  if (!globalThis.CC_MOTION || !globalThis.CCMotion) {
    console.warn("[MOTION] 동작 데이터를 읽지 못해 이전 그래픽을 사용합니다.");
    return { label: "v0.5   IMPACT", get: () => null, load: async () => {} };
  }
  const { version, characters, fx, stage, cell } = CC_MOTION;
  const sheets = new Map();
  const catalog = [...Object.values(characters), fx, stage];
  const queue = catalog.flatMap(group => Object.values(group)).filter(a => a.file);
  const priority = ["idle", "run", "normal1", "hurt", "guard", "normal2", "normal3"];
  const rank = a => {
    const index = priority.indexOf(a.file.split("/").pop().split(".")[0]);
    return index < 0 ? priority.length : index;
  };
  queue.sort((a, b) => rank(a) - rank(b));
  let loading;

  async function worker() {
    while (queue.length) {
      const action = queue.shift();
      const image = new Image();
      image.decoding = "async";
      try {
        await new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = () => reject(new Error("시트 로드 실패"));
          image.src = "assets/motion06/" + action.file + "?v=" + version;
        });
        const [w, h] = action.size || cell;
        if (image.naturalWidth !== w * action.cols ||
            image.naturalHeight !== h * Math.ceil(action.count / action.cols))
          throw new Error("시트 크기가 매니페스트와 다릅니다");
        await image.decode?.();
        sheets.set(action.file, image);
      } catch (error) {
        console.warn("[MOTION]", action.file, error.message);
      }
    }
  }
  return {
    label: "v" + version.replace(/\.0$/, "") + "   MOTION",
    get: file => sheets.get(file) || null,
    load: () => loading ??= Promise.all(Array.from({ length: 4 }, worker)),
  };
})();
