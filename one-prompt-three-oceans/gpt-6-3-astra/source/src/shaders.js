const common=`
uniform sampler2D uNoise;
uniform vec3 uSun;
uniform float uTime, uStorm, uWind;
float sat(float f){return clamp(f,0.,1.);}
float n(vec2 p){return texture2D(uNoise,p).b;}
`;

export const skyVertex=`
varying vec3 vRay;
void main(){
  vRay=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
  gl_Position.z=gl_Position.w;
}`;
export const skyFragment=common+`
varying vec3 vRay;
void main(){
  vec3 d=normalize(vRay);
  float h=max(0.,d.y),sun=sat(dot(uSun,d));
  vec3 sky=mix(vec3(.956,.966,.98),vec3(.096,.489,.805),pow(smoothstep(0.,.454,h),.38));
  sky=mix(sky,vec3(.075,.269,.567),smoothstep(.32,1.,h)*.89);
  sky+=vec3(.14,.078,.021)*pow(sun,6.);
  vec2 p=d.xz/(h+.153)*vec2(.211,.31)+vec2(.12+uTime*.00076,-.23);
  float base=n(p);
  float cl=.63*base+.27*n(p*2.37+base*.064)+.1*n(p*5.8);
  float cover=smoothstep(.531,.647,cl+.26*uStorm)*smoothstep(.005,.084,h);
  float lit=smoothstep(.421,.693,cl+(n(p+vec2(.009,.018))-base)*1.5);
  vec3 clouds=mix(vec3(.714,.822,.91),vec3(1.,.993,.962),lit*.76+sun*.3);
  sky=mix(sky,clouds,cover);
  sky+=vec3(1.,.856,.633)*(.23*pow(sun,36.)+.46*pow(sun,462.)+1.21*smoothstep(.99979,.99993,sun));
  vec3 overcast=mix(vec3(.396,.495,.57),vec3(.128,.189,.255),sat(h*2.+cl*.63));
  overcast+=.28*(cl-.4)+.09*pow(sun,9.);
  sky=mix(sky,overcast,smoothstep(0.,1.,uStorm));
  gl_FragColor=sRGBTransferEOTF(vec4(sky,1.));
  #include <colorspace_fragment>
}`;

const optics=common+`
uniform sampler2D uColor, uZ;
uniform vec2 uRes;
uniform vec3 uHaze;
uniform float uUnder;
uniform mat4 uInverse;
float rangeAt(vec2 st){
  float z=texture2D(uZ,st).x;
  return .12*810./(810.-z*(810.-.12));
}
vec3 readScene(vec2 uv){return sRGBTransferOETF(texture2D(uColor,uv)).rgb;}
vec3 waterFog(vec3 col,vec3 ray,float dist,vec2 uv){
  float k=sat(.55+.5*ray.y);
  vec3 blue=mix(vec3(.004,.063,.159),vec3(.026,.531,.66),k);
  float shine=pow(sat(dot(ray,uSun)),6.);
  blue+=vec3(.1,.22,.179)*shine;
  vec3 pass=exp(-dist*vec3(.191,.083,.071));
  vec3 result=mix(blue,col*vec3(.742,.975,.94),pass);
  vec2 w=ray.xz/(max(ray.y+.88,.24))*.34;
  float rays=pow(n(w+uTime*.008)*n(w*1.52-uTime*.01)*2.,2.);
  vec2 lightSpace=vec2(dot(ray,normalize(vec3(-uSun.z,0.,uSun.x))),ray.y);
  float lanes=lightSpace.x/max(.18,1.-lightSpace.y);
  float shafts=pow(n(vec2(lanes*.38+uTime*.004,lightSpace.y*.043-uTime*.008)),3.);
  result+=vec3(.109,.25,.201)*(rays*.66+shafts*2.)*(.33+shine)*smoothstep(1.,8.,dist);
  result*=1.-.24*length(uv-.5);
  return result*(1.-uStorm*.53);
}
`;

export const copyVertex=`
varying vec2 vUv;
void main(){
  vUv=uv;gl_Position=vec4(position.xy,0.,1.);
}`;
export const copyFragment=optics+`
varying vec2 vUv;
void main(){
  vec2 st=vUv;
  vec3 color=readScene(st);
  if(uUnder>.5){
    vec4 world=uInverse*vec4(st*2.-1.,1.,1.);
    vec3 ray=normalize(world.xyz/world.w-cameraPosition);
    color=waterFog(color,ray,rangeAt(st),st);
  }
  gl_FragColor=vec4(color,1.);
}`;

