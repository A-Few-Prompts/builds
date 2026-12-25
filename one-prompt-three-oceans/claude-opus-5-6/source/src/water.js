import * as THREE from 'three';
import { NOISE, SEA, SKYMAP, OPTICS } from './glsl.js';
import { HULL_GLSL } from './hull.js';
export function makeWater(U, scale = 1) {
  // Camera-centred polar grid: centimetres apart underfoot, stretching to the horizon.
  const A = Math.round(416 * scale), R = Math.round(330 * scale), pos = new Float32Array((A * (R + 1)) * 3), idx = [];
  for (let i = 0; i <= R; i++) { const q = i / R, r = i === 0 ? .02 : .25 * (Math.exp(q * 6.2) - 1) + 6500 * Math.max(0, q - .72) ** 3 / .28 ** 3 + q * 6; for (let j = 0; j < A; j++) { const a = (j + (i & 1) * .5) / A * Math.PI * 2, o = (i * A + j) * 3; pos[o] = Math.cos(a) * r; pos[o + 1] = r; pos[o + 2] = Math.sin(a) * r; } }
  for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * A + j, b = i * A + (j + 1) % A, c = a + A, d = b + A; if (i & 1) idx.push(a, b, d, a, d, c); else idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide, glslVersion: THREE.GLSL3,
    vertexShader: `precision highp sampler2D; ${SEA} uniform vec2 uGridC,uRipC; uniform sampler2D uRip; uniform float uGridA; out vec2 vP; out vec3 vW; out float vS;
    void main(){ float r=position.y; vec2 p=uGridC+position.xz; vP=p; vec4 t=terr(p); vS=t.x; vec3 a=att(seaDepth(t.x)); float sp=max(r*uGridA,.04)*1.3; vec3 lod=max(vec3(0),log2(sp*256./LEN));
      vec3 D=a.x*textureLod(uDisp0,p/LEN.x,lod.x).xyz+a.y*textureLod(uDisp1,p/LEN.y,lod.y).xyz; if(r<60.) D+=a.z*textureLod(uDisp2,p/LEN.z,lod.z).xyz;
      vec3 w=vec3(p.x,0.,p.y)+D; w.y+=shoreWave(p,t.x,t.zw).x; vec2 q=(w.xz-uRipC)/112.+.5; if(all(greaterThan(q,vec2(0)))&&all(lessThan(q,vec2(1)))) w.y+=textureLod(uRip,q,0.).x;
      vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `precision highp float; precision highp sampler2D; layout(location=0) out vec4 o; in vec2 vP; in vec3 vW; in float vS;
    ${NOISE}${SEA}${SKYMAP}${OPTICS}${HULL_GLSL}
    uniform sampler2D uScene,uSceneD,uRefl,uFoam,uRip; uniform mat4 uReflM,uIVP,uBoatInv,projectionMatrix; uniform vec2 uRes,uRipC; uniform vec3 uSlopeVar; uniform float uRain,uExposed,uWindS,uStorm,uFog; uniform vec4 uBoatSh;
    vec3 wpos(vec2 uv,float d){ vec4 q=uIVP*vec4(vec3(uv,d)*2.-1.,1.); return q.xyz/q.w; }
    vec2 rings(vec2 p,float t){ vec2 n=vec2(0); for(int k=0;k<2;k++){ vec2 q=p*(k==0?2.1:3.3)+float(k)*9.7,i=floor(q),f=fract(q)-.5; float h=h21(i),a=fract(t*(1.1+h*.5)+h*7.); if(h>1.-uRain*.75){ vec2 c=(h22(i+3.)-.5)*.5; float r=length(f-c),w=(r-a*.4)*34.; n+=(f-c)/max(r,.02)*cos(w)*exp(-w*w*.12)*(1.-a)*.55; } } return n; }
    void main(){
      vec3 bl=(uBoatInv*vec4(vW,1.)).xyz; if(abs(bl.z)<3.78&&abs(bl.x)<1.4&&bl.y<1.2){ if(abs(bl.x)<hullWidth((bl.z+3.8)/7.6,bl.y)-.015) discard; }
      vec3 V=cameraPosition-vW; float dist=length(V); V/=dist; bool below=!gl_FrontFacing&&uExposed<.5; vec2 suv=gl_FragCoord.xy/uRes;
      float dep=seaDepth(vS); vec3 a=att(dep); vec4 t=terr(vP); vec3 sh=shoreWave(vP,vS,t.zw);
      vec4 s0=texture(uSlope0,vP/LEN.x),s1=texture(uSlope1,vP/LEN.y),s2=texture(uSlope2,vP/LEN.z);
      vec2 S=s0.xy*a.x+s1.xy*a.y+s2.xy*a.z;
      if(vS<98.){ float e=.35; S+=t.zw*clamp((shoreWave(vP+t.zw*e,vS+e,t.zw).x-shoreWave(vP-t.zw*e,vS-e,t.zw).x)/(2.*e),-1.3,1.3); }
      vec2 q=(vW.xz-uRipC)/112.+.5; float wake=0.; if(all(greaterThan(q,vec2(.01)))&&all(lessThan(q,vec2(.99)))){ vec2 e=vec2(1./320.,0.); vec4 r=texture(uRip,q); wake=r.z; S+=vec2(texture(uRip,q+e.xy).x-texture(uRip,q-e.xy).x,texture(uRip,q+e.yx).x-texture(uRip,q-e.yx).x)/.7; }
      if(uRain>.02&&dist<45.) S+=rings(vW.xz,uTime)*uRain*(1.-dist/45.);
      vec2 fw=fwidth(vP); float px=max(fw.x,fw.y); vec3 lost=smoothstep(vec3(1.),vec3(5.5),log2(px*256./LEN)+1.)*uSlopeVar*a*a; float sv=lost.x+lost.y+lost.z;
      vec3 N=normalize(vec3(-S.x,1.,-S.y)); if(below) N=-N; float nv=dot(N,V); if(nv<.02) N=normalize(N+V*(.02-nv)); nv=max(dot(N,V),.02);
      vec3 geo=wpos(suv,texture(uSceneD,suv).x); float raw=texture(uSceneD,suv).x;
      vec3 Ls=sunRef(); float sunV=1.-.9*uStorm;
      if(below){                                                           /* looking up at the surface */
        vec3 I=-V,T=refract(I,N,1.333); float F=1.; vec3 up=vec3(0); if(dot(T,T)>.01){ float c=max(dot(-T,N),0.),c1=nv; float rs=(1.333*c1-c)/(1.333*c1+c),rp=(c1-1.333*c)/(c1+1.333*c); F=clamp(.5*(rs*rs+rp*rp),0.,1.);
          vec2 ou=clamp(suv+S*.09,vec2(.002),vec2(.998)); up=skyTex(T,1.5)+uSunCol*pow(max(dot(T,uSun),0.),220.)*2.*sunV; if(texture(uSceneD,ou).x<1.&&wpos(ou,texture(uSceneD,ou).x).y>vW.y-.2) up=texture(uScene,ou).rgb; }
        vec3 R=reflect(I,N),refl=uScatter*(1.5+.8*max(-R.y,0.))+uSunCol*vec3(.02,.075,.07)*sunV*smoothstep(-.1,.5,dot(S,-uSun.xz)+.16*length(S)); refl+=uSunCol*vec3(.012,.05,.048)*sunV*max(texture(uCaus,vP/LEN.z).g-1.05,0.); vec2 ru=suv+vec2(0.,-.12)+S*.12; float rd=texture(uSceneD,ru).x; 
        float f0=max(s0.z*a.x,max(s1.z*a.y*.7,max(wake,sh.y))),ft=texture(uFoam,vP*.19).r; float fm=smoothstep(.95-f0*.85,1.25-f0*.7,ft+f0*.2);
        o=vec4(mix(mix(up,refl,F),uScatter*2.3,fm*.6),1.); return; }
      /* refraction */
      float through=max(0.,distance(geo,vW)); vec2 ofs=N.xz*clamp(through*.05,0.,.055)*clamp(14./dist,.12,1.)*vec2(1.,-1.); vec2 ruv=clamp(suv+(mat3(viewMatrix)*vec3(N.x,0.,N.z)).xy*clamp(through*.06,0.,.06)*clamp(12./dist,.1,1.),vec2(.001),vec2(.999));
      vec3 gp=wpos(ruv,texture(uSceneD,ruv).x); if(gp.y>vW.y+.02||distance(cameraPosition,gp)<dist){ ruv=suv; gp=geo; }
      float path=raw>=1.&&ruv==suv?400.:min(distance(gp,vW),400.); float thin=max(vW.y-gp.y,0.);
      float sand=exp(-dep*.55)*(.35+uStorm)+.25*sh.y; vec3 ab=uAbsorb*(1.+1.5*sand)+vec3(.1,.13,.2)*sand; vec3 Tr=exp(-ab*(path+thin*.7));
      vec3 sc=mix(uScatter,(uSunCol*.05*sunV+uScatter)*vec3(1.15,1.,.68),clamp(sand*.8,0.,.75));
      float crest=clamp((vW.y+.15*uHs)/(uHs*.9+.35),0.,1.), back=pow(max(dot(V,normalize(-uSun+N*.35)),0.),3.); vec3 sss=vec3(.05,.42,.36)*uSunCol*sunV*(.16*back*crest+.022*crest*max(dot(N,uSun),0.))*(1.-.35*warmth());
      float bs=1.-.55*exp(-dot((bl.xz)/vec2(1.5,4.1),(bl.xz)/vec2(1.5,4.1))*1.1)*step(-2.,bl.y); 
      vec3 refr=texture(uScene,ruv).rgb*Tr+(sc*bs)*(1.-Tr)*(.82+.3*crest)+sss*(1.-Tr);
      /* reflection */
      vec3 R=reflect(-V,N); R.y=abs(R.y)+sv*.7+.004; R=normalize(R); vec3 sky=skyTex(R,clamp(1.+sqrt(sv)*13.+px*.4,1.,6.5));
      vec4 rp=uReflM*vec4(vW,1.); vec2 pu=rp.xy/rp.w+(mat3(viewMatrix)*vec3(N.x,0.,N.z)).xy*vec2(.35,.55)*clamp(5./dist+.05,.0,.35); vec4 pr=texture(uRefl,clamp(pu,.002,.998)); sky=mix(sky,pr.rgb/max(pr.a,.01),pr.a*(1.-.5*smoothstep(0.,.08,sv)));
      float F=.02+.98*pow(1.-nv,5.*exp(-2.69*sqrt(sv)))/(1.+22.7*pow(sv+1e-5,.75)); F=clamp(F,.02,1.);
      vec3 H=normalize(V+uSun); float al=2.*sv+.0009+.0008*uRain,nh=max(dot(N,H),0.),t2=(1.-nh*nh)/(nh*nh+1e-4); float D=exp(-t2/al)/(3.14159*al*pow(nh,4.)+1e-5); float Fh=.02+.98*pow(1.-max(dot(H,V),0.),5.);
      vec3 spec=uSunCol*sunV*min(D*Fh/(4.*max(nv,.12)),60.)*smoothstep(-.02,.06,uSun.y);
      vec3 col=mix(refr,sky,F)+spec*(1.-.0*F);
      /* foam: whitecaps (folding surface), wake, breakers, and the thin edge on sand and hulls */
      float white=clamp(max(s0.z*a.x,s1.z*a.y*.55),0.,1.); vec2 fu=vP+S*.25; float f1=texture(uFoam,fu*.071+uWind*uTime*.004).r,f2=texture(uFoam,fu*.23).r,f3=texture(uFoam,fu*.77).g; float tex=f1*.42+f2*.58;
      float edge=raw<1.?(1.-smoothstep(.0,.16+.10*f1,thin))*(1.-smoothstep(.0,.9,through)):0.; float shoreLine=smoothstep(26.,0.,vS)*step(vS,30.);
      float residue=smoothstep(24.,2.,vS)*step(vS,30.)*.42*(.5+.5*sin(TAU*uShore.x-1.+vS*.12)); float amt=clamp(max(max(white,wake),max(sh.y*1.15,residue))+edge*(.55+.35*shoreLine),0.,1.);
      float cover=smoothstep(1.-amt,1.35-amt*.75,tex+.16*f3)*smoothstep(0.,.12,amt); float dens=cover*(.72+.28*f3);
      vec3 fl=(uSunCol*sunV*(.21+.09*max(dot(N,uSun),0.))+skyTex(vec3(0,1,0),6.)*.62+uHorAmb()); col=mix(col,fl*vec3(.90,.94,.95),dens*.93); col+=sc*smoothstep(.0,.8,amt)*(1.-cover)*.35;
      float wl=smoothstep(.0,.05,thin+step(1.,raw)); col=mix(texture(uScene,suv).rgb,col,raw<1.&&vS<12.?wl:1.);
      col+=uFlash*vec3(.05,.06,.08)*(1.+3.*F);
      vec3 hz=skyTex(normalize(vec3(-V.x,.012,-V.z)),3.); float fg=1.-exp(-pow(dist*uFog,1.35)); o=vec4(mix(col,hz,fg),1.); }`
      .replace('void main(){\n      vec3 bl', 'uniform vec3 uHorC; float warmth(){ return clamp(1.-uSun.y*3.,0.,1.); } vec3 uHorAmb(){ return uHorC*.16; }\n    void main(){\n      vec3 bl').replace(',projectionMatrix;', ';'),
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; U.uGridA.value = Math.PI * 2 / A * 1.0; return mesh;
}
