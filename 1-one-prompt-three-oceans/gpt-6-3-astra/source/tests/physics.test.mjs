import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Body,Sea,Boat,bakeChart,marks,depth,presets,sounding,hazards,navigable} from '../src/physics.js';

const dt=1/90, close=(x,y,tol=1e-6)=>assert.ok(Math.abs(x-y)<tol,x+' != '+y);
bakeChart();
const run=(s,b,n,drive=0,turn=0)=>{for(let i=0;i<n;i++){s.tick(dt);b.advance(s,dt,drive,turn)}};

test('spawns and marks clear water, lighthouse on dry land, shallows soften waves',()=>{
  assert.equal(sounding(-82,-24),0);
  for(const [x,z] of [[0,0],...marks])assert.ok(navigable(x,z,3));
  close(depth(6,30),30);close(depth(0,30),0);
  const s=new Sea();
  for(const w of s.trains)w.p=Math.PI/2;
  const a=s.at(0,0);
  for(const w of s.trains)w.p=Math.PI/2+w.x*82+w.z*24;
  close(s.at(-82,-24)/a,.11);
});
test('no waves yields level trim, half wave height halves amplitude at fixed phase',()=>{
  const sea=new Sea(),b=new Boat();
  const y=sea.at(0,0);
  sea.wave*=.5;sea.tick(0);close(sea.at(0,0),y*.5);
  sea.target.wave=0;run(sea,b,900);
  close(b.position.y,0);close(b.pitch,0);close(b.roll,0);
});
test('wind affects propagation, depth affects dispersion, and storm changes height',()=>{
  const base=new Sea(),wind=new Sea(),shallow=new Sea(),storm=new Sea();
  wind.target.wind=50;shallow.target.depth=3;storm.target.storm=100;
  for(const s of [base,wind,shallow,storm])for(let i=0;i<100;i++)s.tick(dt);
  assert.ok(wind.trains[0].p<base.trains[0].p);
  assert.ok(shallow.trains[0].p>base.trains[0].p);
  assert.ok(storm.trains[0].amp>base.trains[0].amp);
});
test('one stationary minute per preset, finite attitude and bounded buoyancy error',()=>{
  for(const p of Object.keys(presets)){
    const s=new Sea(),b=new Boat(),mark=new Body(-14,2,.59,.59);
    s.target={...presets[p]};
    let max=0,error=0,buoyTravel=0,pitch=0,roll=0;
    for(let i=0;i<5400;i++){
      run(s,b,1);
      mark.float(s,dt);
      const delta=s.at(0,0)-b.position.y;
      max=Math.max(max,Math.abs(delta));error+=Math.abs(delta);
      buoyTravel=Math.max(buoyTravel,Math.abs(mark.position.y));
      pitch=Math.max(pitch,Math.abs(b.pitch));roll=Math.max(roll,Math.abs(b.roll));
    }
    console.log(p,{maxError:max,meanError:error/5400,buoyTravel,pitch,roll});
    assert.ok(max<.8&&error/5400<.2);
    assert.ok(buoyTravel>.07&&pitch>.02&&pitch<.7&&roll>.02&&roll<.76);
  }
});
test('acceleration, inertia, steering to starboard, drag and powered reverse',()=>{
  const s=new Sea(),b=new Boat();
  run(s,b,270,1);assert.ok(b.speed>6&&b.position.z< -10);
  const speed=b.speed;run(s,b,80,0,1);
  assert.ok(b.heading>.2&&b.speed<speed&&b.position.x>0);
  run(s,b,405,-1);assert.ok(b.speed< -2);
});
test('buoy and shelf stop the bow, reverse releases the hull, chart has bounds',()=>{
  const s=new Sea(),b=new Boat();
  hazards.push({x:0,z:-11,r:.54});
  run(s,b,450,1);assert.ok(b.obstructed&&b.position.z> -7.1&&b.position.z< -6.5);
  run(s,b,180,-1);assert.ok(!b.obstructed&&b.speed<0);hazards.pop();
  const b2=new Boat();b2.heading=-Math.PI/2;
  run(s,b2,1350,1);assert.ok(b2.obstructed&&b2.position.x< -25&&b2.position.x> -64);
  assert.ok(depth(sounding(b2.position.x-2.42,0),s.depth)>.75);
  assert.equal(navigable(220,0,9),false);
});
