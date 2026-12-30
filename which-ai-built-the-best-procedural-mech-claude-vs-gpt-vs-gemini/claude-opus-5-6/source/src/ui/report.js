export const TESTED = [
  'Windows 10, Chrome 159, GeForce RTX 5070, opened as a local file with networking blocked. Zero network requests and zero console errors.',
  'All 12 trials at seed 42 reached the 10 m goal with integrity 100. Goal times: 01 12.5 s, 02 14.7 s, 03 10.9 s, 04 19.2 s, 05 10.8 s, 06 10.6 s, 07 10.4 s, 08 10.8 s, 09 10.5 s, 10 13.0 s, 11 17.5 s, 12 11.5 s.',
  'Firefox 162 and Edge 159: trials 01, 04, 06, 10, 11 and 12 all reached the goal at seed 42, with zero errors. Editing was tested with real pointer and key input in Chrome only.',
  'Trial 04, the asymmetric tripod, fell once and got back up. No other trial fell at seed 42.',
  'Replaying each of the 12 trials ended in exactly the same state as the original.',
  'Real-time frame rate during trials: 172 to 180 FPS on a 180 Hz limit. The 32-legged centipede held 173 FPS at about 0.8 ms per 2 ms physics step.',
  'Extra seeds, outside the browser with the same code: trial 12 seeds 1 to 6 and trial 11 seeds 1 to 4 all reached the goal.',
  'Autopilot on the opening course for 50 s: quadruped, dog, humanoid, spider, hexapod, dinosaur, scorpion and asymmetric did not fall.',
  'Same poses, bit for bit, after renaming every part and shuffling the definitions. The unfamiliar build walked, and collapsed once its supports were removed. Run it yourself above.',
  'Editor: library drag and snap, fit errors, click select, undo, redo, detach mid-stride, typed length change, IK drag, push, saves after reload, JSON export and import, refusal of a bad file.',
  'Course: add, drag live, sculpt soil, save, load, undo. Also click-to-follow, WASD, three cameras, recording view, single step, slow motion, gravity, measured sound output and mute.',
  'Blank build given four legs in the editor, then walked. Random machines from seeds 1 to 4 each walked for 2.5 s without falling.',
];
export const UNTESTED = [
  'Safari, phones, touch input, and integrated or older graphics.',
  'Sound quality by ear. Levels were measured, not listened to.',
  'Fullscreen and gamepads. There is no gamepad support.',
  'Exact replays between different browsers. Browsers round sin, cos and similar functions differently (allowed by ECMA-262, section 21.3.2), so a record made elsewhere can drift from the original. Trial 11 took 17.5 s in Chrome and 20.1 s in Firefox.',
  'Machines with more than 32 legs, and sessions longer than a few minutes.',
];
export const LIMITS = [
  'Known failures on the opening course: the small biped falls on the ramp, the tripod falls repeatedly on obstacles, and the wheeled rover stops at the stairs.',
  'The dog fails steps of 0.1 m. The humanoid and dinosaur fall when shoved forward by 1 m/s while already walking at 1 m/s. Hexapod and scorpion can fall off a 0.9 m beam.',
  'A machine that cannot reposition its legs from where it lies stays down. Only the Reset button lifts it.',
  'Rigid parts at 500 physics steps and 250 control decisions per second. No bending, breaking, heat, battery or hydraulic fluid.',
  'Feet touch as spheres or small sets of points. Wheels touch as spheres. Parts of one machine do not collide with each other, but do collide with detached parts and the world.',
  'Pistons add torque about the joint they span, from force times lever arm. Their own mass moves with the lower mount.',
  'Soft soil is a height grid that sinks under load. It does not flow. Platforms, tiles and the rotating bar are driven bodies that a machine cannot push back.',
  'The controller reads exact joint, contact and terrain state with no sensor noise or delay.',
  'Slip, stability margin, recovery and work are estimates computed from the simulation. Slip is the sum over all feet. Work counts braking as well as driving and ignores motor losses.',
  'Mean margin can be negative. That is normal for a machine that balances dynamically.',
  'A length or mass change typed in while running is applied over 0.7 s so parts do not teleport.',
];
export const NOTES = [
  'One controller drives every machine. It receives links, joints, masses, contacts, terrain samples and a requested speed. It never receives a preset name, trial number or expected result.',
  'Presets hold parts and connections only. There are no clips, scripts, hidden supports or automatic resets.',
  'Substitution: no Tripo or Meshy models were used. All parts, wear and paint are generated in code.',
  'Substitution: no ElevenLabs sounds were used. All sound is synthesized in the browser from physics events.',
  'No paid service was called while making this file, and it contains no keys.',
  'Trial edits use the same commands as the editor. Live changes happen without a pause or respawn.',
];
export const LICENSES = [
  'MuJoCo 4.2.0 WebAssembly build, copyright DeepMind Technologies Limited. Apache License 2.0: apache.org/licenses/LICENSE-2.0. Source: github.com/google-deepmind/mujoco. Unmodified.',
  'three.js 0.188, copyright 2010-2026 three.js authors. MIT License: Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
  'Models, textures, sounds and interface: original to this project.',
];
