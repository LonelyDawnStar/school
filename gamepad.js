// Read the two supported controller layouts once per animation frame.
// The device index may be sparse. A player's slot stays fixed during play.
const Pad = (() => {
  const touch=globalThis.Tablet?.enabled ? Tablet : null;
  const slots = [null, null];
  const confirmed = [false, false];
  // Timed independently of the render rate. Each pair consumes two fresh
  // horizontal presses with a neutral sample in between.
  const doubleTapMs = 250;
  const firstTap = [null, null];
  const releaseGuard = [false,false], releaseUp = [false,false];
  const heldAt = Array.from({ length: 2 }, () => new Map());
  const lost = new Set();
  let error = "",
    incompatible = false,
    suspended = false;
  let hardPause = false,
    waitForRelease = [false, false];
  const labels = [
    "A",
    "B",
    "X",
    "Y",
    "LB",
    "RB",
    "LT",
    "RT",
    "View",
    "Menu",
    "LS",
    "RS",
    "Up",
    "Down",
    "Left",
    "Right",
  ];
  // DHU-4500D, USB fdff:5710. Slots in each array follow the measured
  // browser order 0..7 = physical 1..7 and SELECT. Keep edge detection in
  // that raw order so holding a button across a screen change never re-fires it.
  const arcade = {
    fight: ["Dash", "LT", "LB", "RT", "X", "Y", "B", "Menu"],
    menu: ["A", "B", "View", "Y", null, null, "RB", "Menu"],
    gallery: ["A", "B", "LB", "RB", "LT", "RT", "Y", "X"],
    help: [null, null, null, null, "X", "RB", "LB", "B"],
  };
  // Keep the same physical key indices across screens. The pad adapter
  // handles button edges, release after cut-ins, dash pairs and lockouts.
  const keyboard = {index:-1,id:"Keyboard",axes:[0,0],buttons:Array(16).fill(0)};
  const keys = ["Enter","KeyL","KeyJ","KeyK","KeyQ","KeyE","KeyI","KeyU",
    "KeyM","Escape","Space","KeyF","KeyW","KeyS","KeyA","KeyD"];
  // Indices 12–15 are the standard D-pad, so running and double taps
  // use exactly the same direction sampling as the physical controller.
  const navigation = ["Up","Down","Left","Right"];
  const keyboardMenu = ["A","B","A","Y","LB","RB","LT","RT","View","B",null,"X",...navigation];
  const keyboardFight = [null,"B","X","Y","LB",null,null,"RT","View","Menu","Dash",null,
    "A","LT","Left","Right"];
  const keyboardHelp = keyboardMenu.slice();
  keyboardHelp[2] = "X";
  const keyNames = {A:"J",B:"L",X:"F",Y:"K",LB:"Q",RB:"E",LT:"I",RT:"U",View:"M",Menu:"Esc"};
  const fightNames = {A:"W",LT:"S",X:"J",Y:"K",B:"L",RT:"U",LB:"Q",Menu:"Esc"};
  const heldKeys = new Set(), pressedKeys = new Set();
  const usingKeyboard = () => slots[0]?.index === keyboard.index;
  function useKeyboard() {
    if (touch) return false;
    if (usingKeyboard()) return true;
    if (count() || !(Festival.watching ||
        ["home","cpu","select","help","gallery","demo","booth"].includes(mode))) return false;
    slots[0] = snapshot(keyboard);
    menuPlayer = 0;
    return true;
  }
  function clearKeyboard() {
    heldKeys.clear();
    pressedKeys.clear();
    keyboard.buttons.fill(0);
  }
  window.addEventListener("keydown", e => {
    const n = keys.indexOf(e.code);
    if (n < 0 || e.ctrlKey || e.metaKey || e.altKey || suspended || document.hidden) return;
    if (!useKeyboard()) return;
    e.preventDefault();
    if (e.repeat || heldKeys.has(n)) return;
    audio(true);
    heldKeys.add(n);
    // A quick press and release between two animation frames still counts.
    pressedKeys.add(n);
  });
  window.addEventListener("keyup", e => heldKeys.delete(keys.indexOf(e.code)));
  const isDahoon = (p) =>
    p.buttons?.length === 8 && p.axes?.length >= 2 &&
    /dahoon|dhu[ -]?4500d|fdff.*5710/i.test(p.id);
  const usable = (p) =>
    p && p.connected !== false && (isDahoon(p) ||
    (p.buttons?.length >= 16 && p.axes?.length >= 2 &&
      (p.mapping === "standard" ||
        (!p.mapping && /xbox|xinput|x-box/i.test(p.id)))));
  const present = (i) => !!slots[i];
  const count = () => Number(present(0)) + Number(present(1));
  const axes = (i) => slots[i]?.axes || [0, 0];
  const down = (i, n) => !!slots[i]?.buttons[n];
  const required = () => Festival.watching || present(0) && (practice || ArcadeAI.active || present(1));
  const active = () => mode === "fight" || mode === "intro";
  const missing = () =>
    !present(0) ? "1P" : !practice && !ArcadeAI.active && !present(1) ? "2P" : "";
  const status = () =>
    error ||
    (incompatible && count() < 2
      ? "다훈 DHU-4500D 또는 Xbox 호환 패드를 연결해 주세요"
      : "");
  let menuPlayer = 0;
  const stickUI = (i = menuPlayer) => slots[i]?.stick ?? slots[1-i]?.stick ?? true;
  const mixed = () => count() === 2 && stickUI(0) !== stickUI(1);
  function key(code, i = menuPlayer, context = "menu") {
    if (usingKeyboard() && i===0) {
      const map = context==="fight" ? fightNames : keyNames;
      return map[code] || code;
    }
    if (!stickUI(i)) return code;
    const raw = arcade[context].indexOf(code);
    return raw === 7 ? "SELECT" : raw < 0 ? code : String(raw + 1);
  }
  const direction = (value, prev) => value > (prev ? 0.34 : 0.56);
  function snapshot(p, old) {
    const stick = isDahoon(p);
    const a = [0, 1].map((i) => clamp(Number(p.axes[i]) || 0, -1, 1));
    const buttons = labels.map((name, index) => {
      const b = p.buttons[index];
      const value = typeof b === "number" ? b : Number(b?.value || 0);
      if (!stick && (index === 6 || index === 7))
        return value > (old?.buttons[index] ? 0.28 : 0.54) ||
          (!!b?.pressed && !value);
      return b?.pressed === true || value > 0.5;
    });
    const [x, y] = a;
    const nav = buttons.slice();
    if (Math.abs(x) > Math.abs(y)) {
      nav[14] ||= direction(-x, old?.nav[14]);
      nav[15] ||= direction(x, old?.nav[15]);
    } else {
      nav[12] ||= direction(-y, old?.nav[12]);
      nav[13] ||= direction(y, old?.nav[13]);
    }
    const dx = Number(buttons[15]) - Number(buttons[14]);
    const dpad = buttons[14] || buttons[15];
    const analog = Math.abs(x) > (old?.move && !old.dpad ? 0.18 : 0.24);
    const move = stick ? (Math.abs(x) > 0.5 ? Math.sign(x) : 0)
      : dpad ? dx : analog ? Math.sign(x) : 0;
    const vertical = buttons[12] || buttons[13] || Math.abs(y) > 0.5;
    const horizontalPress = move && old?.move === 0 && !old.vertical;
    const guard = p === keyboard ? buttons[13] : stick ? buttons[arcade.fight.indexOf("LT")] || y > 0.5 : buttons[6];
    return { index: p.index, id: p.id, stick, axes: a, buttons, nav, dpad, move, vertical, horizontalPress, guard };
  }
  function dashPressed(i, state, now, actions) {
    const p = players[i];
    if (state.vertical || state.guard || p.y || p.stun || p.lock>Combat12.rules.dashBuffer ||
        p.arc || p.dash || p.stepTime || actions.has("A") ||
        actions.has("X") || actions.has("Y") || actions.has("B")) {
      firstTap[i] = null;
      return false;
    }
    // Button 1 is a single edge, including at neutral. It also consumes
    // any partial double-tap so the next direction starts a fresh pair.
    if (actions.has("Dash")) {
      firstTap[i] = null;
      return true;
    }
    const prev = firstTap[i];
    if (prev && (now - prev.time > doubleTapMs || (state.move && prev.dir !== state.move)))
      firstTap[i] = null;
    if (!state.horizontalPress) return false;
    if (firstTap[i]) {
      firstTap[i] = null;
      return true;
    }
    firstTap[i] = { dir: state.move, time: now };
    return false;
  }
  function getDevices() {
    if(touch)return [touch.poll()];
    let raw = [];
    error = "";
    if (!navigator.getGamepads)
      error = "패드를 읽을 수 없어요. Chrome이나 Edge에서 게임 링크를 여세요";
    else
      try {
        raw = Array.from(navigator.getGamepads()).filter(
          (p) => p && p.connected !== false,
        );
      } catch {
        error =
          "패드 접근이 차단됐어요. 게임 링크를 새 탭에서 여세요";
      }
    incompatible = raw.some((p) => !usable(p));
    return raw.filter(usable);
  }
  function clearMotion() {
    touch?.clear();
    held.clear();
    taps.clear();
    for (let i = 0; i < 2; i++) {
      firstTap[i] = null;
      if (slots[i]?.move || slots[i]?.guard) waitForRelease[i] = true;
    }
  }
  function interrupt() {
    if(Festival.watching)return change("home");
    if(mode==="select" || mode==="cpu")Pick.suspend();
    clearMotion();
    if (active()) {introPaused=mode==="intro";change("pause");}
    else if (mode === "cut") hardPause = true;
  }
  function resume() {
    if (!required() || suspended) return;
    clearMotion();
    change(introPaused?"intro":"fight");
  }
  let afterCut=false, introPaused=false;
  function onChange(m) {
    touch?.changeScreen(m);
    heldAt.forEach((t) => t.clear());
    firstTap.fill(null);
    if (m === "intro" || m === "home") {
      introPaused=false;
      releaseGuard.fill(false);
      releaseUp.fill(false);
    }
    if (afterCut && m === "fight" && !suspended && !hardPause && required()) {
      // A player already leaning on the stick can move on the first playable tick.
      waitForRelease.fill(false);
    }
    afterCut=m==="cut";
    if (m === "cpu") menuPlayer=0;
    if (m === "help") {
      guideStick = null;
      guideScience = guideHeritage = false;
    }
    if (m === "select" || m === "home") confirmed.fill(false);
    if (m === "home" || m === "intro") hardPause = false;
    if (m === "cut" || m === "pause" || m === "home" || m === "intro")
      clearMotion();
  }
  function canContinue() {
    if (mode === "fight" && (hardPause || !required() || suspended)) {
      hardPause = false;
      interrupt();
    }
  }
  function sample(now) {
    const devices = getDevices();
    if (usingKeyboard()) {
      if (devices.length && ["home","cpu","select"].includes(mode) && !Festival.watching) {
        clearKeyboard();
      } else {
        // Do not replace a player or add a practice partner mid-match.
        keyboard.buttons = keys.map((_,n) => +(heldKeys.has(n) || pressedKeys.has(n)));
        devices.splice(0, devices.length, keyboard);
        error = "";
        incompatible = false;
      }
    }
    const actions = [new Set(), new Set()];
    let interrupted = false;
    for (let i = 0; i < 2; i++) {
      const old = slots[i];
      if (!old) continue;
      if (
        lost.has(old.index) ||
        !devices.some((p) => p.index === old.index && p.id === old.id)
      ) {
        if (!ArcadeAI.cpu(i) && players[i]) clearCommands(players[i]);
        slots[i] = null;
        firstTap[i] = null;
        confirmed[i] = false;
        heldAt[i].clear();
        waitForRelease[i] = releaseGuard[i] = releaseUp[i] = false;
        if (i === 0 || (!practice && !ArcadeAI.active)) interrupted = true;
      }
    }
    lost.clear();
    if (interrupted && !Festival.watching) interrupt();
    let activity=false;
    // On the title screen a lone controller can start solo practice.
    if ((mode === "home" || mode === "cpu") && !slots[0] && slots[1] && devices.length === 1) {
      slots[0] = slots[1];
      slots[1] = null;
      heldAt.forEach((t) => t.clear());
    }
    const free = devices.filter(
      (p) => !slots.some((s) => s?.index === p.index),
    );
    for (let i = 0; i < 2; i++) {
      const prev = slots[i];
      const p = prev
        ? devices.find((p) => p.index === prev.index)
        : free.shift();
      if (!p) continue;
      if(touch && prev){
        if(p.resetTap){firstTap[i]=null;p.resetTap=false;}
        for(const n of touch.edges){
          prev.nav[n]=false;
          if(n===14 || n===15)prev.move=0;
        }
        touch.edges.clear();
      }
      if (p === keyboard) {
        // Include a fresh edge even if the intervening keyup missed a frame.
        for (const n of pressedKeys) {
          prev.nav[n] = false;
          if (n===14 || n===15) prev.move = 0;
        }
        pressedKeys.clear();
      }
      const state = (slots[i] = snapshot(p, prev));
      // A partial stick movement can already run or guard, even before it
      // reaches the menu's higher threshold. Consume it as a wake-up only.
      if (state.nav.some((on, n) => on && !prev?.nav[n]) ||
          (state.move && state.move !== prev?.move) ||
          (state.vertical && !prev?.vertical)) activity = true;
      // Latch held controls even on the final cinematic frame. A stalled
      // display can skip the whole window. Track raw Up independently of
      // horizontal dominance so a diagonal cannot re-trigger a jump.
      const restricted = mode === "cut" || mode === "intro" || mode === "fight" && MotionAssets.waiting;
      releaseGuard[i] = state.guard && (restricted || releaseGuard[i]);
      releaseUp[i] = state.stick && (restricted || releaseUp[i]) &&
        direction(-state.axes[1], releaseUp[i]);
      if (!prev) {
        // A first press can wake the browser. It must not start a match.
        waitForRelease[i] = !!(state.move || state.guard);
        continue;
      }
      if (!state.move && !state.guard) waitForRelease[i] = false;
      if (ArcadeAI.cpu(i)) continue;
      const context = mode === "fight" || mode === "gallery" || mode === "help" ? mode : "menu";
      const layout = p === keyboard
        ? (context==="fight" ? keyboardFight : context==="help" ? keyboardHelp : keyboardMenu)
        : state.stick ? arcade[context] : labels;
      for (let n = 0; n < labels.length; n++) {
        const code = n < layout.length ? layout[n] : labels[n];
        if (!state.nav[n] || !code) {
          heldAt[i].delete(n);
          continue;
        }
        if (!prev.nav[n]) {
          actions[i].add(code);
          heldAt[i].set(n, now + 385);
        } else if (
          (mode === "home" || mode === "pause" || mode === "gallery") &&
          (n === 12 ||
            n === 13 ||
            (mode === "gallery" && (code === "LT" || code === "RT"))) &&
          now >= heldAt[i].get(n)
        ) {
          actions[i].add(code);
          heldAt[i].set(n, now + (code === "LT" || code === "RT" ? 72 : 155));
        }
      }
      if (actions[i].size && mode !== "fight" && mode !== "cut") menuPlayer = i;
    }
    // A blurred window can keep receiving animation frames on a second display.
    if (activity || (suspended && mode === "home")) Festival.touch(now);
    if(Festival.watching){
      if(activity || suspended || document.hidden)change("home");
      return;
    }
    if (active() && !required()) interrupt();
    if (
      suspended ||
      document.hidden ||
      mode === "loading" ||
      mode === "cut" ||
      mode === "end"
    ) {
      clearMotion();
      return;
    }
    if (mode === "fight" && hardPause) {
      canContinue();
      return;
    }
    if (actions.some((a) => a.size)) audio();
    if (actions.some((a) => a.has("View"))) toggleSound();
    if (active() && MotionAssets.error) {
      if (actions.some(a=>a.has(mode==="fight"?"X":"A"))) return prepareGraphics();
      if (actions.some(a=>a.has("B"))) return change("home");
    }
    if ((mode==="select" || mode==="cpu") && actions.some(a=>a.has("RB"))) {
      Pick.cycleTime();
    }
    if (mode === "fight") {
      // Only the DHU maps SELECT to Menu. Keep other inputs from the same frame.
      if (actions.some((a, i) => a.has("Menu") && !(Festival.settings.enabled && slots[i]?.stick))) {
        interrupt();
        return;
      }
      if (practice && actions.some((a) => a.has("LB"))) {
        for (let i = 0; i < 2; i++)
          if (actions[i].has("LB")) {
            selected[i] = nextSubject(selected[i]);
            if (!present(1)) selected[1] = nextSubject(selected[0]);
          }
        startRound();
        change("fight");
        return;
      }
      if (MotionAssets.waiting) return clearMotion();
      held.clear();
      for (let i = 0; i < 2; i++) {
        const s = slots[i],
          a = actions[i],
          k = controls[i];
        if (!s || ArcadeAI.cpu(i)) continue;
        if (!waitForRelease[i] && s.move) held.add(s.move < 0 ? k.left : k.right);
        // Button edges are sampled throughout the lock. A held skill must
        // be released before it can fire, and must not swallow a dash.
        if (Combat12.skillsLocked) {
          a.delete("Y");
          a.delete("B");
          a.delete("RT");
        }
        if (!waitForRelease[i]) {
          if (s.guard && !releaseGuard[i]) held.add(k.guard);
          if (dashPressed(i, s, now, a)) taps.add(k.step);
        }
        if (a.has("A") || (s.stick && !releaseUp[i] && a.has("Up"))) taps.add(k.jump);
        if (a.has("RT")) taps.add(k.ult);
        if (a.has("X")) taps.add(k.hit);
        if (a.has("Y")) taps.add(k.skill1);
        if (a.has("B")) taps.add(k.skill2);
      }
    } else if (mode === "select") {
      for (let i = 0; i < 2; i++) {
        const a = actions[i];
        if (a.has("B")) {
          if (confirmed[i]) Pick.toggle(i);
          else {
            change("home");
            return;
          }
        } else if (!confirmed[i]) {
          const dx=+a.has("Right")- +a.has("Left"),dy=+a.has("Down")- +a.has("Up");
          if(dx)Pick.cycle(i,dx);
          else if(dy)Pick.vertical(i,dy);
          if(a.has("A"))Pick.toggle(i);
        }
      }
      Pick.begin();
    } else if (mode === "intro") {
      // Menu confirm is edge-triggered here, never the fight binding.
      if(actions.some(a=>a.has("A")))Battle.skip(now);
    } else {
      // Merge menu actions only. An input cannot cross a screen transition.
      menuInput(new Set([...actions[0], ...actions[1]]));
    }
    if(mode==="select" || mode==="cpu")Pick.tick(now);
  }
  window.addEventListener("gamepaddisconnected", (e) => {
    if (e.gamepad) lost.add(e.gamepad.index);
  });
  window.addEventListener("blur", () => {
    clearKeyboard();
    suspended = true;
    interrupt();
  });
  window.addEventListener("focus", () => {
    suspended = false;
    if (mode === "home") Festival.touch();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { clearKeyboard(); interrupt(); }
  });
  if(touch)slots[0]=snapshot(touch.device);
  return {
    sample,
    usingKeyboard,
    useKeyboard,
    stickUI,
    mixed,
    key,
    axes,
    down,
    count,
    present,
    status,
    confirmed,
    required,
    missing,
    onChange,
    resume,
    canContinue,
  };
})();
