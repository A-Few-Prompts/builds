// Aura Residence — Smart Home State, Simulation Engine, Modes & Automation Rules

export const ROOM_META = [
  {
    id: 'living',
    name: 'Living Lounge',
    shortName: 'Living',
    floor: 1,
    area: 55.8,
    icon: 'sofa',
    cameraPos: [-11.5, 5.2, 10.2],
    cameraTarget: [-4.8, 1.4, 0.2],
    pinPos: [-4.9, 2.5, 0.4],
    bounds: { x1: -8.0, x2: -1.8, z1: -4.5, z2: 4.5, y: 0.28 },
    defaultTemp: 21.5,
  },
  {
    id: 'kitchen',
    name: 'Kitchen & Dining',
    shortName: 'Kitchen',
    floor: 1,
    area: 32.2,
    icon: 'utensils',
    cameraPos: [11.2, 5.0, 9.8],
    cameraTarget: [4.8, 1.3, 1.8],
    pinPos: [4.9, 2.5, 1.8],
    bounds: { x1: 1.8, x2: 8.0, z1: -0.7, z2: 4.5, y: 0.28 },
    defaultTemp: 21.0,
  },
  {
    id: 'foyer',
    name: 'Grand Foyer',
    shortName: 'Foyer',
    floor: 1,
    area: 32.4,
    icon: 'door',
    cameraPos: [0.4, 5.4, -10.8],
    cameraTarget: [0.0, 1.7, -0.8],
    pinPos: [0.0, 2.6, -1.2],
    bounds: { x1: -1.8, x2: 1.8, z1: -4.5, z2: 4.5, y: 0.28 },
    defaultTemp: 20.5,
  },
  {
    id: 'garage',
    name: 'EV Garage & Hub',
    shortName: 'Garage',
    floor: 1,
    area: 23.6,
    icon: 'car',
    cameraPos: [14.2, 6.8, -8.5],
    cameraTarget: [5.0, 1.2, -2.6],
    pinPos: [5.2, 2.4, -2.6],
    bounds: { x1: 1.8, x2: 8.0, z1: -4.5, z2: -0.7, y: 0.28 },
    defaultTemp: 18.0,
  },
  {
    id: 'master',
    name: 'Master Suite',
    shortName: 'Master',
    floor: 2,
    area: 34.8,
    icon: 'bed',
    cameraPos: [-12.5, 8.2, 9.5],
    cameraTarget: [-5.2, 4.9, 1.4],
    pinPos: [-5.2, 5.9, 1.4],
    bounds: { x1: -8.5, x2: -1.8, z1: -1.2, z2: 4.0, y: 3.83 },
    defaultTemp: 20.5,
  },
  {
    id: 'bath',
    name: 'Spa Bathroom',
    shortName: 'Spa Bath',
    floor: 2,
    area: 22.1,
    icon: 'bath',
    cameraPos: [-12.0, 8.5, -8.5],
    cameraTarget: [-5.2, 4.9, -2.8],
    pinPos: [-5.2, 5.9, -2.8],
    bounds: { x1: -8.5, x2: -1.8, z1: -4.5, z2: -1.2, y: 3.83 },
    defaultTemp: 23.0,
  },
  {
    id: 'office',
    name: 'Executive Study',
    shortName: 'Study',
    floor: 2,
    area: 26.2,
    icon: 'monitor',
    cameraPos: [11.8, 8.0, 8.8],
    cameraTarget: [4.7, 4.9, 1.7],
    pinPos: [4.7, 5.9, 1.7],
    bounds: { x1: 1.8, x2: 7.5, z1: -0.6, z2: 4.0, y: 3.83 },
    defaultTemp: 21.0,
  },
  {
    id: 'guest',
    name: 'Guest Loft',
    shortName: 'Guest',
    floor: 2,
    area: 22.2,
    icon: 'sparkles',
    cameraPos: [11.2, 8.2, -9.0],
    cameraTarget: [4.7, 4.9, -2.5],
    pinPos: [4.7, 5.9, -2.5],
    bounds: { x1: 1.8, x2: 7.5, z1: -4.5, z2: -0.6, y: 3.83 },
    defaultTemp: 20.0,
  },
  {
    id: 'terrace',
    name: 'Terrace & Pool',
    shortName: 'Terrace',
    floor: 1,
    area: 118.0,
    icon: 'waves',
    cameraPos: [-10.5, 7.6, 17.5],
    cameraTarget: [0.0, 1.1, 7.8],
    pinPos: [-1.8, 1.8, 8.0],
    bounds: { x1: -8.8, x2: 8.8, z1: 4.8, z2: 10.8, y: 0.08 },
    defaultTemp: 22.0,
  },
];

