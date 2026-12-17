// Register one manifest per subject in index.html. Controller slots index the
// roster, while artwork and combat profiles use the stable subject ID.
const sources = {
  vLogo: "assets/shared/logo.webp",
  vTitle: "assets/shared/title.webp",
  vStage: "assets/shared/arena.webp",
  crowd: "assets/shared/crowd.webp",
  playhouse: "assets/characters/theater/cut/stage.webp",
  curtainScore: "assets/characters/theater/curtain-score.webp",
  stageCurtain: "assets/characters/theater/curtain.webp",
};
const Roster = (() => {
  const renderers = new Map([
    ["newClass", {cutRenderer:globalThis.NewCut, iconRenderer:NewIcons, fxRenderer:NewFX}],
    ["math", {flow:true, cutRenderer:FlowCut, fxRenderer:FlowFX}],
    ["language", {cutRenderer:DuoCut, iconRenderer:DuoIcons, fxRenderer:DuoFX}],
    ["science", {cutRenderer:ScienceCut, fxRenderer:DuoFX}],
    ["heritage", {cutRenderer:HeritageCut, fxRenderer:DuoFX}],
    ["showtime", {cutRenderer:ShowtimeCut, fxRenderer:DuoFX}],
  ]);
  const ids = new Set();
  function register(pack, k) {
    const {id, placement, color, tip, style} = pack;
    const menu = pack.menu[id], cut = pack.cut.subjects[id];
    const renderer = renderers.get(style);
    if (!id || ids.has(id)) throw Error("과목 ID 중복 또는 누락 " + id);
    if (!pack.characters[id] || !renderer || !menu || !cut || menu.labels.length !== 4)
      throw Error("과목 데이터 누락 " + id);
    ids.add(id);
    const base = "assets/characters/" + id + "/";
    for (const name of ["portrait", "hud", "splash", "model"]) {
      sources[(name === "model" ? "design" : name) + k] = base + menu[name];
    }
    if (!renderer.iconRenderer) {
      sources["normal" + k] = base + menu.normalIcon;
      menu.icons.forEach((file, i) => { sources["skill" + k + "_" + i] = base + file; });
      // Era zero shares the normal skill icon and its decoded bitmap.
      pack.heritage?.eraIcons?.forEach((file, i)=>{
        if(i)sources["era"+k+"_"+i]=base+file;
      });
      pack.heritage?.eraUltIcons?.forEach((file, i)=>{
        if(i)sources["eraUlt"+k+"_"+i]=base+file;
      });
    }
    return Object.freeze({
      id, pack, base, color, tip, placement, ...renderer,
      name:menu.name, skills:Object.freeze(menu.labels.slice(1,3)), ultimate:menu.labels[3],
      movie:base + cut.video, score:base + cut.fallbackSound,
    });
  }
  return Object.freeze(globalThis.CharacterPacks.map(register));
})();

for (const subject of Roster) {
  ScienceArt.registerSources(sources,subject);
  // The gallery uses the transparent reaction icons on its own plates.
  for (const icon of subject.pack.science?.icons || []) {
    if (icon.key.length>1) sources["sci_"+subject.id+"_glyph_"+icon.id]=subject.base+icon.glyph;
  }
}

function subjectIndex(id) {
  return Roster.findIndex(s => s.id === id);
}
function nextSubject(k, delta=1) {
  return ((k + delta) % Roster.length + Roster.length) % Roster.length;
}
