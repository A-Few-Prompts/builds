(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Pa="172",ec=0,Qa=1,nc=2,ll=1,cl=2,Sn=3,kn=0,Le=1,Be=2,bn=0,Ai=1,En=2,Ja=3,to=4,ic=5,Zn=100,sc=101,rc=102,ac=103,oc=104,lc=200,cc=201,hc=202,uc=203,kr=204,Vr=205,dc=206,fc=207,pc=208,mc=209,gc=210,vc=211,_c=212,xc=213,Mc=214,Gr=0,Hr=1,Wr=2,Pi=3,Xr=4,qr=5,Yr=6,$r=7,hl=0,yc=1,Sc=2,Tn=0,wc=1,bc=2,Ec=3,Tc=4,Ac=5,Rc=6,Cc=7,ul=300,Di=301,Li=302,jr=303,Kr=304,tr=306,Ii=1e3,zn=1001,Zr=1002,Qe=1003,Pc=1004,ds=1005,ke=1006,lr=1007,Ee=1008,Cn=1009,dl=1010,fl=1011,ss=1012,Da=1013,ei=1014,fn=1015,un=1016,La=1017,Ia=1018,Ui=1020,pl=35902,ml=1021,gl=1022,ve=1023,vl=1024,_l=1025,Ri=1026,Ni=1027,Ua=1028,Na=1029,xl=1030,Fa=1031,Oa=1033,ks=33776,Vs=33777,Gs=33778,Hs=33779,Qr=35840,Jr=35841,ta=35842,ea=35843,na=36196,ia=37492,sa=37496,ra=37808,aa=37809,oa=37810,la=37811,ca=37812,ha=37813,ua=37814,da=37815,fa=37816,pa=37817,ma=37818,ga=37819,va=37820,_a=37821,Ws=36492,xa=36494,Ma=36495,Ml=36283,ya=36284,Sa=36285,wa=36286,Dc=3200,Lc=3201,yl=0,Ic=1,On="",De="srgb",ni="srgb-linear",$s="linear",de="srgb",ai=7680,eo=519,Uc=512,Nc=513,Fc=514,Sl=515,Oc=516,zc=517,Bc=518,kc=519,ba=35044,no="300 es",wn=2e3,js=2001;class ki{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const i=this._listeners[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const Ne=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let io=1234567;const ns=Math.PI/180,Fi=180/Math.PI;function An(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ne[s&255]+Ne[s>>8&255]+Ne[s>>16&255]+Ne[s>>24&255]+"-"+Ne[t&255]+Ne[t>>8&255]+"-"+Ne[t>>16&15|64]+Ne[t>>24&255]+"-"+Ne[e&63|128]+Ne[e>>8&255]+"-"+Ne[e>>16&255]+Ne[e>>24&255]+Ne[n&255]+Ne[n>>8&255]+Ne[n>>16&255]+Ne[n>>24&255]).toLowerCase()}function Wt(s,t,e){return Math.max(t,Math.min(e,s))}function za(s,t){return(s%t+t)%t}function Vc(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Gc(s,t,e){return s!==t?(e-s)/(t-s):0}function is(s,t,e){return(1-e)*s+e*t}function Hc(s,t,e,n){return is(s,t,1-Math.exp(-e*n))}function Wc(s,t=1){return t-Math.abs(za(s,t*2)-t)}function Xc(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function qc(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Yc(s,t){return s+Math.floor(Math.random()*(t-s+1))}function $c(s,t){return s+Math.random()*(t-s)}function jc(s){return s*(.5-Math.random())}function Kc(s){s!==void 0&&(io=s);let t=io+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Zc(s){return s*ns}function Qc(s){return s*Fi}function Jc(s){return(s&s-1)===0&&s!==0}function th(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function eh(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function nh(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),m=a((t-n)/2),p=r((n-t)/2),g=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*m,o*c);break;case"YZY":s.set(l*m,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*m,o*h,o*c);break;case"XZX":s.set(o*h,l*g,l*p,o*c);break;case"YXY":s.set(l*p,o*h,l*g,o*c);break;case"ZYZ":s.set(l*g,l*p,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function hn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function ue(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const Ce={DEG2RAD:ns,RAD2DEG:Fi,generateUUID:An,clamp:Wt,euclideanModulo:za,mapLinear:Vc,inverseLerp:Gc,lerp:is,damp:Hc,pingpong:Wc,smoothstep:Xc,smootherstep:qc,randInt:Yc,randFloat:$c,randFloatSpread:jc,seededRandom:Kc,degToRad:Zc,radToDeg:Qc,isPowerOfTwo:Jc,ceilPowerOfTwo:th,floorPowerOfTwo:eh,setQuaternionFromProperEuler:nh,normalize:ue,denormalize:hn};class ot{constructor(t=0,e=0){ot.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Wt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Wt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Gt{constructor(t,e,n,i,r,a,o,l,c){Gt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],m=n[2],p=n[5],g=n[8],v=i[0],f=i[3],d=i[6],x=i[1],_=i[4],M=i[7],R=i[2],E=i[5],T=i[8];return r[0]=a*v+o*x+l*R,r[3]=a*f+o*_+l*E,r[6]=a*d+o*M+l*T,r[1]=c*v+h*x+u*R,r[4]=c*f+h*_+u*E,r[7]=c*d+h*M+u*T,r[2]=m*v+p*x+g*R,r[5]=m*f+p*_+g*E,r[8]=m*d+p*M+g*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,m=o*l-h*r,p=c*r-a*l,g=e*u+n*m+i*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=u*v,t[1]=(i*c-h*n)*v,t[2]=(o*n-i*a)*v,t[3]=m*v,t[4]=(h*e-i*l)*v,t[5]=(i*r-o*e)*v,t[6]=p*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(cr.makeScale(t,e)),this}rotate(t){return this.premultiply(cr.makeRotation(-t)),this}translate(t,e){return this.premultiply(cr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const cr=new Gt;function wl(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Ks(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function ih(){const s=Ks("canvas");return s.style.display="block",s}const so={};function Ei(s){s in so||(so[s]=!0,console.warn(s))}function sh(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function rh(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function ah(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const ro=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ao=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function oh(){const s={enabled:!0,workingColorSpace:ni,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===de&&(i.r=Rn(i.r),i.g=Rn(i.g),i.b=Rn(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===de&&(i.r=Ci(i.r),i.g=Ci(i.g),i.b=Ci(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===On?$s:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[ni]:{primaries:t,whitePoint:n,transfer:$s,toXYZ:ro,fromXYZ:ao,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:De},outputColorSpaceConfig:{drawingBufferColorSpace:De}},[De]:{primaries:t,whitePoint:n,transfer:de,toXYZ:ro,fromXYZ:ao,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:De}}}),s}const ee=oh();function Rn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ci(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let oi;class lh{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{oi===void 0&&(oi=Ks("canvas")),oi.width=t.width,oi.height=t.height;const n=oi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=oi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Ks("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Rn(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Rn(e[n]/255)*255):e[n]=Rn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let ch=0;class bl{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ch++}),this.uuid=An(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(hr(i[a].image)):r.push(hr(i[a]))}else r=hr(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function hr(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?lh.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let hh=0;class Ve extends ki{constructor(t=Ve.DEFAULT_IMAGE,e=Ve.DEFAULT_MAPPING,n=zn,i=zn,r=ke,a=Ee,o=ve,l=Cn,c=Ve.DEFAULT_ANISOTROPY,h=On){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hh++}),this.uuid=An(),this.name="",this.source=new bl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ot(0,0),this.repeat=new ot(1,1),this.center=new ot(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ul)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ii:t.x=t.x-Math.floor(t.x);break;case zn:t.x=t.x<0?0:1;break;case Zr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ii:t.y=t.y-Math.floor(t.y);break;case zn:t.y=t.y<0?0:1;break;case Zr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ve.DEFAULT_IMAGE=null;Ve.DEFAULT_MAPPING=ul;Ve.DEFAULT_ANISOTROPY=1;class ie{constructor(t=0,e=0,n=0,i=1){ie.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],u=l[8],m=l[1],p=l[5],g=l[9],v=l[2],f=l[6],d=l[10];if(Math.abs(h-m)<.01&&Math.abs(u-v)<.01&&Math.abs(g-f)<.01){if(Math.abs(h+m)<.1&&Math.abs(u+v)<.1&&Math.abs(g+f)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const _=(c+1)/2,M=(p+1)/2,R=(d+1)/2,E=(h+m)/4,T=(u+v)/4,A=(g+f)/4;return _>M&&_>R?_<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(_),i=E/n,r=T/n):M>R?M<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(M),n=E/i,r=A/i):R<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(R),n=T/r,i=A/r),this.set(n,i,r,e),this}let x=Math.sqrt((f-g)*(f-g)+(u-v)*(u-v)+(m-h)*(m-h));return Math.abs(x)<.001&&(x=1),this.x=(f-g)/x,this.y=(u-v)/x,this.z=(m-h)/x,this.w=Math.acos((c+p+d-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this.z=Wt(this.z,t.z,e.z),this.w=Wt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this.z=Wt(this.z,t,e),this.w=Wt(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Wt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class uh extends ki{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ie(0,0,t,e),this.scissorTest=!1,this.viewport=new ie(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ke,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Ve(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;const e=Object.assign({},t.texture.image);return this.texture.source=new bl(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ye extends uh{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class El extends Ve{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class dh extends Ve{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class pn{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3];const m=r[a+0],p=r[a+1],g=r[a+2],v=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=m,t[e+1]=p,t[e+2]=g,t[e+3]=v;return}if(u!==v||l!==m||c!==p||h!==g){let f=1-o;const d=l*m+c*p+h*g+u*v,x=d>=0?1:-1,_=1-d*d;if(_>Number.EPSILON){const R=Math.sqrt(_),E=Math.atan2(R,d*x);f=Math.sin(f*E)/R,o=Math.sin(o*E)/R}const M=o*x;if(l=l*f+m*M,c=c*f+p*M,h=h*f+g*M,u=u*f+v*M,f===1-o){const R=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=R,c*=R,h*=R,u*=R}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],m=r[a+1],p=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*p-c*m,t[e+1]=l*g+h*m+c*u-o*p,t[e+2]=c*g+h*p+o*m-l*u,t[e+3]=h*g-o*u-l*m-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),m=l(n/2),p=l(i/2),g=l(r/2);switch(a){case"XYZ":this._x=m*h*u+c*p*g,this._y=c*p*u-m*h*g,this._z=c*h*g+m*p*u,this._w=c*h*u-m*p*g;break;case"YXZ":this._x=m*h*u+c*p*g,this._y=c*p*u-m*h*g,this._z=c*h*g-m*p*u,this._w=c*h*u+m*p*g;break;case"ZXY":this._x=m*h*u-c*p*g,this._y=c*p*u+m*h*g,this._z=c*h*g+m*p*u,this._w=c*h*u-m*p*g;break;case"ZYX":this._x=m*h*u-c*p*g,this._y=c*p*u+m*h*g,this._z=c*h*g-m*p*u,this._w=c*h*u+m*p*g;break;case"YZX":this._x=m*h*u+c*p*g,this._y=c*p*u+m*h*g,this._z=c*h*g-m*p*u,this._w=c*h*u-m*p*g;break;case"XZY":this._x=m*h*u-c*p*g,this._y=c*p*u-m*h*g,this._z=c*h*g+m*p*u,this._w=c*h*u+m*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],m=n+o+u;if(m>0){const p=.5/Math.sqrt(m+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-i)*p}else if(n>o&&n>u){const p=2*Math.sqrt(1+n-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(i+a)/p,this._z=(r+c)/p}else if(o>u){const p=2*Math.sqrt(1+o-n-u);this._w=(r-c)/p,this._x=(i+a)/p,this._y=.25*p,this._z=(l+h)/p}else{const p=2*Math.sqrt(1+u-n-o);this._w=(a-i)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Wt(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-e;return this._w=p*a+e*this._w,this._x=p*n+e*this._x,this._y=p*i+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,m=Math.sin(e*h)/c;return this._w=a*u+this._w*m,this._x=n*u+this._x*m,this._y=i*u+this._y*m,this._z=r*u+this._z*m,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class C{constructor(t=0,e=0,n=0){C.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(oo.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(oo.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this.z=Wt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this.z=Wt(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Wt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ur.copy(this).projectOnVector(t),this.sub(ur)}reflect(t){return this.sub(ur.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Wt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const ur=new C,oo=new pn;class ii{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(on.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(on.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=on.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,on):on.fromBufferAttribute(r,a),on.applyMatrix4(t.matrixWorld),this.expandByPoint(on);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),fs.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),fs.copy(n.boundingBox)),fs.applyMatrix4(t.matrixWorld),this.union(fs)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,on),on.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Wi),ps.subVectors(this.max,Wi),li.subVectors(t.a,Wi),ci.subVectors(t.b,Wi),hi.subVectors(t.c,Wi),Pn.subVectors(ci,li),Dn.subVectors(hi,ci),Wn.subVectors(li,hi);let e=[0,-Pn.z,Pn.y,0,-Dn.z,Dn.y,0,-Wn.z,Wn.y,Pn.z,0,-Pn.x,Dn.z,0,-Dn.x,Wn.z,0,-Wn.x,-Pn.y,Pn.x,0,-Dn.y,Dn.x,0,-Wn.y,Wn.x,0];return!dr(e,li,ci,hi,ps)||(e=[1,0,0,0,1,0,0,0,1],!dr(e,li,ci,hi,ps))?!1:(ms.crossVectors(Pn,Dn),e=[ms.x,ms.y,ms.z],dr(e,li,ci,hi,ps))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,on).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(on).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(vn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),vn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),vn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),vn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),vn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),vn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),vn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),vn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(vn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const vn=[new C,new C,new C,new C,new C,new C,new C,new C],on=new C,fs=new ii,li=new C,ci=new C,hi=new C,Pn=new C,Dn=new C,Wn=new C,Wi=new C,ps=new C,ms=new C,Xn=new C;function dr(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Xn.fromArray(s,r);const o=i.x*Math.abs(Xn.x)+i.y*Math.abs(Xn.y)+i.z*Math.abs(Xn.z),l=t.dot(Xn),c=e.dot(Xn),h=n.dot(Xn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const fh=new ii,Xi=new C,fr=new C;class Vi{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):fh.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Xi.subVectors(t,this.center);const e=Xi.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Xi,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(fr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Xi.copy(t.center).add(fr)),this.expandByPoint(Xi.copy(t.center).sub(fr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const _n=new C,pr=new C,gs=new C,Ln=new C,mr=new C,vs=new C,gr=new C;class Tl{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,_n)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=_n.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(_n.copy(this.origin).addScaledVector(this.direction,e),_n.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){pr.copy(t).add(e).multiplyScalar(.5),gs.copy(e).sub(t).normalize(),Ln.copy(this.origin).sub(pr);const r=t.distanceTo(e)*.5,a=-this.direction.dot(gs),o=Ln.dot(this.direction),l=-Ln.dot(gs),c=Ln.lengthSq(),h=Math.abs(1-a*a);let u,m,p,g;if(h>0)if(u=a*l-o,m=a*o-l,g=r*h,u>=0)if(m>=-g)if(m<=g){const v=1/h;u*=v,m*=v,p=u*(u+a*m+2*o)+m*(a*u+m+2*l)+c}else m=r,u=Math.max(0,-(a*m+o)),p=-u*u+m*(m+2*l)+c;else m=-r,u=Math.max(0,-(a*m+o)),p=-u*u+m*(m+2*l)+c;else m<=-g?(u=Math.max(0,-(-a*r+o)),m=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+m*(m+2*l)+c):m<=g?(u=0,m=Math.min(Math.max(-r,-l),r),p=m*(m+2*l)+c):(u=Math.max(0,-(a*r+o)),m=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+m*(m+2*l)+c);else m=a>0?-r:r,u=Math.max(0,-(a*m+o)),p=-u*u+m*(m+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(pr).addScaledVector(gs,m),p}intersectSphere(t,e){_n.subVectors(t.center,this.origin);const n=_n.dot(this.direction),i=_n.dot(_n)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,m=this.origin;return c>=0?(n=(t.min.x-m.x)*c,i=(t.max.x-m.x)*c):(n=(t.max.x-m.x)*c,i=(t.min.x-m.x)*c),h>=0?(r=(t.min.y-m.y)*h,a=(t.max.y-m.y)*h):(r=(t.max.y-m.y)*h,a=(t.min.y-m.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-m.z)*u,l=(t.max.z-m.z)*u):(o=(t.max.z-m.z)*u,l=(t.min.z-m.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,_n)!==null}intersectTriangle(t,e,n,i,r){mr.subVectors(e,t),vs.subVectors(n,t),gr.crossVectors(mr,vs);let a=this.direction.dot(gr),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Ln.subVectors(this.origin,t);const l=o*this.direction.dot(vs.crossVectors(Ln,vs));if(l<0)return null;const c=o*this.direction.dot(mr.cross(Ln));if(c<0||l+c>a)return null;const h=-o*Ln.dot(gr);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class se{constructor(t,e,n,i,r,a,o,l,c,h,u,m,p,g,v,f){se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,m,p,g,v,f)}set(t,e,n,i,r,a,o,l,c,h,u,m,p,g,v,f){const d=this.elements;return d[0]=t,d[4]=e,d[8]=n,d[12]=i,d[1]=r,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=h,d[10]=u,d[14]=m,d[3]=p,d[7]=g,d[11]=v,d[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new se().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/ui.setFromMatrixColumn(t,0).length(),r=1/ui.setFromMatrixColumn(t,1).length(),a=1/ui.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const m=a*h,p=a*u,g=o*h,v=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+g*c,e[5]=m-v*c,e[9]=-o*l,e[2]=v-m*c,e[6]=g+p*c,e[10]=a*l}else if(t.order==="YXZ"){const m=l*h,p=l*u,g=c*h,v=c*u;e[0]=m+v*o,e[4]=g*o-p,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=p*o-g,e[6]=v+m*o,e[10]=a*l}else if(t.order==="ZXY"){const m=l*h,p=l*u,g=c*h,v=c*u;e[0]=m-v*o,e[4]=-a*u,e[8]=g+p*o,e[1]=p+g*o,e[5]=a*h,e[9]=v-m*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const m=a*h,p=a*u,g=o*h,v=o*u;e[0]=l*h,e[4]=g*c-p,e[8]=m*c+v,e[1]=l*u,e[5]=v*c+m,e[9]=p*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const m=a*l,p=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=v-m*u,e[8]=g*u+p,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*u+g,e[10]=m-v*u}else if(t.order==="XZY"){const m=a*l,p=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=m*u+v,e[5]=a*h,e[9]=p*u-g,e[2]=g*u-p,e[6]=o*h,e[10]=v*u+m}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ph,t,mh)}lookAt(t,e,n){const i=this.elements;return Ke.subVectors(t,e),Ke.lengthSq()===0&&(Ke.z=1),Ke.normalize(),In.crossVectors(n,Ke),In.lengthSq()===0&&(Math.abs(n.z)===1?Ke.x+=1e-4:Ke.z+=1e-4,Ke.normalize(),In.crossVectors(n,Ke)),In.normalize(),_s.crossVectors(Ke,In),i[0]=In.x,i[4]=_s.x,i[8]=Ke.x,i[1]=In.y,i[5]=_s.y,i[9]=Ke.y,i[2]=In.z,i[6]=_s.z,i[10]=Ke.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],m=n[9],p=n[13],g=n[2],v=n[6],f=n[10],d=n[14],x=n[3],_=n[7],M=n[11],R=n[15],E=i[0],T=i[4],A=i[8],S=i[12],y=i[1],P=i[5],U=i[9],I=i[13],z=i[2],H=i[6],W=i[10],J=i[14],B=i[3],tt=i[7],Z=i[11],st=i[15];return r[0]=a*E+o*y+l*z+c*B,r[4]=a*T+o*P+l*H+c*tt,r[8]=a*A+o*U+l*W+c*Z,r[12]=a*S+o*I+l*J+c*st,r[1]=h*E+u*y+m*z+p*B,r[5]=h*T+u*P+m*H+p*tt,r[9]=h*A+u*U+m*W+p*Z,r[13]=h*S+u*I+m*J+p*st,r[2]=g*E+v*y+f*z+d*B,r[6]=g*T+v*P+f*H+d*tt,r[10]=g*A+v*U+f*W+d*Z,r[14]=g*S+v*I+f*J+d*st,r[3]=x*E+_*y+M*z+R*B,r[7]=x*T+_*P+M*H+R*tt,r[11]=x*A+_*U+M*W+R*Z,r[15]=x*S+_*I+M*J+R*st,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],m=t[10],p=t[14],g=t[3],v=t[7],f=t[11],d=t[15];return g*(+r*l*u-i*c*u-r*o*m+n*c*m+i*o*p-n*l*p)+v*(+e*l*p-e*c*m+r*a*m-i*a*p+i*c*h-r*l*h)+f*(+e*c*u-e*o*p-r*a*u+n*a*p+r*o*h-n*c*h)+d*(-i*o*h-e*l*u+e*o*m+i*a*u-n*a*m+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],m=t[10],p=t[11],g=t[12],v=t[13],f=t[14],d=t[15],x=u*f*c-v*m*c+v*l*p-o*f*p-u*l*d+o*m*d,_=g*m*c-h*f*c-g*l*p+a*f*p+h*l*d-a*m*d,M=h*v*c-g*u*c+g*o*p-a*v*p-h*o*d+a*u*d,R=g*u*l-h*v*l-g*o*m+a*v*m+h*o*f-a*u*f,E=e*x+n*_+i*M+r*R;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/E;return t[0]=x*T,t[1]=(v*m*r-u*f*r-v*i*p+n*f*p+u*i*d-n*m*d)*T,t[2]=(o*f*r-v*l*r+v*i*c-n*f*c-o*i*d+n*l*d)*T,t[3]=(u*l*r-o*m*r-u*i*c+n*m*c+o*i*p-n*l*p)*T,t[4]=_*T,t[5]=(h*f*r-g*m*r+g*i*p-e*f*p-h*i*d+e*m*d)*T,t[6]=(g*l*r-a*f*r-g*i*c+e*f*c+a*i*d-e*l*d)*T,t[7]=(a*m*r-h*l*r+h*i*c-e*m*c-a*i*p+e*l*p)*T,t[8]=M*T,t[9]=(g*u*r-h*v*r-g*n*p+e*v*p+h*n*d-e*u*d)*T,t[10]=(a*v*r-g*o*r+g*n*c-e*v*c-a*n*d+e*o*d)*T,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*p-e*o*p)*T,t[12]=R*T,t[13]=(h*v*i-g*u*i+g*n*m-e*v*m-h*n*f+e*u*f)*T,t[14]=(g*o*i-a*v*i-g*n*l+e*v*l+a*n*f-e*o*f)*T,t[15]=(a*u*i-h*o*i+h*n*l-e*u*l-a*n*m+e*o*m)*T,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,m=r*c,p=r*h,g=r*u,v=a*h,f=a*u,d=o*u,x=l*c,_=l*h,M=l*u,R=n.x,E=n.y,T=n.z;return i[0]=(1-(v+d))*R,i[1]=(p+M)*R,i[2]=(g-_)*R,i[3]=0,i[4]=(p-M)*E,i[5]=(1-(m+d))*E,i[6]=(f+x)*E,i[7]=0,i[8]=(g+_)*T,i[9]=(f-x)*T,i[10]=(1-(m+v))*T,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=ui.set(i[0],i[1],i[2]).length();const a=ui.set(i[4],i[5],i[6]).length(),o=ui.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],ln.copy(this);const c=1/r,h=1/a,u=1/o;return ln.elements[0]*=c,ln.elements[1]*=c,ln.elements[2]*=c,ln.elements[4]*=h,ln.elements[5]*=h,ln.elements[6]*=h,ln.elements[8]*=u,ln.elements[9]*=u,ln.elements[10]*=u,e.setFromRotationMatrix(ln),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=wn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),m=(n+i)/(n-i);let p,g;if(o===wn)p=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===js)p=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=m,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=wn){const l=this.elements,c=1/(e-t),h=1/(n-i),u=1/(a-r),m=(e+t)*c,p=(n+i)*h;let g,v;if(o===wn)g=(a+r)*u,v=-2*u;else if(o===js)g=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-m,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const ui=new C,ln=new se,ph=new C(0,0,0),mh=new C(1,1,1),In=new C,_s=new C,Ke=new C,lo=new se,co=new pn;class $e{constructor(t=0,e=0,n=0,i=$e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],m=i[6],p=i[10];switch(e){case"XYZ":this._y=Math.asin(Wt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(m,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Wt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Wt(m,-1,1)),Math.abs(m)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Wt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(m,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Wt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Wt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(m,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return lo.makeRotationFromQuaternion(t),this.setFromRotationMatrix(lo,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return co.setFromEuler(this),this.setFromQuaternion(co,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}$e.DEFAULT_ORDER="XYZ";class Al{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let gh=0;const ho=new C,di=new pn,xn=new se,xs=new C,qi=new C,vh=new C,_h=new pn,uo=new C(1,0,0),fo=new C(0,1,0),po=new C(0,0,1),mo={type:"added"},xh={type:"removed"},fi={type:"childadded",child:null},vr={type:"childremoved",child:null};class me extends ki{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gh++}),this.uuid=An(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=me.DEFAULT_UP.clone();const t=new C,e=new $e,n=new pn,i=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new Gt}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=me.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Al,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return di.setFromAxisAngle(t,e),this.quaternion.multiply(di),this}rotateOnWorldAxis(t,e){return di.setFromAxisAngle(t,e),this.quaternion.premultiply(di),this}rotateX(t){return this.rotateOnAxis(uo,t)}rotateY(t){return this.rotateOnAxis(fo,t)}rotateZ(t){return this.rotateOnAxis(po,t)}translateOnAxis(t,e){return ho.copy(t).applyQuaternion(this.quaternion),this.position.add(ho.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(uo,t)}translateY(t){return this.translateOnAxis(fo,t)}translateZ(t){return this.translateOnAxis(po,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(xn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?xs.copy(t):xs.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),qi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?xn.lookAt(qi,xs,this.up):xn.lookAt(xs,qi,this.up),this.quaternion.setFromRotationMatrix(xn),i&&(xn.extractRotation(i.matrixWorld),di.setFromRotationMatrix(xn),this.quaternion.premultiply(di.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(mo),fi.child=t,this.dispatchEvent(fi),fi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(xh),vr.child=t,this.dispatchEvent(vr),vr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),xn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),xn.multiply(t.parent.matrixWorld)),t.applyMatrix4(xn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(mo),fi.child=t,this.dispatchEvent(fi),fi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qi,t,vh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qi,_h,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),m=a(t.skeletons),p=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),m.length>0&&(n.skeletons=m),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}me.DEFAULT_UP=new C(0,1,0);me.DEFAULT_MATRIX_AUTO_UPDATE=!0;me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const cn=new C,Mn=new C,_r=new C,yn=new C,pi=new C,mi=new C,go=new C,xr=new C,Mr=new C,yr=new C,Sr=new ie,wr=new ie,br=new ie;class sn{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),cn.subVectors(t,e),i.cross(cn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){cn.subVectors(i,e),Mn.subVectors(n,e),_r.subVectors(t,e);const a=cn.dot(cn),o=cn.dot(Mn),l=cn.dot(_r),c=Mn.dot(Mn),h=Mn.dot(_r),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const m=1/u,p=(c*l-o*h)*m,g=(a*h-o*l)*m;return r.set(1-p-g,g,p)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,yn)===null?!1:yn.x>=0&&yn.y>=0&&yn.x+yn.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,yn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,yn.x),l.addScaledVector(a,yn.y),l.addScaledVector(o,yn.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return Sr.setScalar(0),wr.setScalar(0),br.setScalar(0),Sr.fromBufferAttribute(t,e),wr.fromBufferAttribute(t,n),br.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Sr,r.x),a.addScaledVector(wr,r.y),a.addScaledVector(br,r.z),a}static isFrontFacing(t,e,n,i){return cn.subVectors(n,e),Mn.subVectors(t,e),cn.cross(Mn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return cn.subVectors(this.c,this.b),Mn.subVectors(this.a,this.b),cn.cross(Mn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return sn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return sn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return sn.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return sn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return sn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;pi.subVectors(i,n),mi.subVectors(r,n),xr.subVectors(t,n);const l=pi.dot(xr),c=mi.dot(xr);if(l<=0&&c<=0)return e.copy(n);Mr.subVectors(t,i);const h=pi.dot(Mr),u=mi.dot(Mr);if(h>=0&&u<=h)return e.copy(i);const m=l*u-h*c;if(m<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(pi,a);yr.subVectors(t,r);const p=pi.dot(yr),g=mi.dot(yr);if(g>=0&&p<=g)return e.copy(r);const v=p*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(mi,o);const f=h*g-p*u;if(f<=0&&u-h>=0&&p-g>=0)return go.subVectors(r,i),o=(u-h)/(u-h+(p-g)),e.copy(i).addScaledVector(go,o);const d=1/(f+v+m);return a=v*d,o=m*d,e.copy(n).addScaledVector(pi,a).addScaledVector(mi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Rl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Un={h:0,s:0,l:0},Ms={h:0,s:0,l:0};function Er(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Tt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=De){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ee.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=ee.workingColorSpace){return this.r=t,this.g=e,this.b=n,ee.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=ee.workingColorSpace){if(t=za(t,1),e=Wt(e,0,1),n=Wt(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Er(a,r,t+1/3),this.g=Er(a,r,t),this.b=Er(a,r,t-1/3)}return ee.toWorkingColorSpace(this,i),this}setStyle(t,e=De){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=De){const n=Rl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Rn(t.r),this.g=Rn(t.g),this.b=Rn(t.b),this}copyLinearToSRGB(t){return this.r=Ci(t.r),this.g=Ci(t.g),this.b=Ci(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=De){return ee.fromWorkingColorSpace(Fe.copy(this),t),Math.round(Wt(Fe.r*255,0,255))*65536+Math.round(Wt(Fe.g*255,0,255))*256+Math.round(Wt(Fe.b*255,0,255))}getHexString(t=De){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ee.workingColorSpace){ee.fromWorkingColorSpace(Fe.copy(this),e);const n=Fe.r,i=Fe.g,r=Fe.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ee.workingColorSpace){return ee.fromWorkingColorSpace(Fe.copy(this),e),t.r=Fe.r,t.g=Fe.g,t.b=Fe.b,t}getStyle(t=De){ee.fromWorkingColorSpace(Fe.copy(this),t);const e=Fe.r,n=Fe.g,i=Fe.b;return t!==De?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Un),this.setHSL(Un.h+t,Un.s+e,Un.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Un),t.getHSL(Ms);const n=is(Un.h,Ms.h,e),i=is(Un.s,Ms.s,e),r=is(Un.l,Ms.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Fe=new Tt;Tt.NAMES=Rl;let Mh=0;class si extends ki{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Mh++}),this.uuid=An(),this.name="",this.type="Material",this.blending=Ai,this.side=kn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=kr,this.blendDst=Vr,this.blendEquation=Zn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Tt(0,0,0),this.blendAlpha=0,this.depthFunc=Pi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=eo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ai,this.stencilZFail=ai,this.stencilZPass=ai,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ai&&(n.blending=this.blending),this.side!==kn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==kr&&(n.blendSrc=this.blendSrc),this.blendDst!==Vr&&(n.blendDst=this.blendDst),this.blendEquation!==Zn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Pi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==eo&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ai&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ai&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ai&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Ie extends si{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Tt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $e,this.combine=hl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Se=new C,ys=new ot;class pe{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ba,this.updateRanges=[],this.gpuType=fn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)ys.fromBufferAttribute(this,e),ys.applyMatrix3(t),this.setXY(e,ys.x,ys.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Se.fromBufferAttribute(this,e),Se.applyMatrix3(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Se.fromBufferAttribute(this,e),Se.applyMatrix4(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Se.fromBufferAttribute(this,e),Se.applyNormalMatrix(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Se.fromBufferAttribute(this,e),Se.transformDirection(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=hn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ue(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=hn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=hn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=hn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=hn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ue(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),i=ue(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),i=ue(i,this.array),r=ue(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ba&&(t.usage=this.usage),t}}class Cl extends pe{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Pl extends pe{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class le extends pe{constructor(t,e,n){super(new Float32Array(t),e,n)}}let yh=0;const nn=new se,Tr=new me,gi=new C,Ze=new ii,Yi=new ii,Re=new C;class we extends ki{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:yh++}),this.uuid=An(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(wl(t)?Pl:Cl)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Gt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return nn.makeRotationFromQuaternion(t),this.applyMatrix4(nn),this}rotateX(t){return nn.makeRotationX(t),this.applyMatrix4(nn),this}rotateY(t){return nn.makeRotationY(t),this.applyMatrix4(nn),this}rotateZ(t){return nn.makeRotationZ(t),this.applyMatrix4(nn),this}translate(t,e,n){return nn.makeTranslation(t,e,n),this.applyMatrix4(nn),this}scale(t,e,n){return nn.makeScale(t,e,n),this.applyMatrix4(nn),this}lookAt(t){return Tr.lookAt(t),Tr.updateMatrix(),this.applyMatrix4(Tr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(gi).negate(),this.translate(gi.x,gi.y,gi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new le(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ii);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];Ze.setFromBufferAttribute(r),this.morphTargetsRelative?(Re.addVectors(this.boundingBox.min,Ze.min),this.boundingBox.expandByPoint(Re),Re.addVectors(this.boundingBox.max,Ze.max),this.boundingBox.expandByPoint(Re)):(this.boundingBox.expandByPoint(Ze.min),this.boundingBox.expandByPoint(Ze.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Vi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){const n=this.boundingSphere.center;if(Ze.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];Yi.setFromBufferAttribute(o),this.morphTargetsRelative?(Re.addVectors(Ze.min,Yi.min),Ze.expandByPoint(Re),Re.addVectors(Ze.max,Yi.max),Ze.expandByPoint(Re)):(Ze.expandByPoint(Yi.min),Ze.expandByPoint(Yi.max))}Ze.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Re.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Re));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Re.fromBufferAttribute(o,c),l&&(gi.fromBufferAttribute(t,c),Re.add(gi)),i=Math.max(i,n.distanceToSquared(Re))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new pe(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let A=0;A<n.count;A++)o[A]=new C,l[A]=new C;const c=new C,h=new C,u=new C,m=new ot,p=new ot,g=new ot,v=new C,f=new C;function d(A,S,y){c.fromBufferAttribute(n,A),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,y),m.fromBufferAttribute(r,A),p.fromBufferAttribute(r,S),g.fromBufferAttribute(r,y),h.sub(c),u.sub(c),p.sub(m),g.sub(m);const P=1/(p.x*g.y-g.x*p.y);isFinite(P)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(P),f.copy(u).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(P),o[A].add(v),o[S].add(v),o[y].add(v),l[A].add(f),l[S].add(f),l[y].add(f))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let A=0,S=x.length;A<S;++A){const y=x[A],P=y.start,U=y.count;for(let I=P,z=P+U;I<z;I+=3)d(t.getX(I+0),t.getX(I+1),t.getX(I+2))}const _=new C,M=new C,R=new C,E=new C;function T(A){R.fromBufferAttribute(i,A),E.copy(R);const S=o[A];_.copy(S),_.sub(R.multiplyScalar(R.dot(S))).normalize(),M.crossVectors(E,S);const P=M.dot(l[A])<0?-1:1;a.setXYZW(A,_.x,_.y,_.z,P)}for(let A=0,S=x.length;A<S;++A){const y=x[A],P=y.start,U=y.count;for(let I=P,z=P+U;I<z;I+=3)T(t.getX(I+0)),T(t.getX(I+1)),T(t.getX(I+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new pe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let m=0,p=n.count;m<p;m++)n.setXYZ(m,0,0,0);const i=new C,r=new C,a=new C,o=new C,l=new C,c=new C,h=new C,u=new C;if(t)for(let m=0,p=t.count;m<p;m+=3){const g=t.getX(m+0),v=t.getX(m+1),f=t.getX(m+2);i.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,f),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,f),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(f,c.x,c.y,c.z)}else for(let m=0,p=e.count;m<p;m+=3)i.fromBufferAttribute(e,m+0),r.fromBufferAttribute(e,m+1),a.fromBufferAttribute(e,m+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(m+0,h.x,h.y,h.z),n.setXYZ(m+1,h.x,h.y,h.z),n.setXYZ(m+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Re.fromBufferAttribute(t,e),Re.normalize(),t.setXYZ(e,Re.x,Re.y,Re.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,m=new c.constructor(l.length*h);let p=0,g=0;for(let v=0,f=l.length;v<f;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*h;for(let d=0;d<h;d++)m[g++]=c[p++]}return new pe(m,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new we,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const m=c[h],p=t(m,n);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,m=c.length;u<m;u++){const p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let m=0,p=u.length;m<p;m++)h.push(u[m].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const vo=new se,qn=new Tl,Ss=new Vi,_o=new C,ws=new C,bs=new C,Es=new C,Ar=new C,Ts=new C,xo=new C,As=new C;class Y extends me{constructor(t=new we,e=new Ie){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){Ts.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(Ar.fromBufferAttribute(u,t),a?Ts.addScaledVector(Ar,h):Ts.addScaledVector(Ar.sub(e),h))}e.add(Ts)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ss.copy(n.boundingSphere),Ss.applyMatrix4(r),qn.copy(t.ray).recast(t.near),!(Ss.containsPoint(qn.origin)===!1&&(qn.intersectSphere(Ss,_o)===null||qn.origin.distanceToSquared(_o)>(t.far-t.near)**2))&&(vo.copy(r).invert(),qn.copy(t.ray).applyMatrix4(vo),!(n.boundingBox!==null&&qn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,qn)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,m=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=m.length;g<v;g++){const f=m[g],d=a[f.materialIndex],x=Math.max(f.start,p.start),_=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));for(let M=x,R=_;M<R;M+=3){const E=o.getX(M),T=o.getX(M+1),A=o.getX(M+2);i=Rs(this,d,t,n,c,h,u,E,T,A),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=f.materialIndex,e.push(i))}}else{const g=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let f=g,d=v;f<d;f+=3){const x=o.getX(f),_=o.getX(f+1),M=o.getX(f+2);i=Rs(this,a,t,n,c,h,u,x,_,M),i&&(i.faceIndex=Math.floor(f/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=m.length;g<v;g++){const f=m[g],d=a[f.materialIndex],x=Math.max(f.start,p.start),_=Math.min(l.count,Math.min(f.start+f.count,p.start+p.count));for(let M=x,R=_;M<R;M+=3){const E=M,T=M+1,A=M+2;i=Rs(this,d,t,n,c,h,u,E,T,A),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=f.materialIndex,e.push(i))}}else{const g=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let f=g,d=v;f<d;f+=3){const x=f,_=f+1,M=f+2;i=Rs(this,a,t,n,c,h,u,x,_,M),i&&(i.faceIndex=Math.floor(f/3),e.push(i))}}}}function Sh(s,t,e,n,i,r,a,o){let l;if(t.side===Le?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===kn,o),l===null)return null;As.copy(o),As.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(As);return c<e.near||c>e.far?null:{distance:c,point:As.clone(),object:s}}function Rs(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,ws),s.getVertexPosition(l,bs),s.getVertexPosition(c,Es);const h=Sh(s,t,e,n,ws,bs,Es,xo);if(h){const u=new C;sn.getBarycoord(xo,ws,bs,Es,u),i&&(h.uv=sn.getInterpolatedAttribute(i,o,l,c,u,new ot)),r&&(h.uv1=sn.getInterpolatedAttribute(r,o,l,c,u,new ot)),a&&(h.normal=sn.getInterpolatedAttribute(a,o,l,c,u,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const m={a:o,b:l,c,normal:new C,materialIndex:0};sn.getNormal(ws,bs,Es,m.normal),h.face=m,h.barycoord=u}return h}class Kt extends we{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let m=0,p=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,i,a,2),g("x","z","y",1,-1,t,n,-e,i,a,3),g("x","y","z",1,-1,t,e,n,i,r,4),g("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new le(c,3)),this.setAttribute("normal",new le(h,3)),this.setAttribute("uv",new le(u,2));function g(v,f,d,x,_,M,R,E,T,A,S){const y=M/T,P=R/A,U=M/2,I=R/2,z=E/2,H=T+1,W=A+1;let J=0,B=0;const tt=new C;for(let Z=0;Z<W;Z++){const st=Z*P-I;for(let At=0;At<H;At++){const Ot=At*y-U;tt[v]=Ot*x,tt[f]=st*_,tt[d]=z,c.push(tt.x,tt.y,tt.z),tt[v]=0,tt[f]=0,tt[d]=E>0?1:-1,h.push(tt.x,tt.y,tt.z),u.push(At/T),u.push(1-Z/A),J+=1}}for(let Z=0;Z<A;Z++)for(let st=0;st<T;st++){const At=m+st+H*Z,Ot=m+st+H*(Z+1),q=m+(st+1)+H*(Z+1),Q=m+(st+1)+H*Z;l.push(At,Ot,Q),l.push(Ot,q,Q),B+=6}o.addGroup(p,B,S),p+=B,m+=J}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Kt(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Oi(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function We(s){const t={};for(let e=0;e<s.length;e++){const n=Oi(s[e]);for(const i in n)t[i]=n[i]}return t}function wh(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Dl(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ee.workingColorSpace}const rs={clone:Oi,merge:We};var bh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Eh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Me extends si{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bh,this.fragmentShader=Eh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Oi(t.uniforms),this.uniformsGroups=wh(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Ll extends me{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=wn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Nn=new C,Mo=new ot,yo=new ot;class Xe extends Ll{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Fi*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ns*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Fi*2*Math.atan(Math.tan(ns*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Nn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Nn.x,Nn.y).multiplyScalar(-t/Nn.z),Nn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Nn.x,Nn.y).multiplyScalar(-t/Nn.z)}getViewSize(t,e){return this.getViewBounds(t,Mo,yo),e.subVectors(yo,Mo)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ns*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const vi=-90,_i=1;class Th extends me{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Xe(vi,_i,t,e);i.layers=this.layers,this.add(i);const r=new Xe(vi,_i,t,e);r.layers=this.layers,this.add(r);const a=new Xe(vi,_i,t,e);a.layers=this.layers,this.add(a);const o=new Xe(vi,_i,t,e);o.layers=this.layers,this.add(o);const l=new Xe(vi,_i,t,e);l.layers=this.layers,this.add(l);const c=new Xe(vi,_i,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===wn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===js)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),m=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,m,p),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Il extends Ve{constructor(t,e,n,i,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Di,super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Ah extends Ye{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Il(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:ke}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Kt(5,5,5),r=new Me({name:"CubemapFromEquirect",uniforms:Oi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Le,blending:bn});r.uniforms.tEquirect.value=e;const a=new Y(i,r),o=e.minFilter;return e.minFilter===Ee&&(e.minFilter=ke),new Th(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}class Ul extends me{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new $e,this.environmentIntensity=1,this.environmentRotation=new $e,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Rh{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=ba,this.updateRanges=[],this.version=0,this.uuid=An()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=An()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=An()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const He=new C;class Zs{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyMatrix4(t),this.setXYZ(e,He.x,He.y,He.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyNormalMatrix(t),this.setXYZ(e,He.x,He.y,He.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.transformDirection(t),this.setXYZ(e,He.x,He.y,He.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=hn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ue(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ue(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=hn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=hn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=hn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=hn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),i=ue(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ue(e,this.array),n=ue(n,this.array),i=ue(i,this.array),r=ue(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new pe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Zs(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Ea extends si{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Tt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let xi;const $i=new C,Mi=new C,yi=new C,Si=new ot,ji=new ot,Nl=new se,Cs=new C,Ki=new C,Ps=new C,So=new ot,Rr=new ot,wo=new ot;class bo extends me{constructor(t=new Ea){if(super(),this.isSprite=!0,this.type="Sprite",xi===void 0){xi=new we;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Rh(e,5);xi.setIndex([0,1,2,0,2,3]),xi.setAttribute("position",new Zs(n,3,0,!1)),xi.setAttribute("uv",new Zs(n,2,3,!1))}this.geometry=xi,this.material=t,this.center=new ot(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Mi.setFromMatrixScale(this.matrixWorld),Nl.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),yi.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Mi.multiplyScalar(-yi.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const a=this.center;Ds(Cs.set(-.5,-.5,0),yi,a,Mi,i,r),Ds(Ki.set(.5,-.5,0),yi,a,Mi,i,r),Ds(Ps.set(.5,.5,0),yi,a,Mi,i,r),So.set(0,0),Rr.set(1,0),wo.set(1,1);let o=t.ray.intersectTriangle(Cs,Ki,Ps,!1,$i);if(o===null&&(Ds(Ki.set(-.5,.5,0),yi,a,Mi,i,r),Rr.set(0,1),o=t.ray.intersectTriangle(Cs,Ps,Ki,!1,$i),o===null))return;const l=t.ray.origin.distanceTo($i);l<t.near||l>t.far||e.push({distance:l,point:$i.clone(),uv:sn.getInterpolation($i,Cs,Ki,Ps,So,Rr,wo,new ot),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Ds(s,t,e,n,i,r){Si.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(ji.x=r*Si.x-i*Si.y,ji.y=i*Si.x+r*Si.y):ji.copy(Si),s.copy(t),s.x+=ji.x,s.y+=ji.y,s.applyMatrix4(Nl)}class Je extends Ve{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Qe,h=Qe,u,m){super(null,a,o,l,c,h,i,r,u,m),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Eo extends pe{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const wi=new se,To=new se,Ls=[],Ao=new ii,Ch=new se,Zi=new Y,Qi=new Vi;class Xs extends Y{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Eo(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Ch)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ii),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,wi),Ao.copy(t.boundingBox).applyMatrix4(wi),this.boundingBox.union(Ao)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Vi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,wi),Qi.copy(t.boundingSphere).applyMatrix4(wi),this.boundingSphere.union(Qi)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(Zi.geometry=this.geometry,Zi.material=this.material,Zi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Qi.copy(this.boundingSphere),Qi.applyMatrix4(n),t.ray.intersectsSphere(Qi)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,wi),To.multiplyMatrices(n,wi),Zi.matrixWorld=To,Zi.raycast(t,Ls);for(let a=0,o=Ls.length;a<o;a++){const l=Ls[a];l.instanceId=r,l.object=this,e.push(l)}Ls.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Eo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Je(new Float32Array(i*this.count),i,this.count,Ua,fn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}const Cr=new C,Ph=new C,Dh=new Gt;class Fn{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=Cr.subVectors(n,e).cross(Ph.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Cr),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Dh.getNormalMatrix(t),i=this.coplanarPoint(Cr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Yn=new Vi,Is=new C;class Ba{constructor(t=new Fn,e=new Fn,n=new Fn,i=new Fn,r=new Fn,a=new Fn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=wn){const n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],u=i[6],m=i[7],p=i[8],g=i[9],v=i[10],f=i[11],d=i[12],x=i[13],_=i[14],M=i[15];if(n[0].setComponents(l-r,m-c,f-p,M-d).normalize(),n[1].setComponents(l+r,m+c,f+p,M+d).normalize(),n[2].setComponents(l+a,m+h,f+g,M+x).normalize(),n[3].setComponents(l-a,m-h,f-g,M-x).normalize(),n[4].setComponents(l-o,m-u,f-v,M-_).normalize(),e===wn)n[5].setComponents(l+o,m+u,f+v,M+_).normalize();else if(e===js)n[5].setComponents(o,u,v,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Yn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Yn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Yn)}intersectsSprite(t){return Yn.center.set(0,0,0),Yn.radius=.7071067811865476,Yn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Yn)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(Is.x=i.normal.x>0?t.max.x:t.min.x,Is.y=i.normal.y>0?t.max.y:t.min.y,Is.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Is)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Lh extends si{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Tt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Ro=new se,Ta=new Tl,Us=new Vi,Ns=new C;class Fl extends me{constructor(t=new we,e=new Lh){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Us.copy(n.boundingSphere),Us.applyMatrix4(i),Us.radius+=r,t.ray.intersectsSphere(Us)===!1)return;Ro.copy(i).invert(),Ta.copy(t.ray).applyMatrix4(Ro);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){const m=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let g=m,v=p;g<v;g++){const f=c.getX(g);Ns.fromBufferAttribute(u,f),Co(Ns,f,l,i,t,e,this)}}else{const m=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let g=m,v=p;g<v;g++)Ns.fromBufferAttribute(u,g),Co(Ns,g,l,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Co(s,t,e,n,i,r,a){const o=Ta.distanceSqToPoint(s);if(o<e){const l=new C;Ta.closestPointToPoint(s,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class ne extends me{constructor(){super(),this.isGroup=!0,this.type="Group"}}class ls extends Ve{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ol extends Ve{constructor(t,e,n,i,r,a,o,l,c,h=Ri){if(h!==Ri&&h!==Ni)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ri&&(n=ei),n===void 0&&h===Ni&&(n=Ui),super(null,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Qe,this.minFilter=l!==void 0?l:Qe,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class er extends we{constructor(t=[new ot(0,-.5),new ot(.5,0),new ot(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=Wt(i,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],h=1/e,u=new C,m=new ot,p=new C,g=new C,v=new C;let f=0,d=0;for(let x=0;x<=t.length-1;x++)switch(x){case 0:f=t[x+1].x-t[x].x,d=t[x+1].y-t[x].y,p.x=d*1,p.y=-f,p.z=d*0,v.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case t.length-1:l.push(v.x,v.y,v.z);break;default:f=t[x+1].x-t[x].x,d=t[x+1].y-t[x].y,p.x=d*1,p.y=-f,p.z=d*0,g.copy(p),p.x+=v.x,p.y+=v.y,p.z+=v.z,p.normalize(),l.push(p.x,p.y,p.z),v.copy(g)}for(let x=0;x<=e;x++){const _=n+x*h*i,M=Math.sin(_),R=Math.cos(_);for(let E=0;E<=t.length-1;E++){u.x=t[E].x*M,u.y=t[E].y,u.z=t[E].x*R,a.push(u.x,u.y,u.z),m.x=x/e,m.y=E/(t.length-1),o.push(m.x,m.y);const T=l[3*E+0]*M,A=l[3*E+1],S=l[3*E+0]*R;c.push(T,A,S)}}for(let x=0;x<e;x++)for(let _=0;_<t.length-1;_++){const M=_+x*t.length,R=M,E=M+t.length,T=M+t.length+1,A=M+1;r.push(R,E,A),r.push(T,A,E)}this.setIndex(r),this.setAttribute("position",new le(a,3)),this.setAttribute("uv",new le(o,2)),this.setAttribute("normal",new le(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new er(t.points,t.segments,t.phiStart,t.phiLength)}}class Ft extends we{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],m=[],p=[];let g=0;const v=[],f=n/2;let d=0;x(),a===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new le(u,3)),this.setAttribute("normal",new le(m,3)),this.setAttribute("uv",new le(p,2));function x(){const M=new C,R=new C;let E=0;const T=(e-t)/n;for(let A=0;A<=r;A++){const S=[],y=A/r,P=y*(e-t)+t;for(let U=0;U<=i;U++){const I=U/i,z=I*l+o,H=Math.sin(z),W=Math.cos(z);R.x=P*H,R.y=-y*n+f,R.z=P*W,u.push(R.x,R.y,R.z),M.set(H,T,W).normalize(),m.push(M.x,M.y,M.z),p.push(I,1-y),S.push(g++)}v.push(S)}for(let A=0;A<i;A++)for(let S=0;S<r;S++){const y=v[S][A],P=v[S+1][A],U=v[S+1][A+1],I=v[S][A+1];(t>0||S!==0)&&(h.push(y,P,I),E+=3),(e>0||S!==r-1)&&(h.push(P,U,I),E+=3)}c.addGroup(d,E,0),d+=E}function _(M){const R=g,E=new ot,T=new C;let A=0;const S=M===!0?t:e,y=M===!0?1:-1;for(let U=1;U<=i;U++)u.push(0,f*y,0),m.push(0,y,0),p.push(.5,.5),g++;const P=g;for(let U=0;U<=i;U++){const z=U/i*l+o,H=Math.cos(z),W=Math.sin(z);T.x=S*W,T.y=f*y,T.z=S*H,u.push(T.x,T.y,T.z),m.push(0,y,0),E.x=H*.5+.5,E.y=W*.5*y+.5,p.push(E.x,E.y),g++}for(let U=0;U<i;U++){const I=R+U,z=P+U;M===!0?h.push(z,z+1,I):h.push(z+1,z,I),A+=3}c.addGroup(d,A,M===!0?1:2),d+=A}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ft(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class ka extends Ft{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new ka(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class nr extends we{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new le(r,3)),this.setAttribute("normal",new le(r.slice(),3)),this.setAttribute("uv",new le(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(x){const _=new C,M=new C,R=new C;for(let E=0;E<e.length;E+=3)p(e[E+0],_),p(e[E+1],M),p(e[E+2],R),l(_,M,R,x)}function l(x,_,M,R){const E=R+1,T=[];for(let A=0;A<=E;A++){T[A]=[];const S=x.clone().lerp(M,A/E),y=_.clone().lerp(M,A/E),P=E-A;for(let U=0;U<=P;U++)U===0&&A===E?T[A][U]=S:T[A][U]=S.clone().lerp(y,U/P)}for(let A=0;A<E;A++)for(let S=0;S<2*(E-A)-1;S++){const y=Math.floor(S/2);S%2===0?(m(T[A][y+1]),m(T[A+1][y]),m(T[A][y])):(m(T[A][y+1]),m(T[A+1][y+1]),m(T[A+1][y]))}}function c(x){const _=new C;for(let M=0;M<r.length;M+=3)_.x=r[M+0],_.y=r[M+1],_.z=r[M+2],_.normalize().multiplyScalar(x),r[M+0]=_.x,r[M+1]=_.y,r[M+2]=_.z}function h(){const x=new C;for(let _=0;_<r.length;_+=3){x.x=r[_+0],x.y=r[_+1],x.z=r[_+2];const M=f(x)/2/Math.PI+.5,R=d(x)/Math.PI+.5;a.push(M,1-R)}g(),u()}function u(){for(let x=0;x<a.length;x+=6){const _=a[x+0],M=a[x+2],R=a[x+4],E=Math.max(_,M,R),T=Math.min(_,M,R);E>.9&&T<.1&&(_<.2&&(a[x+0]+=1),M<.2&&(a[x+2]+=1),R<.2&&(a[x+4]+=1))}}function m(x){r.push(x.x,x.y,x.z)}function p(x,_){const M=x*3;_.x=t[M+0],_.y=t[M+1],_.z=t[M+2]}function g(){const x=new C,_=new C,M=new C,R=new C,E=new ot,T=new ot,A=new ot;for(let S=0,y=0;S<r.length;S+=9,y+=6){x.set(r[S+0],r[S+1],r[S+2]),_.set(r[S+3],r[S+4],r[S+5]),M.set(r[S+6],r[S+7],r[S+8]),E.set(a[y+0],a[y+1]),T.set(a[y+2],a[y+3]),A.set(a[y+4],a[y+5]),R.copy(x).add(_).add(M).divideScalar(3);const P=f(R);v(E,y+0,x,P),v(T,y+2,_,P),v(A,y+4,M,P)}}function v(x,_,M,R){R<0&&x.x===1&&(a[_]=x.x-1),M.x===0&&M.z===0&&(a[_]=R/2/Math.PI+.5)}function f(x){return Math.atan2(x.z,-x.x)}function d(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new nr(t.vertices,t.indices,t.radius,t.details)}}class ir extends nr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new ir(t.radius,t.detail)}}class Va extends nr{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Va(t.radius,t.detail)}}class Oe extends we{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,m=e/l,p=[],g=[],v=[],f=[];for(let d=0;d<h;d++){const x=d*m-a;for(let _=0;_<c;_++){const M=_*u-r;g.push(M,-x,0),v.push(0,0,1),f.push(_/o),f.push(1-d/l)}}for(let d=0;d<l;d++)for(let x=0;x<o;x++){const _=x+c*d,M=x+c*(d+1),R=x+1+c*(d+1),E=x+1+c*d;p.push(_,M,E),p.push(M,R,E)}this.setIndex(p),this.setAttribute("position",new le(g,3)),this.setAttribute("normal",new le(v,3)),this.setAttribute("uv",new le(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Oe(t.width,t.height,t.widthSegments,t.heightSegments)}}class Qs extends we{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);const o=[],l=[],c=[],h=[];let u=t;const m=(e-t)/i,p=new C,g=new ot;for(let v=0;v<=i;v++){for(let f=0;f<=n;f++){const d=r+f/n*a;p.x=u*Math.cos(d),p.y=u*Math.sin(d),l.push(p.x,p.y,p.z),c.push(0,0,1),g.x=(p.x/e+1)/2,g.y=(p.y/e+1)/2,h.push(g.x,g.y)}u+=m}for(let v=0;v<i;v++){const f=v*(n+1);for(let d=0;d<n;d++){const x=d+f,_=x,M=x+n+1,R=x+n+2,E=x+1;o.push(_,M,E),o.push(M,R,E)}}this.setIndex(o),this.setAttribute("position",new le(l,3)),this.setAttribute("normal",new le(c,3)),this.setAttribute("uv",new le(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qs(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class ze extends we{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new C,m=new C,p=[],g=[],v=[],f=[];for(let d=0;d<=n;d++){const x=[],_=d/n;let M=0;d===0&&a===0?M=.5/e:d===n&&l===Math.PI&&(M=-.5/e);for(let R=0;R<=e;R++){const E=R/e;u.x=-t*Math.cos(i+E*r)*Math.sin(a+_*o),u.y=t*Math.cos(a+_*o),u.z=t*Math.sin(i+E*r)*Math.sin(a+_*o),g.push(u.x,u.y,u.z),m.copy(u).normalize(),v.push(m.x,m.y,m.z),f.push(E+M,1-_),x.push(c++)}h.push(x)}for(let d=0;d<n;d++)for(let x=0;x<e;x++){const _=h[d][x+1],M=h[d][x],R=h[d+1][x],E=h[d+1][x+1];(d!==0||a>0)&&p.push(_,M,E),(d!==n-1||l<Math.PI)&&p.push(M,R,E)}this.setIndex(p),this.setAttribute("position",new le(g,3)),this.setAttribute("normal",new le(v,3)),this.setAttribute("uv",new le(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ze(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class as extends we{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const a=[],o=[],l=[],c=[],h=new C,u=new C,m=new C;for(let p=0;p<=n;p++)for(let g=0;g<=i;g++){const v=g/i*r,f=p/n*Math.PI*2;u.x=(t+e*Math.cos(f))*Math.cos(v),u.y=(t+e*Math.cos(f))*Math.sin(v),u.z=e*Math.sin(f),o.push(u.x,u.y,u.z),h.x=t*Math.cos(v),h.y=t*Math.sin(v),m.subVectors(u,h).normalize(),l.push(m.x,m.y,m.z),c.push(g/i),c.push(p/n)}for(let p=1;p<=n;p++)for(let g=1;g<=i;g++){const v=(i+1)*p+g-1,f=(i+1)*(p-1)+g-1,d=(i+1)*(p-1)+g,x=(i+1)*p+g;a.push(v,f,x),a.push(f,d,x)}this.setIndex(a),this.setAttribute("position",new le(o,3)),this.setAttribute("normal",new le(l,3)),this.setAttribute("uv",new le(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new as(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class $t extends si{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Tt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Tt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=yl,this.normalScale=new ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $e,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class zl extends $t{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ot(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Wt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Tt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Tt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Tt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class Ih extends si{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Dc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Uh extends si{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class sr extends me{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Tt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Nh extends sr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(me.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Tt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Pr=new se,Po=new C,Do=new C;class Ga{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ot(512,512),this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ba,this._frameExtents=new ot(1,1),this._viewportCount=1,this._viewports=[new ie(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Po.setFromMatrixPosition(t.matrixWorld),e.position.copy(Po),Do.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Do),e.updateMatrixWorld(),Pr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Pr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Pr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Fh extends Ga{constructor(){super(new Xe(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){const e=this.camera,n=Fi*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}}class Oh extends sr{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(me.DEFAULT_UP),this.updateMatrix(),this.target=new me,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Fh}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const Lo=new se,Ji=new C,Dr=new C;class zh extends Ga{constructor(){super(new Xe(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ot(4,2),this._viewportCount=6,this._viewports=[new ie(2,1,1,1),new ie(0,1,1,1),new ie(3,1,1,1),new ie(1,1,1,1),new ie(3,0,1,1),new ie(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,i=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Ji.setFromMatrixPosition(t.matrixWorld),n.position.copy(Ji),Dr.copy(n.position),Dr.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Dr),n.updateMatrixWorld(),i.makeTranslation(-Ji.x,-Ji.y,-Ji.z),Lo.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Lo)}}class Jn extends sr{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new zh}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Ha extends Ll{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Bh extends Ga{constructor(){super(new Ha(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Io extends sr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(me.DEFAULT_UP),this.updateMatrix(),this.target=new me,this.shadow=new Bh}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class kh extends Xe{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Vh{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Uo(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Uo();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Uo(){return performance.now()}function No(s,t,e,n){const i=Gh(n);switch(e){case ml:return s*t;case vl:return s*t;case _l:return s*t*2;case Ua:return s*t/i.components*i.byteLength;case Na:return s*t/i.components*i.byteLength;case xl:return s*t*2/i.components*i.byteLength;case Fa:return s*t*2/i.components*i.byteLength;case gl:return s*t*3/i.components*i.byteLength;case ve:return s*t*4/i.components*i.byteLength;case Oa:return s*t*4/i.components*i.byteLength;case ks:case Vs:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Gs:case Hs:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Jr:case ea:return Math.max(s,16)*Math.max(t,8)/4;case Qr:case ta:return Math.max(s,8)*Math.max(t,8)/2;case na:case ia:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case sa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ra:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case aa:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case oa:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case la:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case ca:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case ha:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ua:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case da:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case fa:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case pa:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case ma:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case ga:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case va:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case _a:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Ws:case xa:case Ma:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Ml:case ya:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Sa:case wa:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Gh(s){switch(s){case Cn:case dl:return{byteLength:1,components:1};case ss:case fl:case un:return{byteLength:2,components:1};case La:case Ia:return{byteLength:2,components:4};case ei:case Da:case fn:return{byteLength:4,components:1};case pl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Pa}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Pa);/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Bl(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Hh(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,m=s.createBuffer();s.bindBuffer(l,m),s.bufferData(l,c,h),o.onUploadCallback();let p;if(c instanceof Float32Array)p=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=s.HALF_FLOAT:p=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=s.SHORT;else if(c instanceof Uint32Array)p=s.UNSIGNED_INT;else if(c instanceof Int32Array)p=s.INT;else if(c instanceof Int8Array)p=s.BYTE;else if(c instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:m,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((p,g)=>p.start-g.start);let m=0;for(let p=1;p<u.length;p++){const g=u[m],v=u[p];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++m,u[m]=v)}u.length=m+1;for(let p=0,g=u.length;p<g;p++){const v=u[p];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var Wh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Xh=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,qh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Yh=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$h=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,jh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Kh=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Zh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Qh=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Jh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,tu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,eu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,nu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,su=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ru=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,au=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ou=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,lu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,cu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,hu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,uu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,du=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,fu=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,pu=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,mu=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,gu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,vu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,_u=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,xu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Mu="gl_FragColor = linearToOutputTexel( gl_FragColor );",yu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Su=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,wu=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,bu=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Eu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Tu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Au=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ru=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Cu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Pu=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Du=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Lu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Iu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Uu=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Nu=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Fu=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Ou=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,zu=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Bu=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ku=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Vu=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Gu=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Hu=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Wu=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Xu=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,qu=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Yu=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$u=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ju=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ku=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Zu=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Qu=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ju=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,td=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ed=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,nd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,id=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,sd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,ad=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,od=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ld=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,cd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,hd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ud=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,dd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,fd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,pd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,md=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,gd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,vd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_d=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,xd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Md=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,yd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Sd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,wd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,bd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ed=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Td=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Ad=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Rd=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Cd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Pd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Dd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ld=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Id=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ud=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Nd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Fd=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Od=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,zd=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Bd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Vd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Gd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Hd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Wd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qd=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$d=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Kd=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Zd=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Qd=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Jd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,tf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ef=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,nf=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,rf=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,af=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,of=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,cf=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hf=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,uf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,df=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ff=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pf=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,mf=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gf=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_f=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,xf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Mf=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Sf=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,wf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ht={alphahash_fragment:Wh,alphahash_pars_fragment:Xh,alphamap_fragment:qh,alphamap_pars_fragment:Yh,alphatest_fragment:$h,alphatest_pars_fragment:jh,aomap_fragment:Kh,aomap_pars_fragment:Zh,batching_pars_vertex:Qh,batching_vertex:Jh,begin_vertex:tu,beginnormal_vertex:eu,bsdfs:nu,iridescence_fragment:iu,bumpmap_pars_fragment:su,clipping_planes_fragment:ru,clipping_planes_pars_fragment:au,clipping_planes_pars_vertex:ou,clipping_planes_vertex:lu,color_fragment:cu,color_pars_fragment:hu,color_pars_vertex:uu,color_vertex:du,common:fu,cube_uv_reflection_fragment:pu,defaultnormal_vertex:mu,displacementmap_pars_vertex:gu,displacementmap_vertex:vu,emissivemap_fragment:_u,emissivemap_pars_fragment:xu,colorspace_fragment:Mu,colorspace_pars_fragment:yu,envmap_fragment:Su,envmap_common_pars_fragment:wu,envmap_pars_fragment:bu,envmap_pars_vertex:Eu,envmap_physical_pars_fragment:Fu,envmap_vertex:Tu,fog_vertex:Au,fog_pars_vertex:Ru,fog_fragment:Cu,fog_pars_fragment:Pu,gradientmap_pars_fragment:Du,lightmap_pars_fragment:Lu,lights_lambert_fragment:Iu,lights_lambert_pars_fragment:Uu,lights_pars_begin:Nu,lights_toon_fragment:Ou,lights_toon_pars_fragment:zu,lights_phong_fragment:Bu,lights_phong_pars_fragment:ku,lights_physical_fragment:Vu,lights_physical_pars_fragment:Gu,lights_fragment_begin:Hu,lights_fragment_maps:Wu,lights_fragment_end:Xu,logdepthbuf_fragment:qu,logdepthbuf_pars_fragment:Yu,logdepthbuf_pars_vertex:$u,logdepthbuf_vertex:ju,map_fragment:Ku,map_pars_fragment:Zu,map_particle_fragment:Qu,map_particle_pars_fragment:Ju,metalnessmap_fragment:td,metalnessmap_pars_fragment:ed,morphinstance_vertex:nd,morphcolor_vertex:id,morphnormal_vertex:sd,morphtarget_pars_vertex:rd,morphtarget_vertex:ad,normal_fragment_begin:od,normal_fragment_maps:ld,normal_pars_fragment:cd,normal_pars_vertex:hd,normal_vertex:ud,normalmap_pars_fragment:dd,clearcoat_normal_fragment_begin:fd,clearcoat_normal_fragment_maps:pd,clearcoat_pars_fragment:md,iridescence_pars_fragment:gd,opaque_fragment:vd,packing:_d,premultiplied_alpha_fragment:xd,project_vertex:Md,dithering_fragment:yd,dithering_pars_fragment:Sd,roughnessmap_fragment:wd,roughnessmap_pars_fragment:bd,shadowmap_pars_fragment:Ed,shadowmap_pars_vertex:Td,shadowmap_vertex:Ad,shadowmask_pars_fragment:Rd,skinbase_vertex:Cd,skinning_pars_vertex:Pd,skinning_vertex:Dd,skinnormal_vertex:Ld,specularmap_fragment:Id,specularmap_pars_fragment:Ud,tonemapping_fragment:Nd,tonemapping_pars_fragment:Fd,transmission_fragment:Od,transmission_pars_fragment:zd,uv_pars_fragment:Bd,uv_pars_vertex:kd,uv_vertex:Vd,worldpos_vertex:Gd,background_vert:Hd,background_frag:Wd,backgroundCube_vert:Xd,backgroundCube_frag:qd,cube_vert:Yd,cube_frag:$d,depth_vert:jd,depth_frag:Kd,distanceRGBA_vert:Zd,distanceRGBA_frag:Qd,equirect_vert:Jd,equirect_frag:tf,linedashed_vert:ef,linedashed_frag:nf,meshbasic_vert:sf,meshbasic_frag:rf,meshlambert_vert:af,meshlambert_frag:of,meshmatcap_vert:lf,meshmatcap_frag:cf,meshnormal_vert:hf,meshnormal_frag:uf,meshphong_vert:df,meshphong_frag:ff,meshphysical_vert:pf,meshphysical_frag:mf,meshtoon_vert:gf,meshtoon_frag:vf,points_vert:_f,points_frag:xf,shadow_vert:Mf,shadow_frag:yf,sprite_vert:Sf,sprite_frag:wf},ut={common:{diffuse:{value:new Tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new ot(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new Tt(16777215)},opacity:{value:1},center:{value:new ot(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},dn={basic:{uniforms:We([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.fog]),vertexShader:Ht.meshbasic_vert,fragmentShader:Ht.meshbasic_frag},lambert:{uniforms:We([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Tt(0)}}]),vertexShader:Ht.meshlambert_vert,fragmentShader:Ht.meshlambert_frag},phong:{uniforms:We([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Tt(0)},specular:{value:new Tt(1118481)},shininess:{value:30}}]),vertexShader:Ht.meshphong_vert,fragmentShader:Ht.meshphong_frag},standard:{uniforms:We([ut.common,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.roughnessmap,ut.metalnessmap,ut.fog,ut.lights,{emissive:{value:new Tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag},toon:{uniforms:We([ut.common,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.gradientmap,ut.fog,ut.lights,{emissive:{value:new Tt(0)}}]),vertexShader:Ht.meshtoon_vert,fragmentShader:Ht.meshtoon_frag},matcap:{uniforms:We([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,{matcap:{value:null}}]),vertexShader:Ht.meshmatcap_vert,fragmentShader:Ht.meshmatcap_frag},points:{uniforms:We([ut.points,ut.fog]),vertexShader:Ht.points_vert,fragmentShader:Ht.points_frag},dashed:{uniforms:We([ut.common,ut.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ht.linedashed_vert,fragmentShader:Ht.linedashed_frag},depth:{uniforms:We([ut.common,ut.displacementmap]),vertexShader:Ht.depth_vert,fragmentShader:Ht.depth_frag},normal:{uniforms:We([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,{opacity:{value:1}}]),vertexShader:Ht.meshnormal_vert,fragmentShader:Ht.meshnormal_frag},sprite:{uniforms:We([ut.sprite,ut.fog]),vertexShader:Ht.sprite_vert,fragmentShader:Ht.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ht.background_vert,fragmentShader:Ht.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Ht.backgroundCube_vert,fragmentShader:Ht.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ht.cube_vert,fragmentShader:Ht.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ht.equirect_vert,fragmentShader:Ht.equirect_frag},distanceRGBA:{uniforms:We([ut.common,ut.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ht.distanceRGBA_vert,fragmentShader:Ht.distanceRGBA_frag},shadow:{uniforms:We([ut.lights,ut.fog,{color:{value:new Tt(0)},opacity:{value:1}}]),vertexShader:Ht.shadow_vert,fragmentShader:Ht.shadow_frag}};dn.physical={uniforms:We([dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new ot(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new Tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new ot},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new Tt(0)},specularColor:{value:new Tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new ot},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag};const Fs={r:0,b:0,g:0},$n=new $e,bf=new se;function Ef(s,t,e,n,i,r,a){const o=new Tt(0);let l=r===!0?0:1,c,h,u=null,m=0,p=null;function g(_){let M=_.isScene===!0?_.background:null;return M&&M.isTexture&&(M=(_.backgroundBlurriness>0?e:t).get(M)),M}function v(_){let M=!1;const R=g(_);R===null?d(o,l):R&&R.isColor&&(d(R,1),M=!0);const E=s.xr.getEnvironmentBlendMode();E==="additive"?n.buffers.color.setClear(0,0,0,1,a):E==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function f(_,M){const R=g(M);R&&(R.isCubeTexture||R.mapping===tr)?(h===void 0&&(h=new Y(new Kt(1,1,1),new Me({name:"BackgroundCubeMaterial",uniforms:Oi(dn.backgroundCube.uniforms),vertexShader:dn.backgroundCube.vertexShader,fragmentShader:dn.backgroundCube.fragmentShader,side:Le,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(E,T,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),$n.copy(M.backgroundRotation),$n.x*=-1,$n.y*=-1,$n.z*=-1,R.isCubeTexture&&R.isRenderTargetTexture===!1&&($n.y*=-1,$n.z*=-1),h.material.uniforms.envMap.value=R,h.material.uniforms.flipEnvMap.value=R.isCubeTexture&&R.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(bf.makeRotationFromEuler($n)),h.material.toneMapped=ee.getTransfer(R.colorSpace)!==de,(u!==R||m!==R.version||p!==s.toneMapping)&&(h.material.needsUpdate=!0,u=R,m=R.version,p=s.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):R&&R.isTexture&&(c===void 0&&(c=new Y(new Oe(2,2),new Me({name:"BackgroundMaterial",uniforms:Oi(dn.background.uniforms),vertexShader:dn.background.vertexShader,fragmentShader:dn.background.fragmentShader,side:kn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=R,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=ee.getTransfer(R.colorSpace)!==de,R.matrixAutoUpdate===!0&&R.updateMatrix(),c.material.uniforms.uvTransform.value.copy(R.matrix),(u!==R||m!==R.version||p!==s.toneMapping)&&(c.material.needsUpdate=!0,u=R,m=R.version,p=s.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function d(_,M){_.getRGB(Fs,Dl(s)),n.buffers.color.setClear(Fs.r,Fs.g,Fs.b,M,a)}function x(){h!==void 0&&(h.geometry.dispose(),h.material.dispose()),c!==void 0&&(c.geometry.dispose(),c.material.dispose())}return{getClearColor:function(){return o},setClearColor:function(_,M=1){o.set(_),l=M,d(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,d(o,l)},render:v,addToRenderList:f,dispose:x}}function Tf(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=m(null);let r=i,a=!1;function o(y,P,U,I,z){let H=!1;const W=u(I,U,P);r!==W&&(r=W,c(r.object)),H=p(y,I,U,z),H&&g(y,I,U,z),z!==null&&t.update(z,s.ELEMENT_ARRAY_BUFFER),(H||a)&&(a=!1,M(y,P,U,I),z!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return s.createVertexArray()}function c(y){return s.bindVertexArray(y)}function h(y){return s.deleteVertexArray(y)}function u(y,P,U){const I=U.wireframe===!0;let z=n[y.id];z===void 0&&(z={},n[y.id]=z);let H=z[P.id];H===void 0&&(H={},z[P.id]=H);let W=H[I];return W===void 0&&(W=m(l()),H[I]=W),W}function m(y){const P=[],U=[],I=[];for(let z=0;z<e;z++)P[z]=0,U[z]=0,I[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:U,attributeDivisors:I,object:y,attributes:{},index:null}}function p(y,P,U,I){const z=r.attributes,H=P.attributes;let W=0;const J=U.getAttributes();for(const B in J)if(J[B].location>=0){const Z=z[B];let st=H[B];if(st===void 0&&(B==="instanceMatrix"&&y.instanceMatrix&&(st=y.instanceMatrix),B==="instanceColor"&&y.instanceColor&&(st=y.instanceColor)),Z===void 0||Z.attribute!==st||st&&Z.data!==st.data)return!0;W++}return r.attributesNum!==W||r.index!==I}function g(y,P,U,I){const z={},H=P.attributes;let W=0;const J=U.getAttributes();for(const B in J)if(J[B].location>=0){let Z=H[B];Z===void 0&&(B==="instanceMatrix"&&y.instanceMatrix&&(Z=y.instanceMatrix),B==="instanceColor"&&y.instanceColor&&(Z=y.instanceColor));const st={};st.attribute=Z,Z&&Z.data&&(st.data=Z.data),z[B]=st,W++}r.attributes=z,r.attributesNum=W,r.index=I}function v(){const y=r.newAttributes;for(let P=0,U=y.length;P<U;P++)y[P]=0}function f(y){d(y,0)}function d(y,P){const U=r.newAttributes,I=r.enabledAttributes,z=r.attributeDivisors;U[y]=1,I[y]===0&&(s.enableVertexAttribArray(y),I[y]=1),z[y]!==P&&(s.vertexAttribDivisor(y,P),z[y]=P)}function x(){const y=r.newAttributes,P=r.enabledAttributes;for(let U=0,I=P.length;U<I;U++)P[U]!==y[U]&&(s.disableVertexAttribArray(U),P[U]=0)}function _(y,P,U,I,z,H,W){W===!0?s.vertexAttribIPointer(y,P,U,z,H):s.vertexAttribPointer(y,P,U,I,z,H)}function M(y,P,U,I){v();const z=I.attributes,H=U.getAttributes(),W=P.defaultAttributeValues;for(const J in H){const B=H[J];if(B.location>=0){let tt=z[J];if(tt===void 0&&(J==="instanceMatrix"&&y.instanceMatrix&&(tt=y.instanceMatrix),J==="instanceColor"&&y.instanceColor&&(tt=y.instanceColor)),tt!==void 0){const Z=tt.normalized,st=tt.itemSize,At=t.get(tt);if(At===void 0)continue;const Ot=At.buffer,q=At.type,Q=At.bytesPerElement,rt=q===s.INT||q===s.UNSIGNED_INT||tt.gpuType===Da;if(tt.isInterleavedBufferAttribute){const nt=tt.data,ct=nt.stride,_t=tt.offset;if(nt.isInstancedInterleavedBuffer){for(let Rt=0;Rt<B.locationSize;Rt++)d(B.location+Rt,nt.meshPerAttribute);y.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let Rt=0;Rt<B.locationSize;Rt++)f(B.location+Rt);s.bindBuffer(s.ARRAY_BUFFER,Ot);for(let Rt=0;Rt<B.locationSize;Rt++)_(B.location+Rt,st/B.locationSize,q,Z,ct*Q,(_t+st/B.locationSize*Rt)*Q,rt)}else{if(tt.isInstancedBufferAttribute){for(let nt=0;nt<B.locationSize;nt++)d(B.location+nt,tt.meshPerAttribute);y.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let nt=0;nt<B.locationSize;nt++)f(B.location+nt);s.bindBuffer(s.ARRAY_BUFFER,Ot);for(let nt=0;nt<B.locationSize;nt++)_(B.location+nt,st/B.locationSize,q,Z,st*Q,st/B.locationSize*nt*Q,rt)}}else if(W!==void 0){const Z=W[J];if(Z!==void 0)switch(Z.length){case 2:s.vertexAttrib2fv(B.location,Z);break;case 3:s.vertexAttrib3fv(B.location,Z);break;case 4:s.vertexAttrib4fv(B.location,Z);break;default:s.vertexAttrib1fv(B.location,Z)}}}}x()}function R(){A();for(const y in n){const P=n[y];for(const U in P){const I=P[U];for(const z in I)h(I[z].object),delete I[z];delete P[U]}delete n[y]}}function E(y){if(n[y.id]===void 0)return;const P=n[y.id];for(const U in P){const I=P[U];for(const z in I)h(I[z].object),delete I[z];delete P[U]}delete n[y.id]}function T(y){for(const P in n){const U=n[P];if(U[y.id]===void 0)continue;const I=U[y.id];for(const z in I)h(I[z].object),delete I[z];delete U[y.id]}}function A(){S(),a=!0,r!==i&&(r=i,c(r.object))}function S(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:A,resetDefaultState:S,dispose:R,releaseStatesOfGeometry:E,releaseStatesOfProgram:T,initAttributes:v,enableAttribute:f,disableUnusedAttributes:x}}function Af(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let p=0;for(let g=0;g<u;g++)p+=h[g];e.update(p,n,1)}function l(c,h,u,m){if(u===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)a(c[g],h[g],m[g]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,h,0,m,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*m[v];e.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Rf(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(T){return!(T!==ve&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){const A=T===un&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Cn&&n.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==fn&&!A)}function l(T){if(T==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,m=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),f=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),d=s.getParameter(s.MAX_VERTEX_ATTRIBS),x=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),_=s.getParameter(s.MAX_VARYING_VECTORS),M=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),R=g>0,E=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:m,maxTextures:p,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:f,maxAttributes:d,maxVertexUniforms:x,maxVaryings:_,maxFragmentUniforms:M,vertexTextures:R,maxSamples:E}}function Cf(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new Fn,o=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,m){const p=u.length!==0||m||n!==0||i;return i=m,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,m){e=h(u,m,0)},this.setState=function(u,m,p){const g=u.clippingPlanes,v=u.clipIntersection,f=u.clipShadows,d=s.get(u);if(!i||g===null||g.length===0||r&&!f)r?h(null):c();else{const x=r?0:n,_=x*4;let M=d.clippingState||null;l.value=M,M=h(g,m,_,p);for(let R=0;R!==_;++R)M[R]=e[R];d.clippingState=M,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,m,p,g){const v=u!==null?u.length:0;let f=null;if(v!==0){if(f=l.value,g!==!0||f===null){const d=p+v*4,x=m.matrixWorldInverse;o.getNormalMatrix(x),(f===null||f.length<d)&&(f=new Float32Array(d));for(let _=0,M=p;_!==v;++_,M+=4)a.copy(u[_]).applyMatrix4(x,o),a.normal.toArray(f,M),f[M+3]=a.constant}l.value=f,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,f}}function Pf(s){let t=new WeakMap;function e(a,o){return o===jr?a.mapping=Di:o===Kr&&(a.mapping=Li),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===jr||o===Kr)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Ah(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}const Ti=4,Fo=[.125,.215,.35,.446,.526,.582],Qn=20,Lr=new Ha,Oo=new Tt;let Ir=null,Ur=0,Nr=0,Fr=!1;const Kn=(1+Math.sqrt(5))/2,bi=1/Kn,zo=[new C(-Kn,bi,0),new C(Kn,bi,0),new C(-bi,0,Kn),new C(bi,0,Kn),new C(0,Kn,-bi),new C(0,Kn,bi),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)];class Aa{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){Ir=this._renderer.getRenderTarget(),Ur=this._renderer.getActiveCubeFace(),Nr=this._renderer.getActiveMipmapLevel(),Fr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ko(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Ir,Ur,Nr),this._renderer.xr.enabled=Fr,t.scissorTest=!1,Os(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Di||t.mapping===Li?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Ir=this._renderer.getRenderTarget(),Ur=this._renderer.getActiveCubeFace(),Nr=this._renderer.getActiveMipmapLevel(),Fr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:ke,minFilter:ke,generateMipmaps:!1,type:un,format:ve,colorSpace:ni,depthBuffer:!1},i=Bo(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Bo(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Df(r)),this._blurMaterial=Lf(r,t,e)}return i}_compileMaterial(t){const e=new Y(this._lodPlanes[0],t);this._renderer.compile(e,Lr)}_sceneToCubeUV(t,e,n,i){const o=new Xe(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,m=h.toneMapping;h.getClearColor(Oo),h.toneMapping=Tn,h.autoClear=!1;const p=new Ie({name:"PMREM.Background",side:Le,depthWrite:!1,depthTest:!1}),g=new Y(new Kt,p);let v=!1;const f=t.background;f?f.isColor&&(p.color.copy(f),t.background=null,v=!0):(p.color.copy(Oo),v=!0);for(let d=0;d<6;d++){const x=d%3;x===0?(o.up.set(0,l[d],0),o.lookAt(c[d],0,0)):x===1?(o.up.set(0,0,l[d]),o.lookAt(0,c[d],0)):(o.up.set(0,l[d],0),o.lookAt(0,0,c[d]));const _=this._cubeSize;Os(i,x*_,d>2?_:0,_,_),h.setRenderTarget(i),v&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=m,h.autoClear=u,t.background=f}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===Di||t.mapping===Li;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vo()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ko());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new Y(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;Os(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Lr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=zo[(i-r-1)%zo.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new Y(this._lodPlanes[i],c),m=c.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Qn-1),v=r/g,f=isFinite(r)?1+Math.floor(h*v):Qn;f>Qn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${f} samples when the maximum is set to ${Qn}`);const d=[];let x=0;for(let T=0;T<Qn;++T){const A=T/v,S=Math.exp(-A*A/2);d.push(S),T===0?x+=S:T<f&&(x+=2*S)}for(let T=0;T<d.length;T++)d[T]=d[T]/x;m.envMap.value=t.texture,m.samples.value=f,m.weights.value=d,m.latitudinal.value=a==="latitudinal",o&&(m.poleAxis.value=o);const{_lodMax:_}=this;m.dTheta.value=g,m.mipInt.value=_-n;const M=this._sizeLods[i],R=3*M*(i>_-Ti?i-_+Ti:0),E=4*(this._cubeSize-M);Os(e,R,E,3*M,2*M),l.setRenderTarget(e),l.render(u,Lr)}}function Df(s){const t=[],e=[],n=[];let i=s;const r=s-Ti+1+Fo.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);e.push(o);let l=1/o;a>s-Ti?l=Fo[a-s+Ti-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,m=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,g=6,v=3,f=2,d=1,x=new Float32Array(v*g*p),_=new Float32Array(f*g*p),M=new Float32Array(d*g*p);for(let E=0;E<p;E++){const T=E%3*2/3-1,A=E>2?0:-1,S=[T,A,0,T+2/3,A,0,T+2/3,A+1,0,T,A,0,T+2/3,A+1,0,T,A+1,0];x.set(S,v*g*E),_.set(m,f*g*E);const y=[E,E,E,E,E,E];M.set(y,d*g*E)}const R=new we;R.setAttribute("position",new pe(x,v)),R.setAttribute("uv",new pe(_,f)),R.setAttribute("faceIndex",new pe(M,d)),t.push(R),i>Ti&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Bo(s,t,e){const n=new Ye(s,t,e);return n.texture.mapping=tr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Os(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Lf(s,t,e){const n=new Float32Array(Qn),i=new C(0,1,0);return new Me({name:"SphericalGaussianBlur",defines:{n:Qn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Wa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:bn,depthTest:!1,depthWrite:!1})}function ko(){return new Me({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Wa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:bn,depthTest:!1,depthWrite:!1})}function Vo(){return new Me({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Wa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:bn,depthTest:!1,depthWrite:!1})}function Wa(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function If(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===jr||l===Kr,h=l===Di||l===Li;if(c||h){let u=t.get(o);const m=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==m)return e===null&&(e=new Aa(s)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const p=o.image;return c&&p&&p.height>0||h&&p&&i(p)?(e===null&&(e=new Aa(s)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Uf(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Ei("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Nf(s,t,e,n){const i={},r=new WeakMap;function a(u){const m=u.target;m.index!==null&&t.remove(m.index);for(const g in m.attributes)t.remove(m.attributes[g]);m.removeEventListener("dispose",a),delete i[m.id];const p=r.get(m);p&&(t.remove(p),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function o(u,m){return i[m.id]===!0||(m.addEventListener("dispose",a),i[m.id]=!0,e.memory.geometries++),m}function l(u){const m=u.attributes;for(const p in m)t.update(m[p],s.ARRAY_BUFFER)}function c(u){const m=[],p=u.index,g=u.attributes.position;let v=0;if(p!==null){const x=p.array;v=p.version;for(let _=0,M=x.length;_<M;_+=3){const R=x[_+0],E=x[_+1],T=x[_+2];m.push(R,E,E,T,T,R)}}else if(g!==void 0){const x=g.array;v=g.version;for(let _=0,M=x.length/3-1;_<M;_+=3){const R=_+0,E=_+1,T=_+2;m.push(R,E,E,T,T,R)}}else return;const f=new(wl(m)?Pl:Cl)(m,1);f.version=v;const d=r.get(u);d&&t.remove(d),r.set(u,f)}function h(u){const m=r.get(u);if(m){const p=u.index;p!==null&&m.version<p.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Ff(s,t,e){let n;function i(m){n=m}let r,a;function o(m){r=m.type,a=m.bytesPerElement}function l(m,p){s.drawElements(n,p,r,m*a),e.update(p,n,1)}function c(m,p,g){g!==0&&(s.drawElementsInstanced(n,p,r,m*a,g),e.update(p,n,g))}function h(m,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,m,0,g);let f=0;for(let d=0;d<g;d++)f+=p[d];e.update(f,n,1)}function u(m,p,g,v){if(g===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let d=0;d<m.length;d++)c(m[d]/a,p[d],v[d]);else{f.multiDrawElementsInstancedWEBGL(n,p,0,r,m,0,v,0,g);let d=0;for(let x=0;x<g;x++)d+=p[x]*v[x];e.update(d,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Of(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function zf(s,t,e){const n=new WeakMap,i=new ie;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let m=n.get(o);if(m===void 0||m.count!==u){let y=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",y)};var p=y;m!==void 0&&m.texture.dispose();const g=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,f=o.morphAttributes.color!==void 0,d=o.morphAttributes.position||[],x=o.morphAttributes.normal||[],_=o.morphAttributes.color||[];let M=0;g===!0&&(M=1),v===!0&&(M=2),f===!0&&(M=3);let R=o.attributes.position.count*M,E=1;R>t.maxTextureSize&&(E=Math.ceil(R/t.maxTextureSize),R=t.maxTextureSize);const T=new Float32Array(R*E*4*u),A=new El(T,R,E,u);A.type=fn,A.needsUpdate=!0;const S=M*4;for(let P=0;P<u;P++){const U=d[P],I=x[P],z=_[P],H=R*E*4*P;for(let W=0;W<U.count;W++){const J=W*S;g===!0&&(i.fromBufferAttribute(U,W),T[H+J+0]=i.x,T[H+J+1]=i.y,T[H+J+2]=i.z,T[H+J+3]=0),v===!0&&(i.fromBufferAttribute(I,W),T[H+J+4]=i.x,T[H+J+5]=i.y,T[H+J+6]=i.z,T[H+J+7]=0),f===!0&&(i.fromBufferAttribute(z,W),T[H+J+8]=i.x,T[H+J+9]=i.y,T[H+J+10]=i.z,T[H+J+11]=z.itemSize===4?i.w:1)}}m={count:u,texture:A,size:new ot(R,E)},n.set(o,m),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let g=0;for(let f=0;f<c.length;f++)g+=c[f];const v=o.morphTargetsRelative?1:1-g;l.getUniforms().setValue(s,"morphTargetBaseInfluence",v),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",m.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",m.size)}return{update:r}}function Bf(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const m=l.skeleton;i.get(m)!==c&&(m.update(),i.set(m,c))}return u}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}const kl=new Ve,Go=new Ol(1,1),Vl=new El,Gl=new dh,Hl=new Il,Ho=[],Wo=[],Xo=new Float32Array(16),qo=new Float32Array(9),Yo=new Float32Array(4);function Gi(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=Ho[i];if(r===void 0&&(r=new Float32Array(i),Ho[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Te(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ae(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function rr(s,t){let e=Wo[t];e===void 0&&(e=new Int32Array(t),Wo[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function kf(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Vf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;s.uniform2fv(this.addr,t),Ae(e,t)}}function Gf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Te(e,t))return;s.uniform3fv(this.addr,t),Ae(e,t)}}function Hf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;s.uniform4fv(this.addr,t),Ae(e,t)}}function Wf(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;Yo.set(n),s.uniformMatrix2fv(this.addr,!1,Yo),Ae(e,n)}}function Xf(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;qo.set(n),s.uniformMatrix3fv(this.addr,!1,qo),Ae(e,n)}}function qf(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;Xo.set(n),s.uniformMatrix4fv(this.addr,!1,Xo),Ae(e,n)}}function Yf(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function $f(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;s.uniform2iv(this.addr,t),Ae(e,t)}}function jf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;s.uniform3iv(this.addr,t),Ae(e,t)}}function Kf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;s.uniform4iv(this.addr,t),Ae(e,t)}}function Zf(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Qf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;s.uniform2uiv(this.addr,t),Ae(e,t)}}function Jf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;s.uniform3uiv(this.addr,t),Ae(e,t)}}function tp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;s.uniform4uiv(this.addr,t),Ae(e,t)}}function ep(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(Go.compareFunction=Sl,r=Go):r=kl,e.setTexture2D(t||r,i)}function np(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Gl,i)}function ip(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Hl,i)}function sp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Vl,i)}function rp(s){switch(s){case 5126:return kf;case 35664:return Vf;case 35665:return Gf;case 35666:return Hf;case 35674:return Wf;case 35675:return Xf;case 35676:return qf;case 5124:case 35670:return Yf;case 35667:case 35671:return $f;case 35668:case 35672:return jf;case 35669:case 35673:return Kf;case 5125:return Zf;case 36294:return Qf;case 36295:return Jf;case 36296:return tp;case 35678:case 36198:case 36298:case 36306:case 35682:return ep;case 35679:case 36299:case 36307:return np;case 35680:case 36300:case 36308:case 36293:return ip;case 36289:case 36303:case 36311:case 36292:return sp}}function ap(s,t){s.uniform1fv(this.addr,t)}function op(s,t){const e=Gi(t,this.size,2);s.uniform2fv(this.addr,e)}function lp(s,t){const e=Gi(t,this.size,3);s.uniform3fv(this.addr,e)}function cp(s,t){const e=Gi(t,this.size,4);s.uniform4fv(this.addr,e)}function hp(s,t){const e=Gi(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function up(s,t){const e=Gi(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function dp(s,t){const e=Gi(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function fp(s,t){s.uniform1iv(this.addr,t)}function pp(s,t){s.uniform2iv(this.addr,t)}function mp(s,t){s.uniform3iv(this.addr,t)}function gp(s,t){s.uniform4iv(this.addr,t)}function vp(s,t){s.uniform1uiv(this.addr,t)}function _p(s,t){s.uniform2uiv(this.addr,t)}function xp(s,t){s.uniform3uiv(this.addr,t)}function Mp(s,t){s.uniform4uiv(this.addr,t)}function yp(s,t,e){const n=this.cache,i=t.length,r=rr(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ae(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||kl,r[a])}function Sp(s,t,e){const n=this.cache,i=t.length,r=rr(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ae(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Gl,r[a])}function wp(s,t,e){const n=this.cache,i=t.length,r=rr(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ae(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||Hl,r[a])}function bp(s,t,e){const n=this.cache,i=t.length,r=rr(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ae(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||Vl,r[a])}function Ep(s){switch(s){case 5126:return ap;case 35664:return op;case 35665:return lp;case 35666:return cp;case 35674:return hp;case 35675:return up;case 35676:return dp;case 5124:case 35670:return fp;case 35667:case 35671:return pp;case 35668:case 35672:return mp;case 35669:case 35673:return gp;case 5125:return vp;case 36294:return _p;case 36295:return xp;case 36296:return Mp;case 35678:case 36198:case 36298:case 36306:case 35682:return yp;case 35679:case 36299:case 36307:return Sp;case 35680:case 36300:case 36308:case 36293:return wp;case 36289:case 36303:case 36311:case 36292:return bp}}class Tp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=rp(e.type)}}class Ap{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ep(e.type)}}class Rp{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const Or=/(\w+)(\])?(\[|\.)?/g;function $o(s,t){s.seq.push(t),s.map[t.id]=t}function Cp(s,t,e){const n=s.name,i=n.length;for(Or.lastIndex=0;;){const r=Or.exec(n),a=Or.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){$o(e,c===void 0?new Tp(o,s,t):new Ap(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Rp(o),$o(e,u)),e=u}}}class qs{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);Cp(r,a,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function jo(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const Pp=37297;let Dp=0;function Lp(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const Ko=new Gt;function Ip(s){ee._getMatrix(Ko,ee.workingColorSpace,s);const t=`mat3( ${Ko.elements.map(e=>e.toFixed(4))} )`;switch(ee.getTransfer(s)){case $s:return[t,"LinearTransferOETF"];case de:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Zo(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+Lp(s.getShaderSource(t),a)}else return i}function Up(s,t){const e=Ip(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Np(s,t){let e;switch(t){case wc:e="Linear";break;case bc:e="Reinhard";break;case Ec:e="Cineon";break;case Tc:e="ACESFilmic";break;case Rc:e="AgX";break;case Cc:e="Neutral";break;case Ac:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const zs=new C;function Fp(){ee.getLuminanceCoefficients(zs);const s=zs.x.toFixed(4),t=zs.y.toFixed(4),e=zs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Op(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(es).join(`
`)}function zp(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Bp(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function es(s){return s!==""}function Qo(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Jo(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const kp=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ra(s){return s.replace(kp,Gp)}const Vp=new Map;function Gp(s,t){let e=Ht[t];if(e===void 0){const n=Vp.get(t);if(n!==void 0)e=Ht[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Ra(e)}const Hp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function tl(s){return s.replace(Hp,Wp)}function Wp(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function el(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Xp(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===ll?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===cl?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Sn&&(t="SHADOWMAP_TYPE_VSM"),t}function qp(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Di:case Li:t="ENVMAP_TYPE_CUBE";break;case tr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Yp(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Li:t="ENVMAP_MODE_REFRACTION";break}return t}function $p(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case hl:t="ENVMAP_BLENDING_MULTIPLY";break;case yc:t="ENVMAP_BLENDING_MIX";break;case Sc:t="ENVMAP_BLENDING_ADD";break}return t}function jp(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Kp(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Xp(e),c=qp(e),h=Yp(e),u=$p(e),m=jp(e),p=Op(e),g=zp(r),v=i.createProgram();let f,d,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(es).join(`
`),f.length>0&&(f+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(es).join(`
`),d.length>0&&(d+=`
`)):(f=[el(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(es).join(`
`),d=[el(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",m?"#define CUBEUV_TEXEL_WIDTH "+m.texelWidth:"",m?"#define CUBEUV_TEXEL_HEIGHT "+m.texelHeight:"",m?"#define CUBEUV_MAX_MIP "+m.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Tn?"#define TONE_MAPPING":"",e.toneMapping!==Tn?Ht.tonemapping_pars_fragment:"",e.toneMapping!==Tn?Np("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ht.colorspace_pars_fragment,Up("linearToOutputTexel",e.outputColorSpace),Fp(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(es).join(`
`)),a=Ra(a),a=Qo(a,e),a=Jo(a,e),o=Ra(o),o=Qo(o,e),o=Jo(o,e),a=tl(a),o=tl(o),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,f=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,d=["#define varying in",e.glslVersion===no?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===no?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const _=x+f+a,M=x+d+o,R=jo(i,i.VERTEX_SHADER,_),E=jo(i,i.FRAGMENT_SHADER,M);i.attachShader(v,R),i.attachShader(v,E),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function T(P){if(s.debug.checkShaderErrors){const U=i.getProgramInfoLog(v).trim(),I=i.getShaderInfoLog(R).trim(),z=i.getShaderInfoLog(E).trim();let H=!0,W=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(H=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,R,E);else{const J=Zo(i,R,"vertex"),B=Zo(i,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+U+`
`+J+`
`+B)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(I===""||z==="")&&(W=!1);W&&(P.diagnostics={runnable:H,programLog:U,vertexShader:{log:I,prefix:f},fragmentShader:{log:z,prefix:d}})}i.deleteShader(R),i.deleteShader(E),A=new qs(i,v),S=Bp(i,v)}let A;this.getUniforms=function(){return A===void 0&&T(this),A};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=i.getProgramParameter(v,Pp)),y},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Dp++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=R,this.fragmentShader=E,this}let Zp=0;class Qp{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Jp(t),e.set(t,n)),n}}class Jp{constructor(t){this.id=Zp++,this.code=t,this.usedTimes=0}}function tm(s,t,e,n,i,r,a){const o=new Al,l=new Qp,c=new Set,h=[],u=i.logarithmicDepthBuffer,m=i.vertexTextures;let p=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(S){return c.add(S),S===0?"uv":`uv${S}`}function f(S,y,P,U,I){const z=U.fog,H=I.geometry,W=S.isMeshStandardMaterial?U.environment:null,J=(S.isMeshStandardMaterial?e:t).get(S.envMap||W),B=J&&J.mapping===tr?J.image.height:null,tt=g[S.type];S.precision!==null&&(p=i.getMaxPrecision(S.precision),p!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",p,"instead."));const Z=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,st=Z!==void 0?Z.length:0;let At=0;H.morphAttributes.position!==void 0&&(At=1),H.morphAttributes.normal!==void 0&&(At=2),H.morphAttributes.color!==void 0&&(At=3);let Ot,q,Q,rt;if(tt){const he=dn[tt];Ot=he.vertexShader,q=he.fragmentShader}else Ot=S.vertexShader,q=S.fragmentShader,l.update(S),Q=l.getVertexShaderID(S),rt=l.getFragmentShaderID(S);const nt=s.getRenderTarget(),ct=s.state.buffers.depth.getReversed(),_t=I.isInstancedMesh===!0,Rt=I.isBatchedMesh===!0,Xt=!!S.map,xt=!!S.matcap,Pt=!!J,L=!!S.aoMap,Qt=!!S.lightMap,Ct=!!S.bumpMap,Lt=!!S.normalMap,Mt=!!S.displacementMap,Jt=!!S.emissiveMap,dt=!!S.metalnessMap,D=!!S.roughnessMap,w=S.anisotropy>0,k=S.clearcoat>0,K=S.dispersion>0,it=S.iridescence>0,j=S.sheen>0,Et=S.transmission>0,ht=w&&!!S.anisotropyMap,gt=k&&!!S.clearcoatMap,jt=k&&!!S.clearcoatNormalMap,lt=k&&!!S.clearcoatRoughnessMap,yt=it&&!!S.iridescenceMap,It=it&&!!S.iridescenceThicknessMap,Ut=j&&!!S.sheenColorMap,wt=j&&!!S.sheenRoughnessMap,qt=!!S.specularMap,kt=!!S.specularColorMap,ce=!!S.specularIntensityMap,N=Et&&!!S.transmissionMap,ft=Et&&!!S.thicknessMap,X=!!S.gradientMap,et=!!S.alphaMap,vt=S.alphaTest>0,mt=!!S.alphaHash,Vt=!!S.extensions;let _e=Tn;S.toneMapped&&(nt===null||nt.isXRRenderTarget===!0)&&(_e=s.toneMapping);const Ue={shaderID:tt,shaderType:S.type,shaderName:S.name,vertexShader:Ot,fragmentShader:q,defines:S.defines,customVertexShaderID:Q,customFragmentShaderID:rt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:p,batching:Rt,batchingColor:Rt&&I._colorsTexture!==null,instancing:_t,instancingColor:_t&&I.instanceColor!==null,instancingMorph:_t&&I.morphTexture!==null,supportsVertexTextures:m,outputColorSpace:nt===null?s.outputColorSpace:nt.isXRRenderTarget===!0?nt.texture.colorSpace:ni,alphaToCoverage:!!S.alphaToCoverage,map:Xt,matcap:xt,envMap:Pt,envMapMode:Pt&&J.mapping,envMapCubeUVHeight:B,aoMap:L,lightMap:Qt,bumpMap:Ct,normalMap:Lt,displacementMap:m&&Mt,emissiveMap:Jt,normalMapObjectSpace:Lt&&S.normalMapType===Ic,normalMapTangentSpace:Lt&&S.normalMapType===yl,metalnessMap:dt,roughnessMap:D,anisotropy:w,anisotropyMap:ht,clearcoat:k,clearcoatMap:gt,clearcoatNormalMap:jt,clearcoatRoughnessMap:lt,dispersion:K,iridescence:it,iridescenceMap:yt,iridescenceThicknessMap:It,sheen:j,sheenColorMap:Ut,sheenRoughnessMap:wt,specularMap:qt,specularColorMap:kt,specularIntensityMap:ce,transmission:Et,transmissionMap:N,thicknessMap:ft,gradientMap:X,opaque:S.transparent===!1&&S.blending===Ai&&S.alphaToCoverage===!1,alphaMap:et,alphaTest:vt,alphaHash:mt,combine:S.combine,mapUv:Xt&&v(S.map.channel),aoMapUv:L&&v(S.aoMap.channel),lightMapUv:Qt&&v(S.lightMap.channel),bumpMapUv:Ct&&v(S.bumpMap.channel),normalMapUv:Lt&&v(S.normalMap.channel),displacementMapUv:Mt&&v(S.displacementMap.channel),emissiveMapUv:Jt&&v(S.emissiveMap.channel),metalnessMapUv:dt&&v(S.metalnessMap.channel),roughnessMapUv:D&&v(S.roughnessMap.channel),anisotropyMapUv:ht&&v(S.anisotropyMap.channel),clearcoatMapUv:gt&&v(S.clearcoatMap.channel),clearcoatNormalMapUv:jt&&v(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:lt&&v(S.clearcoatRoughnessMap.channel),iridescenceMapUv:yt&&v(S.iridescenceMap.channel),iridescenceThicknessMapUv:It&&v(S.iridescenceThicknessMap.channel),sheenColorMapUv:Ut&&v(S.sheenColorMap.channel),sheenRoughnessMapUv:wt&&v(S.sheenRoughnessMap.channel),specularMapUv:qt&&v(S.specularMap.channel),specularColorMapUv:kt&&v(S.specularColorMap.channel),specularIntensityMapUv:ce&&v(S.specularIntensityMap.channel),transmissionMapUv:N&&v(S.transmissionMap.channel),thicknessMapUv:ft&&v(S.thicknessMap.channel),alphaMapUv:et&&v(S.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(Lt||w),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!H.attributes.uv&&(Xt||et),fog:!!z,useFog:S.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:ct,skinning:I.isSkinnedMesh===!0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:st,morphTextureStride:At,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:S.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:_e,decodeVideoTexture:Xt&&S.map.isVideoTexture===!0&&ee.getTransfer(S.map.colorSpace)===de,decodeVideoTextureEmissive:Jt&&S.emissiveMap.isVideoTexture===!0&&ee.getTransfer(S.emissiveMap.colorSpace)===de,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Be,flipSided:S.side===Le,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Vt&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Vt&&S.extensions.multiDraw===!0||Rt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Ue.vertexUv1s=c.has(1),Ue.vertexUv2s=c.has(2),Ue.vertexUv3s=c.has(3),c.clear(),Ue}function d(S){const y=[];if(S.shaderID?y.push(S.shaderID):(y.push(S.customVertexShaderID),y.push(S.customFragmentShaderID)),S.defines!==void 0)for(const P in S.defines)y.push(P),y.push(S.defines[P]);return S.isRawShaderMaterial===!1&&(x(y,S),_(y,S),y.push(s.outputColorSpace)),y.push(S.customProgramCacheKey),y.join()}function x(S,y){S.push(y.precision),S.push(y.outputColorSpace),S.push(y.envMapMode),S.push(y.envMapCubeUVHeight),S.push(y.mapUv),S.push(y.alphaMapUv),S.push(y.lightMapUv),S.push(y.aoMapUv),S.push(y.bumpMapUv),S.push(y.normalMapUv),S.push(y.displacementMapUv),S.push(y.emissiveMapUv),S.push(y.metalnessMapUv),S.push(y.roughnessMapUv),S.push(y.anisotropyMapUv),S.push(y.clearcoatMapUv),S.push(y.clearcoatNormalMapUv),S.push(y.clearcoatRoughnessMapUv),S.push(y.iridescenceMapUv),S.push(y.iridescenceThicknessMapUv),S.push(y.sheenColorMapUv),S.push(y.sheenRoughnessMapUv),S.push(y.specularMapUv),S.push(y.specularColorMapUv),S.push(y.specularIntensityMapUv),S.push(y.transmissionMapUv),S.push(y.thicknessMapUv),S.push(y.combine),S.push(y.fogExp2),S.push(y.sizeAttenuation),S.push(y.morphTargetsCount),S.push(y.morphAttributeCount),S.push(y.numDirLights),S.push(y.numPointLights),S.push(y.numSpotLights),S.push(y.numSpotLightMaps),S.push(y.numHemiLights),S.push(y.numRectAreaLights),S.push(y.numDirLightShadows),S.push(y.numPointLightShadows),S.push(y.numSpotLightShadows),S.push(y.numSpotLightShadowsWithMaps),S.push(y.numLightProbes),S.push(y.shadowMapType),S.push(y.toneMapping),S.push(y.numClippingPlanes),S.push(y.numClipIntersection),S.push(y.depthPacking)}function _(S,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),S.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),S.push(o.mask)}function M(S){const y=g[S.type];let P;if(y){const U=dn[y];P=rs.clone(U.uniforms)}else P=S.uniforms;return P}function R(S,y){let P;for(let U=0,I=h.length;U<I;U++){const z=h[U];if(z.cacheKey===y){P=z,++P.usedTimes;break}}return P===void 0&&(P=new Kp(s,y,S,r),h.push(P)),P}function E(S){if(--S.usedTimes===0){const y=h.indexOf(S);h[y]=h[h.length-1],h.pop(),S.destroy()}}function T(S){l.remove(S)}function A(){l.dispose()}return{getParameters:f,getProgramCacheKey:d,getUniforms:M,acquireProgram:R,releaseProgram:E,releaseShaderCache:T,programs:h,dispose:A}}function em(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function nm(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function nl(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function il(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u,m,p,g,v,f){let d=s[t];return d===void 0?(d={id:u.id,object:u,geometry:m,material:p,groupOrder:g,renderOrder:u.renderOrder,z:v,group:f},s[t]=d):(d.id=u.id,d.object=u,d.geometry=m,d.material=p,d.groupOrder=g,d.renderOrder=u.renderOrder,d.z=v,d.group=f),t++,d}function o(u,m,p,g,v,f){const d=a(u,m,p,g,v,f);p.transmission>0?n.push(d):p.transparent===!0?i.push(d):e.push(d)}function l(u,m,p,g,v,f){const d=a(u,m,p,g,v,f);p.transmission>0?n.unshift(d):p.transparent===!0?i.unshift(d):e.unshift(d)}function c(u,m){e.length>1&&e.sort(u||nm),n.length>1&&n.sort(m||nl),i.length>1&&i.sort(m||nl)}function h(){for(let u=t,m=s.length;u<m;u++){const p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function im(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new il,s.set(n,[a])):i>=r.length?(a=new il,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function sm(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new C,color:new Tt};break;case"SpotLight":e={position:new C,direction:new C,color:new Tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new Tt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new Tt,groundColor:new Tt};break;case"RectAreaLight":e={color:new Tt,position:new C,halfWidth:new C,halfHeight:new C};break}return s[t.id]=e,e}}}function rm(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ot,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let am=0;function om(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function lm(s){const t=new sm,e=rm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new C);const i=new C,r=new se,a=new se;function o(c){let h=0,u=0,m=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let p=0,g=0,v=0,f=0,d=0,x=0,_=0,M=0,R=0,E=0,T=0;c.sort(om);for(let S=0,y=c.length;S<y;S++){const P=c[S],U=P.color,I=P.intensity,z=P.distance,H=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=U.r*I,u+=U.g*I,m+=U.b*I;else if(P.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(P.sh.coefficients[W],I);T++}else if(P.isDirectionalLight){const W=t.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const J=P.shadow,B=e.get(P);B.shadowIntensity=J.intensity,B.shadowBias=J.bias,B.shadowNormalBias=J.normalBias,B.shadowRadius=J.radius,B.shadowMapSize=J.mapSize,n.directionalShadow[p]=B,n.directionalShadowMap[p]=H,n.directionalShadowMatrix[p]=P.shadow.matrix,x++}n.directional[p]=W,p++}else if(P.isSpotLight){const W=t.get(P);W.position.setFromMatrixPosition(P.matrixWorld),W.color.copy(U).multiplyScalar(I),W.distance=z,W.coneCos=Math.cos(P.angle),W.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),W.decay=P.decay,n.spot[v]=W;const J=P.shadow;if(P.map&&(n.spotLightMap[R]=P.map,R++,J.updateMatrices(P),P.castShadow&&E++),n.spotLightMatrix[v]=J.matrix,P.castShadow){const B=e.get(P);B.shadowIntensity=J.intensity,B.shadowBias=J.bias,B.shadowNormalBias=J.normalBias,B.shadowRadius=J.radius,B.shadowMapSize=J.mapSize,n.spotShadow[v]=B,n.spotShadowMap[v]=H,M++}v++}else if(P.isRectAreaLight){const W=t.get(P);W.color.copy(U).multiplyScalar(I),W.halfWidth.set(P.width*.5,0,0),W.halfHeight.set(0,P.height*.5,0),n.rectArea[f]=W,f++}else if(P.isPointLight){const W=t.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),W.distance=P.distance,W.decay=P.decay,P.castShadow){const J=P.shadow,B=e.get(P);B.shadowIntensity=J.intensity,B.shadowBias=J.bias,B.shadowNormalBias=J.normalBias,B.shadowRadius=J.radius,B.shadowMapSize=J.mapSize,B.shadowCameraNear=J.camera.near,B.shadowCameraFar=J.camera.far,n.pointShadow[g]=B,n.pointShadowMap[g]=H,n.pointShadowMatrix[g]=P.shadow.matrix,_++}n.point[g]=W,g++}else if(P.isHemisphereLight){const W=t.get(P);W.skyColor.copy(P.color).multiplyScalar(I),W.groundColor.copy(P.groundColor).multiplyScalar(I),n.hemi[d]=W,d++}}f>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ut.LTC_FLOAT_1,n.rectAreaLTC2=ut.LTC_FLOAT_2):(n.rectAreaLTC1=ut.LTC_HALF_1,n.rectAreaLTC2=ut.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=m;const A=n.hash;(A.directionalLength!==p||A.pointLength!==g||A.spotLength!==v||A.rectAreaLength!==f||A.hemiLength!==d||A.numDirectionalShadows!==x||A.numPointShadows!==_||A.numSpotShadows!==M||A.numSpotMaps!==R||A.numLightProbes!==T)&&(n.directional.length=p,n.spot.length=v,n.rectArea.length=f,n.point.length=g,n.hemi.length=d,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=M,n.spotShadowMap.length=M,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=M+R-E,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=T,A.directionalLength=p,A.pointLength=g,A.spotLength=v,A.rectAreaLength=f,A.hemiLength=d,A.numDirectionalShadows=x,A.numPointShadows=_,A.numSpotShadows=M,A.numSpotMaps=R,A.numLightProbes=T,n.version=am++)}function l(c,h){let u=0,m=0,p=0,g=0,v=0;const f=h.matrixWorldInverse;for(let d=0,x=c.length;d<x;d++){const _=c[d];if(_.isDirectionalLight){const M=n.directional[u];M.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),M.direction.sub(i),M.direction.transformDirection(f),u++}else if(_.isSpotLight){const M=n.spot[p];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(f),M.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),M.direction.sub(i),M.direction.transformDirection(f),p++}else if(_.isRectAreaLight){const M=n.rectArea[g];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(f),a.identity(),r.copy(_.matrixWorld),r.premultiply(f),a.extractRotation(r),M.halfWidth.set(_.width*.5,0,0),M.halfHeight.set(0,_.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),g++}else if(_.isPointLight){const M=n.point[m];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(f),m++}else if(_.isHemisphereLight){const M=n.hemi[v];M.direction.setFromMatrixPosition(_.matrixWorld),M.direction.transformDirection(f),v++}}}return{setup:o,setupView:l,state:n}}function sl(s){const t=new lm(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function cm(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new sl(s),t.set(i,[o])):r>=a.length?(o=new sl(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}const hm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,um=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function dm(s,t,e){let n=new Ba;const i=new ot,r=new ot,a=new ie,o=new Ih({depthPacking:Lc}),l=new Uh,c={},h=e.maxTextureSize,u={[kn]:Le,[Le]:kn,[Be]:Be},m=new Me({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ot},radius:{value:4}},vertexShader:hm,fragmentShader:um}),p=m.clone();p.defines.HORIZONTAL_PASS=1;const g=new we;g.setAttribute("position",new pe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Y(g,m),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ll;let d=this.type;this.render=function(E,T,A){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||E.length===0)return;const S=s.getRenderTarget(),y=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),U=s.state;U.setBlending(bn),U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);const I=d!==Sn&&this.type===Sn,z=d===Sn&&this.type!==Sn;for(let H=0,W=E.length;H<W;H++){const J=E[H],B=J.shadow;if(B===void 0){console.warn("THREE.WebGLShadowMap:",J,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;i.copy(B.mapSize);const tt=B.getFrameExtents();if(i.multiply(tt),r.copy(B.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/tt.x),i.x=r.x*tt.x,B.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/tt.y),i.y=r.y*tt.y,B.mapSize.y=r.y)),B.map===null||I===!0||z===!0){const st=this.type!==Sn?{minFilter:Qe,magFilter:Qe}:{};B.map!==null&&B.map.dispose(),B.map=new Ye(i.x,i.y,st),B.map.texture.name=J.name+".shadowMap",B.camera.updateProjectionMatrix()}s.setRenderTarget(B.map),s.clear();const Z=B.getViewportCount();for(let st=0;st<Z;st++){const At=B.getViewport(st);a.set(r.x*At.x,r.y*At.y,r.x*At.z,r.y*At.w),U.viewport(a),B.updateMatrices(J,st),n=B.getFrustum(),M(T,A,B.camera,J,this.type)}B.isPointLightShadow!==!0&&this.type===Sn&&x(B,A),B.needsUpdate=!1}d=this.type,f.needsUpdate=!1,s.setRenderTarget(S,y,P)};function x(E,T){const A=t.update(v);m.defines.VSM_SAMPLES!==E.blurSamples&&(m.defines.VSM_SAMPLES=E.blurSamples,p.defines.VSM_SAMPLES=E.blurSamples,m.needsUpdate=!0,p.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Ye(i.x,i.y)),m.uniforms.shadow_pass.value=E.map.texture,m.uniforms.resolution.value=E.mapSize,m.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(T,null,A,m,v,null),p.uniforms.shadow_pass.value=E.mapPass.texture,p.uniforms.resolution.value=E.mapSize,p.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(T,null,A,p,v,null)}function _(E,T,A,S){let y=null;const P=A.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(P!==void 0)y=P;else if(y=A.isPointLight===!0?l:o,s.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const U=y.uuid,I=T.uuid;let z=c[U];z===void 0&&(z={},c[U]=z);let H=z[I];H===void 0&&(H=y.clone(),z[I]=H,T.addEventListener("dispose",R)),y=H}if(y.visible=T.visible,y.wireframe=T.wireframe,S===Sn?y.side=T.shadowSide!==null?T.shadowSide:T.side:y.side=T.shadowSide!==null?T.shadowSide:u[T.side],y.alphaMap=T.alphaMap,y.alphaTest=T.alphaTest,y.map=T.map,y.clipShadows=T.clipShadows,y.clippingPlanes=T.clippingPlanes,y.clipIntersection=T.clipIntersection,y.displacementMap=T.displacementMap,y.displacementScale=T.displacementScale,y.displacementBias=T.displacementBias,y.wireframeLinewidth=T.wireframeLinewidth,y.linewidth=T.linewidth,A.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const U=s.properties.get(y);U.light=A}return y}function M(E,T,A,S,y){if(E.visible===!1)return;if(E.layers.test(T.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&y===Sn)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,E.matrixWorld);const I=t.update(E),z=E.material;if(Array.isArray(z)){const H=I.groups;for(let W=0,J=H.length;W<J;W++){const B=H[W],tt=z[B.materialIndex];if(tt&&tt.visible){const Z=_(E,tt,S,y);E.onBeforeShadow(s,E,T,A,I,Z,B),s.renderBufferDirect(A,null,I,Z,E,B),E.onAfterShadow(s,E,T,A,I,Z,B)}}}else if(z.visible){const H=_(E,z,S,y);E.onBeforeShadow(s,E,T,A,I,H,null),s.renderBufferDirect(A,null,I,H,E,null),E.onAfterShadow(s,E,T,A,I,H,null)}}const U=E.children;for(let I=0,z=U.length;I<z;I++)M(U[I],T,A,S,y)}function R(E){E.target.removeEventListener("dispose",R);for(const A in c){const S=c[A],y=E.target.uuid;y in S&&(S[y].dispose(),delete S[y])}}}const fm={[Gr]:Hr,[Wr]:Yr,[Xr]:$r,[Pi]:qr,[Hr]:Gr,[Yr]:Wr,[$r]:Xr,[qr]:Pi};function pm(s,t){function e(){let N=!1;const ft=new ie;let X=null;const et=new ie(0,0,0,0);return{setMask:function(vt){X!==vt&&!N&&(s.colorMask(vt,vt,vt,vt),X=vt)},setLocked:function(vt){N=vt},setClear:function(vt,mt,Vt,_e,Ue){Ue===!0&&(vt*=_e,mt*=_e,Vt*=_e),ft.set(vt,mt,Vt,_e),et.equals(ft)===!1&&(s.clearColor(vt,mt,Vt,_e),et.copy(ft))},reset:function(){N=!1,X=null,et.set(-1,0,0,0)}}}function n(){let N=!1,ft=!1,X=null,et=null,vt=null;return{setReversed:function(mt){if(ft!==mt){const Vt=t.get("EXT_clip_control");ft?Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.ZERO_TO_ONE_EXT):Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.NEGATIVE_ONE_TO_ONE_EXT);const _e=vt;vt=null,this.setClear(_e)}ft=mt},getReversed:function(){return ft},setTest:function(mt){mt?nt(s.DEPTH_TEST):ct(s.DEPTH_TEST)},setMask:function(mt){X!==mt&&!N&&(s.depthMask(mt),X=mt)},setFunc:function(mt){if(ft&&(mt=fm[mt]),et!==mt){switch(mt){case Gr:s.depthFunc(s.NEVER);break;case Hr:s.depthFunc(s.ALWAYS);break;case Wr:s.depthFunc(s.LESS);break;case Pi:s.depthFunc(s.LEQUAL);break;case Xr:s.depthFunc(s.EQUAL);break;case qr:s.depthFunc(s.GEQUAL);break;case Yr:s.depthFunc(s.GREATER);break;case $r:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}et=mt}},setLocked:function(mt){N=mt},setClear:function(mt){vt!==mt&&(ft&&(mt=1-mt),s.clearDepth(mt),vt=mt)},reset:function(){N=!1,X=null,et=null,vt=null,ft=!1}}}function i(){let N=!1,ft=null,X=null,et=null,vt=null,mt=null,Vt=null,_e=null,Ue=null;return{setTest:function(he){N||(he?nt(s.STENCIL_TEST):ct(s.STENCIL_TEST))},setMask:function(he){ft!==he&&!N&&(s.stencilMask(he),ft=he)},setFunc:function(he,rn,gn){(X!==he||et!==rn||vt!==gn)&&(s.stencilFunc(he,rn,gn),X=he,et=rn,vt=gn)},setOp:function(he,rn,gn){(mt!==he||Vt!==rn||_e!==gn)&&(s.stencilOp(he,rn,gn),mt=he,Vt=rn,_e=gn)},setLocked:function(he){N=he},setClear:function(he){Ue!==he&&(s.clearStencil(he),Ue=he)},reset:function(){N=!1,ft=null,X=null,et=null,vt=null,mt=null,Vt=null,_e=null,Ue=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let h={},u={},m=new WeakMap,p=[],g=null,v=!1,f=null,d=null,x=null,_=null,M=null,R=null,E=null,T=new Tt(0,0,0),A=0,S=!1,y=null,P=null,U=null,I=null,z=null;const H=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,J=0;const B=s.getParameter(s.VERSION);B.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(B)[1]),W=J>=1):B.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),W=J>=2);let tt=null,Z={};const st=s.getParameter(s.SCISSOR_BOX),At=s.getParameter(s.VIEWPORT),Ot=new ie().fromArray(st),q=new ie().fromArray(At);function Q(N,ft,X,et){const vt=new Uint8Array(4),mt=s.createTexture();s.bindTexture(N,mt),s.texParameteri(N,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(N,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Vt=0;Vt<X;Vt++)N===s.TEXTURE_3D||N===s.TEXTURE_2D_ARRAY?s.texImage3D(ft,0,s.RGBA,1,1,et,0,s.RGBA,s.UNSIGNED_BYTE,vt):s.texImage2D(ft+Vt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,vt);return mt}const rt={};rt[s.TEXTURE_2D]=Q(s.TEXTURE_2D,s.TEXTURE_2D,1),rt[s.TEXTURE_CUBE_MAP]=Q(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),rt[s.TEXTURE_2D_ARRAY]=Q(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),rt[s.TEXTURE_3D]=Q(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),nt(s.DEPTH_TEST),a.setFunc(Pi),Ct(!1),Lt(Qa),nt(s.CULL_FACE),L(bn);function nt(N){h[N]!==!0&&(s.enable(N),h[N]=!0)}function ct(N){h[N]!==!1&&(s.disable(N),h[N]=!1)}function _t(N,ft){return u[N]!==ft?(s.bindFramebuffer(N,ft),u[N]=ft,N===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=ft),N===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=ft),!0):!1}function Rt(N,ft){let X=p,et=!1;if(N){X=m.get(ft),X===void 0&&(X=[],m.set(ft,X));const vt=N.textures;if(X.length!==vt.length||X[0]!==s.COLOR_ATTACHMENT0){for(let mt=0,Vt=vt.length;mt<Vt;mt++)X[mt]=s.COLOR_ATTACHMENT0+mt;X.length=vt.length,et=!0}}else X[0]!==s.BACK&&(X[0]=s.BACK,et=!0);et&&s.drawBuffers(X)}function Xt(N){return g!==N?(s.useProgram(N),g=N,!0):!1}const xt={[Zn]:s.FUNC_ADD,[sc]:s.FUNC_SUBTRACT,[rc]:s.FUNC_REVERSE_SUBTRACT};xt[ac]=s.MIN,xt[oc]=s.MAX;const Pt={[lc]:s.ZERO,[cc]:s.ONE,[hc]:s.SRC_COLOR,[kr]:s.SRC_ALPHA,[gc]:s.SRC_ALPHA_SATURATE,[pc]:s.DST_COLOR,[dc]:s.DST_ALPHA,[uc]:s.ONE_MINUS_SRC_COLOR,[Vr]:s.ONE_MINUS_SRC_ALPHA,[mc]:s.ONE_MINUS_DST_COLOR,[fc]:s.ONE_MINUS_DST_ALPHA,[vc]:s.CONSTANT_COLOR,[_c]:s.ONE_MINUS_CONSTANT_COLOR,[xc]:s.CONSTANT_ALPHA,[Mc]:s.ONE_MINUS_CONSTANT_ALPHA};function L(N,ft,X,et,vt,mt,Vt,_e,Ue,he){if(N===bn){v===!0&&(ct(s.BLEND),v=!1);return}if(v===!1&&(nt(s.BLEND),v=!0),N!==ic){if(N!==f||he!==S){if((d!==Zn||M!==Zn)&&(s.blendEquation(s.FUNC_ADD),d=Zn,M=Zn),he)switch(N){case Ai:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case En:s.blendFunc(s.ONE,s.ONE);break;case Ja:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case to:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case Ai:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case En:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case Ja:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case to:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}x=null,_=null,R=null,E=null,T.set(0,0,0),A=0,f=N,S=he}return}vt=vt||ft,mt=mt||X,Vt=Vt||et,(ft!==d||vt!==M)&&(s.blendEquationSeparate(xt[ft],xt[vt]),d=ft,M=vt),(X!==x||et!==_||mt!==R||Vt!==E)&&(s.blendFuncSeparate(Pt[X],Pt[et],Pt[mt],Pt[Vt]),x=X,_=et,R=mt,E=Vt),(_e.equals(T)===!1||Ue!==A)&&(s.blendColor(_e.r,_e.g,_e.b,Ue),T.copy(_e),A=Ue),f=N,S=!1}function Qt(N,ft){N.side===Be?ct(s.CULL_FACE):nt(s.CULL_FACE);let X=N.side===Le;ft&&(X=!X),Ct(X),N.blending===Ai&&N.transparent===!1?L(bn):L(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);const et=N.stencilWrite;o.setTest(et),et&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Jt(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?nt(s.SAMPLE_ALPHA_TO_COVERAGE):ct(s.SAMPLE_ALPHA_TO_COVERAGE)}function Ct(N){y!==N&&(N?s.frontFace(s.CW):s.frontFace(s.CCW),y=N)}function Lt(N){N!==ec?(nt(s.CULL_FACE),N!==P&&(N===Qa?s.cullFace(s.BACK):N===nc?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):ct(s.CULL_FACE),P=N}function Mt(N){N!==U&&(W&&s.lineWidth(N),U=N)}function Jt(N,ft,X){N?(nt(s.POLYGON_OFFSET_FILL),(I!==ft||z!==X)&&(s.polygonOffset(ft,X),I=ft,z=X)):ct(s.POLYGON_OFFSET_FILL)}function dt(N){N?nt(s.SCISSOR_TEST):ct(s.SCISSOR_TEST)}function D(N){N===void 0&&(N=s.TEXTURE0+H-1),tt!==N&&(s.activeTexture(N),tt=N)}function w(N,ft,X){X===void 0&&(tt===null?X=s.TEXTURE0+H-1:X=tt);let et=Z[X];et===void 0&&(et={type:void 0,texture:void 0},Z[X]=et),(et.type!==N||et.texture!==ft)&&(tt!==X&&(s.activeTexture(X),tt=X),s.bindTexture(N,ft||rt[N]),et.type=N,et.texture=ft)}function k(){const N=Z[tt];N!==void 0&&N.type!==void 0&&(s.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function K(){try{s.compressedTexImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function it(){try{s.compressedTexImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function j(){try{s.texSubImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Et(){try{s.texSubImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ht(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function gt(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function jt(){try{s.texStorage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function lt(){try{s.texStorage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function yt(){try{s.texImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function It(){try{s.texImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Ut(N){Ot.equals(N)===!1&&(s.scissor(N.x,N.y,N.z,N.w),Ot.copy(N))}function wt(N){q.equals(N)===!1&&(s.viewport(N.x,N.y,N.z,N.w),q.copy(N))}function qt(N,ft){let X=c.get(ft);X===void 0&&(X=new WeakMap,c.set(ft,X));let et=X.get(N);et===void 0&&(et=s.getUniformBlockIndex(ft,N.name),X.set(N,et))}function kt(N,ft){const et=c.get(ft).get(N);l.get(ft)!==et&&(s.uniformBlockBinding(ft,et,N.__bindingPointIndex),l.set(ft,et))}function ce(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},tt=null,Z={},u={},m=new WeakMap,p=[],g=null,v=!1,f=null,d=null,x=null,_=null,M=null,R=null,E=null,T=new Tt(0,0,0),A=0,S=!1,y=null,P=null,U=null,I=null,z=null,Ot.set(0,0,s.canvas.width,s.canvas.height),q.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:nt,disable:ct,bindFramebuffer:_t,drawBuffers:Rt,useProgram:Xt,setBlending:L,setMaterial:Qt,setFlipSided:Ct,setCullFace:Lt,setLineWidth:Mt,setPolygonOffset:Jt,setScissorTest:dt,activeTexture:D,bindTexture:w,unbindTexture:k,compressedTexImage2D:K,compressedTexImage3D:it,texImage2D:yt,texImage3D:It,updateUBOMapping:qt,uniformBlockBinding:kt,texStorage2D:jt,texStorage3D:lt,texSubImage2D:j,texSubImage3D:Et,compressedTexSubImage2D:ht,compressedTexSubImage3D:gt,scissor:Ut,viewport:wt,reset:ce}}function mm(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ot,h=new WeakMap;let u;const m=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(D,w){return p?new OffscreenCanvas(D,w):Ks("canvas")}function v(D,w,k){let K=1;const it=dt(D);if((it.width>k||it.height>k)&&(K=k/Math.max(it.width,it.height)),K<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){const j=Math.floor(K*it.width),Et=Math.floor(K*it.height);u===void 0&&(u=g(j,Et));const ht=w?g(j,Et):u;return ht.width=j,ht.height=Et,ht.getContext("2d").drawImage(D,0,0,j,Et),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+j+"x"+Et+")."),ht}else return"data"in D&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),D;return D}function f(D){return D.generateMipmaps}function d(D){s.generateMipmap(D)}function x(D){return D.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?s.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function _(D,w,k,K,it=!1){if(D!==null){if(s[D]!==void 0)return s[D];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let j=w;if(w===s.RED&&(k===s.FLOAT&&(j=s.R32F),k===s.HALF_FLOAT&&(j=s.R16F),k===s.UNSIGNED_BYTE&&(j=s.R8)),w===s.RED_INTEGER&&(k===s.UNSIGNED_BYTE&&(j=s.R8UI),k===s.UNSIGNED_SHORT&&(j=s.R16UI),k===s.UNSIGNED_INT&&(j=s.R32UI),k===s.BYTE&&(j=s.R8I),k===s.SHORT&&(j=s.R16I),k===s.INT&&(j=s.R32I)),w===s.RG&&(k===s.FLOAT&&(j=s.RG32F),k===s.HALF_FLOAT&&(j=s.RG16F),k===s.UNSIGNED_BYTE&&(j=s.RG8)),w===s.RG_INTEGER&&(k===s.UNSIGNED_BYTE&&(j=s.RG8UI),k===s.UNSIGNED_SHORT&&(j=s.RG16UI),k===s.UNSIGNED_INT&&(j=s.RG32UI),k===s.BYTE&&(j=s.RG8I),k===s.SHORT&&(j=s.RG16I),k===s.INT&&(j=s.RG32I)),w===s.RGB_INTEGER&&(k===s.UNSIGNED_BYTE&&(j=s.RGB8UI),k===s.UNSIGNED_SHORT&&(j=s.RGB16UI),k===s.UNSIGNED_INT&&(j=s.RGB32UI),k===s.BYTE&&(j=s.RGB8I),k===s.SHORT&&(j=s.RGB16I),k===s.INT&&(j=s.RGB32I)),w===s.RGBA_INTEGER&&(k===s.UNSIGNED_BYTE&&(j=s.RGBA8UI),k===s.UNSIGNED_SHORT&&(j=s.RGBA16UI),k===s.UNSIGNED_INT&&(j=s.RGBA32UI),k===s.BYTE&&(j=s.RGBA8I),k===s.SHORT&&(j=s.RGBA16I),k===s.INT&&(j=s.RGBA32I)),w===s.RGB&&k===s.UNSIGNED_INT_5_9_9_9_REV&&(j=s.RGB9_E5),w===s.RGBA){const Et=it?$s:ee.getTransfer(K);k===s.FLOAT&&(j=s.RGBA32F),k===s.HALF_FLOAT&&(j=s.RGBA16F),k===s.UNSIGNED_BYTE&&(j=Et===de?s.SRGB8_ALPHA8:s.RGBA8),k===s.UNSIGNED_SHORT_4_4_4_4&&(j=s.RGBA4),k===s.UNSIGNED_SHORT_5_5_5_1&&(j=s.RGB5_A1)}return(j===s.R16F||j===s.R32F||j===s.RG16F||j===s.RG32F||j===s.RGBA16F||j===s.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function M(D,w){let k;return D?w===null||w===ei||w===Ui?k=s.DEPTH24_STENCIL8:w===fn?k=s.DEPTH32F_STENCIL8:w===ss&&(k=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===ei||w===Ui?k=s.DEPTH_COMPONENT24:w===fn?k=s.DEPTH_COMPONENT32F:w===ss&&(k=s.DEPTH_COMPONENT16),k}function R(D,w){return f(D)===!0||D.isFramebufferTexture&&D.minFilter!==Qe&&D.minFilter!==ke?Math.log2(Math.max(w.width,w.height))+1:D.mipmaps!==void 0&&D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?w.mipmaps.length:1}function E(D){const w=D.target;w.removeEventListener("dispose",E),A(w),w.isVideoTexture&&h.delete(w)}function T(D){const w=D.target;w.removeEventListener("dispose",T),y(w)}function A(D){const w=n.get(D);if(w.__webglInit===void 0)return;const k=D.source,K=m.get(k);if(K){const it=K[w.__cacheKey];it.usedTimes--,it.usedTimes===0&&S(D),Object.keys(K).length===0&&m.delete(k)}n.remove(D)}function S(D){const w=n.get(D);s.deleteTexture(w.__webglTexture);const k=D.source,K=m.get(k);delete K[w.__cacheKey],a.memory.textures--}function y(D){const w=n.get(D);if(D.depthTexture&&(D.depthTexture.dispose(),n.remove(D.depthTexture)),D.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(w.__webglFramebuffer[K]))for(let it=0;it<w.__webglFramebuffer[K].length;it++)s.deleteFramebuffer(w.__webglFramebuffer[K][it]);else s.deleteFramebuffer(w.__webglFramebuffer[K]);w.__webglDepthbuffer&&s.deleteRenderbuffer(w.__webglDepthbuffer[K])}else{if(Array.isArray(w.__webglFramebuffer))for(let K=0;K<w.__webglFramebuffer.length;K++)s.deleteFramebuffer(w.__webglFramebuffer[K]);else s.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&s.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&s.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let K=0;K<w.__webglColorRenderbuffer.length;K++)w.__webglColorRenderbuffer[K]&&s.deleteRenderbuffer(w.__webglColorRenderbuffer[K]);w.__webglDepthRenderbuffer&&s.deleteRenderbuffer(w.__webglDepthRenderbuffer)}const k=D.textures;for(let K=0,it=k.length;K<it;K++){const j=n.get(k[K]);j.__webglTexture&&(s.deleteTexture(j.__webglTexture),a.memory.textures--),n.remove(k[K])}n.remove(D)}let P=0;function U(){P=0}function I(){const D=P;return D>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+D+" texture units while this GPU supports only "+i.maxTextures),P+=1,D}function z(D){const w=[];return w.push(D.wrapS),w.push(D.wrapT),w.push(D.wrapR||0),w.push(D.magFilter),w.push(D.minFilter),w.push(D.anisotropy),w.push(D.internalFormat),w.push(D.format),w.push(D.type),w.push(D.generateMipmaps),w.push(D.premultiplyAlpha),w.push(D.flipY),w.push(D.unpackAlignment),w.push(D.colorSpace),w.join()}function H(D,w){const k=n.get(D);if(D.isVideoTexture&&Mt(D),D.isRenderTargetTexture===!1&&D.version>0&&k.__version!==D.version){const K=D.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(k,D,w);return}}e.bindTexture(s.TEXTURE_2D,k.__webglTexture,s.TEXTURE0+w)}function W(D,w){const k=n.get(D);if(D.version>0&&k.__version!==D.version){q(k,D,w);return}e.bindTexture(s.TEXTURE_2D_ARRAY,k.__webglTexture,s.TEXTURE0+w)}function J(D,w){const k=n.get(D);if(D.version>0&&k.__version!==D.version){q(k,D,w);return}e.bindTexture(s.TEXTURE_3D,k.__webglTexture,s.TEXTURE0+w)}function B(D,w){const k=n.get(D);if(D.version>0&&k.__version!==D.version){Q(k,D,w);return}e.bindTexture(s.TEXTURE_CUBE_MAP,k.__webglTexture,s.TEXTURE0+w)}const tt={[Ii]:s.REPEAT,[zn]:s.CLAMP_TO_EDGE,[Zr]:s.MIRRORED_REPEAT},Z={[Qe]:s.NEAREST,[Pc]:s.NEAREST_MIPMAP_NEAREST,[ds]:s.NEAREST_MIPMAP_LINEAR,[ke]:s.LINEAR,[lr]:s.LINEAR_MIPMAP_NEAREST,[Ee]:s.LINEAR_MIPMAP_LINEAR},st={[Uc]:s.NEVER,[kc]:s.ALWAYS,[Nc]:s.LESS,[Sl]:s.LEQUAL,[Fc]:s.EQUAL,[Bc]:s.GEQUAL,[Oc]:s.GREATER,[zc]:s.NOTEQUAL};function At(D,w){if(w.type===fn&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===ke||w.magFilter===lr||w.magFilter===ds||w.magFilter===Ee||w.minFilter===ke||w.minFilter===lr||w.minFilter===ds||w.minFilter===Ee)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(D,s.TEXTURE_WRAP_S,tt[w.wrapS]),s.texParameteri(D,s.TEXTURE_WRAP_T,tt[w.wrapT]),(D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY)&&s.texParameteri(D,s.TEXTURE_WRAP_R,tt[w.wrapR]),s.texParameteri(D,s.TEXTURE_MAG_FILTER,Z[w.magFilter]),s.texParameteri(D,s.TEXTURE_MIN_FILTER,Z[w.minFilter]),w.compareFunction&&(s.texParameteri(D,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(D,s.TEXTURE_COMPARE_FUNC,st[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Qe||w.minFilter!==ds&&w.minFilter!==Ee||w.type===fn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){const k=t.get("EXT_texture_filter_anisotropic");s.texParameterf(D,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,i.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function Ot(D,w){let k=!1;D.__webglInit===void 0&&(D.__webglInit=!0,w.addEventListener("dispose",E));const K=w.source;let it=m.get(K);it===void 0&&(it={},m.set(K,it));const j=z(w);if(j!==D.__cacheKey){it[j]===void 0&&(it[j]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,k=!0),it[j].usedTimes++;const Et=it[D.__cacheKey];Et!==void 0&&(it[D.__cacheKey].usedTimes--,Et.usedTimes===0&&S(w)),D.__cacheKey=j,D.__webglTexture=it[j].texture}return k}function q(D,w,k){let K=s.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(K=s.TEXTURE_2D_ARRAY),w.isData3DTexture&&(K=s.TEXTURE_3D);const it=Ot(D,w),j=w.source;e.bindTexture(K,D.__webglTexture,s.TEXTURE0+k);const Et=n.get(j);if(j.version!==Et.__version||it===!0){e.activeTexture(s.TEXTURE0+k);const ht=ee.getPrimaries(ee.workingColorSpace),gt=w.colorSpace===On?null:ee.getPrimaries(w.colorSpace),jt=w.colorSpace===On||ht===gt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,w.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,w.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,jt);let lt=v(w.image,!1,i.maxTextureSize);lt=Jt(w,lt);const yt=r.convert(w.format,w.colorSpace),It=r.convert(w.type);let Ut=_(w.internalFormat,yt,It,w.colorSpace,w.isVideoTexture);At(K,w);let wt;const qt=w.mipmaps,kt=w.isVideoTexture!==!0,ce=Et.__version===void 0||it===!0,N=j.dataReady,ft=R(w,lt);if(w.isDepthTexture)Ut=M(w.format===Ni,w.type),ce&&(kt?e.texStorage2D(s.TEXTURE_2D,1,Ut,lt.width,lt.height):e.texImage2D(s.TEXTURE_2D,0,Ut,lt.width,lt.height,0,yt,It,null));else if(w.isDataTexture)if(qt.length>0){kt&&ce&&e.texStorage2D(s.TEXTURE_2D,ft,Ut,qt[0].width,qt[0].height);for(let X=0,et=qt.length;X<et;X++)wt=qt[X],kt?N&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,wt.width,wt.height,yt,It,wt.data):e.texImage2D(s.TEXTURE_2D,X,Ut,wt.width,wt.height,0,yt,It,wt.data);w.generateMipmaps=!1}else kt?(ce&&e.texStorage2D(s.TEXTURE_2D,ft,Ut,lt.width,lt.height),N&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,lt.width,lt.height,yt,It,lt.data)):e.texImage2D(s.TEXTURE_2D,0,Ut,lt.width,lt.height,0,yt,It,lt.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){kt&&ce&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ft,Ut,qt[0].width,qt[0].height,lt.depth);for(let X=0,et=qt.length;X<et;X++)if(wt=qt[X],w.format!==ve)if(yt!==null)if(kt){if(N)if(w.layerUpdates.size>0){const vt=No(wt.width,wt.height,w.format,w.type);for(const mt of w.layerUpdates){const Vt=wt.data.subarray(mt*vt/wt.data.BYTES_PER_ELEMENT,(mt+1)*vt/wt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,mt,wt.width,wt.height,1,yt,Vt)}w.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,wt.width,wt.height,lt.depth,yt,wt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,X,Ut,wt.width,wt.height,lt.depth,0,wt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else kt?N&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,wt.width,wt.height,lt.depth,yt,It,wt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,X,Ut,wt.width,wt.height,lt.depth,0,yt,It,wt.data)}else{kt&&ce&&e.texStorage2D(s.TEXTURE_2D,ft,Ut,qt[0].width,qt[0].height);for(let X=0,et=qt.length;X<et;X++)wt=qt[X],w.format!==ve?yt!==null?kt?N&&e.compressedTexSubImage2D(s.TEXTURE_2D,X,0,0,wt.width,wt.height,yt,wt.data):e.compressedTexImage2D(s.TEXTURE_2D,X,Ut,wt.width,wt.height,0,wt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):kt?N&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,wt.width,wt.height,yt,It,wt.data):e.texImage2D(s.TEXTURE_2D,X,Ut,wt.width,wt.height,0,yt,It,wt.data)}else if(w.isDataArrayTexture)if(kt){if(ce&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ft,Ut,lt.width,lt.height,lt.depth),N)if(w.layerUpdates.size>0){const X=No(lt.width,lt.height,w.format,w.type);for(const et of w.layerUpdates){const vt=lt.data.subarray(et*X/lt.data.BYTES_PER_ELEMENT,(et+1)*X/lt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,et,lt.width,lt.height,1,yt,It,vt)}w.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,lt.width,lt.height,lt.depth,yt,It,lt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ut,lt.width,lt.height,lt.depth,0,yt,It,lt.data);else if(w.isData3DTexture)kt?(ce&&e.texStorage3D(s.TEXTURE_3D,ft,Ut,lt.width,lt.height,lt.depth),N&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,lt.width,lt.height,lt.depth,yt,It,lt.data)):e.texImage3D(s.TEXTURE_3D,0,Ut,lt.width,lt.height,lt.depth,0,yt,It,lt.data);else if(w.isFramebufferTexture){if(ce)if(kt)e.texStorage2D(s.TEXTURE_2D,ft,Ut,lt.width,lt.height);else{let X=lt.width,et=lt.height;for(let vt=0;vt<ft;vt++)e.texImage2D(s.TEXTURE_2D,vt,Ut,X,et,0,yt,It,null),X>>=1,et>>=1}}else if(qt.length>0){if(kt&&ce){const X=dt(qt[0]);e.texStorage2D(s.TEXTURE_2D,ft,Ut,X.width,X.height)}for(let X=0,et=qt.length;X<et;X++)wt=qt[X],kt?N&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,yt,It,wt):e.texImage2D(s.TEXTURE_2D,X,Ut,yt,It,wt);w.generateMipmaps=!1}else if(kt){if(ce){const X=dt(lt);e.texStorage2D(s.TEXTURE_2D,ft,Ut,X.width,X.height)}N&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,yt,It,lt)}else e.texImage2D(s.TEXTURE_2D,0,Ut,yt,It,lt);f(w)&&d(K),Et.__version=j.version,w.onUpdate&&w.onUpdate(w)}D.__version=w.version}function Q(D,w,k){if(w.image.length!==6)return;const K=Ot(D,w),it=w.source;e.bindTexture(s.TEXTURE_CUBE_MAP,D.__webglTexture,s.TEXTURE0+k);const j=n.get(it);if(it.version!==j.__version||K===!0){e.activeTexture(s.TEXTURE0+k);const Et=ee.getPrimaries(ee.workingColorSpace),ht=w.colorSpace===On?null:ee.getPrimaries(w.colorSpace),gt=w.colorSpace===On||Et===ht?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,w.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,w.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,gt);const jt=w.isCompressedTexture||w.image[0].isCompressedTexture,lt=w.image[0]&&w.image[0].isDataTexture,yt=[];for(let et=0;et<6;et++)!jt&&!lt?yt[et]=v(w.image[et],!0,i.maxCubemapSize):yt[et]=lt?w.image[et].image:w.image[et],yt[et]=Jt(w,yt[et]);const It=yt[0],Ut=r.convert(w.format,w.colorSpace),wt=r.convert(w.type),qt=_(w.internalFormat,Ut,wt,w.colorSpace),kt=w.isVideoTexture!==!0,ce=j.__version===void 0||K===!0,N=it.dataReady;let ft=R(w,It);At(s.TEXTURE_CUBE_MAP,w);let X;if(jt){kt&&ce&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ft,qt,It.width,It.height);for(let et=0;et<6;et++){X=yt[et].mipmaps;for(let vt=0;vt<X.length;vt++){const mt=X[vt];w.format!==ve?Ut!==null?kt?N&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,vt,0,0,mt.width,mt.height,Ut,mt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,vt,qt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):kt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,vt,0,0,mt.width,mt.height,Ut,wt,mt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,vt,qt,mt.width,mt.height,0,Ut,wt,mt.data)}}}else{if(X=w.mipmaps,kt&&ce){X.length>0&&ft++;const et=dt(yt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,ft,qt,et.width,et.height)}for(let et=0;et<6;et++)if(lt){kt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,yt[et].width,yt[et].height,Ut,wt,yt[et].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,qt,yt[et].width,yt[et].height,0,Ut,wt,yt[et].data);for(let vt=0;vt<X.length;vt++){const Vt=X[vt].image[et].image;kt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,vt+1,0,0,Vt.width,Vt.height,Ut,wt,Vt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,vt+1,qt,Vt.width,Vt.height,0,Ut,wt,Vt.data)}}else{kt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,Ut,wt,yt[et]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,qt,Ut,wt,yt[et]);for(let vt=0;vt<X.length;vt++){const mt=X[vt];kt?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,vt+1,0,0,Ut,wt,mt.image[et]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+et,vt+1,qt,Ut,wt,mt.image[et])}}}f(w)&&d(s.TEXTURE_CUBE_MAP),j.__version=it.version,w.onUpdate&&w.onUpdate(w)}D.__version=w.version}function rt(D,w,k,K,it,j){const Et=r.convert(k.format,k.colorSpace),ht=r.convert(k.type),gt=_(k.internalFormat,Et,ht,k.colorSpace),jt=n.get(w),lt=n.get(k);if(lt.__renderTarget=w,!jt.__hasExternalTextures){const yt=Math.max(1,w.width>>j),It=Math.max(1,w.height>>j);it===s.TEXTURE_3D||it===s.TEXTURE_2D_ARRAY?e.texImage3D(it,j,gt,yt,It,w.depth,0,Et,ht,null):e.texImage2D(it,j,gt,yt,It,0,Et,ht,null)}e.bindFramebuffer(s.FRAMEBUFFER,D),Lt(w)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,K,it,lt.__webglTexture,0,Ct(w)):(it===s.TEXTURE_2D||it>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,K,it,lt.__webglTexture,j),e.bindFramebuffer(s.FRAMEBUFFER,null)}function nt(D,w,k){if(s.bindRenderbuffer(s.RENDERBUFFER,D),w.depthBuffer){const K=w.depthTexture,it=K&&K.isDepthTexture?K.type:null,j=M(w.stencilBuffer,it),Et=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ht=Ct(w);Lt(w)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ht,j,w.width,w.height):k?s.renderbufferStorageMultisample(s.RENDERBUFFER,ht,j,w.width,w.height):s.renderbufferStorage(s.RENDERBUFFER,j,w.width,w.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Et,s.RENDERBUFFER,D)}else{const K=w.textures;for(let it=0;it<K.length;it++){const j=K[it],Et=r.convert(j.format,j.colorSpace),ht=r.convert(j.type),gt=_(j.internalFormat,Et,ht,j.colorSpace),jt=Ct(w);k&&Lt(w)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,jt,gt,w.width,w.height):Lt(w)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,jt,gt,w.width,w.height):s.renderbufferStorage(s.RENDERBUFFER,gt,w.width,w.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function ct(D,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,D),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=n.get(w.depthTexture);K.__renderTarget=w,(!K.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),H(w.depthTexture,0);const it=K.__webglTexture,j=Ct(w);if(w.depthTexture.format===Ri)Lt(w)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,it,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,it,0);else if(w.depthTexture.format===Ni)Lt(w)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,it,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,it,0);else throw new Error("Unknown depthTexture format")}function _t(D){const w=n.get(D),k=D.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==D.depthTexture){const K=D.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),K){const it=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,K.removeEventListener("dispose",it)};K.addEventListener("dispose",it),w.__depthDisposeCallback=it}w.__boundDepthTexture=K}if(D.depthTexture&&!w.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");ct(w.__webglFramebuffer,D)}else if(k){w.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(s.FRAMEBUFFER,w.__webglFramebuffer[K]),w.__webglDepthbuffer[K]===void 0)w.__webglDepthbuffer[K]=s.createRenderbuffer(),nt(w.__webglDepthbuffer[K],D,!1);else{const it=D.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,j=w.__webglDepthbuffer[K];s.bindRenderbuffer(s.RENDERBUFFER,j),s.framebufferRenderbuffer(s.FRAMEBUFFER,it,s.RENDERBUFFER,j)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=s.createRenderbuffer(),nt(w.__webglDepthbuffer,D,!1);else{const K=D.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,it=w.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,it),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,it)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Rt(D,w,k){const K=n.get(D);w!==void 0&&rt(K.__webglFramebuffer,D,D.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),k!==void 0&&_t(D)}function Xt(D){const w=D.texture,k=n.get(D),K=n.get(w);D.addEventListener("dispose",T);const it=D.textures,j=D.isWebGLCubeRenderTarget===!0,Et=it.length>1;if(Et||(K.__webglTexture===void 0&&(K.__webglTexture=s.createTexture()),K.__version=w.version,a.memory.textures++),j){k.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(w.mipmaps&&w.mipmaps.length>0){k.__webglFramebuffer[ht]=[];for(let gt=0;gt<w.mipmaps.length;gt++)k.__webglFramebuffer[ht][gt]=s.createFramebuffer()}else k.__webglFramebuffer[ht]=s.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){k.__webglFramebuffer=[];for(let ht=0;ht<w.mipmaps.length;ht++)k.__webglFramebuffer[ht]=s.createFramebuffer()}else k.__webglFramebuffer=s.createFramebuffer();if(Et)for(let ht=0,gt=it.length;ht<gt;ht++){const jt=n.get(it[ht]);jt.__webglTexture===void 0&&(jt.__webglTexture=s.createTexture(),a.memory.textures++)}if(D.samples>0&&Lt(D)===!1){k.__webglMultisampledFramebuffer=s.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let ht=0;ht<it.length;ht++){const gt=it[ht];k.__webglColorRenderbuffer[ht]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,k.__webglColorRenderbuffer[ht]);const jt=r.convert(gt.format,gt.colorSpace),lt=r.convert(gt.type),yt=_(gt.internalFormat,jt,lt,gt.colorSpace,D.isXRRenderTarget===!0),It=Ct(D);s.renderbufferStorageMultisample(s.RENDERBUFFER,It,yt,D.width,D.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ht,s.RENDERBUFFER,k.__webglColorRenderbuffer[ht])}s.bindRenderbuffer(s.RENDERBUFFER,null),D.depthBuffer&&(k.__webglDepthRenderbuffer=s.createRenderbuffer(),nt(k.__webglDepthRenderbuffer,D,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(j){e.bindTexture(s.TEXTURE_CUBE_MAP,K.__webglTexture),At(s.TEXTURE_CUBE_MAP,w);for(let ht=0;ht<6;ht++)if(w.mipmaps&&w.mipmaps.length>0)for(let gt=0;gt<w.mipmaps.length;gt++)rt(k.__webglFramebuffer[ht][gt],D,w,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,gt);else rt(k.__webglFramebuffer[ht],D,w,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);f(w)&&d(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Et){for(let ht=0,gt=it.length;ht<gt;ht++){const jt=it[ht],lt=n.get(jt);e.bindTexture(s.TEXTURE_2D,lt.__webglTexture),At(s.TEXTURE_2D,jt),rt(k.__webglFramebuffer,D,jt,s.COLOR_ATTACHMENT0+ht,s.TEXTURE_2D,0),f(jt)&&d(s.TEXTURE_2D)}e.unbindTexture()}else{let ht=s.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(ht=D.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(ht,K.__webglTexture),At(ht,w),w.mipmaps&&w.mipmaps.length>0)for(let gt=0;gt<w.mipmaps.length;gt++)rt(k.__webglFramebuffer[gt],D,w,s.COLOR_ATTACHMENT0,ht,gt);else rt(k.__webglFramebuffer,D,w,s.COLOR_ATTACHMENT0,ht,0);f(w)&&d(ht),e.unbindTexture()}D.depthBuffer&&_t(D)}function xt(D){const w=D.textures;for(let k=0,K=w.length;k<K;k++){const it=w[k];if(f(it)){const j=x(D),Et=n.get(it).__webglTexture;e.bindTexture(j,Et),d(j),e.unbindTexture()}}}const Pt=[],L=[];function Qt(D){if(D.samples>0){if(Lt(D)===!1){const w=D.textures,k=D.width,K=D.height;let it=s.COLOR_BUFFER_BIT;const j=D.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Et=n.get(D),ht=w.length>1;if(ht)for(let gt=0;gt<w.length;gt++)e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+gt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+gt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Et.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let gt=0;gt<w.length;gt++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(it|=s.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(it|=s.STENCIL_BUFFER_BIT)),ht){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Et.__webglColorRenderbuffer[gt]);const jt=n.get(w[gt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,jt,0)}s.blitFramebuffer(0,0,k,K,0,0,k,K,it,s.NEAREST),l===!0&&(Pt.length=0,L.length=0,Pt.push(s.COLOR_ATTACHMENT0+gt),D.depthBuffer&&D.resolveDepthBuffer===!1&&(Pt.push(j),L.push(j),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,L)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Pt))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ht)for(let gt=0;gt<w.length;gt++){e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+gt,s.RENDERBUFFER,Et.__webglColorRenderbuffer[gt]);const jt=n.get(w[gt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+gt,s.TEXTURE_2D,jt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Et.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.resolveDepthBuffer===!1&&l){const w=D.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[w])}}}function Ct(D){return Math.min(i.maxSamples,D.samples)}function Lt(D){const w=n.get(D);return D.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Mt(D){const w=a.render.frame;h.get(D)!==w&&(h.set(D,w),D.update())}function Jt(D,w){const k=D.colorSpace,K=D.format,it=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||k!==ni&&k!==On&&(ee.getTransfer(k)===de?(K!==ve||it!==Cn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),w}function dt(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(c.width=D.naturalWidth||D.width,c.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(c.width=D.displayWidth,c.height=D.displayHeight):(c.width=D.width,c.height=D.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=U,this.setTexture2D=H,this.setTexture2DArray=W,this.setTexture3D=J,this.setTextureCube=B,this.rebindTextures=Rt,this.setupRenderTarget=Xt,this.updateRenderTargetMipmap=xt,this.updateMultisampleRenderTarget=Qt,this.setupDepthRenderbuffer=_t,this.setupFrameBufferTexture=rt,this.useMultisampledRTT=Lt}function gm(s,t){function e(n,i=On){let r;const a=ee.getTransfer(i);if(n===Cn)return s.UNSIGNED_BYTE;if(n===La)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Ia)return s.UNSIGNED_SHORT_5_5_5_1;if(n===pl)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===dl)return s.BYTE;if(n===fl)return s.SHORT;if(n===ss)return s.UNSIGNED_SHORT;if(n===Da)return s.INT;if(n===ei)return s.UNSIGNED_INT;if(n===fn)return s.FLOAT;if(n===un)return s.HALF_FLOAT;if(n===ml)return s.ALPHA;if(n===gl)return s.RGB;if(n===ve)return s.RGBA;if(n===vl)return s.LUMINANCE;if(n===_l)return s.LUMINANCE_ALPHA;if(n===Ri)return s.DEPTH_COMPONENT;if(n===Ni)return s.DEPTH_STENCIL;if(n===Ua)return s.RED;if(n===Na)return s.RED_INTEGER;if(n===xl)return s.RG;if(n===Fa)return s.RG_INTEGER;if(n===Oa)return s.RGBA_INTEGER;if(n===ks||n===Vs||n===Gs||n===Hs)if(a===de)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ks)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Vs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Gs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Hs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ks)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Vs)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Gs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Hs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Qr||n===Jr||n===ta||n===ea)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Qr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Jr)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ta)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ea)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===na||n===ia||n===sa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===na||n===ia)return a===de?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===sa)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ra||n===aa||n===oa||n===la||n===ca||n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===ga||n===va||n===_a)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ra)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===aa)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===oa)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===la)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ca)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ha)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ua)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===da)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===fa)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===pa)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ma)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ga)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===va)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===_a)return a===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ws||n===xa||n===Ma)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ws)return a===de?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===xa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ma)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ml||n===ya||n===Sa||n===wa)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ws)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ya)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Sa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===wa)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ui?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}const vm={type:"move"};class zr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ne,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ne,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ne,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const v of t.hand.values()){const f=e.getJointPose(v,n),d=this._getHandJoint(c,v);f!==null&&(d.matrix.fromArray(f.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=f.radius),d.visible=f!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],m=h.position.distanceTo(u.position),p=.02,g=.005;c.inputState.pinching&&m>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&m<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(vm)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ne;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const _m=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,xm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Mm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Ve,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Me({vertexShader:_m,fragmentShader:xm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Y(new Oe(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ym extends ki{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,m=null,p=null,g=null;const v=new Mm,f=e.getContextAttributes();let d=null,x=null;const _=[],M=[],R=new ot;let E=null;const T=new Xe;T.viewport=new ie;const A=new Xe;A.viewport=new ie;const S=[T,A],y=new kh;let P=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let Q=_[q];return Q===void 0&&(Q=new zr,_[q]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(q){let Q=_[q];return Q===void 0&&(Q=new zr,_[q]=Q),Q.getGripSpace()},this.getHand=function(q){let Q=_[q];return Q===void 0&&(Q=new zr,_[q]=Q),Q.getHandSpace()};function I(q){const Q=M.indexOf(q.inputSource);if(Q===-1)return;const rt=_[Q];rt!==void 0&&(rt.update(q.inputSource,q.frame,c||a),rt.dispatchEvent({type:q.type,data:q.inputSource}))}function z(){i.removeEventListener("select",I),i.removeEventListener("selectstart",I),i.removeEventListener("selectend",I),i.removeEventListener("squeeze",I),i.removeEventListener("squeezestart",I),i.removeEventListener("squeezeend",I),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",H);for(let q=0;q<_.length;q++){const Q=M[q];Q!==null&&(M[q]=null,_[q].disconnect(Q))}P=null,U=null,v.reset(),t.setRenderTarget(d),p=null,m=null,u=null,i=null,x=null,Ot.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return m!==null?m:p},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(d=t.getRenderTarget(),i.addEventListener("select",I),i.addEventListener("selectstart",I),i.addEventListener("selectend",I),i.addEventListener("squeeze",I),i.addEventListener("squeezestart",I),i.addEventListener("squeezeend",I),i.addEventListener("end",z),i.addEventListener("inputsourceschange",H),f.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(R),i.enabledFeatures!==void 0&&i.enabledFeatures.includes("layers")){let rt=null,nt=null,ct=null;f.depth&&(ct=f.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,rt=f.stencil?Ni:Ri,nt=f.stencil?Ui:ei);const _t={colorFormat:e.RGBA8,depthFormat:ct,scaleFactor:r};u=new XRWebGLBinding(i,e),m=u.createProjectionLayer(_t),i.updateRenderState({layers:[m]}),t.setPixelRatio(1),t.setSize(m.textureWidth,m.textureHeight,!1),x=new Ye(m.textureWidth,m.textureHeight,{format:ve,type:Cn,depthTexture:new Ol(m.textureWidth,m.textureHeight,nt,void 0,void 0,void 0,void 0,void 0,void 0,rt),stencilBuffer:f.stencil,colorSpace:t.outputColorSpace,samples:f.antialias?4:0,resolveDepthBuffer:m.ignoreDepthValues===!1})}else{const rt={antialias:f.antialias,alpha:!0,depth:f.depth,stencil:f.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(i,e,rt),i.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),x=new Ye(p.framebufferWidth,p.framebufferHeight,{format:ve,type:Cn,colorSpace:t.outputColorSpace,stencilBuffer:f.stencil})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),Ot.setContext(i),Ot.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function H(q){for(let Q=0;Q<q.removed.length;Q++){const rt=q.removed[Q],nt=M.indexOf(rt);nt>=0&&(M[nt]=null,_[nt].disconnect(rt))}for(let Q=0;Q<q.added.length;Q++){const rt=q.added[Q];let nt=M.indexOf(rt);if(nt===-1){for(let _t=0;_t<_.length;_t++)if(_t>=M.length){M.push(rt),nt=_t;break}else if(M[_t]===null){M[_t]=rt,nt=_t;break}if(nt===-1)break}const ct=_[nt];ct&&ct.connect(rt)}}const W=new C,J=new C;function B(q,Q,rt){W.setFromMatrixPosition(Q.matrixWorld),J.setFromMatrixPosition(rt.matrixWorld);const nt=W.distanceTo(J),ct=Q.projectionMatrix.elements,_t=rt.projectionMatrix.elements,Rt=ct[14]/(ct[10]-1),Xt=ct[14]/(ct[10]+1),xt=(ct[9]+1)/ct[5],Pt=(ct[9]-1)/ct[5],L=(ct[8]-1)/ct[0],Qt=(_t[8]+1)/_t[0],Ct=Rt*L,Lt=Rt*Qt,Mt=nt/(-L+Qt),Jt=Mt*-L;if(Q.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(Jt),q.translateZ(Mt),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),ct[10]===-1)q.projectionMatrix.copy(Q.projectionMatrix),q.projectionMatrixInverse.copy(Q.projectionMatrixInverse);else{const dt=Rt+Mt,D=Xt+Mt,w=Ct-Jt,k=Lt+(nt-Jt),K=xt*Xt/D*dt,it=Pt*Xt/D*dt;q.projectionMatrix.makePerspective(w,k,K,it,dt,D),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function tt(q,Q){Q===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(Q.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let Q=q.near,rt=q.far;v.texture!==null&&(v.depthNear>0&&(Q=v.depthNear),v.depthFar>0&&(rt=v.depthFar)),y.near=A.near=T.near=Q,y.far=A.far=T.far=rt,(P!==y.near||U!==y.far)&&(i.updateRenderState({depthNear:y.near,depthFar:y.far}),P=y.near,U=y.far),T.layers.mask=q.layers.mask|2,A.layers.mask=q.layers.mask|4,y.layers.mask=T.layers.mask|A.layers.mask;const nt=q.parent,ct=y.cameras;tt(y,nt);for(let _t=0;_t<ct.length;_t++)tt(ct[_t],nt);ct.length===2?B(y,T,A):y.projectionMatrix.copy(T.projectionMatrix),Z(q,y,nt)};function Z(q,Q,rt){rt===null?q.matrix.copy(Q.matrixWorld):(q.matrix.copy(rt.matrixWorld),q.matrix.invert(),q.matrix.multiply(Q.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(Q.projectionMatrix),q.projectionMatrixInverse.copy(Q.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Fi*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(m===null&&p===null))return l},this.setFoveation=function(q){l=q,m!==null&&(m.fixedFoveation=q),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=q)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(y)};let st=null;function At(q,Q){if(h=Q.getViewerPose(c||a),g=Q,h!==null){const rt=h.views;p!==null&&(t.setRenderTargetFramebuffer(x,p.framebuffer),t.setRenderTarget(x));let nt=!1;rt.length!==y.cameras.length&&(y.cameras.length=0,nt=!0);for(let _t=0;_t<rt.length;_t++){const Rt=rt[_t];let Xt=null;if(p!==null)Xt=p.getViewport(Rt);else{const Pt=u.getViewSubImage(m,Rt);Xt=Pt.viewport,_t===0&&(t.setRenderTargetTextures(x,Pt.colorTexture,m.ignoreDepthValues?void 0:Pt.depthStencilTexture),t.setRenderTarget(x))}let xt=S[_t];xt===void 0&&(xt=new Xe,xt.layers.enable(_t),xt.viewport=new ie,S[_t]=xt),xt.matrix.fromArray(Rt.transform.matrix),xt.matrix.decompose(xt.position,xt.quaternion,xt.scale),xt.projectionMatrix.fromArray(Rt.projectionMatrix),xt.projectionMatrixInverse.copy(xt.projectionMatrix).invert(),xt.viewport.set(Xt.x,Xt.y,Xt.width,Xt.height),_t===0&&(y.matrix.copy(xt.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),nt===!0&&y.cameras.push(xt)}const ct=i.enabledFeatures;if(ct&&ct.includes("depth-sensing")){const _t=u.getDepthInformation(rt[0]);_t&&_t.isValid&&_t.texture&&v.init(t,_t,i.renderState)}}for(let rt=0;rt<_.length;rt++){const nt=M[rt],ct=_[rt];nt!==null&&ct!==void 0&&ct.update(nt,Q,c||a)}st&&st(q,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),g=null}const Ot=new Bl;Ot.setAnimationLoop(At),this.setAnimationLoop=function(q){st=q},this.dispose=function(){}}}const jn=new $e,Sm=new se;function wm(s,t){function e(f,d){f.matrixAutoUpdate===!0&&f.updateMatrix(),d.value.copy(f.matrix)}function n(f,d){d.color.getRGB(f.fogColor.value,Dl(s)),d.isFog?(f.fogNear.value=d.near,f.fogFar.value=d.far):d.isFogExp2&&(f.fogDensity.value=d.density)}function i(f,d,x,_,M){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(f,d):d.isMeshToonMaterial?(r(f,d),u(f,d)):d.isMeshPhongMaterial?(r(f,d),h(f,d)):d.isMeshStandardMaterial?(r(f,d),m(f,d),d.isMeshPhysicalMaterial&&p(f,d,M)):d.isMeshMatcapMaterial?(r(f,d),g(f,d)):d.isMeshDepthMaterial?r(f,d):d.isMeshDistanceMaterial?(r(f,d),v(f,d)):d.isMeshNormalMaterial?r(f,d):d.isLineBasicMaterial?(a(f,d),d.isLineDashedMaterial&&o(f,d)):d.isPointsMaterial?l(f,d,x,_):d.isSpriteMaterial?c(f,d):d.isShadowMaterial?(f.color.value.copy(d.color),f.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(f,d){f.opacity.value=d.opacity,d.color&&f.diffuse.value.copy(d.color),d.emissive&&f.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(f.map.value=d.map,e(d.map,f.mapTransform)),d.alphaMap&&(f.alphaMap.value=d.alphaMap,e(d.alphaMap,f.alphaMapTransform)),d.bumpMap&&(f.bumpMap.value=d.bumpMap,e(d.bumpMap,f.bumpMapTransform),f.bumpScale.value=d.bumpScale,d.side===Le&&(f.bumpScale.value*=-1)),d.normalMap&&(f.normalMap.value=d.normalMap,e(d.normalMap,f.normalMapTransform),f.normalScale.value.copy(d.normalScale),d.side===Le&&f.normalScale.value.negate()),d.displacementMap&&(f.displacementMap.value=d.displacementMap,e(d.displacementMap,f.displacementMapTransform),f.displacementScale.value=d.displacementScale,f.displacementBias.value=d.displacementBias),d.emissiveMap&&(f.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,f.emissiveMapTransform)),d.specularMap&&(f.specularMap.value=d.specularMap,e(d.specularMap,f.specularMapTransform)),d.alphaTest>0&&(f.alphaTest.value=d.alphaTest);const x=t.get(d),_=x.envMap,M=x.envMapRotation;_&&(f.envMap.value=_,jn.copy(M),jn.x*=-1,jn.y*=-1,jn.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(jn.y*=-1,jn.z*=-1),f.envMapRotation.value.setFromMatrix4(Sm.makeRotationFromEuler(jn)),f.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,f.reflectivity.value=d.reflectivity,f.ior.value=d.ior,f.refractionRatio.value=d.refractionRatio),d.lightMap&&(f.lightMap.value=d.lightMap,f.lightMapIntensity.value=d.lightMapIntensity,e(d.lightMap,f.lightMapTransform)),d.aoMap&&(f.aoMap.value=d.aoMap,f.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,f.aoMapTransform))}function a(f,d){f.diffuse.value.copy(d.color),f.opacity.value=d.opacity,d.map&&(f.map.value=d.map,e(d.map,f.mapTransform))}function o(f,d){f.dashSize.value=d.dashSize,f.totalSize.value=d.dashSize+d.gapSize,f.scale.value=d.scale}function l(f,d,x,_){f.diffuse.value.copy(d.color),f.opacity.value=d.opacity,f.size.value=d.size*x,f.scale.value=_*.5,d.map&&(f.map.value=d.map,e(d.map,f.uvTransform)),d.alphaMap&&(f.alphaMap.value=d.alphaMap,e(d.alphaMap,f.alphaMapTransform)),d.alphaTest>0&&(f.alphaTest.value=d.alphaTest)}function c(f,d){f.diffuse.value.copy(d.color),f.opacity.value=d.opacity,f.rotation.value=d.rotation,d.map&&(f.map.value=d.map,e(d.map,f.mapTransform)),d.alphaMap&&(f.alphaMap.value=d.alphaMap,e(d.alphaMap,f.alphaMapTransform)),d.alphaTest>0&&(f.alphaTest.value=d.alphaTest)}function h(f,d){f.specular.value.copy(d.specular),f.shininess.value=Math.max(d.shininess,1e-4)}function u(f,d){d.gradientMap&&(f.gradientMap.value=d.gradientMap)}function m(f,d){f.metalness.value=d.metalness,d.metalnessMap&&(f.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,f.metalnessMapTransform)),f.roughness.value=d.roughness,d.roughnessMap&&(f.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,f.roughnessMapTransform)),d.envMap&&(f.envMapIntensity.value=d.envMapIntensity)}function p(f,d,x){f.ior.value=d.ior,d.sheen>0&&(f.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),f.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(f.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,f.sheenColorMapTransform)),d.sheenRoughnessMap&&(f.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,f.sheenRoughnessMapTransform))),d.clearcoat>0&&(f.clearcoat.value=d.clearcoat,f.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(f.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,f.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(f.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Le&&f.clearcoatNormalScale.value.negate())),d.dispersion>0&&(f.dispersion.value=d.dispersion),d.iridescence>0&&(f.iridescence.value=d.iridescence,f.iridescenceIOR.value=d.iridescenceIOR,f.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],f.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(f.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,f.iridescenceMapTransform)),d.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),d.transmission>0&&(f.transmission.value=d.transmission,f.transmissionSamplerMap.value=x.texture,f.transmissionSamplerSize.value.set(x.width,x.height),d.transmissionMap&&(f.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,f.transmissionMapTransform)),f.thickness.value=d.thickness,d.thicknessMap&&(f.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=d.attenuationDistance,f.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(f.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(f.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=d.specularIntensity,f.specularColor.value.copy(d.specularColor),d.specularColorMap&&(f.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,f.specularColorMapTransform)),d.specularIntensityMap&&(f.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,f.specularIntensityMapTransform))}function g(f,d){d.matcap&&(f.matcap.value=d.matcap)}function v(f,d){const x=t.get(d).light;f.referencePosition.value.setFromMatrixPosition(x.matrixWorld),f.nearDistance.value=x.shadow.camera.near,f.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function bm(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,_){const M=_.program;n.uniformBlockBinding(x,M)}function c(x,_){let M=i[x.id];M===void 0&&(g(x),M=h(x),i[x.id]=M,x.addEventListener("dispose",f));const R=_.program;n.updateUBOMapping(x,R);const E=t.render.frame;r[x.id]!==E&&(m(x),r[x.id]=E)}function h(x){const _=u();x.__bindingPointIndex=_;const M=s.createBuffer(),R=x.__size,E=x.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,R,E),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,_,M),M}function u(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function m(x){const _=i[x.id],M=x.uniforms,R=x.__cache;s.bindBuffer(s.UNIFORM_BUFFER,_);for(let E=0,T=M.length;E<T;E++){const A=Array.isArray(M[E])?M[E]:[M[E]];for(let S=0,y=A.length;S<y;S++){const P=A[S];if(p(P,E,S,R)===!0){const U=P.__offset,I=Array.isArray(P.value)?P.value:[P.value];let z=0;for(let H=0;H<I.length;H++){const W=I[H],J=v(W);typeof W=="number"||typeof W=="boolean"?(P.__data[0]=W,s.bufferSubData(s.UNIFORM_BUFFER,U+z,P.__data)):W.isMatrix3?(P.__data[0]=W.elements[0],P.__data[1]=W.elements[1],P.__data[2]=W.elements[2],P.__data[3]=0,P.__data[4]=W.elements[3],P.__data[5]=W.elements[4],P.__data[6]=W.elements[5],P.__data[7]=0,P.__data[8]=W.elements[6],P.__data[9]=W.elements[7],P.__data[10]=W.elements[8],P.__data[11]=0):(W.toArray(P.__data,z),z+=J.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,U,P.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function p(x,_,M,R){const E=x.value,T=_+"_"+M;if(R[T]===void 0)return typeof E=="number"||typeof E=="boolean"?R[T]=E:R[T]=E.clone(),!0;{const A=R[T];if(typeof E=="number"||typeof E=="boolean"){if(A!==E)return R[T]=E,!0}else if(A.equals(E)===!1)return A.copy(E),!0}return!1}function g(x){const _=x.uniforms;let M=0;const R=16;for(let T=0,A=_.length;T<A;T++){const S=Array.isArray(_[T])?_[T]:[_[T]];for(let y=0,P=S.length;y<P;y++){const U=S[y],I=Array.isArray(U.value)?U.value:[U.value];for(let z=0,H=I.length;z<H;z++){const W=I[z],J=v(W),B=M%R,tt=B%J.boundary,Z=B+tt;M+=tt,Z!==0&&R-Z<J.storage&&(M+=R-Z),U.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=M,M+=J.storage}}}const E=M%R;return E>0&&(M+=R-E),x.__size=M,x.__cache={},this}function v(x){const _={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(_.boundary=4,_.storage=4):x.isVector2?(_.boundary=8,_.storage=8):x.isVector3||x.isColor?(_.boundary=16,_.storage=12):x.isVector4?(_.boundary=16,_.storage=16):x.isMatrix3?(_.boundary=48,_.storage=48):x.isMatrix4?(_.boundary=64,_.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),_}function f(x){const _=x.target;_.removeEventListener("dispose",f);const M=a.indexOf(_.__bindingPointIndex);a.splice(M,1),s.deleteBuffer(i[_.id]),delete i[_.id],delete r[_.id]}function d(){for(const x in i)s.deleteBuffer(i[x]);a=[],i={},r={}}return{bind:l,update:c,dispose:d}}class Em{constructor(t={}){const{canvas:e=ih(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:m=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const g=new Uint32Array(4),v=new Int32Array(4);let f=null,d=null;const x=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=De,this.toneMapping=Tn,this.toneMappingExposure=1;const M=this;let R=!1,E=0,T=0,A=null,S=-1,y=null;const P=new ie,U=new ie;let I=null;const z=new Tt(0);let H=0,W=e.width,J=e.height,B=1,tt=null,Z=null;const st=new ie(0,0,W,J),At=new ie(0,0,W,J);let Ot=!1;const q=new Ba;let Q=!1,rt=!1;this.transmissionResolutionScale=1;const nt=new se,ct=new se,_t=new C,Rt=new ie,Xt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let xt=!1;function Pt(){return A===null?B:1}let L=n;function Qt(b,F){return e.getContext(b,F)}try{const b={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Pa}`),e.addEventListener("webglcontextlost",et,!1),e.addEventListener("webglcontextrestored",vt,!1),e.addEventListener("webglcontextcreationerror",mt,!1),L===null){const F="webgl2";if(L=Qt(F,b),L===null)throw Qt(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let Ct,Lt,Mt,Jt,dt,D,w,k,K,it,j,Et,ht,gt,jt,lt,yt,It,Ut,wt,qt,kt,ce,N;function ft(){Ct=new Uf(L),Ct.init(),kt=new gm(L,Ct),Lt=new Rf(L,Ct,t,kt),Mt=new pm(L,Ct),Lt.reverseDepthBuffer&&m&&Mt.buffers.depth.setReversed(!0),Jt=new Of(L),dt=new em,D=new mm(L,Ct,Mt,dt,Lt,kt,Jt),w=new Pf(M),k=new If(M),K=new Hh(L),ce=new Tf(L,K),it=new Nf(L,K,Jt,ce),j=new Bf(L,it,K,Jt),Ut=new zf(L,Lt,D),lt=new Cf(dt),Et=new tm(M,w,k,Ct,Lt,ce,lt),ht=new wm(M,dt),gt=new im,jt=new cm(Ct),It=new Ef(M,w,k,Mt,j,p,l),yt=new dm(M,j,Lt),N=new bm(L,Jt,Lt,Mt),wt=new Af(L,Ct,Jt),qt=new Ff(L,Ct,Jt),Jt.programs=Et.programs,M.capabilities=Lt,M.extensions=Ct,M.properties=dt,M.renderLists=gt,M.shadowMap=yt,M.state=Mt,M.info=Jt}ft();const X=new ym(M,L);this.xr=X,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const b=Ct.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=Ct.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return B},this.setPixelRatio=function(b){b!==void 0&&(B=b,this.setSize(W,J,!1))},this.getSize=function(b){return b.set(W,J)},this.setSize=function(b,F,V=!0){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=b,J=F,e.width=Math.floor(b*B),e.height=Math.floor(F*B),V===!0&&(e.style.width=b+"px",e.style.height=F+"px"),this.setViewport(0,0,b,F)},this.getDrawingBufferSize=function(b){return b.set(W*B,J*B).floor()},this.setDrawingBufferSize=function(b,F,V){W=b,J=F,B=V,e.width=Math.floor(b*V),e.height=Math.floor(F*V),this.setViewport(0,0,b,F)},this.getCurrentViewport=function(b){return b.copy(P)},this.getViewport=function(b){return b.copy(st)},this.setViewport=function(b,F,V,G){b.isVector4?st.set(b.x,b.y,b.z,b.w):st.set(b,F,V,G),Mt.viewport(P.copy(st).multiplyScalar(B).round())},this.getScissor=function(b){return b.copy(At)},this.setScissor=function(b,F,V,G){b.isVector4?At.set(b.x,b.y,b.z,b.w):At.set(b,F,V,G),Mt.scissor(U.copy(At).multiplyScalar(B).round())},this.getScissorTest=function(){return Ot},this.setScissorTest=function(b){Mt.setScissorTest(Ot=b)},this.setOpaqueSort=function(b){tt=b},this.setTransparentSort=function(b){Z=b},this.getClearColor=function(b){return b.copy(It.getClearColor())},this.setClearColor=function(){It.setClearColor.apply(It,arguments)},this.getClearAlpha=function(){return It.getClearAlpha()},this.setClearAlpha=function(){It.setClearAlpha.apply(It,arguments)},this.clear=function(b=!0,F=!0,V=!0){let G=0;if(b){let O=!1;if(A!==null){const at=A.texture.format;O=at===Oa||at===Fa||at===Na}if(O){const at=A.texture.type,pt=at===Cn||at===ei||at===ss||at===Ui||at===La||at===Ia,St=It.getClearColor(),bt=It.getClearAlpha(),zt=St.r,Bt=St.g,Dt=St.b;pt?(g[0]=zt,g[1]=Bt,g[2]=Dt,g[3]=bt,L.clearBufferuiv(L.COLOR,0,g)):(v[0]=zt,v[1]=Bt,v[2]=Dt,v[3]=bt,L.clearBufferiv(L.COLOR,0,v))}else G|=L.COLOR_BUFFER_BIT}F&&(G|=L.DEPTH_BUFFER_BIT),V&&(G|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(G)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",et,!1),e.removeEventListener("webglcontextrestored",vt,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),It.dispose(),gt.dispose(),jt.dispose(),dt.dispose(),w.dispose(),k.dispose(),j.dispose(),ce.dispose(),N.dispose(),Et.dispose(),X.dispose(),X.removeEventListener("sessionstart",Xa),X.removeEventListener("sessionend",qa),Gn.stop()};function et(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),R=!0}function vt(){console.log("THREE.WebGLRenderer: Context Restored."),R=!1;const b=Jt.autoReset,F=yt.enabled,V=yt.autoUpdate,G=yt.needsUpdate,O=yt.type;ft(),Jt.autoReset=b,yt.enabled=F,yt.autoUpdate=V,yt.needsUpdate=G,yt.type=O}function mt(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Vt(b){const F=b.target;F.removeEventListener("dispose",Vt),_e(F)}function _e(b){Ue(b),dt.remove(b)}function Ue(b){const F=dt.get(b).programs;F!==void 0&&(F.forEach(function(V){Et.releaseProgram(V)}),b.isShaderMaterial&&Et.releaseShaderCache(b))}this.renderBufferDirect=function(b,F,V,G,O,at){F===null&&(F=Xt);const pt=O.isMesh&&O.matrixWorld.determinant()<0,St=jl(b,F,V,G,O);Mt.setMaterial(G,pt);let bt=V.index,zt=1;if(G.wireframe===!0){if(bt=it.getWireframeAttribute(V),bt===void 0)return;zt=2}const Bt=V.drawRange,Dt=V.attributes.position;let Zt=Bt.start*zt,re=(Bt.start+Bt.count)*zt;at!==null&&(Zt=Math.max(Zt,at.start*zt),re=Math.min(re,(at.start+at.count)*zt)),bt!==null?(Zt=Math.max(Zt,0),re=Math.min(re,bt.count)):Dt!=null&&(Zt=Math.max(Zt,0),re=Math.min(re,Dt.count));const ye=re-Zt;if(ye<0||ye===1/0)return;ce.setup(O,G,St,V,bt);let xe,te=wt;if(bt!==null&&(xe=K.get(bt),te=qt,te.setIndex(xe)),O.isMesh)G.wireframe===!0?(Mt.setLineWidth(G.wireframeLinewidth*Pt()),te.setMode(L.LINES)):te.setMode(L.TRIANGLES);else if(O.isLine){let Nt=G.linewidth;Nt===void 0&&(Nt=1),Mt.setLineWidth(Nt*Pt()),O.isLineSegments?te.setMode(L.LINES):O.isLineLoop?te.setMode(L.LINE_LOOP):te.setMode(L.LINE_STRIP)}else O.isPoints?te.setMode(L.POINTS):O.isSprite&&te.setMode(L.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)te.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Ct.get("WEBGL_multi_draw"))te.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const Nt=O._multiDrawStarts,Pe=O._multiDrawCounts,ae=O._multiDrawCount,an=bt?K.get(bt).bytesPerElement:1,ri=dt.get(G).currentProgram.getUniforms();for(let je=0;je<ae;je++)ri.setValue(L,"_gl_DrawID",je),te.render(Nt[je]/an,Pe[je])}else if(O.isInstancedMesh)te.renderInstances(Zt,ye,O.count);else if(V.isInstancedBufferGeometry){const Nt=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,Pe=Math.min(V.instanceCount,Nt);te.renderInstances(Zt,ye,Pe)}else te.render(Zt,ye)};function he(b,F,V){b.transparent===!0&&b.side===Be&&b.forceSinglePass===!1?(b.side=Le,b.needsUpdate=!0,us(b,F,V),b.side=kn,b.needsUpdate=!0,us(b,F,V),b.side=Be):us(b,F,V)}this.compile=function(b,F,V=null){V===null&&(V=b),d=jt.get(V),d.init(F),_.push(d),V.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(d.pushLight(O),O.castShadow&&d.pushShadow(O))}),b!==V&&b.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(d.pushLight(O),O.castShadow&&d.pushShadow(O))}),d.setupLights();const G=new Set;return b.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const at=O.material;if(at)if(Array.isArray(at))for(let pt=0;pt<at.length;pt++){const St=at[pt];he(St,V,O),G.add(St)}else he(at,V,O),G.add(at)}),_.pop(),d=null,G},this.compileAsync=function(b,F,V=null){const G=this.compile(b,F,V);return new Promise(O=>{function at(){if(G.forEach(function(pt){dt.get(pt).currentProgram.isReady()&&G.delete(pt)}),G.size===0){O(b);return}setTimeout(at,10)}Ct.get("KHR_parallel_shader_compile")!==null?at():setTimeout(at,10)})};let rn=null;function gn(b){rn&&rn(b)}function Xa(){Gn.stop()}function qa(){Gn.start()}const Gn=new Bl;Gn.setAnimationLoop(gn),typeof self<"u"&&Gn.setContext(self),this.setAnimationLoop=function(b){rn=b,X.setAnimationLoop(b),b===null?Gn.stop():Gn.start()},X.addEventListener("sessionstart",Xa),X.addEventListener("sessionend",qa),this.render=function(b,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(X.cameraAutoUpdate===!0&&X.updateCamera(F),F=X.getCamera()),b.isScene===!0&&b.onBeforeRender(M,b,F,A),d=jt.get(b,_.length),d.init(F),_.push(d),ct.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),q.setFromProjectionMatrix(ct),rt=this.localClippingEnabled,Q=lt.init(this.clippingPlanes,rt),f=gt.get(b,x.length),f.init(),x.push(f),X.enabled===!0&&X.isPresenting===!0){const at=M.xr.getDepthSensingMesh();at!==null&&ar(at,F,-1/0,M.sortObjects)}ar(b,F,0,M.sortObjects),f.finish(),M.sortObjects===!0&&f.sort(tt,Z),xt=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,xt&&It.addToRenderList(f,b),this.info.render.frame++,Q===!0&&lt.beginShadows();const V=d.state.shadowsArray;yt.render(V,b,F),Q===!0&&lt.endShadows(),this.info.autoReset===!0&&this.info.reset();const G=f.opaque,O=f.transmissive;if(d.setupLights(),F.isArrayCamera){const at=F.cameras;if(O.length>0)for(let pt=0,St=at.length;pt<St;pt++){const bt=at[pt];$a(G,O,b,bt)}xt&&It.render(b);for(let pt=0,St=at.length;pt<St;pt++){const bt=at[pt];Ya(f,b,bt,bt.viewport)}}else O.length>0&&$a(G,O,b,F),xt&&It.render(b),Ya(f,b,F);A!==null&&T===0&&(D.updateMultisampleRenderTarget(A),D.updateRenderTargetMipmap(A)),b.isScene===!0&&b.onAfterRender(M,b,F),ce.resetDefaultState(),S=-1,y=null,_.pop(),_.length>0?(d=_[_.length-1],Q===!0&&lt.setGlobalState(M.clippingPlanes,d.state.camera)):d=null,x.pop(),x.length>0?f=x[x.length-1]:f=null};function ar(b,F,V,G){if(b.visible===!1)return;if(b.layers.test(F.layers)){if(b.isGroup)V=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(F);else if(b.isLight)d.pushLight(b),b.castShadow&&d.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||q.intersectsSprite(b)){G&&Rt.setFromMatrixPosition(b.matrixWorld).applyMatrix4(ct);const pt=j.update(b),St=b.material;St.visible&&f.push(b,pt,St,V,Rt.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||q.intersectsObject(b))){const pt=j.update(b),St=b.material;if(G&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Rt.copy(b.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Rt.copy(pt.boundingSphere.center)),Rt.applyMatrix4(b.matrixWorld).applyMatrix4(ct)),Array.isArray(St)){const bt=pt.groups;for(let zt=0,Bt=bt.length;zt<Bt;zt++){const Dt=bt[zt],Zt=St[Dt.materialIndex];Zt&&Zt.visible&&f.push(b,pt,Zt,V,Rt.z,Dt)}}else St.visible&&f.push(b,pt,St,V,Rt.z,null)}}const at=b.children;for(let pt=0,St=at.length;pt<St;pt++)ar(at[pt],F,V,G)}function Ya(b,F,V,G){const O=b.opaque,at=b.transmissive,pt=b.transparent;d.setupLightsView(V),Q===!0&&lt.setGlobalState(M.clippingPlanes,V),G&&Mt.viewport(P.copy(G)),O.length>0&&hs(O,F,V),at.length>0&&hs(at,F,V),pt.length>0&&hs(pt,F,V),Mt.buffers.depth.setTest(!0),Mt.buffers.depth.setMask(!0),Mt.buffers.color.setMask(!0),Mt.setPolygonOffset(!1)}function $a(b,F,V,G){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[G.id]===void 0&&(d.state.transmissionRenderTarget[G.id]=new Ye(1,1,{generateMipmaps:!0,type:Ct.has("EXT_color_buffer_half_float")||Ct.has("EXT_color_buffer_float")?un:Cn,minFilter:Ee,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ee.workingColorSpace}));const at=d.state.transmissionRenderTarget[G.id],pt=G.viewport||P;at.setSize(pt.z*M.transmissionResolutionScale,pt.w*M.transmissionResolutionScale);const St=M.getRenderTarget();M.setRenderTarget(at),M.getClearColor(z),H=M.getClearAlpha(),H<1&&M.setClearColor(16777215,.5),M.clear(),xt&&It.render(V);const bt=M.toneMapping;M.toneMapping=Tn;const zt=G.viewport;if(G.viewport!==void 0&&(G.viewport=void 0),d.setupLightsView(G),Q===!0&&lt.setGlobalState(M.clippingPlanes,G),hs(b,V,G),D.updateMultisampleRenderTarget(at),D.updateRenderTargetMipmap(at),Ct.has("WEBGL_multisampled_render_to_texture")===!1){let Bt=!1;for(let Dt=0,Zt=F.length;Dt<Zt;Dt++){const re=F[Dt],ye=re.object,xe=re.geometry,te=re.material,Nt=re.group;if(te.side===Be&&ye.layers.test(G.layers)){const Pe=te.side;te.side=Le,te.needsUpdate=!0,ja(ye,V,G,xe,te,Nt),te.side=Pe,te.needsUpdate=!0,Bt=!0}}Bt===!0&&(D.updateMultisampleRenderTarget(at),D.updateRenderTargetMipmap(at))}M.setRenderTarget(St),M.setClearColor(z,H),zt!==void 0&&(G.viewport=zt),M.toneMapping=bt}function hs(b,F,V){const G=F.isScene===!0?F.overrideMaterial:null;for(let O=0,at=b.length;O<at;O++){const pt=b[O],St=pt.object,bt=pt.geometry,zt=G===null?pt.material:G,Bt=pt.group;St.layers.test(V.layers)&&ja(St,F,V,bt,zt,Bt)}}function ja(b,F,V,G,O,at){b.onBeforeRender(M,F,V,G,O,at),b.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),O.onBeforeRender(M,F,V,G,b,at),O.transparent===!0&&O.side===Be&&O.forceSinglePass===!1?(O.side=Le,O.needsUpdate=!0,M.renderBufferDirect(V,F,G,O,b,at),O.side=kn,O.needsUpdate=!0,M.renderBufferDirect(V,F,G,O,b,at),O.side=Be):M.renderBufferDirect(V,F,G,O,b,at),b.onAfterRender(M,F,V,G,O,at)}function us(b,F,V){F.isScene!==!0&&(F=Xt);const G=dt.get(b),O=d.state.lights,at=d.state.shadowsArray,pt=O.state.version,St=Et.getParameters(b,O.state,at,F,V),bt=Et.getProgramCacheKey(St);let zt=G.programs;G.environment=b.isMeshStandardMaterial?F.environment:null,G.fog=F.fog,G.envMap=(b.isMeshStandardMaterial?k:w).get(b.envMap||G.environment),G.envMapRotation=G.environment!==null&&b.envMap===null?F.environmentRotation:b.envMapRotation,zt===void 0&&(b.addEventListener("dispose",Vt),zt=new Map,G.programs=zt);let Bt=zt.get(bt);if(Bt!==void 0){if(G.currentProgram===Bt&&G.lightsStateVersion===pt)return Za(b,St),Bt}else St.uniforms=Et.getUniforms(b),b.onBeforeCompile(St,M),Bt=Et.acquireProgram(St,bt),zt.set(bt,Bt),G.uniforms=St.uniforms;const Dt=G.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Dt.clippingPlanes=lt.uniform),Za(b,St),G.needsLights=Zl(b),G.lightsStateVersion=pt,G.needsLights&&(Dt.ambientLightColor.value=O.state.ambient,Dt.lightProbe.value=O.state.probe,Dt.directionalLights.value=O.state.directional,Dt.directionalLightShadows.value=O.state.directionalShadow,Dt.spotLights.value=O.state.spot,Dt.spotLightShadows.value=O.state.spotShadow,Dt.rectAreaLights.value=O.state.rectArea,Dt.ltc_1.value=O.state.rectAreaLTC1,Dt.ltc_2.value=O.state.rectAreaLTC2,Dt.pointLights.value=O.state.point,Dt.pointLightShadows.value=O.state.pointShadow,Dt.hemisphereLights.value=O.state.hemi,Dt.directionalShadowMap.value=O.state.directionalShadowMap,Dt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Dt.spotShadowMap.value=O.state.spotShadowMap,Dt.spotLightMatrix.value=O.state.spotLightMatrix,Dt.spotLightMap.value=O.state.spotLightMap,Dt.pointShadowMap.value=O.state.pointShadowMap,Dt.pointShadowMatrix.value=O.state.pointShadowMatrix),G.currentProgram=Bt,G.uniformsList=null,Bt}function Ka(b){if(b.uniformsList===null){const F=b.currentProgram.getUniforms();b.uniformsList=qs.seqWithValue(F.seq,b.uniforms)}return b.uniformsList}function Za(b,F){const V=dt.get(b);V.outputColorSpace=F.outputColorSpace,V.batching=F.batching,V.batchingColor=F.batchingColor,V.instancing=F.instancing,V.instancingColor=F.instancingColor,V.instancingMorph=F.instancingMorph,V.skinning=F.skinning,V.morphTargets=F.morphTargets,V.morphNormals=F.morphNormals,V.morphColors=F.morphColors,V.morphTargetsCount=F.morphTargetsCount,V.numClippingPlanes=F.numClippingPlanes,V.numIntersection=F.numClipIntersection,V.vertexAlphas=F.vertexAlphas,V.vertexTangents=F.vertexTangents,V.toneMapping=F.toneMapping}function jl(b,F,V,G,O){F.isScene!==!0&&(F=Xt),D.resetTextureUnits();const at=F.fog,pt=G.isMeshStandardMaterial?F.environment:null,St=A===null?M.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:ni,bt=(G.isMeshStandardMaterial?k:w).get(G.envMap||pt),zt=G.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Bt=!!V.attributes.tangent&&(!!G.normalMap||G.anisotropy>0),Dt=!!V.morphAttributes.position,Zt=!!V.morphAttributes.normal,re=!!V.morphAttributes.color;let ye=Tn;G.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(ye=M.toneMapping);const xe=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,te=xe!==void 0?xe.length:0,Nt=dt.get(G),Pe=d.state.lights;if(Q===!0&&(rt===!0||b!==y)){const Ge=b===y&&G.id===S;lt.setState(G,b,Ge)}let ae=!1;G.version===Nt.__version?(Nt.needsLights&&Nt.lightsStateVersion!==Pe.state.version||Nt.outputColorSpace!==St||O.isBatchedMesh&&Nt.batching===!1||!O.isBatchedMesh&&Nt.batching===!0||O.isBatchedMesh&&Nt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Nt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Nt.instancing===!1||!O.isInstancedMesh&&Nt.instancing===!0||O.isSkinnedMesh&&Nt.skinning===!1||!O.isSkinnedMesh&&Nt.skinning===!0||O.isInstancedMesh&&Nt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Nt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Nt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Nt.instancingMorph===!1&&O.morphTexture!==null||Nt.envMap!==bt||G.fog===!0&&Nt.fog!==at||Nt.numClippingPlanes!==void 0&&(Nt.numClippingPlanes!==lt.numPlanes||Nt.numIntersection!==lt.numIntersection)||Nt.vertexAlphas!==zt||Nt.vertexTangents!==Bt||Nt.morphTargets!==Dt||Nt.morphNormals!==Zt||Nt.morphColors!==re||Nt.toneMapping!==ye||Nt.morphTargetsCount!==te)&&(ae=!0):(ae=!0,Nt.__version=G.version);let an=Nt.currentProgram;ae===!0&&(an=us(G,F,O));let ri=!1,je=!1,Hi=!1;const ge=an.getUniforms(),tn=Nt.uniforms;if(Mt.useProgram(an.program)&&(ri=!0,je=!0,Hi=!0),G.id!==S&&(S=G.id,je=!0),ri||y!==b){Mt.buffers.depth.getReversed()?(nt.copy(b.projectionMatrix),rh(nt),ah(nt),ge.setValue(L,"projectionMatrix",nt)):ge.setValue(L,"projectionMatrix",b.projectionMatrix),ge.setValue(L,"viewMatrix",b.matrixWorldInverse);const qe=ge.map.cameraPosition;qe!==void 0&&qe.setValue(L,_t.setFromMatrixPosition(b.matrixWorld)),Lt.logarithmicDepthBuffer&&ge.setValue(L,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(G.isMeshPhongMaterial||G.isMeshToonMaterial||G.isMeshLambertMaterial||G.isMeshBasicMaterial||G.isMeshStandardMaterial||G.isShaderMaterial)&&ge.setValue(L,"isOrthographic",b.isOrthographicCamera===!0),y!==b&&(y=b,je=!0,Hi=!0)}if(O.isSkinnedMesh){ge.setOptional(L,O,"bindMatrix"),ge.setOptional(L,O,"bindMatrixInverse");const Ge=O.skeleton;Ge&&(Ge.boneTexture===null&&Ge.computeBoneTexture(),ge.setValue(L,"boneTexture",Ge.boneTexture,D))}O.isBatchedMesh&&(ge.setOptional(L,O,"batchingTexture"),ge.setValue(L,"batchingTexture",O._matricesTexture,D),ge.setOptional(L,O,"batchingIdTexture"),ge.setValue(L,"batchingIdTexture",O._indirectTexture,D),ge.setOptional(L,O,"batchingColorTexture"),O._colorsTexture!==null&&ge.setValue(L,"batchingColorTexture",O._colorsTexture,D));const en=V.morphAttributes;if((en.position!==void 0||en.normal!==void 0||en.color!==void 0)&&Ut.update(O,V,an),(je||Nt.receiveShadow!==O.receiveShadow)&&(Nt.receiveShadow=O.receiveShadow,ge.setValue(L,"receiveShadow",O.receiveShadow)),G.isMeshGouraudMaterial&&G.envMap!==null&&(tn.envMap.value=bt,tn.flipEnvMap.value=bt.isCubeTexture&&bt.isRenderTargetTexture===!1?-1:1),G.isMeshStandardMaterial&&G.envMap===null&&F.environment!==null&&(tn.envMapIntensity.value=F.environmentIntensity),je&&(ge.setValue(L,"toneMappingExposure",M.toneMappingExposure),Nt.needsLights&&Kl(tn,Hi),at&&G.fog===!0&&ht.refreshFogUniforms(tn,at),ht.refreshMaterialUniforms(tn,G,B,J,d.state.transmissionRenderTarget[b.id]),qs.upload(L,Ka(Nt),tn,D)),G.isShaderMaterial&&G.uniformsNeedUpdate===!0&&(qs.upload(L,Ka(Nt),tn,D),G.uniformsNeedUpdate=!1),G.isSpriteMaterial&&ge.setValue(L,"center",O.center),ge.setValue(L,"modelViewMatrix",O.modelViewMatrix),ge.setValue(L,"normalMatrix",O.normalMatrix),ge.setValue(L,"modelMatrix",O.matrixWorld),G.isShaderMaterial||G.isRawShaderMaterial){const Ge=G.uniformsGroups;for(let qe=0,or=Ge.length;qe<or;qe++){const Hn=Ge[qe];N.update(Hn,an),N.bind(Hn,an)}}return an}function Kl(b,F){b.ambientLightColor.needsUpdate=F,b.lightProbe.needsUpdate=F,b.directionalLights.needsUpdate=F,b.directionalLightShadows.needsUpdate=F,b.pointLights.needsUpdate=F,b.pointLightShadows.needsUpdate=F,b.spotLights.needsUpdate=F,b.spotLightShadows.needsUpdate=F,b.rectAreaLights.needsUpdate=F,b.hemisphereLights.needsUpdate=F}function Zl(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(b,F,V){dt.get(b.texture).__webglTexture=F,dt.get(b.depthTexture).__webglTexture=V;const G=dt.get(b);G.__hasExternalTextures=!0,G.__autoAllocateDepthBuffer=V===void 0,G.__autoAllocateDepthBuffer||Ct.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),G.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,F){const V=dt.get(b);V.__webglFramebuffer=F,V.__useDefaultFramebuffer=F===void 0};const Ql=L.createFramebuffer();this.setRenderTarget=function(b,F=0,V=0){A=b,E=F,T=V;let G=!0,O=null,at=!1,pt=!1;if(b){const bt=dt.get(b);if(bt.__useDefaultFramebuffer!==void 0)Mt.bindFramebuffer(L.FRAMEBUFFER,null),G=!1;else if(bt.__webglFramebuffer===void 0)D.setupRenderTarget(b);else if(bt.__hasExternalTextures)D.rebindTextures(b,dt.get(b.texture).__webglTexture,dt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const Dt=b.depthTexture;if(bt.__boundDepthTexture!==Dt){if(Dt!==null&&dt.has(Dt)&&(b.width!==Dt.image.width||b.height!==Dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");D.setupDepthRenderbuffer(b)}}const zt=b.texture;(zt.isData3DTexture||zt.isDataArrayTexture||zt.isCompressedArrayTexture)&&(pt=!0);const Bt=dt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Bt[F])?O=Bt[F][V]:O=Bt[F],at=!0):b.samples>0&&D.useMultisampledRTT(b)===!1?O=dt.get(b).__webglMultisampledFramebuffer:Array.isArray(Bt)?O=Bt[V]:O=Bt,P.copy(b.viewport),U.copy(b.scissor),I=b.scissorTest}else P.copy(st).multiplyScalar(B).floor(),U.copy(At).multiplyScalar(B).floor(),I=Ot;if(V!==0&&(O=Ql),Mt.bindFramebuffer(L.FRAMEBUFFER,O)&&G&&Mt.drawBuffers(b,O),Mt.viewport(P),Mt.scissor(U),Mt.setScissorTest(I),at){const bt=dt.get(b.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+F,bt.__webglTexture,V)}else if(pt){const bt=dt.get(b.texture),zt=F;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,bt.__webglTexture,V,zt)}else if(b!==null&&V!==0){const bt=dt.get(b.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,bt.__webglTexture,V)}S=-1},this.readRenderTargetPixels=function(b,F,V,G,O,at,pt){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let St=dt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&pt!==void 0&&(St=St[pt]),St){Mt.bindFramebuffer(L.FRAMEBUFFER,St);try{const bt=b.texture,zt=bt.format,Bt=bt.type;if(!Lt.textureFormatReadable(zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Lt.textureTypeReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=b.width-G&&V>=0&&V<=b.height-O&&L.readPixels(F,V,G,O,kt.convert(zt),kt.convert(Bt),at)}finally{const bt=A!==null?dt.get(A).__webglFramebuffer:null;Mt.bindFramebuffer(L.FRAMEBUFFER,bt)}}},this.readRenderTargetPixelsAsync=async function(b,F,V,G,O,at,pt){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let St=dt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&pt!==void 0&&(St=St[pt]),St){const bt=b.texture,zt=bt.format,Bt=bt.type;if(!Lt.textureFormatReadable(zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Lt.textureTypeReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=b.width-G&&V>=0&&V<=b.height-O){Mt.bindFramebuffer(L.FRAMEBUFFER,St);const Dt=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Dt),L.bufferData(L.PIXEL_PACK_BUFFER,at.byteLength,L.STREAM_READ),L.readPixels(F,V,G,O,kt.convert(zt),kt.convert(Bt),0);const Zt=A!==null?dt.get(A).__webglFramebuffer:null;Mt.bindFramebuffer(L.FRAMEBUFFER,Zt);const re=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await sh(L,re,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Dt),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,at),L.deleteBuffer(Dt),L.deleteSync(re),at}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(b,F=null,V=0){b.isTexture!==!0&&(Ei("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,b=arguments[1]);const G=Math.pow(2,-V),O=Math.floor(b.image.width*G),at=Math.floor(b.image.height*G),pt=F!==null?F.x:0,St=F!==null?F.y:0;D.setTexture2D(b,0),L.copyTexSubImage2D(L.TEXTURE_2D,V,0,0,pt,St,O,at),Mt.unbindTexture()};const Jl=L.createFramebuffer(),tc=L.createFramebuffer();this.copyTextureToTexture=function(b,F,V=null,G=null,O=0,at=null){b.isTexture!==!0&&(Ei("WebGLRenderer: copyTextureToTexture function signature has changed."),G=arguments[0]||null,b=arguments[1],F=arguments[2],at=arguments[3]||0,V=null),at===null&&(O!==0?(Ei("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),at=O,O=0):at=0);let pt,St,bt,zt,Bt,Dt,Zt,re,ye;const xe=b.isCompressedTexture?b.mipmaps[at]:b.image;if(V!==null)pt=V.max.x-V.min.x,St=V.max.y-V.min.y,bt=V.isBox3?V.max.z-V.min.z:1,zt=V.min.x,Bt=V.min.y,Dt=V.isBox3?V.min.z:0;else{const en=Math.pow(2,-O);pt=Math.floor(xe.width*en),St=Math.floor(xe.height*en),b.isDataArrayTexture?bt=xe.depth:b.isData3DTexture?bt=Math.floor(xe.depth*en):bt=1,zt=0,Bt=0,Dt=0}G!==null?(Zt=G.x,re=G.y,ye=G.z):(Zt=0,re=0,ye=0);const te=kt.convert(F.format),Nt=kt.convert(F.type);let Pe;F.isData3DTexture?(D.setTexture3D(F,0),Pe=L.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(D.setTexture2DArray(F,0),Pe=L.TEXTURE_2D_ARRAY):(D.setTexture2D(F,0),Pe=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,F.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,F.unpackAlignment);const ae=L.getParameter(L.UNPACK_ROW_LENGTH),an=L.getParameter(L.UNPACK_IMAGE_HEIGHT),ri=L.getParameter(L.UNPACK_SKIP_PIXELS),je=L.getParameter(L.UNPACK_SKIP_ROWS),Hi=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,xe.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,xe.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,zt),L.pixelStorei(L.UNPACK_SKIP_ROWS,Bt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Dt);const ge=b.isDataArrayTexture||b.isData3DTexture,tn=F.isDataArrayTexture||F.isData3DTexture;if(b.isDepthTexture){const en=dt.get(b),Ge=dt.get(F),qe=dt.get(en.__renderTarget),or=dt.get(Ge.__renderTarget);Mt.bindFramebuffer(L.READ_FRAMEBUFFER,qe.__webglFramebuffer),Mt.bindFramebuffer(L.DRAW_FRAMEBUFFER,or.__webglFramebuffer);for(let Hn=0;Hn<bt;Hn++)ge&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,dt.get(b).__webglTexture,O,Dt+Hn),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,dt.get(F).__webglTexture,at,ye+Hn)),L.blitFramebuffer(zt,Bt,pt,St,Zt,re,pt,St,L.DEPTH_BUFFER_BIT,L.NEAREST);Mt.bindFramebuffer(L.READ_FRAMEBUFFER,null),Mt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(O!==0||b.isRenderTargetTexture||dt.has(b)){const en=dt.get(b),Ge=dt.get(F);Mt.bindFramebuffer(L.READ_FRAMEBUFFER,Jl),Mt.bindFramebuffer(L.DRAW_FRAMEBUFFER,tc);for(let qe=0;qe<bt;qe++)ge?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,en.__webglTexture,O,Dt+qe):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,en.__webglTexture,O),tn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ge.__webglTexture,at,ye+qe):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Ge.__webglTexture,at),O!==0?L.blitFramebuffer(zt,Bt,pt,St,Zt,re,pt,St,L.COLOR_BUFFER_BIT,L.NEAREST):tn?L.copyTexSubImage3D(Pe,at,Zt,re,ye+qe,zt,Bt,pt,St):L.copyTexSubImage2D(Pe,at,Zt,re,zt,Bt,pt,St);Mt.bindFramebuffer(L.READ_FRAMEBUFFER,null),Mt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else tn?b.isDataTexture||b.isData3DTexture?L.texSubImage3D(Pe,at,Zt,re,ye,pt,St,bt,te,Nt,xe.data):F.isCompressedArrayTexture?L.compressedTexSubImage3D(Pe,at,Zt,re,ye,pt,St,bt,te,xe.data):L.texSubImage3D(Pe,at,Zt,re,ye,pt,St,bt,te,Nt,xe):b.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,at,Zt,re,pt,St,te,Nt,xe.data):b.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,at,Zt,re,xe.width,xe.height,te,xe.data):L.texSubImage2D(L.TEXTURE_2D,at,Zt,re,pt,St,te,Nt,xe);L.pixelStorei(L.UNPACK_ROW_LENGTH,ae),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,an),L.pixelStorei(L.UNPACK_SKIP_PIXELS,ri),L.pixelStorei(L.UNPACK_SKIP_ROWS,je),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Hi),at===0&&F.generateMipmaps&&L.generateMipmap(Pe),Mt.unbindTexture()},this.copyTextureToTexture3D=function(b,F,V=null,G=null,O=0){return b.isTexture!==!0&&(Ei("WebGLRenderer: copyTextureToTexture3D function signature has changed."),V=arguments[0]||null,G=arguments[1]||null,b=arguments[2],F=arguments[3],O=arguments[4]||0),Ei('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(b,F,V,G,O)},this.initRenderTarget=function(b){dt.get(b).__webglFramebuffer===void 0&&D.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?D.setTextureCube(b,0):b.isData3DTexture?D.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?D.setTexture2DArray(b,0):D.setTexture2D(b,0),Mt.unbindTexture()},this.resetState=function(){E=0,T=0,A=null,Mt.reset(),ce.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=ee._getDrawingBufferColorSpace(t),e.unpackColorSpace=ee._getUnpackColorSpace()}}function ti(s){let t=s>>>0;return function(){t|=0,t=t+1831565813|0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function $(s,t,e){return s<t?t:s>e?e:s}function Yt(s,t,e){return s+(t-s)*e}function oe(s,t,e){const n=$((e-s)/(t-s),0,1);return n*n*(3-2*n)}function rl(s,t,e){const n=$((e-s)/(t-s),0,1);return n*n*n*(n*(n*6-15)+10)}function Bn(s,t,e){let n=Math.imul(s,374761393)+Math.imul(t,668265263)+Math.imul(e,1442695041);return n=n^n>>>13|0,n=Math.imul(n,1274126177),n=n^n>>>16,(n&2147483647)/1073741823-1}function Br(s,t,e){let n=Math.imul(s,374761393)+Math.imul(t,668265263)+Math.imul(e,1442695041);return n=n^n>>>13|0,n=Math.imul(n,1274126177),n=(n^n>>>16)>>>0,n/4294967295}function Wl(s,t,e=1337){const n=Math.floor(s),i=Math.floor(t),r=s-n,a=t-i,o=r*r*(3-2*r),l=a*a*(3-2*a),c=Bn(n,i,e),h=Bn(n+1,i,e),u=Bn(n,i+1,e),m=Bn(n+1,i+1,e);return Yt(Yt(c,h,o),Yt(u,m,o),l)}function Tm(s,t,e,n,i=42){const r=Math.floor(s),a=Math.floor(t),o=s-r,l=t-a,c=o*o*(3-2*o),h=l*l*(3-2*l),u=(r%e+e)%e,m=(u+1)%e,p=(a%n+n)%n,g=(p+1)%n,v=Bn(u,p,i),f=Bn(m,p,i),d=Bn(u,g,i),x=Bn(m,g,i);return Yt(Yt(v,f,c),Yt(d,x,c),h)}function be(s,t,e,n,i=42,r=.5){let a=0,o=.5,l=0,c=e;for(let h=0;h<n;h++)a+=o*Tm(s*c,t*c,c,c,i+h*97),l+=o,o*=r,c*=2;return a/l}function ts(s,t,e=5,n=1337,i=2.02,r=.5){let a=0,o=.5,l=1,c=0;for(let h=0;h<e;h++)a+=o*Wl(s*l,t*l,n+h*131),c+=o,o*=r,l*=i;return a/c}function al(s,t,e=4,n=9001,i=2.1,r=.52){let a=0,o=.5,l=1,c=1,h=0;for(let u=0;u<e;u++){let m=1-Math.abs(Wl(s*l,t*l,n+u*211));m=m*m*c,c=$(m*1.8,.25,1),a+=m*o,h+=o,o*=r,l*=i}return a/h}function zi(s,t,e,n=555){const i=s*e,r=t*e,a=Math.floor(i),o=Math.floor(r);let l=10,c=10,h=0;for(let u=-1;u<=1;u++)for(let m=-1;m<=1;m++){const p=((a+m)%e+e)%e,g=((o+u)%e+e)%e,v=Br(p,g,n),f=Br(p,g,n+7919),d=a+m+v,x=o+u+f,_=Math.hypot(d-i,x-r);_<l?(c=l,l=_,h=Br(p,g,n+3571)):_<c&&(c=_)}return{f1:l,f2:c,edge:c-l,cellId:h}}function fe(s,t=1,e=1,n=!1,i=8){return s.wrapS=Ii,s.wrapT=Ii,s.repeat.set(t,e),s.anisotropy=i,n&&(s.colorSpace=De),s.needsUpdate=!0,s}function mn(s,t,e){const n=new Uint8Array(t*t*4);for(let r=0;r<t;r++){const a=(r-1+t)%t,o=(r+1)%t;for(let l=0;l<t;l++){const c=(l-1+t)%t,h=(l+1)%t,u=s[a*t+c],m=s[a*t+l],p=s[a*t+h],g=s[r*t+c],v=s[r*t+h],f=s[o*t+c],d=s[o*t+l],x=s[o*t+h],_=(p+2*v+x-(u+2*g+f))*e,M=(f+2*d+x-(u+2*m+p))*e,R=1,E=1/Math.hypot(_,M,R),T=(r*t+l)*4;n[T]=Math.round((-_*E*.5+.5)*255),n[T+1]=Math.round((-M*E*.5+.5)*255),n[T+2]=Math.round((R*E*.5+.5)*255),n[T+3]=255}}const i=new Je(n,t,t,ve);return i.generateMipmaps=!0,i.minFilter=Ee,i.magFilter=ke,i}function Vn(s,t){const e=new Uint8Array(t*t*4);for(let i=0;i<t*t;i++){const r=Math.round($(s[i],0,1)*255),a=i*4;e[a]=r,e[a+1]=r,e[a+2]=r,e[a+3]=255}const n=new Je(e,t,t,ve);return n.generateMipmaps=!0,n.minFilter=Ee,n.magFilter=ke,n}function Am(s){const e=new Float32Array(262144),n=new Float32Array(512*512),i=new Uint8Array(512*512*4),r=ti(202614),a=[];for(let p=0;p<65;p++)a.push({u:r(),v:r(),r:.012+Math.pow(r(),2.2)*.065,depth:.14+r()*.25});for(let p=0;p<512;p++){const g=p/512;for(let v=0;v<512;v++){const f=v/512,d=be(f,g,4,4,101,.55),x=be(f,g,32,3,409,.52),_=zi(f,g,24,711);let M=.5+d*.22+x*.11+(1-$(_.f1*2.2,0,1))*.05,R=0;for(let S=0;S<a.length;S++){const y=a[S];let P=f-y.u,U=g-y.v;P>.5&&(P-=1),P<-.5&&(P+=1),U>.5&&(U-=1),U<-.5&&(U+=1);const I=Math.hypot(P,U)/y.r;if(I<1.55){if(I<1){const H=(1-I*I)*y.depth;M-=H}const z=Math.exp(-Math.pow((I-1.02)/.24,2))*y.depth*.34;M+=z,R+=z*.85}}const E=p*512+v;e[E]=$(M,0,1);const T=$(.46+d*.11+x*.06+R*.18-(.5-M)*.12,.26,.72),A=E*4;i[A]=Math.round(T*246),i[A+1]=Math.round(T*245),i[A+2]=Math.round(T*241),i[A+3]=255,n[E]=$(.91-x*.04+(.5-M)*.06,.84,.99)}}const o=new Je(i,512,512,ve);o.generateMipmaps=!0,o.minFilter=Ee,o.magFilter=ke;const l=mn(e,512,2.35),c=Vn(n,512),h=256,u=new Float32Array(h*h);for(let p=0;p<h;p++){const g=p/h;for(let v=0;v<h;v++){const f=v/h,d=be(f,g,16,4,8821,.58),x=zi(f,g,36,991);u[p*h+v]=$(.5+d*.32+oe(.18,0,x.f1)*.18,0,1)}}const m=fe(mn(u,h,1.9),1,1,!1,s);return{set:{map:fe(o,1,1,!0,s),normalMap:fe(l,1,1,!1,s),roughnessMap:fe(c,1,1,!1,s)},detailNormal:m}}function Rm(s){const e=new Float32Array(262144),n=new Float32Array(512*512),i=new Uint8Array(512*512*4);for(let a=0;a<512;a++){const o=a/512;for(let l=0;l<512;l++){const c=l/512,h=zi(c,o,7,303),u=zi(c,o,18,607),m=be(c,o,12,4,909,.56),p=oe(0,.09,h.edge),g=oe(0,.07,u.edge),v=.35+h.cellId*.25+(1-h.f1)*.25,f=$(v*(.55+.45*p)*(.82+.18*g)+m*.12,0,1),d=a*512+l;e[d]=f;const x=$(.24+h.cellId*.16+m*.09,.12,.56)*(.45+.55*p),_=m>.38?.08:0,M=d*4;i[M]=Math.round($(x+_,0,1)*238),i[M+1]=Math.round($(x+_,0,1)*240),i[M+2]=Math.round($(x+_*1.15,0,1)*246),i[M+3]=255,n[d]=$(.88-(1-p)*-.09-_*2.5+m*.06,.68,.97)}}const r=new Je(i,512,512,ve);return r.generateMipmaps=!0,r.minFilter=Ee,{map:fe(r,1,1,!0,s),normalMap:fe(mn(e,512,3.2),1,1,!1,s),roughnessMap:fe(Vn(n,512),1,1,!1,s)}}function Cm(s){const e=new Float32Array(65536),n=new Uint8Array(256*256*4),i=new Uint8Array(256*256*4);for(let o=0;o<256;o++){const l=o/256;for(let c=0;c<256;c++){const h=c/256,u=Math.abs(h-.5)*2,m=be(h,l,12,3,515,.5),p=1-oe(.68,.84,u),g=Math.exp(-Math.pow((u-.84)/.1,2)),v=(l*6+u*.95)%1,f=oe(.18,.34,v)*(1-oe(.56,.72,v)),d=oe(.03,.09,u),x=p*(.28+.35*f*d),_=$(.52-x+g*.28+m*.06,0,1),M=o*256+c;e[M]=_;const R=Yt(.5,.26,p)+g*.09-f*p*.06+m*.04,E=Math.round($(R,.12,.68)*245),T=M*4;n[T]=E,n[T+1]=E,n[T+2]=Math.round(E*.99),n[T+3]=255;const A=$((1-oe(.84,.99,u))*(.86+m*.14),0,1),S=Math.round(A*255);i[T]=S,i[T+1]=S,i[T+2]=S,i[T+3]=255}}const r=new Je(n,256,256,ve);r.generateMipmaps=!0,r.minFilter=Ee;const a=new Je(i,256,256,ve);return a.generateMipmaps=!0,a.minFilter=Ee,{map:fe(r,1,1,!0,s),normalMap:fe(mn(e,256,4.2),1,1,!1,s),alphaMap:fe(a,1,1,!1,s)}}function Pm(s){const e=new Float32Array(262144),n=new Float32Array(512*512),i=new Uint8Array(512*512*4);for(let a=0;a<512;a++){const o=a/512;for(let l=0;l<512;l++){const c=l/512,h=be(c*.25,o*4,8,3,141,.5),u=be(c,o,6,3,277,.5),m=c*2%1,p=o*2%1,g=Math.min(m,1-m,p,1-p),v=oe(.008,.022,g),f=m*8%1-.5,d=p*8%1-.5,x=g>.03&&g<.085,_=Math.hypot(f,d),M=x?oe(.24,.08,_)*.25:0;let R=0;if(c>.14&&c<.38&&o>.14&&o<.36){const P=o*40%1;R=P>.35&&P<.65?-.22:0}const E=$(.55*v+.15+M+R+h*.03,0,1),T=a*512+l;e[T]=E;const A=.68+.32*v,S=$((.8+h*.03-Math.max(0,u)*.08)*A,.25,.92),y=T*4;i[y]=Math.round(S*246),i[y+1]=Math.round(S*247),i[y+2]=Math.round(S*250),i[y+3]=255,n[T]=$(.27+(1-v)*.42+Math.max(0,u)*.22+h*.05,.16,.85)}}const r=new Je(i,512,512,ve);return r.generateMipmaps=!0,r.minFilter=Ee,{map:fe(r,1,1,!0,s),normalMap:fe(mn(e,512,2.5),1,1,!1,s),roughnessMap:fe(Vn(n,512),1,1,!1,s)}}function Dm(s){const e=new Float32Array(65536),n=new Float32Array(256*256),i=new Uint8Array(256*256*4);for(let a=0;a<256;a++){const o=a/256;for(let l=0;l<256;l++){const c=l/256,h=zi(c,o,9,444),u=zi(c,o,20,888),m=be(c,o,14,3,212,.5),p=$(.45+(1-h.f1)*.34+u.edge*.22+m*.08,0,1),g=a*256+l;e[g]=p;const v=.84+h.cellId*.16,f=g*4;i[f]=Math.round($(.95*v,0,1)*255),i[f+1]=Math.round($(.7*v,0,1)*255),i[f+2]=Math.round($(.18*v,0,1)*255),i[f+3]=255,n[g]=$(.19+(1-oe(0,.1,h.edge))*.16+m*.05,.12,.42)}}const r=new Je(i,256,256,ve);return r.generateMipmaps=!0,r.minFilter=Ee,{map:fe(r,2,2,!0,s),normalMap:fe(mn(e,256,3.6),2,2,!1,s),roughnessMap:fe(Vn(n,256),2,2,!1,s)}}function Lm(s){const e=new Float32Array(262144),n=new Float32Array(512*512),i=new Uint8Array(512*512*4);for(let a=0;a<512;a++){const o=a/512;for(let l=0;l<512;l++){const c=l/512,h=c*6%1,u=o*10%1,p=Math.min(h,1-h,u,1-u)<.045,g=Math.abs(h-.5)<.018||Math.abs(h-.25)<.012||Math.abs(h-.75)<.012,v=u*12%1<.08,f=be(c,o,8,2,333,.5),d=a*512+l;e[d]=p?.32:g?.58:.52;const x=d*4;if(p)i[x]=190,i[x+1]=202,i[x+2]=215,n[d]=.42;else if(g)i[x]=165,i[x+1]=180,i[x+2]=198,n[d]=.22;else{const _=v?10:0;i[x]=$(12+f*10+_,5,45),i[x+1]=$(24+f*14+_,12,65),i[x+2]=$(62+f*22+_*1.4,38,115),n[d]=.08+Math.abs(f)*.04}i[x+3]=255}}const r=new Je(i,512,512,ve);return r.generateMipmaps=!0,r.minFilter=Ee,{map:fe(r,1,1,!0,s),normalMap:fe(mn(e,512,1.8),1,1,!1,s),roughnessMap:fe(Vn(n,512),1,1,!1,s)}}function Im(s){const e=new Float32Array(65536),n=new Float32Array(256*256),i=new Uint8Array(256*256*4);for(let a=0;a<256;a++){const o=a/256;for(let l=0;l<256;l++){const c=l/256,h=Math.abs((c*16+o*16)%1-.5),u=Math.abs((c*16-o*16+16)%1-.5),m=h<.14||u<.14?.52:.24,p=Math.abs(c-.5)*2,g=(o*8+p*.9)%1,v=g>.22&&g<.52&&p>.08&&p<.94?.42:0,f=be(c,o,8,3,622,.5),d=$(m+v,0,1),x=a*256+l;e[x]=d;const _=$(.22+f*.18,.05,.48),M=v>.1?.17:m>.4?.28:.11,R=Math.round(Yt(M,.44,_)*245),E=x*4;i[E]=R,i[E+1]=R,i[E+2]=R,i[E+3]=255,n[x]=$(v>.1?.78:.62+_*.28,.52,.92)}}const r=new Je(i,256,256,ve);return r.generateMipmaps=!0,r.minFilter=Ee,{map:fe(r,1,2,!0,s),normalMap:fe(mn(e,256,3.8),1,2,!1,s),roughnessMap:fe(Vn(n,256),1,2,!1,s)}}function Um(s){const e=new Float32Array(65536),n=new Float32Array(256*256),i=new Uint8Array(256*256*4);for(let a=0;a<256;a++){const o=a/256;for(let l=0;l<256;l++){const c=l/256,h=Math.abs((c*6+o*6)%1-.5),u=Math.abs((c*6-o*6+6)%1-.5),m=Math.min(h,u),p=oe(0,.14,m),g=Math.sin(c*Math.PI*96)*Math.sin(o*Math.PI*96)*.04,v=be(c,o,5,3,742,.5)*.08,f=$(.28+p*.5+g+v,0,1),d=a*256+l;e[d]=f;const x=$(.82+p*.12+v*.3,.65,.96),_=d*4;i[_]=Math.round(x*248),i[_+1]=Math.round(x*244),i[_+2]=Math.round(x*234),i[_+3]=255,n[d]=$(.76-p*.08,.6,.88)}}const r=new Je(i,256,256,ve);return r.generateMipmaps=!0,r.minFilter=Ee,{map:fe(r,2,2,!0,s),normalMap:fe(mn(e,256,2.2),2,2,!1,s),roughnessMap:fe(Vn(n,256),2,2,!1,s)}}function Nm(s){const e=document.createElement("canvas");e.width=512,e.height=512;const n=e.getContext("2d");n.fillStyle="#565a62",n.fillRect(0,0,512,512),n.strokeStyle="rgba(20, 22, 28, 0.55)",n.lineWidth=3;const i=512/8;for(let c=0;c<=8;c++)n.beginPath(),n.moveTo(c*i,0),n.lineTo(c*i,512),n.stroke(),n.beginPath(),n.moveTo(0,c*i),n.lineTo(512,c*i),n.stroke();n.strokeStyle="#d99b26",n.lineWidth=10,n.setLineDash([24,14]),n.beginPath(),n.arc(512/2,512/2,512*.43,0,Math.PI*2),n.stroke(),n.setLineDash([]),n.strokeStyle="rgba(235, 240, 248, 0.72)",n.lineWidth=4,n.beginPath(),n.arc(512/2,512/2,512*.25,0,Math.PI*2),n.stroke(),n.fillStyle="rgba(238, 242, 248, 0.78)",n.font="bold 28px monospace",n.textAlign="center",n.fillText("SELENE-01",512/2,512*.18),n.font="bold 20px monospace",n.fillStyle="#e5a934",n.fillText("ROVER SERVICE BAY",512/2,512*.85);const r=ti(9911);for(let c=0;c<4500;c++){const h=r()*512,u=r()*512,m=r()*.14;n.fillStyle=r()>.5?`rgba(180,182,185,${m})`:`rgba(25,27,32,${m})`,n.fillRect(h,u,2,2)}const a=new ls(e);a.anisotropy=s,a.colorSpace=De;const o=new Float32Array(512*512),l=new Float32Array(512*512);for(let c=0;c<512;c++){const h=c/512;for(let u=0;u<512;u++){const m=u/512,p=m*8%1,g=h*8%1,v=Math.min(p,1-p,g,1-g)<.025?.2:.6,f=be(m,h,16,3,610,.5);o[c*512+u]=$(v+f*.12,0,1),l[c*512+u]=$(.76+f*.12,.58,.92)}}return{map:a,normalMap:fe(mn(o,512,1.9),1,1,!1,s),roughnessMap:fe(Vn(l,512),1,1,!1,s)}}function Fm(s){const n=new Uint8Array(2097152),i=new Uint8Array(1024*512*4),r=new Uint8Array(1024*512*4),a=new Uint8Array(1024*512*4),o=[{lon:.22,lat:.05,rx:.12,ry:.24,w:.44},{lon:.26,lat:.34,rx:.14,ry:.14,w:.36},{lon:.46,lat:.32,rx:.22,ry:.18,w:.44},{lon:.56,lat:-.22,rx:.09,ry:.1,w:.34},{lon:.78,lat:.28,rx:.13,ry:.18,w:.42},{lon:.85,lat:-.14,rx:.09,ry:.2,w:.4}];for(let c=0;c<512;c++){const h=c/512,u=(.5-h)*Math.PI,m=Math.abs(u)/(Math.PI*.5),p=.5-h;for(let g=0;g<1024;g++){const v=g/1024,f=(c*1024+g)*4,d=be(v,h,4,5,1969,.54),x=be(v,h,16,4,1972,.52);let _=-.16;for(let B=0;B<o.length;B++){const tt=o[B];let Z=v-tt.lon;Z>.5&&(Z-=1),Z<-.5&&(Z+=1);const st=p-tt.lat,At=Z*Z/(tt.rx*tt.rx)+st*st/(tt.ry*tt.ry);_+=Math.exp(-At*1.45)*tt.w}const M=_+d*.44+x*.11,R=oe(.76,.88,m+d*.08),E=M>.04;let T=0,A=0,S=0,y=.24,P=0;if(R>.55)T=236,A=242,S=248,y=.72;else if(E){const B=Math.exp(-Math.pow((m-.26)/.14,2)),tt=be(v+.3,h+.15,6,3,2049,.5),Z=$(B*.85-tt*.55,0,1),st=oe(.28,.52,M);let At=Yt(34,178,Z),Ot=Yt(84,148,Z),q=Yt(42,98,Z);At=Yt(At,140,st*.7),Ot=Yt(Ot,134,st*.7),q=Yt(q,128,st*.7);const Q=oe(.42,.56,M);T=Yt(At,232,Q),A=Yt(Ot,236,Q),S=Yt(q,242,Q),y=.86;const rt=oe(.2,.045,M),nt=1-oe(.55,.75,m),ct=be(v,h,32,3,7777,.55);ct>.24&&rt>.2&&(P=$((ct-.24)*3.8*rt*nt,0,1))}else{const B=oe(-.14,.04,M);T=Yt(9,24,B),A=Yt(34,96,B),S=Yt(92,152,B),y=.2}if(R>.02&&R<=.55){const B=oe(.02,.55,R);T=Yt(T,235,B),A=Yt(A,241,B),S=Yt(S,248,B),y=Yt(y,.72,B)}n[f]=Math.round($(T,0,255)),n[f+1]=Math.round($(A,0,255)),n[f+2]=Math.round($(S,0,255)),n[f+3]=255,i[f]=Math.round(P*255),i[f+1]=Math.round(P*195),i[f+2]=Math.round(P*105),i[f+3]=255;const U=Math.round(y*255);r[f]=U,r[f+1]=U,r[f+2]=U,r[f+3]=255;const I=v+be(v,h,4,3,3001,.5)*.08,z=h+be(v+.5,h,4,3,3007,.5)*.06,H=be(I,z,6,5,4123,.56),W=Math.cos(u*3.2)*.07,J=oe(.03,.36,H+W);a[f]=250,a[f+1]=252,a[f+2]=255,a[f+3]=Math.round(J*235)}}const l=(c,h)=>{const u=new Je(c,1024,512,ve);return u.wrapS=Ii,u.wrapT=zn,u.generateMipmaps=!0,u.minFilter=Ee,u.magFilter=ke,u.anisotropy=s,h&&(u.colorSpace=De),u.needsUpdate=!0,u};return{dayMap:l(n,!0),nightMap:l(i,!0),roughnessMap:l(r,!1),cloudsMap:l(a,!0)}}function Om(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d"),n=128/2,i=e.createRadialGradient(n,n,2,n,n,n);i.addColorStop(0,"rgba(225, 224, 220, 0.92)"),i.addColorStop(.32,"rgba(185, 184, 180, 0.58)"),i.addColorStop(.68,"rgba(135, 134, 132, 0.18)"),i.addColorStop(1,"rgba(110, 110, 110, 0.0)"),e.fillStyle=i,e.fillRect(0,0,128,128);const r=ti(8080);for(let o=0;o<240;o++){const l=r()*Math.PI*2,c=Math.sqrt(r())*(n*.72),h=n+Math.cos(l)*c,u=n+Math.sin(l)*c;e.fillStyle=`rgba(240, 238, 232, ${.18*(1-c/n)})`,e.fillRect(h,u,2,2)}const a=new ls(t);return a.colorSpace=De,a}function zm(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d"),n=128/2,i=e.createRadialGradient(n,n,0,n,n,n);i.addColorStop(0,"rgba(255, 255, 255, 1.0)"),i.addColorStop(.22,"rgba(255, 250, 240, 0.65)"),i.addColorStop(.55,"rgba(220, 230, 255, 0.16)"),i.addColorStop(1,"rgba(200, 220, 255, 0.0)"),e.fillStyle=i,e.fillRect(0,0,128,128);const r=new ls(t);return r.colorSpace=De,r}let Bs=null;function Bm(s=8){if(Bs)return Bs;const t=Math.min(s,8),e=Am(t);return Bs={regolith:e.set,regolithDetailNormal:e.detailNormal,rock:Rm(t),tireTrack:Cm(t),metalPanel:Pm(t),goldFoil:Dm(t),solarPanel:Lm(t),tireMesh:Im(t),thermalFabric:Um(t),outpostPad:Nm(t),earth:Fm(t),dustSprite:Om(),softGlowSprite:zm()},Bs}class km{worldSize=1800;worldHalf=900;outerRadius=1480;outpostRadius=36;abyssalCrater;craters=[];colliders=[];group=new ne;terrainMesh;tmpNormal=new C;constructor(t,e){this.abyssalCrater={x:520,z:-560,radius:215,depth:36,rimHeight:21,centralPeak:12.5,ejectaBright:.24,isGiant:!0,name:"Tycho-IX Abyssal Crater"},this.craters.push(this.abyssalCrater);const n=[{x:-135,z:-155,radius:58,depth:11.5,rimHeight:5.5,centralPeak:1.5,ejectaBright:.14},{x:165,z:-120,radius:48,depth:9.5,rimHeight:4.5,centralPeak:0,ejectaBright:.16},{x:55,z:-245,radius:74,depth:15.5,rimHeight:7.2,centralPeak:3,ejectaBright:.18},{x:310,z:75,radius:82,depth:17.5,rimHeight:8.5,centralPeak:3.8,ejectaBright:.2},{x:372,z:122,radius:52,depth:11.5,rimHeight:5.5,centralPeak:0,ejectaBright:.15},{x:-390,z:-80,radius:95,depth:20,rimHeight:10.5,centralPeak:5,ejectaBright:.18},{x:-460,z:180,radius:68,depth:14,rimHeight:6.8,centralPeak:2,ejectaBright:.12},{x:-70,z:540,radius:135,depth:25,rimHeight:13.5,centralPeak:7.5,ejectaBright:.22},{x:115,z:470,radius:64,depth:13.5,rimHeight:6.4,centralPeak:0,ejectaBright:.17},{x:360,z:-420,radius:62,depth:13,rimHeight:6.2,centralPeak:0,ejectaBright:.16},{x:640,z:-340,radius:78,depth:16,rimHeight:7.8,centralPeak:2.8,ejectaBright:.18},{x:240,z:-610,radius:88,depth:18,rimHeight:9,centralPeak:4,ejectaBright:.15}];this.craters.push(...n);const i=ti(19690720);for(let r=0;r<44;r++){const a=i()*Math.PI*2,o=92+i()*780,l=Math.cos(a)*o,c=Math.sin(a)*o,h=18+Math.pow(i(),1.7)*52;Math.hypot(l,c)<h+this.outpostRadius+16||Math.hypot(l-this.abyssalCrater.x,c-this.abyssalCrater.z)<85||this.craters.push({x:l,z:c,radius:h,depth:h*(.16+i()*.08),rimHeight:h*(.075+i()*.045),centralPeak:h>44?h*.045:0,ejectaBright:i()*.15})}for(let r=0;r<95;r++){const a=i()*Math.PI*2,o=58+i()*820,l=Math.cos(a)*o,c=Math.sin(a)*o,h=5+i()*14;Math.hypot(l,c)<h+this.outpostRadius+8||this.craters.push({x:l,z:c,radius:h,depth:h*(.19+i()*.09),rimHeight:h*(.07+i()*.04),centralPeak:0,ejectaBright:i()*.12})}this.buildTerrainMesh(t,e),this.buildHorizonRing(t),this.buildScatteredRocks(t)}evaluateRaw(t,e){const n=ts(t*.00145,e*.00145,5,101)*26,i=ts(t*.0052,e*.0052,4,202)*5.2,r=ts(t*.022,e*.022,3,303)*.65,a=al(t*.0019+3.1,e*.0019-1.7,4,505),o=Math.hypot(t,e),l=Math.exp(-Math.pow((t+410)/210,2)-Math.pow((e-20)/290,2)),c=Math.exp(-Math.pow((e+620)/240,2)-Math.pow((t+120)/420,2)),h=rl(670,960,o),u=$(oe(.46,.86,a)*(.32+l*1.15+c*.9+h*1.45),0,2.2),m=u*44;let p=n+i+r+m,g=0,v=0;for(let f=0;f<this.craters.length;f++){const d=this.craters[f],x=t-d.x,_=e-d.z,M=x*x+_*_,R=d.radius*1.72;if(M>R*R)continue;const E=Math.sqrt(M)/d.radius;if(E<1){const T=Math.pow(1-E*E,1.38);let A=1;if(d.isGiant){const y=Math.atan2(_,x),P=Math.atan2(Math.sin(y-2.32),Math.cos(y-2.32));A=1-Math.exp(-(P*P)/.14)*oe(.58,1,E)*.34}const S=T*d.depth*A;if(p-=S,g=Math.max(g,T*$(d.depth/22,.25,1)),d.centralPeak>0&&E<.34){const y=Math.cos(E/.34*Math.PI*.5);p+=y*y*d.centralPeak}}if(E>.72&&E<1.72){let T=1;if(d.isGiant){const S=Math.atan2(_,x),y=Math.atan2(Math.sin(S-2.32),Math.cos(S-2.32));T=1-Math.exp(-(y*y)/.15)*.58}const A=Math.exp(-Math.pow((E-1.03)/.21,2))*d.rimHeight*T;p+=A,v+=Math.exp(-Math.pow((E-1.06)/.32,2))*d.ejectaBright}}if(o<this.outpostRadius+38){const f=rl(this.outpostRadius,this.outpostRadius+38,o);p=Yt(0,p,f),g*=f}return{height:p,craterDepth:g,ejecta:$(v,0,.45),ridgeMask:u}}getHeight(t,e){return this.evaluateRaw(t,e).height}getNormal(t,e,n=new C){const r=this.getHeight(t-.85,e),a=this.getHeight(t+.85,e),o=this.getHeight(t,e-.85),l=this.getHeight(t,e+.85);return n.set(r-a,2*.85,o-l).normalize()}getSurfaceInfo(t,e,n){const i=this.evaluateRaw(t,e),r=this.getNormal(t,e,n??this.tmpNormal),a=Math.acos($(r.y,-1,1)),o=Math.hypot(t,e);let l="regolith",c=.82,h=.85;o<16.5?(l="outpost_pad",c=1.08,h=.14):a>.44||i.ridgeMask>.72?(l="rock_ridge",c=.64,h=.42):i.craterDepth>.48?(l="crater_floor",c=.72,h=1.15):(i.ejecta>.11||i.craterDepth>.12&&a>.22)&&(l="crater_dust",c=.58,h=1.38);const u=$(1-i.craterDepth*.28-oe(.32,.82,a)*.16,.52,1);return{height:i.height,normal:r,slope:a,traction:c,dustiness:h,surfaceType:l,craterDepth:i.craterDepth,ao:u}}buildTerrainMesh(t,e){const i=new Oe(this.worldSize,this.worldSize,300,300);i.rotateX(-Math.PI/2);const r=i.attributes.position,a=r.count,o=new Float32Array(a*3),l=301,c=new Float32Array(a),h=new Float32Array(a),u=new Float32Array(a),m=new Float32Array(a);for(let d=0;d<a;d++){const x=r.getX(d),_=r.getZ(d),M=this.evaluateRaw(x,_);c[d]=M.height,h[d]=M.craterDepth,u[d]=M.ejecta,m[d]=M.ridgeMask,r.setY(d,M.height)}i.computeVertexNormals();const p=i.attributes.normal;for(let d=0;d<l;d++)for(let x=0;x<l;x++){const _=d*l+x,M=c[_],R=Math.max(0,x-1),E=Math.min(300,x+1),T=Math.max(0,d-1),A=Math.min(300,d+1),S=(c[d*l+R]+c[d*l+E]+c[T*l+x]+c[A*l+x])*.25,y=$((S-M)*.42,-.12,.45),P=$(1-y*.85-h[_]*.24,.44,1.05),U=p.getY(_),I=oe(.88,.56,U),z=oe(4,26,M),H=oe(.2,.85,h[_]),W=r.getX(_),J=r.getZ(_),B=ts(W*.008,J*.008,3,777)*.09;let tt=.78+z*.15+u[_]*.36-H*.22-I*.16+B;tt=$(tt*P,.28,1.08),o[_*3]=tt*(1-H*.03),o[_*3+1]=tt*(1-H*.015),o[_*3+2]=tt*(1+H*.025+m[_]*.015)}i.setAttribute("color",new pe(o,3));const g=i.attributes.uv,v=115;for(let d=0;d<g.count;d++)g.setXY(d,g.getX(d)*v,g.getY(d)*v);const f=new $t({map:t.regolith.map,normalMap:t.regolith.normalMap,normalScale:new ot(1.05,1.05),roughnessMap:t.regolith.roughnessMap,roughness:.96,metalness:.02,vertexColors:!0});f.onBeforeCompile=d=>{d.uniforms.uDetailNormal={value:t.regolithDetailNormal},d.uniforms.uRockMap={value:t.rock.map},d.uniforms.uRockNormal={value:t.rock.normalMap},d.uniforms.uSunDir=e,d.vertexShader=d.vertexShader.replace("#include <common>",`#include <common>
           varying vec3 vTerrainWorldPos;
           varying vec3 vTerrainWorldNormal;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
           vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
           vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`),d.fragmentShader=d.fragmentShader.replace("#include <common>",`#include <common>
           uniform sampler2D uDetailNormal;
           uniform sampler2D uRockMap;
           uniform sampler2D uRockNormal;
           uniform vec3 uSunDir;
           varying vec3 vTerrainWorldPos;
           varying vec3 vTerrainWorldNormal;`).replace("#include <map_fragment>",`#include <map_fragment>
           {
             float slopeFactor = smoothstep(0.87, 0.56, vTerrainWorldNormal.y);
             vec2 rockUv = vTerrainWorldPos.xz * 0.095 + vTerrainWorldPos.y * 0.06;
             vec3 rockSample = texture2D(uRockMap, rockUv).rgb;
             // Macro breakup to prevent any visible tile repetition at large scales
             vec3 macroVar = texture2D(map, vTerrainWorldPos.xz * 0.0085).rgb;
             vec3 macroVar2 = texture2D(map, vTerrainWorldPos.xz * 0.023 + vec2(0.37, 0.61)).rgb;
             diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (0.64 + macroVar * 0.45 + macroVar2 * 0.27), 0.52);
             diffuseColor.rgb = mix(diffuseColor.rgb, rockSample * 0.78, slopeFactor * 0.75);
           }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
           {
             float camDist = length(cameraPosition - vTerrainWorldPos);
             float detailWeight = 1.0 - smoothstep(14.0, 95.0, camDist);
             if (detailWeight > 0.01) {
               vec3 dN = texture2D(uDetailNormal, vTerrainWorldPos.xz * 0.62).xyz * 2.0 - 1.0;
               normal = normalize(normal + vec3(dN.xy * 0.48 * detailWeight, 0.0));
             }
             float slopeN = smoothstep(0.88, 0.55, vTerrainWorldNormal.y);
             if (slopeN > 0.01) {
               vec3 rN = texture2D(uRockNormal, vTerrainWorldPos.xz * 0.11 + vTerrainWorldPos.y * 0.08).xyz * 2.0 - 1.0;
               normal = normalize(normal + vec3(rN.xy * 0.72 * slopeN, 0.0));
             }
           }`).replace("#include <dithering_fragment>",`{
             // Subtle Lunar Opposition Surge (Heiligenschein retroreflection of porous regolith)
             vec3 V = normalize(cameraPosition - vTerrainWorldPos);
             vec3 L = normalize(uSunDir);
             vec3 N = normalize(vTerrainWorldNormal);
             float nDotL = max(dot(N, L), 0.0);
             float opposition = pow(max(dot(V, L), 0.0), 6.0) * 0.14 * smoothstep(0.0, 0.25, nDotL);
             gl_FragColor.rgb *= (1.0 + opposition);
           }
           #include <dithering_fragment>`)},this.terrainMesh=new Y(i,f),this.terrainMesh.receiveShadow=!0,this.terrainMesh.castShadow=!0,this.terrainMesh.name="LunarTerrain",this.group.add(this.terrainMesh)}buildHorizonRing(t){const i=this.worldHalf-25,r=this.outerRadius,a=new we,o=[],l=[],c=[],h=[];for(let g=0;g<=14;g++){const v=g/14,f=Yt(i,r,Math.pow(v,1.18));for(let d=0;d<=128;d++){const x=d/128,_=x*Math.PI*2,M=Math.cos(_)*f,R=Math.sin(_)*f,E=$(M,-this.worldHalf,this.worldHalf),T=$(R,-this.worldHalf,this.worldHalf),A=this.getHeight(E,T),S=al(M*.0022,R*.0022,4,8888),y=oe(0,.65,v)*(1-oe(.84,1,v))*(25+S*135),P=v*v*38,U=Yt(A,A*.65+y-P,oe(0,.22,v));o.push(M,U,R),l.push(x*42,v*12);const I=$(.62+S*.25-v*.14,.36,.92);c.push(I,I,I*1.01)}}const u=129;for(let g=0;g<14;g++)for(let v=0;v<128;v++){const f=g*u+v,d=(g+1)*u+v,x=(g+1)*u+v+1,_=g*u+v+1;h.push(f,d,_,d,x,_)}a.setAttribute("position",new le(o,3)),a.setAttribute("uv",new le(l,2)),a.setAttribute("color",new le(c,3)),a.setIndex(h),a.computeVertexNormals();const m=new $t({map:t.regolith.map,normalMap:t.rock.normalMap,normalScale:new ot(1.2,1.2),roughness:.96,metalness:.02,vertexColors:!0}),p=new Y(a,m);p.receiveShadow=!1,p.castShadow=!1,p.name="LunarHorizonMountains",this.group.add(p)}createFracturedRockGeometry(t,e=2){const n=new Va(1,e),i=n.attributes.position,r=ti(t),a=[];for(let u=0;u<7;u++){const m=new C(r()*2-1,r()*2-1,r()*2-1).normalize();a.push({nx:m.x,ny:m.y,nz:m.z,d:.62+r()*.28})}const o=.85+r()*.45,l=.58+r()*.34,c=.85+r()*.45,h=new Float32Array(i.count*3);for(let u=0;u<i.count;u++){let m=i.getX(u),p=i.getY(u),g=i.getZ(u);for(let x=0;x<a.length;x++){const _=a[x],M=m*_.nx+p*_.ny+g*_.nz;if(M>_.d){const R=(M-_.d)*.72;m-=_.nx*R,p-=_.ny*R,g-=_.nz*R}}const v=ts(m*2.1+g*1.4,p*2.3+t*.1,3,t),f=1+v*.24;m*=o*f,p*=l*f,g*=c*f,p<-.25&&(p=-.25+(p+.25)*.35),i.setXYZ(u,m,p,g);const d=$(.45+oe(-.35,.55,p)*.55+v*.12,.32,1);h[u*3]=d,h[u*3+1]=d,h[u*3+2]=d*1.02}return n.setAttribute("color",new pe(h,3)),n.computeVertexNormals(),n}buildScatteredRocks(t){const e=ti(424242),n=new $t({map:t.rock.map,normalMap:t.rock.normalMap,normalScale:new ot(1.75,1.75),roughnessMap:t.rock.roughnessMap,roughness:.9,metalness:.04,vertexColors:!0}),i=[this.createFracturedRockGeometry(111,2),this.createFracturedRockGeometry(222,2),this.createFracturedRockGeometry(333,1)],r=[],a=[],o=950;let l=0;for(;r.length<o&&l<4500;){l++;let A=(e()*2-1)*820,S=(e()*2-1)*820;if(e()<.45&&this.craters.length>0){const I=this.craters[Math.floor(e()*Math.min(this.craters.length,48))],z=e()*Math.PI*2,H=I.radius*(.86+e()*.55);A=I.x+Math.cos(z)*H,S=I.z+Math.sin(z)*H}if(Math.abs(A)>840||Math.abs(S)>840||Math.hypot(A,S)<this.outpostRadius+14||Math.hypot(A-this.abyssalCrater.x,S-this.abyssalCrater.z)<22)continue;const P=.65+Math.pow(e(),2.3)*4.6,U=this.getHeight(A,S)-P*.16;r.push({x:A,y:U,z:S,s:P,rx:(e()-.5)*.55,ry:e()*Math.PI*2,rz:(e()-.5)*.55,v:Math.floor(e()*i.length)}),P>.92&&this.colliders.push({x:A,y:U+P*.2,z:S,radius:P*.78})}const c=new me,h=new Tt;for(let A=0;A<i.length;A++){const S=r.filter(P=>P.v===A),y=new Xs(i[A],n,S.length);y.castShadow=!0,y.receiveShadow=!0;for(let P=0;P<S.length;P++){const U=S[P];c.position.set(U.x,U.y,U.z),c.rotation.set(U.rx,U.ry,U.rz),c.scale.set(U.s,U.s*(.72+P%5*.11),U.s),c.updateMatrix(),y.setMatrixAt(P,c.matrix);const I=.68+P*73%100/280;h.setRGB(I,I,I*1.02),y.setColorAt(P,h)}y.instanceMatrix.needsUpdate=!0,y.instanceColor&&(y.instanceColor.needsUpdate=!0),y.name=`LunarBoulders_${A}`,this.group.add(y)}const u=document.createElement("canvas");u.width=64,u.height=64;const m=u.getContext("2d"),p=m.createRadialGradient(32,32,6,32,32,31);p.addColorStop(0,"rgba(0,0,0,0.68)"),p.addColorStop(.58,"rgba(0,0,0,0.34)"),p.addColorStop(1,"rgba(0,0,0,0.0)"),m.fillStyle=p,m.fillRect(0,0,64,64);const g=new ls(u),v=r.filter(A=>A.s>1.2),f=new Oe(1,1);f.rotateX(-Math.PI/2);const d=new Ie({map:g,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2}),x=new Xs(f,d,v.length),_=new C(0,1,0),M=new C,R=new pn;for(let A=0;A<v.length;A++){const S=v[A];this.getNormal(S.x,S.z,M),R.setFromUnitVectors(_,M),c.position.set(S.x,this.getHeight(S.x,S.z)+.05,S.z),c.quaternion.copy(R),c.scale.setScalar(S.s*2.55),c.updateMatrix(),x.setMatrixAt(A,c.matrix)}x.instanceMatrix.needsUpdate=!0,this.group.add(x);for(let A=0;A<2200;A++){const S=e()*Math.PI*2,y=24+Math.pow(e(),.72)*780,P=Math.cos(S)*y,U=Math.sin(S)*y,I=.12+Math.pow(e(),2)*.48,z=this.getHeight(P,U)-I*.14;a.push({x:P,y:z,z:U,s:I,rx:e()*Math.PI,ry:e()*Math.PI,rz:e()*Math.PI})}const E=this.createFracturedRockGeometry(909,0),T=new Xs(E,n,a.length);T.castShadow=!1,T.receiveShadow=!0;for(let A=0;A<a.length;A++){const S=a[A];c.position.set(S.x,S.y,S.z),c.rotation.set(S.rx,S.ry,S.rz),c.scale.set(S.s,S.s*.7,S.s),c.updateMatrix(),T.setMatrixAt(A,c.matrix)}T.instanceMatrix.needsUpdate=!0,this.group.add(T)}}class Vm{constructor(t,e,n){this.renderer=t,this.scene=e,this.pmremGenerator=new Aa(t),this.pmremGenerator.compileEquirectangularShader(),this.sunLight=new Io(16775664,3.55),this.sunLight.castShadow=!0;const r=(t.capabilities.maxTextureSize||2048)>=4096?4096:2048;this.sunLight.shadow.mapSize.set(r,r),this.sunLight.shadow.camera.near=10,this.sunLight.shadow.camera.far=290,this.sunLight.shadow.camera.left=-this.shadowBoxSize,this.sunLight.shadow.camera.right=this.shadowBoxSize,this.sunLight.shadow.camera.top=this.shadowBoxSize,this.sunLight.shadow.camera.bottom=-this.shadowBoxSize,this.sunLight.shadow.bias=-38e-5,this.sunLight.shadow.normalBias=.032,this.sunLight.shadow.radius=1.65,this.shadowTexelSize=this.shadowBoxSize*2/r,e.add(this.sunLight),e.add(this.sunLight.target),this.earthLight=new Io(7055103,.24),this.earthLight.position.copy(this.earthDir).multiplyScalar(200),e.add(this.earthLight),this.bounceLight=new Nh(395796,1842724,.13),e.add(this.bounceLight),this.buildStarfield(),this.buildPhotorealisticEarth(n),this.buildSolarDisc(n),e.add(this.skyGroup),this.setSunAngles(19,108)}skyGroup=new ne;sunLight;earthLight;bounceLight;sunDir=new C(.91,.32,.25).normalize();sunDirUniform={value:this.sunDir.clone()};earthDir=new C(.16,.34,-.925).normalize();earthGroup=new ne;earthSurfaceMat;earthCloudMesh;earthCloudMat;earthHaloMat;sunSpriteGroup=new ne;pmremGenerator;envRenderTarget=null;shadowBoxSize=68;shadowTexelSize=1;buildStarfield(){const e=new Float32Array(13800),n=new Float32Array(4600*3),i=new Float32Array(4600),r=ti(19681224),a=[new Tt(10206463),new Tt(13293823),new Tt(16316415),new Tt(16774360),new Tt(16765601),new Tt(16758144)],o=2100;for(let u=0;u<4600;u++){let m;if(u<4600*.3){const f=r()*Math.PI*2,d=(r()-.5)*.26+(r()-.5)*.16;m=new C(Math.cos(d)*Math.cos(f),Math.sin(d),Math.cos(d)*Math.sin(f)),m.applyAxisAngle(new C(.4,.1,.9).normalize(),.95)}else{const f=r()*2-1,d=r()*Math.PI*2,x=Math.sqrt(1-f*f);m=new C(x*Math.cos(d),f,x*Math.sin(d))}e[u*3]=m.x*o,e[u*3+1]=m.y*o,e[u*3+2]=m.z*o;const p=Math.pow(r(),3.2),g=a[Math.floor(r()*a.length)],v=.22+p*1.15;n[u*3]=g.r*v,n[u*3+1]=g.g*v,n[u*3+2]=g.b*v,i[u]=1.1+p*3.1}const l=new we;l.setAttribute("position",new pe(e,3)),l.setAttribute("color",new pe(n,3)),l.setAttribute("aSize",new pe(i,1));const c=new Me({transparent:!0,depthWrite:!1,vertexColors:!0,uniforms:{uPixelRatio:{value:Math.min(window.devicePixelRatio,2)}},vertexShader:`
        attribute float aSize;
        varying vec3 vColor;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uPixelRatio;
        }
      `,fragmentShader:`
        varying vec3 vColor;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          float core = smoothstep(0.5, 0.05, d);
          gl_FragColor = vec4(vColor * (0.65 + 0.65 * core), core);
        }
      `}),h=new Fl(l,c);h.frustumCulled=!1,h.name="Starfield",this.skyGroup.add(h)}buildPhotorealisticEarth(t){this.earthGroup.position.copy(this.earthDir).multiplyScalar(1720),this.earthGroup.rotation.set(.14,1.55,-.32),this.earthSurfaceMat=new Me({uniforms:{uDayMap:{value:t.earth.dayMap},uNightMap:{value:t.earth.nightMap},uRoughMap:{value:t.earth.roughnessMap},uSunDir:this.sunDirUniform},vertexShader:`
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform sampler2D uDayMap;
        uniform sampler2D uNightMap;
        uniform sampler2D uRoughMap;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 L = normalize(uSunDir);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndl = dot(N, L);

          vec3 dayCol = texture2D(uDayMap, vUv).rgb;
          vec3 nightCol = texture2D(uNightMap, vUv).rgb;
          float rough = texture2D(uRoughMap, vUv).r;

          // Smooth planetary terminator with slight atmospheric twilight warmth
          float lit = smoothstep(-0.12, 0.22, ndl);
          float diffuse = max(ndl, 0.0);

          // Ocean specular sun glint
          vec3 H = normalize(L + V);
          float oceanMask = 1.0 - smoothstep(0.25, 0.6, rough);
          float spec = pow(max(dot(N, H), 0.0), 42.0) * oceanMask * lit * 0.85;

          // Subtle Rayleigh atmospheric blue veil across sunlit limb
          float rim = pow(1.0 - max(dot(N, V), 0.0), 2.8);
          vec3 atmoTint = vec3(0.26, 0.56, 1.0) * rim * (0.15 + 0.95 * lit);
          vec3 twilight = vec3(0.85, 0.34, 0.16) * exp(-pow((ndl + 0.02) / 0.12, 2.0)) * 0.24 * rim;

          // Night hemisphere shows faint golden coastal city clusters
          float nightMask = smoothstep(0.08, -0.22, ndl);
          vec3 col = dayCol * (diffuse * 1.48 + 0.015) + vec3(0.95, 0.98, 1.0) * spec;
          col += atmoTint * 0.65 + twilight;
          col += nightCol * nightMask * 0.95;

          gl_FragColor = vec4(col, 1.0);
        }
      `});const i=new Y(new ze(212,64,48),this.earthSurfaceMat);i.name="PlanetEarth",this.earthGroup.add(i),this.earthCloudMat=new Me({transparent:!0,depthWrite:!1,uniforms:{uCloudMap:{value:t.earth.cloudsMap},uSunDir:this.sunDirUniform},vertexShader:`
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vUv = uv;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D uCloudMap;
        uniform vec3 uSunDir;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        void main() {
          vec4 c = texture2D(uCloudMap, vUv);
          float ndl = dot(normalize(vWorldNormal), normalize(uSunDir));
          float lit = smoothstep(-0.14, 0.28, ndl);
          vec3 col = mix(vec3(0.02, 0.04, 0.08), vec3(1.18, 1.2, 1.24), lit);
          gl_FragColor = vec4(col, c.a * (0.12 + 0.88 * lit));
        }
      `}),this.earthCloudMesh=new Y(new ze(212*1.014,56,40),this.earthCloudMat),this.earthGroup.add(this.earthCloudMesh),this.earthHaloMat=new Me({transparent:!0,depthWrite:!1,blending:En,side:Le,uniforms:{uSunDir:this.sunDirUniform},vertexShader:`
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform vec3 uSunDir;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);
          float rim = pow(clamp(0.68 - dot(-N, V), 0.0, 1.0), 3.4);
          float sunSide = smoothstep(-0.25, 0.45, dot(N, L));
          vec3 glow = vec3(0.30, 0.64, 1.0) * rim * (0.06 + 1.35 * sunSide);
          gl_FragColor = vec4(glow, rim * (0.12 + 0.88 * sunSide));
        }
      `});const r=new Y(new ze(212*1.095,48,36),this.earthHaloMat);this.earthGroup.add(r),this.skyGroup.add(this.earthGroup)}buildSolarDisc(t){const e=new Ea({map:t.softGlowSprite,color:new Tt(2.6,2.45,2.15),transparent:!0,blending:En,depthWrite:!1}),n=new bo(e);n.scale.set(175,175,1),this.sunSpriteGroup.add(n);const i=new Ea({map:t.softGlowSprite,color:new Tt(1,.92,.78),transparent:!0,opacity:.45,blending:En,depthWrite:!1}),r=new bo(i);r.scale.set(520,520,1),this.sunSpriteGroup.add(r),this.skyGroup.add(this.sunSpriteGroup)}rebuildOrbitalHDRI(){const t=new Ul;t.background=new Tt(66053);const e=new Y(new ze(4.2,16,12),new Ie({color:new Tt(18,17,15.2)}));e.position.copy(this.sunDir).multiplyScalar(32),t.add(e);const n=new Y(new ze(7.2,16,12),new Ie({color:new Tt(.85,1.75,3.6)}));n.position.copy(this.earthDir).multiplyScalar(28),t.add(n);const i=new Y(new ze(40,24,12,0,Math.PI*2,Math.PI*.5,Math.PI*.5),new Ie({color:new Tt(.32,.32,.34),side:Le}));t.add(i);const r=this.pmremGenerator.fromScene(t,.015);this.envRenderTarget&&this.envRenderTarget.dispose(),this.envRenderTarget=r,this.scene.environment=r.texture}setSunAngles(t,e){const n=Ce.degToRad(Ce.clamp(t,4,75)),i=Ce.degToRad(e);this.sunDir.set(Math.cos(n)*Math.sin(i),Math.sin(n),-Math.cos(n)*Math.cos(i)).normalize(),this.sunDirUniform.value.copy(this.sunDir),this.sunSpriteGroup.position.copy(this.sunDir).multiplyScalar(1950),this.sunLight.intensity=3.15+Math.sin(n)*1.1,this.rebuildOrbitalHDRI()}update(t,e,n){this.skyGroup.position.copy(t),this.earthCloudMesh.rotation.y+=n*.0045;const i=this.shadowTexelSize*8,r=Math.round(e.x/i)*i,a=Math.round(e.y/i)*i,o=Math.round(e.z/i)*i;this.sunLight.target.position.set(r,a,o),this.sunLight.position.set(r+this.sunDir.x*135,a+this.sunDir.y*135,o+this.sunDir.z*135),this.sunLight.target.updateMatrixWorld()}}class os extends Y{constructor(t,e={}){super(t),this.isReflector=!0,this.type="Reflector",this.camera=new Xe;const n=this,i=e.color!==void 0?new Tt(e.color):new Tt(8355711),r=e.textureWidth||512,a=e.textureHeight||512,o=e.clipBias||0,l=e.shader||os.ReflectorShader,c=e.multisample!==void 0?e.multisample:4,h=new Fn,u=new C,m=new C,p=new C,g=new se,v=new C(0,0,-1),f=new ie,d=new C,x=new C,_=new ie,M=new se,R=this.camera,E=new Ye(r,a,{samples:c,type:un}),T=new Me({name:l.name!==void 0?l.name:"unspecified",uniforms:rs.clone(l.uniforms),fragmentShader:l.fragmentShader,vertexShader:l.vertexShader});T.uniforms.tDiffuse.value=E.texture,T.uniforms.color.value=i,T.uniforms.textureMatrix.value=M,this.material=T,this.onBeforeRender=function(A,S,y){if(m.setFromMatrixPosition(n.matrixWorld),p.setFromMatrixPosition(y.matrixWorld),g.extractRotation(n.matrixWorld),u.set(0,0,1),u.applyMatrix4(g),d.subVectors(m,p),d.dot(u)>0)return;d.reflect(u).negate(),d.add(m),g.extractRotation(y.matrixWorld),v.set(0,0,-1),v.applyMatrix4(g),v.add(p),x.subVectors(m,v),x.reflect(u).negate(),x.add(m),R.position.copy(d),R.up.set(0,1,0),R.up.applyMatrix4(g),R.up.reflect(u),R.lookAt(x),R.far=y.far,R.updateMatrixWorld(),R.projectionMatrix.copy(y.projectionMatrix),M.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),M.multiply(R.projectionMatrix),M.multiply(R.matrixWorldInverse),M.multiply(n.matrixWorld),h.setFromNormalAndCoplanarPoint(u,m),h.applyMatrix4(R.matrixWorldInverse),f.set(h.normal.x,h.normal.y,h.normal.z,h.constant);const P=R.projectionMatrix;_.x=(Math.sign(f.x)+P.elements[8])/P.elements[0],_.y=(Math.sign(f.y)+P.elements[9])/P.elements[5],_.z=-1,_.w=(1+P.elements[10])/P.elements[14],f.multiplyScalar(2/f.dot(_)),P.elements[2]=f.x,P.elements[6]=f.y,P.elements[10]=f.z+1-o,P.elements[14]=f.w,n.visible=!1;const U=A.getRenderTarget(),I=A.xr.enabled,z=A.shadowMap.autoUpdate;A.xr.enabled=!1,A.shadowMap.autoUpdate=!1,A.setRenderTarget(E),A.state.buffers.depth.setMask(!0),A.autoClear===!1&&A.clear(),A.render(S,R),A.xr.enabled=I,A.shadowMap.autoUpdate=z,A.setRenderTarget(U);const H=y.viewport;H!==void 0&&A.state.viewport(H),n.visible=!0},this.getRenderTarget=function(){return E},this.dispose=function(){E.dispose(),n.material.dispose()}}}os.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,fragmentShader:`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};function Js(s,t){const e=new Tt(t.sssColor??16763010),n=t.thickness??.65,i=t.power??2.8,r=t.distortion??.42,a=t.ambient??.14;s.onBeforeCompile=o=>{o.uniforms.uSunDir=t.sunDirUniform,o.uniforms.uSssColor={value:e},o.uniforms.uSssParams={value:new ie(n,i,r,a)},o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
         varying vec3 vSssWorldPos;
         varying vec3 vSssWorldNormal;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
         vec4 sssWp = vec4(transformed, 1.0);
         #ifdef USE_INSTANCING
           sssWp = instanceMatrix * sssWp;
         #endif
         sssWp = modelMatrix * sssWp;
         vSssWorldPos = sssWp.xyz;
         vSssWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
         uniform vec3 uSunDir;
         uniform vec3 uSssColor;
         uniform vec4 uSssParams;
         varying vec3 vSssWorldPos;
         varying vec3 vSssWorldNormal;`).replace("#include <dithering_fragment>",`{
           vec3 N = normalize(vSssWorldNormal);
           vec3 V = normalize(cameraPosition - vSssWorldPos);
           vec3 L = normalize(uSunDir);
           // Backlit transmission + wrap scattering through translucent shell
           vec3 H = normalize(L + N * uSssParams.z);
           float backScatter = pow(clamp(dot(V, -H), 0.0, 1.0), uSssParams.y);
           float wrap = clamp((dot(N, L) + 0.55) / 1.55, 0.0, 1.0);
           float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);
           float sssAmount = (backScatter * 1.15 + wrap * 0.28 + fresnel * 0.18 + uSssParams.w) * uSssParams.x;
           gl_FragColor.rgb += uSssColor * sssAmount * 0.72;
         }
         #include <dithering_fragment>`)},s.customProgramCacheKey=()=>`sss_${e.getHexString()}_${n.toFixed(2)}_${i.toFixed(1)}`}function Xl(s){return new Me({transparent:!0,depthWrite:!1,blending:En,side:Be,uniforms:{uColor:{value:new Tt(s.color)},uOpacity:{value:s.opacity},uTime:s.timeUniform,uIntensity:s.intensityUniform??{value:1}},vertexShader:`
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 V = normalize(vViewPos);
        vec3 N = normalize(vNormalView);
        // Soft cylindrical falloff so cone edges never look polygonal
        float edgeFade = pow(abs(dot(N, V)), 1.65);
        // Fade cleanly near emitter tip and far end (vUv.y: 1 at apex, 0 at wide base)
        float lengthFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        // Subtle drifting airborne scatter streaks
        float shimmer = 0.86 + 0.14 * sin(vUv.y * 18.0 - uTime * 1.4 + vUv.x * 12.56);
        float alpha = edgeFade * lengthFade * shimmer * uOpacity * uIntensity;
        gl_FragColor = vec4(uColor * (0.9 + 0.3 * vUv.y), alpha);
      }
    `})}class Gm{group=new ne;dockCenter=new C(0,0,0);dockRadius=15.5;radarDish;beaconMat;beaconLight;dockRingMat;volumetricIntensity={value:1};constructor(t,e,n,i){this.group.name="SeleneResearchOutpost";const r=new $t({map:t.metalPanel.map,normalMap:t.metalPanel.normalMap,normalScale:new ot(1.05,1.05),roughnessMap:t.metalPanel.roughnessMap,roughness:.44,metalness:.46,color:14739182}),a=new $t({map:t.metalPanel.map,normalMap:t.metalPanel.normalMap,roughnessMap:t.metalPanel.roughnessMap,roughness:.42,metalness:.8,color:4081234}),o=new $t({map:t.goldFoil.map,normalMap:t.goldFoil.normalMap,normalScale:new ot(1.4,1.4),roughnessMap:t.goldFoil.roughnessMap,roughness:.32,metalness:.86,color:15251534}),l=new $t({map:t.solarPanel.map,normalMap:t.solarPanel.normalMap,roughnessMap:t.solarPanel.roughnessMap,roughness:.12,metalness:.35,transparent:!0,opacity:.56,depthWrite:!1}),c=new $t({map:t.thermalFabric.map,normalMap:t.thermalFabric.normalMap,normalScale:new ot(1.05,1.05),roughnessMap:t.thermalFabric.roughnessMap,roughness:.56,metalness:.04,color:15920352,transparent:!0,opacity:.88});Js(c,{sssColor:16758891,thickness:.88,power:2.2,distortion:.48,ambient:.18,sunDirUniform:e});const h=new zl({color:1715268,roughness:.06,metalness:.12,transparent:!0,opacity:.38,clearcoat:1,clearcoatRoughness:.05,reflectivity:1}),u=new Ft(14,15.8,.22,32),m=new $t({map:t.outpostPad.map,normalMap:t.outpostPad.normalMap,normalScale:new ot(1,1),roughnessMap:t.outpostPad.roughnessMap,roughness:.82,metalness:.06}),p=new Y(u,m);p.position.set(0,.04,0),p.receiveShadow=!0,this.group.add(p),this.dockRingMat=new $t({color:2550015,emissive:1824511,emissiveIntensity:1.7,roughness:.2});for(let Q=0;Q<12;Q++){const rt=Q/12*Math.PI*2,nt=Math.cos(rt)*14.1,ct=Math.sin(rt)*14.1;if(ct<-10.5&&Math.abs(nt)<8.5)continue;const _t=new Y(new Ft(.13,.17,.52,8),a);_t.position.set(nt,.32,ct),_t.castShadow=!0,this.group.add(_t);const Rt=new Y(new Ft(.14,.14,.12,8),this.dockRingMat);Rt.position.set(nt,.56,ct),this.group.add(Rt)}const g=new ne;g.position.set(-21.5,0,-5.5),g.rotation.y=Math.PI*.42;const v=Xl({color:16768936,opacity:.28,timeUniform:n,intensityUniform:this.volumetricIntensity}),f=new Y(new Ft(4.8,5.2,5.2,8),r);f.position.set(0,2.6,0),f.castShadow=!0,f.receiveShadow=!0,g.add(f);const d=new Y(new Ft(5.25,5.5,1.15,8),o);d.position.set(0,.58,0),d.castShadow=!0,g.add(d);const x=new Y(new Ft(3.2,3.9,2.1,12,1,!0),a);x.position.set(0,6.2,0),g.add(x);const _=new Y(new Ft(2.4,3.25,.5,12),r);_.position.set(0,7.45,0),_.castShadow=!0,g.add(_);const M=new Y(new Ft(2.65,3,1.75,16),new Ie({color:16765589,side:Le}));M.position.set(0,6.2,0),g.add(M);const R=new Y(new Ft(3.12,3.68,1.85,16),h);R.position.set(0,6.2,0),g.add(R);const E=new Y(new Ft(.95,2.4,3.1,18,1,!0),v);E.position.set(.25,6,0),E.rotation.z=.28,g.add(E);const T=new Jn(16763781,14,28,1.6);T.position.set(0,6.4,1.5),g.add(T);const A=(Q,rt)=>{const nt=new ne;nt.position.set(Q,0,0);const ct=new Y(new Ft(1.55,1.55,5.4,16),a);ct.rotation.z=Math.PI/2,ct.position.set(-rt*4.8,2.4,0),ct.castShadow=!0,nt.add(ct);const _t=new Y(new Ft(3,3,11.4,24),r);_t.rotation.z=Math.PI/2,_t.position.set(0,3.2,0),_t.castShadow=!0,_t.receiveShadow=!0,nt.add(_t);for(let Qt=-4;Qt<=4;Qt+=4){const Ct=new Y(new as(3.06,.13,10,24),a);Ct.rotation.y=Math.PI/2,Ct.position.set(Qt,3.2,0),nt.add(Ct);for(const Lt of[-1.85,1.85]){const Mt=new Y(new Kt(.38,2.2,.4),a);Mt.position.set(Qt,1.05,Lt),Mt.castShadow=!0,nt.add(Mt)}}const Rt=new Y(new Kt(5.2,1.65,.34),a);Rt.position.set(0,3.4,2.94),nt.add(Rt);const Xt=new Y(new Oe(4.75,1.28),new Ie({color:16766360}));Xt.position.set(0,3.4,2.98),nt.add(Xt);const xt=new Y(new Oe(4.85,1.35),h);xt.position.set(0,3.4,3.12),nt.add(xt);const Pt=new Y(new Ft(.5,2,3.8,16,1,!0),v);Pt.position.set(0,2.8,4.1),Pt.rotation.x=Math.PI*.42,nt.add(Pt);const L=new Y(new ze(2.95,18,12),o);L.scale.set(.4,1,1),L.position.set(rt*5.7,3.2,0),L.castShadow=!0,nt.add(L),g.add(nt)};A(-11.8,-1),A(11.8,1);const S=new ne;S.position.set(0,0,5.5);const y=new Y(new Kt(6,2.6,.24),a);y.position.y=1.95,y.castShadow=!0,S.add(y);const P=new os(new Oe(5.6,2.2),{clipBias:.004,textureWidth:512,textureHeight:256,color:7111326});P.position.set(0,1.95,.14),S.add(P);const U=new Y(new Oe(5.62,2.22),new Ie({color:2110802,transparent:!0,opacity:.26,depthWrite:!1}));U.position.set(0,1.95,.155),S.add(U),g.add(S),this.group.add(g),i.addStaticCollider(-21.5,2.8,-5.5,6.2),i.addStaticCollider(-18.5,2.8,-16.8,6),i.addStaticCollider(-24.5,2.8,5.8,6);const I=new ne;I.position.set(-16.5,0,-23.5);const z=new Y(new Ft(4.8,5.1,.85,20),a);z.position.y=.42,z.castShadow=!0,I.add(z);const H=new Y(new ze(4.55,28,18,0,Math.PI*2,0,Math.PI*.54),c);H.position.y=.72,H.castShadow=!0,H.receiveShadow=!0,I.add(H);const W=new Jn(16758892,12,18,1.8);W.position.set(0,2.4,0),I.add(W);const J=new Y(new Ft(.75,2.8,3.8,16,1,!0),v);J.position.set(0,2.5,0),I.add(J),this.group.add(I),i.addStaticCollider(-16.5,2.4,-23.5,5.4);const B=new ne;B.position.set(20.5,0,-8.5),B.rotation.y=-.68;for(let Q=0;Q<2;Q++){const rt=Q===0?-3.8:3.8,nt=new Y(new Ft(.26,.36,3.5,10),a);nt.position.set(0,1.75,rt),nt.castShadow=!0,B.add(nt);const ct=new ne;ct.position.set(0,3.55,rt),ct.rotation.x=-.42,B.add(ct);const _t=new Y(new Kt(8.6,5,.16),a);_t.castShadow=!0,_t.receiveShadow=!0,ct.add(_t);const Rt=new os(new Oe(8.2,4.6),{clipBias:.004,textureWidth:512,textureHeight:512,color:3889282});Rt.position.z=.095,ct.add(Rt);const Xt=new Y(new Oe(8.22,4.62),l);Xt.position.z=.115,ct.add(Xt)}this.group.add(B),i.addStaticCollider(20.5,2.5,-8.5,6);const tt=new ne;tt.position.set(17.5,0,-21.5);const Z=new Y(new Ft(.22,.54,15.5,8),a);Z.position.y=7.75,Z.castShadow=!0,tt.add(Z),this.radarDish=new ne,this.radarDish.position.set(0,14.3,0),tt.add(this.radarDish);const st=[new ot(.01,0),new ot(.95,.2),new ot(2.15,.78),new ot(2.75,1.32)],At=new Y(new er(st,24),new $t({color:14475752,roughness:.42,metalness:.55,side:Be}));At.rotation.x=Math.PI*.38,At.castShadow=!0,this.radarDish.add(At),this.beaconMat=new $t({color:16726831,emissive:16726831,emissiveIntensity:3.5,roughness:.15});const Ot=new Y(new ze(.32,12,12),this.beaconMat);Ot.position.y=15.8,tt.add(Ot),this.beaconLight=new Jn(16729139,8,35,1.8),this.beaconLight.position.set(0,16,0),tt.add(this.beaconLight),this.group.add(tt),i.addStaticCollider(17.5,4,-21.5,2);for(let Q=0;Q<3;Q++){const rt=16.5+Q*3.8,nt=11.5,ct=new Y(new ze(1.75,18,14),Q===1?o:r);ct.position.set(rt,2.05,nt),ct.castShadow=!0,ct.receiveShadow=!0,this.group.add(ct);const _t=new Y(new Ft(1.05,1.3,.9,12),a);_t.position.set(rt,.45,nt),this.group.add(_t)}i.addStaticCollider(20.3,2,11.5,5.4);const q=[new C(-12.5,0,11.5),new C(12.5,0,11.5)];for(const Q of q){const rt=new Y(new Ft(.14,.2,6.8,8),a);rt.position.set(Q.x,3.4,Q.z),rt.castShadow=!0,this.group.add(rt);const nt=new Y(new Kt(.75,.36,.3),new $t({color:16777215,emissive:14479615,emissiveIntensity:3.2}));nt.position.set(Q.x,6.8,Q.z),nt.lookAt(0,0,0),this.group.add(nt);const ct=new Jn(14281983,18,32,1.7);ct.position.set(Q.x*.85,6.4,Q.z*.85),this.group.add(ct),i.addStaticCollider(Q.x,2,Q.z,.8)}}isRoverInDockZone(t){const e=t.x-this.dockCenter.x,n=t.z-this.dockCenter.z;return e*e+n*n<=this.dockRadius*this.dockRadius}update(t,e,n,i){this.radarDish.rotation.y+=t*.26;const r=Math.pow(Math.max(0,Math.sin(e*2.6)),6);this.beaconMat.emissiveIntensity=.6+r*5,this.beaconLight.intensity=1.2+r*12,n?(this.dockRingMat.color.setHex(2686876),this.dockRingMat.emissive.setHex(1501316),this.dockRingMat.emissiveIntensity=2.2+Math.sin(e*5)*.5):(this.dockRingMat.color.setHex(3201279),this.dockRingMat.emissive.setHex(1619176),this.dockRingMat.emissiveIntensity=1.4+Math.sin(e*2)*.3),this.volumetricIntensity.value=i}}class Hm{group=new ne;minerals=[];abandoned=[];mineralVisuals=[];abandonedVisuals=[];constructor(t,e,n,i){this.group.name="LunarPointsOfInterest",this.buildMineralSites(t,e,n),this.buildAbandonedEquipment(t,e,n,i)}buildMineralSites(t,e,n){const i=t.abyssalCrater,r=[{id:"min-1a",name:"Tranquillitatis Basalt Core",mineralType:"Titanium-Rich Ilmenite",exp:1,x:92,z:-118,credits:140,color:5956351,emissive:1812696},{id:"min-1b",name:"North-West Mare Vent",mineralType:"Vesicular Lunar Basalt",exp:1,x:-112,z:-162,credits:150,color:5956351,emissive:1812696},{id:"min-2a",name:"Twin-Rim Impact Vein",mineralType:"Shocked Impact Breccia",exp:2,x:274,z:42,credits:210,color:6487992,emissive:2017404},{id:"min-2b",name:"East Basin Central Peak",mineralType:"KREEP Glass Spherules",exp:2,x:342,z:112,credits:240,color:6487992,emissive:2017404},{id:"min-3a",name:"Serratus Highland Outcrop",mineralType:"Ferroan Anorthosite",exp:3,x:-362,z:-42,credits:290,color:16762964,emissive:14256664},{id:"min-3b",name:"West Scarp Fracture",mineralType:"Magnesian Troctolite",exp:3,x:-445,z:128,credits:310,color:16762964,emissive:14256664},{id:"min-3c",name:"Highland Rim Spire",mineralType:"Norite Plutonic Vein",exp:3,x:-325,z:238,credits:310,color:16762964,emissive:14256664},{id:"min-4a",name:"Copernicus Rim Ejecta",mineralType:"Mantle Olivine Cluster",exp:4,x:112,z:448,credits:360,color:12745727,emissive:9058534},{id:"min-4b",name:"South Basin Uplift",mineralType:"Pyroxene Melt Sheet",exp:4,x:-66,z:536,credits:390,color:12745727,emissive:9058534},{id:"min-4c",name:"Deep Debris Crevasse",mineralType:"Spinel-Rich Regolith",exp:4,x:-178,z:482,credits:380,color:12745727,emissive:9058534},{id:"min-5a",name:"Abyssal Rim Terrace",mineralType:"Helium-3 Enriched Ilmenite",exp:5,x:i.x-165,z:i.z+150,credits:450,color:16740502,emissive:14231650},{id:"min-5b",name:"Abyssal Wall Scree",mineralType:"Rare Earth Monazite",exp:5,x:i.x-90,z:i.z+72,credits:480,color:16740502,emissive:14231650},{id:"min-rare",name:"QUANTUM ARMALCOLITE CORE (RARE)",mineralType:"Rare Abyssal Crater Crystal",exp:5,x:i.x+14,z:i.z-12,credits:1250,isRare:!0,color:4390898,emissive:58879}],a=new $t({map:e.rock.map,normalMap:e.rock.normalMap,roughnessMap:e.rock.roughnessMap,roughness:.9,metalness:.08,color:5198942});for(const o of r){const l=t.getHeight(o.x,o.z),c={id:o.id,name:o.name,mineralType:o.mineralType,expeditionIndex:o.exp,isRare:!!o.isRare,position:new C(o.x,l,o.z),creditValue:o.credits,collected:!1,discovered:o.exp===1,extractProgress:0};this.minerals.push(c);const h=new ne;h.position.copy(c.position);const u=t.getNormal(o.x,o.z);h.quaternion.setFromUnitVectors(new C(0,1,0),u);const m=o.isRare?2.4:1.35,p=new Y(new ir(m,1),a);p.scale.set(1.25,.55,1.18),p.position.y=.22,p.castShadow=!0,p.receiveShadow=!0,h.add(p);const g=new $t({color:o.color,emissive:o.emissive,emissiveIntensity:o.isRare?1.45:.65,roughness:.14,metalness:.25,transparent:!0,opacity:.92});Js(g,{sssColor:o.color,thickness:.95,power:2,distortion:.35,ambient:.25,sunDirUniform:n});const v=new ne,f=o.isRare?9:5;for(let E=0;E<f;E++){const T=E/f*Math.PI*2,A=(o.isRare?2.8:1.35)*(.65+E*37%10/16),S=(o.isRare?.42:.24)*(.7+E*19%10/20),y=new Y(new ka(S,A,6),g),P=E===0?0:o.isRare?.95:.5;y.position.set(Math.cos(T)*P,A*.45+.2,Math.sin(T)*P),y.rotation.set(Math.sin(T)*.34,T,-Math.cos(T)*.34),y.castShadow=!0,v.add(y)}h.add(v);const d=new Ie({color:o.isRare?3735542:o.color,transparent:!0,opacity:.72,side:Be,depthWrite:!1}),x=new Y(new Qs(o.isRare?4.4:2.9,o.isRare?4.9:3.2,32),d);x.rotation.x=-Math.PI/2,x.position.y=.22,h.add(x);const _=new Ie({color:o.isRare?3735542:o.color,transparent:!0,opacity:o.isRare?.28:.16,blending:En,side:Be,depthWrite:!1}),M=new Y(new Ft(.18,.75,o.isRare?32:16,12,1,!0),_);M.position.y=o.isRare?16:8,h.add(M);let R=null;o.isRare&&(R=new Jn(3735542,18,36,1.5),R.position.y=2.6,h.add(R)),this.group.add(h),this.mineralVisuals.push({site:c,group:h,crystalGroup:v,beaconRing:x,beaconPillar:M,glowLight:R})}}buildAbandonedEquipment(t,e,n,i){const r=new $t({map:e.goldFoil.map,normalMap:e.goldFoil.normalMap,normalScale:new ot(1.9,1.9),roughnessMap:e.goldFoil.roughnessMap,roughness:.24,metalness:.94,color:16041042}),a=new $t({map:e.metalPanel.map,normalMap:e.metalPanel.normalMap,roughnessMap:e.metalPanel.roughnessMap,roughness:.56,metalness:.72,color:8818072}),o=new $t({roughness:.62,metalness:.78,color:2830392}),l=new $t({map:e.solarPanel.map,normalMap:e.solarPanel.normalMap,roughnessMap:e.solarPanel.roughnessMap,roughness:.14,metalness:.45}),c=new $t({map:e.thermalFabric.map,normalMap:e.thermalFabric.normalMap,roughness:.75,color:16765597,side:Be});Js(c,{sssColor:16751428,thickness:.85,power:2,distortion:.4,ambient:.15,sunDirUniform:n});const h=[{id:"ab-1",name:"Valkyrie-4 Descent Lander",kind:"lander",description:"Abandoned Apollo-era lunar lander with intact fuel cells and O2 tank.",x:175,z:-145,rotationY:.6,radius:4,rewardCredits:180,rewardBattery:35,rewardOxygen:30,rewardIntegrity:15,bonusNote:"+180 RC • +35% Power • +30% O2"},{id:"ab-2",name:"Pathfinder-2 Survey Crawler",kind:"rover",description:"Half-buried reconnaissance rover carrying spare suspension hydraulics.",x:-210,z:-65,rotationY:2.1,radius:2.6,rewardCredits:210,rewardBattery:25,rewardOxygen:20,rewardIntegrity:35,bonusNote:"+210 RC • +35% Hull Repair • +25% Power"},{id:"ab-3",name:"Orbital Supply Drop C-7",kind:"pod",description:"Scorched logistics capsule packed with emergency O2 canisters & cells.",x:245,z:195,rotationY:-.9,radius:2.8,rewardCredits:250,rewardBattery:45,rewardOxygen:45,rewardIntegrity:20,bonusNote:"+250 RC • +45% Power • +45% O2"},{id:"ab-4",name:"GeoNode-9 Seismic Relay",kind:"relay",description:"Defunct lunar telemetry mast with archived deep-crater spectral maps.",x:-295,z:310,rotationY:1.4,radius:2.4,rewardCredits:280,rewardBattery:30,rewardOxygen:25,rewardIntegrity:25,bonusNote:"+280 RC • +30% Power • +25% Hull"},{id:"ab-5",name:"Borealis-3 Core Drill Rig",kind:"drill",description:"Automated deep-core extractor jammed in fractured crater basalt.",x:28,z:365,rotationY:-1.6,radius:3.1,rewardCredits:320,rewardBattery:40,rewardOxygen:35,rewardIntegrity:30,bonusNote:"+320 RC • +40% Power • +35% O2"},{id:"ab-6",name:"Nomad-X Heavy Solar Mule",kind:"mule",description:"Overturned deep-range logistics hauler near the Abyssal Crater approach.",x:345,z:-365,rotationY:.85,radius:3.5,rewardCredits:420,rewardBattery:65,rewardOxygen:65,rewardIntegrity:50,bonusNote:"+420 RC • +65% Power & O2 • +50% Hull"}];for(const u of h){const m=t.getHeight(u.x,u.z),p={id:u.id,name:u.name,kind:u.kind,description:u.description,position:new C(u.x,m,u.z),rotationY:u.rotationY,radius:u.radius,salvaged:!1,discovered:!1,rewardCredits:u.rewardCredits,rewardBattery:u.rewardBattery,rewardOxygen:u.rewardOxygen,rewardIntegrity:u.rewardIntegrity,bonusNote:u.bonusNote};this.abandoned.push(p);const g=new ne;g.position.copy(p.position);const v=t.getNormal(u.x,u.z);if(g.quaternion.setFromUnitVectors(new C(0,1,0),v),g.rotateY(u.rotationY),u.kind==="lander"){const _=new Y(new Ft(2.35,2.55,1.85,8),r);_.position.y=2,_.castShadow=!0,_.receiveShadow=!0,g.add(_);const M=new Y(new Ft(.45,.95,1.1,14,1,!0),o);M.position.y=.72,g.add(M);for(let E=0;E<4;E++){const T=E/4*Math.PI*2+Math.PI*.25,A=new Y(new Ft(.08,.08,3.6,8),r);A.position.set(Math.cos(T)*2.55,1.35,Math.sin(T)*2.55),A.rotation.z=Math.cos(T)*.62,A.rotation.x=-Math.sin(T)*.62,A.castShadow=!0,g.add(A);const S=new Y(new Ft(.55,.65,.14,12),a);S.position.set(Math.cos(T)*3.85,.08,Math.sin(T)*3.85),g.add(S)}const R=new Y(new Kt(2.1,1.4,2.1),a);R.position.set(.15,3.5,-.1),R.rotation.set(.14,.3,-.18),R.castShadow=!0,g.add(R)}else if(u.kind==="rover"||u.kind==="mule"){const _=u.kind==="mule"?1.35:.95,M=new Y(new Kt(1.8*_,.85*_,3.2*_),a);M.position.y=.8*_,M.rotation.set(.15,0,u.kind==="mule"?.78:-.32),M.castShadow=!0,g.add(M);const R=new Y(new Kt(1.4*_,.55*_,1.6*_),r);R.position.set(0,1.2*_,.3*_),R.rotation.copy(M.rotation),g.add(R);const E=new Y(new Kt(2.4*_,.08,1.2*_),l);E.position.set(1.6*_,.45,-.4),E.rotation.set(.2,.35,-.42),E.castShadow=!0,g.add(E);for(const T of[-1.05,1.05])for(const A of[-1.15,1.15]){const S=new Y(new Ft(.45*_,.45*_,.32*_,14),o);S.rotation.z=Math.PI/2,S.position.set(T*_,.48*_,A*_),g.add(S)}}else if(u.kind==="pod"){const _=new Y(new Ft(1.1,2,2.4,16),a);_.position.set(0,1.05,0),_.rotation.set(.42,.2,-.28),_.castShadow=!0,g.add(_);const M=new Y(new ze(2.05,16,10,0,Math.PI*2,0,Math.PI*.4),r);M.position.set(.45,.42,-.65),g.add(M);const R=new Y(new ze(2.2,16,12,0,Math.PI,0,Math.PI*.6),c);R.scale.set(1.4,.48,1.1),R.position.set(-1.9,.25,1.2),R.rotation.y=.7,R.castShadow=!0,g.add(R);for(let E=0;E<3;E++){const T=new Y(new Kt(.75,.52,.58),r);T.position.set(1.8+E*.65,.26,1.1-E*.45),T.rotation.y=E*.9,T.castShadow=!0,g.add(T)}}else if(u.kind==="relay"){const _=new Y(new Ft(.9,1.5,1.1,6),r);_.position.y=.55,_.castShadow=!0,g.add(_);const M=new Y(new Ft(.14,.24,6.2,8),o);M.position.y=3.2,M.rotation.z=.22,M.castShadow=!0,g.add(M);const R=new Y(new Kt(3.4,1.4,.1),l);R.position.set(-.6,3.8,0),R.rotation.set(.4,.2,.35),R.castShadow=!0,g.add(R)}else{const _=new Y(new Kt(2.4,4.6,2.4),o);_.position.y=2.3,_.castShadow=!0,g.add(_);const M=new Y(new Kt(1.6,1.8,1.8),r);M.position.y=1.4,g.add(M);const R=new Y(new Ft(.22,.12,3.2,10),a);R.position.y=1.6,g.add(R)}const f=new $t({color:16755234,emissive:16746496,emissiveIntensity:3,roughness:.15}),d=new Y(new ze(.24,10,10),f);d.position.set(0,u.kind==="relay"?6.1:3.9,0),g.add(d);const x=new Y(new Qs(u.radius+1.2,u.radius+1.55,32),new Ie({color:16757560,transparent:!0,opacity:.55,side:Be,depthWrite:!1}));x.rotation.x=-Math.PI/2,x.position.y=.24,g.add(x),this.group.add(g),i.addStaticCollider(u.x,m+1.2,u.z,u.radius*.82),this.abandonedVisuals.push({site:p,group:g,strobeMat:f,beaconRing:x})}}update(t,e,n,i){for(const r of this.mineralVisuals){const a=e.distanceTo(r.site.position);!r.site.discovered&&a<=i&&(r.site.discovered=!0);const o=r.site.expeditionIndex<=n,l=!r.site.collected&&(r.site.discovered||o);if(r.crystalGroup.visible=!r.site.collected,r.beaconRing.visible=l,r.beaconPillar.visible=l&&(a<i*1.45||o),l){const c=.85+Math.sin(t*3.4+r.site.position.x*.1)*.18;r.beaconRing.scale.setScalar(c),r.beaconRing.rotation.z=t*.6}r.glowLight&&(r.glowLight.visible=!r.site.collected,r.glowLight.intensity=15+Math.sin(t*3.8)*5)}for(const r of this.abandonedVisuals){const a=e.distanceTo(r.site.position);if(!r.site.discovered&&a<=i&&(r.site.discovered=!0),r.site.salvaged)r.strobeMat.emissive.setHex(1628280),r.strobeMat.emissiveIntensity=.7,r.beaconRing.visible=!1;else{const o=Math.pow(Math.max(0,Math.sin(t*4.5+r.site.position.z)),8);r.strobeMat.emissiveIntensity=.4+o*5.2,r.beaconRing.visible=r.site.discovered||a<i*1.15,r.beaconRing.visible&&(r.beaconRing.rotation.z=-t*.5)}}}}class Wm{root=new ne;chassisGroup=new ne;wheels=[];wheelRadius=.52;wheelWidth=.36;suspensionRestLength=.56;dishPivot;beaconLight;beaconBulb;brakeMat;headSpotLeft;headSpotRight;headBeamLeft;headBeamRight;headBeamIntensity={value:0};headLensMat;armTurret;armUpper;armFore;laserBeam;laserGlow;aoGroup=new ne;chassisAO;cockpitMount=new me;wheelCamMount=new me;headlightsEnabled=!0;constructor(t,e,n){this.root.name="ArtemisLunarRover",this.root.add(this.chassisGroup);const i=new $t({map:t.metalPanel.map,normalMap:t.metalPanel.normalMap,normalScale:new ot(1,1),roughnessMap:t.metalPanel.roughnessMap,roughness:.44,metalness:.48,color:14476268}),r=new $t({map:t.metalPanel.map,normalMap:t.metalPanel.normalMap,normalScale:new ot(.8,.8),roughnessMap:t.metalPanel.roughnessMap,roughness:.36,metalness:.78,color:6844799}),a=new $t({roughness:.48,metalness:.78,color:2501170}),o=new $t({map:t.goldFoil.map,normalMap:t.goldFoil.normalMap,normalScale:new ot(1.35,1.35),roughnessMap:t.goldFoil.roughnessMap,roughness:.34,metalness:.86,color:15119952}),l=new $t({map:t.solarPanel.map,normalMap:t.solarPanel.normalMap,normalScale:new ot(.7,.7),roughnessMap:t.solarPanel.roughnessMap,roughness:.11,metalness:.55,color:13690111,envMapIntensity:2}),c=new zl({color:726568,roughness:.06,metalness:.15,clearcoat:1,clearcoatRoughness:.05,reflectivity:1,envMapIntensity:2.2}),h=new $t({map:t.thermalFabric.map,normalMap:t.thermalFabric.normalMap,normalScale:new ot(1.25,1.25),roughnessMap:t.thermalFabric.roughnessMap,roughness:.72,metalness:.04,color:16051938});Js(h,{sssColor:16763520,thickness:.75,power:2.4,distortion:.45,ambient:.12,sunDirUniform:e});const u=new $t({map:t.tireMesh.map,normalMap:t.tireMesh.normalMap,normalScale:new ot(1.9,1.9),roughnessMap:t.tireMesh.roughnessMap,roughness:.82,metalness:.24}),m=new $t({color:15099932,roughness:.36,metalness:.25}),p=new Y(new Kt(1.78,.42,3.65),o);p.position.set(0,.12,.02),p.castShadow=!0,p.receiveShadow=!0,this.chassisGroup.add(p);for(const xt of[-1,1]){const Pt=new Y(new Kt(.14,.24,3.92),a);Pt.position.set(xt*.94,.08,0),Pt.castShadow=!0,this.chassisGroup.add(Pt);const L=new Y(new Kt(.28,.34,1.45),o);L.position.set(xt*1,.34,.18),L.castShadow=!0,this.chassisGroup.add(L)}const g=new Y(new Kt(1.76,.76,1.85),i);g.position.set(0,.68,-.58),g.castShadow=!0,g.receiveShadow=!0,this.chassisGroup.add(g);const v=new Y(new Kt(1.62,.56,.92),i);v.position.set(0,.54,-1.68),v.rotation.x=.28,v.castShadow=!0,this.chassisGroup.add(v);const f=new Y(new Kt(1.52,.46,.78),c);f.position.set(0,.84,-1.36),f.rotation.x=-.34,this.chassisGroup.add(f);const d=new Y(new Ft(.055,.055,1.92,12),r);d.rotation.z=Math.PI/2,d.position.set(0,.14,-2.14),d.castShadow=!0,this.chassisGroup.add(d);const x=new Y(new Ft(.68,.76,1.38,16,1,!1,0,Math.PI),h);x.rotation.z=Math.PI/2,x.rotation.y=Math.PI/2,x.scale.set(1.05,.72,1),x.position.set(0,.98,.55),x.castShadow=!0,x.receiveShadow=!0,this.chassisGroup.add(x);const _=new Y(new as(.76,.045,10,22,Math.PI),m);_.position.set(0,.92,-.18),_.castShadow=!0,this.chassisGroup.add(_);const M=new Y(new as(.74,.045,10,22,Math.PI),r);M.position.set(0,.9,1.25),M.castShadow=!0,this.chassisGroup.add(M);const R=new Y(new Kt(1.66,.56,1.42),r);R.position.set(0,.58,1.18),R.castShadow=!0,R.receiveShadow=!0,this.chassisGroup.add(R);for(const xt of[-1,1]){const Pt=new Y(new Ft(.18,.18,.95,14),i);Pt.rotation.x=Math.PI/2,Pt.position.set(xt*.62,.96,1.28),Pt.castShadow=!0,this.chassisGroup.add(Pt);const L=new Y(new Kt(.24,.34,.42),a);L.position.set(xt*.46,.56,1.98),L.rotation.x=-.3,this.chassisGroup.add(L);const Qt=new Y(new Kt(.92,.05,1.38),r);Qt.position.set(xt*.66,1.32,.88),Qt.rotation.z=xt*-.16,Qt.rotation.x=.08,Qt.castShadow=!0,this.chassisGroup.add(Qt);const Ct=new Y(new Oe(.86,1.3),l);Ct.rotation.x=-Math.PI/2,Ct.position.y=.028,Qt.add(Ct)}const E=new Y(new Ft(.05,.06,.78,10),r);E.position.set(-.48,1.42,-.78),E.castShadow=!0,this.chassisGroup.add(E);const T=new Y(new Kt(.42,.16,.22),i);T.position.set(-.48,1.84,-.78),T.castShadow=!0,this.chassisGroup.add(T);for(const xt of[-.11,.11]){const Pt=new Y(new Ft(.048,.048,.06,12),c);Pt.rotation.x=Math.PI/2,Pt.position.set(-.48+xt,1.84,-.9),this.chassisGroup.add(Pt)}const A=new Y(new Ft(.06,.08,.45,10),a);A.position.set(.54,1.24,-.45),this.chassisGroup.add(A),this.dishPivot=new ne,this.dishPivot.position.set(.54,1.5,-.45),this.chassisGroup.add(this.dishPivot);const S=[new ot(.01,0),new ot(.18,.03),new ot(.36,.11),new ot(.48,.22)],y=new Y(new er(S,20),new $t({color:15132910,roughness:.34,metalness:.65,side:Be}));y.rotation.x=Math.PI/2,y.castShadow=!0,this.dishPivot.add(y);const P=new Y(new Ft(.018,.025,.34,8),o);P.rotation.x=Math.PI/2,P.position.z=.18,this.dishPivot.add(P),this.headLensMat=new $t({color:16777215,emissive:14676735,emissiveIntensity:3.4,roughness:.1});const U=Xl({color:13362943,opacity:.085,timeUniform:n,intensityUniform:this.headBeamIntensity}),I=U.clone();I.uniforms.uIntensity=this.headBeamIntensity,I.uniforms.uTime=n;const z=new Ft(.14,2.5,14,18,1,!0);z.translate(0,-7,0),z.rotateX(Math.PI/2);const H=(xt,Pt)=>{const L=new Y(new Kt(.24,.15,.18),a);L.position.set(xt,.56,-2.06),this.chassisGroup.add(L);const Qt=new Y(new Oe(.2,.11),this.headLensMat);Qt.position.set(xt,.56,-2.155),Qt.rotation.y=Math.PI,this.chassisGroup.add(Qt);const Ct=new Oh(15660799,26,62,Math.PI*.24,.58,1.55);Ct.position.set(xt,.56,-2.14),Ct.target.position.set(xt*1.15,-.5,-18),this.chassisGroup.add(Ct),this.chassisGroup.add(Ct.target);const Lt=new Y(z,Pt?U:I);Lt.position.set(xt,.54,-2.16),Lt.rotation.x=-.06,this.chassisGroup.add(Lt),Pt?(this.headSpotLeft=Ct,this.headBeamLeft=Lt):(this.headSpotRight=Ct,this.headBeamRight=Lt)};H(-.62,!0),H(.62,!1),this.brakeMat=new $t({color:16720401,emissive:16720401,emissiveIntensity:1.4,roughness:.2});for(const xt of[-1,1]){const Pt=new Y(new Kt(.36,.08,.06),this.brakeMat);Pt.position.set(xt*.54,.72,1.92),this.chassisGroup.add(Pt)}this.beaconBulb=new $t({color:16755234,emissive:16746496,emissiveIntensity:3,roughness:.15});const W=new Y(new ze(.065,10,10),this.beaconBulb);W.position.set(0,1.66,1.25),this.chassisGroup.add(W),this.beaconLight=new Jn(16750882,1.8,7,2),this.beaconLight.position.copy(W.position),this.chassisGroup.add(this.beaconLight),this.armTurret=new ne,this.armTurret.position.set(.74,.66,-1.52),this.chassisGroup.add(this.armTurret);const J=new Y(new Ft(.11,.13,.18,12),a);this.armTurret.add(J),this.armUpper=new ne,this.armUpper.position.set(0,.09,0),this.armTurret.add(this.armUpper);const B=new Y(new Kt(.08,.62,.08),m);B.position.set(0,.31,0),this.armUpper.add(B),this.armFore=new ne,this.armFore.position.set(0,.62,0),this.armUpper.add(this.armFore);const tt=new Y(new Kt(.065,.58,.065),r);tt.position.set(0,.29,0),this.armFore.add(tt);const Z=new Y(new Ft(.065,.08,.18,10),a);Z.position.set(0,.62,0),this.armFore.add(Z);const st=new Ft(.014,.032,3.6,8);st.translate(0,1.8,0),this.laserBeam=new Y(st,new Ie({color:3732223,transparent:!0,opacity:.85,blending:En,depthWrite:!1})),this.laserBeam.position.set(0,.68,0),this.laserBeam.visible=!1,this.armFore.add(this.laserBeam),this.laserGlow=new Jn(3732223,0,8,2),this.laserGlow.position.set(0,.72,0),this.armFore.add(this.laserGlow),this.armUpper.rotation.x=.72,this.armFore.rotation.x=-2.15;const At=[{name:"FL",x:-1.32,y:.04,z:-1.48,steer:1},{name:"FR",x:1.32,y:.04,z:-1.48,steer:1},{name:"ML",x:-1.38,y:.04,z:.04,steer:0},{name:"MR",x:1.38,y:.04,z:.04,steer:0},{name:"RL",x:-1.32,y:.04,z:1.54,steer:-.44},{name:"RR",x:1.32,y:.04,z:1.54,steer:-.44}],Ot=this.createContactAOTexture(),q=new Oe(1.35,1.35);q.rotateX(-Math.PI/2);const Q=new Kt(.56,.055,.14),rt=new Ft(.048,.038,.68,10),nt=new Ft(this.wheelRadius,this.wheelRadius,this.wheelWidth,28,1);nt.rotateZ(Math.PI/2);const ct=new Ft(this.wheelRadius*.58,this.wheelRadius*.58,this.wheelWidth*1.03,18);ct.rotateZ(Math.PI/2);const _t=new Ft(.15,.18,this.wheelWidth*1.12,12);_t.rotateZ(Math.PI/2);const Rt=new Ft(this.wheelRadius+.09,this.wheelRadius+.09,this.wheelWidth+.06,14,1,!0,-Math.PI*.34,Math.PI*.68);Rt.rotateY(Math.PI/2),Rt.rotateZ(Math.PI/2),At.forEach((xt,Pt)=>{const L=xt.x<0,Qt=L?-1:1,Ct=new ne;Ct.position.set(xt.x,xt.y-this.suspensionRestLength*.5,xt.z),this.chassisGroup.add(Ct);const Lt=new ne;Ct.add(Lt);const Mt=new Y(Rt,i);Mt.castShadow=!0,Lt.add(Mt);const Jt=new Y(new Ft(.22,.22,.24,12),a);Jt.rotation.z=Math.PI/2,Jt.position.x=-Qt*.16,Lt.add(Jt);const dt=new ne;Lt.add(dt);const D=new Y(nt,u);D.castShadow=!0,D.receiveShadow=!0,dt.add(D);const w=new Y(ct,r);dt.add(w);const k=new Y(_t,m);dt.add(k);for(let ht=0;ht<6;ht++){const gt=new Y(new Kt(this.wheelWidth*1.07,.055,this.wheelRadius*1.08),a);gt.rotation.x=ht*Math.PI/3,dt.add(gt)}const K=new Y(Q,r);K.castShadow=!0,this.chassisGroup.add(K);const it=new Y(Q,a);it.castShadow=!0,this.chassisGroup.add(it);const j=new Y(rt,m);j.castShadow=!0,this.chassisGroup.add(j);const Et=new Y(q,new Ie({map:Ot,transparent:!0,opacity:.72,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3}));this.aoGroup.add(Et),this.wheels.push({index:Pt,name:xt.name,localHardpoint:new C(xt.x,xt.y,xt.z),isLeft:L,steerFactor:xt.steer,hubGroup:Ct,steerGroup:Lt,wheelMesh:dt,upperArm:K,lowerArm:it,strutMesh:j,suspensionOffset:-this.suspensionRestLength*.5,steerAngle:0,spinAngle:0,grounded:!0,slip:0,worldContact:new C,contactNormal:new C(0,1,0),contactAO:Et})});const Xt=new Oe(3.4,5.2);Xt.rotateX(-Math.PI/2),this.chassisAO=new Y(Xt,new Ie({map:Ot,transparent:!0,opacity:.78,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2})),this.aoGroup.add(this.chassisAO),this.cockpitMount.position.set(0,1.38,-1.02),this.chassisGroup.add(this.cockpitMount),this.wheelCamMount.position.set(-2.95,.62,1.95),this.chassisGroup.add(this.wheelCamMount)}createContactAOTexture(){const e=document.createElement("canvas");e.width=128,e.height=128;const n=e.getContext("2d"),i=n.createRadialGradient(64,64,10,64,64,62);return i.addColorStop(0,"rgba(0, 0, 0, 0.85)"),i.addColorStop(.52,"rgba(0, 0, 0, 0.48)"),i.addColorStop(.82,"rgba(0, 0, 0, 0.14)"),i.addColorStop(1,"rgba(0, 0, 0, 0.0)"),n.fillStyle=i,n.fillRect(0,0,128,128),new ls(e)}setHeadlights(t){this.headlightsEnabled=t,this.headSpotLeft.visible=t,this.headSpotRight.visible=t,this.headBeamLeft.visible=t,this.headBeamRight.visible=t,this.headLensMat.emissiveIntensity=t?3.4:.08}updateVisuals(t){const{dt:e,time:n,earthDir:i,braking:r,airborneDustLevel:a,volumetricScale:o,terrainHeightAtChassis:l,terrainNormalAtChassis:c,samplingTargetWorld:h,samplingActive:u}=t,m=new C,p=new C,g=new C,v=new C(0,1,0),f=new C(1,0,0),d=new pn;for(let I=0;I<this.wheels.length;I++){const z=this.wheels[I],H=z.isLeft?-1:1,W=z.localHardpoint.x,J=z.localHardpoint.y+z.suspensionOffset,B=z.localHardpoint.z;z.hubGroup.position.set(W,J,B),z.steerGroup.rotation.y=z.steerAngle,z.wheelMesh.rotation.x=z.spinAngle;const tt=H*.86,Z=W-H*.16;m.set(tt,.24,B),p.set(Z,J+.12,B),z.upperArm.position.copy(m).add(p).multiplyScalar(.5),g.subVectors(p,m);const st=g.length();z.upperArm.scale.set(st/.56,1,1),d.setFromUnitVectors(f,g.normalize()),z.upperArm.quaternion.copy(d),m.set(tt,-.02,B),p.set(Z,J-.1,B),z.lowerArm.position.copy(m).add(p).multiplyScalar(.5),g.subVectors(p,m);const At=g.length();z.lowerArm.scale.set(At/.56,1,1),d.setFromUnitVectors(f,g.normalize()),z.lowerArm.quaternion.copy(d),m.set(tt+H*.08,.44,B),p.set(Z-H*.04,J+.04,B),z.strutMesh.position.copy(m).add(p).multiplyScalar(.5),g.subVectors(p,m);const Ot=g.length();z.strutMesh.scale.set(1,Ot/.68,1),d.setFromUnitVectors(v,g.normalize()),z.strutMesh.quaternion.copy(d),z.grounded?(z.contactAO.visible=!0,z.contactAO.position.copy(z.worldContact).addScaledVector(z.contactNormal,.035),z.contactAO.quaternion.setFromUnitVectors(v,z.contactNormal)):z.contactAO.visible=!1}const x=Math.max(0,this.root.position.y-l),_=Ce.clamp(1-(x-.55)*.45,0,.84);this.chassisAO.visible=_>.02,this.chassisAO.material.opacity=_,this.chassisAO.position.set(this.root.position.x,l+.045,this.root.position.z);const M=new C(0,0,-1).applyQuaternion(this.root.quaternion),R=new C().crossVectors(M,c).normalize(),E=new C().crossVectors(c,R).normalize(),T=new se().makeBasis(R,c,E.negate());this.chassisAO.quaternion.setFromRotationMatrix(T);const A=this.root.quaternion.clone().invert(),S=i.clone().applyQuaternion(A).normalize(),y=new pn().setFromUnitVectors(new C(0,0,1),S);this.dishPivot.quaternion.slerp(y,Math.min(1,e*2.5)),this.brakeMat.emissiveIntensity=r?5.2:1.1;const P=Math.pow(Math.max(0,Math.sin(n*4.2)),8);this.beaconBulb.emissiveIntensity=.6+P*4.5,this.beaconLight.intensity=.25+P*2.4;const U=this.headlightsEnabled?(.04+Ce.clamp(a,0,1.2)*.85)*o:0;if(this.headBeamIntensity.value=Ce.lerp(this.headBeamIntensity.value,U,Math.min(1,e*6)),u&&h){const I=this.chassisGroup.worldToLocal(h.clone()),z=I.x-this.armTurret.position.x,H=I.z-this.armTurret.position.z,W=Math.atan2(z,H);this.armTurret.rotation.y=Ce.lerp(this.armTurret.rotation.y,W,Math.min(1,e*5)),this.armUpper.rotation.x=Ce.lerp(this.armUpper.rotation.x,1.12+Math.sin(n*5)*.06,Math.min(1,e*5)),this.armFore.rotation.x=Ce.lerp(this.armFore.rotation.x,.55+Math.cos(n*6)*.08,Math.min(1,e*5)),this.laserBeam.visible=!0,this.laserGlow.intensity=3.2+Math.sin(n*24)*1.1}else this.armTurret.rotation.y=Ce.lerp(this.armTurret.rotation.y,0,Math.min(1,e*4)),this.armUpper.rotation.x=Ce.lerp(this.armUpper.rotation.x,.72,Math.min(1,e*4)),this.armFore.rotation.x=Ce.lerp(this.armFore.rotation.x,-2.15,Math.min(1,e*4)),this.laserBeam.visible=!1,this.laserGlow.intensity=0}}class Xm{constructor(t,e){this.rover=t,this.terrain=e,this.resetAtBase()}position=new C(0,1.1,0);velocity=new C;quaternion=new pn;angularVelocity=new C;state={speedMs:0,forwardSpeedMs:0,pitchDeg:0,rollDeg:0,headingDeg:0,slipRatio:0,groundedWheels:6,isOverturned:!1,surfaceType:"outpost_pad",motorLoad:0,terrainHeightUnderChassis:0,terrainNormalUnderChassis:new C(0,1,0)};mass=780;invMass=1/780;invInertia=new C(1/1280,1/1550,1/820);currentSteer=0;wheelAngularVel=[0,0,0,0,0,0];prevCompression=[.25,.25,.25,.25,.25,.25];overturnedTimer=0;scrapeCooldown=0;extraColliders=[];forceAcc=new C;torqueAcc=new C;tmpV1=new C;tmpV2=new C;tmpV3=new C;tmpUp=new C;tmpFwd=new C;tmpRight=new C;tmpNormal=new C;addStaticCollider(t,e,n,i){this.extraColliders.push({x:t,y:e,z:n,radius:i})}resetAtBase(){const n=this.terrain.getHeight(0,0);this.position.set(0,n+1.05,0),this.velocity.set(0,0,0),this.quaternion.setFromEuler(new $e(0,-.16,0)),this.angularVelocity.set(0,0,0),this.currentSteer=0,this.wheelAngularVel.fill(0),this.prevCompression.fill(.25),this.overturnedTimer=0,this.state.isOverturned=!1,this.syncRoverTransform()}triggerSelfRight(){const t=this.terrain.getHeight(this.position.x,this.position.z),e=new $e().setFromQuaternion(this.quaternion,"YXZ");this.quaternion.setFromEuler(new $e(0,e.y,0)),this.position.y=Math.max(this.position.y+.95,t+1.35),this.velocity.set(0,1.4,0),this.angularVelocity.set(0,0,0),this.overturnedTimer=0,this.state.isOverturned=!1}step(t,e,n,i,r,a){const o=Math.min(t,.05),l=3,c=o/l;for(let h=0;h<l;h++)this.stepSub(c,e,n,i,r,a);this.syncRoverTransform(),this.computeTelemetry()}stepSub(t,e,n,i,r,a){this.forceAcc.set(0,-this.mass*n,0),this.torqueAcc.set(0,0,0),this.tmpRight.set(1,0,0).applyQuaternion(this.quaternion),this.tmpUp.set(0,1,0).applyQuaternion(this.quaternion),this.tmpFwd.set(0,0,-1).applyQuaternion(this.quaternion);const o=this.velocity.length(),l=this.velocity.dot(this.tmpFwd),h=.54*$(1-o*.024,.42,1),u=-e.steer*h;this.currentSteer=Yt(this.currentSteer,u,$(t*8.5,0,1));const m=1+(i.tires-1)*.18,p=1+(i.suspension-1)*.16,g=1-(i.suspension-1)*.21,v=$(n/1.62,.45,6.2),f=3650*(.45+.55*v)*p,d=920*Math.sqrt(.45+.55*v)*Math.sqrt(p),x=1150*Math.sqrt(.45+.55*v)*Math.sqrt(p),_=e.boost?24.5:17.5,M=r?e.throttle:0,R=(e.boost?1.48:1)*(1+(i.tires-1)*.12);let E=0,T=0,A=0,S="regolith";const y=this.rover.suspensionRestLength,P=this.rover.wheelRadius;for(let Z=0;Z<this.rover.wheels.length;Z++){const st=this.rover.wheels[Z],At=st.steerFactor<0?st.steerFactor*$(1-o*.08,.15,1):st.steerFactor;st.steerAngle=this.currentSteer*At;const Ot=this.tmpV1.copy(st.localHardpoint).applyQuaternion(this.quaternion).add(this.position),q=Ot.x-this.tmpUp.x*(y*.6),Q=Ot.z-this.tmpUp.z*(y*.6),rt=this.terrain.getSurfaceInfo(q,Q,this.tmpNormal),nt=Math.max(.28,this.tmpUp.dot(rt.normal)),_t=(Ot.y-rt.height)/nt-P;if(this.tmpUp.y>.25&&_t<y){E++,S=rt.surfaceType,st.grounded=!0;const Rt=$(y-_t,0,y*1.12),Xt=(Rt-this.prevCompression[Z])/t;if(this.prevCompression[Z]=Rt,st.suspensionOffset=-(y-Math.min(Rt,y*.96)),st.worldContact.set(q,rt.height,Q),st.contactNormal.copy(rt.normal),Rt>y*.94&&Xt>5.4){const Ut=$((Xt-5.4)*.11*g,.04,.55);a({severity:Ut,point:st.worldContact.clone(),isRolloverScrape:!1})}const xt=Xt>=0?d:x;let Pt=Math.max(0,Rt*f+Xt*xt);Rt>y*.95&&(Pt+=(Rt-y*.95)*f*4),Pt=Math.min(Pt,this.mass*24);const L=this.tmpV2.copy(rt.normal).lerp(this.tmpUp,.32).normalize(),Qt=this.tmpV3.copy(L).multiplyScalar(Pt);this.addForceAtPoint(Qt,Ot);const Ct=this.tmpV2.subVectors(st.worldContact,this.position),Lt=new C().crossVectors(this.angularVelocity,Ct).add(this.velocity),Mt=this.tmpFwd.clone().applyAxisAngle(this.tmpUp,st.steerAngle);Mt.addScaledVector(rt.normal,-Mt.dot(rt.normal)).normalize();const Jt=new C().crossVectors(Mt,rt.normal).normalize(),dt=Lt.dot(Mt),D=Lt.dot(Jt),w=rt.traction*m,k=(Pt+260*w)*w*1.15;let K=0;if(e.brake)K=-$(dt*950,-k*1.15,k*1.15),this.wheelAngularVel[Z]=Yt(this.wheelAngularVel[Z],0,$(t*12,0,1));else if(Math.abs(M)>.02){const Ut=$(Math.abs(dt)/_,0,1.3),qt=Math.sign(M)===Math.sign(dt)||Math.abs(dt)<.8?$(1.12-Ut*.92,.04,1.15):1.45,kt=M*690*R*qt;K=$(kt,-k,k);const ce=Math.max(0,(Math.abs(kt)-k*.68)/(k+1)),N=dt/P+Math.sign(M)*ce*14.5;this.wheelAngularVel[Z]=Yt(this.wheelAngularVel[Z],N,$(t*10,0,1)),A+=Math.abs(M)*(.65+ce*.65)*(e.boost?1.6:1)}else{const Ut=(rt.surfaceType==="crater_dust"?95:52)*$(Math.abs(dt),0,2);K=-Math.sign(dt)*Math.min(Ut,Math.abs(dt)*180),this.wheelAngularVel[Z]=Yt(this.wheelAngularVel[Z],dt/P,$(t*14,0,1))}const it=540*w,j=-D*it,Et=Math.sqrt(Math.max(100,k*k-K*K*.65)),ht=$(j,-Et,Et),gt=this.wheelAngularVel[Z]*P,jt=$(Math.abs(gt-dt)/(Math.abs(dt)+2.4),0,1),lt=$(Math.abs(D)/(Math.abs(dt)+3.2),0,1);st.slip=$(Math.max(jt,lt*.9),0,1),T+=st.slip;const yt=Mt.multiplyScalar(K).addScaledVector(Jt,ht),It=Ot.clone().addScaledVector(this.tmpUp,-.32);this.addForceAtPoint(yt,It)}else st.grounded=!1,st.slip=0,this.prevCompression[Z]=0,st.suspensionOffset=Yt(st.suspensionOffset,-y,$(t*9,0,1)),Math.abs(M)>.05?(this.wheelAngularVel[Z]=Yt(this.wheelAngularVel[Z],M*18,$(t*4,0,1)),A+=Math.abs(M)*.25):this.wheelAngularVel[Z]*=1-$(t*1.2,0,.2);st.spinAngle-=this.wheelAngularVel[Z]*t}if(E>=3){const Z=this.angularVelocity.clone().applyQuaternion(this.quaternion.clone().invert()),st=240*p,At=new C(-Z.x*st*1.1,-Z.y*280,-Z.z*st*1.45);this.torqueAcc.add(At.applyQuaternion(this.quaternion))}else if(E===0){this.angularVelocity.multiplyScalar(1-$(t*.45,0,.2));const Z=new C(e.throttle*110,-e.steer*140,0).applyQuaternion(this.quaternion);this.torqueAcc.add(Z)}const U=this.terrain.getSurfaceInfo(this.position.x,this.position.z,this.tmpNormal);this.state.terrainHeightUnderChassis=U.height,this.state.terrainNormalUnderChassis.copy(U.normal);const I=U.height+(this.tmpUp.y<.3?.78:.48);if(this.position.y<I){const Z=I-this.position.y;this.position.y=I;const st=this.velocity.dot(U.normal);if(st<0){const At=-st;if(this.velocity.addScaledVector(U.normal,At*1.18),this.velocity.multiplyScalar(.92),this.angularVelocity.multiplyScalar(.86),At>3.2&&this.scrapeCooldown<=0){const Ot=$((At-3.2)*.14*g,.05,.6);a({severity:Ot,point:this.position.clone().setY(U.height+.2),isRolloverScrape:this.tmpUp.y<.35}),this.scrapeCooldown=.4}}else this.forceAcc.y+=Z*4200}this.velocity.addScaledVector(this.forceAcc,this.invMass*t),this.velocity.lengthSq()>1296&&this.velocity.setLength(36),this.position.addScaledVector(this.velocity,t);const z=this.quaternion.clone().invert(),H=this.torqueAcc.clone().applyQuaternion(z),J=new C(H.x*this.invInertia.x,H.y*this.invInertia.y,H.z*this.invInertia.z).applyQuaternion(this.quaternion);this.angularVelocity.addScaledVector(J,t),this.angularVelocity.multiplyScalar(1-$(t*.25,0,.1));const B=this.angularVelocity.length();if(B>1e-5){const Z=new pn().setFromAxisAngle(this.angularVelocity.clone().divideScalar(B),B*t);this.quaternion.premultiply(Z).normalize()}this.resolveObstacleCollisions(g,a);const tt=this.terrain.worldHalf-55;Math.abs(this.position.x)>tt&&(this.position.x=Math.sign(this.position.x)*tt,this.velocity.x*=-.35),Math.abs(this.position.z)>tt&&(this.position.z=Math.sign(this.position.z)*tt,this.velocity.z*=-.35),this.scrapeCooldown>0&&(this.scrapeCooldown-=t),this.tmpUp.y<.24&&o<3.5?this.overturnedTimer+=t:this.tmpUp.y>.55&&(this.overturnedTimer=Math.max(0,this.overturnedTimer-t*2)),this.state.isOverturned=this.overturnedTimer>1.1,this.state.groundedWheels=E,this.state.slipRatio=E>0?T/E:0,this.state.surfaceType=S,this.state.motorLoad=A/6,this.state.forwardSpeedMs=l}addForceAtPoint(t,e){this.forceAcc.add(t);const n=e.clone().sub(this.position);this.torqueAcc.add(n.cross(t))}resolveObstacleCollisions(t,e){const i=r=>{for(let a=0;a<r.length;a++){const o=r[a],l=this.position.x-o.x,c=this.position.z-o.z,h=1.62+o.radius,u=l*l+c*c;if(u>=h*h||u<1e-6||this.position.y-o.y>o.radius+1.25)continue;const m=Math.sqrt(u),p=l/m,g=c/m,v=h-m;this.position.x+=p*v,this.position.z+=g*v;const f=this.velocity.x*p+this.velocity.z*g;if(f<0){const d=-f,x=.28;if(this.velocity.x-=(1+x)*f*p,this.velocity.z-=(1+x)*f*g,this.velocity.y+=Math.min(d*.14,1.8),this.angularVelocity.y+=(p*this.velocity.z-g*this.velocity.x)*.08,d>2.4&&this.scrapeCooldown<=0){const _=$((d-2.4)*.095*t,.04,.65);e({severity:_,point:new C(o.x+p*o.radius,this.position.y,o.z+g*o.radius),isRolloverScrape:!1}),this.scrapeCooldown=.28}}}};i(this.terrain.colliders),i(this.extraColliders)}syncRoverTransform(){this.rover.root.position.copy(this.position),this.rover.root.quaternion.copy(this.quaternion)}computeTelemetry(){this.state.speedMs=this.velocity.length();const t=new C(0,0,-1).applyQuaternion(this.quaternion),e=new C(1,0,0).applyQuaternion(this.quaternion);this.state.pitchDeg=Ce.radToDeg(Math.asin($(t.y,-1,1))),this.state.rollDeg=Ce.radToDeg(Math.asin($(e.y,-1,1)));const n=Ce.radToDeg(Math.atan2(t.x,-t.z));this.state.headingDeg=(n+360)%360}}class qm{mesh;maxQuads=3600;quadCursor=0;positions;normals;uvs;colors;geometry;wheelStates=[];halfWidth=.25;tmpMove=new C;tmpSide=new C;tmpL=new C;tmpR=new C;constructor(t){const e=this.maxQuads*4,n=this.maxQuads*6;this.positions=new Float32Array(e*3),this.normals=new Float32Array(e*3),this.uvs=new Float32Array(e*2),this.colors=new Float32Array(e*3);const i=new Uint32Array(n);for(let a=0;a<this.maxQuads;a++){const o=a*4,l=a*6;i[l]=o,i[l+1]=o+1,i[l+2]=o+2,i[l+3]=o+2,i[l+4]=o+1,i[l+5]=o+3}this.geometry=new we,this.geometry.setAttribute("position",new pe(this.positions,3)),this.geometry.setAttribute("normal",new pe(this.normals,3)),this.geometry.setAttribute("uv",new pe(this.uvs,2)),this.geometry.setAttribute("color",new pe(this.colors,3)),this.geometry.setIndex(new pe(i,1)),this.geometry.setDrawRange(0,0);const r=new $t({map:t.tireTrack.map,normalMap:t.tireTrack.normalMap,normalScale:new ot(2.4,2.4),alphaMap:t.tireTrack.alphaMap,transparent:!0,opacity:.88,roughness:.96,metalness:0,vertexColors:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4});this.mesh=new Y(this.geometry,r),this.mesh.receiveShadow=!0,this.mesh.frustumCulled=!1,this.mesh.name="PersistentTireTracks";for(let a=0;a<6;a++)this.wheelStates.push({hasPrev:!1,prevPos:new C,prevLeft:new C,prevRight:new C,prevNormal:new C(0,1,0),uvDist:0})}clear(){this.quadCursor=0,this.geometry.setDrawRange(0,0);for(const t of this.wheelStates)t.hasPrev=!1,t.uvDist=0}update(t,e){let n=!1;for(let i=0;i<t.wheels.length;i++){const r=t.wheels[i],a=this.wheelStates[i];if(!r.grounded){a.hasPrev=!1;continue}const o=e.getSurfaceInfo(r.worldContact.x,r.worldContact.z),l=o.surfaceType==="outpost_pad",c=r.worldContact.clone().addScaledVector(o.normal,.032);if(!a.hasPrev){a.hasPrev=!0,a.prevPos.copy(c),a.prevNormal.copy(o.normal);const d=new C(1,0,0).applyQuaternion(t.root.quaternion);d.addScaledVector(o.normal,-d.dot(o.normal)).normalize(),a.prevLeft.copy(c).addScaledVector(d,-this.halfWidth),a.prevRight.copy(c).addScaledVector(d,this.halfWidth);continue}this.tmpMove.subVectors(c,a.prevPos);const h=this.tmpMove.length();if(h<.42)continue;if(h>6){a.hasPrev=!1;continue}this.tmpMove.divideScalar(h),this.tmpSide.crossVectors(this.tmpMove,o.normal).normalize();const u=this.halfWidth*(1+r.slip*.22);this.tmpL.copy(c).addScaledVector(this.tmpSide,-u),this.tmpR.copy(c).addScaledVector(this.tmpSide,u),this.tmpL.y=e.getHeight(this.tmpL.x,this.tmpL.z)+.032,this.tmpR.y=e.getHeight(this.tmpR.x,this.tmpR.z)+.032;const m=a.uvDist,p=m+h*.65,g=l?.96:Math.max(.45,.88-r.slip*.34-(o.dustiness>1?.1:0)),f=this.quadCursor%this.maxQuads*4;this.writeVert(f,a.prevLeft,a.prevNormal,0,m,g),this.writeVert(f+1,a.prevRight,a.prevNormal,1,m,g),this.writeVert(f+2,this.tmpL,o.normal,0,p,g),this.writeVert(f+3,this.tmpR,o.normal,1,p,g),this.quadCursor++,a.prevPos.copy(c),a.prevLeft.copy(this.tmpL),a.prevRight.copy(this.tmpR),a.prevNormal.copy(o.normal),a.uvDist=p,n=!0}if(n){const i=Math.min(this.quadCursor,this.maxQuads);this.geometry.setDrawRange(0,i*6),this.geometry.attributes.position.needsUpdate=!0,this.geometry.attributes.normal.needsUpdate=!0,this.geometry.attributes.uv.needsUpdate=!0,this.geometry.attributes.color.needsUpdate=!0}}writeVert(t,e,n,i,r,a){const o=t*3,l=t*2;this.positions[o]=e.x,this.positions[o+1]=e.y,this.positions[o+2]=e.z,this.normals[o]=n.x,this.normals[o+1]=n.y,this.normals[o+2]=n.z,this.uvs[l]=i,this.uvs[l+1]=r,this.colors[o]=a,this.colors[o+1]=a,this.colors[o+2]=a}}class Ym{group=new ne;airborneDustMetric=0;maxDust=1600;dustPool=[];dustCursor=0;dustPositions;dustSizes;dustAlphas;dustColors;dustGeom;dustMat;maxRocks=180;rockPool=[];rockCursor=0;rockInstanced;dummy=new me;spawnAccum=0;constructor(t,e){this.group.name="LunarBallisticParticles",this.dustPositions=new Float32Array(this.maxDust*3),this.dustSizes=new Float32Array(this.maxDust),this.dustAlphas=new Float32Array(this.maxDust),this.dustColors=new Float32Array(this.maxDust*3);for(let a=0;a<this.maxDust;a++)this.dustPool.push({active:!1,pos:new C(0,-9999,0),vel:new C,age:0,maxAge:1,size:.4,brightness:1,isSpark:!1}),this.dustPositions[a*3+1]=-9999;this.dustGeom=new we,this.dustGeom.setAttribute("position",new pe(this.dustPositions,3)),this.dustGeom.setAttribute("aSize",new pe(this.dustSizes,1)),this.dustGeom.setAttribute("aAlpha",new pe(this.dustAlphas,1)),this.dustGeom.setAttribute("aColor",new pe(this.dustColors,3)),this.dustMat=new Me({transparent:!0,depthWrite:!1,uniforms:{uSprite:{value:t.dustSprite},uSunDir:e,uPixelRatio:{value:Math.min(window.devicePixelRatio,2)},uVolumetricGlow:{value:1}},vertexShader:`
        attribute float aSize;
        attribute float aAlpha;
        attribute vec3 aColor;
        varying float vAlpha;
        varying vec3 vColor;
        varying float vForwardScatter;
        uniform vec3 uSunDir;
        uniform float uPixelRatio;

        void main() {
          vAlpha = aAlpha;
          vColor = aColor;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec3 viewDir = normalize(wp.xyz - cameraPosition);
          // Localized Mie-like forward scattering when sunlight passes through airborne lunar dust!
          float cosTheta = dot(viewDir, normalize(uSunDir));
          vForwardScatter = pow(clamp(cosTheta * 0.5 + 0.5, 0.0, 1.0), 4.0);

          vec4 mv = viewMatrix * wp;
          gl_Position = projectionMatrix * mv;
          float dist = max(-mv.z, 1.0);
          gl_PointSize = clamp((aSize * 290.0 * uPixelRatio) / dist, 1.0, 130.0);
        }
      `,fragmentShader:`
        uniform sampler2D uSprite;
        uniform float uVolumetricGlow;
        varying float vAlpha;
        varying vec3 vColor;
        varying float vForwardScatter;

        void main() {
          if (vAlpha <= 0.005) discard;
          vec4 tex = texture2D(uSprite, gl_PointCoord);
          float alpha = tex.a * vAlpha;
          if (alpha <= 0.005) discard;
          // Sunlit warm-white rim scatter through airborne dust grains
          vec3 scatterTint = vec3(1.18, 1.14, 1.06) * vForwardScatter * 0.72 * uVolumetricGlow;
          vec3 finalCol = tex.rgb * vColor + scatterTint * tex.rgb;
          gl_FragColor = vec4(finalCol, alpha);
        }
      `});const n=new Fl(this.dustGeom,this.dustMat);n.frustumCulled=!1,this.group.add(n);const i=new ir(.11,0),r=new $t({map:t.rock.map,normalMap:t.rock.normalMap,roughness:.92,metalness:.05,color:8159110});this.rockInstanced=new Xs(i,r,this.maxRocks),this.rockInstanced.castShadow=!0,this.rockInstanced.frustumCulled=!1,this.dummy.position.set(0,-9999,0),this.dummy.scale.setScalar(.001),this.dummy.updateMatrix();for(let a=0;a<this.maxRocks;a++)this.rockPool.push({active:!1,pos:new C(0,-9999,0),vel:new C,rot:new $e,rotVel:new C,scale:1,bounces:0,age:0}),this.rockInstanced.setMatrixAt(a,this.dummy.matrix);this.rockInstanced.instanceMatrix.needsUpdate=!0,this.group.add(this.rockInstanced)}spawnImpactBurst(t,e){const n=Math.floor($(16+e*55,16,70));for(let r=0;r<n;r++){const a=Math.random()*Math.PI*2,o=(1.6+Math.random()*5.2)*(.6+e),l=1.4+Math.random()*4.4*(.6+e),c=r<n*.35;this.emitDust(t.x+(Math.random()-.5)*.5,t.y+.15,t.z+(Math.random()-.5)*.5,Math.cos(a)*o,l,Math.sin(a)*o,c?.22:.7+Math.random()*.9,c?1.1:2.6,c)}const i=Math.floor($(6+e*18,6,24));for(let r=0;r<i;r++){const a=Math.random()*Math.PI*2,o=(1.5+Math.random()*4.6)*(.7+e);this.emitRock(t.x,t.y+.18,t.z,Math.cos(a)*o,1.8+Math.random()*3.8,Math.sin(a)*o,.55+Math.random()*1.15)}}spawnSamplingSparks(t,e){const n=Math.max(1,Math.floor(e*45));for(let i=0;i<n;i++){const r=Math.random()*Math.PI*2,a=.8+Math.random()*2.4,o=this.dustPool[this.dustCursor];this.dustCursor=(this.dustCursor+1)%this.maxDust,o.active=!0,o.pos.set(t.x+(Math.random()-.5)*.6,t.y+.65,t.z+(Math.random()-.5)*.6),o.vel.set(Math.cos(r)*a,1.4+Math.random()*2.5,Math.sin(r)*a),o.age=0,o.maxAge=.9+Math.random()*.7,o.size=.24+Math.random()*.18,o.brightness=2,o.isSpark=!0;const l=(this.dustCursor-1+this.maxDust)%this.maxDust*3;this.dustColors[l]=.35,this.dustColors[l+1]=1.45,this.dustColors[l+2]=1.8}}emitDust(t,e,n,i,r,a,o,l,c=!1){const h=this.dustCursor;this.dustCursor=(this.dustCursor+1)%this.maxDust;const u=this.dustPool[h];u.active=!0,u.pos.set(t,e,n),u.vel.set(i,r,a),u.age=0,u.maxAge=l,u.size=o,u.brightness=c?2.4:.72+Math.random()*.32,u.isSpark=c;const m=h*3;if(c)this.dustColors[m]=2.4,this.dustColors[m+1]=1.35,this.dustColors[m+2]=.45;else{const p=.64+Math.random()*.22;this.dustColors[m]=p,this.dustColors[m+1]=p,this.dustColors[m+2]=p*.99}}emitRock(t,e,n,i,r,a,o){const l=this.rockCursor;this.rockCursor=(this.rockCursor+1)%this.maxRocks;const c=this.rockPool[l];c.active=!0,c.pos.set(t,e,n),c.vel.set(i,r,a),c.rot.set(Math.random()*6,Math.random()*6,Math.random()*6),c.rotVel.set((Math.random()-.5)*11,(Math.random()-.5)*11,(Math.random()-.5)*11),c.scale=o,c.bounces=0,c.age=0}update(t){const{dt:e,gravity:n,dustDensity:i,volumetricGlow:r,rover:a,roverVelocity:o,terrain:l}=t;this.dustMat.uniforms.uVolumetricGlow.value=r;const c=o.length(),h=new C(0,0,-1).applyQuaternion(a.root.quaternion);if(i>.02&&(c>.85||a.wheels.some(v=>v.grounded&&v.slip>.16))){this.spawnAccum+=e*i;const v=.018;for(;this.spawnAccum>=v;){this.spawnAccum-=v;for(let f=0;f<a.wheels.length;f++){const d=a.wheels[f];if(!d.grounded)continue;const x=l.getSurfaceInfo(d.worldContact.x,d.worldContact.z),_=(c*.36+d.slip*8.5)*x.dustiness;if(_<.75)continue;const M=$(_*.28,.05,1);if(Math.random()>M)continue;const R=o.dot(h)>=-.2?-1:1,E=h.clone().multiplyScalar(R),T=(Math.random()-.5)*(.9+d.slip*1.4),A=new C(1,0,0).applyQuaternion(a.root.quaternion),S=o.x*.42+E.x*(1.8+_*.65)+A.x*T,y=1.15+Math.random()*$(_*.42,.6,4.2),P=o.z*.42+E.z*(1.8+_*.65)+A.z*T;this.emitDust(d.worldContact.x+(Math.random()-.5)*.28,d.worldContact.y+.12,d.worldContact.z+(Math.random()-.5)*.28,S,y,P,.34+Math.random()*.48+d.slip*.35,2.4+Math.random()*2.2,!1),Math.random()<.14*$(d.slip+c*.04,0,1)&&this.emitRock(d.worldContact.x,d.worldContact.y+.14,d.worldContact.z,S*1.15,y*1.1+.5,P*1.15,.42+Math.random()*.95)}}}let u=0;const m=a.root.position.x,p=a.root.position.z;for(let v=0;v<this.maxDust;v++){const f=this.dustPool[v];if(!f.active){this.dustAlphas[v]=0;continue}f.age+=e,f.vel.y-=n*e,f.pos.addScaledVector(f.vel,e);const d=l.getHeight(f.pos.x,f.pos.z);if(f.age>=f.maxAge||f.pos.y<=d-.05){f.active=!1,this.dustAlphas[v]=0,this.dustPositions[v*3+1]=-9999;continue}const x=f.age/f.maxAge,_=v*3;this.dustPositions[_]=f.pos.x,this.dustPositions[_+1]=f.pos.y,this.dustPositions[_+2]=f.pos.z,this.dustSizes[v]=f.isSpark?f.size*(1-x*.5):f.size*(.75+x*.85),this.dustAlphas[v]=f.isSpark?(1-x)*.95:Math.sin($(x*5,0,1)*Math.PI*.5)*(1-x*.72)*.56;const M=(f.pos.x-m)*(f.pos.x-m)+(f.pos.z-p)*(f.pos.z-p);!f.isSpark&&M<225&&u++}this.airborneDustMetric=Ce.lerp(this.airborneDustMetric,$(u/85,0,1.4),$(e*4,0,1)),this.dustGeom.attributes.position.needsUpdate=!0,this.dustGeom.attributes.aSize.needsUpdate=!0,this.dustGeom.attributes.aAlpha.needsUpdate=!0,this.dustGeom.attributes.aColor.needsUpdate=!0;let g=!1;for(let v=0;v<this.maxRocks;v++){const f=this.rockPool[v];if(!f.active)continue;g=!0,f.age+=e,f.vel.y-=n*e,f.pos.addScaledVector(f.vel,e),f.rot.x+=f.rotVel.x*e,f.rot.y+=f.rotVel.y*e,f.rot.z+=f.rotVel.z*e;const d=l.getHeight(f.pos.x,f.pos.z);if(f.pos.y<=d+.06)if(f.pos.y=d+.06,f.bounces<2&&Math.abs(f.vel.y)>.65)f.vel.y=-f.vel.y*.38,f.vel.x*=.62,f.vel.z*=.62,f.rotVel.multiplyScalar(.65),f.bounces++;else{f.active=!1,this.dummy.position.set(0,-9999,0),this.dummy.scale.setScalar(.001),this.dummy.updateMatrix(),this.rockInstanced.setMatrixAt(v,this.dummy.matrix);continue}if(f.age>5.5){f.active=!1,this.dummy.position.set(0,-9999,0),this.dummy.scale.setScalar(.001),this.dummy.updateMatrix(),this.rockInstanced.setMatrixAt(v,this.dummy.matrix);continue}this.dummy.position.copy(f.pos),this.dummy.rotation.copy(f.rot),this.dummy.scale.setScalar(f.scale),this.dummy.updateMatrix(),this.rockInstanced.setMatrixAt(v,this.dummy.matrix)}g&&(this.rockInstanced.instanceMatrix.needsUpdate=!0)}}const ql={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class cs{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const $m=new Ha(-1,1,1,-1,0,1);class jm extends we{constructor(){super(),this.setAttribute("position",new le([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new le([0,2,0,0,2,0],2))}}const Km=new jm;class Yl{constructor(t){this._mesh=new Y(Km,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,$m)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class Ca extends cs{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof Me?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=rs.clone(t.uniforms),this.material=new Me({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Yl(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class ol extends cs{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const i=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}}class Zm extends cs{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class Qm{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new ot);this._width=n.width,this._height=n.height,e=new Ye(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:un}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Ca(ql),this.copyPass.material.blending=bn,this.clock=new Vh}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let i=0,r=this.passes.length;i<r;i++){const a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){const o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}ol!==void 0&&(a instanceof ol?n=!0:a instanceof Zm&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new ot);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Jm extends cs{constructor(t,e,n=null,i=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Tt}render(t,e,n){const i=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=i}}const t0={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Tt(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class Bi extends cs{constructor(t,e,n,i){super(),this.strength=e!==void 0?e:1,this.radius=n,this.threshold=i,this.resolution=t!==void 0?new ot(t.x,t.y):new ot(256,256),this.clearColor=new Tt(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Ye(r,a,{type:un}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const m=new Ye(r,a,{type:un});m.texture.name="UnrealBloomPass.h"+u,m.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(m);const p=new Ye(r,a,{type:un});p.texture.name="UnrealBloomPass.v"+u,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),r=Math.round(r/2),a=Math.round(a/2)}const o=t0;this.highPassUniforms=rs.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Me({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new ot(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new C(1,1,1),new C(1,1,1),new C(1,1,1),new C(1,1,1),new C(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const h=ql;this.copyUniforms=rs.clone(h.uniforms),this.blendMaterial=new Me({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:En,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Tt,this.oldClearAlpha=1,this.basic=new Ie,this.fsQuad=new Yl(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new ot(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(t,e,n,i,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=Bi.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=Bi.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),o=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(n),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=a}getSeparableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new Me({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new ot(.5,.5)},direction:{value:new ot(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new Me({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}Bi.BlurDirectionX=new ot(1,0);Bi.BlurDirectionY=new ot(0,1);class e0{constructor(t,e,n,i){this.renderer=t,this.scene=e,this.camera=n,this.roverRoot=i;const r=window.innerWidth,a=window.innerHeight,o=Math.min(window.devicePixelRatio,2),l=new Ye(Math.floor(r*o),Math.floor(a*o),{type:un,samples:2});this.roverMaskTarget=new Ye(Math.max(1,Math.floor(r*o/2)),Math.max(1,Math.floor(a*o/2)),{minFilter:ke,magFilter:ke}),this.composer=new Qm(t,l);const c=new Jm(e,n);this.composer.addPass(c),this.motionBlurPass=new Ca({uniforms:{tDiffuse:{value:null},tRoverMask:{value:this.roverMaskTarget.texture},uBlurAmount:{value:0},uCenter:{value:new ot(.5,.5)},uLateralShift:{value:0}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform sampler2D tRoverMask;
        uniform float uBlurAmount;
        uniform vec2 uCenter;
        uniform float uLateralShift;
        varying vec2 vUv;

        void main() {
          vec4 base = texture2D(tDiffuse, vUv);
          if (uBlurAmount < 0.002) {
            gl_FragColor = base;
            return;
          }

          // Sample dilated rover mask so rover edges stay razor-sharp without background smear bleed
          vec2 px = vec2(0.004, 0.007);
          float m0 = texture2D(tRoverMask, vUv).r;
          float m1 = texture2D(tRoverMask, vUv + vec2(px.x, 0.0)).r;
          float m2 = texture2D(tRoverMask, vUv - vec2(px.x, 0.0)).r;
          float m3 = texture2D(tRoverMask, vUv + vec2(0.0, px.y)).r;
          float m4 = texture2D(tRoverMask, vUv - vec2(0.0, px.y)).r;
          float roverProtect = max(m0, max(max(m1, m2), max(m3, m4)));

          if (roverProtect > 0.45) {
            gl_FragColor = base;
            return;
          }

          // Velocity-aligned radial + yaw streak vector away from vanishing point
          vec2 dir = (vUv - uCenter) + vec2(uLateralShift * 0.25, 0.0);
          float edgeWeight = smoothstep(0.10, 0.78, length(vUv - uCenter));
          vec2 stepVec = dir * uBlurAmount * (0.28 + 0.72 * edgeWeight) * 0.042;

          vec4 acc = base;
          float weightSum = 1.0;
          const int SAMPLES = 8;
          for (int i = 1; i <= SAMPLES; i++) {
            float fi = float(i) / float(SAMPLES);
            vec2 suv = clamp(vUv - stepVec * fi, vec2(0.001), vec2(0.999));
            // Never pull bright rover pixels into adjacent blurred ground pixels
            float sampleIsRover = texture2D(tRoverMask, suv).r;
            float w = (1.0 - fi * 0.65) * (1.0 - sampleIsRover);
            acc += texture2D(tDiffuse, suv) * w;
            weightSum += w;
          }

          vec4 blurred = acc / weightSum;
          gl_FragColor = mix(blurred, base, smoothstep(0.05, 0.45, roverProtect));
        }
      `}),this.composer.addPass(this.motionBlurPass),this.bloomPass=new Bi(new ot(r,a),.24,.42,1.75),this.composer.addPass(this.bloomPass),this.finalPass=new Ca({uniforms:{tDiffuse:{value:null},uExposure:{value:1.08},uGrainStrength:{value:.25},uVignette:{value:.34},uTime:{value:0},uImpactShake:{value:0}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform float uExposure;
        uniform float uGrainStrength;
        uniform float uVignette;
        uniform float uTime;
        uniform float uImpactShake;
        varying vec2 vUv;

        // Fitted ACES Filmic Tone Mapping (Narkowicz 2015)
        vec3 ACESFilm(vec3 x) {
          float a = 2.51;
          float b = 0.03;
          float c = 2.43;
          float d = 0.59;
          float e = 0.14;
          return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
        }

        float hash12(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        void main() {
          // Subtle radial lens chromatic dispersion on screen edges + impact boost
          vec2 fromCenter = vUv - 0.5;
          float r2 = dot(fromCenter, fromCenter);
          float ca = (0.0012 + uImpactShake * 0.0065) * r2;
          vec3 hdr;
          hdr.r = texture2D(tDiffuse, vUv + fromCenter * ca).r;
          hdr.g = texture2D(tDiffuse, vUv).g;
          hdr.b = texture2D(tDiffuse, vUv - fromCenter * ca).b;

          // Apply exposure & ACES Filmic Tone Mapping
          vec3 col = ACESFilm(max(hdr, vec3(0.0)) * uExposure);

          // Authentic high-contrast lunar grading: keep vacuum shadows deep pure black
          col = pow(col, vec3(1.03));
          // Slight sRGB encoding since EffectComposer outputs directly to screen
          col = pow(col, vec3(1.0 / 2.2));

          // Subtle cinematic optical vignette
          float vig = 1.0 - smoothstep(0.32, 0.96, length(fromCenter) * 1.28) * uVignette;
          col *= vig;

          // Subtle animated photographic 35mm film grain (stronger in midtones, quiet in pure vacuum black)
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          float grain = (hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0) - 0.5) * 0.075 * uGrainStrength;
          col += grain * smoothstep(0.015, 0.22, luma);

          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `}),this.composer.addPass(this.finalPass)}composer;bloomPass;motionBlurPass;finalPass;roverMaskTarget;roverMaskMat=new Ie({color:16777215});blackColor=new Tt(0);resize(t,e){const n=Math.min(window.devicePixelRatio,2);this.composer.setPixelRatio(n),this.composer.setSize(t,e),this.bloomPass.setSize(t,e),this.roverMaskTarget.setSize(Math.max(1,Math.floor(t*n/2)),Math.max(1,Math.floor(e*n/2)))}render(t){const n=Ce.clamp((t.roverSpeedMs-3.5)/18,0,1)*t.motionBlurSetting;if(this.motionBlurPass.uniforms.uBlurAmount.value=n,this.motionBlurPass.uniforms.uCenter.value.copy(t.roverScreenCenter),this.motionBlurPass.uniforms.uLateralShift.value=Ce.clamp(t.lateralTurnRate*.4,-1,1),n>=.002&&t.keepRoverSharp){const i=[];for(let o=0;o<this.scene.children.length;o++){const l=this.scene.children[o];i.push(l.visible),l.visible=l===this.roverRoot}const r=this.scene.overrideMaterial,a=this.scene.background;this.scene.overrideMaterial=this.roverMaskMat,this.scene.background=this.blackColor,this.renderer.setRenderTarget(this.roverMaskTarget),this.renderer.clear(),this.renderer.render(this.scene,this.camera),this.renderer.setRenderTarget(null),this.scene.overrideMaterial=r,this.scene.background=a;for(let o=0;o<this.scene.children.length;o++)this.scene.children[o].visible=i[o]}else n>=.002&&!t.keepRoverSharp&&(this.renderer.setRenderTarget(this.roverMaskTarget),this.renderer.setClearColor(0,1),this.renderer.clear(),this.renderer.setRenderTarget(null));this.bloomPass.strength=t.bloomStrength,this.finalPass.uniforms.uExposure.value=t.exposure,this.finalPass.uniforms.uGrainStrength.value=t.filmGrain,this.finalPass.uniforms.uTime.value=t.time,this.finalPass.uniforms.uImpactShake.value=t.impactShake,this.composer.render()}}class n0{constructor(t,e){this.camera=t,e.addEventListener("pointerdown",n=>{(n.button===0||n.button===2)&&(this.dragging=!0,this.lastMouseX=n.clientX,this.lastMouseY=n.clientY)}),window.addEventListener("pointerup",()=>{this.dragging=!1}),window.addEventListener("pointermove",n=>{if(!this.dragging)return;const i=n.clientX-this.lastMouseX,r=n.clientY-this.lastMouseY;this.lastMouseX=n.clientX,this.lastMouseY=n.clientY,this.orbitYaw-=i*.0055,this.orbitPitch=$(this.orbitPitch+r*.0045,.05,1.32)}),e.addEventListener("wheel",n=>{(this.mode==="orbit"||this.mode==="chase")&&(this.orbitDist=$(this.orbitDist+n.deltaY*.006,5.2,24))},{passive:!0})}mode="chase";impactShake=0;orbitYaw=.25;orbitPitch=.26;orbitDist=9.5;dragging=!1;lastMouseX=0;lastMouseY=0;smoothPos=new C(0,4.5,19);smoothLook=new C(0,1.5,6);suspImpulse=0;prevRoverY=1;currentFov=58;briefingAngle=0;tmpTargetPos=new C;tmpLookTarget=new C;tmpFwd=new C;tmpUp=new C;tmpProj=new C;cycleMode(){const t=["chase","cockpit","orbit","wheel","tactical"],e=(t.indexOf(this.mode)+1)%t.length;return this.mode=t[e],this.mode}addImpactShake(t){this.impactShake=$(this.impactShake+t*.95,0,1)}snapToRover(t){const e=new C(0,0,-1).applyQuaternion(t.root.quaternion);this.smoothPos.copy(t.root.position).addScaledVector(e,-8.5).add(new C(0,3.6,0)),this.smoothLook.copy(t.root.position).add(new C(0,1.3,0)),this.prevRoverY=t.root.position.y}update(t){const{dt:e,time:n,rover:i,roverVel:r,terrain:a,isBriefing:o,boostActive:l}=t,c=r.length(),h=(i.root.position.y-this.prevRoverY)/Math.max(e,.005);if(this.prevRoverY=i.root.position.y,this.suspImpulse=Yt(this.suspImpulse,$(h*.055,-.42,.42),$(e*8,0,1)),this.impactShake=Math.max(0,this.impactShake-e*2.4),o){this.briefingAngle+=e*.08;const v=Math.sin(this.briefingAngle)*.22,f=i.root.position.x+Math.sin(.28+v)*9.5,d=i.root.position.z+Math.cos(.28+v)*9.5,x=Math.max(a.getHeight(f,d)+2.2,i.root.position.y+2.65);return this.camera.position.lerp(new C(f,x,d),$(e*3,0,1)),this.camera.lookAt(i.root.position.x+1.8,i.root.position.y+3.2,i.root.position.z-16),this.setFov(58,e),{roverScreenCenter:new ot(.5,.5),keepRoverSharp:!0}}this.tmpFwd.set(0,0,-1).applyQuaternion(i.root.quaternion),this.tmpUp.set(0,1,0).applyQuaternion(i.root.quaternion);const u=new C(this.tmpFwd.x,0,this.tmpFwd.z);u.lengthSq()<.01&&u.set(0,0,-1),u.normalize();let m=!0,p=57+$(c*.72,0,14)+(l?4:0);if(this.mode==="chase"){const v=$(this.orbitDist*.85,6.8,12.5)+$(c*.12,0,2.5),f=3.15+$(c*.04,0,.7)-this.suspImpulse*.65,d=u.clone();this.dragging?d.applyAxisAngle(new C(0,1,0),this.orbitYaw):(this.orbitYaw=Yt(this.orbitYaw,0,$(e*2.2,0,1)),d.applyAxisAngle(new C(0,1,0),this.orbitYaw)),this.tmpTargetPos.copy(i.root.position).addScaledVector(d,-v).add(new C(0,f,0));const x=a.getHeight(this.tmpTargetPos.x,this.tmpTargetPos.z);this.tmpTargetPos.y<x+1.35&&(this.tmpTargetPos.y=x+1.35),this.tmpLookTarget.copy(i.root.position).addScaledVector(d,5.2).add(new C(0,1.55+this.suspImpulse*.35,0)),this.smoothPos.lerp(this.tmpTargetPos,$(e*6.8,0,1)),this.smoothLook.lerp(this.tmpLookTarget,$(e*10.5,0,1)),this.camera.position.copy(this.smoothPos),this.camera.lookAt(this.smoothLook)}else if(this.mode==="cockpit")m=!1,p=68+$(c*.65,0,12),i.cockpitMount.getWorldPosition(this.tmpTargetPos),this.tmpLookTarget.copy(this.tmpTargetPos).addScaledVector(this.tmpFwd,24).addScaledVector(this.tmpUp,-1.2),this.camera.position.copy(this.tmpTargetPos),this.camera.up.lerp(this.tmpUp,$(e*8,0,1)),this.camera.lookAt(this.tmpLookTarget);else if(this.mode==="orbit"){p=56+$(c*.45,0,8);const v=this.orbitDist,f=i.root.position.x+Math.sin(this.orbitYaw)*Math.cos(this.orbitPitch)*v,d=i.root.position.y+1.2+Math.sin(this.orbitPitch)*v,x=i.root.position.z+Math.cos(this.orbitYaw)*Math.cos(this.orbitPitch)*v,_=a.getHeight(f,x);this.tmpTargetPos.set(f,Math.max(d,_+1.1),x),this.smoothPos.lerp(this.tmpTargetPos,$(e*9,0,1)),this.camera.up.set(0,1,0),this.camera.position.copy(this.smoothPos),this.camera.lookAt(i.root.position.x,i.root.position.y+.9,i.root.position.z)}else if(this.mode==="wheel"){p=62+$(c*.7,0,12),i.wheelCamMount.getWorldPosition(this.tmpTargetPos);const v=a.getHeight(this.tmpTargetPos.x,this.tmpTargetPos.z);this.tmpTargetPos.y=Math.max(this.tmpTargetPos.y,v+.55),this.smoothPos.lerp(this.tmpTargetPos,$(e*12,0,1)),this.camera.up.set(0,1,0),this.camera.position.copy(this.smoothPos),this.tmpLookTarget.copy(i.root.position).addScaledVector(this.tmpFwd,2.2).add(new C(0,.45,0)),this.camera.lookAt(this.tmpLookTarget)}else p=52,this.tmpTargetPos.set(i.root.position.x-u.x*16,i.root.position.y+24,i.root.position.z-u.z*16),this.smoothPos.lerp(this.tmpTargetPos,$(e*5.5,0,1)),this.camera.up.set(0,1,0),this.camera.position.copy(this.smoothPos),this.camera.lookAt(i.root.position.x,i.root.position.y,i.root.position.z);if(this.impactShake>.01){const v=this.impactShake*.24;this.camera.position.x+=Math.sin(n*47)*v,this.camera.position.y+=Math.cos(n*53)*v}return this.mode!=="cockpit"&&this.camera.up.set(0,1,0),this.setFov(p,e),this.tmpProj.copy(i.root.position).add(new C(0,.75,0)).project(this.camera),{roverScreenCenter:new ot($(this.tmpProj.x*.5+.5,.15,.85),$(this.tmpProj.y*.5+.5,.15,.85)),keepRoverSharp:m}}setFov(t,e){this.currentFov=Yt(this.currentFov,t,$(e*5.5,0,1)),Math.abs(this.camera.fov-this.currentFov)>.05&&(this.camera.fov=this.currentFov,this.camera.updateProjectionMatrix())}}class i0{ctx=null;masterGain=null;motorOsc1=null;motorOsc2=null;motorGain=null;rumbleGain=null;rumbleFilter=null;laserOsc=null;laserGain=null;initialized=!1;volume=.45;muted=!1;lastWarnTime=0;unlock(){if(this.initialized){this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume();return}const t=window.AudioContext||window.webkitAudioContext;if(t)try{const e=new t;this.ctx=e;const n=e.createGain();n.gain.value=this.muted?0:this.volume,n.connect(e.destination),this.masterGain=n;const i=e.createGain();i.gain.value=0;const r=e.createBiquadFilter();r.type="lowpass",r.frequency.value=900,i.connect(r),r.connect(n);const a=e.createOscillator();a.type="triangle",a.frequency.value=85,a.connect(i),a.start();const o=e.createOscillator();o.type="sine",o.frequency.value=170;const l=e.createGain();l.gain.value=.35,o.connect(l),l.connect(i),o.start(),this.motorOsc1=a,this.motorOsc2=o,this.motorGain=i;const c=e.sampleRate*2,h=e.createBuffer(1,c,e.sampleRate),u=h.getChannelData(0);for(let x=0;x<c;x++)u[x]=Math.random()*2-1;const m=e.createBufferSource();m.buffer=h,m.loop=!0;const p=e.createBiquadFilter();p.type="bandpass",p.frequency.value=140,p.Q.value=1.2;const g=e.createGain();g.gain.value=0,m.connect(p),p.connect(g),g.connect(n),m.start(),this.rumbleFilter=p,this.rumbleGain=g;const v=e.createOscillator();v.type="sawtooth",v.frequency.value=320;const f=e.createBiquadFilter();f.type="bandpass",f.frequency.value=640,f.Q.value=4;const d=e.createGain();d.gain.value=0,v.connect(f),f.connect(d),d.connect(n),v.start(),this.laserOsc=v,this.laserGain=d,this.initialized=!0}catch{}}setVolume(t,e){this.volume=$(t,0,1),this.muted=e,this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(e?0:this.volume,this.ctx.currentTime,.05)}updateContinuous(t){if(!this.initialized||!this.ctx||!this.motorGain||!this.motorOsc1||!this.motorOsc2)return;const e=this.ctx.currentTime,n=$(t.speedMs/22,0,1.15),i=68+n*240+t.motorLoad*65;this.motorOsc1.frequency.setTargetAtTime(i,e,.06),this.motorOsc2.frequency.setTargetAtTime(i*2.02,e,.06);const r=$(t.motorLoad*.14+n*.06,0,.18);if(this.motorGain.gain.setTargetAtTime(r,e,.08),this.rumbleGain&&this.rumbleFilter){const a=t.groundedWheels/6,o=$((n*.16+t.slipRatio*.22)*a,0,.26);this.rumbleGain.gain.setTargetAtTime(o,e,.06),this.rumbleFilter.frequency.setTargetAtTime(110+n*280+t.slipRatio*220,e,.06)}this.laserGain&&this.laserOsc&&(this.laserGain.gain.setTargetAtTime(t.extracting?.08:0,e,.05),t.extracting&&this.laserOsc.frequency.setTargetAtTime(340+Math.sin(e*26)*45,e,.02)),t.lowVitalAlert&&e-this.lastWarnTime>2.4&&(this.lastWarnTime=e,this.playBeep(760,.11,.09,"sine"))}playImpact(t){if(!this.ctx||!this.masterGain)return;const e=this.ctx.currentTime,n=this.ctx.createOscillator(),i=this.ctx.createGain();n.type="triangle",n.frequency.setValueAtTime(115+t*60,e),n.frequency.exponentialRampToValueAtTime(28,e+.22),i.gain.setValueAtTime($(.14+t*.45,.1,.52),e),i.gain.exponentialRampToValueAtTime(.001,e+.24),n.connect(i),i.connect(this.masterGain),n.start(e),n.stop(e+.26)}playRadarPing(){this.playBeep(1180,.28,.12,"sine"),setTimeout(()=>this.playBeep(1560,.22,.07,"sine"),130)}playSampleCollected(t=!1){(t?[523,659,784,1046,1318]:[523,659,880]).forEach((n,i)=>{setTimeout(()=>this.playBeep(n,.22,.12,"triangle"),i*85)})}playUpgradeChime(){[440,554,659,880].forEach((t,e)=>{setTimeout(()=>this.playBeep(t,.18,.1,"sine"),e*65)})}playDockChime(){[392,523,659].forEach((t,e)=>{setTimeout(()=>this.playBeep(t,.24,.1,"sine"),e*95)})}playBeep(t,e,n,i){if(!this.ctx||!this.masterGain)return;const r=this.ctx.currentTime,a=this.ctx.createOscillator(),o=this.ctx.createGain();a.type=i,a.frequency.setValueAtTime(t,r),o.gain.setValueAtTime(n,r),o.gain.exponentialRampToValueAtTime(.001,r+e),a.connect(o),o.connect(this.masterGain),a.start(r),a.stop(r+e+.02)}}const $l=[{key:"battery",title:"Solid-State Battery Array",subtitle:"Expands reserve kWh capacity & solar trickle charging rate.",costs:[180,340,580],statLine:s=>{const t=[100,150,215,300][s-1],e=["1.0×","1.45×","1.95×","2.6×"][s-1];return`${t} kWh • Solar ${e}`}},{key:"suspension",title:"Hydro-Pneumatic Suspension",subtitle:"Absorbs heavy crater landings, stabilizes roll & reduces impact damage.",costs:[160,320,540],statLine:s=>`Impact Damping -${["0%","22%","44%","64%"][s-1]} DMG`},{key:"tires",title:"Titanium-Mesh Traction Tires",subtitle:"Boosts loose crater regolith grip, hill-climbing torque & cuts wheel slip.",costs:[170,330,560],statLine:s=>`Traction ${["1.00×","1.18×","1.36×","1.54×"][s-1]} • Low Slip`},{key:"scanner",title:"Deep-Penetration Radar & Laser",subtitle:"Longer detection radius for minerals/derelicts & faster sample extraction.",costs:[150,290,500],statLine:s=>{const t=[240,390,620,1050][s-1],e=["3.0s","2.3s","1.7s","1.2s"][s-1];return`Radar ${t}m • Extract ${e}`}},{key:"storage",title:"Cargo Bay & Cryo O₂ Tanks",subtitle:"Increases sample storage slots & oxygen supply for deep-crater expeditions.",costs:[160,330,550],statLine:s=>{const t=[2,3,4,6][s-1],e=["3:30","5:00","7:00","9:30"][s-1];return`${t} Samples • ${e} O₂`}}],Ys=[{index:1,code:"EXP-01",title:"Mare Tranquillitatis Survey",region:"Near-Base Northern Flats",briefing:"Collect 2 basalts near Selene Outpost and return to the service bay.",requiredSamples:2,requiresRare:!1,completionBonus:220,targetCenter:new ot(0,-145)},{index:2,code:"EXP-02",title:"Twin-Rim Crater Assay",region:"Eastern Impact Complex",briefing:"Traverse loose ejecta slopes east of base to sample 2 impact breccia veins.",requiredSamples:2,requiresRare:!1,completionBonus:360,targetCenter:new ot(310,80)},{index:3,code:"EXP-03",title:"Serratus Basalt Ridge",region:"Western Highland Scarp",briefing:"Climb rocky highland ridges west of base and secure 3 anorthosite cores.",requiredSamples:3,requiresRare:!1,completionBonus:540,targetCenter:new ot(-380,95)},{index:4,code:"EXP-04",title:"Copernicus Debris Basin",region:"Southern Boulder Field",briefing:"Navigate dense crater boulders south of base and return 3 deep-ejecta samples.",requiredSamples:3,requiresRare:!1,completionBonus:720,targetCenter:new ot(-45,505)},{index:5,code:"EXP-05",title:"Tycho-IX Abyssal Crater",region:"Distant Northeast Giant Crater",briefing:"Descend into the distant Abyssal Crater, extract the Rare Mineral Core + 2 samples, and return to base.",requiredSamples:2,requiresRare:!0,completionBonus:1500,targetCenter:new ot(520,-560)}];class s0{constructor(t,e,n){this.poi=t,this.outpost=e,this.audio=n}status="briefing";failReason="";upgrades={battery:1,suspension:1,tires:1,scanner:1,storage:1};batteryKwh=100;oxygenSec=210;integrity=100;credits=0;currentExpedition=1;expeditionsCompleted=0;rareBanked=!1;totalSamplesBanked=0;salvageCount=0;distanceDrivenM=0;elapsedSec=0;cargo=[];expeditionBankedCounts={1:0,2:0,3:0,4:0,5:0};radarPulseAge=99;activeSamplingTarget=null;isSamplingNow=!1;activePrompt=null;toasts=[];nextToastId=1;wasDocked=!0;lastRoverPos=new C(0,0,0);zeroBatteryTimer=0;getBatteryMax(){return[100,150,215,300][this.upgrades.battery-1]}getSolarRate(){return[1.15,1.65,2.25,3][this.upgrades.battery-1]}getOxygenMax(){return[210,300,420,570][this.upgrades.storage-1]}getCargoCapacity(){return[2,3,4,6][this.upgrades.storage-1]}getScannerRange(){return[240,390,620,1050][this.upgrades.scanner-1]}getExtractDuration(){return[3,2.3,1.7,1.2][this.upgrades.scanner-1]}startNewMission(){this.status="playing",this.failReason="",this.upgrades.battery=1,this.upgrades.suspension=1,this.upgrades.tires=1,this.upgrades.scanner=1,this.upgrades.storage=1,this.batteryKwh=this.getBatteryMax(),this.oxygenSec=this.getOxygenMax(),this.integrity=100,this.credits=0,this.currentExpedition=1,this.expeditionsCompleted=0,this.rareBanked=!1,this.totalSamplesBanked=0,this.salvageCount=0,this.distanceDrivenM=0,this.elapsedSec=0,this.cargo=[],this.expeditionBankedCounts={1:0,2:0,3:0,4:0,5:0},this.zeroBatteryTimer=0,this.wasDocked=!0,this.toasts.length=0;for(const t of this.poi.minerals)t.collected=!1,t.extractProgress=0,t.discovered=t.expeditionIndex===1;for(const t of this.poi.abandoned)t.salvaged=!1,t.discovered=!1;this.pushToast("EXP-01 INITIATED","Follow the radar markers to collect 2 basalt samples and return to Selene Outpost.","info")}retryFromOutpost(){this.status="playing",this.failReason="",this.batteryKwh=this.getBatteryMax(),this.oxygenSec=this.getOxygenMax(),this.integrity=100,this.zeroBatteryTimer=0,this.wasDocked=!0;for(const t of this.cargo)t.collected=!1,t.extractProgress=0;this.cargo=[],this.pushToast("ROVER REDEPLOYED","Systems restored at Selene Service Bay. Unbanked cargo reset.","warn")}continueFreeRoam(){this.status="playing",this.batteryKwh=this.getBatteryMax(),this.oxygenSec=this.getOxygenMax(),this.integrity=100,this.pushToast("FREE EXPLORATION","Mission accomplished! Explore the Moon freely.","success")}triggerRadarPulse(t){if(this.status!=="playing"||this.radarPulseAge<2.2)return;this.radarPulseAge=0,this.batteryKwh=Math.max(0,this.batteryKwh-1.2),this.audio.playRadarPing();const e=this.getScannerRange()*1.4;let n=0;for(const i of this.poi.minerals)!i.collected&&!i.discovered&&t.distanceTo(i.position)<=e&&(i.discovered=!0,n++);for(const i of this.poi.abandoned)!i.salvaged&&!i.discovered&&t.distanceTo(i.position)<=e&&(i.discovered=!0,n++);this.pushToast("RADAR SWEEP COMPLETE",n>0?`Detected ${n} new surface signature${n>1?"s":""} within ${Math.round(e)}m.`:`Scanned ${Math.round(e)}m radius. Follow compass signatures.`,n>0?"success":"info")}purchaseUpgrade(t){const e=$l.find(r=>r.key===t);if(!e)return!1;const n=this.upgrades[t];if(n>=4)return!1;const i=e.costs[n-1];return this.credits<i?!1:(this.credits-=i,this.upgrades[t]=n+1,this.batteryKwh=this.getBatteryMax(),this.oxygenSec=this.getOxygenMax(),this.audio.playUpgradeChime(),this.pushToast("UPGRADE INSTALLED",`${e.title} upgraded to Level ${n+1}.`,"success"),!0)}applyImpactDamage(t,e){if(this.status!=="playing")return;const n=$(t*(e?22:34),1.5,42);this.integrity=Math.max(0,this.integrity-n),n>7&&this.pushToast("HULL IMPACT",`Chassis sustained ${Math.round(n)}% damage. Reduce speed on rough craters.`,"warn")}consumeSelfRightCost(){return this.batteryKwh<4?!1:(this.batteryKwh=Math.max(0,this.batteryKwh-10),this.integrity=Math.max(5,this.integrity-6),this.pushToast("RCS SELF-RIGHT","Thrusters fired (-10 kWh, -6% hull integrity).","warn"),!0)}pushToast(t,e,n){this.toasts.push({id:this.nextToastId++,title:t,detail:e,tone:n,expiresAt:performance.now()+4600}),this.toasts.length>3&&this.toasts.shift()}update(t){const{dt:e,roverPos:n,phys:i,headlightsOn:r,interactHeld:a,sunDir:o,freeExploreMode:l}=t,c=performance.now();for(let g=this.toasts.length-1;g>=0;g--)this.toasts[g].expiresAt<=c&&this.toasts.splice(g,1);this.radarPulseAge+=e;const h=this.outpost.isRoverInDockZone(n),u=i.terrainNormalUnderChassis.dot(o)>.08&&!i.isOverturned;if(this.status!=="playing")return{batteryNetRate:0,inOutpostZone:h,inSunlight:u,samplingWorldTarget:null};this.elapsedSec+=e;const m=n.distanceTo(this.lastRoverPos);m<10&&(this.distanceDrivenM+=m),this.lastRoverPos.copy(n);let p=0;if(h){this.wasDocked||(this.wasDocked=!0,this.audio.playDockChime(),this.bankCargoAtOutpost());const g=this.batteryKwh;this.batteryKwh=Math.min(this.getBatteryMax(),this.batteryKwh+48*e),p=(this.batteryKwh-g)/Math.max(e,.001),this.oxygenSec=Math.min(this.getOxygenMax(),this.oxygenSec+140*e),this.integrity=Math.min(100,this.integrity+35*e),this.zeroBatteryTimer=0}else{this.wasDocked=!1;const g=.22,v=i.motorLoad*(2.65+(i.pitchDeg>14?.95:0)),f=r?.24:0,d=this.isSamplingNow?1.4:0;p=(u?this.getSolarRate()*(i.speedMs<1.2?1:.45):0)-(g+v+f+d),l?this.batteryKwh=Math.max(this.getBatteryMax()*.5,this.batteryKwh):this.batteryKwh=$(this.batteryKwh+p*e,0,this.getBatteryMax());const _=this.integrity<40?1.65:1;l||(this.oxygenSec=Math.max(0,this.oxygenSec-e*_))}if(this.isSamplingNow=!1,this.activeSamplingTarget=null,this.activePrompt=null,i.isOverturned)this.activePrompt="[R] FIRE EMERGENCY RCS THRUSTERS TO SELF-RIGHT";else if(h)this.activePrompt="[U] OPEN SELENE OUTPOST UPGRADE BAY";else{let g=null,v=9.5;for(const x of this.poi.minerals){if(x.collected)continue;const _=n.distanceTo(x.position);_<v&&(v=_,g=x)}let f=null,d=10.5;for(const x of this.poi.abandoned){if(x.salvaged)continue;const _=n.distanceTo(x.position);_<d&&(d=_,f=x)}if(g)if(this.cargo.length>=this.getCargoCapacity()&&!g.isRare)this.activePrompt=`CARGO BAY FULL (${this.cargo.length}/${this.getCargoCapacity()}) — RETURN TO OUTPOST`;else if(i.speedMs>3.2)this.activePrompt=`SLOW DOWN TO EXTRACT ${g.name.toUpperCase()}`;else if(this.activePrompt=`[HOLD E] EXTRACT ${g.name.toUpperCase()}`,a){this.isSamplingNow=!0,this.activeSamplingTarget=g;const _=g.isRare?this.getExtractDuration()*1.45:this.getExtractDuration();g.extractProgress=$(g.extractProgress+e/_,0,1),g.extractProgress>=1&&(g.collected=!0,this.cargo.push(g),this.audio.playSampleCollected(g.isRare),this.pushToast(g.isRare?"RARE CORE SECURED!":"SAMPLE COLLECTED",`${g.name} stowed (${this.cargo.length}/${this.getCargoCapacity()}). Return to Outpost to bank!`,"success"))}else g.extractProgress=Math.max(0,g.extractProgress-e*.5);else f&&(this.activePrompt=`[PRESS E] SALVAGE ${f.name.toUpperCase()} (${f.bonusNote})`,a&&(f.salvaged=!0,this.salvageCount++,this.credits+=f.rewardCredits,this.batteryKwh=Math.min(this.getBatteryMax(),this.batteryKwh+f.rewardBattery/100*this.getBatteryMax()),this.oxygenSec=Math.min(this.getOxygenMax(),this.oxygenSec+f.rewardOxygen/100*this.getOxygenMax()),this.integrity=Math.min(100,this.integrity+f.rewardIntegrity),this.audio.playUpgradeChime(),this.pushToast("EQUIPMENT SALVAGED",`${f.name}: ${f.bonusNote}`,"success")))}return l||(this.integrity<=0?(this.status="lost",this.failReason="CRITICAL CHASSIS FAILURE — Rover destroyed by excessive terrain impact."):this.oxygenSec<=0?(this.status="lost",this.failReason="LIFE SUPPORT DEPLETED — Oxygen supply ran out before reaching Selene Outpost."):this.batteryKwh<=.01?p<=.05&&(this.zeroBatteryTimer+=e,this.zeroBatteryTimer>4&&(this.status="lost",this.failReason="BATTERY DEPLETED — Power cells exhausted outside Outpost range.")):this.zeroBatteryTimer=0),{batteryNetRate:p,inOutpostZone:h,inSunlight:u,samplingWorldTarget:this.activeSamplingTarget?this.activeSamplingTarget.position:null}}bankCargoAtOutpost(){if(this.cargo.length===0)return;let t=0,e=!1;for(const i of this.cargo)t+=i.creditValue,this.totalSamplesBanked++,i.isRare?(this.rareBanked=!0,e=!0):this.expeditionBankedCounts[i.expeditionIndex]=(this.expeditionBankedCounts[i.expeditionIndex]||0)+1;const n=this.cargo.length;for(this.cargo=[],this.credits+=t,this.pushToast(e?"RARE CRATER CORE BANKED!":"SAMPLES BANKED AT BASE",`Delivered ${n} sample${n>1?"s":""} for +${t} RC. Battery, O₂ & Hull restored.`,"success");this.currentExpedition<=5;){const i=Ys[this.currentExpedition-1],r=this.expeditionBankedCounts[i.index]>=i.requiredSamples,a=!i.requiresRare||this.rareBanked;if(r&&a)if(this.credits+=i.completionBonus,this.expeditionsCompleted=Math.max(this.expeditionsCompleted,i.index),this.audio.playSampleCollected(i.index===5),i.index<5){this.currentExpedition=i.index+1;const o=Ys[this.currentExpedition-1];for(const l of this.poi.minerals)l.expeditionIndex===this.currentExpedition&&(l.discovered=!0);this.pushToast(`${i.code} COMPLETE (+${i.completionBonus} RC)`,`Unlocked ${o.code}: ${o.title}. Press [U] to upgrade rover!`,"success")}else{this.status="won";break}else break}}buildTelemetry(t,e,n,i,r,a){const o=Ys[Math.min(this.currentExpedition-1,4)],l=t.distanceTo(this.outpost.dockCenter);let c=l,h="Selene Research Outpost";if(this.cargo.length<this.getCargoCapacity()||!this.rareBanked){let p=1/0;for(const g of this.poi.minerals){if(g.collected||g.expeditionIndex>this.currentExpedition&&!g.discovered)continue;const v=t.distanceTo(g.position);v<p&&(p=v,c=v,h=g.name)}p===1/0&&(c=l,h="Return to Selene Outpost")}else h="Return Cargo to Selene Outpost";const u=this.getBatteryMax(),m=this.getOxygenMax();return{status:this.status,failReason:this.failReason,speedMs:e.speedMs,speedKmh:e.speedMs*3.6,pitchDeg:e.pitchDeg,rollDeg:e.rollDeg,headingDeg:e.headingDeg,slipRatio:e.slipRatio,groundedWheels:e.groundedWheels,isOverturned:e.isOverturned,surfaceType:e.surfaceType,inOutpostZone:r,inSunlight:a,headlightsOn:n,batteryPct:this.batteryKwh/u*100,batteryKwh:this.batteryKwh,batteryMaxKwh:u,batteryNetRate:i,oxygenPct:this.oxygenSec/m*100,oxygenSecRemaining:this.oxygenSec,integrityPct:this.integrity,credits:this.credits,cargoCount:this.cargo.length,cargoCapacity:this.getCargoCapacity(),carryingRare:this.cargo.some(p=>p.isRare),rareBanked:this.rareBanked,currentExpedition:this.currentExpedition,expeditionsCompleted:this.expeditionsCompleted,expeditionSamplesBanked:this.expeditionBankedCounts[o.index]||0,expeditionSamplesRequired:o.requiredSamples,distanceDrivenM:this.distanceDrivenM,totalSamplesBanked:this.totalSamplesBanked,salvageCount:this.salvageCount,totalSalvageSites:this.poi.abandoned.length,elapsedSec:this.elapsedSec,nearestObjectiveDist:c,nearestObjectiveName:h,baseDistanceM:l,activePrompt:this.activePrompt,extractingProgress:this.activeSamplingTarget?this.activeSamplingTarget.extractProgress:0,extractingName:this.activeSamplingTarget?this.activeSamplingTarget.name:"",radarPulseAge:this.radarPulseAge,scannerRangeM:this.getScannerRange(),roverPos:t.clone()}}}const r0={outpost_pad:"OUTPOST PAD",regolith:"LUNAR REGOLITH",crater_dust:"LOOSE CRATER DUST",rock_ridge:"BASALT RIDGE",crater_floor:"CRATER BASIN"},a0={chase:"CHASE",cockpit:"COCKPIT",orbit:"ORBIT",wheel:"WHEEL",tactical:"TACTICAL"};class o0{constructor(t,e,n,i,r,a){this.terrain=e,this.poi=n,this.mission=i,this.settings=r,this.callbacks=a,this.root=t,this.buildDom(),this.bakeMinimapTerrain()}upgradeModalOpen=!1;settingsOpen=!1;root;minimapBgCanvas;minimapCtx;trailPoints=[];lastTrailX=9999;lastTrailZ=9999;compassStripEl;compassObjDistEl;compassHeadingEl;missionCodeEl;missionTitleEl;expProgressEl;cargoEl;creditsEl;rareEl;minimapBaseDistEl;minimapRangeEl;battTextEl;battBarEl;o2TextEl;o2BarEl;hullTextEl;hullBarEl;statusBadgeEl;slopeTextEl;speedValEl;speedMsEl;surfaceLabelEl;camBadgeEl;slipBarEl;slipPctEl;btnLightsEl;btnUpgradesEl;btnSettingsEl;promptEl;promptTextEl;extractWrapEl;extractFillEl;toastStackEl;briefingModalEl;upgradeModalEl;upgradeListEl;upgradeCreditsEl;upgradeNoteEl;settingsDrawerEl;endModalEl;endKickerEl;endTitleEl;endDescEl;endStatsEl;endActionsEl;lastToastKey="";lastEndStatus="briefing";buildDom(){this.root.innerHTML=`
      <!-- Top Navigation Radar Compass -->
      <div class="hud-panel compass-wrap">
        <div class="compass-strip" id="compass-strip">
          <div class="compass-center-tick"></div>
        </div>
        <div class="compass-subline">
          <span id="compass-obj-dist">OBJ: --</span>
          <span id="compass-hdg">HDG 000°</span>
        </div>
      </div>

      <!-- Top Left Compact Expedition & Sample Tracker -->
      <div class="hud-panel mission-card">
        <div class="mission-header">
          <span id="mission-code">EXP-01 / 05</span>
          <span id="exp-progress">0/2 SAMPLES</span>
        </div>
        <div class="mission-title" id="mission-title">Mare Tranquillitatis Survey</div>
        <div class="mission-meta">
          <div class="meta-pill"><span>CARGO BAY</span><strong id="hud-cargo">0 / 2</strong></div>
          <div class="meta-pill"><span>CREDITS</span><strong id="hud-credits" style="color:#ffae34">0 RC</strong></div>
          <div class="meta-pill rare-pill"><span>RARE CRATER CORE</span><strong id="hud-rare" style="color:#48fff4">PENDING</strong></div>
        </div>
      </div>

      <!-- Top Right Radar Minimap -->
      <div class="hud-panel minimap-wrap">
        <canvas class="minimap-canvas" id="minimap-canvas" width="180" height="180"></canvas>
        <div class="minimap-footer">
          <span id="minimap-base">BASE 0m</span>
          <span id="minimap-rng">RADAR 240m</span>
        </div>
      </div>

      <!-- Toast Stack -->
      <div class="toast-stack" id="toast-stack"></div>

      <!-- Center Contextual Action Prompt & Extraction Progress -->
      <div class="prompt-banner" id="prompt-banner">
        <span id="prompt-text"></span>
        <div class="extract-bar" id="extract-wrap" style="display:none">
          <div class="extract-bar-fill" id="extract-fill"></div>
        </div>
      </div>

      <!-- Bottom Left Survival Vitals -->
      <div class="hud-panel vitals-panel">
        <div class="vital-row">
          <div class="vital-label"><span class="tag">BATTERY</span><strong id="batt-text">100%</strong></div>
          <div class="vital-bar-bg"><div class="vital-bar-fill" id="batt-bar" style="width:100%;background:#38dcff"></div></div>
        </div>
        <div class="vital-row">
          <div class="vital-label"><span class="tag">OXYGEN (O₂)</span><strong id="o2-text">100%</strong></div>
          <div class="vital-bar-bg"><div class="vital-bar-fill" id="o2-bar" style="width:100%;background:#2ee696"></div></div>
        </div>
        <div class="vital-row">
          <div class="vital-label"><span class="tag">HULL INTEGRITY</span><strong id="hull-text">100%</strong></div>
          <div class="vital-bar-bg"><div class="vital-bar-fill" id="hull-bar" style="width:100%;background:#f0f6fc"></div></div>
        </div>
        <div class="vital-subrow">
          <span class="badge-inline badge-docked" id="status-badge">DOCKED</span>
          <span id="slope-text">PITCH 0° • ROLL 0°</span>
        </div>
      </div>

      <!-- Bottom Center Controls Strip -->
      <div class="hud-panel controls-hint">
        <b>WASD</b> Drive · <b>SHIFT</b> Boost · <b>SPACE</b> Brake · <b>E</b> Extract/Salvage · <b>F</b> Scan · <b>C</b> Cam · <b>L</b> Lights · <b>U</b> Upgrades · <b>TAB</b> Settings
      </div>

      <!-- Bottom Right Speedometer & Quick Controls -->
      <div class="hud-panel drive-panel">
        <div class="speed-row">
          <div>
            <span class="speed-big" id="speed-val">0</span><span class="speed-unit">km/h</span>
            <div style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim)" id="speed-ms">0.0 m/s</div>
          </div>
          <div class="surface-col">
            <strong id="surface-label">OUTPOST PAD</strong>
            <span id="cam-badge">CAM: CHASE</span>
          </div>
        </div>
        <div class="slip-bar-wrap">
          <span>SLIP</span>
          <div class="vital-bar-bg" style="flex:1"><div class="vital-bar-fill" id="slip-bar" style="width:0%;background:#ffae34"></div></div>
          <span id="slip-pct">0%</span>
        </div>
        <div class="hud-actions">
          <button class="hud-btn" id="btn-cam" title="Switch Camera (C)">CAM</button>
          <button class="hud-btn active" id="btn-lights" title="Toggle Headlights (L)">LITE</button>
          <button class="hud-btn" id="btn-scan" title="Radar Pulse (F)">SCAN</button>
          <button class="hud-btn" id="btn-upgrades" title="Outpost Upgrades (U)">UPGR</button>
          <button class="hud-btn" id="btn-settings" title="Simulation Settings (Tab)">SIM</button>
        </div>
      </div>

      <!-- Simulation Settings Drawer -->
      <div class="hud-panel settings-drawer" id="settings-drawer">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="modal-kicker">SIMULATION SETTINGS</span>
          <button class="hud-btn" id="btn-close-settings" style="padding:3px 8px">✕</button>
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>CAMERA PERSPECTIVE</span></div>
          <div class="cam-chips" id="cam-chips">
            <button class="cam-chip active" data-cam="chase">CHASE</button>
            <button class="cam-chip" data-cam="cockpit">COCKPIT</button>
            <button class="cam-chip" data-cam="orbit">ORBIT</button>
            <button class="cam-chip" data-cam="wheel">WHEEL</button>
            <button class="cam-chip" data-cam="tactical">TACTICAL</button>
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>GRAVITY</span><strong id="val-grav">1.62 m/s² (Moon)</strong></div>
          <input type="range" id="set-grav" min="0.8" max="9.81" step="0.02" value="1.62" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>SUN ELEVATION</span><strong id="val-sun">19°</strong></div>
          <input type="range" id="set-sun" min="6" max="65" step="1" value="19" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>BALLISTIC DUST DENSITY</span><strong id="val-dust">100%</strong></div>
          <input type="range" id="set-dust" min="0" max="1.5" step="0.05" value="1.0" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>MOTION BLUR</span><strong id="val-blur">65%</strong></div>
          <input type="range" id="set-blur" min="0" max="1" step="0.05" value="0.65" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>BLOOM HIGHLIGHTS</span><strong id="val-bloom">24%</strong></div>
          <input type="range" id="set-bloom" min="0" max="0.9" step="0.02" value="0.24" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>ACES EXPOSURE</span><strong id="val-exp">1.02</strong></div>
          <input type="range" id="set-exp" min="0.7" max="1.6" step="0.02" value="1.02" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>CINEMATIC FILM GRAIN</span><strong id="val-grain">25%</strong></div>
          <input type="range" id="set-grain" min="0" max="1" step="0.05" value="0.25" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>VOLUMETRIC SCATTER</span><strong id="val-vol">100%</strong></div>
          <input type="range" id="set-vol" min="0" max="1.5" step="0.05" value="1.0" />
        </div>
        <div class="setting-row">
          <div class="setting-head"><span>AUDIO VOLUME</span><strong id="val-vol-audio">45%</strong></div>
          <input type="range" id="set-audio" min="0" max="1" step="0.05" value="0.45" />
        </div>
        <label class="setting-toggle">
          <span>FREE EXPLORATION (NO SURVIVAL DRAIN)</span>
          <input type="checkbox" id="set-free" />
        </label>
        <label class="setting-toggle">
          <span>MUTE AUDIO</span>
          <input type="checkbox" id="set-mute" />
        </label>
      </div>

      <!-- Mission Briefing Overlay -->
      <div class="modal-backdrop open" id="briefing-modal">
        <div class="modal-card">
          <div class="modal-kicker">ARTEMIS-VI SURFACE OPERATIONS • SELENE BASE ALPHA</div>
          <div class="modal-title">SELENE HORIZON</div>
          <div class="modal-desc">
            Pilot a 6-wheel independent-suspension lunar rover across low-gravity craters, steep basalt ridges, and abandoned expedition wrecks beneath Earthrise. Collect geological samples, manage battery power and oxygen, upgrade your rover at Selene Research Outpost, and extract the <strong>Rare Quantum Armalcolite Core</strong> from the distant <strong>Tycho-IX Abyssal Crater</strong>.
          </div>
          <div class="brief-grid">
            <div class="brief-box">
              <strong>SURVIVAL LOOP</strong>
              Leave base, scan with <b>[F]</b>, hold <b>[E]</b> to extract samples or salvage wrecks, and dock back at Selene Pad before O₂ or power runs out.
            </div>
            <div class="brief-box">
              <strong>LOW-G HAZARDS</strong>
              Moon gravity (1.62 m/s²) means long braking distance, dusty crater drifts, high jumps & rollover risks. Upgrade suspension & tires for deep craters!
            </div>
            <div class="brief-box">
              <strong>VICTORY OBJECTIVE</strong>
              Complete all <b>5 Scientific Expeditions</b> and return the <b>Rare Mineral Core</b> from the distant Northeast Abyssal Crater.
            </div>
          </div>
          <div class="btn-row">
            <button class="primary-btn" id="btn-launch-mission">LAUNCH EXPEDITION</button>
            <button class="secondary-btn" id="btn-launch-free">FREE EXPLORATION MODE</button>
          </div>
        </div>
      </div>

      <!-- Outpost Upgrade Terminal Modal -->
      <div class="modal-backdrop" id="upgrade-modal">
        <div class="modal-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
            <div>
              <div class="modal-kicker">SELENE RESEARCH OUTPOST • ENGINEERING BAY</div>
              <div class="modal-title" style="font-size:21px">ROVER UPGRADES</div>
            </div>
            <div style="text-align:right;font-family:var(--font-mono)">
              <div style="font-size:10px;color:var(--text-dim)">RESEARCH CREDITS</div>
              <div style="font-size:20px;font-weight:800;color:var(--accent-amber)" id="upgr-credits">0 RC</div>
            </div>
          </div>
          <div class="modal-desc" id="upgr-note" style="font-size:12px"></div>
          <div class="upgrade-list" id="upgrade-list"></div>
          <div class="btn-row" style="justify-content:flex-end">
            <button class="secondary-btn" id="btn-close-upgrades">RESUME DRIVING [U / ESC]</button>
          </div>
        </div>
      </div>

      <!-- Victory / Mission Failed Modal -->
      <div class="modal-backdrop" id="end-modal">
        <div class="modal-card">
          <div class="modal-kicker" id="end-kicker">MISSION STATUS</div>
          <div class="modal-title" id="end-title">MISSION COMPLETE</div>
          <div class="modal-desc" id="end-desc"></div>
          <div class="stats-grid" id="end-stats"></div>
          <div class="btn-row" id="end-actions"></div>
        </div>
      </div>
    `,this.compassStripEl=this.q("#compass-strip"),this.compassObjDistEl=this.q("#compass-obj-dist"),this.compassHeadingEl=this.q("#compass-hdg"),this.missionCodeEl=this.q("#mission-code"),this.missionTitleEl=this.q("#mission-title"),this.expProgressEl=this.q("#exp-progress"),this.cargoEl=this.q("#hud-cargo"),this.creditsEl=this.q("#hud-credits"),this.rareEl=this.q("#hud-rare"),this.minimapBaseDistEl=this.q("#minimap-base"),this.minimapRangeEl=this.q("#minimap-rng"),this.minimapCtx=this.q("#minimap-canvas").getContext("2d"),this.battTextEl=this.q("#batt-text"),this.battBarEl=this.q("#batt-bar"),this.o2TextEl=this.q("#o2-text"),this.o2BarEl=this.q("#o2-bar"),this.hullTextEl=this.q("#hull-text"),this.hullBarEl=this.q("#hull-bar"),this.statusBadgeEl=this.q("#status-badge"),this.slopeTextEl=this.q("#slope-text"),this.speedValEl=this.q("#speed-val"),this.speedMsEl=this.q("#speed-ms"),this.surfaceLabelEl=this.q("#surface-label"),this.camBadgeEl=this.q("#cam-badge"),this.slipBarEl=this.q("#slip-bar"),this.slipPctEl=this.q("#slip-pct"),this.btnLightsEl=this.q("#btn-lights"),this.btnUpgradesEl=this.q("#btn-upgrades"),this.btnSettingsEl=this.q("#btn-settings"),this.promptEl=this.q("#prompt-banner"),this.promptTextEl=this.q("#prompt-text"),this.extractWrapEl=this.q("#extract-wrap"),this.extractFillEl=this.q("#extract-fill"),this.toastStackEl=this.q("#toast-stack"),this.briefingModalEl=this.q("#briefing-modal"),this.upgradeModalEl=this.q("#upgrade-modal"),this.upgradeListEl=this.q("#upgrade-list"),this.upgradeCreditsEl=this.q("#upgr-credits"),this.upgradeNoteEl=this.q("#upgr-note"),this.settingsDrawerEl=this.q("#settings-drawer"),this.endModalEl=this.q("#end-modal"),this.endKickerEl=this.q("#end-kicker"),this.endTitleEl=this.q("#end-title"),this.endDescEl=this.q("#end-desc"),this.endStatsEl=this.q("#end-stats"),this.endActionsEl=this.q("#end-actions"),this.wireEvents()}q(t){return this.root.querySelector(t)}wireEvents(){this.q("#btn-launch-mission").addEventListener("click",()=>{this.settings.freeExploreMode=!1,this.q("#set-free").checked=!1,this.briefingModalEl.classList.remove("open"),this.callbacks.onStartMission()}),this.q("#btn-launch-free").addEventListener("click",()=>{this.settings.freeExploreMode=!0,this.q("#set-free").checked=!0,this.briefingModalEl.classList.remove("open"),this.callbacks.onStartMission()}),this.q("#btn-cam").addEventListener("click",()=>this.callbacks.onCycleCamera()),this.btnLightsEl.addEventListener("click",()=>this.callbacks.onToggleHeadlights()),this.q("#btn-scan").addEventListener("click",()=>this.callbacks.onRadarScan()),this.btnUpgradesEl.addEventListener("click",()=>this.toggleUpgradeModal()),this.btnSettingsEl.addEventListener("click",()=>this.toggleSettings()),this.q("#btn-close-settings").addEventListener("click",()=>this.toggleSettings(!1)),this.q("#btn-close-upgrades").addEventListener("click",()=>this.toggleUpgradeModal(!1)),this.root.querySelectorAll(".cam-chip").forEach(e=>{e.addEventListener("click",()=>{const n=e.dataset.cam;this.callbacks.onSelectCamera(n),this.syncCameraChips(n)})});const t=(e,n)=>{const i=this.q(e);i.addEventListener("input",()=>{n(parseFloat(i.value)),this.callbacks.onSettingsChanged()})};t("#set-grav",e=>{this.settings.gravity=e;const n=Math.abs(e-1.62)<.08?" (Moon)":Math.abs(e-3.71)<.15?" (Mars)":e>9.5?" (Earth)":"";this.q("#val-grav").textContent=`${e.toFixed(2)} m/s²${n}`}),t("#set-sun",e=>{this.settings.sunElevationDeg=e,this.q("#val-sun").textContent=`${Math.round(e)}°`}),t("#set-dust",e=>{this.settings.dustDensity=e,this.q("#val-dust").textContent=`${Math.round(e*100)}%`}),t("#set-blur",e=>{this.settings.motionBlur=e,this.q("#val-blur").textContent=`${Math.round(e*100)}%`}),t("#set-bloom",e=>{this.settings.bloomStrength=e,this.q("#val-bloom").textContent=`${Math.round(e*100)}%`}),t("#set-exp",e=>{this.settings.exposure=e,this.q("#val-exp").textContent=e.toFixed(2)}),t("#set-grain",e=>{this.settings.filmGrain=e,this.q("#val-grain").textContent=`${Math.round(e*100)}%`}),t("#set-vol",e=>{this.settings.volumetricGlow=e,this.q("#val-vol").textContent=`${Math.round(e*100)}%`}),t("#set-audio",e=>{this.settings.audioVolume=e,this.q("#val-vol-audio").textContent=`${Math.round(e*100)}%`}),this.q("#set-free").addEventListener("change",e=>{this.settings.freeExploreMode=e.target.checked,this.callbacks.onSettingsChanged()}),this.q("#set-mute").addEventListener("change",e=>{this.settings.muted=e.target.checked,this.callbacks.onSettingsChanged()})}syncCameraChips(t){this.root.querySelectorAll(".cam-chip").forEach(e=>{e.classList.toggle("active",e.dataset.cam===t)})}toggleSettings(t){this.settingsOpen=t!==void 0?t:!this.settingsOpen,this.settingsDrawerEl.classList.toggle("open",this.settingsOpen),this.btnSettingsEl.classList.toggle("active",this.settingsOpen)}toggleUpgradeModal(t,e=!0){this.upgradeModalOpen=t!==void 0?t:!this.upgradeModalOpen,this.upgradeModalOpen&&this.renderUpgradeModal(e),this.upgradeModalEl.classList.toggle("open",this.upgradeModalOpen)}renderUpgradeModal(t){this.upgradeCreditsEl.textContent=`${this.mission.credits} RC`,this.upgradeNoteEl.textContent=t?"Rover docked at Selene Service Bay — upgrades install immediately and top off battery, oxygen & hull.":"Remote preview only — drive back to Selene Research Outpost Service Bay to install upgrades.",this.upgradeListEl.innerHTML="";for(const e of $l){const n=this.mission.upgrades[e.key],i=n>=4,r=i?0:e.costs[n-1],a=t&&!i&&this.mission.credits>=r,o=[1,2,3,4].map(h=>`<span class="pip ${h<=n?"filled":""}"></span>`).join(""),l=document.createElement("div");l.className="upgrade-item",l.innerHTML=`
        <div>
          <div class="upgrade-name">${e.title} <span class="pips">${o}</span></div>
          <div class="upgrade-sub">${e.subtitle}</div>
          <div class="upgrade-stat">LV ${n}: ${e.statLine(n)}${i?" (MAX)":` → NEXT: ${e.statLine(n+1)}`}</div>
        </div>
        <button class="buy-btn" ${a?"":"disabled"}>
          ${i?"MAXED":`${r} RC`}
        </button>
      `,l.querySelector("button").addEventListener("click",()=>{this.callbacks.onPurchaseUpgrade&&(this.callbacks.onPurchaseUpgrade(e.key),this.renderUpgradeModal(t))}),this.upgradeListEl.appendChild(l)}}clearTrail(){this.trailPoints.length=0,this.lastTrailX=9999,this.lastTrailZ=9999}bakeMinimapTerrain(){this.minimapBgCanvas=document.createElement("canvas"),this.minimapBgCanvas.width=180,this.minimapBgCanvas.height=180;const e=this.minimapBgCanvas.getContext("2d"),n=e.createImageData(180,180),i=this.terrain.worldHalf;for(let r=0;r<180;r++){const a=(r/179-.5)*2*i;for(let o=0;o<180;o++){const l=(o/179-.5)*2*i,c=this.terrain.getHeight(l,a),h=this.terrain.getHeight(l+8,a),u=this.terrain.getHeight(l,a-8),m=(c-h)*.08+(c-u)*.08,p=42+c*.65+m*42,g=(r*180+o)*4;n.data[g]=Math.max(12,Math.min(130,Math.round(p*.88))),n.data[g+1]=Math.max(16,Math.min(148,Math.round(p*.96))),n.data[g+2]=Math.max(22,Math.min(168,Math.round(p*1.12))),n.data[g+3]=255}}e.putImageData(n,0,0)}update(t,e){const n=t.roverPos.x-this.lastTrailX,i=t.roverPos.z-this.lastTrailZ;n*n+i*i>36&&(this.trailPoints.push({x:t.roverPos.x,z:t.roverPos.z}),this.trailPoints.length>420&&this.trailPoints.shift(),this.lastTrailX=t.roverPos.x,this.lastTrailZ=t.roverPos.z);const r=Ys[Math.min(t.currentExpedition-1,4)];this.missionCodeEl.textContent=`${r.code} • ${t.expeditionsCompleted}/5 DONE`,this.missionTitleEl.textContent=r.title,this.expProgressEl.textContent=`${t.expeditionSamplesBanked}/${t.expeditionSamplesRequired} BANKED`,this.cargoEl.textContent=`${t.cargoCount} / ${t.cargoCapacity}`,this.creditsEl.textContent=`${t.credits} RC`,this.rareEl.textContent=t.rareBanked?"SECURED ✓":t.carryingRare?"IN CARGO — RETURN!":"TYCHO-IX CRATER",this.rareEl.style.color=t.rareBanked?"#2ee696":t.carryingRare?"#ffae34":"#48fff4";const a=Math.round(t.batteryPct),o=t.batteryNetRate>=.08?"+":"";this.battTextEl.textContent=`${a}% (${o}${t.batteryNetRate.toFixed(1)} kW)`,this.battBarEl.style.width=`${t.batteryPct.toFixed(1)}%`,this.battBarEl.style.background=t.batteryPct<20?"#ff4757":t.batteryPct<45?"#ffae34":"#38dcff";const l=Math.floor(t.oxygenSecRemaining/60),c=Math.floor(t.oxygenSecRemaining%60).toString().padStart(2,"0");this.o2TextEl.textContent=`${Math.round(t.oxygenPct)}% (${l}:${c})`,this.o2BarEl.style.width=`${t.oxygenPct.toFixed(1)}%`,this.o2BarEl.style.background=t.oxygenPct<20?"#ff4757":t.oxygenPct<45?"#ffae34":"#2ee696",this.hullTextEl.textContent=`${Math.round(t.integrityPct)}%`,this.hullBarEl.style.width=`${t.integrityPct.toFixed(1)}%`,this.hullBarEl.style.background=t.integrityPct<30?"#ff4757":t.integrityPct<60?"#ffae34":"#e8f1fb",t.inOutpostZone?(this.statusBadgeEl.className="badge-inline badge-docked",this.statusBadgeEl.textContent="BASE DOCKED"):t.inSunlight?(this.statusBadgeEl.className="badge-inline badge-solar",this.statusBadgeEl.textContent="SOLAR TRICKLE"):(this.statusBadgeEl.className="badge-inline badge-shadow",this.statusBadgeEl.textContent="CRATER SHADOW"),this.slopeTextEl.textContent=`PITCH ${t.pitchDeg>=0?"+":""}${Math.round(t.pitchDeg)}° • ROLL ${Math.round(t.rollDeg)}°`,this.speedValEl.textContent=`${Math.round(t.speedKmh)}`,this.speedMsEl.textContent=`${t.speedMs.toFixed(1)} m/s • ${t.groundedWheels}/6 WHL`,this.surfaceLabelEl.textContent=r0[t.surfaceType],this.camBadgeEl.textContent=`CAM: ${a0[e]}`;const h=Math.round(t.slipRatio*100);this.slipBarEl.style.width=`${h}%`,this.slipBarEl.style.background=h>55?"#ff4757":"#ffae34",this.slipPctEl.textContent=`${h}%`,this.btnLightsEl.classList.toggle("active",t.headlightsOn),this.btnUpgradesEl.classList.toggle("highlight",t.inOutpostZone&&t.credits>=150),t.activePrompt?(this.promptEl.classList.add("visible"),this.promptTextEl.textContent=t.activePrompt,t.extractingProgress>.01?(this.extractWrapEl.style.display="block",this.extractFillEl.style.width=`${Math.round(t.extractingProgress*100)}%`):this.extractWrapEl.style.display="none"):this.promptEl.classList.remove("visible"),this.renderCompass(t),this.renderMinimap(t),this.renderToasts(),t.status!==this.lastEndStatus&&(this.lastEndStatus=t.status,t.status==="won"||t.status==="lost"?this.showEndModal(t):this.endModalEl.classList.remove("open"))}renderCompass(t){const e=t.headingDeg;this.compassHeadingEl.textContent=`HDG ${Math.round(e).toString().padStart(3,"0")}°`,this.compassObjDistEl.textContent=`${t.nearestObjectiveName.toUpperCase()}: ${Math.round(t.nearestObjectiveDist)}m`;const n=130,i=['<div class="compass-center-tick"></div>'],r=h=>{let u=(h-e+540)%360-180;return Math.abs(u)>n*.52?null:50+u/n*100},a=[{label:"N",deg:0},{label:"NE",deg:45},{label:"E",deg:90},{label:"SE",deg:135},{label:"S",deg:180},{label:"SW",deg:225},{label:"W",deg:270},{label:"NW",deg:315}];for(const h of a){const u=r(h.deg);u!==null&&i.push(`<span class="compass-item compass-cardinal" style="left:${u.toFixed(1)}%">${h.label}</span>`)}const o=(h,u)=>(Math.atan2(h-t.roverPos.x,-(u-t.roverPos.z))*(180/Math.PI)+360)%360,l=[];if(!t.inOutpostZone){const h=r(o(0,0));h!==null&&l.push({pct:h,priority:10,html:`<span class="compass-item compass-blip" style="left:__PCT__%;color:#2ee696">BASE ${Math.round(t.baseDistanceM)}m</span>`})}for(const h of this.poi.minerals){if(h.collected||h.expeditionIndex>t.currentExpedition&&!h.discovered)continue;const u=Math.hypot(h.position.x-t.roverPos.x,h.position.z-t.roverPos.z),m=r(o(h.position.x,h.position.z));if(m!==null){const p=h.isRare?"#48fff4":"#38dcff",g=h.isRare?"★ RARE":"◆ MIN";l.push({pct:m,priority:h.isRare?9:7,html:`<span class="compass-item compass-blip" style="left:__PCT__%;color:${p}">${g} ${Math.round(u)}m</span>`})}}for(const h of this.poi.abandoned){if(h.salvaged||!h.discovered)continue;const u=Math.hypot(h.position.x-t.roverPos.x,h.position.z-t.roverPos.z),m=r(o(h.position.x,h.position.z));m!==null&&l.push({pct:m,priority:5,html:`<span class="compass-item compass-blip" style="left:__PCT__%;color:#ffae34">▲ WRECK ${Math.round(u)}m</span>`})}l.sort((h,u)=>u.priority-h.priority);const c=[];for(const h of l){let u=h.pct,m=!1;for(const p of c)if(Math.abs(u-p)<15.5&&(u=p+(u>=p?16:-16),u<8||u>92||c.some(g=>Math.abs(u-g)<14))){m=!0;break}m||(c.push(u),i.push(h.html.replace("__PCT__",u.toFixed(1))))}this.compassStripEl.innerHTML=i.join("")}renderMinimap(t){const e=this.minimapCtx,n=180,i=n*.5,r=this.terrain.worldHalf,a=(m,p)=>({x:(m+r)/(r*2)*n,y:(p+r)/(r*2)*n});e.clearRect(0,0,n,n),e.drawImage(this.minimapBgCanvas,0,0),e.strokeStyle="rgba(56, 220, 255, 0.16)",e.lineWidth=1;for(const m of[30,60,86])e.beginPath(),e.arc(i,i,m,0,Math.PI*2),e.stroke();if(this.trailPoints.length>1){e.strokeStyle="rgba(195, 225, 250, 0.45)",e.lineWidth=1.5,e.beginPath();for(let m=0;m<this.trailPoints.length;m++){const p=a(this.trailPoints[m].x,this.trailPoints[m].z);m===0?e.moveTo(p.x,p.y):e.lineTo(p.x,p.y)}e.stroke()}const o=a(t.roverPos.x,t.roverPos.z);if(t.radarPulseAge<1.8){const m=t.radarPulseAge/1.8,p=t.scannerRangeM/(r*2)*n*1.4;e.strokeStyle=`rgba(56, 220, 255, ${(1-m)*.85})`,e.lineWidth=2,e.beginPath(),e.arc(o.x,o.y,m*p,0,Math.PI*2),e.stroke()}const l=a(this.terrain.abyssalCrater.x,this.terrain.abyssalCrater.z),c=this.terrain.abyssalCrater.radius/(r*2)*n;e.strokeStyle="rgba(72, 255, 244, 0.42)",e.setLineDash([4,3]),e.beginPath(),e.arc(l.x,l.y,c,0,Math.PI*2),e.stroke(),e.setLineDash([]);const h=a(0,0);e.fillStyle="#2ee696",e.fillRect(h.x-4,h.y-4,8,8),e.strokeStyle="#03130c",e.lineWidth=1,e.strokeRect(h.x-4,h.y-4,8,8);for(const m of this.poi.abandoned){if(m.salvaged||!m.discovered)continue;const p=a(m.position.x,m.position.z);e.fillStyle="#ffae34",e.beginPath(),e.moveTo(p.x,p.y-4.5),e.lineTo(p.x-4,p.y+3.5),e.lineTo(p.x+4,p.y+3.5),e.closePath(),e.fill()}for(const m of this.poi.minerals){if(m.collected||m.expeditionIndex>t.currentExpedition&&!m.discovered)continue;const p=a(m.position.x,m.position.z);e.fillStyle=m.isRare?"#48fff4":"#38dcff";const g=m.isRare?5:3.5;e.beginPath(),e.moveTo(p.x,p.y-g),e.lineTo(p.x+g,p.y),e.lineTo(p.x,p.y+g),e.lineTo(p.x-g,p.y),e.closePath(),e.fill()}const u=t.headingDeg*Math.PI/180;e.save(),e.translate(o.x,o.y),e.rotate(u),e.fillStyle="rgba(56, 220, 255, 0.22)",e.beginPath(),e.moveTo(0,0),e.arc(0,0,22,-Math.PI*.72,-Math.PI*.28),e.closePath(),e.fill(),e.fillStyle="#ffffff",e.beginPath(),e.moveTo(0,-6),e.lineTo(4.2,5),e.lineTo(0,2.5),e.lineTo(-4.2,5),e.closePath(),e.fill(),e.restore(),this.minimapBaseDistEl.textContent=`BASE ${Math.round(t.baseDistanceM)}m`,this.minimapRangeEl.textContent=`RADAR ${Math.round(t.scannerRangeM)}m`}renderToasts(){const t=this.mission.toasts.map(e=>e.id).join(",");t!==this.lastToastKey&&(this.lastToastKey=t,this.toastStackEl.innerHTML=this.mission.toasts.map(e=>`
      <div class="toast-item ${e.tone}">
        <div class="toast-title">${e.title}</div>
        <div class="toast-detail">${e.detail}</div>
      </div>`).join(""))}showEndModal(t){const e=t.status==="won";this.endKickerEl.textContent=e?"ARTEMIS-VI SCIENTIFIC PROGRAM COMPLETE":"TELEMETRY SIGNAL LOST",this.endKickerEl.style.color=e?"#2ee696":"#ff4757",this.endTitleEl.textContent=e?"LUNAR MISSION ACCOMPLISHED":"EXPEDITION FAILED",this.endDescEl.textContent=e?"All five scientific expeditions are complete and the Rare Quantum Armalcolite Core from Tycho-IX Abyssal Crater has been safely delivered to Selene Research Outpost!":t.failReason;const n=Math.floor(t.elapsedSec/60),i=Math.floor(t.elapsedSec%60).toString().padStart(2,"0");if(this.endStatsEl.innerHTML=`
      <div class="meta-pill"><span>EXPEDITIONS COMPLETED</span><strong>${t.expeditionsCompleted} / 5</strong></div>
      <div class="meta-pill"><span>RARE CRATER CORE</span><strong>${t.rareBanked?"DELIVERED ✓":"NOT SECURED"}</strong></div>
      <div class="meta-pill"><span>SAMPLES BANKED</span><strong>${t.totalSamplesBanked}</strong></div>
      <div class="meta-pill"><span>DERELICTS SALVAGED</span><strong>${t.salvageCount} / ${t.totalSalvageSites}</strong></div>
      <div class="meta-pill"><span>DISTANCE TRAVERSED</span><strong>${(t.distanceDrivenM/1e3).toFixed(2)} km</strong></div>
      <div class="meta-pill"><span>MISSION TIME</span><strong>${n}:${i}</strong></div>
    `,this.endActionsEl.innerHTML="",e){const a=document.createElement("button");a.className="primary-btn",a.textContent="CONTINUE FREE EXPLORATION",a.addEventListener("click",()=>{this.endModalEl.classList.remove("open"),this.callbacks.onContinueFreeRoam()}),this.endActionsEl.appendChild(a)}else{const a=document.createElement("button");a.className="primary-btn",a.textContent="REDEPLOY AT OUTPOST (KEEP UPGRADES)",a.addEventListener("click",()=>{this.endModalEl.classList.remove("open"),this.callbacks.onRetryFromBase()}),this.endActionsEl.appendChild(a)}const r=document.createElement("button");r.className="secondary-btn",r.textContent="NEW MISSION",r.addEventListener("click",()=>{this.endModalEl.classList.remove("open"),this.callbacks.onStartMission()}),this.endActionsEl.appendChild(r),this.endModalEl.classList.add("open")}}class l0{renderer;scene;camera;timeUniform={value:0};settings={gravity:1.62,sunElevationDeg:19,sunAzimuthDeg:108,dustDensity:1,motionBlur:.65,bloomStrength:.24,filmGrain:.25,exposure:1.02,volumetricGlow:1,cameraMode:"chase",freeExploreMode:!1,audioVolume:.45,muted:!1};orbital;terrain;rover;physics;outpost;poi;tracks;particles;post;camRig;audio;mission;hud;keys=new Set;lastFrameMs=performance.now();inOutpostZone=!0;constructor(){const t=document.getElementById("canvas-container"),e=document.getElementById("hud-root");this.renderer=new Em({antialias:!1,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.setSize(window.innerWidth,window.innerHeight),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=cl,this.renderer.toneMapping=Tn,this.renderer.outputColorSpace=ni,t.appendChild(this.renderer.domElement),this.scene=new Ul,this.scene.background=new Tt(0),this.camera=new Xe(58,window.innerWidth/window.innerHeight,.15,3600);const n=Bm(this.renderer.capabilities.getMaxAnisotropy());this.orbital=new Vm(this.renderer,this.scene,n),this.terrain=new km(n,this.orbital.sunDirUniform),this.scene.add(this.terrain.group),this.rover=new Wm(n,this.orbital.sunDirUniform,this.timeUniform),this.scene.add(this.rover.root),this.scene.add(this.rover.aoGroup),this.physics=new Xm(this.rover,this.terrain),this.outpost=new Gm(n,this.orbital.sunDirUniform,this.timeUniform,this.physics),this.scene.add(this.outpost.group),this.poi=new Hm(this.terrain,n,this.orbital.sunDirUniform,this.physics),this.scene.add(this.poi.group),this.tracks=new qm(n),this.scene.add(this.tracks.mesh),this.particles=new Ym(n,this.orbital.sunDirUniform),this.scene.add(this.particles.group),this.audio=new i0,this.mission=new s0(this.poi,this.outpost,this.audio),this.camRig=new n0(this.camera,this.renderer.domElement),this.camRig.snapToRover(this.rover),this.post=new e0(this.renderer,this.scene,this.camera,this.rover.root),this.hud=new o0(e,this.terrain,this.poi,this.mission,this.settings,{onStartMission:()=>this.startNewMission(),onRetryFromBase:()=>this.retryFromOutpost(),onContinueFreeRoam:()=>{this.settings.freeExploreMode=!0,this.mission.continueFreeRoam()},onCycleCamera:()=>this.cycleCamera(),onSelectCamera:i=>{this.camRig.mode=i,this.settings.cameraMode=i},onToggleHeadlights:()=>{this.rover.setHeadlights(!this.rover.headlightsEnabled)},onRadarScan:()=>{this.audio.unlock(),this.mission.triggerRadarPulse(this.physics.position)},onPurchaseUpgrade:i=>{this.audio.unlock(),this.mission.purchaseUpgrade(i)},onSettingsChanged:()=>this.applySettings()}),this.bindInput(),window.addEventListener("resize",()=>this.onResize()),window.__SELENE_GAME__={getTelemetry:()=>this.mission.buildTelemetry(this.physics.position,this.physics.state,this.rover.headlightsEnabled,0,this.inOutpostZone,!0),setCameraMode:i=>{this.camRig.mode=i,this.settings.cameraMode=i,this.hud.syncCameraChips(i)},launch:()=>this.startNewMission()},requestAnimationFrame(i=>this.loop(i))}startNewMission(){this.audio.unlock(),this.physics.resetAtBase(),this.tracks.clear(),this.hud.clearTrail(),this.mission.startNewMission(),this.camRig.snapToRover(this.rover),this.hud.toggleUpgradeModal(!1,!0)}retryFromOutpost(){this.audio.unlock(),this.physics.resetAtBase(),this.mission.retryFromOutpost(),this.camRig.snapToRover(this.rover)}cycleCamera(){const t=this.camRig.cycleMode();this.settings.cameraMode=t,this.hud.syncCameraChips(t)}applySettings(){this.orbital.setSunAngles(this.settings.sunElevationDeg,this.settings.sunAzimuthDeg),this.audio.setVolume(this.settings.audioVolume,this.settings.muted)}bindInput(){window.addEventListener("keydown",t=>{const e=t.code;if(this.audio.unlock(),e==="Tab"){t.preventDefault(),this.hud.toggleSettings();return}if(e==="Escape"){this.hud.upgradeModalOpen&&this.hud.toggleUpgradeModal(!1,this.inOutpostZone),this.hud.settingsOpen&&this.hud.toggleSettings(!1);return}if(this.mission.status==="briefing"&&(e==="Enter"||e==="Space")){t.preventDefault(),document.getElementById("btn-launch-mission")?.click();return}this.mission.status==="playing"&&(t.repeat||(e==="KeyC"?this.cycleCamera():e==="KeyL"?this.rover.setHeadlights(!this.rover.headlightsEnabled):e==="KeyF"?this.mission.triggerRadarPulse(this.physics.position):e==="KeyU"?this.hud.toggleUpgradeModal(void 0,this.inOutpostZone):e==="KeyR"&&this.physics.state.isOverturned&&this.mission.consumeSelfRightCost()&&(this.physics.triggerSelfRight(),this.particles.spawnImpactBurst(this.physics.position,.45))),(e==="Space"||e.startsWith("Arrow"))&&t.preventDefault(),this.keys.add(e))}),window.addEventListener("keyup",t=>{this.keys.delete(t.code)}),window.addEventListener("blur",()=>{this.keys.clear()})}sampleControls(){if(this.mission.status!=="playing"||this.hud.upgradeModalOpen)return{throttle:0,steer:0,brake:!0,boost:!1,interact:!1};const t=this.keys.has("KeyW")||this.keys.has("ArrowUp")?1:0,e=this.keys.has("KeyS")||this.keys.has("ArrowDown")?1:0,n=this.keys.has("KeyA")||this.keys.has("ArrowLeft")?1:0,i=this.keys.has("KeyD")||this.keys.has("ArrowRight")?1:0;return{throttle:t-e,steer:i-n,brake:this.keys.has("Space"),boost:this.keys.has("ShiftLeft")||this.keys.has("ShiftRight"),interact:this.keys.has("KeyE")}}onResize(){const t=window.innerWidth,e=window.innerHeight;this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e),this.post.resize(t,e)}loop(t){requestAnimationFrame(c=>this.loop(c));const e=Math.min((t-this.lastFrameMs)/1e3,.05);this.lastFrameMs=t,this.timeUniform.value+=e;const n=this.timeUniform.value,i=this.sampleControls(),r=this.mission.batteryKwh>.05||this.settings.freeExploreMode;this.mission.status==="playing"&&this.physics.step(e,i,this.settings.gravity,this.mission.upgrades,r,c=>{this.mission.applyImpactDamage(c.severity,c.isRolloverScrape),this.particles.spawnImpactBurst(c.point,c.severity),this.camRig.addImpactShake(c.severity),this.audio.playImpact(c.severity)});const a=this.mission.update({dt:e,roverPos:this.physics.position,phys:this.physics.state,headlightsOn:this.rover.headlightsEnabled,interactHeld:i.interact,sunDir:this.orbital.sunDir,freeExploreMode:this.settings.freeExploreMode});this.inOutpostZone=a.inOutpostZone,this.poi.update(n,this.physics.position,this.mission.currentExpedition,this.mission.getScannerRange()),this.outpost.update(e,n,this.inOutpostZone,this.settings.volumetricGlow),this.mission.status==="playing"&&this.tracks.update(this.rover,this.terrain),this.particles.update({dt:e,gravity:this.settings.gravity,dustDensity:this.settings.dustDensity,volumetricGlow:this.settings.volumetricGlow,rover:this.rover,roverVelocity:this.physics.velocity,terrain:this.terrain}),this.mission.isSamplingNow&&a.samplingWorldTarget&&this.particles.spawnSamplingSparks(a.samplingWorldTarget,e),this.rover.updateVisuals({dt:e,time:n,earthDir:this.orbital.earthDir,braking:i.brake||i.throttle<-.1,airborneDustLevel:this.particles.airborneDustMetric,volumetricScale:this.settings.volumetricGlow,terrainHeightAtChassis:this.physics.state.terrainHeightUnderChassis,terrainNormalAtChassis:this.physics.state.terrainNormalUnderChassis,samplingTargetWorld:a.samplingWorldTarget,samplingActive:this.mission.isSamplingNow});const o=this.camRig.update({dt:e,time:n,rover:this.rover,roverVel:this.physics.velocity,terrain:this.terrain,isBriefing:this.mission.status==="briefing",boostActive:i.boost&&Math.abs(i.throttle)>.1});this.orbital.update(this.camera.position,this.physics.position,e);const l=this.mission.buildTelemetry(this.physics.position,this.physics.state,this.rover.headlightsEnabled,a.batteryNetRate,a.inOutpostZone,a.inSunlight);this.audio.updateContinuous({speedMs:this.mission.status==="playing"?l.speedMs:0,motorLoad:this.mission.status==="playing"?this.physics.state.motorLoad:0,slipRatio:l.slipRatio,groundedWheels:l.groundedWheels,extracting:this.mission.isSamplingNow,lowVitalAlert:this.mission.status==="playing"&&!this.settings.freeExploreMode&&(l.batteryPct<18||l.oxygenPct<18||l.integrityPct<22)}),this.hud.update(l,this.camRig.mode),this.post.render({time:n,roverSpeedMs:this.mission.status==="playing"?l.speedMs:0,lateralTurnRate:this.physics.angularVelocity.y,motionBlurSetting:this.settings.motionBlur,bloomStrength:this.settings.bloomStrength,exposure:this.settings.exposure,filmGrain:this.settings.filmGrain,impactShake:this.camRig.impactShake,roverScreenCenter:o.roverScreenCenter,keepRoverSharp:o.keepRoverSharp})}}new l0;