export const HOME_MODES = {
  day: { id: 'day', label: 'Day', desc: 'Balanced daylight, open shades, standby climate' },
  entertainment: { id: 'entertainment', label: 'Cinema', desc: 'Warm ambient dim, OLED TV, fireplace & pool LEDs' },
  sleep: { id: 'sleep', label: 'Sleep', desc: 'Blackout blinds, locked perimeter, cool Master Suite' },
  away: { id: 'away', label: 'Away', desc: 'Security armed, all doors locked, eco setback' },
  eco: { id: 'eco', label: 'Eco', desc: 'Peak efficiency, solar-first loads, passive daylight' },
};

export const CAMERA_FEEDS = [
  {
    id: 'cam_front',
    code: 'CAM-01',
    name: 'Front Entry',
    roomId: 'foyer',
    mountPos: [-2.35, 3.35, -4.72],
    baseLookAt: [0.5, 1.25, -7.2],
    fov: 56,
    pan: 0,
    tilt: 0,
    active: true,
    irAuto: true,
    irForced: false,
    motionDetected: false,
  },
  {
    id: 'cam_pool',
    code: 'CAM-02',
    name: 'Pool & Terrace',
    roomId: 'terrace',
    mountPos: [7.6, 3.45, 4.65],
    baseLookAt: [-2.6, 0.7, 8.2],
    fov: 60,
    pan: 0,
    tilt: 0,
    active: true,
    irAuto: true,
    irForced: false,
    motionDetected: false,
  },
  {
    id: 'cam_drive',
    code: 'CAM-03',
    name: 'Driveway & EV',
    roomId: 'garage',
    mountPos: [8.18, 3.55, 0.15],
    baseLookAt: [10.4, 1.0, -3.5],
    fov: 58,
    pan: 0,
    tilt: 0,
    active: true,
    irAuto: true,
    irForced: false,
    motionDetected: false,
  },
  {
    id: 'cam_living',
    code: 'CAM-04',
    name: 'Living Lounge',
    roomId: 'living',
    mountPos: [-7.62, 3.18, 4.18],
    baseLookAt: [-3.9, 1.25, -2.5],
    fov: 64,
    pan: 0,
    tilt: 0,
    active: true,
    irAuto: true,
    irForced: false,
    motionDetected: true,
  },
];

export function kelvinToRGB(kelvin) {
  const temp = Math.max(1800, Math.min(8000, kelvin)) / 100;
  let r, g, b;
  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return { r: clamp(r), g: clamp(g), b: clamp(b) };
}

