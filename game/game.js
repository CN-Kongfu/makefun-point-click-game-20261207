'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const Story = window.DawnStory;
  const saveKey = 'borrowed-dawn-original-v1';
  const fresh = () => ({ version: 1, scene: 'quay', inventory: ['cloth', 'oil'], flags: {}, sequence: [], lens: 0, won: false, hints: {} });
  let state = fresh(), selected = null, puzzle = null, hintLevel = 0, keeperPage = 0;
  let character = 700, destination = 700, lastFrame = 0;
  let persistent = true;
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey) || 'null');
    if (saved && saved.version === 1 && Story.scenes[saved.scene] && Array.isArray(saved.inventory) && saved.flags && saved.hints) {
      state = { ...fresh(), ...saved, inventory: saved.inventory.filter(id => Story.items[id]) };
    }
  } catch (_) { persistent = false; }
  const Sound = window.DawnSound;
  function save() {
    try { localStorage.setItem(saveKey, JSON.stringify(state)); }
    catch (_) { persistent = false; }
  }
  function say(text, speaker = 'Mara, the lamplighter', choices = []) {
    $('line').textContent = text;
    $('speaker').textContent = speaker;
    $('choices').replaceChildren();
    choices.forEach(choice => {
      const button = document.createElement('button');
      button.textContent = choice.text;
      button.addEventListener('click', choice.action);
      $('choices').append(button);
    });
  }
  function has(id) { return state.inventory.includes(id); }
  function give(id) { if (!has(id)) state.inventory.push(id); }
  function consume(id) { state.inventory = state.inventory.filter(item => item !== id); if (selected === id) selected = null; }
  function success(text) { Sound.play('success'); say(text); hintLevel = 0; render(); save(); }
  function selectItem(id) {
    if (puzzle || state.won) return;
    Sound.play('select');
    if ((selected === 'cloth' && id === 'prism') || (selected === 'prism' && id === 'cloth')) {
      consume('prism');
      give('cleanPrism');
      state.flags.polished = true;
      selected = null;
      success('The salt lifts away. Inside the prism, a tiny morning waits. I fold the cloth back into my satchel.');
      return;
    }
    if (selected && selected !== id) {
      say('Those two do not fit together. I can try using ' + Story.items[id].name.toLowerCase() + ' somewhere on the island.');
    }
    selected = selected === id ? null : id;
    renderInventory();
    renderHotspots();
  }
  function renderInventory() {
    $('items').replaceChildren();
    state.inventory.forEach((id, index) => {
      const button = document.createElement('button');
      button.className = 'item';
      button.dataset.item = id;
      button.setAttribute('aria-pressed', String(selected === id));
      button.setAttribute('aria-label', Story.items[id].name + ', inventory object ' + (index + 1));
      const icon = document.createElement('canvas');
      icon.width = icon.height = 80;
      icon.setAttribute('aria-hidden', 'true');
      window.DawnArt.item(icon, id);
      const label = document.createElement('span');
      label.textContent = Story.items[id].name;
      const small = document.createElement('small');
      small.textContent = (index + 1) + ' · ' + (selected === id ? 'Selected' : 'Select to use');
      label.append(small);
      button.append(icon, label);
      button.addEventListener('click', () => selectItem(id));
      $('items').append(button);
    });
    $('selection').textContent = selected ? 'Using ' + Story.items[selected].name.toLowerCase() : 'Choose an object, then a place';
    $('look').disabled = !selected;
  }
  function renderHotspots() {
    $('hotspots').replaceChildren();
    if (state.won) return;
    Story.scenes[state.scene].hotspots.forEach(spot => {
      const button = document.createElement('button');
      button.className = 'hotspot' + (selected ? ' selected-target' : '');
      button.dataset.hotspot = spot.id;
      button.textContent = spot.name;
      button.style.left = spot.x + '%';
      button.style.top = spot.y + '%';
      button.setAttribute('aria-label', (selected ? 'Use ' + Story.items[selected].name + ' on ' : '') + spot.name);
      button.addEventListener('click', () => { destination = spot.walk; interact(spot.id); });
      $('hotspots').append(button);
    });
  }
  function goal() {
    if (state.won) return 'The ferry has found its way home';
    if (!state.flags.tower) return 'Find a way into the lighthouse';
    if (!state.flags.engine) return 'Wake the keeper’s tide engine';
    if (!state.flags.prismFitted) return 'Restore the lantern’s missing glass';
    if (!state.flags.burning) return 'Bring an ember to the lantern';
    return 'Send the light toward the ferry';
  }
  function render() {
    const scene = Story.scenes[state.scene];
    $('chapter').textContent = state.won ? 'The morning we made' : scene.title;
    $('objective').textContent = goal();
    $('stage').setAttribute('aria-label', scene.title);
    $('scene-caption').textContent = scene.caption;
    $('progress').textContent = state.won ? 'A promise kept.' : (persistent ? 'Your journey saves automatically.' : 'Save unavailable; keep this page open.');
    renderInventory();
    renderHotspots();
    if (state.won) showEnding();
  }
  function enter(scene) {
    state.scene = scene;
    selected = null;
    hintLevel = 0;
    character = destination = scene === 'quay' ? 800 : 420;
    say(Story.scenes[scene].entry);
    render();
    save();
  }
  function wrongTarget() {
    say('The ' + Story.items[selected].name.toLowerCase() + ' is safe in my satchel. This place needs something else.');
  }
  function talkKeeper() {
    Sound.play('bell');
    state.flags.metKeeper = true;
    keeperPage++;
    if (state.flags.key) {
      say('First the sea, then a home, then the dawn. That is how a keeper brings a traveler back.', 'Iven, the ferry keeper', [
        { text: 'Why keep a light for strangers?', action: () => say('Because once, out there, someone kept one for me.', 'Iven, the ferry keeper') },
        { text: 'I will not let the light go out.', action: () => say('Then this island has a keeper again.', 'Iven, the ferry keeper') }
      ]);
      return;
    }
    say('A dark tower, an empty ferry. I have waited for someone who would fix more than a lamp.', 'Iven, the ferry keeper', [
      { text: 'What happened to the light?', action: () => say('The tide engine stopped. Its three wheels remember: sea, home, dawn. Your mother knew the order.', 'Iven, the ferry keeper', [
        { text: 'I will bring the light home.', action: promise },
        { text: 'Let me look around first.', action: () => say('Take your time. Dawn is a promise, not a race.', 'Iven, the ferry keeper') }
      ]) },
      { text: 'I will bring the light home.', action: promise }
    ]);
  }
  function promise() {
    give('key');
    state.flags.key = true;
    success('Iven presses a sun-shaped key into my hand. “First the sea, then a home, then the dawn.”');
  }
  function interact(id) {
    if (puzzle || state.won) return;
    Sound.play('select');
    if (id === 'outside') { enter('quay'); return; }
    if (id === 'downstairs') { enter('workshop'); return; }
    if (id === 'bell') { if (selected) { wrongTarget(); return; } talkKeeper(); return; }
    if (id === 'shed') {
      if (state.flags.shed) { say('Only coiled rope remains. The brass crank is already with me, or fitted to the tide engine.'); return; }
      if (selected === 'oil') {
        consume('oil'); give('crank'); state.flags.shed = true;
        success('A drop of oil, a patient pull. The door swings open. I take the winch’s brass crank.');
      } else if (selected) wrongTarget();
      else say('The boathouse hinge is frozen with rust. The old winch handle glints through a crack in the door.');
      return;
    }
    if (id === 'door') {
      if (state.flags.tower) { enter('workshop'); return; }
      if (selected === 'key') { consume('key'); state.flags.tower = true; Sound.play('success'); enter('workshop'); }
      else if (selected) wrongTarget();
      else say('Locked. The tide bell is the ferry keeper’s doorbell. Perhaps someone still has the key.');
      return;
    }
    if (id === 'bench') {
      if (selected) { wrongTarget(); return; }
      if (!state.flags.prismFound) {
        give('prism'); state.flags.prismFound = true;
        success('Under the dust: the missing prism. Salt clouds its surface, but the glass is unbroken.');
      } else say('A note in my mother’s hand: “Soft cloth for the glass. Three steps clockwise to send the light home.”');
      return;
    }
    if (id === 'drive') {
      if (state.flags.engine) { say('The tide engine breathes again. Above me, the lantern shutter is open.'); return; }
      if (selected === 'crank') {
        consume('crank'); state.flags.crankFitted = true;
        success('The square end fits. Three little wheels stir beneath the brass cover.');
        openMemory();
      } else if (selected) wrongTarget();
      else if (state.flags.crankFitted) openMemory();
      else say('The tide engine has a square socket where its crank should be. Its wheels read Tide, Hearth, Sunrise.');
      return;
    }
    if (id === 'stove') {
      if (selected) { wrongTarget(); return; }
      if (!state.flags.engine) { say('A coal sleeps beneath the ash. The engine’s bellows must breathe before it can glow.'); return; }
      if (!state.flags.emberTaken) {
        give('spark'); state.flags.emberTaken = true; Sound.play('ember');
        success('The bellows wake a red coal. I shelter a borrowed ember in the keeper’s little brass cup.');
      } else say('I have taken only what the lantern needs. The rest of the warmth belongs here.');
      return;
    }
    if (id === 'stairs') {
      if (!state.flags.engine) { say('The upper shutter has fallen across the stair. The tide engine can lift it.'); return; }
      enter('lantern'); return;
    }
    if (id === 'cradle') {
      if (state.flags.prismFitted) { say('The clean prism rests securely in its cradle.'); return; }
      if (selected === 'cleanPrism') {
        consume('cleanPrism'); state.flags.prismFitted = true;
        success('The prism settles into place with a clear, small note. The lamp has an eye again.');
      } else if (selected === 'prism') say('Salt would scatter the light. I should polish the prism with something soft first.');
      else if (selected) wrongTarget();
      else say('The brass cradle has a triangular notch. A matching piece of clear glass belongs here.');
      return;
    }
    if (id === 'burner') {
      if (state.flags.burning) { say('A steady flame. Now I need to turn its light toward the ferry.'); return; }
      if (selected === 'spark') {
        if (!state.flags.prismFitted) { say('I should finish the glass first. An exposed flame would blacken the empty cradle.'); return; }
        consume('spark'); state.flags.burning = true; Sound.play('ember');
        success('A breath, a spark, a golden flame. The room warms around me, but the beam points out to sea.');
      } else if (selected) wrongTarget();
      else say('The burner is cold. Even a lighthouse begins with one small ember.');
      return;
    }
    if (id === 'lens') {
      if (selected) { wrongTarget(); return; }
      if (!state.flags.burning) { say('The lens cannot guide an unlit lamp. Glass first, then a borrowed spark.'); return; }
      openLens();
    }
  }
  function closePuzzle() {
    puzzle = null;
    $('puzzle').hidden = true;
    $('puzzle').replaceChildren();
    $('hotspots').inert = false;
    renderInventory();
  }
  function puzzleShell(title, description) {
    const box = $('puzzle');
    box.replaceChildren(); box.hidden = false;
    $('hotspots').inert = true;
    const h = document.createElement('h2'); h.textContent = title;
    const p = document.createElement('p'); p.textContent = description;
    const close = document.createElement('button'); close.textContent = 'Close'; close.className = 'puzzle-close'; close.addEventListener('click', closePuzzle);
    box.append(h, p, close);
    return box;
  }
  function openMemory() {
    selected = null; puzzle = 'memory'; state.sequence = [];
    const box = puzzleShell('The tide remembers', 'Three wheels, one journey. An inscription above the engine: “First the sea, then a home, then the dawn.”');
    const sequence = document.createElement('div'); sequence.className = 'sequence'; sequence.textContent = '·     ·     ·';
    const controls = document.createElement('div'); controls.className = 'puzzle-controls';
    const status = document.createElement('p'); status.className = 'puzzle-status'; status.setAttribute('aria-live', 'polite'); status.textContent = 'Turn the wheels in the keeper’s order.';
    ['Tide', 'Hearth', 'Sunrise'].forEach((name, index) => {
      const button = document.createElement('button'); button.textContent = name; button.dataset.wheel = index;
      button.addEventListener('click', () => {
        Sound.play('turn');
        state.sequence.push(index);
        sequence.textContent = state.sequence.map(i => ['Tide', 'Hearth', 'Sunrise'][i]).join('  /  ');
        if (state.sequence.length === 3) {
          if (state.sequence.join('') === '012') {
            state.flags.engine = true; closePuzzle();
            success('Tide. Hearth. Sunrise. The engine turns, the bellows breathe, and the stair shutter rises.');
          } else {
            state.sequence = [];
            status.textContent = 'The wheels settle back. Think of a traveler coming in from the sea.';
            sequence.textContent = '·     ·     ·';
          }
        }
      });
      controls.append(button);
    });
    box.append(sequence, controls, status);
    controls.querySelector('button').focus();
    renderInventory();
  }
  function openLens() {
    puzzle = 'lens';
    const box = puzzleShell('Three steps toward home', 'The keeper scratched a note beside the ring: “From the sea mark, three steps clockwise. Let the last ferry follow your light.”');
    const view = document.createElement('div'); view.className = 'lens-window';
    const beam = document.createElement('div'); beam.className = 'lens-beam';
    const prism = document.createElement('div'); prism.className = 'lens-prism'; view.append(beam, prism);
    const position = document.createElement('div'); position.className = 'sequence';
    const controls = document.createElement('div'); controls.className = 'puzzle-controls';
    const status = document.createElement('p'); status.className = 'puzzle-status'; status.setAttribute('aria-live', 'polite');
    const update = () => {
      beam.style.transform = 'rotate(' + ((state.lens - 3) * 17) + 'deg)';
      position.textContent = 'Ring position ' + state.lens + ' / 5' + (state.lens === 3 ? ' · The home channel' : '');
      save();
    };
    [['Counterclockwise', -1], ['Clockwise', 1]].forEach(([label, direction]) => {
      const button = document.createElement('button'); button.textContent = label; button.dataset.rotate = direction;
      button.addEventListener('click', () => { state.lens = (state.lens + direction + 6) % 6; Sound.play('turn'); update(); });
      controls.append(button);
    });
    const send = document.createElement('button'); send.textContent = 'Send the light home'; send.id = 'send-light';
    send.addEventListener('click', () => {
      if (state.lens === 3) {
        closePuzzle(); state.won = true; Sound.play('ending');
        say('For all the people still out there. For all the lights that brought us home.');
        render(); save();
      } else status.textContent = 'The beam touches open water. The ferry is still in the home channel; try another position.';
    });
    box.append(view, position, controls, send, status);
    update(); controls.querySelector('button').focus();
  }
  function showEnding() {
    $('ending').hidden = false;
    $('ending').replaceChildren();
    const h = document.createElement('h2'); h.textContent = 'A morning worth borrowing.';
    const p = document.createElement('p'); p.textContent = 'The ferry turns toward the island. In its windows, little squares of gold answer your light. Somewhere below, Iven rings the tide bell. You are not the last lamplighter. You are the next.';
    const button = document.createElement('button'); button.textContent = 'Stay and watch the sunrise';
    button.addEventListener('click', () => {
      $('ending').hidden = true;
      say('The sea no longer looks empty. Somewhere, someone is coming home.');
      $('progress').textContent = 'Journey complete. Start again whenever you wish.';
    });
    $('ending').append(h, p, button);
  }
  function hintTopic() {
    if (!state.flags.shed) return 'shed';
    if (!state.flags.key) return 'keeper';
    if (!state.flags.tower) return 'tower';
    if (!state.flags.crankFitted) return 'engine';
    if (!state.flags.engine) return 'sequence';
    if (!state.flags.polished) return 'prism';
    if (!state.flags.emberTaken) return 'spark';
    if (!state.flags.prismFitted) return 'cradle';
    if (!state.flags.burning) return 'burner';
    return 'lens';
  }
  function hint() {
    if (state.won) { say('You kept your promise. There is nothing left to fix. Stay for the sunrise, or begin a new journey.'); return; }
    const topic = hintTopic();
    const index = Math.min(state.hints[topic] || 0, 2);
    say(Story.hints[topic][index], ['A small nudge', 'A clearer thought', 'The next step'][index]);
    state.hints[topic] = index + 1;
    save();
  }
  function restart() {
    state = fresh(); selected = null; character = destination = 700;
    closePuzzle(); $('ending').hidden = true;
    $('restart-dialog').close();
    say(Story.scenes.quay.entry); render(); save();
  }
  $('hint').addEventListener('click', hint);
  $('look').addEventListener('click', () => { if (selected) say(Story.items[selected].detail, Story.items[selected].name); });
  $('sound').addEventListener('click', () => {
    const enabled = Sound.toggle();
    $('sound').textContent = enabled ? 'Sound on' : 'Sound off';
    $('sound').setAttribute('aria-pressed', String(enabled));
    if (enabled) Sound.play('bell');
  });
  $('help').addEventListener('click', () => $('guide').showModal());
  $('close-guide').addEventListener('click', () => $('guide').close());
  $('restart').addEventListener('click', () => $('restart-dialog').showModal());
  $('cancel-restart').addEventListener('click', () => $('restart-dialog').close());
  $('confirm-restart').addEventListener('click', restart);
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
    if (/^[1-6]$/.test(event.key)) {
      const id = state.inventory[Number(event.key) - 1]; if (id) selectItem(id);
    } else if (event.key.toLowerCase() === 'h') { event.preventDefault(); hint(); }
    else if (event.key.toLowerCase() === 'i' && selected) say(Story.items[selected].detail, Story.items[selected].name);
    else if (event.key === 'Escape') { closePuzzle(); selected = null; renderInventory(); renderHotspots(); }
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(time) {
    const dt = Math.min((time - lastFrame) / 1000 || 0, .1); lastFrame = time;
    if (reducedMotion) character = destination;
    else character += Math.sign(destination - character) * Math.min(Math.abs(destination - character), dt * 180);
    window.DawnArt.paint($('painting'), state, character, reducedMotion ? 0 : time / 1000);
    requestAnimationFrame(frame);
  }
  render();
  if (state.won) say('The sea no longer looks empty. Somewhere, someone is coming home.');
  else if (state.scene !== 'quay') say(Story.scenes[state.scene].entry);
  requestAnimationFrame(frame);
})();
