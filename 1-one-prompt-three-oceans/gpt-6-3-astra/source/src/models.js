import * as T from 'three';
import {rng} from './physics.js';

export const V=(x,y,z)=>new T.Vector3(x,y,z);
const up=V(0,1,0);
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10);
const shapes=new Map();
function shape(key,make){
  if(!shapes.has(key))shapes.set(key,make());
  return shapes.get(key);
}
// Bake small parts into a single vertex-coloured draw per moving assembly.
export class Parts {
  p=[];n=[];c=[];
  put(g,at,size,color,rotation){
    const q=rotation?.isQuaternion?rotation:new T.Quaternion().setFromEuler(new T.Euler(...(rotation||[0,0,0])));
    const m=new T.Matrix4().compose(V(...at),q,V(...size)),nm=new T.Matrix3().getNormalMatrix(m);
    const col=new T.Color(color),v=V(),{position,normal}=g.attributes;
    for(let i=0;i<(g.index?.count||position.count);i++){
      const k=g.index?g.index.getX(i):i;
      v.fromBufferAttribute(position,k).applyMatrix4(m);
      this.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,k).applyMatrix3(nm).normalize();
      this.n.push(v.x,v.y,v.z);
      this.c.push(col.r,col.g,col.b);
    }
  }
  box(at,size,col,rot){this.put(cube,at,size,col,rot)}
  ball(at,size,col){this.put(sphere,at,size,col)}
  cylinder(at,top,btm,h,col,n=16,rot){
    const g=shape('c'+[top/btm,n],()=>new T.CylinderGeometry(top/btm,1,1,n));
    this.put(g,at,[btm,h,btm],col,rot);
  }
  rod(a,b,r,col,n=8){
    const d=V(...b).sub(V(...a));
    this.cylinder(V(...a).lerp(V(...b),.5).toArray(),r,r,d.length(),col,n,new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  path(pts,r,col,n=8){
    for(let i=1;i<pts.length;i++)this.rod(pts[i-1],pts[i],r,col,n);
  }
  ring(at,r,w,col,rot,segments=24){
    const g=shape('t'+[r/w,segments],()=>new T.TorusGeometry(1,w/r,8,segments));
    this.put(g,at,[r,r,r],col,rot);
  }
  tri(a,b,c,color){
    const n=V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize(),col=new T.Color(color);
    this.p.push(...a,...b,...c);
    for(let i=0;i<3;i++){this.n.push(n.x,n.y,n.z);this.c.push(col.r,col.g,col.b)}
  }
  quad(a,b,c,d,col){this.tri(a,b,d,col);this.tri(b,c,d,col)}
  mesh(shiny=16,spec=0x242628){
    const g=new T.BufferGeometry();
    for(const [k,a] of Object.entries({position:this.p,normal:this.n,color:this.c}))g.setAttribute(k,new T.Float32BufferAttribute(a,3));
    const o=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:shiny,specular:spec}));
    o.castShadow=o.receiveShadow=true;
    return o;
  }
}