export function kelvinToHex(kelvin) {
  const { r, g, b } = kelvinToRGB(kelvin);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function createInitialState() {
  return {
    selectedRoom: 'living',
    activeTab: 'room', // room | energy | security | routines
    viewMode: 'exterior', // exterior | cutaway | floorplan
    floorFilter: 'all', // all | 1 | 2
    homeMode: 'entertainment', // starts in Golden Hour Showcase so interior lights, pool, fireplace & exterior architecture look jaw-dropping on first load!
    timeOfDay: 18.35, // 18:21 Golden Hour dusk transition — incredible warm sky + glowing house interior!
    timePlaying: false,
    timeSpeed: 0.45, // hours per real second when playing
    unit: 'C', // C | F
    showPins: false,
    showCameraCones: false,
    panelOpen: true,
    leftRailOpen: true,
    securityArmed: false,
    selectedCamera: 'cam_living',
    outdoorTemp: 19.2,
    batterySoc: 78.4, // % of 13.5 kWh home battery
    batteryCapacityKwh: 13.5,
    evChargeSoc: 64.0, // % of 75 kWh EV battery
    energyTimeframe: '24h', // live | 24h | 7d

    rooms: {
      living: {
        lightOn: true,
        brightness: 72,
        kelvin: 2800,
        targetTemp: 21.5,
        currentTemp: 21.4,
        hvacMode: 'auto', // auto | cool | heat | eco | off
        blinds: 68, // 0 = closed, 100 = open
        occupied: true,
        lastMotion: 'Active now',
      },
      kitchen: {
        lightOn: true,
        brightness: 80,
        kelvin: 3200,
        targetTemp: 21.0,
        currentTemp: 21.2,
        hvacMode: 'auto',
        blinds: 82,
        occupied: true,
        lastMotion: 'Active now',
      },
      foyer: {
        lightOn: true,
        brightness: 65,
        kelvin: 2900,
        targetTemp: 20.5,
        currentTemp: 20.4,
        hvacMode: 'auto',
        blinds: 100,
        occupied: false,
        lastMotion: '6 min ago',
      },
      garage: {
        lightOn: true,
        brightness: 55,
        kelvin: 4500,
        targetTemp: 18.0,
        currentTemp: 18.6,
        hvacMode: 'eco',
        blinds: 100,
        occupied: false,
        lastMotion: '24 min ago',
      },
      master: {
        lightOn: true,
        brightness: 48,
        kelvin: 2600,
        targetTemp: 20.5,
        currentTemp: 20.8,
        hvacMode: 'cool',
        blinds: 55,
        occupied: false,
        lastMotion: '12 min ago',
      },
      bath: {
        lightOn: true,
        brightness: 62,
        kelvin: 3400,
        targetTemp: 23.0,
        currentTemp: 22.8,
        hvacMode: 'heat',
        blinds: 40,
        occupied: false,
        lastMotion: '18 min ago',
      },
      office: {
        lightOn: true,
        brightness: 78,
        kelvin: 4200,
        targetTemp: 21.0,
        currentTemp: 21.1,
        hvacMode: 'auto',
        blinds: 72,
        occupied: true,
        lastMotion: 'Active now',
      },
      guest: {
        lightOn: false,
        brightness: 40,
        kelvin: 3000,
        targetTemp: 20.0,
        currentTemp: 20.1,
        hvacMode: 'eco',
        blinds: 60,
        occupied: false,
        lastMotion: '3 hrs ago',
      },
      terrace: {
        lightOn: true,
        brightness: 84,
        kelvin: 2700,
        targetTemp: 22.0,
        currentTemp: 19.2,
        hvacMode: 'off',
        blinds: 100,
        occupied: false,
        lastMotion: '9 min ago',
      },
    },

    doors: {
      frontDoor: { id: 'frontDoor', name: 'Pivot Front Door', roomId: 'foyer', locked: true, open: false },
      patioDoor: { id: 'patioDoor', name: 'Patio Sliding Glass', roomId: 'kitchen', locked: false, open: false },
      balconyDoor: { id: 'balconyDoor', name: 'Master Balcony Door', roomId: 'master', locked: true, open: false },
      garageDoor: { id: 'garageDoor', name: 'Smart Garage Door', roomId: 'garage', locked: true, open: false },
    },

    appliances: {
      livingTv: { id: 'livingTv', name: '75" OLED Smart TV', roomId: 'living', on: true, watts: 210, category: 'appliances', icon: 'tv', detail: 'Cinema 4K HDR' },
      fireplace: { id: 'fireplace', name: 'Linear Hearth Fireplace', roomId: 'living', on: true, watts: 1450, category: 'hvac', icon: 'flame', detail: 'Warm Amber Glow' },
      soundbar: { id: 'soundbar', name: 'Spatial Hi-Fi Audio', roomId: 'living', on: true, watts: 85, category: 'appliances', icon: 'music', detail: 'Acoustic Lounge' },
      cooktop: { id: 'cooktop', name: 'Induction Cooktop', roomId: 'kitchen', on: false, watts: 2200, category: 'appliances', icon: 'flame', detail: '4-Zone Induction' },
      oven: { id: 'oven', name: 'Steam Convection Oven', roomId: 'kitchen', on: true, watts: 1650, category: 'appliances', icon: 'oven', detail: '190°C Roast' },
      espresso: { id: 'espresso', name: 'Barista Espresso Hub', roomId: 'kitchen', on: true, watts: 140, category: 'appliances', icon: 'coffee', detail: 'Standby Ready' },
      fridge: { id: 'fridge', name: 'Smart French Fridge', roomId: 'kitchen', on: true, watts: 120, category: 'appliances', icon: 'fridge', detail: '3°C · Eco Chill' },
      evCharger: { id: 'evCharger', name: 'Wallbox EV Charger', roomId: 'garage', on: true, watts: 7400, category: 'ev', icon: 'zap', detail: '7.4 kW Level 2' },
      masterFan: { id: 'masterFan', name: 'Architectural Ceiling Fan', roomId: 'master', on: true, speed: 2, watts: 42, category: 'hvac', icon: 'fan', detail: 'Speed 2 · Breeze' },
      masterTv: { id: 'masterTv', name: 'Suite OLED Frame TV', roomId: 'master', on: false, watts: 140, category: 'appliances', icon: 'tv', detail: 'Art Mode' },
      spaTub: { id: 'spaTub', name: 'Heated Soaking Tub', roomId: 'bath', on: true, watts: 1200, category: 'appliances', icon: 'bath', detail: '40°C · Steam' },
      vanityMirror: { id: 'vanityMirror', name: 'Backlit Vanity Mirrors', roomId: 'bath', on: true, watts: 65, category: 'lighting', icon: 'sun', detail: 'Defog Active' },
      workstation: { id: 'workstation', name: 'Dual 5K Workstation', roomId: 'office', on: true, watts: 380, category: 'appliances', icon: 'monitor', detail: 'Studio Active' },
      guestSpeaker: { id: 'guestSpeaker', name: 'Ambient Smart Speaker', roomId: 'guest', on: false, watts: 18, category: 'appliances', icon: 'music', detail: 'Standby' },
      poolLights: { id: 'poolLights', name: 'Underwater Pool LEDs', roomId: 'terrace', on: true, color: 'aqua', watts: 110, category: 'pool', icon: 'waves', detail: 'Aqua Glow' },
      poolHeater: { id: 'poolHeater', name: 'Infinity Pool Heater', roomId: 'terrace', on: true, watts: 2600, category: 'pool', icon: 'thermometer', detail: '28.5°C Target' },
      firePit: { id: 'firePit', name: 'Terrace Stone Fire Pit', roomId: 'terrace', on: true, watts: 95, category: 'pool', icon: 'flame', detail: 'Evening Flame' },
    },

    cameras: CAMERA_FEEDS.map((c) => ({ ...c })),

    routines: [
      {
        id: 'r_sunset',
        name: 'Golden Hour Welcome',
        enabled: true,
        triggerType: 'time',
        triggerValue: '18:15',
        triggerLabel: 'At Dusk (18:15)',
        actionType: 'preset_dusk',
        actionLabel: 'Terrace & Pool LEDs ON · Living 2700K',
        lastRun: '18:15',
      },
      {
        id: 'r_solar_ev',
        name: 'Solar Surplus EV Boost',
        enabled: true,
        triggerType: 'solar',
        triggerValue: '4.0',
        triggerLabel: 'When Solar > 4.0 kW',
        actionType: 'ev_on',
        actionLabel: 'Start Wallbox EV Charger (7.4 kW)',
        lastRun: '13:10',
      },
      {
        id: 'r_motion_foyer',
        name: 'Night Entry Pathway',
        enabled: true,
        triggerType: 'motion',
        triggerValue: 'foyer',
        triggerLabel: 'Motion in Grand Foyer',
        actionType: 'foyer_warm',
        actionLabel: 'Foyer Light 65% Warm · Capture CAM-01',
        lastRun: '18:14',
      },
      {
        id: 'r_sleep_lock',
        name: 'Midnight Perimeter Lock',
        enabled: true,
        triggerType: 'time',
        triggerValue: '23:00',
        triggerLabel: 'Daily at 23:00',
        actionType: 'mode_sleep',
        actionLabel: 'Activate Sleep Mode & Lock All Doors',
        lastRun: 'Yesterday',
      },
      {
        id: 'r_morning_shades',
        name: 'Sunrise Passive Daylight',
        enabled: false,
        triggerType: 'time',
        triggerValue: '07:00',
        triggerLabel: 'Daily at 07:00',
        actionType: 'shades_open',
        actionLabel: 'Open All Motorized Blinds to 90%',
        lastRun: 'Never',
      },
    ],

    eventLog: [
      { time: '18:20', text: 'Cinema ambience active — Living 2800K, Pool Aqua LEDs ON', type: 'mode' },
      { time: '18:15', text: 'Routine "Golden Hour Welcome" executed automatically', type: 'routine' },
      { time: '18:12', text: 'Occupancy detected in Living Lounge & Executive Study', type: 'sensor' },
      { time: '18:04', text: 'Wallbox EV Charger active (64% SoC · 7.4 kW)', type: 'energy' },
    ],

    // Live calculated telemetry
    telemetry: {
      totalKw: 0,
      solarKw: 0,
      batteryKw: 0, // positive = discharging, negative = charging
      gridKw: 0, // positive = importing, negative = exporting
      dailyKwh: 31.4,
      dailySolarKwh: 26.8,
      dailyCostUsd: 2.18,
      breakdown: {
        hvac: 0,
        lighting: 0,
        appliances: 0,
        ev: 0,
        pool: 0,
      },
      history24h: [],
      liveSeries: [],
    },
  };
}

export function formatTime(hoursFloat) {
  const wrapped = ((hoursFloat % 24) + 24) % 24;
  const h = Math.floor(wrapped);
  const m = Math.floor((wrapped - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTemp(celsius, unit) {
  if (unit === 'F') {
    return `${(celsius * 9 / 5 + 32).toFixed(1)}°F`;
  }
  return `${celsius.toFixed(1)}°C`;
}

export function computeSolarKw(timeOfDay) {
  // Realistic solar PV array (8.8 kW peak south-facing roof array)
  if (timeOfDay < 6.0 || timeOfDay > 19.6) return 0;
  const norm = (timeOfDay - 6.0) / 13.6;
  const bell = Math.sin(norm * Math.PI);
  return Math.max(0, 8.6 * Math.pow(bell, 1.55));
}

export function computeEnergyTelemetry(state) {
  let lightingW = 0;
  let hvacW = 0;
  let appliancesW = 0;
  let evW = 0;
  let poolW = 0;

  // Room lighting + HVAC
  for (const [roomId, room] of Object.entries(state.rooms)) {
    if (room.lightOn) {
      const fixtureBase = roomId === 'living' || roomId === 'terrace' ? 190 : roomId === 'kitchen' || roomId === 'master' ? 145 : 95;
      lightingW += fixtureBase * (room.brightness / 100);
    }
    if (room.hvacMode !== 'off' && roomId !== 'terrace') {
      const diff = Math.abs(room.targetTemp - room.currentTemp);
      const ambientLoad = Math.abs(room.targetTemp - state.outdoorTemp) * 18;
      const modeMult = room.hvacMode === 'eco' ? 0.52 : 1.0;
      const activeCompressor = diff > 0.25 ? 420 * Math.min(1.5, diff) : 65;
      hvacW += (activeCompressor + ambientLoad) * modeMult;
    }
  }

  // Appliances
  for (const app of Object.values(state.appliances)) {
    if (!app.on) continue;
    let w = app.watts;
    if (app.id === 'masterFan' && app.speed) {
      w = app.speed === 1 ? 18 : app.speed === 2 ? 42 : 76;
    }
    if (app.category === 'lighting') lightingW += w;
    else if (app.category === 'hvac') hvacW += w;
    else if (app.category === 'ev') evW += w;
    else if (app.category === 'pool') poolW += w;
    else appliancesW += w;
  }

  // Always-on home hub / security / network baseline
  appliancesW += 165;

  const totalKw = (lightingW + hvacW + appliancesW + evW + poolW) / 1000;
  const solarKw = computeSolarKw(state.timeOfDay);
  const netBeforeBattery = totalKw - solarKw;

  let batteryKw = 0;
  if (netBeforeBattery > 0 && state.batterySoc > 12) {
    batteryKw = Math.min(5.0, netBeforeBattery); // discharging to help home
  } else if (netBeforeBattery < 0 && state.batterySoc < 99) {
    batteryKw = Math.max(-5.0, netBeforeBattery); // charging from excess solar
  }
  const gridKw = netBeforeBattery - batteryKw;

  state.telemetry.totalKw = Number(totalKw.toFixed(2));
  state.telemetry.solarKw = Number(solarKw.toFixed(2));
  state.telemetry.batteryKw = Number(batteryKw.toFixed(2));
  state.telemetry.gridKw = Number(gridKw.toFixed(2));
  state.telemetry.breakdown = {
    hvac: Number((hvacW / 1000).toFixed(2)),
    lighting: Number((lightingW / 1000).toFixed(2)),
    appliances: Number((appliancesW / 1000).toFixed(2)),
    ev: Number((evW / 1000).toFixed(2)),
    pool: Number((poolW / 1000).toFixed(2)),
  };

  // Update 24h profile cleanly from diurnal curve + live value at current hour
  const curHour = Math.floor(((state.timeOfDay % 24) + 24) % 24);
  const baseLoadCurve = [
    1.4, 1.2, 1.1, 1.1, 1.2, 1.6, 2.8, 4.1, 3.6, 2.9, 3.4, 4.2,
    5.1, 6.2, 5.4, 4.3, 4.8, 6.2, 8.4, 7.6, 5.8, 4.4, 3.1, 1.9,
  ];
  state.telemetry.history24h = baseLoadCurve.map((load, h) => ({
    hour: h,
    load: h === curHour ? Number(totalKw.toFixed(2)) : load,
    solar: h === curHour ? Number(solarKw.toFixed(2)) : Number(computeSolarKw(h + 0.5).toFixed(2)),
  }));

  return state.telemetry;
}

export function getRoomWatts(state, roomId) {
  const room = state.rooms[roomId];
  let w = 0;
  if (room && room.lightOn) {
    const fixtureBase = roomId === 'living' || roomId === 'terrace' ? 190 : roomId === 'kitchen' || roomId === 'master' ? 145 : 95;
    w += fixtureBase * (room.brightness / 100);
  }
  for (const app of Object.values(state.appliances)) {
    if (app.roomId === roomId && app.on) {
      w += app.id === 'masterFan' ? (app.speed === 1 ? 18 : app.speed === 2 ? 42 : 76) : app.watts;
    }
  }
  return Math.round(w);
}

export function applyHomeMode(state, modeId, addLog) {
  state.homeMode = modeId;
  const r = state.rooms;
  const d = state.doors;
  const a = state.appliances;

  if (modeId === 'day') {
    state.securityArmed = false;
    Object.values(r).forEach((room) => {
      room.lightOn = false;
      room.brightness = 45;
      room.kelvin = 4200;
      room.blinds = 90;
      room.hvacMode = 'auto';
      room.targetTemp = 21.5;
    });
    r.office.lightOn = true;
    r.office.brightness = 55;
    r.kitchen.lightOn = true;
    r.kitchen.brightness = 35;
    r.terrace.lightOn = false;
    d.frontDoor.locked = true;
    d.patioDoor.locked = false;
    d.balconyDoor.locked = false;
    a.livingTv.on = false;
    a.fireplace.on = false;
    a.cooktop.on = false;
    a.oven.on = false;
    a.espresso.on = true;
    a.evCharger.on = true;
    a.masterFan.on = false;
    a.spaTub.on = false;
    a.workstation.on = true;
    a.poolLights.on = false;
    a.poolHeater.on = false;
    a.firePit.on = false;
    addLog('Mode "Day" applied — Shades open 90%, natural daylight priority', 'mode');
  } else if (modeId === 'entertainment') {
    state.securityArmed = false;
    r.living.lightOn = true; r.living.brightness = 36; r.living.kelvin = 2450; r.living.blinds = 35; r.living.targetTemp = 21.0;
    r.kitchen.lightOn = true; r.kitchen.brightness = 60; r.kitchen.kelvin = 2800; r.kitchen.blinds = 75;
    r.foyer.lightOn = true; r.foyer.brightness = 55; r.foyer.kelvin = 2700;
    r.master.lightOn = true; r.master.brightness = 30; r.master.kelvin = 2500;
    r.office.lightOn = false;
    r.guest.lightOn = false;
    r.terrace.lightOn = true; r.terrace.brightness = 92; r.terrace.kelvin = 2600;
    d.patioDoor.locked = false;
    d.frontDoor.locked = true;
    a.livingTv.on = true;
    a.fireplace.on = true;
    a.soundbar.on = true;
    a.oven.on = true;
    a.poolLights.on = true;
    a.poolLights.color = 'aqua';
    a.poolHeater.on = true;
    a.firePit.on = true;
    addLog('Mode "Cinema / Entertainment" applied — Warm 2450K glow, OLED TV, Fireplace & Pool ON', 'mode');
  } else if (modeId === 'sleep') {
    state.securityArmed = true;
    Object.entries(r).forEach(([id, room]) => {
      room.lightOn = id === 'foyer' || id === 'terrace';
      room.brightness = id === 'foyer' ? 12 : id === 'terrace' ? 22 : 0;
      room.kelvin = 2300;
      room.blinds = 0;
      room.hvacMode = id === 'master' ? 'cool' : 'eco';
      room.targetTemp = id === 'master' ? 19.5 : 19.0;
    });
    Object.values(d).forEach((door) => {
      door.open = false;
      door.locked = true;
    });
    a.livingTv.on = false;
    a.fireplace.on = false;
    a.soundbar.on = false;
    a.cooktop.on = false;
    a.oven.on = false;
    a.espresso.on = false;
    a.masterFan.on = true;
    a.masterFan.speed = 1;
    a.masterTv.on = false;
    a.spaTub.on = false;
    a.vanityMirror.on = false;
    a.workstation.on = false;
    a.poolLights.on = false;
    a.poolHeater.on = false;
    a.firePit.on = false;
    addLog('Mode "Sleep" applied — Blackout blinds, perimeter locked, Master 19.5°C', 'mode');
  } else if (modeId === 'away') {
    state.securityArmed = true;
    Object.values(r).forEach((room) => {
      room.lightOn = false;
      room.brightness = 0;
      room.blinds = 15;
      room.hvacMode = 'eco';
      room.targetTemp = 18.0;
      room.occupied = false;
    });
    Object.values(d).forEach((door) => {
      door.open = false;
      door.locked = true;
    });
    Object.values(a).forEach((app) => {
      app.on = app.id === 'fridge';
    });
    addLog('Mode "Away" applied — Security Armed, all doors locked, standby devices OFF', 'mode');
  } else if (modeId === 'eco') {
    state.securityArmed = false;
    Object.entries(r).forEach(([id, room]) => {
      room.blinds = 95;
      room.hvacMode = 'eco';
      room.targetTemp = 20.0;
      if (room.lightOn) {
        room.brightness = Math.min(room.brightness, 40);
        room.kelvin = 4000;
      }
      if (id === 'guest' || id === 'garage' || id === 'terrace') room.lightOn = false;
    });
    a.fireplace.on = false;
    a.poolHeater.on = false;
    a.poolLights.on = false;
    a.firePit.on = false;
    a.spaTub.on = false;
    a.oven.on = false;
    a.cooktop.on = false;
    a.evCharger.on = computeSolarKw(state.timeOfDay) > 3.5;
    addLog('Mode "Energy Saving" applied — Eco HVAC setback, high-load appliances paused', 'mode');
  }
  computeEnergyTelemetry(state);
}

export function executeRoutineAction(state, routine, addLog) {
  const r = state.rooms;
  const d = state.doors;
  const a = state.appliances;

  if (routine.actionType === 'preset_dusk') {
    r.terrace.lightOn = true; r.terrace.brightness = 88; r.terrace.kelvin = 2650;
    r.living.lightOn = true; r.living.brightness = 65; r.living.kelvin = 2700;
    r.foyer.lightOn = true; r.foyer.brightness = 60; r.foyer.kelvin = 2700;
    a.poolLights.on = true;
    a.firePit.on = true;
  } else if (routine.actionType === 'ev_on') {
    a.evCharger.on = true;
  } else if (routine.actionType === 'foyer_warm') {
    r.foyer.lightOn = true; r.foyer.brightness = 68; r.foyer.kelvin = 2750;
    r.foyer.occupied = true; r.foyer.lastMotion = 'Just now';
    const cam = state.cameras.find((c) => c.id === 'cam_front');
    if (cam) cam.motionDetected = true;
  } else if (routine.actionType === 'mode_sleep') {
    applyHomeMode(state, 'sleep', () => {});
  } else if (routine.actionType === 'shades_open') {
    Object.values(r).forEach((room) => { room.blinds = 90; });
  } else if (routine.actionType === 'lock_all') {
    Object.values(d).forEach((door) => { door.open = false; door.locked = true; });
    state.securityArmed = true;
  } else if (routine.actionType === 'lights_off') {
    Object.values(r).forEach((room) => { room.lightOn = false; });
  } else if (routine.actionType === 'mode_eco') {
    applyHomeMode(state, 'eco', () => {});
  } else if (routine.actionType === 'mode_cinema') {
    applyHomeMode(state, 'entertainment', () => {});
  } else if (routine.actionType === 'pool_party') {
    r.terrace.lightOn = true; r.terrace.brightness = 95;
    a.poolLights.on = true; a.poolLights.color = 'sunset';
    a.firePit.on = true; a.poolHeater.on = true;
  }

  routine.lastRun = formatTime(state.timeOfDay);
  computeEnergyTelemetry(state);
  addLog(`Routine "${routine.name}" triggered — ${routine.actionLabel}`, 'routine');
}
