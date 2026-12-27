import * as THREE from 'three';import {V3} from './core.js';
const bytes=b=>{const s=atob(b),n=s.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i);return a.buffer;};
async function tex(b64,srgb,rep,r){const bmp=await createImageBitmap(new Blob([bytes(b64)],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'});const t=new THREE.Texture(bmp);t.flipY=false;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=rep?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.needsUpdate=true;r?.initTexture(t);return t;}
function geo(L,center){const q=new Uint16Array(bytes(L.p)),n=new Int8Array(bytes(L.n)),u=new Uint16Array(bytes(L.u)),ix=L.w===4?new Uint32Array(bytes(L.i)):new Uint16Array(bytes(L.i));const c=q.length/3,P=new Float32Array(c*3);
 for(let i=0;i<c*3;i++){const k=i%3;P[i]=L.min[k]+q[i]/65535*(L.max[k]-L.min[k])-(k===1&&center?L.min[1]:0);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3,true));g.setAttribute('uv',new THREE.BufferAttribute(u,2,true));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeBoundingSphere();g.computeBoundingBox();return g;}
export async function loadAssets(pack,r){const A={m:{},t:{}};
 await Promise.all([...Object.entries(pack.models).map(async([k,m])=>{const[c,n]=await Promise.all([tex(m.color,true,false,r),m.normal?tex(m.normal,false,false,r):null]);A.m[k]={geo:m.lods.map(l=>geo(l,k!=='gull')),map:c,normalMap:n};}),
 ...Object.entries(pack.images).map(async([k,b])=>{A.t[k]=await tex(b,!k.endsWith('A'),k==='bark',r);})]);return A;}