const ivory=0xfff4d8,white=0xfdfcf3,navy=0x102a3d,rubber=0x101d24,metal=0xaabcbf,red=0xf04416,wood=0xab5831,oak=0xe99f5c,glass=0x11425a;
const pi=Math.PI;
export function launch(){
  const p=new Parts(),rnd=rng(811);
  // Swept strakes from the flat transom to a raised, raked stem.
  const stations=[[2.97,1.02,.05],[2.58,1.16,.02],[1.63,1.245,0],[.37,1.26,0],[-.89,1.205,.055],[-1.8,1.02,.17],[-2.53,.68,.31],[-3.07,.27,.47],[-3.34,.02,.56]];
  const line=(i,s,y,width)=>{const [z,b,h]=stations[i];return [b*s*width,y+h*(.6+y*.52),z+Math.max(0,-z)*Math.max(0,.86-y)*.12]};
  const belts=[[-.87,.34,0x781f19],[-.45,.79,0xbc321d],[-.07,.92,0xd74120],[.04,.94,0xfbf0cb],[.095,.95,navy],[.49,1,0x12344b],[.55,1.005,ivory],[.78,1.025,ivory],[.815,1.035,rubber],[.91,1.035,oak],[.965,1,wood],[.965,.925,ivory],[.51,.91,ivory]];
  for(let j=1;j<belts.length;j++){
    const [y,b,col]=belts[j],[a,w]=belts[j-1];
    for(const s of [-1,1])for(let i=1;i<stations.length;i++){
      p.quad(line(i-1,s,a,w),line(i,s,a,w),line(i,s,y,b),line(i-1,s,y,b),col);
    }
    p.quad(line(0,-1,a,w),line(0,1,a,w),line(0,1,y,b),line(0,-1,y,b),col);
  }
  for(let i=1;i<stations.length;i++)p.quad(line(i-1,-1,-.87,.34),line(i-1,1,-.87,.34),line(i,1,-.87,.34),line(i,-1,-.87,.34),rubber);
  for(let i=1;i<stations.length;i++){
    const y=i>4?.91:.52;
    p.quad(line(i-1,-1,y,.93),line(i-1,1,y,.93),line(i,1,y,.93),line(i,-1,y,.93),oak);
  }
  for(let i=-8;i<=8;i++)p.box([i*.121,.538,1.22],[.114,.035,3.33],rnd()>.5?0xc78249:0xd89151);
  p.box([0,.69,2.59],[1.87,.29,.41],ivory);
  p.box([0,.86,2.59],[1.96,.09,.46],wood);
  p.box([0,.92,2.57],[1.89,.052,.38],oak);
  // Wheelhouse, panes, trim, sliding door and instrument pod.
  p.box([0,.94,-.55],[1.8,.86,2.14],ivory);
  p.box([0,1.36,-.55],[1.86,.08,2.18],wood);
  p.box([0,1.78,-.55],[1.72,.82,2.01],glass);
  for(const s of [-1,1]){
    for(const z of [-1.57,-.56,.47])p.box([s*.866,1.8,z],[.09,.88,.085],white);
    for(const z of [-1.06,-.045]){
      p.box([s*.872,1.81,z],[.02,.68,.87],navy);
      p.box([s*.892,1.81,z],[.018,.625,.822],0x236078);
      p.box([s*.905,2.056,z],[.012,.13,.82],0x113449);
      p.box([s*.906,1.78,z+.245],[.012,.55,.036],0x58869a,[.23,0,0]);
    }
    for(const z of [-1.24,-.63]){
      p.cylinder([s*.925,1.132,z],.124,.124,.045,metal,18,[0,0,pi/2]);
      p.cylinder([s*.951,1.132,z],.092,.092,.018,navy,18,[0,0,pi/2]);
    }
    // Stainless bow and cockpit rails.
    for(const [i,j] of [[0,2],[4,8]]){
      let rail=[];
      for(let k=i;k<=j;k++){
        const a=line(k,s,.965,.97),b=[a[0],a[1]+(i===0?.28:.42),a[2]];
        if(k!==7)p.rod(a,b,.021,metal);
        rail.push(b);
      }
      p.path(rail,.025,white);
    }
    for(const z of [1.66,-.64]){
      const a=z>1?1.28:1.24;
      p.rod([s*a,1.04,z-.1],[s*(a+.1),.78,z],.019,navy);
      p.cylinder([s*(a+.095),.555,z],.125,.125,.48,ivory,12);
      for(const h of [.315,.795])p.ball([s*(a+.095),h,z],[.124,.083,.124],navy);
    }
    p.box([s*.89,2.335,-1.12],[.14,.13,.23],s>0?0x249659:red);
    p.box([s*.62,1.79,.47],[.37,.63,.025],0x20516a);
    p.box([s*.62,1.46,.49],[.45,.068,.07],ivory);
    p.rod([s*.45,.88,2.94],[s*.45,1.09,2.94],.021,metal);
  }
  p.box([0,1.413,.525],[.86,1.61,.09],ivory);
  p.box([0,1.397,.584],[.748,1.52,.045],wood);
  for(let i=0;i<6;i++)p.box([-.284+i*.114,1.012,.612],[.105,.657,.016],oak);
  p.box([0,1.78,.61],[.599,.62,.031],navy);
  p.box([0,1.78,.63],[.54,.56,.012],glass);
  p.box([.266,1.32,.651],[.15,.048,.06],metal);
  p.box([0,1.795,-1.565],[.07,.858,.035],white);
  p.box([0,2.186,-.518],[2.04,.105,2.44],ivory);
  p.box([0,2.276,-.518],[2.09,.104,2.47],red);
  p.box([0,2.339,-.518],[1.98,.055,2.33],0xff6520);
  for(const x of [-.87,.87])p.rod([x,2.4,-1.38],[x,2.4,.36],.026,white);
  p.box([0,2.414,-.952],[.72,.11,.594],ivory);
  p.box([0,2.49,-.952],[.602,.07,.491],navy);
  // Antennas, radar, masthead light, signal pennant.
  p.cylinder([0,2.48,.087],.157,.232,.27,ivory);
  p.cylinder([0,3.096,.087],.034,.066,1.31,white);
  p.rod([-.62,3.04,.087],[.62,3.04,.087],.039,ivory);
  p.cylinder([0,3.135,.087],.231,.231,.127,navy);
  p.cylinder([0,3.211,.087],.247,.247,.103,white);
  p.cylinder([0,3.78,.087],.065,.065,.15,ivory);
  p.cylinder([0,3.878,.087],.07,.07,.042,navy);
  p.rod([-.64,2.354,.325],[-.64,3.693,.508],.014,rubber);
  p.rod([.67,2.354,.325],[.67,3.32,.501],.014,white);
  for(const s of [-1,1])p.rod([0,3.03,.08],[s*.7,2.4,.283],.01,metal);
  p.tri([0,3.72,.125],[0,3.393,.125],[.17,3.452,.89],red);
  p.rod([0,.813,2.96],[0,1.16,2.96],.027,metal);
  p.rod([-.51,1.115,2.96],[.51,1.115,2.96],.024,metal);
  // Stern-mounted life ring, rope and outboard.
  p.ring([.595,1.041,3.035],.256,.078,red);
  for(let i=0;i<4;i++){
    const a=i*pi/2+.785;
    p.rod([.595+.257*Math.cos(a-.208),1.041+.257*Math.sin(a-.208),3.035],[.595+.257*Math.cos(a+.208),1.041+.257*Math.sin(a+.208),3.035],.083,white,12);
  }
  p.ring([.595,1.041,3.023],.362,.014,ivory);
  for(let j=0;j<4;j++)p.ring([-.487,.99+j*.041,2.57],.13+j*.016,.022,0xe6be7e,[pi/2,0,0]);
  p.box([-.24,.149,3.159],[.29,.91,.25],rubber);
  p.box([-.24,.6,3.173],[.514,.502,.507],navy);
  p.box([-.24,.65,3.185],[.524,.052,.511],red);
  p.ball([-.24,.823,3.19],[.26,.122,.252],navy);
  p.rod([-.24,-.35,3.03],[-.24,-.35,3.5],.11,rubber);
  return p.mesh(33);
}

export function buoy(type){
  const p=new Parts(),col=type==='red'?red:0xffac05;
  p.cylinder([0,.04,0],.54,.39,.47,col,18);
  p.cylinder([0,.28,0],.41,.54,.15,col,18);
  p.cylinder([0,.12,0],.538,.538,.085,rubber,18);
  p.cylinder([0,.75,0],.166,.285,.81,col);
  p.cylinder([0,.847,0],.213,.24,.154,white);
  p.cylinder([0,1.182,0],.235,.235,.123,navy);
  p.cylinder([0,1.345,0],.107,.141,.21,0xfff2a4);
  p.cylinder([0,1.474,0],.115,.151,.067,col);
  for(const s of [-1,1])p.ring([s*.338,.38,0],.076,.021,metal);
  return p.mesh();
}

