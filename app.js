/* My Truck — entirely client-side play experience. The truck controls are simulations. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const ROOT = './generated/';
  const frames = [
    'spin-01-front.png', 'spin-02-front-three-quarter-driver.png',
    'spin-03-front-three-quarter-driver.png', 'spin-04-almost-side-driver.png',
    'spin-05-side-driver.png', 'spin-06-rear-three-quarter-driver.png',
    'spin-07-rear-three-quarter-driver.png', 'spin-08-rear-almost-straight-driver.png',
    'spin-09-rear.png', 'spin-10-rear-almost-straight-passenger.png',
    'spin-11-rear-three-quarter-passenger.png', 'spin-12-rear-three-quarter-passenger.png',
    'spin-13-side-passenger.png', 'spin-14-almost-side-passenger.png',
    'spin-15-front-three-quarter-passenger.png', 'spin-16-front-three-quarter-passenger-almost-front.png'
  ];
  const labels = [
    'FRONT', 'FRONT THREE-QUARTER', 'FRONT THREE-QUARTER',
    'DRIVER SIDE', 'DRIVER SIDE', 'REAR THREE-QUARTER',
    'REAR THREE-QUARTER', 'REAR THREE-QUARTER', 'REAR',
    'REAR THREE-QUARTER', 'REAR THREE-QUARTER', 'PASSENGER SIDE',
    'PASSENGER SIDE', 'PASSENGER SIDE', 'FRONT THREE-QUARTER',
    'FRONT THREE-QUARTER'
  ];
  const people = {
    addy: { short: 'Addy', name: 'Addelyn Wood', initial: 'A', number: 'WL-ADDY-01' },
    lexie: { short: 'Lexie', name: 'Alexis Wood', initial: 'L', number: 'WL-LEX-02' }
  };
  const lessons = [
    { title: 'Start', icon: '⏻', info: 'Wake up your truck.', hint: 'Go to the Garage and tap START. The engine will come to life!', target: 'garage', event: 'engine' },
    { title: 'Lights', icon: '☼', info: 'Let your headlights shine.', hint: 'In the Garage, tap LIGHTS to turn on the headlights.', target: 'garage', event: 'lights' },
    { title: 'Doors', icon: '⌁', info: 'Open up and take a peek.', hint: 'In the Garage, tap DOORS to swing them open.', target: 'garage', event: 'doors' },
    { title: 'Seatbelt', icon: '✓', info: 'Every driver buckles up.', hint: 'Go to DRIVE and tap BUCKLE UP before moving.', target: 'drive', event: 'belt' },
    { title: 'Drive', icon: '◉', info: 'Take the wheel and roll.', hint: 'In DRIVE, buckle up, start the engine and hold GO to begin driving.', target: 'drive', event: 'drive' },
    { title: 'Park', icon: '▣', info: 'Find your perfect spot.', hint: 'Open the parking challenge, steer into the red space and press STOP to park.', target: 'parking', event: 'park' }
  ];
  const detailItems = {
    steering: { title:'Your steering wheel', image:'./assets/16-steering-wheel-closeup.jpg', copy:'Take the wheel! Your truck has its own steering wheel with buttons, just like a grown-up vehicle.' },
    dashboard: { title:'Your dashboard', image:'./assets/03-interior-dash-closeup.jpg', copy:'Here are the controls: a red power button, music panel and switches. The trim in this reference photo may be a different colour.' },
    seats: { title:'Two seats, two sisters', image:'./assets/04-interior-seats.jpg', copy:'Two black bucket seats with seatbelts, so you can ride together. Buckle up every time!' },
    tires: { title:'Big off-road tires', image:'./assets/14-wheel-tire-closeup.jpg', copy:'Chunky black tires and shiny wheels help give your ride that truck look.' },
    pedals: { title:'Pedals and gears', image:'./assets/17-pedals-and-gear-selector.jpg', copy:'Look at the little foot pedal and gear selector. Ask a grown-up to help with the real controls.' },
    rhino: { title:'The special RHO badge', image:'./assets/15-rhino-logo.jpg', copy:'A little rhinoceros means this truck has a bold, adventurous personality.' },
    cockpit: { title:'See what the driver sees', image:'./generated/driver-view.png', copy:'Pretend you are in the left-hand driver seat looking over your red hood.' }
  };
  const soundFiles = {
    lock: 'lock.mp3', unlock: 'unlock.mp3', start: 'engine-start.mp3',
    stop: 'engine-stop.mp3', idle: 'engine-idle.mp3',
    horn: 'horn.mp3', doors: 'doors.mp3', tailgate: 'tailgate.mp3',
    lights: 'lights.mp3', fob: 'key-fob.mp3', music: 'music-loop.mp3',
    belt: 'seatbelt.mp3', drive: 'drive.mp3', brake: 'brake.mp3',
    success: 'success.mp3', collision: 'cone-hit.mp3', badge: 'badge.mp3'
  };
  const storeKey = 'my-truck-v2';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storeKey) || '{}') || {}; } catch (_) { saved = {}; }
  let profile = saved.active && people[saved.active] ? saved.active : null;
  let currentScreen = 'garage';
  let spin = 2;
  let viewOverride = null;
  let selectedLesson = 0;
  let soundOn = saved.soundOn !== false;
  let toastTimer = null;
  let audioContext = null;
  let musicAudio = null;
  let musicTimer = null;
  let idleAudio = null;
  let musicOn = false;
  let driveMode = 'normal';
  let washPercent = 0, washDown = false;
  const modeNames = { normal:'OPEN ROAD', offroad:'OFF-ROAD TRAIL', night:'NIGHT DRIVE', christmas:'CHRISTMAS DELIVERY' };
  const missingAudio = new Set();
  const audioBase = './audio/';
  const garage = { locked: true, engine: false, lights: false, doors: false, tailgate: false, hadDoors: false, hadTailgate: false };
  let stream = null;
  let photoPending = null;
  const held = { gas: false, brake: false, left: false, right: false };
  const CAR = new Image();
  CAR.src = ROOT + 'overhead.png';

  const clamp = (v,min,max) => Math.max(min, Math.min(max,v));
  const wrap = (n,max) => (n % max + max) % max;
  const rand = (min,max) => min + Math.random() * (max - min);
  const progress = () => {
    if (!profile) return { completed: [], distance: 0, parks: 0, streak: 0, unlockedAt: null, photo: null };
    if (!saved[profile] || !Array.isArray(saved[profile].completed)) {
      saved[profile] = { completed: [], distance: 0, parks: 0, streak: 0, unlockedAt: null, photo: null };
    }
    return saved[profile];
  };
  const persist = () => {
    saved.active = profile;
    saved.soundOn = soundOn;
    try { localStorage.setItem(storeKey, JSON.stringify(saved)); }
    catch (e) { console.warn('Progress storage is unavailable:', e); }
  };
  // The saved key and each profile record keep their original format. Only lesson indices
  // are migrated once from the former 12-step curriculum to the six real controls.
  function migrateAcademyLessons() {
    if (saved.academySchema === 'six-controls-v1') return;
    for (const id of Object.keys(people)) {
      const record = saved[id];
      if (!record || !Array.isArray(record.completed)) continue;
      const legacy = record.completed;
      const earned = Boolean(record.unlockedAt) || Array.from({length:12},(_,i)=>i).every(i=>legacy.includes(i));
      const newSteps = [
        legacy.includes(1), legacy.includes(2), legacy.includes(4),
        legacy.includes(7), legacy.some(i=>[8,9,11].includes(i)) || (record.distance||0)>0,
        legacy.includes(10) || (record.parks||0)>0
      ];
      record.completed = earned ? [0,1,2,3,4,5] : newSteps.flatMap((done,i)=>done?[i]:[]);
    }
    saved.academySchema = 'six-controls-v1';
    try { localStorage.setItem(storeKey, JSON.stringify(saved)); }
    catch (e) { console.warn('Academy migration could not be saved:',e); }
  }
  migrateAcademyLessons();

  const notify = (message, duration = 2300) => {
    const el = $('toast');
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, duration);
  };
  function synth(kind) {
    if (!soundOn) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      if (!audioContext) audioContext = new Context();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
      const t = audioContext.currentTime;
      const parts = {
        lock: [[420,.08,0],[330,.1,.12]], unlock: [[440,.1,0],[650,.16,.12]],
        start: [[130,.14,0],[180,.18,.14],[240,.2,.31]], stop: [[220,.15,0],[110,.25,.17]],
        horn: [[335,.35,0],[410,.35,0]], doors: [[240,.13,0],[175,.11,.17]],
        tailgate: [[160,.14,0],[240,.12,.16]], lights: [[510,.09,0],[640,.12,.1]],
        fob: [[610,.07,0],[760,.09,.1]], belt: [[750,.08,0],[950,.1,.09]],
        success: [[500,.13,0],[650,.13,.14],[790,.28,.28]], badge: [[475,.13,0],[600,.12,.14],[760,.15,.28],[1010,.32,.45]],
        brake: [[190,.13,0]], collision: [[140,.23,0]], drive: [[110,.15,0]],
        music: [[440,.2,0],[523,.2,.22],[587,.2,.45]]
      }[kind] || [[440,.12,0]];
      for (const [frequency,duration,delay] of parts) {
        const osc = audioContext.createOscillator(), gain = audioContext.createGain();
        osc.type = kind === 'horn' || kind === 'start' ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(frequency,t + delay);
        if (kind === 'start') osc.frequency.exponentialRampToValueAtTime(frequency * .76,t + delay + duration);
        gain.gain.setValueAtTime(.0001,t + delay);
        gain.gain.exponentialRampToValueAtTime(kind === 'horn' ? .055 : .035,t + delay + .012);
        gain.gain.exponentialRampToValueAtTime(.0001,t + delay + duration);
        osc.connect(gain); gain.connect(audioContext.destination);
        osc.start(t + delay); osc.stop(t + delay + duration + .03);
      }
    } catch (_) { /* Audio is optional */ }
  }
  function playSound(kind) {
    if (!soundOn) return;
    const file = soundFiles[kind];
    if (!file || missingAudio.has(kind)) { synth(kind); return; }
    const audio = new Audio(audioBase + file);
    audio.volume = kind === 'horn' ? .65 : .48;
    let failed = false;
    audio.addEventListener('error', () => { if (!failed) { failed = true; missingAudio.add(kind); synth(kind); } }, { once: true });
    audio.play().catch(() => { if (!failed) { failed = true; synth(kind); } });
  }
  function loopSound(kind, on) {
    if (kind === 'music') {
      if (musicAudio) { musicAudio.pause(); musicAudio = null; }
      if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
      if (!on || !soundOn) return;
      const fallbackRadio = () => {
        synth('music');
        if (!musicTimer) musicTimer = setInterval(() => { if (musicOn && soundOn) synth('music'); },2100);
      };
      const a = new Audio(audioBase + soundFiles.music);
      a.loop = true; a.volume = .28;
      a.onerror = () => { missingAudio.add('music'); a.pause(); if (musicAudio === a) musicAudio = null; if(musicOn && soundOn)fallbackRadio(); };
      if (!missingAudio.has('music')) { musicAudio = a; a.play().catch(() => { if(musicOn && soundOn)fallbackRadio(); }); }
      else fallbackRadio();
    }
    if (kind === 'idle') {
      if (idleAudio) { idleAudio.pause(); idleAudio = null; }
      if (!on || !soundOn || missingAudio.has('idle')) return;
      const a = new Audio(audioBase + soundFiles.idle);
      a.loop = true; a.volume = .17;
      a.onerror = () => { missingAudio.add('idle'); a.pause(); if (idleAudio === a) idleAudio = null; };
      idleAudio = a; a.play().catch(() => {});
    }
  }
  function setSound(on) {
    soundOn = on;
    $('soundIcon').textContent = on ? '♫' : '♪̸';
    $('soundToggle').setAttribute('aria-label', on ? 'Mute sound' : 'Enable sound');
    loopSound('music', on && musicOn);
    loopSound('idle', on && garage.engine);
    persist();
    notify(on ? 'Sound on' : 'Sound muted');
  }
  function complete(event) {
    if (!profile) return;
    const data = progress();
    let changed = false;
    for (let i = 0; i < lessons.length; i++) {
      if (lessons[i].event === event && !data.completed.includes(i)) {
        data.completed.push(i); changed = true;
        playSound('success'); notify('★ Lesson complete: ' + lessons[i].title, 2900);
      }
    }
    if (changed) {
      data.completed.sort((a,b) => a-b);
      if (data.completed.length === lessons.length && !data.unlockedAt) {
        data.unlockedAt = new Date().toISOString().slice(0,10);
        playSound('badge');
        setTimeout(() => notify('★ JUNIOR DRIVER’S LICENCE UNLOCKED!',4000), 450);
      }
      selectedLesson = lessons.findIndex((l,i) => !data.completed.includes(i));
      if (selectedLesson < 0) selectedLesson = lessons.length - 1;
      persist(); renderProgress();
    }
  }
  function maybeDistanceLessons() {
    const d = progress().distance;
    if (d >= 20) complete('distance20');
    if (d >= 100) complete('distance100');
  }
  function switchProfile(id) {
    if (!people[id]) return;
    profile = id;
    const p = people[id];
    $('profileAvatar').textContent = p.initial;
    $('profileAvatar').style.background = id === 'addy' ? 'linear-gradient(135deg,#f2798c,#ad1831)' : 'linear-gradient(135deg,#8e9fff,#4d47a7)';
    $('profileLabel').textContent = p.short.toUpperCase();
    $('profileModal').hidden = true;
    selectedLesson = lessons.findIndex((l,i) => !progress().completed.includes(i));
    if (selectedLesson < 0) selectedLesson = lessons.length - 1;
    resetDrive();
    resetPark();
    persist(); renderProgress();
    notify('Welcome back, ' + p.short + '!');
  }
  function showModal(id) {
    const modal = $(id);
    if (!modal) return;
    modal.hidden = false;
    const first = modal.querySelector('button');
    if (first) first.focus();
  }
  function closeModal(id) {
    if (id === 'profileModal' && !profile) return;
    $(id).hidden = true;
    if (id === 'photoModal') stopCamera();
    $('profileButton').focus();
  }
  function showScreen(name) {
    if (!$ (name) || !['garage','drive','parking','fun','academy','licence'].includes(name)) return;
    currentScreen = name;
    document.querySelectorAll('.screen').forEach(section => {
      const active = section.id === name;
      section.hidden = !active;
      section.classList.toggle('active',active);
    });
    document.querySelectorAll('[data-screen]').forEach(btn => {
      btn.classList.toggle('active',btn.dataset.screen === name || (name === 'parking' && btn.dataset.screen === 'academy'));
      if (btn.dataset.screen === name || (name === 'parking' && btn.dataset.screen === 'academy')) btn.setAttribute('aria-current','page');
      else btn.removeAttribute('aria-current');
    });
    if (location.hash !== '#' + name) history.replaceState(null,'','#' + name);
    releaseControls();
    if (name === 'drive') { drawDrive(); updateDriveUI(); }
    if (name === 'parking') drawPark();
    if (name === 'fun') drawWash();
    if (name === 'academy' || name === 'licence') renderProgress();
  }
  let imageSequence = 0, spinMotion = null, featureDelay = null, openReturnSpin = 2, flashTimeout = null;
  function cancelTruckMotion() {
    clearInterval(spinMotion);
    clearTimeout(featureDelay);
    spinMotion = null;
    featureDelay = null;
  }
  function setSpin(n) {
    cancelTruckMotion();
    spin = wrap(n,frames.length);
    viewOverride = null;
    if (garage.doors || garage.tailgate) {
      garage.doors = false;
      garage.tailgate = false;
      updateGarage();
    } else renderTruck();
  }
  // Fit the actual alpha bounds, not the transparent padding around each frame.
  const truckBounds = new Map();
  function fitTruckFrame(image) {
    const stage = $('truckStage');
    if (!image.naturalWidth || !stage.clientWidth || !stage.clientHeight) return;
    const feature = /(?:doors-open|tailgate-down)\.png$/.test(image.getAttribute('src') || '');
    if (feature) {
      ['left','top','right','bottom','width','height'].forEach(p=>image.style.removeProperty(p));
      return;
    }
    const key=image.currentSrc || image.src, w=image.naturalWidth,h=image.naturalHeight;
    let b=truckBounds.get(key);
    if(!b){
      try {
        const canvas=document.createElement('canvas');
        const ratio=Math.min(1,512/Math.max(w,h));
        canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        ctx.drawImage(image,0,0,canvas.width,canvas.height);
        const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        let l=canvas.width,t=canvas.height,r=-1,bot=-1;
        for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
          if(data[(y*canvas.width+x)*4+3]>4){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);bot=Math.max(bot,y);}
        }
        if(r>=l)b={l:Math.max(0,l-2)*w/canvas.width,t:Math.max(0,t-2)*h/canvas.height,r:Math.min(canvas.width,r+3)*w/canvas.width,bot:Math.min(canvas.height,bot+3)*h/canvas.height};
      }catch(_){}
      if(!b)b={l:0,t:0,r:w,bot:h};
      truckBounds.set(key,b);
    }
    const sw=stage.clientWidth,sh=stage.clientHeight,bw=b.r-b.l,bh=b.bot-b.t;
    const scale=Math.min(sw*.90/bw,sh*.84/bh);
    const left=(sw-bw*scale)/2-b.l*scale,top=(sh-bh*scale)/2-b.t*scale;
    Object.assign(image.style,{left:left+'px',top:top+'px',right:'auto',bottom:'auto',width:w*scale+'px',height:h*scale+'px'});
    if(image.id==='truckImage'){
      stage.style.setProperty('--wheel-floor',(top+b.bot*scale)+'px');
      stage.style.setProperty('--floor-left',((sw-bw*scale)/2)+'px');
      stage.style.setProperty('--floor-right',((sw-bw*scale)/2)+'px');
    }
  }
  function fitTruckImages(){
    fitTruckFrame($('truckImage'));fitTruckFrame($('truckTransitionImage'));
  }
  function renderTruck() {
    const image = $('truckImage'), overlay = $('truckTransitionImage');
    const src = ROOT + (viewOverride || frames[spin]);
    if (image.getAttribute('src') !== src) {
      const previous = image.getAttribute('src');
      const seq = ++imageSequence;
      if (previous) {
        overlay.src = previous;
        overlay.className = 'truck-transition is-visible';
      }
      image.src = src;
      const fade = () => {
        if (seq !== imageSequence) return;
        requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('fade-out')));
        setTimeout(() => { if (seq === imageSequence) overlay.className = 'truck-transition'; }, 410);
      };
      if (previous && image.decode) image.decode().then(fade,fade);
      else if (previous) image.addEventListener('load',fade,{once:true});
    }
    image.alt = viewOverride === 'doors-open.png' ? 'Red ride-on truck with both doors open'
      : viewOverride === 'tailgate-down.png' ? 'Red ride-on truck with its tailgate lowered'
      : 'Red Ram-style ride-on truck — ' + labels[spin].toLowerCase();
    $('viewLabel').textContent = viewOverride ? (viewOverride === 'doors-open.png' ? 'DOORS OPEN' : 'TAILGATE OPEN') : labels[spin];
    $('headlightEffect').classList.toggle('on',garage.lights && !viewOverride && [0,1,2,14,15].includes(spin));
    document.querySelectorAll('#spinTicks button').forEach((b,i) => b.classList.toggle('active', i === spin));
  }
  function animateToAngle(target, done) {
    clearInterval(spinMotion); spinMotion = null;
    const advance = () => {
      if (spin === target) { clearInterval(spinMotion);spinMotion=null;if(done)done();return; }
      const forward = wrap(target-spin,frames.length);
      const backward = wrap(spin-target,frames.length);
      spin = wrap(spin + (forward <= backward ? 1 : -1),frames.length);
      renderTruck();
      if (spin === target) { clearInterval(spinMotion);spinMotion=null;if(done)featureDelay=setTimeout(done,180); }
    };
    if (spin === target) { if(done)featureDelay=setTimeout(done,180);return; }
    spinMotion = setInterval(advance,95);
  }
  function showTruckFeature(kind, opening) {
    cancelTruckMotion();
    const angle = kind === 'doors' ? 4 : 8;
    if (opening) {
      if (!viewOverride) openReturnSpin = spin;
      viewOverride = null;
      animateToAngle(angle, () => {
        if (!garage[kind]) return;
        viewOverride = kind === 'doors' ? 'doors-open.png' : 'tailgate-down.png';
        renderTruck();
      });
    } else {
      viewOverride = null;
      spin = angle;
      renderTruck();
      featureDelay = setTimeout(() => animateToAngle(openReturnSpin),400);
    }
  }
  function flashTruckLights() {
    const stage = $('truckStage');
    stage.classList.remove('lock-flash');
    void stage.offsetWidth;
    stage.classList.add('lock-flash');
    clearTimeout(flashTimeout);
    flashTimeout = setTimeout(() => stage.classList.remove('lock-flash'),620);
  }
  function updateGarage() {
    const states = [
      ['lock', !garage.locked, garage.locked ? 'UNLOCK' : 'LOCK', garage.locked ? 'LOCKED' : 'UNLOCKED'],
      ['engine', garage.engine, garage.engine ? 'STOP' : 'START', garage.engine ? 'RUNNING' : 'ENGINE OFF'],
      ['lights', garage.lights, 'LIGHTS', garage.lights ? 'ON' : 'OFF'],
      ['doors', garage.doors, 'DOORS', garage.doors ? 'OPEN' : 'CLOSED'],
      ['tailgate', garage.tailgate, 'TAILGATE', garage.tailgate ? 'OPEN' : 'CLOSED'],
      ['music', musicOn, 'MUSIC', musicOn ? 'PLAYING' : 'OFF']
    ];
    for (const [key,on,label,detail] of states) {
      const b = $(key + 'Control');
      if (!b) continue;
      b.classList.toggle('active',on);
      b.querySelector('.quick-text').textContent = label;
      const note = $(key + 'State'); if (note) note.textContent = detail;
    }
    $('truckStatus').lastChild.textContent = garage.engine ? ' ENGINE RUNNING' : garage.locked ? ' PARKED & LOCKED' : ' PARKED & READY';
    renderTruck(); updateDriveUI();
  }
  function doGarageAction(action) {
    switch (action) {
      case 'lock':
        garage.locked = !garage.locked;
        playSound(garage.locked ? 'lock' : 'unlock');
        notify(garage.locked ? 'Truck locked!' : 'Truck unlocked!');
        flashTruckLights();
        break;
      case 'engine':
        garage.engine = !garage.engine;
        playSound(garage.engine ? 'start' : 'stop');
        loopSound('idle',garage.engine);
        notify(garage.engine ? 'Vroom! Engine on!' : 'Engine switched off');
        if (garage.engine) complete('engine');
        break;
      case 'lights':
        garage.lights = !garage.lights;
        playSound('lights'); notify(garage.lights ? 'Headlights on!' : 'Headlights off');
        if (garage.lights) complete('lights');
        break;
      case 'horn':
        playSound('horn'); notify('BEEP BEEP! 🚗'); complete('horn'); break;
      case 'doors':
        garage.doors = !garage.doors; garage.tailgate = false; if (garage.doors) garage.hadDoors = true;
        showTruckFeature('doors',garage.doors);
        playSound('doors'); notify(garage.doors ? 'Doors opened!' : 'Doors closed!');
        if (garage.doors) complete('doors');
        break;
      case 'tailgate':
        garage.tailgate = !garage.tailgate; garage.doors = false; if (garage.tailgate) garage.hadTailgate = true;
        showTruckFeature('tailgate',garage.tailgate);
        playSound('tailgate'); notify(garage.tailgate ? 'Tailgate down!' : 'Tailgate closed!');

        break;
      case 'music':
        musicOn = !musicOn;
        loopSound('music',musicOn);
        notify(musicOn ? 'Tunes on!' : 'Music off');
        if (musicOn) complete('music');
        break;
      case 'fob':
        showModal('fobModal'); return;
      default: return;
    }
    updateGarage();
  }
  function fobAction(type) {
    if (type === 'lock' && !garage.locked) doGarageAction('lock');
    else if (type === 'unlock' && garage.locked) doGarageAction('lock');
    else if (type === 'remote') {
      if (!garage.engine) doGarageAction('engine'); else { playSound('fob'); notify('Engine is already running'); }
    } else if (type === 'panic') doGarageAction('horn');
    else { playSound('fob'); if (type==='lock'||type==='unlock') flashTruckLights(); }
    $('fobFeedback').textContent = ({lock:'DOORS LOCKED',unlock:'DOORS UNLOCKED',remote:'REMOTE START ACTIVATED',panic:'HONK! HONK!'})[type] || 'READY';
    complete('fob');
  }
  let dragPointer = null, lastDragX = 0, dragDistance = 0;
  function initSpin() {
    const ticks = $('spinTicks');
    frames.forEach((f,i) => {
      const b = document.createElement('button');
      b.type = 'button';b.setAttribute('aria-label','View angle '+(i+1));
      b.addEventListener('click',()=>setSpin(i));ticks.appendChild(b);
      const preload = new Image();preload.src = ROOT + f;
    });
    for (const state of ['doors-open.png','tailgate-down.png']) {
      const preload = new Image();preload.src = ROOT + state;
    }
    $('rotateLeft').addEventListener('click',()=>setSpin(spin-1));
    $('rotateRight').addEventListener('click',()=>setSpin(spin+1));
    const stage = $('truckStage');
    stage.addEventListener('pointerdown',e=>{
      if (e.target.closest('button')) return;
      dragPointer=e.pointerId;lastDragX=e.clientX;dragDistance=0;
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove',e=>{
      if (e.pointerId !== dragPointer) return;
      dragDistance += e.clientX-lastDragX;lastDragX=e.clientX;
      while (Math.abs(dragDistance)>=29) {
        const dir=Math.sign(dragDistance);
        setSpin(spin-dir);
        dragDistance-=29*dir;
      }
    });
    const endDrag=e=>{if (dragPointer===e.pointerId)dragPointer=null;};
    stage.addEventListener('pointerup',endDrag);
    stage.addEventListener('pointercancel',endDrag);
    stage.addEventListener('lostpointercapture',()=>{dragPointer=null;});
    stage.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();setSpin(spin+(e.key==='ArrowRight'?1:-1));
      }
    });
    renderTruck();
  }

  const drive = { x: 400, speed: 0, distance: 0, cones: [], hits: 0, deliveries: 0, gear: 'D', belt: false, moved: false, time: 0, milestone: false };
  const roadCanvas = $('driveCanvas'), dc = roadCanvas.getContext('2d');
  function addCone(y = -30) { drive.cones.push({x: rand(265,535),y:y, hit:false}); }
  function resetDrive() {
    drive.x = 400; drive.speed = 0; drive.distance = 0; drive.hits = 0; drive.deliveries = 0;
    drive.cones = []; drive.moved = false; drive.time = 0; drive.milestone = false;
    for (let i = 0; i < 5; i++) addCone(-i*160-70);
    releaseControls(); updateDriveUI(); drawDrive();
  }
  function updateDriveUI() {
    $('driveSpeed').textContent = Math.abs(drive.speed).toFixed(1);
    $('driveDistanceTop').textContent = Math.floor(drive.distance);
    $('driveCones').textContent = driveMode==='christmas' ? drive.deliveries+' GIFTS DELIVERED' : drive.hits+' HITS';
    $('driveGearText').textContent = garage.engine ? drive.gear : 'P';
    $('driveBeltText').textContent = drive.belt ? 'ON ✓' : 'OFF';
    $('driveEngineText').textContent = garage.engine ? 'ON ✓' : 'OFF';
    $('driveBeltButton').textContent = drive.belt ? '✓ SEATBELT ON' : '⌁ BUCKLE UP';
    $('driveStartButton').textContent = garage.engine ? '⏻ STOP ENGINE' : '⏻ START ENGINE';
    $('driveMessage').textContent = garage.engine ? (drive.belt ? 'LET’S DRIVE' : 'BUCKLE UP!') : 'ENGINE OFF';
    document.querySelectorAll('.gear-picker button').forEach(b => b.classList.toggle('selected', b.dataset.gear === drive.gear));
    $('driveMilestone').textContent = driveMode==='christmas' ? (drive.deliveries>=5 ? '★ CHRISTMAS DELIVERY COMPLETE!' : 'GOAL: COLLECT 5 GIFTS BY DRIVING OVER THEM') : (drive.milestone ? '★ 300 M PRACTICE GOAL REACHED' : 'GOAL: DRIVE 300 M WITHOUT HITTING AN OBSTACLE');
  }
  function drawTruck(ctx,x,y,w,h,angle) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
    ctx.shadowColor = '#000a'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 9;
    if (CAR.complete && CAR.naturalWidth) ctx.drawImage(CAR,-w/2,-h/2,w,h);
    else {
      ctx.fillStyle = '#bf252f'; roundRect(ctx,-w/2,-h/2,w,h,13);ctx.fill();
      ctx.fillStyle = '#20262a'; roundRect(ctx,-w*.34,-h*.15,w*.68,h*.33,9);ctx.fill();
      ctx.fillStyle = '#eeeeee'; ctx.fillRect(-w*.33,-h*.47,w*.66,5);
    }
    ctx.restore();
  }
  function roundRect(ctx,x,y,w,h,r) {
    ctx.beginPath(); ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  }
  function drawCone(ctx,x,y,scale=1) {
    ctx.save(); ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.fillStyle='#080b0da8';ctx.beginPath();ctx.ellipse(3,12,19,7,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ff913d';ctx.fillRect(-14,7,28,9);
    ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(12,9);ctx.lineTo(-12,9);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff8e3';ctx.fillRect(-7,-1,14,5);ctx.restore();
  }
  function drawPresent(ctx,x,y) {ctx.save();ctx.translate(x,y);ctx.fillStyle='#eb414f';ctx.fillRect(-17,-16,34,30);ctx.fillStyle='#fff5d2';ctx.fillRect(-4,-16,8,30);ctx.fillRect(-17,-5,34,7);ctx.restore();}
  function drawRock(ctx,x,y) {ctx.save();ctx.translate(x,y);ctx.fillStyle='#342f2c';ctx.beginPath();ctx.moveTo(-24,15);ctx.lineTo(-13,-16);ctx.lineTo(8,-24);ctx.lineTo(25,5);ctx.lineTo(18,20);ctx.closePath();ctx.fill();ctx.fillStyle='#7c7970';ctx.beginPath();ctx.moveTo(-13,-16);ctx.lineTo(8,-24);ctx.lineTo(3,4);ctx.closePath();ctx.fill();ctx.restore();}
  function drawDrive() {
    if (!dc) return;
    const ctx=dc,w=800,h=470;
    const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,driveMode==='night'?'#101a35':driveMode==='christmas'?'#b8d4dc':driveMode==='offroad'?'#725437':'#253c32');grad.addColorStop(1,driveMode==='night'?'#090d1d':driveMode==='christmas'?'#eaf3f3':driveMode==='offroad'?'#3a3525':'#163026');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    ctx.fillStyle=driveMode==='offroad'?'#6b5b4b':'#272d32';ctx.fillRect(192,0,416,h);
    ctx.fillStyle=driveMode==='offroad'?'#796755':driveMode==='night'?'#242832':'#353b3e';ctx.fillRect(209,0,382,h);
    ctx.fillStyle=driveMode==='night'?'#bfb6a7':'#e8e9dc';ctx.fillRect(217,0,5,h);ctx.fillRect(578,0,5,h);
    ctx.fillStyle='#e6c75a';
    for(let y=-80+(drive.time*90)%94;y<h;y+=94){ctx.fillRect(397,y,6,54);}
    ctx.fillStyle=driveMode==='christmas'?'#50716b':driveMode==='offroad'?'#2c3c29':'#2c503d';
    for(let i=0;i<9;i++){
      const y=(i*104+(drive.time*47)%936)% (h+110)-45;
      for(const x of [85,690]){
        ctx.beginPath();ctx.arc(x,y,22,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(x-13,y+4,14,0,Math.PI*2);ctx.fill();
      }
    }
    for(const cone of drive.cones){if(cone.y>-45&&cone.y<h+40){ if(driveMode==='christmas') drawPresent(ctx,cone.x,cone.y); else if(driveMode==='offroad') drawRock(ctx,cone.x,cone.y); else drawCone(ctx,cone.x,cone.y); }}
    if(driveMode==='night'){const beam=ctx.createRadialGradient(drive.x,240,10,drive.x,185,260);beam.addColorStop(0,'#fffdd72e');beam.addColorStop(1,'#fffdd700');ctx.fillStyle=beam;ctx.fillRect(200,0,400,350);}
    if(driveMode==='christmas')for(let i=0;i<22;i++){const sx=(i*43+13)%800,sy=(i*97+drive.time*25)%470;ctx.fillStyle='#ffffffc0';ctx.beginPath();ctx.arc(sx,sy,2+(i%3),0,Math.PI*2);ctx.fill();}
    drawTruck(ctx,drive.x,330,106,178,0);
    ctx.fillStyle='#ffffffb8';ctx.font='700 12px Manrope, sans-serif';ctx.textAlign='center';ctx.fillText(modeNames[driveMode],400,38);
  }
  function updateDrive(dt) {
    if (currentScreen !== 'drive' || !$('profileModal').hidden || !$('fobModal').hidden) return;
    drive.time += dt;
    if (!garage.engine || !drive.belt) {drive.speed = Math.max(0,drive.speed-dt*13);drawDrive();return;}
    if (held.gas && !held.brake) drive.speed = clamp(drive.speed+dt*3.8,0,7);
    else drive.speed = clamp(drive.speed - dt*(held.brake ? 13 : 1.6),0,7);
    const steering = (held.right?1:0)-(held.left?1:0);
    if(drive.speed>0.25) { drive.x = clamp(drive.x + steering * dt * (145 + 12*drive.speed),230,570); if(steering!==0) complete('steer'); }
    const delta = (drive.speed / 3.6) * dt;
    drive.distance += delta;
    if (delta>0) {
      drive.moved = true;
      const data=progress();
      data.distance=(data.distance||0)+delta;
      if (data.distance >= 2 && !data.completed.includes(4)) complete('drive');
      if (Math.floor(drive.distance)%5===0 && Math.floor((drive.distance-delta)/5)!==Math.floor(drive.distance/5)) persist();
    }
    const shift=drive.speed*dt*27;
    for(const cone of drive.cones) {
      cone.y += shift;
      if(!cone.hit && cone.y>245 && cone.y<400 && Math.abs(cone.x-drive.x)<66) {
        cone.hit=true;
        if(driveMode==='christmas'){
          drive.deliveries++;
          playSound('success');
          notify(drive.deliveries>=5?'★ ALL FIVE PRESENTS DELIVERED!':'Gift delivered! '+drive.deliveries+' out of 5.',2200);
          if(drive.deliveries===5)playSound('badge');
        }else{
          drive.hits++;drive.milestone=false;drive.speed=Math.min(drive.speed,1.1);
          playSound('collision');notify('Oops! Try steering around that obstacle.',1700);
        }
      }
    }
    drive.cones = drive.cones.filter(cone => cone.y<520);
    if(drive.cones.length<6 && drive.cones[drive.cones.length-1]?.y > -110) addCone(-140);
    if(driveMode!=='christmas' && drive.distance>=300 && drive.hits===0 && !drive.milestone) {
      drive.milestone=true;playSound('badge');notify('★ 300-METRE CLEAN DRIVE! AMAZING!',3800);
    }
    updateDriveUI();drawDrive();
  }

  const parkCanvas = $('parkCanvas'), pc = parkCanvas.getContext('2d');
  const park = { x: 400, y: 526, angle: 0, gear: 'D', targetX: 400, targetY: 180, targetW: 170, targetH: 205, wins: 0, speed: 0, easy: false, done: false, reversed:false };
  function resetPark() {
    park.x=400;park.y=523;park.angle=0;park.speed=0;park.done=false;
    park.targetX=400;park.targetY=175;
    park.gear='D';park.reversed=false;releaseControls();
    $('parkResult').textContent='READY';
    drawPark();
    updateParkUI();
  }
  function updateParkUI() {
    $('parkingWins').textContent=progress().parks||0;
    $('parkStreak').textContent=progress().streak||0;
    document.querySelectorAll('.gear-picker button').forEach(b=>{
      if(b.closest('#parking')) b.classList.toggle('selected',b.dataset.gear===park.gear);
    });
  }
  function drawPark() {
    if (!pc) return;
    const c=pc,w=800,h=650;
    c.fillStyle='#2b3034';c.fillRect(0,0,w,h);
    c.fillStyle='#34393d';c.fillRect(65,55,670,540);
    c.strokeStyle='#d9d9d3';c.lineWidth=5;c.setLineDash([]);
    for(const x of [120,285,515,680]) { c.beginPath();c.moveTo(x,58);c.lineTo(x,305);c.stroke(); }
    for(const x of [120,285,515,680]) { c.beginPath();c.moveTo(x,595);c.lineTo(x,615);c.stroke(); }
    c.fillStyle='#ccdad922';c.fillRect(120,65,165,241);c.fillRect(515,65,165,241);
    const tw=park.easy?235:park.targetW,th=park.easy?242:park.targetH;
    c.fillStyle='#e332372a';c.fillRect(park.targetX-tw/2,park.targetY-th/2,tw,th);
    c.strokeStyle='#ed4c4f';c.lineWidth=7;c.setLineDash([20,13]);c.strokeRect(park.targetX-tw/2,park.targetY-th/2,tw,th);c.setLineDash([]);
    c.fillStyle='#f8a3a3';c.font='800 19px Manrope, sans-serif';c.textAlign='center';c.fillText('PARK HERE',park.targetX,park.targetY);
    for(const x of [160,640]) {drawCone(c,x,350,1.3);}
    c.fillStyle='#d1d6d5';c.font='700 12px Manrope, sans-serif';c.fillText('SLOW ZONE',400,638);
    drawTruck(c,park.x,park.y,95,160,park.angle);
  }
  function updatePark(dt) {
    if(currentScreen!=='parking'||!$('profileModal').hidden||!$('fobModal').hidden||park.done)return;
    const direction=park.gear==='R'?-1:1;
    if(held.gas && !held.brake) park.speed=clamp(park.speed+dt*175,0,85);
    else park.speed=clamp(park.speed-dt*(held.brake?280:115),0,85);
    const steering=(held.right?1:0)-(held.left?1:0);
    if(park.speed>.1){
      if(park.gear==='R' && held.gas) park.reversed=true;
      park.angle=clamp(park.angle + steering*dt*(park.easy?1.18:1.4)*direction,-Math.PI,Math.PI);
      park.x += Math.sin(park.angle)*park.speed*dt*direction;
      park.y -= Math.cos(park.angle)*park.speed*dt*direction;
      park.x=clamp(park.x,120,680);park.y=clamp(park.y,140,565);
    }
    drawPark();
  }
  function checkParking() {
    if(currentScreen!=='parking')return;
    const w=park.easy?235:park.targetW,h=park.easy?242:park.targetH;
    const aligned=Math.abs(Math.sin(park.angle))<(park.easy?.62:.3) && Math.cos(park.angle)>0;
    const centered=Math.abs(park.x-park.targetX)<(w-97)/2+18 && Math.abs(park.y-park.targetY)<(h-160)/2+36;
    if(centered && aligned){
      park.done=true;park.speed=0;
      const p=progress();p.parks=(p.parks||0)+1;p.streak=(p.streak||0)+1;
      persist();complete('park');playSound('badge');
      $('parkResult').textContent='★ PERFECT PARK!';
      $('parkHelp').textContent='BEAUTIFUL PARKING! PRESS TRY AGAIN TO GO AGAIN.';
      notify(park.reversed?'★ PERFECT REVERSE PARK! You did it!':'★ GREAT PARK! Lesson complete.',3500);
      updateParkUI();
    } else {
      const p=progress();p.streak=0;persist();updateParkUI();
      $('parkResult').textContent='KEEP TRYING';
      notify(centered?'Straighten your truck and try again!':'Almost! Aim for the red parking space.',1900);
    }
  }
  function releaseControls(){for(const k of Object.keys(held))held[k]=false;document.querySelectorAll('.pedal.held').forEach(e=>e.classList.remove('held'));}
  function bindHold() {
    document.querySelectorAll('[data-hold]').forEach(btn=>{
      const key=btn.dataset.hold;
      btn.addEventListener('pointerdown',e=>{e.preventDefault();held[key]=true;btn.classList.add('held');btn.setPointerCapture(e.pointerId);});
      const up=()=>{held[key]=false;btn.classList.remove('held');if(key==='brake'){if(currentScreen==='drive'&&drive.moved) {playSound('brake');complete('brake');}if(currentScreen==='parking')checkParking();}};
      btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('lostpointercapture',()=>{held[key]=false;btn.classList.remove('held');});
    });
    const keyMap={ArrowUp:'gas',w:'gas',W:'gas',ArrowDown:'brake',s:'brake',S:'brake',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',' ':'brake'};
    window.addEventListener('keydown',e=>{
      if(!['drive','parking'].includes(currentScreen) || document.querySelector('.modal-backdrop:not([hidden])'))return;
      if(e.target.closest('button, input, textarea, select'))return;
      const key=keyMap[e.key];if(!key)return;e.preventDefault();held[key]=true;
    });
    window.addEventListener('keyup',e=>{
      const key=keyMap[e.key];if(!key)return;held[key]=false;
      if(key==='brake'&&currentScreen==='drive'&&drive.moved){playSound('brake');complete('brake');}
      if(key==='brake'&&currentScreen==='parking')checkParking();
    });
    window.addEventListener('blur',releaseControls);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseControls();});
    document.querySelectorAll('[data-gear]').forEach(btn=>btn.addEventListener('click',()=>{
      const g=btn.dataset.gear;
      if(currentScreen==='drive'){drive.gear=g;updateDriveUI();notify(g==='D'?'Drive gear selected':'Reverse gear selected — practice turning!');}
      if(currentScreen==='parking'){park.gear=g;updateParkUI();if(g==='R')notify('REVERSE selected! Roll backward a little, then park.');}
    }));
  }
  let previousTime=0;
  function tick(time){
    const dt=previousTime?Math.min((time-previousTime)/1000,.05):0;
    previousTime=time;
    if(dt){updateDrive(dt);updatePark(dt);}
    requestAnimationFrame(tick);
  }
  function renderProgress() {
    if(!profile)return;
    const p=progress(),done=p.completed.filter(i=>i>=0&&i<lessons.length).length,all=done===lessons.length;
    $('academyNavCount').textContent=done+'/'+lessons.length;
    $('progressNumber').textContent=done;
    $('progressRing').style.setProperty('--pct',(done/lessons.length*100)+'%');
    $('academyProgressLabel').textContent=all?'YOU DID IT! YOU’RE A JUNIOR DRIVER.':'KEEP ON GOING, '+people[profile].short.toUpperCase()+'!';
    $('lessonsRemaining').textContent=all?'ALL COMPLETE!':(lessons.length-done)+' TO GO';
    $('rewardCount').textContent=done+' / '+lessons.length;
    const pick=lessons[selectedLesson];
    $('lessonCounter').textContent='LESSON '+String(selectedLesson+1).padStart(2,'0');
    $('lessonName').textContent=pick.title;
    $('lessonDescription').textContent=pick.info;
    $('lessonInstruction').textContent=pick.hint;
    $('lessonTry').textContent=p.completed.includes(selectedLesson)?'PRACTISE AGAIN ↗':'LET’S DO IT ↗';
    const grid=$('lessonGrid');grid.replaceChildren();
    lessons.forEach((l,i)=>{
      const finished=p.completed.includes(i);
      const b=document.createElement('button');
      b.type='button';b.className='lesson-card'+(finished?' complete':'')+(selectedLesson===i?' selected':'');
      const top=document.createElement('div');top.className='lesson-top';
      const n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0');
      const status=document.createElement('span');status.textContent=finished?'✓ DONE':'○ TO DO';
      top.append(n,status);
      const icon=document.createElement('span');icon.className='lesson-icon';icon.textContent=l.icon;
      const title=document.createElement('strong');title.textContent=l.title;
      const sub=document.createElement('small');sub.textContent=finished?'Nice work, driver!':l.info;
      b.append(top,icon,title,sub);
      b.addEventListener('click',()=>{selectedLesson=i;renderProgress();});
      grid.appendChild(b);
    });
    $('licenceLocked').hidden=all;
    $('licenceUnlocked').hidden=!all;
    $('walletCard').hidden=!all;
    if (all) $('walletName').textContent=people[profile].name.toUpperCase();
    if(all){
      $('licenceName').textContent=people[profile].name.toUpperCase();
      $('licenceNumber').textContent=people[profile].number;
      const day=new Date((p.unlockedAt||'2026-12-12')+'T12:00:00');
      $('licenceIssue').textContent=day.toLocaleDateString('en-CA',{month:'short',year:'numeric'}).toUpperCase();
      $('licenceSignature').textContent=people[profile].short+' ★ junior driver';
      $('licencePicture').style.backgroundImage=p.photo?'url('+p.photo+')':'none';
      $('licencePicture').textContent=p.photo?'':'YOUR PHOTO';
    }
    const badges=[
      {label:'STARTER',icon:'⏻',count:1},
      {label:'BRIGHT LIGHTS',icon:'☼',count:2},
      {label:'OPEN DOORS',icon:'⌁',count:3},
      {label:'ROAD READY',icon:'◉',count:5},
      {label:'PARKING PRO',icon:'▣',count:6},
      {label:'JUNIOR DRIVER',icon:'★',count:6}
    ];
    const collection=$('badgeCollection');collection.replaceChildren();
    badges.forEach(item=>{
      const el=document.createElement('div');el.className='reward-badge'+(done<item.count?' locked':'');
      const icon=document.createElement('span');icon.textContent=item.icon;
      const title=document.createElement('strong');title.textContent=item.label;
      el.append(icon,title);collection.appendChild(el);
    });
    updateParkUI();
  }
  function stopCamera() {
    if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}
    $('cameraVideo').srcObject=null;
  }
  function setPhoto(data) {
    if(!profile) return;
    progress().photo=data;
    persist();renderProgress();
    $('photoPreview').src=data;
    $('photoPreview').hidden=false;
    $('cameraPlaceholder').hidden=true;
    notify('Photo added to your licence!');
  }
  function cropPhoto(source) {
    const c=document.createElement('canvas');c.width=300;c.height=370;
    const x=c.getContext('2d'),w=source.videoWidth||source.naturalWidth,h=source.videoHeight||source.naturalHeight;
    if(!w||!h)return;
    const crop=Math.max(c.width/w,c.height/h);
    const sw=c.width/crop,sh=c.height/crop;
    x.drawImage(source,(w-sw)/2,(h-sh)/2,sw,sh,0,0,c.width,c.height);
    setPhoto(c.toDataURL('image/jpeg',.78));
  }
  async function startCamera() {
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('cameraHelp').textContent='Camera access is unavailable. You can choose a photo instead.';return;}
    try {
      stopCamera();
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:720}},audio:false});
      $('cameraVideo').srcObject=stream;
      await $('cameraVideo').play();
      $('capturePhoto').disabled=false;
      $('cameraPlaceholder').hidden=true;
      $('photoPreview').hidden=true;
      $('cameraHelp').textContent='Ready! Get your best driver smile.';
    } catch(e){$('cameraHelp').textContent='Could not open camera. Choose a photo instead. (The camera needs HTTPS or localhost.)';}
  }
  function licenceDownload() {
    const p=progress();
    if(p.completed.length!==lessons.length)return;
    const c=document.createElement('canvas');c.width=1400;c.height=890;const ctx=c.getContext('2d');
    const bg=ctx.createLinearGradient(0,0,1400,890);bg.addColorStop(0,'#f7faf8');bg.addColorStop(1,'#dde5e5');ctx.fillStyle=bg;ctx.fillRect(0,0,1400,890);
    ctx.fillStyle='#c9323b';ctx.fillRect(0,0,1400,18);ctx.fillRect(0,865,1400,25);
    ctx.fillStyle='#99252d';ctx.font='800 30px Arial';ctx.fillText('CITY OF WILLIAMS LAKE',75,96);
    ctx.fillStyle='#172a34';ctx.font='bold 68px Arial';ctx.fillText('JUNIOR DRIVER’S LICENCE',75,170);
    ctx.font='bold 24px Arial';ctx.fillText('JUST FOR FUN  •  NOT GOVERNMENT ID',78,221);
    ctx.fillStyle='#c9323b';ctx.fillRect(75,246,1250,8);
    ctx.fillStyle='#d4dedf';roundRect(ctx,74,310,385,430,25);ctx.fill();
    const drawDetails=()=>{
      ctx.fillStyle='#516470';ctx.font='bold 24px Arial';ctx.fillText('DRIVER NAME',525,348);
      ctx.fillStyle='#172a34';ctx.font='bold 64px Arial';ctx.fillText(people[profile].name.toUpperCase(),525,424,760);
      ctx.fillStyle='#516470';ctx.font='bold 24px Arial';ctx.fillText('LICENCE NUMBER',525,515);ctx.fillText('ISSUED',960,515);
      ctx.fillStyle='#172a34';ctx.font='bold 36px Arial';ctx.fillText(people[profile].number,525,562);
      const issued=new Date((p.unlockedAt||'2026-12-12')+'T12:00:00');
      ctx.fillText(issued.toLocaleDateString('en-CA',{month:'short',year:'numeric'}).toUpperCase(),960,562);
      ctx.fillStyle='#63747b';ctx.font='italic 36px Georgia';ctx.fillText(people[profile].short+' ★ junior driver',525,670);
      ctx.strokeStyle='#a4b2b7';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(525,700);ctx.lineTo(1260,700);ctx.stroke();
      ctx.fillStyle='#29333a';ctx.font='bold 27px Arial';ctx.fillText('MY TRUCK DRIVER’S CLUB',76,823);
      ctx.textAlign='right';ctx.fillText('★ CLASS JUNIOR',1310,823);ctx.textAlign='left';
      const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='My-Truck-Junior-Licence-'+profile+'.png';a.click();
      notify('Your licence is ready to save!');
    };
    if(p.photo){
      const image=new Image();image.onload=()=>{ctx.drawImage(image,75,312,382,428);drawDetails();};image.onerror=drawDetails;image.src=p.photo;
    }else{
      ctx.fillStyle='#65737c';ctx.font='bold 26px Arial';ctx.fillText('YOUR PHOTO',172,527);drawDetails();
    }
  }
  function setDeliveryText(){
    const now=new Date(),delivery=new Date('2026-12-11T12:00:00-08:00');
    if(now<delivery) {
      const days=Math.ceil((delivery-now)/86400000);
      $('countdown').textContent=days>1?days+' DAYS':days===1?'TOMORROW':'TODAY';
      $('countdownHint').textContent='Friday, Dec 11 · Est. arrival';
    } else {
      $('countdown').textContent='ARRIVED';
      $('countdownHint').textContent='Delivery expected Dec 11, 2026';
    }
  }

  // Spoken directions are optional; every lesson remains playable without audio.
  function speakLesson(step) {
    if (!soundOn || !('speechSynthesis' in window)) {
      if (!soundOn) notify('Turn on sound to hear the lesson.');
      else notify(step.hint);
      return;
    }
    try {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance('Lesson ' + (lessons.indexOf(step) + 1) + '. ' + step.title + '. ' + step.hint);
      utterance.rate = .89;
      utterance.pitch = 1.07;
      utterance.volume = .9;
      utterance.lang = 'en-CA';
      speechSynthesis.speak(utterance);
    } catch (_) { notify(step.hint); }
  }
  let washPainted = false;
  function drawWash() {
    if (washPainted) return;
    const canvas = $('washCanvas'), ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0,0,600,300);
    // Irregular splashes, with clustered droplets and varying wet/dry tones.
    const rand = Math.random;
    for (let i=0; i<85; i++) {
      const x=35+rand()*530, y=42+rand()*216;
      const r=2+Math.pow(rand(),2)*24;
      const color=['91,55,32','126,80,46','153,105,65','72,46,32'][Math.floor(rand()*4)];
      ctx.fillStyle='rgba('+color+','+(.28+rand()*.55)+')';
      ctx.beginPath();
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6, d=r*(.55+rand()*.85);
        const px=x+Math.cos(a)*d, py=y+Math.sin(a)*d;
        if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.closePath();ctx.fill();
      for(let j=0;j<Math.floor(rand()*6);j++){
        const a=rand()*Math.PI*2,d=r*(1.3+rand()*2);
        ctx.beginPath();ctx.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,1+rand()*r*.23,1+rand()*r*.15,a,0,Math.PI*2);ctx.fill();
      }
    }
    washPainted = true;
  }
  function updateWashUI() {
    $('washPercent').textContent=Math.round(washPercent)+'%';
    $('washBar').style.width=washPercent+'%';
    if(washPercent>=100) {
      $('washButton').textContent='✓ SPARKLING CLEAN!';
    } else {
      $('washButton').textContent='◎ WASH!';
    }
  }
  function washAt(e) {
    if(!washDown || washPercent>=100)return;
    drawWash();
    const canvas=$('washCanvas');
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)*600/rect.width;
    const y=(e.clientY-rect.top)*300/rect.height;
    const ctx=canvas.getContext('2d');
    ctx.save();ctx.globalCompositeOperation='destination-out';
    ctx.beginPath();ctx.arc(x,y,46,0,Math.PI*2);ctx.fill();ctx.restore();
    washPercent=Math.min(100,washPercent+2);
    if(washPercent===100) washDone();
    updateWashUI();
  }
  function washDone() {
    $('washCanvas').getContext('2d').clearRect(0,0,600,300);
    playSound('badge');
    notify('★ SPARKLING CLEAN! YOUR TRUCK LOOKS AMAZING.',3400);
  }
  function resetWash() {
    washPercent=0;washPainted=false;drawWash();updateWashUI();
    notify('Here comes the mud! Ready to wash?');
  }
  function washButtonPress() {
    if(washPercent>=100){resetWash();return;}
    washPercent=Math.min(100,washPercent+20);
    const ctx=$('washCanvas').getContext('2d');
    ctx.save();ctx.globalCompositeOperation='destination-out';
    // Clean sweeping bands with each wash-button press.
    const y=(washPercent/100)*320-38;
    ctx.fillRect(0,y,600,62);ctx.restore();
    if(washPercent===100)washDone();updateWashUI();
  }
  function bindAdventure() {
    $('washButton').addEventListener('click',washButtonPress);
    $('washReset').addEventListener('click',resetWash);
    const canvas=$('washCanvas');
    canvas.addEventListener('pointerdown',e=>{
      e.preventDefault();washDown=true;
      canvas.setPointerCapture(e.pointerId);
      washAt(e);
    });
    canvas.addEventListener('pointermove',e=>{if(washDown){e.preventDefault();washAt(e);}});
    canvas.addEventListener('pointerup',()=>{washDown=false;});
    canvas.addEventListener('pointercancel',()=>{washDown=false;});
    canvas.addEventListener('lostpointercapture',()=>{washDown=false;});
  }

  function bindUI() {
    document.querySelectorAll('[data-screen]').forEach(b=>b.addEventListener('click',()=>showScreen(b.dataset.screen)));
    document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>doGarageAction(b.dataset.action)));
    document.querySelectorAll('[data-profile]').forEach(b=>b.addEventListener('click',()=>switchProfile(b.dataset.profile)));
    document.querySelectorAll('[data-fob]').forEach(b=>b.addEventListener('click',()=>fobAction(b.dataset.fob)));
    document.querySelectorAll('[data-close-modal]').forEach(b=>b.addEventListener('click',()=>closeModal(b.closest('.modal-backdrop').id)));
    document.querySelectorAll('.modal-backdrop').forEach(el=>el.addEventListener('click',e=>{if(e.target===el)closeModal(el.id);}));
    document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(m=>closeModal(m.id));});
    document.querySelectorAll('[data-detail]').forEach(b=>b.addEventListener('click',()=>{
      const item=detailItems[b.dataset.detail];
      if(!item)return;
      $('detailTitle').textContent=item.title;
      $('detailImage').src=item.image;
      $('detailImage').alt=item.title;
      $('detailCopy').textContent=item.copy;
      showModal('detailModal');
    }));
    $('walletCard').addEventListener('click',()=>showScreen('licence'));
    $('profileButton').addEventListener('click',()=>showModal('profileModal'));
    $('detailsOpen').addEventListener('click',()=>showModal('detailsSheet'));
    $('rewardsOpen').addEventListener('click',()=>showModal('rewardsModal'));
    $('parkingBack').addEventListener('click',()=>showScreen('academy'));
    document.querySelectorAll('.bottom-sheet .sheet-grip').forEach(grip=>{
      let startY = null;
      grip.addEventListener('pointerdown',e=>{startY=e.clientY;grip.setPointerCapture(e.pointerId);});
      grip.addEventListener('pointerup',e=>{if(startY!==null&&e.clientY-startY>65)closeModal(grip.closest('.modal-backdrop').id);startY=null;});
      grip.addEventListener('pointercancel',()=>{startY=null;});
    });
    $('soundToggle').addEventListener('click',()=>setSound(!soundOn));
    $('driveBeltButton').addEventListener('click',()=>{drive.belt=!drive.belt;playSound('belt');notify(drive.belt?'Seatbelt clicked! Great job.':'Seatbelt off — buckle up before you drive.');if(drive.belt)complete('belt');updateDriveUI();});
    $('driveStartButton').addEventListener('click',()=>doGarageAction('engine'));
    $('driveReset').addEventListener('click',()=>{resetDrive();notify('New drive — you’ve got this!');});
    $('parkingReset').addEventListener('click',()=>{resetPark();notify('New parking challenge!');});
    $('parkingEasy').addEventListener('click',()=>{park.easy=!park.easy;resetPark();$('parkingEasy').textContent=park.easy?'BACK TO NORMAL PARKING':'MAKE IT EASIER';notify(park.easy?'Easy parking mode on':'Regular parking mode on');});
    $('lessonSpeak').addEventListener('click',()=>speakLesson(lessons[selectedLesson]));
    $('lessonTry').addEventListener('click',()=>{const step=lessons[selectedLesson];showScreen(step.target);if(step.event==='fob')showModal('fobModal');speakLesson(step);notify(step.hint,3500);});
    $('academyToLicence').addEventListener('click',()=>showScreen('licence'));
    $('licenceGoAcademy').addEventListener('click',()=>showScreen('academy'));
    $('rewardsAcademy').addEventListener('click',()=>{closeModal('rewardsModal');showScreen('academy');});
    $('photoButton').addEventListener('click',()=>{showModal('photoModal');$('photoPreview').hidden=true;$('cameraPlaceholder').hidden=false;});
    $('startCamera').addEventListener('click',startCamera);
    $('capturePhoto').addEventListener('click',()=>{
      const video=$('cameraVideo');
      if(video.readyState>=2){cropPhoto(video);stopCamera();$('capturePhoto').disabled=true;}
    });
    $('uploadPhoto').addEventListener('change',e=>{
      const file=e.target.files?.[0];if(!file)return;
      if(!file.type.startsWith('image/')){notify('Please choose an image');return;}
      const url=URL.createObjectURL(file),im=new Image();
      im.onload=()=>{cropPhoto(im);URL.revokeObjectURL(url);};
      im.onerror=()=>{URL.revokeObjectURL(url);notify('Could not open that photo');};
      im.src=url;
      e.target.value='';
    });
    $('downloadLicence').addEventListener('click',licenceDownload);
    $('truckImage').addEventListener('load',fitTruckImages);
    $('truckTransitionImage').addEventListener('load',fitTruckImages);
    if(typeof ResizeObserver!=='undefined')new ResizeObserver(fitTruckImages).observe($('truckStage'));
    else window.addEventListener('resize',fitTruckImages);
    fitTruckImages();
    $('truckImage').addEventListener('error',()=>{if(!viewOverride && spin!==2){spin=2;renderTruck();}});
    window.addEventListener('hashchange',()=>{const name=location.hash.slice(1);if(['garage','drive','parking','fun','academy','licence'].includes(name))showScreen(name);});
    bindHold();
    bindAdventure();
  }
  function init() {
    setDeliveryText();
    initSpin();
    bindUI();
    updateGarage();
    resetDrive();
    resetPark();
    if(profile) switchProfile(profile);
    else showModal('profileModal');
    const target=location.hash.slice(1);
    showScreen(['garage','drive','parking','fun','academy','licence'].includes(target)?target:'garage');
    requestAnimationFrame(tick);
    if('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
    }
  }
  init();
})();