export const waveVertex=`
uniform vec4 uTrains[9];
uniform vec2 uOrigin;
uniform float uChop,uDepth;
uniform sampler2D uChart;
uniform mat4 uMirror;
varying vec3 vWorld, vNormalSea;
varying vec4 vMirror;
varying float vCrest,vDepth,vViewZ;
void main(){
  vec2 xz=position.xz+uOrigin;
  float base=texture2D(uChart,xz/512.+.5).r*10.;
  float deep=base*(1.+(uDepth/6.-1.)*smoothstep(0.,4.,base));
  float shelf=.11+.89*smoothstep(0.,2.5,deep);
  float h=0.,crest=0.;
  vec2 slope=vec2(0.);
  for(int i=0;i<9;i++){
    vec4 w=uTrains[i];
    float phase=dot(xz,w.xy)+w.z;
    float sn=sin(phase),cs=cos(phase);
    h+=w.w*(sn+uChop*(2.*sn*sn-1.));
    slope+=w.w*w.xy*cs*(1.+4.*uChop*sn);
    crest+=w.w*length(w.xy)*sn;
  }
  vWorld=vec3(xz.x,h*shelf,xz.y);
  vNormalSea=vec3(-slope.x*shelf,1.,-slope.y*shelf);
  vDepth=deep+vWorld.y;vCrest=crest;
  vMirror=uMirror*vec4(xz.x,0.,xz.y,1.);
  vec4 eye=viewMatrix*vec4(vWorld,1.);
  vViewZ=-eye.z;
  gl_Position=projectionMatrix*eye;
}`;

