// k indexes this list. i indexes the two controller slots, never the subjects.
// Keep the legacy indices stable for the original sprite and cut-in archives.
const optionalSubjectArt = new Set();
const Roster = (() => {
  const subjects = [];
  const ids = new Set();
  function add(entry) {
    if (!entry.id || ids.has(entry.id)) throw new Error("과목 ID 중복 또는 누락 " + entry.id);
    ids.add(entry.id);
    subjects.push(Object.freeze({...entry, skills:Object.freeze(entry.skills)}));
  }
  function registerArt(k, base, menu, iconRenderer) {
    const images = {portrait:menu.portrait, hud:menu.hud, design:menu.model,
      splash:menu.splash, normal:menu.normalIcon};
    for (const [name, file] of Object.entries(images)) {
      if (!file) continue;
      sources[name+k] = base + file;
      optionalSubjectArt.add(name+k);
    }
    if (iconRenderer) return;
    menu.icons?.forEach((file, i) => {
      const key = "skill" + k + "_" + i;
      sources[key] = base + file;
      optionalSubjectArt.add(key);
    });
  }

  // Keep the original roster identity, controls and skill definitions. The
  // replacement is visual only and can fall back to the matching old sheets.
  function addMath(entry) {
    const k = subjects.length, {id} = entry;
    const legacy = {pack:globalThis.CC_MOTION, base:"assets/motion06/", ...movies[k]};
    const pack = globalThis.CC_FLOW11, base = "assets/flow11/";
    const menu = pack?.menu?.[id], cut = pack?.cut?.subjects?.[id];
    if (!pack?.characters?.[id] || !menu || !cut || !globalThis.FlowFX)
      return add({...entry, ...legacy});
    sources["legacyDesign"+k] = sources["design"+k];
    optionalSubjectArt.add("legacyDesign"+k);
    registerArt(k, base, menu);
    add({...entry, pack, base, legacy, flow:true,
      movie:base + cut.video, score:base + cut.fallbackSound,
      cutRenderer:globalThis.FlowCut, fxRenderer:globalThis.FlowFX});
  }
  addMath({
    id:"calculus", name:"미적분", color:"#16e8ff",
    skills:["포물선 베기","접선 돌진"], ultimate:"정적분",
    tip:"포물선으로 뛰어올라 접선으로 돌진하기",
    portrait:{image:"vCalc", anchor:.62, left:false, face:[607,25,580,414], design:[1246,34,323,236]},
  });
  addMath({
    id:"statistics", name:"확률과 통계", color:"#ff42a1",
    skills:["산점도","히스토그램"], ultimate:"이항분포",
    tip:"산점도로 견제하고 히스토그램으로 밀어내기",
    portrait:{image:"vStat", anchor:.49, left:true, face:[427,30,580,414], design:[1190,39,309,228]},
  });

  // Add-on portraits and films use paths relative to the pack, not the page.
  function addPack(bundle, subjectsById) {
    const {pack,base} = bundle;
    if (!pack) return;
    for (const [id, theme] of Object.entries(subjectsById)) {
      const menu = pack.menu[id], cut = pack.cut.subjects[id];
      if (!pack.characters[id] || !menu || !cut || menu.labels.length !== 4)
        throw new Error("과목 데이터 누락 " + id);
      const k = subjects.length;
      add({
        ...bundle, ...theme, id, portrait:null, name:menu.name,
        skills:menu.labels.slice(1,3), ultimate:menu.labels[3],
        movie:base + cut.video, score:base + cut.fallbackSound,
      });
      registerArt(k, base, menu, bundle.iconRenderer);
    }
  }
  addPack({
    pack:globalThis.CC_DUO10, base:"assets/duo10/",
    cutRenderer:globalThis.DuoCut, iconRenderer:globalThis.DuoIcons, fxRenderer:globalThis.DuoFX,
  }, {
    literature: {color:"#ffce42", tip:"후렴구로 견제하고 행갈이로 물러나기"},
    "speech-language": {color:"#3ae2cd", tip:"호명으로 끌어당기고 반론으로 받아치기"},
  });
  return Object.freeze(subjects);
})();

function subjectIndex(id) {
  return Roster.findIndex(s => s.id === id);
}
function nextSubject(k, delta=1) {
  return ((k + delta) % Roster.length + Roster.length) % Roster.length;
}
