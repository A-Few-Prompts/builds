import * as T from 'three'
import {N,S,W,noise,smooth,clamp} from './snow.js'
import {common} from './atmosphere.js'

export const surface=`
uniform sampler2D baseField,tracks;
uniform vec2 trackStart,centerGrid;
vec4 baseAt(vec2 p){return texture2D(baseField,p/320.+.5009765625);}
vec2 trackAt(vec2 p){
 vec2 uv=(p-trackStart)/32.;
 vec2 s=texture2D(tracks,clamp(uv,.001,.999)).rg;
 return vec2((s.r*255.-127.)/127.,s.g)*smoothstep(.5,.435,max(abs(uv.x-.5),abs(uv.y-.5)));
}
float heightAt(vec2 p){
 vec4 f=baseAt(p);
 return f.r+max(0.,f.g+trackAt(p).r);
}
`
function geom(pos,idx){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx)
 g.computeVertexNormals();return g
}
function rings(){
 const p=[],idx=[],n=144
 for(let l=0;l<8;l++){
  const a=p.length/3,step=.04*2**l
  for(let j=-n/2;j<=n/2;j++)for(let i=-n/2;i<=n/2;i++){
   let u=i,v=j
   if(Math.abs(i)===n/2)v-=j&1
   if(Math.abs(j)===n/2)u-=i&1
   const k=p.length/3
   p.push(u*step,step,v*step)
   if(i<n/2&&j<n/2&&(!l||Math.max(Math.abs(i+.5),Math.abs(j+.5))>n/4))
    idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)
  }
 }
 return geom(p,idx)
}
export function terrain(scene,env,snow){
 const make=(data,n,type)=>{
  const t=new T.DataTexture(data,n,n,T.RGBAFormat,type)
  t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
 }
 const base=make(snow.grid,N,T.FloatType),tracks=make(snow.map,W,T.UnsignedByteType)
 const origin=new T.Vector2(),center=new T.Vector2(),mirror=new T.WebGLRenderTarget(640,360,{type:T.HalfFloatType})
 const reflCam=new T.PerspectiveCamera(),matrix=new T.Matrix4()
 env.set({baseField:base,tracks,trackStart:origin,centerGrid:center,mirror:mirror.texture,mirrorVP:matrix})
 const material=new T.MeshLambertMaterial()
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,env.uniforms)
  const pre=common+surface+'varying vec3 wp; varying float bowl;\n'
  s.vertexShader=pre+s.vertexShader.replace('#include <beginnormal_vertex>',`
   vec2 p=position.xz+centerGrid;
   float e=min(.35,position.y*.86);
   float h=heightAt(p);
   float a=heightAt(p-vec2(e,0)),b=heightAt(p+vec2(e,0)),c=heightAt(p-vec2(0,e)),d=heightAt(p+vec2(0,e));
   vec3 objectNormal=normalize(vec3(a-b,e*2.,c-d));
   bowl=clamp((a+b+c+d-4.*h)/e,-1.,1.);
  `).replace('#include <begin_vertex>',`vec3 transformed=vec3(p.x,h,p.y);wp=transformed;`)
  s.fragmentShader=pre+'uniform sampler2D mirror; uniform mat4 mirrorVP; uniform vec3 contact[4];\n'+s.fragmentShader.replace('#include <color_fragment>',`
   vec2 p=wp.xz;
   vec4 f=baseAt(p);
   vec2 cut=trackAt(p);
   float farD=length(wp-cameraPosition);
   float flake=n2(p*97.),splotch=n2(p*1.8)*.5+n2(p*8.4)*.29+n2(p*31.)*.21;
   float furrow=n2(p*vec2(14.,2.2)+n2(p*2.));
   float crust=f.a*furrow;
   float footprint=smoothstep(.1,.78,cut.y);
   float storage=max(f.g+cut.x,0.);
   float powder=smoothstep(.002,.035,storage+.016*(splotch-.5));
   vec3 tint=mix(vec3(.63,.76,.9),vec3(1.,.99,.99),splotch);
   tint*=1.+.19*(flake-.5)-.23*crust-.3*max(0.,bowl);
   tint=mix(tint,vec3(.35,.47,.64)*(.75+flake*.32),footprint*.69);
   vec3 dirt=vec3(.15,.11,.074)*(.2+splotch+flake*.44);
   float ice=1.-smoothstep(.006,.045,f.r);
   diffuseColor.rgb=mix(dirt,tint,max(powder,ice));
  `).replace('#include <normal_fragment_maps>',`
   vec3 detail=texture2D(grain,p*.23).xyz-.5;
   normal=normalize(normal+detail*(.11+crust*.29)+.06*(splotch-.5));
  `).replace('#include <opaque_fragment>',`
   vec3 eye=normalize(cameraPosition-wp),wn=inverseTransformDirection(normal,viewMatrix);
   float spark=pow(max(0.,dot(wn,normalize(lightDir+eye))),24.);
   outgoingLight+=shine*(pow(flake,17.)*1.75+.045)*(.25+spark)*powder;
   if(ice>.02){
    vec4 reflected=mirrorVP*vec4(wp,1.);
    vec2 uv=reflected.xy/reflected.w*.5+.5;
    vec2 iceUV=p*.61+vec2(n2(p*2.),n2(p*3.))*.085+flake*.006;
    vec2 ds=vec2(10.);
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     vec2 cell=floor(iceUV)+vec2(float(i),float(j));
     vec2 off=cell+texture2D(grain,(cell+.5)/256.).rg-iceUV;
     float d2=dot(off,off);ds=vec2(min(ds.x,d2),min(ds.y,max(ds.x,d2)));
    }
    float vein=(1.-smoothstep(.0,.017+fwidth(ds.x),ds.y-ds.x))*smoothstep(.21,.76,n2(p*.58)+flake*.16);
    vec3 refl=texture2D(mirror,uv+vec2(flake-.5,splotch-.5)*.012).rgb;
    vec3 lakeColor=mix(outgoingLight*vec3(.18,.4,.55),refl,.31+.39*pow(1.-abs(eye.y),3.));
    lakeColor+=outgoingLight*(.33*vein+.22*smoothstep(.54,.78,splotch));
    outgoingLight=mix(outgoingLight,lakeColor,ice*(1.-powder*.94));
   }
   for(int i=0;i<4;i++){
    vec2 under=p-contact[i].xy;
    outgoingLight*=1.-.34*contact[i].z*exp(-dot(under,under)*5.);
   }
   #include <opaque_fragment>
  `)
 }
 const mesh=new T.Mesh(rings(),material);mesh.frustumCulled=false;mesh.receiveShadow=true;scene.add(mesh)
 const peaks=mountains(scene,env)
 return {
  update(x,z){
   center.set(Math.round(x*5)*.2,Math.round(z*5)*.2)
   if(snow.updated){base.needsUpdate=true;snow.updated=false}
   if(snow.pack(x,z)){origin.set(snow.originX,snow.originZ);tracks.needsUpdate=true}
  },
  reflect(renderer,camera){
   reflCam.copy(camera)
   reflCam.position.y*=-1
   const dir=camera.getWorldDirection(new T.Vector3());dir.y*=-1
   reflCam.up.set(0,-1,0);reflCam.lookAt(dir.add(reflCam.position));reflCam.updateMatrixWorld()
   matrix.multiplyMatrices(reflCam.projectionMatrix,reflCam.matrixWorldInverse)
   mesh.visible=false
   renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(mirror);renderer.render(scene,reflCam)
   renderer.shadowMap.autoUpdate=true;mesh.visible=true
  }
 }
}
function mountains(scene,env){
 const p=[],idx=[],m=1152,n=198
 // Ridged multifractal topography in concentric ranges.
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
  const a=i/m*Math.PI*2,r=124+Math.pow(j/n,1.35)*1230
  const x=r*Math.sin(a),z=-r*Math.cos(a)
  const dx=x+53*(noise(x*.005,z*.005)-.5),dz=z+56*(noise(z*.006,x*.006)-.5)
  let sum=0,f=.004,amp=1
  for(let o=0;o<7;o++){
   const ridge=1-Math.abs(noise(dx*f,dz*f)*2-1)
   sum+=amp*ridge*ridge
   amp*=.52;f*=2.08
  }
  let peak=0
  for(const [u,v,y,w] of [[57,-441,172,.73],[-67,-490,118,.75],[-321,-422,128,.71],[267,-460,153,.67],[-237,-669,137,.68],[64,-820,190,.68]]){
   peak=Math.max(peak,y-Math.hypot(dx-u,dz-v)*w)
  }
  const near=smooth(131,325,r)
  const mass=(.071*r+peak*.53)*(1+.30*(sum-.95))
  const y=near*(mass+sum*15-17)+7+sum*5-45*(1-smooth(124,159,r))
  const k=p.length/3;p.push(x,y,z)
  if(i<m&&j<n)idx.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)
 }
 const mat=new T.ShaderMaterial({uniforms:env.uniforms,
 vertexShader:`varying vec3 wp,nrm;
 void main(){wp=position;nrm=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:common+`
 varying vec3 wp,nrm;
 void main(){
  vec2 p=wp.xz+wp.y*vec2(.36,.46);
  float layer=n2(p*.076)+n2(p*.35)*.55+n2(p*1.1)*.32;
  vec3 norm=normalize(nrm*.68+normalize(cross(dFdx(wp),dFdy(wp)))*.32+(texture2D(grain,p*.003).rgb-.5)*.41);
  float frost=smoothstep(.59,.94,norm.y+.37*(layer-.88)+wp.y*.00057);
  vec3 rock=vec3(.094,.106,.135)*(.48+layer*.45);
  vec3 face=mix(rock,vec3(.84,.89,.99)*(.71+.25*layer),frost);
  float lit=pow(max(0.,dot(norm,lightDir)),.78);
  vec3 ambient=vec3(.23,.37,.63)*(.095+.69*day);
  vec3 col=face*(ambient+shine*lit*1.97);
  col=mix(col,haze*.85,.41*exp(-max(wp.y-16.,0.)*.038));
  gl_FragColor=vec4(col,1.);
 }`})
 const mountains=new T.Mesh(geom(p,idx),mat);scene.add(mountains);return mountains
}