export const waveFragment=optics+`
uniform sampler2D uReflection,uWake;
uniform vec2 uBoat;
uniform float uHeight;
uniform vec2 uMarks[7];
varying vec3 vWorld,vNormalSea;
varying vec4 vMirror;
varying float vCrest,vDepth,vViewZ;
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float opaque=rangeAt(uv);
  if(opaque<vViewZ-.008)discard;
  vec2 p=vWorld.xz;
  vec3 V=normalize(cameraPosition-vWorld);
  float dist=length(cameraPosition-vWorld);
  float near=1.-smoothstep(25.,140.,dist);
  float motion=uTime*(.35+1.81*uWind+uStorm*.41);
  vec2 drift=vec2(.59,.81);
  vec2 q=p-drift*motion*.61;
  mat2 m=mat2(.8,-.6,.6,.8);
  vec4 r0=texture2D(uNoise,m*(q*vec2(.046,.072)));
  vec4 r1=texture2D(uNoise,p*.136+vec2(-.056,.025)*motion+.046*r0.rg);
  vec4 r2=texture2D(uNoise,m*p*.391-drift*motion*.126);
  vec2 streak=m*p*vec2(.071,.315);
  vec4 streaks=texture2D(uNoise,streak+vec2(.011,-.163)*motion+(r0.rg-.5)*.062);
  vec2 ripples=(r0.rg-.5)*.365+(r1.rg-.5)*.232+(r2.rg-.5)*.151+(streaks.rg-.5)*.21;
  float small=.32+uWind*1.76+uStorm*.13;
  vec3 N=normalize(vNormalSea+vec3(ripples.x,0.,ripples.y)*small*(.16+.84*near));
  vec3 Neye=mat3(viewMatrix)*vec3(N.x,0.,N.z);
  if(uUnder>.5){
    vec3 refr=refract(-V,-N,1.333);
    vec2 st=clamp(uv-Neye.xy*.11,.002,.998);
    vec3 sky=readScene(st);
    float window=smoothstep(.624,.718,dot(-N,V));
    float glint=pow(sat(dot(-refr,uSun)),38.);
    vec3 inner=vec3(.008,.189,.251)+vec3(.051,.344,.374)*sat(.34+N.x*.92+N.z*.72);
    vec3 light=mix(inner,sky+vec3(.56,.86,.78)*glint,window);
    light+=vec3(.16,.265,.21)*smoothstep(.57,.71,r1.b)*streaks.a;
    gl_FragColor=vec4(waterFog(light,-V,dist*.68,uv),1.);
    return;
  }
  // Screen refraction. Reject offsets onto foreground geometry before applying absorption.
  float gap=opaque-vViewZ;
  vec2 st=clamp(uv-Neye.xy*.079*smoothstep(0.,3.,gap),.001,.999);
  float hit=rangeAt(st);
  if(hit<vViewZ){st=uv;hit=opaque;}
  float thickness=min(max(.0,hit-vViewZ),max(0.,vDepth)/max(.135,V.y*.7+.17));
  vec3 pass=exp(-vec3(.47,.193,.137)*thickness);
  vec3 bottom=readScene(st)*vec3(.55,.972,.896);
  float skyward=sat(dot(N,V));
  float facing=sat(dot(N,uSun)*.74+.245);
  float peak=smoothstep(-.24,.67,vWorld.y/(uHeight+.17));
  vec3 deep=mix(vec3(.008,.086,.183),vec3(.007,.32,.426),facing);
  deep+=vec3(.016,.143,.098)*peak;
  float shallow=1.-smoothstep(1.3,10.5,vDepth);
  vec3 sea=mix(deep,vec3(.033,.736,.661)*(.64+.47*facing),shallow*.87);
  sea=mix(sea,bottom,pass);
  float trans=pow(sat(dot(-V,uSun)),4.)*peak;
  sea+=vec3(.032,.17,.124)*trans;
  sea=mix(sea,sea*vec3(.53,.643,.733),uStorm);
  // Project a separate mirrored scene. Perturb and soften the lookup across capillary ripples.
  vec2 refUV=vMirror.xy/vMirror.w*.5+.5;
  vec2 wobble=vec2(-Neye.x,Neye.z)*vec2(.083,.108)*(.26+.74*near);
  refUV+=wobble;
  refUV.y+=vWorld.y*.033*near;
  vec2 margin=min(refUV,1.-refUV);
  float inFrame=smoothstep(0.,.048,min(margin.x,margin.y))*step(.01,vMirror.w);
  vec3 R=reflect(-V,N);
  vec3 air=mix(uHaze,mix(vec3(.236,.596,.879),vec3(.178,.231,.286),uStorm),sat(R.y*1.74));
  vec3 mirror=sRGBTransferOETF(texture2D(uReflection,clamp(refUV,.003,.997))).rgb;
  mirror=mix(air,mirror,inFrame);
  float fresnel=.024+.948*pow(1.-skyward,4.3);
  vec3 color=mix(sea,mirror,clamp(fresnel+.05,0.,.94));
  // Soft glitter field around the sun and small sharp facets at its centre.
  float hot=max(0.,dot(normalize(V+uSun),N));
  float spec=(.201*pow(hot,80.)+.89*pow(hot,654.)+2.47*pow(hot,2200.));
  color+=vec3(1.,.907,.68)*spec*(1.-.963*uStorm);
  vec2 wakeUV=(p-uBoat)/51.2+.5;
  vec2 wake=texture2D(uWake,wakeUV).rg;
  wake*=1.-smoothstep(.414,.495,max(abs(wakeUV.x-.5),abs(wakeUV.y-.5)));
  float contact=wake.g;
  float buoy=0.;
  for(int i=0;i<7;i++){
    vec2 b=p-uMarks[i];buoy=max(buoy,1.-smoothstep(.14,.997,dot(b,b)));
  }
  color*=1.-.38*contact-.27*buoy;
  color=mix(color,vec3(.009,.128,.175),contact*.45);
  // Interrupted sheets of spindrift, shore break, buoy collars and a time-persistent wake.
  float bubbles=texture2D(uNoise,p*.393+r0.rg*.117+motion*.018).a;
  float froth=.41*r1.b+.427*r2.b+.164*streaks.b+.125*bubbles;
  float shore=1.-smoothstep(.26,2.65+uStorm,vDepth);
  float swash=.5+.5*cos(vDepth*6.7-uTime*2.4+r0.b*4.4);
  float cap=smoothstep(.198,.513,vCrest/(1.+1.2*uStorm)+.056*uStorm+.074*uWind);
  float energy=max(max(cap*.87,shore*(.64+.77*swash)),max(wake.r,.48*buoy));
  energy=max(energy,.633*(1.-smoothstep(.021,.59,gap)));
  float foam=smoothstep(.732,.988,froth+.328*energy)*smoothstep(.04,.43,energy);
  foam+=energy*(.079+.22*bubbles+.155*streaks.a);
  foam+=.48*(1.-smoothstep(.02,.098,gap));
  vec3 white=mix(vec3(.815,.966,.976),vec3(.962,.999,.992),r2.b)*(1.-.317*uStorm);
  color=mix(color,white,sat(foam));
  float haze=1.-exp(-pow(dist*(.00347+.0045*uStorm),1.68));
  color=mix(color,uHaze,haze);
  gl_FragColor=vec4(color,1.);
}`;

