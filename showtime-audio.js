// SHOWTIME one-shot effects. The cinema owns its own MP4 and score.
globalThis.ShowtimeAudio = (() => {
  "use strict";
  const voices = new Map();
  function files(k){
    const pack=Roster[k]?.pack;
    return pack?.showtime?.audio || pack?.heritage?.audio;
  }
  function warm(k, name){
    const subject = Roster[k], file = files(k)?.[name];
    if (!file || typeof Audio !== "function") return;
    const revision=subject.pack.heritage?.audioRevision?.[name] || (subject.id==="art" || (subject.id==="music" && name!=="skill2") ? subject.pack.fxRevision : undefined);
    const url = subject.base + file + (revision ? "?v="+revision : "");
    if (!voices.has(url)){
      const clip = new Audio();
      clip.preload = "auto";
      clip.volume = .62;
      clip.src = url;
      voices.set(url, [clip]);
    }
    return voices.get(url);
  }
  function prepare(indices){
    for(const k of new Set(indices))
      for(const name of Object.keys(files(k) || {})) warm(k,name);
  }
  function play(k, name){
    if(!name || !sound || mode === "demo" || mode === "gallery") return;
    const pair = warm(k,name);
    if(!pair) return;
    let clip = pair.find(v => v.paused || v.ended);
    if(!clip && pair.length < 2){
      clip = new Audio(pair[0].src);
      clip.volume = .62;
      pair.push(clip);
    }
    if(!clip) clip = pair[0];
    try {
      clip.currentTime = 0;
      clip.play()?.catch(()=>{});
    } catch {} // Unsupported OGG playback must never stop the round.
  }
  function stop(){
    for(const pair of voices.values()) for(const v of pair) v.pause();
  }
  return Object.freeze({prepare,prepareMove(k,name){warm(k,name);},play,stop});
})();
