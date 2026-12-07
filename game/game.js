/* 输入、可恢复的谜题状态与界面更新；不依赖服务器或模块加载。 */
(() => {
  'use strict';
  const story = window.TideStory;
  const sound = window.TideSound;
  const $ = (id) => document.getElementById(id);
  const storageKey = 'lost-tide-post-save-v1';
  const symbols = ['reed', 'moon', 'wave'];
  const initial = () => ({
    version: 1, language: 'en', scene: 'office', inventory: ['letter', 'thread'],
    warmed: false, met: false, shellTaken: false, clueRead: false,
    unlocked: false, shellInstalled: false, tied: false, tuned: false,
    stamped: false, sent: false, sound: true, dials: [2, 0, 1],
  });
  let state = initial();
  let selected = null;
  let dialogueKey = 'opening';
  let speakerKey = 'keeper';
  let canSave = true;
  let endingTimer;
  let lastTime = 0;
  const actor = { x: 405, target: 405, y: 493, facing: 1 };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!stored || stored.version !== 1) return;
      const clean = initial();
      for (const key of Object.keys(clean)) {
        if (typeof clean[key] === 'boolean' && typeof stored[key] === 'boolean') clean[key] = stored[key];
      }
      if (['en', 'zh'].includes(stored.language)) clean.language = stored.language;
      if (['office', 'pier', 'chamber'].includes(stored.scene)) clean.scene = stored.scene;
      if (Array.isArray(stored.inventory)) clean.inventory = [...new Set(stored.inventory.filter((id) => ['letter', 'thread', 'stamp', 'key', 'shell'].includes(id)))];
      if (Array.isArray(stored.dials) && stored.dials.length === 3 && stored.dials.every((v) => Number.isInteger(v) && v >= 0 && v <= 2)) clean.dials = [...stored.dials];
      state = clean;
      if (state.sent) dialogueKey = 'after';
    } catch { canSave = false; }
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { canSave = false; }
    $('saved').textContent = t(canSave ? 'saved' : 'saveUnavailable');
  }
  function t(key) { return story.words[key]?.[state.language === 'zh' ? 1 : 0] || key; }
  function itemName(id) {
    if (id === 'letter') return t(state.sent ? 'receipt' : state.stamped ? 'stampedLetter' : state.warmed ? 'warmLetter' : 'letter');
    return t(id === 'shell' ? 'shellItem' : id);
  }
  function say(key, who = 'player', audio = 'talk') {
    dialogueKey = key;
    speakerKey = who;
    $('speaker').textContent = t(who);
    $('dialogue').textContent = t(key);
    const bubble = who === 'keeper' && state.scene === 'office' ? t(key) : '';
    $('speech').textContent = bubble.length > 135 ? bubble.slice(0, 132) + '…' : bubble;
    if (audio) sound.play(audio);
  }
  function goal() {
    if (state.sent) return 'goalDone';
    if (!state.warmed) return 'goalWarm';
    if (!state.met) return 'goalKeeper';
    if (!state.tied) return 'goalBell';
    if (!state.tuned) return 'goalTune';
    return state.stamped ? 'goalSend' : 'goalStamp';
  }
  function updateLabels() {
    document.documentElement.lang = state.language === 'zh' ? 'zh-CN' : 'en';
    document.querySelector('h1').textContent = state.language === 'zh' ? '潮汐失物局' : 'The Lost-Tide Post';
    const labels = {
      subtitle: 'subtitle', journalButton: 'notebook', satchelTitle: 'satchel', itemInstruction: 'itemInstruction',
      inspectButton: 'inspect', deselectButton: 'putAway', hintButton: 'hint', keyGuide: 'guide', revealButton: 'reveal',
      notebookTitle: 'notebookTitle', restartButton: 'restart', returnButton: 'notebookReturn',
      tuningTitle: 'tuneTitle', tuningDescription: 'tuneDescription', ringButton: 'ring',
      endingKicker: 'endingKicker', endingTitle: 'endingTitle', endingText: 'endingText', endingSignature: 'endingSignature',
      exploreButton: 'explore', playAgainButton: 'again', restartTitle: 'restartTitle', restartText: 'restartText',
      cancelRestart: 'cancel', confirmRestart: 'confirm',
    };
    for (const [id, key] of Object.entries(labels)) $(id).textContent = t(key);
    $('soundButton').textContent = t(state.sound ? 'soundOn' : 'soundOff');
    $('soundButton').setAttribute('aria-pressed', String(state.sound));
    $('languageButton').textContent = state.language === 'zh' ? 'English' : '中文';
    $('sceneName').textContent = t(state.scene + 'Title');
    $('chapter').textContent = t(state.sent ? 'chapterDone' : 'chapter');
    $('sceneCaption').textContent = t(state.scene + 'Caption');
    $('objective').textContent = t(goal());
    $('scene').setAttribute('aria-label', t(state.scene + 'Title'));
    $('locations').replaceChildren();
    for (const scene of ['office', 'pier', 'chamber']) {
      const button = document.createElement('button');
      button.textContent = t(scene);
      button.dataset.scene = scene;
      button.setAttribute('aria-current', state.scene === scene ? 'location' : 'false');
      button.addEventListener('click', () => travel(scene));
      $('locations').append(button);
    }
  }
  function renderInventory() {
    $('inventory').replaceChildren();
    for (const id of state.inventory) {
      const button = document.createElement('button');
      button.className = 'item';
      button.dataset.item = id;
      button.setAttribute('aria-pressed', String(id === selected));
      button.title = itemName(id);
      button.innerHTML = story.icon(id) + '<span></span>';
      button.querySelector('span').textContent = itemName(id);
      button.addEventListener('click', () => selectItem(id));
      button.addEventListener('contextmenu', (event) => { event.preventDefault(); selected = id; inspect(); renderInventory(); });
      $('inventory').append(button);
    }
    $('inspectButton').disabled = !selected;
    $('deselectButton').disabled = !selected;
    $('itemInstruction').textContent = selected ? `${t('use')} ${itemName(selected)}…` : t('itemInstruction');
  }
  function renderHotspots() {
    $('cursorLabel').classList.remove('visible');
    $('hotspots').replaceChildren();
    for (const spot of story.scenes[state.scene]) {
      const name = t(spot.id === 'bell' && state.tied ? 'singingBell' : spot.label);
      const button = document.createElement('button');
      button.className = 'hotspot' + (spot.optional ? ' optional' : '');
      button.style.left = (spot.x / 12.8) + '%';
      button.style.top = (spot.y / 5.5) + '%';
      button.style.width = (spot.w / 12.8) + '%';
      button.style.height = (spot.h / 5.5) + '%';
      button.dataset.hotspot = spot.id;
      const label = document.createElement('span');
      label.className = 'hotspot-label'; label.textContent = name;
      button.append(label);
      const verb = selected ? `${t('use')} ${itemName(selected)} ${t('with')} ${name}` : name;
      button.setAttribute('aria-label', verb);
      button.addEventListener('click', () => {
        walkTo(spot.x < 580 ? spot.x + 100 : Math.min(1050, spot.x - 125));
        activate(spot.id);
      });
      button.addEventListener('pointerenter', () => { $('cursorLabel').textContent = verb; $('cursorLabel').classList.add('visible'); });
      button.addEventListener('pointerleave', () => $('cursorLabel').classList.remove('visible'));
      $('hotspots').append(button);
    }
  }
  function render() {
    updateLabels(); renderInventory(); renderHotspots();
    say(dialogueKey, speakerKey, null);
    save();
  }
  function addItem(id) { if (!state.inventory.includes(id)) state.inventory.push(id); }
  function removeItem(id) { state.inventory = state.inventory.filter((item) => item !== id); if (selected === id) selected = null; }
  function walkTo(x) { actor.target = Math.max(80, Math.min(1180, x)); actor.facing = actor.target >= actor.x ? 1 : -1; sound.play('step'); }
  function travel(scene) {
    if (state.scene === scene) return;
    state.scene = scene;
    actor.x = scene === 'office' ? 405 : scene === 'pier' ? 481 : 439;
    actor.target = actor.x; actor.facing = 1;
    $('cursorLabel').classList.remove('visible');
    if (state.sent) say(scene === 'office' ? 'after' : 'lighthouseLit', scene === 'office' ? 'keeper' : 'player');
    else if (scene === 'pier') say(state.clueRead ? 'carving' : 'boatLook');
    else if (scene === 'chamber') say(state.tied ? 'bellReady' : state.unlocked ? 'needsShell' : 'bellLocked');
    else say(state.met ? 'remember' : 'opening', 'keeper');
    render();
  }
  function selectItem(id) {
    sound.play('pick');
    if (selected && selected !== id) {
      if ((selected === 'stamp' && id === 'letter') || (selected === 'letter' && id === 'stamp')) {
        if (!state.warmed) say('stampEarly');
        else { state.stamped = true; removeItem('stamp'); selected = null; say('stampLetter', 'player', 'warm'); }
      } else { say('noCombine'); selected = id; }
    } else selected = selected === id ? null : id;
    renderInventory(); renderHotspots(); save();
  }
  function inspect() {
    if (!selected) return;
    const key = selected === 'letter' ? (state.sent ? 'receiptInspect' : state.stamped ? 'letterStampedInspect' : state.warmed ? 'letterWarmInspect' : 'letterInspect') : selected + 'Inspect';
    say(key);
  }
  function talk() {
    selected = null;
    if (state.sent) say('after', 'keeper');
    else if (!state.warmed) say('firstTalk', 'keeper');
    else if (!state.met) {
      state.met = true; addItem('stamp'); addItem('key'); say('grant', 'keeper', 'pick');
    } else say(state.tuned ? 'readyTalk' : state.tied ? 'rememberedBell' : 'remember', 'keeper');
  }
  function activate(id) {
    sound.wake();
    if (id === 'morrow') { talk(); render(); return; }
    if (selected) {
      if (id === 'lamp' && selected === 'letter') {
        if (state.warmed) say('alreadyWarm');
        else { state.warmed = true; selected = null; say('warm', 'player', 'warm'); }
      } else if (id === 'bell' && selected === 'key') {
        if (state.unlocked) say(state.tied ? 'bellReady' : 'needsShell');
        else { state.unlocked = true; selected = null; say('unlocked', 'player', 'turn'); }
      } else if (id === 'bell' && selected === 'shell') {
        if (!state.unlocked) say('bellLocked');
        else { state.shellInstalled = true; removeItem('shell'); say('shellFit', 'player', 'pick'); }
      } else if (id === 'bell' && selected === 'thread') {
        if (!state.unlocked) say('bellLocked');
        else if (!state.shellInstalled) say('threadEarly');
        else { state.tied = true; removeItem('thread'); say('repaired', 'player', 'repair'); }
      } else if (id === 'hatch' && selected === 'letter') {
        if (state.sent) say('lighthouseLit');
        else if (!state.stamped) say('hatchNoStamp');
        else if (!state.tuned) say('hatchNoBell');
        else {
          state.sent = true; selected = null; say('sent', 'player', 'ending');
          clearTimeout(endingTimer);
          endingTimer = setTimeout(() => { if (state.sent && !$('ending').open) $('ending').showModal(); }, reducedMotion ? 100 : 900);
        }
      } else say('wrongUse', 'player', 'no');
      render(); return;
    }
    if (id === 'lamp') say(state.warmed ? 'alreadyWarm' : 'lampLook');
    if (id === 'hatch') say(state.sent ? 'lighthouseLit' : 'hatchLook');
    if (id === 'drawers') say('drawersLook');
    if (id === 'window') say(state.sent ? 'lighthouseLit' : 'lighthouseLook');
    if (id === 'shell') {
      if (state.shellTaken) say('shellGone');
      else { state.shellTaken = true; addItem('shell'); say('shellTake', 'player', 'pick'); }
    }
    if (id === 'plaque') { state.clueRead = true; say('carving'); }
    if (id === 'boat') say('boatLook');
    if (id === 'ropes') say('ropesLook');
    if (id === 'machinery') say('machineLook');
    if (id === 'bell') say(!state.unlocked ? 'bellLocked' : !state.shellInstalled ? 'needsShell' : !state.tied ? 'shellFit' : 'bellReady');
    if (id === 'dial') {
      if (!state.tied) say('dialEarly');
      else { renderDials(); $('tuningFeedback').textContent = ''; $('tuning').showModal(); }
    }
    render();
  }
  function journal() {
    $('notes').replaceChildren();
    for (const [key, done] of [['noteWarm', state.warmed], ['noteKeeper', state.met], ['noteRepair', state.tied], ['noteTune', state.tuned], ['noteSend', state.sent]]) {
      const p = document.createElement('p'); p.textContent = t(key); p.classList.toggle('done', done); $('notes').append(p);
    }
    $('notebookAside').textContent = t(state.clueRead ? 'asideKnown' : 'asideUnknown');
    $('notebookAside').style.whiteSpace = 'pre-line';
    $('notebook').showModal();
  }
  function renderDials() {
    $('dials').replaceChildren();
    for (let i = 0; i < 3; i++) {
      const dial = document.createElement('div'); dial.className = 'dial';
      const previous = document.createElement('button'); previous.textContent = '‹';
      previous.setAttribute('aria-label', `${state.language === 'zh' ? '上一个符号，转盘' : 'Previous symbol, wheel'} ${i + 1}`);
      const face = document.createElement('div'); face.innerHTML = story.symbol(symbols[state.dials[i]]);
      const name = document.createElement('span'); name.textContent = t(symbols[state.dials[i]]);
      const next = document.createElement('button'); next.textContent = '›';
      next.setAttribute('aria-label', `${state.language === 'zh' ? '下一个符号，转盘' : 'Next symbol, wheel'} ${i + 1}`);
      for (const [button, delta] of [[previous, -1], [next, 1]]) button.addEventListener('click', () => {
        state.dials[i] = (state.dials[i] + delta + 3) % 3;
        sound.play('turn'); renderDials(); save();
        $('dials').children[i].querySelector(delta === -1 ? 'button:first-child' : 'button:last-child').focus();
      });
      dial.append(previous, face, name, next); $('dials').append(dial);
    }
  }
  function ring() {
    if (state.dials.every((v, i) => v === i)) {
      state.tuned = true; $('tuning').close(); say('tuneRight', 'player', 'bell'); render();
    } else { $('tuningFeedback').textContent = t('tuneWrong'); sound.play('no'); }
  }
  function hint() {
    selected = null;
    let key;
    if (!state.warmed) key = 'lampLook';
    else if (!state.met) key = 'alreadyWarm';
    else if (!state.shellTaken) key = 'remember';
    else if (!state.unlocked) key = 'keyInspect';
    else if (!state.shellInstalled) key = 'needsShell';
    else if (!state.tied) key = 'shellFit';
    else if (!state.tuned) key = state.clueRead ? 'carving' : 'asideUnknown';
    else if (!state.stamped) key = 'hatchNoStamp';
    else key = state.sent ? 'lighthouseLit' : 'goalSend';
    say(key); renderInventory(); renderHotspots();
  }
  function restart() {
    clearTimeout(endingTimer);
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    const language = state.language, audio = state.sound;
    state = initial(); state.language = language; state.sound = audio; selected = null;
    actor.x = 405; actor.target = 405; actor.facing = 1;
    dialogueKey = 'opening'; speakerKey = 'keeper'; render();
  }
  function requestRestart() { $('notebook').close(); $('ending').close(); $('restartConfirm').showModal(); }
  $('journalButton').addEventListener('click', journal);
  $('hintButton').addEventListener('click', hint);
  $('inspectButton').addEventListener('click', inspect);
  $('deselectButton').addEventListener('click', () => { selected = null; renderInventory(); renderHotspots(); });
  $('languageButton').addEventListener('click', () => { state.language = state.language === 'en' ? 'zh' : 'en'; render(); });
  $('soundButton').addEventListener('click', () => { state.sound = !state.sound; sound.set(state.sound); render(); });
  $('ringButton').addEventListener('click', ring);
  $('restartButton').addEventListener('click', requestRestart);
  $('playAgainButton').addEventListener('click', requestRestart);
  $('confirmRestart').addEventListener('click', restart);
  $('exploreButton').addEventListener('click', () => $('ending').close());
  for (const button of document.querySelectorAll('[data-close]')) button.addEventListener('click', () => $(button.dataset.close).close());
  $('stage').addEventListener('click', (event) => {
    if (event.target.closest('button')) return;
    const bounds = $('stage').getBoundingClientRect(); walkTo((event.clientX - bounds.left) / bounds.width * 1280);
  });
  $('stage').addEventListener('pointermove', (event) => {
    const bounds = $('stage').getBoundingClientRect();
    $('cursorLabel').style.left = Math.min(bounds.width - 240, Math.max(12, event.clientX - bounds.left + 14)) + 'px';
    $('cursorLabel').style.top = Math.min(bounds.height - 34, Math.max(12, event.clientY - bounds.top + 20)) + 'px';
  });
  $('revealButton').addEventListener('click', () => $('stage').classList.toggle('reveal'));
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (document.querySelector('dialog[open]')) return;
    const key = event.key.toLowerCase();
    if (key === 'j') { event.preventDefault(); journal(); }
    if (key === 'h') { event.preventDefault(); hint(); }
    if (key === 'm') { event.preventDefault(); $('soundButton').click(); }
    if (key === 'escape') { selected = null; renderInventory(); renderHotspots(); }
    if (key === ' ' && event.target.tagName !== 'BUTTON') { event.preventDefault(); $('stage').classList.add('reveal'); }
  });
  document.addEventListener('keyup', (event) => { if (event.key === ' ') $('stage').classList.remove('reveal'); });
  window.addEventListener('blur', () => $('stage').classList.remove('reveal'));
  function frame(time) {
    const delta = Math.min(50, time - lastTime || 16); lastTime = time;
    if (reducedMotion) actor.x = actor.target;
    else actor.x += Math.sign(actor.target - actor.x) * Math.min(Math.abs(actor.target - actor.x), delta * .58);
    window.TideArt.draw($('scene'), state, actor, time);
    requestAnimationFrame(frame);
  }
  // 只读快照供实测记录使用，不提供跳关或写入状态的接口。
  window.TideGame = Object.freeze({ snapshot: () => JSON.parse(JSON.stringify(state)) });
  load(); sound.set(state.sound); render(); requestAnimationFrame(frame);
})();
