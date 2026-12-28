(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(i){if(i.ep)return;i.ep=!0;const s=e(i);fetch(i.href,s)}})();const za="180",Zh=0,vc=1,Jh=2,Kl=1,$l=2,Gn=3,Kn=0,je=1,fn=2,ci=0,ns=1,Mc=2,Tc=3,Sc=4,Qh=5,Ei=100,tu=101,eu=102,nu=103,iu=104,su=200,ru=201,ou=202,au=203,Vo=204,Wo=205,cu=206,lu=207,hu=208,uu=209,du=210,fu=211,pu=212,mu=213,_u=214,Xo=0,qo=1,jo=2,os=3,Yo=4,Ko=5,$o=6,Zo=7,Oa=0,gu=1,xu=2,li=0,yu=1,vu=2,Mu=3,Tu=4,Su=5,wu=6,Eu=7,wc="attached",bu="detached",Zl=300,as=301,cs=302,Jo=303,Qo=304,Yr=306,Ri=1e3,ai=1001,Nr=1002,Ye=1003,Jl=1004,Is=1005,Xe=1006,Cr=1007,Cn=1008,Sn=1009,Ql=1010,th=1011,Us=1012,Ba=1013,Ci=1014,pn=1015,ui=1016,ka=1017,Ha=1018,Ns=1020,eh=35902,nh=35899,ih=1021,sh=1022,nn=1023,zs=1026,Os=1027,Ga=1028,Va=1029,rh=1030,Wa=1031,Xa=1033,Ir=33776,Pr=33777,Dr=33778,Lr=33779,ta=35840,ea=35841,na=35842,ia=35843,sa=36196,ra=37492,oa=37496,aa=37808,ca=37809,la=37810,ha=37811,ua=37812,da=37813,fa=37814,pa=37815,ma=37816,_a=37817,ga=37818,xa=37819,ya=37820,va=37821,Ma=36492,Ta=36494,Sa=36495,wa=36283,Ea=36284,ba=36285,Aa=36286,Au=2200,Ru=2201,Cu=2202,Bs=2300,ks=2301,no=2302,Ji=2400,Qi=2401,zr=2402,qa=2500,Iu=2501,Pu=0,oh=1,Ra=2,Du=3200,Lu=3201,ja=0,Fu=1,oi="",Fe="srgb",Ke="srgb-linear",Or="linear",ue="srgb",Ui=7680,Ec=519,Uu=512,Nu=513,zu=514,ah=515,Ou=516,Bu=517,ku=518,Hu=519,Ca=35044,bc="300 es",In=2e3,Br=2001;class Pi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const i=n[t];if(i!==void 0){const s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,t);t.target=null}}}const Ne=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ac=1234567;const Ds=Math.PI/180,ls=180/Math.PI;function Mn(){const o=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ne[o&255]+Ne[o>>8&255]+Ne[o>>16&255]+Ne[o>>24&255]+"-"+Ne[t&255]+Ne[t>>8&255]+"-"+Ne[t>>16&15|64]+Ne[t>>24&255]+"-"+Ne[e&63|128]+Ne[e>>8&255]+"-"+Ne[e>>16&255]+Ne[e>>24&255]+Ne[n&255]+Ne[n>>8&255]+Ne[n>>16&255]+Ne[n>>24&255]).toLowerCase()}function Zt(o,t,e){return Math.max(t,Math.min(e,o))}function Ya(o,t){return(o%t+t)%t}function Gu(o,t,e,n,i){return n+(o-t)*(i-n)/(e-t)}function Vu(o,t,e){return o!==t?(e-o)/(t-o):0}function Ls(o,t,e){return(1-e)*o+e*t}function Wu(o,t,e,n){return Ls(o,t,1-Math.exp(-e*n))}function Xu(o,t=1){return t-Math.abs(Ya(o,t*2)-t)}function qu(o,t,e){return o<=t?0:o>=e?1:(o=(o-t)/(e-t),o*o*(3-2*o))}function ju(o,t,e){return o<=t?0:o>=e?1:(o=(o-t)/(e-t),o*o*o*(o*(o*6-15)+10))}function Yu(o,t){return o+Math.floor(Math.random()*(t-o+1))}function Ku(o,t){return o+Math.random()*(t-o)}function $u(o){return o*(.5-Math.random())}function Zu(o){o!==void 0&&(Ac=o);let t=Ac+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Ju(o){return o*Ds}function Qu(o){return o*ls}function td(o){return(o&o-1)===0&&o!==0}function ed(o){return Math.pow(2,Math.ceil(Math.log(o)/Math.LN2))}function nd(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function id(o,t,e,n,i){const s=Math.cos,r=Math.sin,a=s(e/2),c=r(e/2),l=s((t+n)/2),h=r((t+n)/2),u=s((t-n)/2),d=r((t-n)/2),f=s((n-t)/2),_=r((n-t)/2);switch(i){case"XYX":o.set(a*h,c*u,c*d,a*l);break;case"YZY":o.set(c*d,a*h,c*u,a*l);break;case"ZXZ":o.set(c*u,c*d,a*h,a*l);break;case"XZX":o.set(a*h,c*_,c*f,a*l);break;case"YXY":o.set(c*f,a*h,c*_,a*l);break;case"ZYZ":o.set(c*_,c*f,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function xn(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return o/4294967295;case Uint16Array:return o/65535;case Uint8Array:return o/255;case Int32Array:return Math.max(o/2147483647,-1);case Int16Array:return Math.max(o/32767,-1);case Int8Array:return Math.max(o/127,-1);default:throw new Error("Invalid component type.")}}function le(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return Math.round(o*4294967295);case Uint16Array:return Math.round(o*65535);case Uint8Array:return Math.round(o*255);case Int32Array:return Math.round(o*2147483647);case Int16Array:return Math.round(o*32767);case Int8Array:return Math.round(o*127);default:throw new Error("Invalid component type.")}}const sd={DEG2RAD:Ds,RAD2DEG:ls,generateUUID:Mn,clamp:Zt,euclideanModulo:Ya,mapLinear:Gu,inverseLerp:Vu,lerp:Ls,damp:Wu,pingpong:Xu,smoothstep:qu,smootherstep:ju,randInt:Yu,randFloat:Ku,randFloatSpread:$u,seededRandom:Zu,degToRad:Ju,radToDeg:Qu,isPowerOfTwo:td,ceilPowerOfTwo:ed,floorPowerOfTwo:nd,setQuaternionFromProperEuler:id,normalize:le,denormalize:xn};let Gt=class ch{constructor(t=0,e=0){ch.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*n-r*i+t.x,this.y=s*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},sn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,r,a){let c=n[i+0],l=n[i+1],h=n[i+2],u=n[i+3];const d=s[r+0],f=s[r+1],_=s[r+2],g=s[r+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=f,t[e+2]=_,t[e+3]=g;return}if(u!==g||c!==d||l!==f||h!==_){let m=1-a;const p=c*d+l*f+h*_+u*g,x=p>=0?1:-1,v=1-p*p;if(v>Number.EPSILON){const b=Math.sqrt(v),M=Math.atan2(b,p*x);m=Math.sin(m*M)/b,a=Math.sin(a*M)/b}const y=a*x;if(c=c*m+d*y,l=l*m+f*y,h=h*m+_*y,u=u*m+g*y,m===1-a){const b=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=b,l*=b,h*=b,u*=b}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,s,r){const a=n[i],c=n[i+1],l=n[i+2],h=n[i+3],u=s[r],d=s[r+1],f=s[r+2],_=s[r+3];return t[e]=a*_+h*u+c*f-l*d,t[e+1]=c*_+h*d+l*u-a*f,t[e+2]=l*_+h*f+a*d-c*u,t[e+3]=h*_-a*u-c*d-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,s=t._z,r=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(i/2),u=a(s/2),d=c(n/2),f=c(i/2),_=c(s/2);switch(r){case"XYZ":this._x=d*h*u+l*f*_,this._y=l*f*u-d*h*_,this._z=l*h*_+d*f*u,this._w=l*h*u-d*f*_;break;case"YXZ":this._x=d*h*u+l*f*_,this._y=l*f*u-d*h*_,this._z=l*h*_-d*f*u,this._w=l*h*u+d*f*_;break;case"ZXY":this._x=d*h*u-l*f*_,this._y=l*f*u+d*h*_,this._z=l*h*_+d*f*u,this._w=l*h*u-d*f*_;break;case"ZYX":this._x=d*h*u-l*f*_,this._y=l*f*u+d*h*_,this._z=l*h*_-d*f*u,this._w=l*h*u+d*f*_;break;case"YZX":this._x=d*h*u+l*f*_,this._y=l*f*u+d*h*_,this._z=l*h*_-d*f*u,this._w=l*h*u-d*f*_;break;case"XZY":this._x=d*h*u-l*f*_,this._y=l*f*u-d*h*_,this._z=l*h*_+d*f*u,this._w=l*h*u+d*f*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],s=e[8],r=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(s-l)*f,this._z=(r-i)*f}else if(n>a&&n>u){const f=2*Math.sqrt(1+n-a-u);this._w=(h-c)/f,this._x=.25*f,this._y=(i+r)/f,this._z=(s+l)/f}else if(a>u){const f=2*Math.sqrt(1+a-n-u);this._w=(s-l)/f,this._x=(i+r)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+u-n-a);this._w=(r-i)/f,this._x=(s+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Zt(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,s=t._z,r=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+r*a+i*l-s*c,this._y=i*h+r*c+s*a-n*l,this._z=s*h+r*l+n*c-i*a,this._w=r*h-n*a-i*c-s*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,s=this._z,r=this._w;let a=r*t._w+n*t._x+i*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;const c=1-a*a;if(c<=Number.EPSILON){const f=1-e;return this._w=f*r+e*this._w,this._x=f*n+e*this._x,this._y=f*i+e*this._y,this._z=f*s+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-e)*h)/l,d=Math.sin(e*h)/l;return this._w=r*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class lh{constructor(t=0,e=0,n=0){lh.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Rc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Rc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,s=t.elements,r=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,s=t.x,r=t.y,a=t.z,c=t.w,l=2*(r*i-a*n),h=2*(a*e-s*i),u=2*(s*n-r*e);return this.x=e+c*l+r*u-a*h,this.y=n+c*h+a*l-s*u,this.z=i+c*u+s*h-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this.z=Zt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this.z=Zt(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,s=t.z,r=e.x,a=e.y,c=e.z;return this.x=i*c-s*a,this.y=s*r-n*c,this.z=n*a-i*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return io.copy(this).projectOnVector(t),this.sub(io)}reflect(t){return this.sub(io.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};const io=new L,Rc=new sn;class jt{constructor(t,e,n,i,s,r,a,c,l){jt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,a,c,l)}set(t,e,n,i,s,r,a,c,l){const h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=s,h[5]=c,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,s=this.elements,r=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],_=n[8],g=i[0],m=i[3],p=i[6],x=i[1],v=i[4],y=i[7],b=i[2],M=i[5],E=i[8];return s[0]=r*g+a*x+c*b,s[3]=r*m+a*v+c*M,s[6]=r*p+a*y+c*E,s[1]=l*g+h*x+u*b,s[4]=l*m+h*v+u*M,s[7]=l*p+h*y+u*E,s[2]=d*g+f*x+_*b,s[5]=d*m+f*v+_*M,s[8]=d*p+f*y+_*E,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*r*h-e*a*l-n*s*h+n*a*c+i*s*l-i*r*c}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*r-a*l,d=a*c-h*s,f=l*s-r*c,_=e*u+n*d+i*f;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/_;return t[0]=u*g,t[1]=(i*l-h*n)*g,t[2]=(a*n-i*r)*g,t[3]=d*g,t[4]=(h*e-i*c)*g,t[5]=(i*s-a*e)*g,t[6]=f*g,t[7]=(n*c-l*e)*g,t[8]=(r*e-n*s)*g,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,r,a){const c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*r+l*a)+r+t,-i*l,i*c,-i*(-l*r+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(so.makeScale(t,e)),this}rotate(t){return this.premultiply(so.makeRotation(-t)),this}translate(t,e){return this.premultiply(so.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const so=new jt;function hh(o){for(let t=o.length-1;t>=0;--t)if(o[t]>=65535)return!0;return!1}function Hs(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function rd(){const o=Hs("canvas");return o.style.display="block",o}const Cc={};function Gs(o){o in Cc||(Cc[o]=!0,console.warn(o))}function od(o,t,e){return new Promise(function(n,i){function s(){switch(o.clientWaitSync(t,o.SYNC_FLUSH_COMMANDS_BIT,0)){case o.WAIT_FAILED:i();break;case o.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}const Ic=new jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Pc=new jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ad(){const o={enabled:!0,workingColorSpace:Ke,spaces:{},convert:function(i,s,r){return this.enabled===!1||s===r||!s||!r||(this.spaces[s].transfer===ue&&(i.r=Yn(i.r),i.g=Yn(i.g),i.b=Yn(i.b)),this.spaces[s].primaries!==this.spaces[r].primaries&&(i.applyMatrix3(this.spaces[s].toXYZ),i.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===ue&&(i.r=is(i.r),i.g=is(i.g),i.b=is(i.b))),i},workingToColorSpace:function(i,s){return this.convert(i,this.workingColorSpace,s)},colorSpaceToWorking:function(i,s){return this.convert(i,s,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===oi?Or:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,s=this.workingColorSpace){return i.fromArray(this.spaces[s].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,s,r){return i.copy(this.spaces[s].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(i,s){return Gs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),o.workingToColorSpace(i,s)},toWorkingColorSpace:function(i,s){return Gs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),o.colorSpaceToWorking(i,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return o.define({[Ke]:{primaries:t,whitePoint:n,transfer:Or,toXYZ:Ic,fromXYZ:Pc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Fe},outputColorSpaceConfig:{drawingBufferColorSpace:Fe}},[Fe]:{primaries:t,whitePoint:n,transfer:ue,toXYZ:Ic,fromXYZ:Pc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Fe}}}),o}const te=ad();function Yn(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function is(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}let Ni;class cd{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ni===void 0&&(Ni=Hs("canvas")),Ni.width=t.width,Ni.height=t.height;const i=Ni.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Ni}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Hs("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=Yn(s[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Yn(e[n]/255)*255):e[n]=Yn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let ld=0;class Ka{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ld++}),this.uuid=Mn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,a=i.length;r<a;r++)i[r].isDataTexture?s.push(ro(i[r].image)):s.push(ro(i[r]))}else s=ro(i);n.url=s}return e||(t.images[this.uuid]=n),n}}function ro(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?cd.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let hd=0;const oo=new L;class Ae extends Pi{constructor(t=Ae.DEFAULT_IMAGE,e=Ae.DEFAULT_MAPPING,n=ai,i=ai,s=Xe,r=Cn,a=nn,c=Sn,l=Ae.DEFAULT_ANISOTROPY,h=oi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hd++}),this.uuid=Mn(),this.name="",this.source=new Ka(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Gt(0,0),this.repeat=new Gt(1,1),this.center=new Gt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new jt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(oo).x}get height(){return this.source.getSize(oo).y}get depth(){return this.source.getSize(oo).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Zl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ri:t.x=t.x-Math.floor(t.x);break;case ai:t.x=t.x<0?0:1;break;case Nr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ri:t.y=t.y-Math.floor(t.y);break;case ai:t.y=t.y<0?0:1;break;case Nr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ae.DEFAULT_IMAGE=null;Ae.DEFAULT_MAPPING=Zl;Ae.DEFAULT_ANISOTROPY=1;let se=class uh{constructor(t=0,e=0,n=0,i=1){uh.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s;const c=t.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],_=c[9],g=c[2],m=c[6],p=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-g)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+g)<.1&&Math.abs(_+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const v=(l+1)/2,y=(f+1)/2,b=(p+1)/2,M=(h+d)/4,E=(u+g)/4,R=(_+m)/4;return v>y&&v>b?v<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(v),i=M/n,s=E/n):y>b?y<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(y),n=M/i,s=R/i):b<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(b),n=E/s,i=R/s),this.set(n,i,s,e),this}let x=Math.sqrt((m-_)*(m-_)+(u-g)*(u-g)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(m-_)/x,this.y=(u-g)/x,this.z=(d-h)/x,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this.z=Zt(this.z,t.z,e.z),this.w=Zt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this.z=Zt(this.z,t,e),this.w=Zt(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};class ud extends Pi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Xe,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new se(0,0,t,e),this.scissorTest=!1,this.viewport=new se(0,0,t,e);const i={width:t,height:e,depth:n.depth},s=new Ae(i);this.textures=[];const r=n.count;for(let a=0;a<r;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){const e={minFilter:Xe,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,s=this.textures.length;i<s;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isArrayTexture=this.textures[i].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const i=Object.assign({},t.textures[e].image);this.textures[e].source=new Ka(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Pn extends ud{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class dh extends Ae{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ye,this.minFilter=Ye,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class dd extends Ae{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ye,this.minFilter=Ye,this.wrapR=ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class $n{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=s.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,mn):mn.fromBufferAttribute(s,r),mn.applyMatrix4(t.matrixWorld),this.expandByPoint(mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Zs.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Zs.copy(n.boundingBox)),Zs.applyMatrix4(t.matrixWorld),this.union(Zs)}const i=t.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,mn),mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ys),Js.subVectors(this.max,ys),zi.subVectors(t.a,ys),Oi.subVectors(t.b,ys),Bi.subVectors(t.c,ys),Zn.subVectors(Oi,zi),Jn.subVectors(Bi,Oi),mi.subVectors(zi,Bi);let e=[0,-Zn.z,Zn.y,0,-Jn.z,Jn.y,0,-mi.z,mi.y,Zn.z,0,-Zn.x,Jn.z,0,-Jn.x,mi.z,0,-mi.x,-Zn.y,Zn.x,0,-Jn.y,Jn.x,0,-mi.y,mi.x,0];return!ao(e,zi,Oi,Bi,Js)||(e=[1,0,0,0,1,0,0,0,1],!ao(e,zi,Oi,Bi,Js))?!1:(Qs.crossVectors(Zn,Jn),e=[Qs.x,Qs.y,Qs.z],ao(e,zi,Oi,Bi,Js))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Nn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Nn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Nn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Nn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Nn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Nn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Nn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Nn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Nn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Nn=[new L,new L,new L,new L,new L,new L,new L,new L],mn=new L,Zs=new $n,zi=new L,Oi=new L,Bi=new L,Zn=new L,Jn=new L,mi=new L,ys=new L,Js=new L,Qs=new L,_i=new L;function ao(o,t,e,n,i){for(let s=0,r=o.length-3;s<=r;s+=3){_i.fromArray(o,s);const a=i.x*Math.abs(_i.x)+i.y*Math.abs(_i.y)+i.z*Math.abs(_i.z),c=t.dot(_i),l=e.dot(_i),h=n.dot(_i);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const fd=new $n,vs=new L,co=new L;class Ln{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):fd.setFromPoints(t).getCenter(n);let i=0;for(let s=0,r=t.length;s<r;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;vs.subVectors(t,this.center);const e=vs.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(vs,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(co.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(vs.copy(t.center).add(co)),this.expandByPoint(vs.copy(t.center).sub(co))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}const zn=new L,lo=new L,tr=new L,Qn=new L,ho=new L,er=new L,uo=new L;class Xs{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,zn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=zn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(zn.copy(this.origin).addScaledVector(this.direction,e),zn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){lo.copy(t).add(e).multiplyScalar(.5),tr.copy(e).sub(t).normalize(),Qn.copy(this.origin).sub(lo);const s=t.distanceTo(e)*.5,r=-this.direction.dot(tr),a=Qn.dot(this.direction),c=-Qn.dot(tr),l=Qn.lengthSq(),h=Math.abs(1-r*r);let u,d,f,_;if(h>0)if(u=r*c-a,d=r*a-c,_=s*h,u>=0)if(d>=-_)if(d<=_){const g=1/h;u*=g,d*=g,f=u*(u+r*d+2*a)+d*(r*u+d+2*c)+l}else d=s,u=Math.max(0,-(r*d+a)),f=-u*u+d*(d+2*c)+l;else d=-s,u=Math.max(0,-(r*d+a)),f=-u*u+d*(d+2*c)+l;else d<=-_?(u=Math.max(0,-(-r*s+a)),d=u>0?-s:Math.min(Math.max(-s,-c),s),f=-u*u+d*(d+2*c)+l):d<=_?(u=0,d=Math.min(Math.max(-s,-c),s),f=d*(d+2*c)+l):(u=Math.max(0,-(r*s+a)),d=u>0?s:Math.min(Math.max(-s,-c),s),f=-u*u+d*(d+2*c)+l);else d=r>0?-s:s,u=Math.max(0,-(r*d+a)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(lo).addScaledVector(tr,d),f}intersectSphere(t,e){zn.subVectors(t.center,this.origin);const n=zn.dot(this.direction),i=zn.dot(zn)-n*n,s=t.radius*t.radius;if(i>s)return null;const r=Math.sqrt(s-i),a=n-r,c=n+r;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,r,a,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(t.min.x-d.x)*l,i=(t.max.x-d.x)*l):(n=(t.max.x-d.x)*l,i=(t.min.x-d.x)*l),h>=0?(s=(t.min.y-d.y)*h,r=(t.max.y-d.y)*h):(s=(t.max.y-d.y)*h,r=(t.min.y-d.y)*h),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),u>=0?(a=(t.min.z-d.z)*u,c=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,c=(t.min.z-d.z)*u),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,zn)!==null}intersectTriangle(t,e,n,i,s){ho.subVectors(e,t),er.subVectors(n,t),uo.crossVectors(ho,er);let r=this.direction.dot(uo),a;if(r>0){if(i)return null;a=1}else if(r<0)a=-1,r=-r;else return null;Qn.subVectors(this.origin,t);const c=a*this.direction.dot(er.crossVectors(Qn,er));if(c<0)return null;const l=a*this.direction.dot(ho.cross(Qn));if(l<0||c+l>r)return null;const h=-a*Qn.dot(uo);return h<0?null:this.at(h/r,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Xt{constructor(t,e,n,i,s,r,a,c,l,h,u,d,f,_,g,m){Xt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,a,c,l,h,u,d,f,_,g,m)}set(t,e,n,i,s,r,a,c,l,h,u,d,f,_,g,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=s,p[5]=r,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=_,p[11]=g,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Xt().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/ki.setFromMatrixColumn(t,0).length(),s=1/ki.setFromMatrixColumn(t,1).length(),r=1/ki.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,s=t.z,r=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){const d=r*h,f=r*u,_=a*h,g=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=f+_*l,e[5]=d-g*l,e[9]=-a*c,e[2]=g-d*l,e[6]=_+f*l,e[10]=r*c}else if(t.order==="YXZ"){const d=c*h,f=c*u,_=l*h,g=l*u;e[0]=d+g*a,e[4]=_*a-f,e[8]=r*l,e[1]=r*u,e[5]=r*h,e[9]=-a,e[2]=f*a-_,e[6]=g+d*a,e[10]=r*c}else if(t.order==="ZXY"){const d=c*h,f=c*u,_=l*h,g=l*u;e[0]=d-g*a,e[4]=-r*u,e[8]=_+f*a,e[1]=f+_*a,e[5]=r*h,e[9]=g-d*a,e[2]=-r*l,e[6]=a,e[10]=r*c}else if(t.order==="ZYX"){const d=r*h,f=r*u,_=a*h,g=a*u;e[0]=c*h,e[4]=_*l-f,e[8]=d*l+g,e[1]=c*u,e[5]=g*l+d,e[9]=f*l-_,e[2]=-l,e[6]=a*c,e[10]=r*c}else if(t.order==="YZX"){const d=r*c,f=r*l,_=a*c,g=a*l;e[0]=c*h,e[4]=g-d*u,e[8]=_*u+f,e[1]=u,e[5]=r*h,e[9]=-a*h,e[2]=-l*h,e[6]=f*u+_,e[10]=d-g*u}else if(t.order==="XZY"){const d=r*c,f=r*l,_=a*c,g=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=d*u+g,e[5]=r*h,e[9]=f*u-_,e[2]=_*u-f,e[6]=a*h,e[10]=g*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(pd,t,md)}lookAt(t,e,n){const i=this.elements;return tn.subVectors(t,e),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),ti.crossVectors(n,tn),ti.lengthSq()===0&&(Math.abs(n.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),ti.crossVectors(n,tn)),ti.normalize(),nr.crossVectors(tn,ti),i[0]=ti.x,i[4]=nr.x,i[8]=tn.x,i[1]=ti.y,i[5]=nr.y,i[9]=tn.y,i[2]=ti.z,i[6]=nr.z,i[10]=tn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,s=this.elements,r=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],_=n[2],g=n[6],m=n[10],p=n[14],x=n[3],v=n[7],y=n[11],b=n[15],M=i[0],E=i[4],R=i[8],S=i[12],T=i[1],I=i[5],F=i[9],z=i[13],H=i[2],q=i[6],G=i[10],O=i[14],D=i[3],W=i[7],Z=i[11],nt=i[15];return s[0]=r*M+a*T+c*H+l*D,s[4]=r*E+a*I+c*q+l*W,s[8]=r*R+a*F+c*G+l*Z,s[12]=r*S+a*z+c*O+l*nt,s[1]=h*M+u*T+d*H+f*D,s[5]=h*E+u*I+d*q+f*W,s[9]=h*R+u*F+d*G+f*Z,s[13]=h*S+u*z+d*O+f*nt,s[2]=_*M+g*T+m*H+p*D,s[6]=_*E+g*I+m*q+p*W,s[10]=_*R+g*F+m*G+p*Z,s[14]=_*S+g*z+m*O+p*nt,s[3]=x*M+v*T+y*H+b*D,s[7]=x*E+v*I+y*q+b*W,s[11]=x*R+v*F+y*G+b*Z,s[15]=x*S+v*z+y*O+b*nt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],r=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],d=t[10],f=t[14],_=t[3],g=t[7],m=t[11],p=t[15];return _*(+s*c*u-i*l*u-s*a*d+n*l*d+i*a*f-n*c*f)+g*(+e*c*f-e*l*d+s*r*d-i*r*f+i*l*h-s*c*h)+m*(+e*l*u-e*a*f-s*r*u+n*r*f+s*a*h-n*l*h)+p*(-i*a*h-e*c*u+e*a*d+i*r*u-n*r*d+n*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],d=t[10],f=t[11],_=t[12],g=t[13],m=t[14],p=t[15],x=u*m*l-g*d*l+g*c*f-a*m*f-u*c*p+a*d*p,v=_*d*l-h*m*l-_*c*f+r*m*f+h*c*p-r*d*p,y=h*g*l-_*u*l+_*a*f-r*g*f-h*a*p+r*u*p,b=_*u*c-h*g*c-_*a*d+r*g*d+h*a*m-r*u*m,M=e*x+n*v+i*y+s*b;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const E=1/M;return t[0]=x*E,t[1]=(g*d*s-u*m*s-g*i*f+n*m*f+u*i*p-n*d*p)*E,t[2]=(a*m*s-g*c*s+g*i*l-n*m*l-a*i*p+n*c*p)*E,t[3]=(u*c*s-a*d*s-u*i*l+n*d*l+a*i*f-n*c*f)*E,t[4]=v*E,t[5]=(h*m*s-_*d*s+_*i*f-e*m*f-h*i*p+e*d*p)*E,t[6]=(_*c*s-r*m*s-_*i*l+e*m*l+r*i*p-e*c*p)*E,t[7]=(r*d*s-h*c*s+h*i*l-e*d*l-r*i*f+e*c*f)*E,t[8]=y*E,t[9]=(_*u*s-h*g*s-_*n*f+e*g*f+h*n*p-e*u*p)*E,t[10]=(r*g*s-_*a*s+_*n*l-e*g*l-r*n*p+e*a*p)*E,t[11]=(h*a*s-r*u*s-h*n*l+e*u*l+r*n*f-e*a*f)*E,t[12]=b*E,t[13]=(h*g*i-_*u*i+_*n*d-e*g*d-h*n*m+e*u*m)*E,t[14]=(_*a*i-r*g*i-_*n*c+e*g*c+r*n*m-e*a*m)*E,t[15]=(r*u*i-h*a*i+h*n*c-e*u*c-r*n*d+e*a*d)*E,this}scale(t){const e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),s=1-n,r=t.x,a=t.y,c=t.z,l=s*r,h=s*a;return this.set(l*r+n,l*a-i*c,l*c+i*a,0,l*a+i*c,h*a+n,h*c-i*r,0,l*c-i*a,h*c+i*r,s*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,r){return this.set(1,n,s,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,s=e._x,r=e._y,a=e._z,c=e._w,l=s+s,h=r+r,u=a+a,d=s*l,f=s*h,_=s*u,g=r*h,m=r*u,p=a*u,x=c*l,v=c*h,y=c*u,b=n.x,M=n.y,E=n.z;return i[0]=(1-(g+p))*b,i[1]=(f+y)*b,i[2]=(_-v)*b,i[3]=0,i[4]=(f-y)*M,i[5]=(1-(d+p))*M,i[6]=(m+x)*M,i[7]=0,i[8]=(_+v)*E,i[9]=(m-x)*E,i[10]=(1-(d+g))*E,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let s=ki.set(i[0],i[1],i[2]).length();const r=ki.set(i[4],i[5],i[6]).length(),a=ki.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),t.x=i[12],t.y=i[13],t.z=i[14],_n.copy(this);const l=1/s,h=1/r,u=1/a;return _n.elements[0]*=l,_n.elements[1]*=l,_n.elements[2]*=l,_n.elements[4]*=h,_n.elements[5]*=h,_n.elements[6]*=h,_n.elements[8]*=u,_n.elements[9]*=u,_n.elements[10]*=u,e.setFromRotationMatrix(_n),n.x=s,n.y=r,n.z=a,this}makePerspective(t,e,n,i,s,r,a=In,c=!1){const l=this.elements,h=2*s/(e-t),u=2*s/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i);let _,g;if(c)_=s/(r-s),g=r*s/(r-s);else if(a===In)_=-(r+s)/(r-s),g=-2*r*s/(r-s);else if(a===Br)_=-r/(r-s),g=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=_,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,s,r,a=In,c=!1){const l=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i);let _,g;if(c)_=1/(r-s),g=r/(r-s);else if(a===In)_=-2/(r-s),g=-(r+s)/(r-s);else if(a===Br)_=-1/(r-s),g=-s/(r-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=_,l[14]=g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const ki=new L,_n=new Xt,pd=new L(0,0,0),md=new L(1,1,1),ti=new L,nr=new L,tn=new L,Dc=new Xt,Lc=new sn;class wn{constructor(t=0,e=0,n=0,i=wn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,s=i[0],r=i[4],a=i[8],c=i[1],l=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Zt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Zt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Zt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Zt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(Zt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Zt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Dc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Dc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Lc.setFromEuler(this),this.setFromQuaternion(Lc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}wn.DEFAULT_ORDER="XYZ";class $a{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let _d=0;const Fc=new L,Hi=new sn,On=new Xt,ir=new L,Ms=new L,gd=new L,xd=new sn,Uc=new L(1,0,0),Nc=new L(0,1,0),zc=new L(0,0,1),Oc={type:"added"},yd={type:"removed"},Gi={type:"childadded",child:null},fo={type:"childremoved",child:null};class pe extends Pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_d++}),this.uuid=Mn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=pe.DEFAULT_UP.clone();const t=new L,e=new wn,n=new sn,i=new L(1,1,1);function s(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Xt},normalMatrix:{value:new jt}}),this.matrix=new Xt,this.matrixWorld=new Xt,this.matrixAutoUpdate=pe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new $a,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Hi.setFromAxisAngle(t,e),this.quaternion.multiply(Hi),this}rotateOnWorldAxis(t,e){return Hi.setFromAxisAngle(t,e),this.quaternion.premultiply(Hi),this}rotateX(t){return this.rotateOnAxis(Uc,t)}rotateY(t){return this.rotateOnAxis(Nc,t)}rotateZ(t){return this.rotateOnAxis(zc,t)}translateOnAxis(t,e){return Fc.copy(t).applyQuaternion(this.quaternion),this.position.add(Fc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Uc,t)}translateY(t){return this.translateOnAxis(Nc,t)}translateZ(t){return this.translateOnAxis(zc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(On.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ir.copy(t):ir.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Ms.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?On.lookAt(Ms,ir,this.up):On.lookAt(ir,Ms,this.up),this.quaternion.setFromRotationMatrix(On),i&&(On.extractRotation(i.matrixWorld),Hi.setFromRotationMatrix(On),this.quaternion.premultiply(Hi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Oc),Gi.child=t,this.dispatchEvent(Gi),Gi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(yd),fo.child=t,this.dispatchEvent(fo),fo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),On.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),On.multiply(t.parent.matrixWorld)),t.applyMatrix4(On),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Oc),Gi.child=t,this.dispatchEvent(Gi),Gi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ms,t,gd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ms,xd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];s(t.shapes,u)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(t.materials,this.material[c]));i.material=a}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];i.animations.push(s(t.animations,c))}}if(e){const a=r(t.geometries),c=r(t.materials),l=r(t.textures),h=r(t.images),u=r(t.shapes),d=r(t.skeletons),f=r(t.animations),_=r(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),_.length>0&&(n.nodes=_)}return n.object=i,n;function r(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}pe.DEFAULT_UP=new L(0,1,0);pe.DEFAULT_MATRIX_AUTO_UPDATE=!0;pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const gn=new L,Bn=new L,po=new L,kn=new L,Vi=new L,Wi=new L,Bc=new L,mo=new L,_o=new L,go=new L,xo=new se,yo=new se,vo=new se;class yn{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),gn.subVectors(t,e),i.cross(gn);const s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){gn.subVectors(i,e),Bn.subVectors(n,e),po.subVectors(t,e);const r=gn.dot(gn),a=gn.dot(Bn),c=gn.dot(po),l=Bn.dot(Bn),h=Bn.dot(po),u=r*l-a*a;if(u===0)return s.set(0,0,0),null;const d=1/u,f=(l*c-a*h)*d,_=(r*h-a*c)*d;return s.set(1-f-_,_,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,kn)===null?!1:kn.x>=0&&kn.y>=0&&kn.x+kn.y<=1}static getInterpolation(t,e,n,i,s,r,a,c){return this.getBarycoord(t,e,n,i,kn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,kn.x),c.addScaledVector(r,kn.y),c.addScaledVector(a,kn.z),c)}static getInterpolatedAttribute(t,e,n,i,s,r){return xo.setScalar(0),yo.setScalar(0),vo.setScalar(0),xo.fromBufferAttribute(t,e),yo.fromBufferAttribute(t,n),vo.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(xo,s.x),r.addScaledVector(yo,s.y),r.addScaledVector(vo,s.z),r}static isFrontFacing(t,e,n,i){return gn.subVectors(n,e),Bn.subVectors(t,e),gn.cross(Bn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return gn.subVectors(this.c,this.b),Bn.subVectors(this.a,this.b),gn.cross(Bn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return yn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return yn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return yn.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return yn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return yn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,s=this.c;let r,a;Vi.subVectors(i,n),Wi.subVectors(s,n),mo.subVectors(t,n);const c=Vi.dot(mo),l=Wi.dot(mo);if(c<=0&&l<=0)return e.copy(n);_o.subVectors(t,i);const h=Vi.dot(_o),u=Wi.dot(_o);if(h>=0&&u<=h)return e.copy(i);const d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return r=c/(c-h),e.copy(n).addScaledVector(Vi,r);go.subVectors(t,s);const f=Vi.dot(go),_=Wi.dot(go);if(_>=0&&f<=_)return e.copy(s);const g=f*l-c*_;if(g<=0&&l>=0&&_<=0)return a=l/(l-_),e.copy(n).addScaledVector(Wi,a);const m=h*_-f*u;if(m<=0&&u-h>=0&&f-_>=0)return Bc.subVectors(s,i),a=(u-h)/(u-h+(f-_)),e.copy(i).addScaledVector(Bc,a);const p=1/(m+g+d);return r=g*p,a=d*p,e.copy(n).addScaledVector(Vi,r).addScaledVector(Wi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const fh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ei={h:0,s:0,l:0},sr={h:0,s:0,l:0};function Mo(o,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?o+(t-o)*6*e:e<1/2?t:e<2/3?o+(t-o)*6*(2/3-e):o}class Nt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Fe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,te.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=te.workingColorSpace){return this.r=t,this.g=e,this.b=n,te.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=te.workingColorSpace){if(t=Ya(t,1),e=Zt(e,0,1),n=Zt(n,0,1),e===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+e):n+e-n*e,r=2*n-s;this.r=Mo(r,s,t+1/3),this.g=Mo(r,s,t),this.b=Mo(r,s,t-1/3)}return te.colorSpaceToWorking(this,i),this}setStyle(t,e=Fe){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const r=i[1],a=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Fe){const n=fh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Yn(t.r),this.g=Yn(t.g),this.b=Yn(t.b),this}copyLinearToSRGB(t){return this.r=is(t.r),this.g=is(t.g),this.b=is(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Fe){return te.workingToColorSpace(ze.copy(this),t),Math.round(Zt(ze.r*255,0,255))*65536+Math.round(Zt(ze.g*255,0,255))*256+Math.round(Zt(ze.b*255,0,255))}getHexString(t=Fe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=te.workingColorSpace){te.workingToColorSpace(ze.copy(this),e);const n=ze.r,i=ze.g,s=ze.b,r=Math.max(n,i,s),a=Math.min(n,i,s);let c,l;const h=(a+r)/2;if(a===r)c=0,l=0;else{const u=r-a;switch(l=h<=.5?u/(r+a):u/(2-r-a),r){case n:c=(i-s)/u+(i<s?6:0);break;case i:c=(s-n)/u+2;break;case s:c=(n-i)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=te.workingColorSpace){return te.workingToColorSpace(ze.copy(this),e),t.r=ze.r,t.g=ze.g,t.b=ze.b,t}getStyle(t=Fe){te.workingToColorSpace(ze.copy(this),t);const e=ze.r,n=ze.g,i=ze.b;return t!==Fe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ei),this.setHSL(ei.h+t,ei.s+e,ei.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ei),t.getHSL(sr);const n=Ls(ei.h,sr.h,e),i=Ls(ei.s,sr.s,e),s=Ls(ei.l,sr.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const ze=new Nt;Nt.NAMES=fh;let vd=0;class Tn extends Pi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vd++}),this.uuid=Mn(),this.name="",this.type="Material",this.blending=ns,this.side=Kn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vo,this.blendDst=Wo,this.blendEquation=Ei,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Nt(0,0,0),this.blendAlpha=0,this.depthFunc=os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ec,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ui,this.stencilZFail=Ui,this.stencilZPass=Ui,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ns&&(n.blending=this.blending),this.side!==Kn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Vo&&(n.blendSrc=this.blendSrc),this.blendDst!==Wo&&(n.blendDst=this.blendDst),this.blendEquation!==Ei&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==os&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ec&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ui&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ui&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ui&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){const r=[];for(const a in s){const c=s[a];delete c.metadata,r.push(c)}return r}if(e){const s=i(t.textures),r=i(t.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class Xn extends Tn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Nt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=Oa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const we=new L,rr=new Gt;let Md=0;class ke{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Md++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ca,this.updateRanges=[],this.gpuType=pn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)rr.fromBufferAttribute(this,e),rr.applyMatrix3(t),this.setXY(e,rr.x,rr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix3(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix4(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyNormalMatrix(t),this.setXYZ(e,we.x,we.y,we.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.transformDirection(t),this.setXYZ(e,we.x,we.y,we.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=xn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=le(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=xn(e,this.array)),e}setX(t,e){return this.normalized&&(e=le(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=xn(e,this.array)),e}setY(t,e){return this.normalized&&(e=le(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=xn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=le(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=xn(e,this.array)),e}setW(t,e){return this.normalized&&(e=le(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=le(e,this.array),n=le(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=le(e,this.array),n=le(n,this.array),i=le(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=le(e,this.array),n=le(n,this.array),i=le(i,this.array),s=le(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ca&&(t.usage=this.usage),t}}class ph extends ke{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class mh extends ke{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ye extends ke{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Td=0;const cn=new Xt,To=new pe,Xi=new L,en=new $n,Ts=new $n,Pe=new L;class Ue extends Pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Td++}),this.uuid=Mn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(hh(t)?mh:ph)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new jt().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return cn.makeRotationFromQuaternion(t),this.applyMatrix4(cn),this}rotateX(t){return cn.makeRotationX(t),this.applyMatrix4(cn),this}rotateY(t){return cn.makeRotationY(t),this.applyMatrix4(cn),this}rotateZ(t){return cn.makeRotationZ(t),this.applyMatrix4(cn),this}translate(t,e,n){return cn.makeTranslation(t,e,n),this.applyMatrix4(cn),this}scale(t,e,n){return cn.makeScale(t,e,n),this.applyMatrix4(cn),this}lookAt(t){return To.lookAt(t),To.updateMatrix(),this.applyMatrix4(To.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xi).negate(),this.translate(Xi.x,Xi.y,Xi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,s=t.length;i<s;i++){const r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new ye(n,3))}else{const n=Math.min(t.length,e.count);for(let i=0;i<n;i++){const s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new $n);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const s=e[n];en.setFromBufferAttribute(s),this.morphTargetsRelative?(Pe.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(Pe),Pe.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(Pe)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ln);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){const n=this.boundingSphere.center;if(en.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){const a=e[s];Ts.setFromBufferAttribute(a),this.morphTargetsRelative?(Pe.addVectors(en.min,Ts.min),en.expandByPoint(Pe),Pe.addVectors(en.max,Ts.max),en.expandByPoint(Pe)):(en.expandByPoint(Ts.min),en.expandByPoint(Ts.max))}en.getCenter(n);let i=0;for(let s=0,r=t.count;s<r;s++)Pe.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(Pe));if(e)for(let s=0,r=e.length;s<r;s++){const a=e[s],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Pe.fromBufferAttribute(a,l),c&&(Xi.fromBufferAttribute(t,l),Pe.add(Xi)),i=Math.max(i,n.distanceToSquared(Pe))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ke(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),a=[],c=[];for(let R=0;R<n.count;R++)a[R]=new L,c[R]=new L;const l=new L,h=new L,u=new L,d=new Gt,f=new Gt,_=new Gt,g=new L,m=new L;function p(R,S,T){l.fromBufferAttribute(n,R),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,T),d.fromBufferAttribute(s,R),f.fromBufferAttribute(s,S),_.fromBufferAttribute(s,T),h.sub(l),u.sub(l),f.sub(d),_.sub(d);const I=1/(f.x*_.y-_.x*f.y);isFinite(I)&&(g.copy(h).multiplyScalar(_.y).addScaledVector(u,-f.y).multiplyScalar(I),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-_.x).multiplyScalar(I),a[R].add(g),a[S].add(g),a[T].add(g),c[R].add(m),c[S].add(m),c[T].add(m))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let R=0,S=x.length;R<S;++R){const T=x[R],I=T.start,F=T.count;for(let z=I,H=I+F;z<H;z+=3)p(t.getX(z+0),t.getX(z+1),t.getX(z+2))}const v=new L,y=new L,b=new L,M=new L;function E(R){b.fromBufferAttribute(i,R),M.copy(b);const S=a[R];v.copy(S),v.sub(b.multiplyScalar(b.dot(S))).normalize(),y.crossVectors(M,S);const I=y.dot(c[R])<0?-1:1;r.setXYZW(R,v.x,v.y,v.z,I)}for(let R=0,S=x.length;R<S;++R){const T=x[R],I=T.start,F=T.count;for(let z=I,H=I+F;z<H;z+=3)E(t.getX(z+0)),E(t.getX(z+1)),E(t.getX(z+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ke(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const i=new L,s=new L,r=new L,a=new L,c=new L,l=new L,h=new L,u=new L;if(t)for(let d=0,f=t.count;d<f;d+=3){const _=t.getX(d+0),g=t.getX(d+1),m=t.getX(d+2);i.fromBufferAttribute(e,_),s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,m),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),a.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(_,a.x,a.y,a.z),n.setXYZ(g,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),s.fromBufferAttribute(e,d+1),r.fromBufferAttribute(e,d+2),h.subVectors(r,s),u.subVectors(i,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Pe.fromBufferAttribute(t,e),Pe.normalize(),t.setXYZ(e,Pe.x,Pe.y,Pe.z)}toNonIndexed(){function t(a,c){const l=a.array,h=a.itemSize,u=a.normalized,d=new l.constructor(c.length*h);let f=0,_=0;for(let g=0,m=c.length;g<m;g++){a.isInterleavedBufferAttribute?f=c[g]*a.data.stride+a.offset:f=c[g]*h;for(let p=0;p<h;p++)d[_++]=l[f++]}return new ke(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ue,n=this.index.array,i=this.attributes;for(const a in i){const c=i[a],l=t(c,n);e.setAttribute(a,l)}const s=this.morphAttributes;for(const a in s){const c=[],l=s[a];for(let h=0,u=l.length;h<u;h++){const d=l[h],f=t(d,n);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,c=r.length;a<c;a++){const l=r[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const i={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){const f=l[u];h.push(f.toJSON(t.data))}h.length>0&&(i[c]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const i=t.attributes;for(const l in i){const h=i[l];this.setAttribute(l,h.clone(e))}const s=t.morphAttributes;for(const l in s){const h=[],u=s[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let l=0,h=r.length;l<h;l++){const u=r[l];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const kc=new Xt,gi=new Xs,or=new Ln,Hc=new L,ar=new L,cr=new L,lr=new L,So=new L,hr=new L,Gc=new L,ur=new L;class Le extends pe{constructor(t=new Ue,e=new Xn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const a=this.morphTargetInfluences;if(s&&a){hr.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const h=a[c],u=s[c];h!==0&&(So.fromBufferAttribute(u,t),r?hr.addScaledVector(So,h):hr.addScaledVector(So.sub(e),h))}e.add(hr)}return e}raycast(t,e){const n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),or.copy(n.boundingSphere),or.applyMatrix4(s),gi.copy(t.ray).recast(t.near),!(or.containsPoint(gi.origin)===!1&&(gi.intersectSphere(or,Hc)===null||gi.origin.distanceToSquared(Hc)>(t.far-t.near)**2))&&(kc.copy(s).invert(),gi.copy(t.ray).applyMatrix4(kc),!(n.boundingBox!==null&&gi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,gi)))}_computeIntersections(t,e,n){let i;const s=this.geometry,r=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(r))for(let _=0,g=d.length;_<g;_++){const m=d[_],p=r[m.materialIndex],x=Math.max(m.start,f.start),v=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let y=x,b=v;y<b;y+=3){const M=a.getX(y),E=a.getX(y+1),R=a.getX(y+2);i=dr(this,p,t,n,l,h,u,M,E,R),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const _=Math.max(0,f.start),g=Math.min(a.count,f.start+f.count);for(let m=_,p=g;m<p;m+=3){const x=a.getX(m),v=a.getX(m+1),y=a.getX(m+2);i=dr(this,r,t,n,l,h,u,x,v,y),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(c!==void 0)if(Array.isArray(r))for(let _=0,g=d.length;_<g;_++){const m=d[_],p=r[m.materialIndex],x=Math.max(m.start,f.start),v=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=x,b=v;y<b;y+=3){const M=y,E=y+1,R=y+2;i=dr(this,p,t,n,l,h,u,M,E,R),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const _=Math.max(0,f.start),g=Math.min(c.count,f.start+f.count);for(let m=_,p=g;m<p;m+=3){const x=m,v=m+1,y=m+2;i=dr(this,r,t,n,l,h,u,x,v,y),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function Sd(o,t,e,n,i,s,r,a){let c;if(t.side===je?c=n.intersectTriangle(r,s,i,!0,a):c=n.intersectTriangle(i,s,r,t.side===Kn,a),c===null)return null;ur.copy(a),ur.applyMatrix4(o.matrixWorld);const l=e.ray.origin.distanceTo(ur);return l<e.near||l>e.far?null:{distance:l,point:ur.clone(),object:o}}function dr(o,t,e,n,i,s,r,a,c,l){o.getVertexPosition(a,ar),o.getVertexPosition(c,cr),o.getVertexPosition(l,lr);const h=Sd(o,t,e,n,ar,cr,lr,Gc);if(h){const u=new L;yn.getBarycoord(Gc,ar,cr,lr,u),i&&(h.uv=yn.getInterpolatedAttribute(i,a,c,l,u,new Gt)),s&&(h.uv1=yn.getInterpolatedAttribute(s,a,c,l,u,new Gt)),r&&(h.normal=yn.getInterpolatedAttribute(r,a,c,l,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new L,materialIndex:0};yn.getNormal(ar,cr,lr,d.normal),h.face=d,h.barycoord=u}return h}class Di extends Ue{constructor(t=1,e=1,n=1,i=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:s,depthSegments:r};const a=this;i=Math.floor(i),s=Math.floor(s),r=Math.floor(r);const c=[],l=[],h=[],u=[];let d=0,f=0;_("z","y","x",-1,-1,n,e,t,r,s,0),_("z","y","x",1,-1,n,e,-t,r,s,1),_("x","z","y",1,1,t,n,e,i,r,2),_("x","z","y",1,-1,t,n,-e,i,r,3),_("x","y","z",1,-1,t,e,n,i,s,4),_("x","y","z",-1,-1,t,e,-n,i,s,5),this.setIndex(c),this.setAttribute("position",new ye(l,3)),this.setAttribute("normal",new ye(h,3)),this.setAttribute("uv",new ye(u,2));function _(g,m,p,x,v,y,b,M,E,R,S){const T=y/E,I=b/R,F=y/2,z=b/2,H=M/2,q=E+1,G=R+1;let O=0,D=0;const W=new L;for(let Z=0;Z<G;Z++){const nt=Z*I-z;for(let lt=0;lt<q;lt++){const et=lt*T-F;W[g]=et*x,W[m]=nt*v,W[p]=H,l.push(W.x,W.y,W.z),W[g]=0,W[m]=0,W[p]=M>0?1:-1,h.push(W.x,W.y,W.z),u.push(lt/E),u.push(1-Z/R),O+=1}}for(let Z=0;Z<R;Z++)for(let nt=0;nt<E;nt++){const lt=d+nt+q*Z,et=d+nt+q*(Z+1),rt=d+(nt+1)+q*(Z+1),ft=d+(nt+1)+q*Z;c.push(lt,et,ft),c.push(et,rt,ft),D+=6}a.addGroup(f,D,S),f+=D,d+=O}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Di(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function hs(o){const t={};for(const e in o){t[e]={};for(const n in o[e]){const i=o[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function We(o){const t={};for(let e=0;e<o.length;e++){const n=hs(o[e]);for(const i in n)t[i]=n[i]}return t}function wd(o){const t=[];for(let e=0;e<o.length;e++)t.push(o[e].clone());return t}function _h(o){const t=o.getRenderTarget();return t===null?o.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:te.workingColorSpace}const Ed={clone:hs,merge:We};var bd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ad=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class rn extends Tn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bd,this.fragmentShader=Ad,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=hs(t.uniforms),this.uniformsGroups=wd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const r=this.uniforms[i].value;r&&r.isTexture?e.uniforms[i]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[i]={type:"m4",value:r.toArray()}:e.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}let gh=class extends pe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Xt,this.projectionMatrix=new Xt,this.projectionMatrixInverse=new Xt,this.coordinateSystem=In,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}};const ni=new L,Vc=new Gt,Wc=new Gt;class Oe extends gh{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=ls*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Ds*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ls*2*Math.atan(Math.tan(Ds*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ni.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ni.x,ni.y).multiplyScalar(-t/ni.z),ni.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ni.x,ni.y).multiplyScalar(-t/ni.z)}getViewSize(t,e){return this.getViewBounds(t,Vc,Wc),e.subVectors(Wc,Vc)}setViewOffset(t,e,n,i,s,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Ds*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i;const r=this.view;if(this.view!==null&&this.view.enabled){const c=r.fullWidth,l=r.fullHeight;s+=r.offsetX*i/c,e-=r.offsetY*n/l,i*=r.width/c,n*=r.height/l}const a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const qi=-90,ji=1;class Rd extends pe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Oe(qi,ji,t,e);i.layers=this.layers,this.add(i);const s=new Oe(qi,ji,t,e);s.layers=this.layers,this.add(s);const r=new Oe(qi,ji,t,e);r.layers=this.layers,this.add(r);const a=new Oe(qi,ji,t,e);a.layers=this.layers,this.add(a);const c=new Oe(qi,ji,t,e);c.layers=this.layers,this.add(c);const l=new Oe(qi,ji,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,s,r,a,c]=e;for(const l of e)this.remove(l);if(t===In)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Br)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,r,a,c,l,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),_=t.xr.enabled;t.xr.enabled=!1;const g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,s),t.setRenderTarget(n,1,i),t.render(e,r),t.setRenderTarget(n,2,i),t.render(e,a),t.setRenderTarget(n,3,i),t.render(e,c),t.setRenderTarget(n,4,i),t.render(e,l),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class xh extends Ae{constructor(t=[],e=as,n,i,s,r,a,c,l,h){super(t,e,n,i,s,r,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Cd extends Pn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new xh(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Di(5,5,5),s=new rn({name:"CubemapFromEquirect",uniforms:hs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:je,blending:ci});s.uniforms.tEquirect.value=e;const r=new Le(i,s),a=e.minFilter;return e.minFilter===Cn&&(e.minFilter=Xe),new Rd(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){const s=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,i);t.setRenderTarget(s)}}class Ai extends pe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Id={type:"move"};class wo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ai,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ai,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ai,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,s=null,r=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){r=!0;for(const g of t.hand.values()){const m=e.getJointPose(g,n),p=this._getHandJoint(l,g);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,_=.005;l.inputState.pinching&&d>f+_?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=f-_&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Id)))}return a!==null&&(a.visible=i!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Ai;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Pd extends pe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wn,this.environmentIntensity=1,this.environmentRotation=new wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Dd{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ca,this.updateRanges=[],this.version=0,this.uuid=Mn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,s=this.stride;i<s;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Mn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Mn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Ge=new L;class Za{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=xn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=le(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=le(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=le(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=le(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=le(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=xn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=xn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=xn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=xn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=le(e,this.array),n=le(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=le(e,this.array),n=le(n,this.array),i=le(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=le(e,this.array),n=le(n,this.array),i=le(i,this.array),s=le(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=s,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return new ke(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Za(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}const Xc=new L,qc=new se,jc=new se,Ld=new L,Yc=new Xt,fr=new L,Eo=new Ln,Kc=new Xt,bo=new Xs;class Fd extends Le{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=wc,this.bindMatrix=new Xt,this.bindMatrixInverse=new Xt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const t=this.geometry;this.boundingBox===null&&(this.boundingBox=new $n),this.boundingBox.makeEmpty();const e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,fr),this.boundingBox.expandByPoint(fr)}computeBoundingSphere(){const t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Ln),this.boundingSphere.makeEmpty();const e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,fr),this.boundingSphere.expandByPoint(fr)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){const n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Eo.copy(this.boundingSphere),Eo.applyMatrix4(i),t.ray.intersectsSphere(Eo)!==!1&&(Kc.copy(i).invert(),bo.copy(t.ray).applyMatrix4(Kc),!(this.boundingBox!==null&&bo.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,bo)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const t=new se,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);const s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===wc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===bu?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){const n=this.skeleton,i=this.geometry;qc.fromBufferAttribute(i.attributes.skinIndex,t),jc.fromBufferAttribute(i.attributes.skinWeight,t),Xc.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let s=0;s<4;s++){const r=jc.getComponent(s);if(r!==0){const a=qc.getComponent(s);Yc.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),e.addScaledVector(Ld.copy(Xc).applyMatrix4(Yc),r)}}return e.applyMatrix4(this.bindMatrixInverse)}}class yh extends pe{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Kr extends Ae{constructor(t=null,e=1,n=1,i,s,r,a,c,l=Ye,h=Ye,u,d){super(null,r,a,c,l,h,i,s,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const $c=new Xt,Ud=new Xt;class Ja{constructor(t=[],e=[]){this.uuid=Mn(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Xt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){const n=new Xt;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){const n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){const n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,r=t.length;s<r;s++){const a=t[s]?t[s].matrixWorld:Ud;$c.multiplyMatrices(a,e[s]),$c.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new Ja(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);const e=new Float32Array(t*t*4);e.set(this.boneMatrices);const n=new Kr(e,t,t,nn,pn);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){const i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){const s=t.bones[n];let r=e[s];r===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),r=new yh),this.bones.push(r),this.boneInverses.push(new Xt().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){const t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;const e=this.bones,n=this.boneInverses;for(let i=0,s=e.length;i<s;i++){const r=e[i];t.bones.push(r.uuid);const a=n[i];t.boneInverses.push(a.toArray())}return t}}class Ia extends ke{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Yi=new Xt,Zc=new Xt,pr=[],Jc=new $n,Nd=new Xt,Ss=new Le,ws=new Ln;class kr extends Le{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ia(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Nd)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new $n),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Yi),Jc.copy(t.boundingBox).applyMatrix4(Yi),this.boundingBox.union(Jc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ln),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Yi),ws.copy(t.boundingSphere).applyMatrix4(Yi),this.boundingSphere.union(ws)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,r=t*s+1;for(let a=0;a<n.length;a++)n[a]=i[r+a]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(Ss.geometry=this.geometry,Ss.material=this.material,Ss.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ws.copy(this.boundingSphere),ws.applyMatrix4(n),t.ray.intersectsSphere(ws)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,Yi),Zc.multiplyMatrices(n,Yi),Ss.matrixWorld=Zc,Ss.raycast(t,pr);for(let r=0,a=pr.length;r<a;r++){const c=pr[r];c.instanceId=s,c.object=this,e.push(c)}pr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Ia(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Kr(new Float32Array(i*this.count),i,this.count,Ga,pn));const s=this.morphTexture.source.data.data;let r=0;for(let l=0;l<n.length;l++)r+=n[l];const a=this.geometry.morphTargetsRelative?1:1-r,c=i*t;s[c]=a,s.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Ao=new L,zd=new L,Od=new jt;class Si{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=Ao.subVectors(n,e).cross(zd.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Ao),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Od.getNormalMatrix(t),i=this.coplanarPoint(Ao).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const xi=new Ln,Bd=new Gt(.5,.5),mr=new L;class Qa{constructor(t=new Si,e=new Si,n=new Si,i=new Si,s=new Si,r=new Si){this.planes=[t,e,n,i,s,r]}set(t,e,n,i,s,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(s),a[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=In,n=!1){const i=this.planes,s=t.elements,r=s[0],a=s[1],c=s[2],l=s[3],h=s[4],u=s[5],d=s[6],f=s[7],_=s[8],g=s[9],m=s[10],p=s[11],x=s[12],v=s[13],y=s[14],b=s[15];if(i[0].setComponents(l-r,f-h,p-_,b-x).normalize(),i[1].setComponents(l+r,f+h,p+_,b+x).normalize(),i[2].setComponents(l+a,f+u,p+g,b+v).normalize(),i[3].setComponents(l-a,f-u,p-g,b-v).normalize(),n)i[4].setComponents(c,d,m,y).normalize(),i[5].setComponents(l-c,f-d,p-m,b-y).normalize();else if(i[4].setComponents(l-c,f-d,p-m,b-y).normalize(),e===In)i[5].setComponents(l+c,f+d,p+m,b+y).normalize();else if(e===Br)i[5].setComponents(c,d,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),xi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),xi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(xi)}intersectsSprite(t){xi.center.set(0,0,0);const e=Bd.distanceTo(t.center);return xi.radius=.7071067811865476+e,xi.applyMatrix4(t.matrixWorld),this.intersectsSphere(xi)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(mr.x=i.normal.x>0?t.max.x:t.min.x,mr.y=i.normal.y>0?t.max.y:t.min.y,mr.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(mr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class vh extends Tn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Nt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Hr=new L,Gr=new L,Qc=new Xt,Es=new Xs,_r=new Ln,Ro=new L,tl=new L;class tc extends pe{constructor(t=new Ue,e=new vh){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,s=e.count;i<s;i++)Hr.fromBufferAttribute(e,i-1),Gr.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Hr.distanceTo(Gr);t.setAttribute("lineDistance",new ye(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,s=t.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),_r.copy(n.boundingSphere),_r.applyMatrix4(i),_r.radius+=s,t.ray.intersectsSphere(_r)===!1)return;Qc.copy(i).invert(),Es.copy(t.ray).applyMatrix4(Qc);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,r.start),_=Math.min(h.count,r.start+r.count);for(let g=f,m=_-1;g<m;g+=l){const p=h.getX(g),x=h.getX(g+1),v=gr(this,t,Es,c,p,x,g);v&&e.push(v)}if(this.isLineLoop){const g=h.getX(_-1),m=h.getX(f),p=gr(this,t,Es,c,g,m,_-1);p&&e.push(p)}}else{const f=Math.max(0,r.start),_=Math.min(d.count,r.start+r.count);for(let g=f,m=_-1;g<m;g+=l){const p=gr(this,t,Es,c,g,g+1,g);p&&e.push(p)}if(this.isLineLoop){const g=gr(this,t,Es,c,_-1,f,_-1);g&&e.push(g)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function gr(o,t,e,n,i,s,r){const a=o.geometry.attributes.position;if(Hr.fromBufferAttribute(a,i),Gr.fromBufferAttribute(a,s),e.distanceSqToSegment(Hr,Gr,Ro,tl)>n)return;Ro.applyMatrix4(o.matrixWorld);const l=t.ray.origin.distanceTo(Ro);if(!(l<t.near||l>t.far))return{distance:l,point:tl.clone().applyMatrix4(o.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:o}}const el=new L,nl=new L;class kd extends tc{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let i=0,s=e.count;i<s;i+=2)el.fromBufferAttribute(e,i),nl.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+el.distanceTo(nl);t.setAttribute("lineDistance",new ye(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Hd extends tc{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class Mh extends Tn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Nt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const il=new Xt,Pa=new Xs,xr=new Ln,yr=new L;class Th extends pe{constructor(t=new Ue,e=new Mh){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,s=t.params.Points.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xr.copy(n.boundingSphere),xr.applyMatrix4(i),xr.radius+=s,t.ray.intersectsSphere(xr)===!1)return;il.copy(i).invert(),Pa.copy(t.ray).applyMatrix4(il);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){const d=Math.max(0,r.start),f=Math.min(l.count,r.start+r.count);for(let _=d,g=f;_<g;_++){const m=l.getX(_);yr.fromBufferAttribute(u,m),sl(yr,m,c,i,t,e,this)}}else{const d=Math.max(0,r.start),f=Math.min(u.count,r.start+r.count);for(let _=d,g=f;_<g;_++)yr.fromBufferAttribute(u,_),sl(yr,_,c,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function sl(o,t,e,n,i,s,r){const a=Pa.distanceSqToPoint(o);if(a<e){const c=new L;Pa.closestPointToPoint(o,c),c.applyMatrix4(n);const l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;s.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:r})}}class Gd extends Ae{constructor(t,e,n,i,s,r,a,c,l){super(t,e,n,i,s,r,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class ec extends Ae{constructor(t,e,n=Ci,i,s,r,a=Ye,c=Ye,l,h=zs,u=1){if(h!==zs&&h!==Os)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const d={width:t,height:e,depth:u};super(d,i,s,r,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ka(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Sh extends Ae{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class qs extends Ue{constructor(t=1,e=1,n=1,i=32,s=1,r=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:c};const l=this;i=Math.floor(i),s=Math.floor(s);const h=[],u=[],d=[],f=[];let _=0;const g=[],m=n/2;let p=0;x(),r===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new ye(u,3)),this.setAttribute("normal",new ye(d,3)),this.setAttribute("uv",new ye(f,2));function x(){const y=new L,b=new L;let M=0;const E=(e-t)/n;for(let R=0;R<=s;R++){const S=[],T=R/s,I=T*(e-t)+t;for(let F=0;F<=i;F++){const z=F/i,H=z*c+a,q=Math.sin(H),G=Math.cos(H);b.x=I*q,b.y=-T*n+m,b.z=I*G,u.push(b.x,b.y,b.z),y.set(q,E,G).normalize(),d.push(y.x,y.y,y.z),f.push(z,1-T),S.push(_++)}g.push(S)}for(let R=0;R<i;R++)for(let S=0;S<s;S++){const T=g[S][R],I=g[S+1][R],F=g[S+1][R+1],z=g[S][R+1];(t>0||S!==0)&&(h.push(T,I,z),M+=3),(e>0||S!==s-1)&&(h.push(I,F,z),M+=3)}l.addGroup(p,M,0),p+=M}function v(y){const b=_,M=new Gt,E=new L;let R=0;const S=y===!0?t:e,T=y===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,m*T,0),d.push(0,T,0),f.push(.5,.5),_++;const I=_;for(let F=0;F<=i;F++){const H=F/i*c+a,q=Math.cos(H),G=Math.sin(H);E.x=S*G,E.y=m*T,E.z=S*q,u.push(E.x,E.y,E.z),d.push(0,T,0),M.x=q*.5+.5,M.y=G*.5*T+.5,f.push(M.x,M.y),_++}for(let F=0;F<i;F++){const z=b+F,H=I+F;y===!0?h.push(H,H+1,z):h.push(H+1,H,z),R+=3}l.addGroup(p,R,y===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new qs(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class nc extends qs{constructor(t=1,e=1,n=32,i=1,s=!1,r=0,a=Math.PI*2){super(0,t,e,n,i,s,r,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:s,thetaStart:r,thetaLength:a}}static fromJSON(t){return new nc(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class ic extends Ue{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const s=[],r=[];a(i),l(n),h(),this.setAttribute("position",new ye(s,3)),this.setAttribute("normal",new ye(s.slice(),3)),this.setAttribute("uv",new ye(r,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(x){const v=new L,y=new L,b=new L;for(let M=0;M<e.length;M+=3)f(e[M+0],v),f(e[M+1],y),f(e[M+2],b),c(v,y,b,x)}function c(x,v,y,b){const M=b+1,E=[];for(let R=0;R<=M;R++){E[R]=[];const S=x.clone().lerp(y,R/M),T=v.clone().lerp(y,R/M),I=M-R;for(let F=0;F<=I;F++)F===0&&R===M?E[R][F]=S:E[R][F]=S.clone().lerp(T,F/I)}for(let R=0;R<M;R++)for(let S=0;S<2*(M-R)-1;S++){const T=Math.floor(S/2);S%2===0?(d(E[R][T+1]),d(E[R+1][T]),d(E[R][T])):(d(E[R][T+1]),d(E[R+1][T+1]),d(E[R+1][T]))}}function l(x){const v=new L;for(let y=0;y<s.length;y+=3)v.x=s[y+0],v.y=s[y+1],v.z=s[y+2],v.normalize().multiplyScalar(x),s[y+0]=v.x,s[y+1]=v.y,s[y+2]=v.z}function h(){const x=new L;for(let v=0;v<s.length;v+=3){x.x=s[v+0],x.y=s[v+1],x.z=s[v+2];const y=m(x)/2/Math.PI+.5,b=p(x)/Math.PI+.5;r.push(y,1-b)}_(),u()}function u(){for(let x=0;x<r.length;x+=6){const v=r[x+0],y=r[x+2],b=r[x+4],M=Math.max(v,y,b),E=Math.min(v,y,b);M>.9&&E<.1&&(v<.2&&(r[x+0]+=1),y<.2&&(r[x+2]+=1),b<.2&&(r[x+4]+=1))}}function d(x){s.push(x.x,x.y,x.z)}function f(x,v){const y=x*3;v.x=t[y+0],v.y=t[y+1],v.z=t[y+2]}function _(){const x=new L,v=new L,y=new L,b=new L,M=new Gt,E=new Gt,R=new Gt;for(let S=0,T=0;S<s.length;S+=9,T+=6){x.set(s[S+0],s[S+1],s[S+2]),v.set(s[S+3],s[S+4],s[S+5]),y.set(s[S+6],s[S+7],s[S+8]),M.set(r[T+0],r[T+1]),E.set(r[T+2],r[T+3]),R.set(r[T+4],r[T+5]),b.copy(x).add(v).add(y).divideScalar(3);const I=m(b);g(M,T+0,x,I),g(E,T+2,v,I),g(R,T+4,y,I)}}function g(x,v,y,b){b<0&&x.x===1&&(r[v]=x.x-1),y.x===0&&y.z===0&&(r[v]=b/2/Math.PI+.5)}function m(x){return Math.atan2(x.z,-x.x)}function p(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ic(t.vertices,t.indices,t.radius,t.details)}}class sc extends ic{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new sc(t.radius,t.detail)}}class js extends Ue{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const s=t/2,r=e/2,a=Math.floor(n),c=Math.floor(i),l=a+1,h=c+1,u=t/a,d=e/c,f=[],_=[],g=[],m=[];for(let p=0;p<h;p++){const x=p*d-r;for(let v=0;v<l;v++){const y=v*u-s;_.push(y,-x,0),g.push(0,0,1),m.push(v/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let x=0;x<a;x++){const v=x+l*p,y=x+l*(p+1),b=x+1+l*(p+1),M=x+1+l*p;f.push(v,y,M),f.push(y,b,M)}this.setIndex(f),this.setAttribute("position",new ye(_,3)),this.setAttribute("normal",new ye(g,3)),this.setAttribute("uv",new ye(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new js(t.width,t.height,t.widthSegments,t.heightSegments)}}class rc extends Ue{constructor(t=.5,e=1,n=32,i=1,s=0,r=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:s,thetaLength:r},n=Math.max(3,n),i=Math.max(1,i);const a=[],c=[],l=[],h=[];let u=t;const d=(e-t)/i,f=new L,_=new Gt;for(let g=0;g<=i;g++){for(let m=0;m<=n;m++){const p=s+m/n*r;f.x=u*Math.cos(p),f.y=u*Math.sin(p),c.push(f.x,f.y,f.z),l.push(0,0,1),_.x=(f.x/e+1)/2,_.y=(f.y/e+1)/2,h.push(_.x,_.y)}u+=d}for(let g=0;g<i;g++){const m=g*(n+1);for(let p=0;p<n;p++){const x=p+m,v=x,y=x+n+1,b=x+n+2,M=x+1;a.push(v,y,M),a.push(y,b,M)}}this.setIndex(a),this.setAttribute("position",new ye(c,3)),this.setAttribute("normal",new ye(l,3)),this.setAttribute("uv",new ye(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new rc(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class oc extends Ue{constructor(t=1,e=32,n=16,i=0,s=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:s,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(r+a,Math.PI);let l=0;const h=[],u=new L,d=new L,f=[],_=[],g=[],m=[];for(let p=0;p<=n;p++){const x=[],v=p/n;let y=0;p===0&&r===0?y=.5/e:p===n&&c===Math.PI&&(y=-.5/e);for(let b=0;b<=e;b++){const M=b/e;u.x=-t*Math.cos(i+M*s)*Math.sin(r+v*a),u.y=t*Math.cos(r+v*a),u.z=t*Math.sin(i+M*s)*Math.sin(r+v*a),_.push(u.x,u.y,u.z),d.copy(u).normalize(),g.push(d.x,d.y,d.z),m.push(M+y,1-v),x.push(l++)}h.push(x)}for(let p=0;p<n;p++)for(let x=0;x<e;x++){const v=h[p][x+1],y=h[p][x],b=h[p+1][x],M=h[p+1][x+1];(p!==0||r>0)&&f.push(v,y,M),(p!==n-1||c<Math.PI)&&f.push(y,b,M)}this.setIndex(f),this.setAttribute("position",new ye(_,3)),this.setAttribute("normal",new ye(g,3)),this.setAttribute("uv",new ye(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new oc(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class ac extends Tn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Nt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Nt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ja,this.normalScale=new Gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Fn extends ac{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Gt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Zt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Nt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Nt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Nt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class Vs extends Tn{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Nt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Nt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ja,this.normalScale=new Gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=Oa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Vd extends Tn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Du,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Wd extends Tn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}function vr(o,t){return!o||o.constructor===t?o:typeof t.BYTES_PER_ELEMENT=="number"?new t(o):Array.prototype.slice.call(o)}function Xd(o){return ArrayBuffer.isView(o)&&!(o instanceof DataView)}function qd(o){function t(i,s){return o[i]-o[s]}const e=o.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function rl(o,t,e){const n=o.length,i=new o.constructor(n);for(let s=0,r=0;r!==n;++s){const a=e[s]*t;for(let c=0;c!==t;++c)i[r++]=o[a+c]}return i}function wh(o,t,e,n){let i=1,s=o[0];for(;s!==void 0&&s[n]===void 0;)s=o[i++];if(s===void 0)return;let r=s[n];if(r!==void 0)if(Array.isArray(r))do r=s[n],r!==void 0&&(t.push(s.time),e.push(...r)),s=o[i++];while(s!==void 0);else if(r.toArray!==void 0)do r=s[n],r!==void 0&&(t.push(s.time),r.toArray(e,e.length)),s=o[i++];while(s!==void 0);else do r=s[n],r!==void 0&&(t.push(s.time),e.push(r)),s=o[i++];while(s!==void 0)}class Ys{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){const e=this.parameterPositions;let n=this._cachedIndex,i=e[n],s=e[n-1];t:{e:{let r;n:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=e[++n],t<i)break e}r=e.length;break n}if(!(t>=s)){const a=e[1];t<a&&(n=2,s=a);for(let c=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=s,s=e[--n-1],t>=s)break e}r=n,n=0;break n}break t}for(;n<r;){const a=n+r>>>1;t<e[a]?r=a:n=a+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){const e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let r=0;r!==i;++r)e[r]=n[s+r];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class jd extends Ys{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ji,endingEnd:Ji}}intervalChanged_(t,e,n){const i=this.parameterPositions;let s=t-2,r=t+1,a=i[s],c=i[r];if(a===void 0)switch(this.getSettings_().endingStart){case Qi:s=t,a=2*e-n;break;case zr:s=i.length-2,a=e+i[s]-i[s+1];break;default:s=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Qi:r=t,c=2*n-e;break;case zr:r=1,c=n+i[1]-i[0];break;default:r=t-1,c=e}const l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=s*h,this._offsetNext=r*h}interpolate_(t,e,n,i){const s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,_=(n-e)/(i-e),g=_*_,m=g*_,p=-d*m+2*d*g-d*_,x=(1+d)*m+(-1.5-2*d)*g+(-.5+d)*_+1,v=(-1-f)*m+(1.5+f)*g+.5*_,y=f*m-f*g;for(let b=0;b!==a;++b)s[b]=p*r[h+b]+x*r[l+b]+v*r[c+b]+y*r[u+b];return s}}class Eh extends Ys{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){const s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(i-e),u=1-h;for(let d=0;d!==a;++d)s[d]=r[l+d]*u+r[c+d]*h;return s}}class Yd extends Ys{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}}class En{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=vr(e,this.TimeBufferType),this.values=vr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){const e=t.constructor;let n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:vr(t.times,Array),values:vr(t.values,Array)};const i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Yd(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Eh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new jd(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Bs:e=this.InterpolantFactoryMethodDiscrete;break;case ks:e=this.InterpolantFactoryMethodLinear;break;case no:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Bs;case this.InterpolantFactoryMethodLinear:return ks;case this.InterpolantFactoryMethodSmooth:return no}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){const e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){const e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){const n=this.times,i=n.length;let s=0,r=i-1;for(;s!==i&&n[s]<t;)++s;for(;r!==-1&&n[r]>e;)--r;if(++r,s!==0||r!==i){s>=r&&(r=Math.max(r,1),s=r-1);const a=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*a,r*a)}return this}validate(){let t=!0;const e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);const n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let r=null;for(let a=0;a!==s;a++){const c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(r!==null&&r>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,r),t=!1;break}r=c}if(i!==void 0&&Xd(i))for(let a=0,c=i.length;a!==c;++a){const l=i[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){const t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===no,s=t.length-1;let r=1;for(let a=1;a<s;++a){let c=!1;const l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(i)c=!0;else{const u=a*n,d=u-n,f=u+n;for(let _=0;_!==n;++_){const g=e[u+_];if(g!==e[d+_]||g!==e[f+_]){c=!0;break}}}if(c){if(a!==r){t[r]=t[a];const u=a*n,d=r*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++r}}if(s>0){t[r]=t[s];for(let a=s*n,c=r*n,l=0;l!==n;++l)e[c+l]=e[a+l];++r}return r!==t.length?(this.times=t.slice(0,r),this.values=e.slice(0,r*n)):(this.times=t,this.values=e),this}clone(){const t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}}En.prototype.ValueTypeName="";En.prototype.TimeBufferType=Float32Array;En.prototype.ValueBufferType=Float32Array;En.prototype.DefaultInterpolation=ks;class ps extends En{constructor(t,e,n){super(t,e,n)}}ps.prototype.ValueTypeName="bool";ps.prototype.ValueBufferType=Array;ps.prototype.DefaultInterpolation=Bs;ps.prototype.InterpolantFactoryMethodLinear=void 0;ps.prototype.InterpolantFactoryMethodSmooth=void 0;class bh extends En{constructor(t,e,n,i){super(t,e,n,i)}}bh.prototype.ValueTypeName="color";class us extends En{constructor(t,e,n,i){super(t,e,n,i)}}us.prototype.ValueTypeName="number";class Kd extends Ys{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){const s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=(n-e)/(i-e);let l=t*a;for(let h=l+a;l!==h;l+=4)sn.slerpFlat(s,0,r,l-a,r,l,c);return s}}class ds extends En{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Kd(this.times,this.values,this.getValueSize(),t)}}ds.prototype.ValueTypeName="quaternion";ds.prototype.InterpolantFactoryMethodSmooth=void 0;class ms extends En{constructor(t,e,n){super(t,e,n)}}ms.prototype.ValueTypeName="string";ms.prototype.ValueBufferType=Array;ms.prototype.DefaultInterpolation=Bs;ms.prototype.InterpolantFactoryMethodLinear=void 0;ms.prototype.InterpolantFactoryMethodSmooth=void 0;class fs extends En{constructor(t,e,n,i){super(t,e,n,i)}}fs.prototype.ValueTypeName="vector";class Vr{constructor(t="",e=-1,n=[],i=qa){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=Mn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){const e=[],n=t.tracks,i=1/(t.fps||1);for(let r=0,a=n.length;r!==a;++r)e.push(Zd(n[r]).scale(i));const s=new this(t.name,t.duration,e,t.blendMode);return s.uuid=t.uuid,s.userData=JSON.parse(t.userData||"{}"),s}static toJSON(t){const e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let s=0,r=n.length;s!==r;++s)e.push(En.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(t,e,n,i){const s=e.length,r=[];for(let a=0;a<s;a++){let c=[],l=[];c.push((a+s-1)%s,a,(a+1)%s),l.push(0,1,0);const h=qd(c);c=rl(c,1,h),l=rl(l,1,h),!i&&c[0]===0&&(c.push(s),l.push(l[0])),r.push(new us(".morphTargetInfluences["+e[a].name+"]",c,l).scale(1/n))}return new this(t,-1,r)}static findByName(t,e){let n=t;if(!Array.isArray(t)){const i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){const i={},s=/^([\w-]*?)([\d]+)$/;for(let a=0,c=t.length;a<c;a++){const l=t[a],h=l.name.match(s);if(h&&h.length>1){const u=h[1];let d=i[u];d||(i[u]=d=[]),d.push(l)}}const r=[];for(const a in i)r.push(this.CreateFromMorphTargetSequence(a,i[a],e,n));return r}static parseAnimation(t,e){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!t)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(u,d,f,_,g){if(f.length!==0){const m=[],p=[];wh(f,m,p,_),m.length!==0&&g.push(new u(d,m,p))}},i=[],s=t.name||"default",r=t.fps||30,a=t.blendMode;let c=t.length||-1;const l=t.hierarchy||[];for(let u=0;u<l.length;u++){const d=l[u].keys;if(!(!d||d.length===0))if(d[0].morphTargets){const f={};let _;for(_=0;_<d.length;_++)if(d[_].morphTargets)for(let g=0;g<d[_].morphTargets.length;g++)f[d[_].morphTargets[g]]=-1;for(const g in f){const m=[],p=[];for(let x=0;x!==d[_].morphTargets.length;++x){const v=d[_];m.push(v.time),p.push(v.morphTarget===g?1:0)}i.push(new us(".morphTargetInfluence["+g+"]",m,p))}c=f.length*r}else{const f=".bones["+e[u].name+"]";n(fs,f+".position",d,"pos",i),n(ds,f+".quaternion",d,"rot",i),n(fs,f+".scale",d,"scl",i)}}return i.length===0?null:new this(s,c,i,a)}resetDuration(){const t=this.tracks;let e=0;for(let n=0,i=t.length;n!==i;++n){const s=this.tracks[n];e=Math.max(e,s.times[s.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){const t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());const e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}}function $d(o){switch(o.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return us;case"vector":case"vector2":case"vector3":case"vector4":return fs;case"color":return bh;case"quaternion":return ds;case"bool":case"boolean":return ps;case"string":return ms}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+o)}function Zd(o){if(o.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const t=$d(o.type);if(o.times===void 0){const e=[],n=[];wh(o.keys,e,n,"value"),o.times=e,o.values=n}return t.parse!==void 0?t.parse(o):new t(o.name,o.times,o.values,o.interpolation)}const qn={enabled:!1,files:{},add:function(o,t){this.enabled!==!1&&(this.files[o]=t)},get:function(o){if(this.enabled!==!1)return this.files[o]},remove:function(o){delete this.files[o]},clear:function(){this.files={}}};class Jd{constructor(t,e,n){const i=this;let s=!1,r=0,a=0,c;const l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,s===!1&&i.onStart!==void 0&&i.onStart(h,r,a),s=!0},this.itemEnd=function(h){r++,i.onProgress!==void 0&&i.onProgress(h,r,a),r===a&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){const u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){const f=l[u],_=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}}const Qd=new Jd;class _s{constructor(t){this.manager=t!==void 0?t:Qd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){const n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}}_s.DEFAULT_MATERIAL_NAME="__DEFAULT";const Hn={};class tf extends Error{constructor(t,e){super(t),this.response=e}}class Ah extends _s{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const s=qn.get(`file:${t}`);if(s!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(s),this.manager.itemEnd(t)},0),s;if(Hn[t]!==void 0){Hn[t].push({onLoad:e,onProgress:n,onError:i});return}Hn[t]=[],Hn[t].push({onLoad:e,onProgress:n,onError:i});const r=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,c=this.responseType;fetch(r).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;const h=Hn[t],u=l.body.getReader(),d=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),f=d?parseInt(d):0,_=f!==0;let g=0;const m=new ReadableStream({start(p){x();function x(){u.read().then(({done:v,value:y})=>{if(v)p.close();else{g+=y.byteLength;const b=new ProgressEvent("progress",{lengthComputable:_,loaded:g,total:f});for(let M=0,E=h.length;M<E;M++){const R=h[M];R.onProgress&&R.onProgress(b)}p.enqueue(y),x()}},v=>{p.error(v)})}}});return new Response(m)}else throw new tf(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return l.json();default:if(a==="")return l.text();{const u=/charset="?([^;"\s]*)"?/i.exec(a),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return l.arrayBuffer().then(_=>f.decode(_))}}}).then(l=>{qn.add(`file:${t}`,l);const h=Hn[t];delete Hn[t];for(let u=0,d=h.length;u<d;u++){const f=h[u];f.onLoad&&f.onLoad(l)}}).catch(l=>{const h=Hn[t];if(h===void 0)throw this.manager.itemError(t),l;delete Hn[t];for(let u=0,d=h.length;u<d;u++){const f=h[u];f.onError&&f.onError(l)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}const Ki=new WeakMap;class ef extends _s{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const s=this,r=qn.get(`image:${t}`);if(r!==void 0){if(r.complete===!0)s.manager.itemStart(t),setTimeout(function(){e&&e(r),s.manager.itemEnd(t)},0);else{let u=Ki.get(r);u===void 0&&(u=[],Ki.set(r,u)),u.push({onLoad:e,onError:i})}return r}const a=Hs("img");function c(){h(),e&&e(this);const u=Ki.get(this)||[];for(let d=0;d<u.length;d++){const f=u[d];f.onLoad&&f.onLoad(this)}Ki.delete(this),s.manager.itemEnd(t)}function l(u){h(),i&&i(u),qn.remove(`image:${t}`);const d=Ki.get(this)||[];for(let f=0;f<d.length;f++){const _=d[f];_.onError&&_.onError(u)}Ki.delete(this),s.manager.itemError(t),s.manager.itemEnd(t)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),qn.add(`image:${t}`,a),s.manager.itemStart(t),a.src=t,a}}class nf extends _s{constructor(t){super(t)}load(t,e,n,i){const s=new Ae,r=new ef(this.manager);return r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(t,function(a){s.image=a,s.needsUpdate=!0,e!==void 0&&e(s)},n,i),s}}class $r extends pe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Nt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class sf extends $r{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(pe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Nt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Co=new Xt,ol=new L,al=new L;class cc{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Gt(512,512),this.mapType=Sn,this.map=null,this.mapPass=null,this.matrix=new Xt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Qa,this._frameExtents=new Gt(1,1),this._viewportCount=1,this._viewports=[new se(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;ol.setFromMatrixPosition(t.matrixWorld),e.position.copy(ol),al.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(al),e.updateMatrixWorld(),Co.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Co,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Co)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class rf extends cc{constructor(){super(new Oe(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){const e=this.camera,n=ls*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,s=t.distance||e.far;(n!==e.fov||i!==e.aspect||s!==e.far)&&(e.fov=n,e.aspect=i,e.far=s,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}}class of extends $r{constructor(t,e,n=0,i=Math.PI/3,s=0,r=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(pe.DEFAULT_UP),this.updateMatrix(),this.target=new pe,this.distance=n,this.angle=i,this.penumbra=s,this.decay=r,this.map=null,this.shadow=new rf}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const cl=new Xt,bs=new L,Io=new L;class af extends cc{constructor(){super(new Oe(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Gt(4,2),this._viewportCount=6,this._viewports=[new se(2,1,1,1),new se(0,1,1,1),new se(3,1,1,1),new se(1,1,1,1),new se(3,0,1,1),new se(1,0,1,1)],this._cubeDirections=[new L(1,0,0),new L(-1,0,0),new L(0,0,1),new L(0,0,-1),new L(0,1,0),new L(0,-1,0)],this._cubeUps=[new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,1,0),new L(0,0,1),new L(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,i=this.matrix,s=t.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),bs.setFromMatrixPosition(t.matrixWorld),n.position.copy(bs),Io.copy(n.position),Io.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Io),n.updateMatrixWorld(),i.makeTranslation(-bs.x,-bs.y,-bs.z),cl.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(cl,n.coordinateSystem,n.reversedDepth)}}class Rh extends $r{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new af}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Zr extends gh{constructor(t=-1,e=1,n=1,i=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let s=n-t,r=n+t,a=i+e,c=i-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class cf extends cc{constructor(){super(new Zr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ch extends $r{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(pe.DEFAULT_UP),this.updateMatrix(),this.target=new pe,this.shadow=new cf}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Fs{static extractUrlBase(t){const e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}}const Po=new WeakMap;class lf extends _s{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const s=this,r=qn.get(`image-bitmap:${t}`);if(r!==void 0){if(s.manager.itemStart(t),r.then){r.then(l=>{if(Po.has(r)===!0)i&&i(Po.get(r)),s.manager.itemError(t),s.manager.itemEnd(t);else return e&&e(l),s.manager.itemEnd(t),l});return}return setTimeout(function(){e&&e(r),s.manager.itemEnd(t)},0),r}const a={};a.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",a.headers=this.requestHeader,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;const c=fetch(t,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(l){return qn.add(`image-bitmap:${t}`,l),e&&e(l),s.manager.itemEnd(t),l}).catch(function(l){i&&i(l),Po.set(c,l),qn.remove(`image-bitmap:${t}`),s.manager.itemError(t),s.manager.itemEnd(t)});qn.add(`image-bitmap:${t}`,c),s.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}class hf extends Oe{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}class uf{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,s,r;switch(e){case"quaternion":i=this._slerp,s=this._slerpAdditive,r=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,s=this._select,r=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,s=this._lerpAdditive,r=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=s,this._setIdentity=r,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){const n=this.buffer,i=this.valueSize,s=t*i+i;let r=this.cumulativeWeight;if(r===0){for(let a=0;a!==i;++a)n[s+a]=n[a];r=e}else{r+=e;const a=e/r;this._mixBufferRegion(n,s,0,a,i)}this.cumulativeWeight=r}accumulateAdditive(t){const e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){const e=this.valueSize,n=this.buffer,i=t*e+e,s=this.cumulativeWeight,r=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){const c=e*this._origIndex;this._mixBufferRegion(n,i,c,1-s,e)}r>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let c=e,l=e+e;c!==l;++c)if(n[c]!==n[c+e]){a.setValue(n,i);break}}saveOriginalState(){const t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let s=n,r=i;s!==r;++s)e[s]=e[i+s%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){const t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){const t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){const t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,s){if(i>=.5)for(let r=0;r!==s;++r)t[e+r]=t[n+r]}_slerp(t,e,n,i){sn.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,s){const r=this._workIndex*s;sn.multiplyQuaternionsFlat(t,r,t,e,t,n),sn.slerpFlat(t,e,t,e,t,r,i)}_lerp(t,e,n,i,s){const r=1-i;for(let a=0;a!==s;++a){const c=e+a;t[c]=t[c]*r+t[n+a]*i}}_lerpAdditive(t,e,n,i,s){for(let r=0;r!==s;++r){const a=e+r;t[a]=t[a]+t[n+r]*i}}}const lc="\\[\\]\\.:\\/",df=new RegExp("["+lc+"]","g"),hc="[^"+lc+"]",ff="[^"+lc.replace("\\.","")+"]",pf=/((?:WC+[\/:])*)/.source.replace("WC",hc),mf=/(WCOD+)?/.source.replace("WCOD",ff),_f=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",hc),gf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",hc),xf=new RegExp("^"+pf+mf+_f+gf+"$"),yf=["material","materials","bones","map"];class vf{constructor(t,e,n){const i=n||ae.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();const n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){const n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}}class ae{constructor(t,e,n){this.path=e,this.parsedPath=n||ae.parseTrackName(e),this.node=ae.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new ae.Composite(t,e,n):new ae(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(df,"")}static parseTrackName(t){const e=xf.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);const n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){const s=n.nodeName.substring(i+1);yf.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){const n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){const n=function(s){for(let r=0;r<s.length;r++){const a=s[r];if(a.name===e||a.uuid===e)return a;const c=n(a.children);if(c)return c}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node;const e=this.parsedPath,n=e.objectName,i=e.propertyName;let s=e.propertyIndex;if(t||(t=ae.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}const r=t[i];if(r===void 0){const l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}c=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else r.fromArray!==void 0&&r.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(c=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}ae.Composite=vf;ae.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ae.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ae.prototype.GetterByBindingType=[ae.prototype._getValue_direct,ae.prototype._getValue_array,ae.prototype._getValue_arrayElement,ae.prototype._getValue_toArray];ae.prototype.SetterByBindingTypeAndVersioning=[[ae.prototype._setValue_direct,ae.prototype._setValue_direct_setNeedsUpdate,ae.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ae.prototype._setValue_array,ae.prototype._setValue_array_setNeedsUpdate,ae.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ae.prototype._setValue_arrayElement,ae.prototype._setValue_arrayElement_setNeedsUpdate,ae.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ae.prototype._setValue_fromArray,ae.prototype._setValue_fromArray_setNeedsUpdate,ae.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class Mf{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;const s=e.tracks,r=s.length,a=new Array(r),c={endingStart:Ji,endingEnd:Ji};for(let l=0;l!==r;++l){const h=s[l].createInterpolant(null);a[l]=h,h.settings=c}this._interpolantSettings=c,this._interpolants=a,this._propertyBindings=new Array(r),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=Ru,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){const i=this._clip.duration,s=t._clip.duration,r=s/i,a=i/s;t.warp(1,r,e),this.warp(a,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){const t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){const i=this._mixer,s=i.time,r=this.timeScale;let a=this._timeScaleInterpolant;a===null&&(a=i._lendControlInterpolant(),this._timeScaleInterpolant=a);const c=a.parameterPositions,l=a.sampleValues;return c[0]=s,c[1]=s+n,l[0]=t/r,l[1]=e/r,this}stopWarping(){const t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}const s=this._startTime;if(s!==null){const c=(t-s)*n;c<0||n===0?e=0:(this._startTime=null,e=n*c)}e*=this._updateTimeScale(t);const r=this._updateTime(e),a=this._updateWeight(t);if(a>0){const c=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case Iu:for(let h=0,u=c.length;h!==u;++h)c[h].evaluate(r),l[h].accumulateAdditive(a);break;case qa:default:for(let h=0,u=c.length;h!==u;++h)c[h].evaluate(r),l[h].accumulate(i,a)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;const n=this._weightInterpolant;if(n!==null){const i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;const n=this._timeScaleInterpolant;if(n!==null){const i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopWarping(),e===0?this.paused=!0:this.timeScale=e)}}return this._effectiveTimeScale=e,e}_updateTime(t){const e=this._clip.duration,n=this.loop;let i=this.time+t,s=this._loopCount;const r=n===Cu;if(t===0)return s===-1?i:r&&(s&1)===1?e-i:i;if(n===Au){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(s===-1&&(t>=0?(s=0,this._setEndings(!0,this.repetitions===0,r)):this._setEndings(this.repetitions===0,!0,r)),i>=e||i<0){const a=Math.floor(i/e);i-=e*a,s+=Math.abs(a);const c=this.repetitions-s;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(c===1){const l=t<0;this._setEndings(l,!l,r)}else this._setEndings(!1,!1,r);this._loopCount=s,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this.time=i;if(r&&(s&1)===1)return e-i}return i}_setEndings(t,e,n){const i=this._interpolantSettings;n?(i.endingStart=Qi,i.endingEnd=Qi):(t?i.endingStart=this.zeroSlopeAtStart?Qi:Ji:i.endingStart=zr,e?i.endingEnd=this.zeroSlopeAtEnd?Qi:Ji:i.endingEnd=zr)}_scheduleFading(t,e,n){const i=this._mixer,s=i.time;let r=this._weightInterpolant;r===null&&(r=i._lendControlInterpolant(),this._weightInterpolant=r);const a=r.parameterPositions,c=r.sampleValues;return a[0]=s,c[0]=e,a[1]=s+t,c[1]=n,this}}const Tf=new Float32Array(1);class Sf extends Pi{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(t,e){const n=t._localRoot||this._root,i=t._clip.tracks,s=i.length,r=t._propertyBindings,a=t._interpolants,c=n.uuid,l=this._bindingsByRootAndName;let h=l[c];h===void 0&&(h={},l[c]=h);for(let u=0;u!==s;++u){const d=i[u],f=d.name;let _=h[f];if(_!==void 0)++_.referenceCount,r[u]=_;else{if(_=r[u],_!==void 0){_._cacheIndex===null&&(++_.referenceCount,this._addInactiveBinding(_,c,f));continue}const g=e&&e._propertyBindings[u].binding.parsedPath;_=new uf(ae.create(n,f,g),d.ValueTypeName,d.getValueSize()),++_.referenceCount,this._addInactiveBinding(_,c,f),r[u]=_}a[u].resultBuffer=_.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){const n=(t._localRoot||this._root).uuid,i=t._clip.uuid,s=this._actionsByClip[i];this._bindAction(t,s&&s.knownActions[0]),this._addInactiveAction(t,i,n)}const e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){const s=e[n];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){const e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){const s=e[n];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;const t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){const e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){const i=this._actions,s=this._actionsByClip;let r=s[e];if(r===void 0)r={knownActions:[t],actionByRoot:{}},t._byClipCacheIndex=0,s[e]=r;else{const a=r.knownActions;t._byClipCacheIndex=a.length,a.push(t)}t._cacheIndex=i.length,i.push(t),r.actionByRoot[n]=t}_removeInactiveAction(t){const e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;const s=t._clip.uuid,r=this._actionsByClip,a=r[s],c=a.knownActions,l=c[c.length-1],h=t._byClipCacheIndex;l._byClipCacheIndex=h,c[h]=l,c.pop(),t._byClipCacheIndex=null;const u=a.actionByRoot,d=(t._localRoot||this._root).uuid;delete u[d],c.length===0&&delete r[s],this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){const e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){const s=e[n];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(t){const e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackAction(t){const e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_addInactiveBinding(t,e,n){const i=this._bindingsByRootAndName,s=this._bindings;let r=i[e];r===void 0&&(r={},i[e]=r),r[n]=t,t._cacheIndex=s.length,s.push(t)}_removeInactiveBinding(t){const e=this._bindings,n=t.binding,i=n.rootNode.uuid,s=n.path,r=this._bindingsByRootAndName,a=r[i],c=e[e.length-1],l=t._cacheIndex;c._cacheIndex=l,e[l]=c,e.pop(),delete a[s],Object.keys(a).length===0&&delete r[i]}_lendBinding(t){const e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_takeBackBinding(t){const e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,s=e[i];t._cacheIndex=i,e[i]=t,s._cacheIndex=n,e[n]=s}_lendControlInterpolant(){const t=this._controlInterpolants,e=this._nActiveControlInterpolants++;let n=t[e];return n===void 0&&(n=new Eh(new Float32Array(2),new Float32Array(2),1,Tf),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){const e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,s=e[i];t.__cacheIndex=i,e[i]=t,s.__cacheIndex=n,e[n]=s}clipAction(t,e,n){const i=e||this._root,s=i.uuid;let r=typeof t=="string"?Vr.findByName(i,t):t;const a=r!==null?r.uuid:t,c=this._actionsByClip[a];let l=null;if(n===void 0&&(r!==null?n=r.blendMode:n=qa),c!==void 0){const u=c.actionByRoot[s];if(u!==void 0&&u.blendMode===n)return u;l=c.knownActions[0],r===null&&(r=l._clip)}if(r===null)return null;const h=new Mf(this,r,e,n);return this._bindAction(h,l),this._addInactiveAction(h,a,s),h}existingAction(t,e){const n=e||this._root,i=n.uuid,s=typeof t=="string"?Vr.findByName(n,t):t,r=s?s.uuid:t,a=this._actionsByClip[r];return a!==void 0&&a.actionByRoot[i]||null}stopAllAction(){const t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;const e=this._actions,n=this._nActiveActions,i=this.time+=t,s=Math.sign(t),r=this._accuIndex^=1;for(let l=0;l!==n;++l)e[l]._update(i,t,s,r);const a=this._bindings,c=this._nActiveBindings;for(let l=0;l!==c;++l)a[l].apply(r);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0;return this.update(t)}getRoot(){return this._root}uncacheClip(t){const e=this._actions,n=t.uuid,i=this._actionsByClip,s=i[n];if(s!==void 0){const r=s.knownActions;for(let a=0,c=r.length;a!==c;++a){const l=r[a];this._deactivateAction(l);const h=l._cacheIndex,u=e[e.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,u._cacheIndex=h,e[h]=u,e.pop(),this._removeInactiveBindingsForAction(l)}delete i[n]}}uncacheRoot(t){const e=t.uuid,n=this._actionsByClip;for(const r in n){const a=n[r].actionByRoot,c=a[e];c!==void 0&&(this._deactivateAction(c),this._removeInactiveAction(c))}const i=this._bindingsByRootAndName,s=i[e];if(s!==void 0)for(const r in s){const a=s[r];a.restoreOriginalState(),this._removeInactiveBinding(a)}}uncacheAction(t,e){const n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}}const ll=new Xt;class wf{constructor(t,e,n=0,i=1/0){this.ray=new Xs(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new $a,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return ll.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ll),this}intersectObject(t,e=!0,n=[]){return Da(t,this,n,e),n.sort(hl),n}intersectObjects(t,e=!0,n=[]){for(let i=0,s=t.length;i<s;i++)Da(t[i],this,n,e);return n.sort(hl),n}}function hl(o,t){return o.distance-t.distance}function Da(o,t,e,n){let i=!0;if(o.layers.test(t.layers)&&o.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){const s=o.children;for(let r=0,a=s.length;r<a;r++)Da(s[r],t,e,!0)}}function ul(o,t,e,n){const i=Ef(n);switch(e){case ih:return o*t;case Ga:return o*t/i.components*i.byteLength;case Va:return o*t/i.components*i.byteLength;case rh:return o*t*2/i.components*i.byteLength;case Wa:return o*t*2/i.components*i.byteLength;case sh:return o*t*3/i.components*i.byteLength;case nn:return o*t*4/i.components*i.byteLength;case Xa:return o*t*4/i.components*i.byteLength;case Ir:case Pr:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*8;case Dr:case Lr:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case ea:case ia:return Math.max(o,16)*Math.max(t,8)/4;case ta:case na:return Math.max(o,8)*Math.max(t,8)/2;case sa:case ra:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*8;case oa:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case aa:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case ca:return Math.floor((o+4)/5)*Math.floor((t+3)/4)*16;case la:return Math.floor((o+4)/5)*Math.floor((t+4)/5)*16;case ha:return Math.floor((o+5)/6)*Math.floor((t+4)/5)*16;case ua:return Math.floor((o+5)/6)*Math.floor((t+5)/6)*16;case da:return Math.floor((o+7)/8)*Math.floor((t+4)/5)*16;case fa:return Math.floor((o+7)/8)*Math.floor((t+5)/6)*16;case pa:return Math.floor((o+7)/8)*Math.floor((t+7)/8)*16;case ma:return Math.floor((o+9)/10)*Math.floor((t+4)/5)*16;case _a:return Math.floor((o+9)/10)*Math.floor((t+5)/6)*16;case ga:return Math.floor((o+9)/10)*Math.floor((t+7)/8)*16;case xa:return Math.floor((o+9)/10)*Math.floor((t+9)/10)*16;case ya:return Math.floor((o+11)/12)*Math.floor((t+9)/10)*16;case va:return Math.floor((o+11)/12)*Math.floor((t+11)/12)*16;case Ma:case Ta:case Sa:return Math.ceil(o/4)*Math.ceil(t/4)*16;case wa:case Ea:return Math.ceil(o/4)*Math.ceil(t/4)*8;case ba:case Aa:return Math.ceil(o/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Ef(o){switch(o){case Sn:case Ql:return{byteLength:1,components:1};case Us:case th:case ui:return{byteLength:2,components:1};case ka:case Ha:return{byteLength:2,components:4};case Ci:case Ba:case pn:return{byteLength:4,components:1};case eh:case nh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${o}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:za}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=za);function Ih(){let o=null,t=!1,e=null,n=null;function i(s,r){e(s,r),n=o.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=o.requestAnimationFrame(i),t=!0)},stop:function(){o.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){o=s}}}function bf(o){const t=new WeakMap;function e(a,c){const l=a.array,h=a.usage,u=l.byteLength,d=o.createBuffer();o.bindBuffer(c,d),o.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=o.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=o.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=o.HALF_FLOAT:f=o.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=o.SHORT;else if(l instanceof Uint32Array)f=o.UNSIGNED_INT;else if(l instanceof Int32Array)f=o.INT;else if(l instanceof Int8Array)f=o.BYTE;else if(l instanceof Uint8Array)f=o.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){const h=c.array,u=c.updateRanges;if(o.bindBuffer(l,a),u.length===0)o.bufferSubData(l,0,h);else{u.sort((f,_)=>f.start-_.start);let d=0;for(let f=1;f<u.length;f++){const _=u[d],g=u[f];g.start<=_.start+_.count+1?_.count=Math.max(_.count,g.start+g.count-_.start):(++d,u[d]=g)}u.length=d+1;for(let f=0,_=u.length;f<_;f++){const g=u[f];o.bufferSubData(l,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(o.deleteBuffer(c.buffer),t.delete(a))}function r(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:i,remove:s,update:r}}var Af=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Rf=`#ifdef USE_ALPHAHASH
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
#endif`,Cf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,If=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Pf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Df=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Lf=`#ifdef USE_AOMAP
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
#endif`,Ff=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Uf=`#ifdef USE_BATCHING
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
#endif`,Nf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,zf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Of=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Bf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,kf=`#ifdef USE_IRIDESCENCE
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
#endif`,Hf=`#ifdef USE_BUMPMAP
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
#endif`,Gf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Vf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Xf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,qf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,jf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Yf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Kf=`#if defined( USE_COLOR_ALPHA )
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
#endif`,$f=`#define PI 3.141592653589793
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
} // validated`,Zf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Jf=`vec3 transformedNormal = objectNormal;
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
#endif`,Qf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,tp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ep=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,np=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ip="gl_FragColor = linearToOutputTexel( gl_FragColor );",sp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,rp=`#ifdef USE_ENVMAP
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
#endif`,op=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ap=`#ifdef USE_ENVMAP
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
#endif`,cp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,lp=`#ifdef USE_ENVMAP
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
#endif`,hp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,up=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,dp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,pp=`#ifdef USE_GRADIENTMAP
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
}`,mp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_p=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,gp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,xp=`uniform bool receiveShadow;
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
#endif`,yp=`#ifdef USE_ENVMAP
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
#endif`,vp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Mp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Tp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Sp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,wp=`PhysicalMaterial material;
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
#endif`,Ep=`struct PhysicalMaterial {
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
}`,bp=`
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
#endif`,Ap=`#if defined( RE_IndirectDiffuse )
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
#endif`,Rp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Cp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ip=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Lp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Fp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Up=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Np=`#if defined( USE_POINTS_UV )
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
#endif`,zp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Op=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Bp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,kp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Hp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gp=`#ifdef USE_MORPHTARGETS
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
#endif`,Vp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Xp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,qp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Kp=`#ifdef USE_NORMALMAP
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
#endif`,$p=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Zp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Jp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Qp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,em=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,nm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,im=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,sm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,rm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,om=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,am=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,cm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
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
#endif`,lm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,um=`float getShadowMask() {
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
}`,dm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,fm=`#ifdef USE_SKINNING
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
#endif`,pm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,mm=`#ifdef USE_SKINNING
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
#endif`,_m=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,gm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ym=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,vm=`#ifdef USE_TRANSMISSION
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
#endif`,Mm=`#ifdef USE_TRANSMISSION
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
#endif`,Tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Em=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const bm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Am=`uniform sampler2D t2D;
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
}`,Rm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cm=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dm=`#include <common>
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
}`,Lm=`#if DEPTH_PACKING == 3200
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Fm=`#define DISTANCE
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
}`,Um=`#define DISTANCE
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
}`,Nm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,zm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Om=`uniform float scale;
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
}`,Bm=`uniform vec3 diffuse;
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
}`,km=`#include <common>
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
}`,Hm=`uniform vec3 diffuse;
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
}`,Gm=`#define LAMBERT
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
}`,Vm=`#define LAMBERT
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
}`,Wm=`#define MATCAP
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
}`,Xm=`#define MATCAP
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
}`,qm=`#define NORMAL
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
}`,jm=`#define NORMAL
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
}`,Ym=`#define PHONG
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
}`,Km=`#define PHONG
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
}`,$m=`#define STANDARD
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
}`,Zm=`#define STANDARD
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
}`,Jm=`#define TOON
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
}`,Qm=`#define TOON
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
}`,t_=`uniform float size;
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
}`,e_=`uniform vec3 diffuse;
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
}`,n_=`#include <common>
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
}`,i_=`uniform vec3 color;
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
}`,s_=`uniform float rotation;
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
}`,r_=`uniform vec3 diffuse;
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
}`,$t={alphahash_fragment:Af,alphahash_pars_fragment:Rf,alphamap_fragment:Cf,alphamap_pars_fragment:If,alphatest_fragment:Pf,alphatest_pars_fragment:Df,aomap_fragment:Lf,aomap_pars_fragment:Ff,batching_pars_vertex:Uf,batching_vertex:Nf,begin_vertex:zf,beginnormal_vertex:Of,bsdfs:Bf,iridescence_fragment:kf,bumpmap_pars_fragment:Hf,clipping_planes_fragment:Gf,clipping_planes_pars_fragment:Vf,clipping_planes_pars_vertex:Wf,clipping_planes_vertex:Xf,color_fragment:qf,color_pars_fragment:jf,color_pars_vertex:Yf,color_vertex:Kf,common:$f,cube_uv_reflection_fragment:Zf,defaultnormal_vertex:Jf,displacementmap_pars_vertex:Qf,displacementmap_vertex:tp,emissivemap_fragment:ep,emissivemap_pars_fragment:np,colorspace_fragment:ip,colorspace_pars_fragment:sp,envmap_fragment:rp,envmap_common_pars_fragment:op,envmap_pars_fragment:ap,envmap_pars_vertex:cp,envmap_physical_pars_fragment:yp,envmap_vertex:lp,fog_vertex:hp,fog_pars_vertex:up,fog_fragment:dp,fog_pars_fragment:fp,gradientmap_pars_fragment:pp,lightmap_pars_fragment:mp,lights_lambert_fragment:_p,lights_lambert_pars_fragment:gp,lights_pars_begin:xp,lights_toon_fragment:vp,lights_toon_pars_fragment:Mp,lights_phong_fragment:Tp,lights_phong_pars_fragment:Sp,lights_physical_fragment:wp,lights_physical_pars_fragment:Ep,lights_fragment_begin:bp,lights_fragment_maps:Ap,lights_fragment_end:Rp,logdepthbuf_fragment:Cp,logdepthbuf_pars_fragment:Ip,logdepthbuf_pars_vertex:Pp,logdepthbuf_vertex:Dp,map_fragment:Lp,map_pars_fragment:Fp,map_particle_fragment:Up,map_particle_pars_fragment:Np,metalnessmap_fragment:zp,metalnessmap_pars_fragment:Op,morphinstance_vertex:Bp,morphcolor_vertex:kp,morphnormal_vertex:Hp,morphtarget_pars_vertex:Gp,morphtarget_vertex:Vp,normal_fragment_begin:Wp,normal_fragment_maps:Xp,normal_pars_fragment:qp,normal_pars_vertex:jp,normal_vertex:Yp,normalmap_pars_fragment:Kp,clearcoat_normal_fragment_begin:$p,clearcoat_normal_fragment_maps:Zp,clearcoat_pars_fragment:Jp,iridescence_pars_fragment:Qp,opaque_fragment:tm,packing:em,premultiplied_alpha_fragment:nm,project_vertex:im,dithering_fragment:sm,dithering_pars_fragment:rm,roughnessmap_fragment:om,roughnessmap_pars_fragment:am,shadowmap_pars_fragment:cm,shadowmap_pars_vertex:lm,shadowmap_vertex:hm,shadowmask_pars_fragment:um,skinbase_vertex:dm,skinning_pars_vertex:fm,skinning_vertex:pm,skinnormal_vertex:mm,specularmap_fragment:_m,specularmap_pars_fragment:gm,tonemapping_fragment:xm,tonemapping_pars_fragment:ym,transmission_fragment:vm,transmission_pars_fragment:Mm,uv_pars_fragment:Tm,uv_pars_vertex:Sm,uv_vertex:wm,worldpos_vertex:Em,background_vert:bm,background_frag:Am,backgroundCube_vert:Rm,backgroundCube_frag:Cm,cube_vert:Im,cube_frag:Pm,depth_vert:Dm,depth_frag:Lm,distanceRGBA_vert:Fm,distanceRGBA_frag:Um,equirect_vert:Nm,equirect_frag:zm,linedashed_vert:Om,linedashed_frag:Bm,meshbasic_vert:km,meshbasic_frag:Hm,meshlambert_vert:Gm,meshlambert_frag:Vm,meshmatcap_vert:Wm,meshmatcap_frag:Xm,meshnormal_vert:qm,meshnormal_frag:jm,meshphong_vert:Ym,meshphong_frag:Km,meshphysical_vert:$m,meshphysical_frag:Zm,meshtoon_vert:Jm,meshtoon_frag:Qm,points_vert:t_,points_frag:e_,shadow_vert:n_,shadow_frag:i_,sprite_vert:s_,sprite_frag:r_},gt={common:{diffuse:{value:new Nt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new jt}},envmap:{envMap:{value:null},envMapRotation:{value:new jt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new jt},normalScale:{value:new Gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Nt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Nt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0},uvTransform:{value:new jt}},sprite:{diffuse:{value:new Nt(16777215)},opacity:{value:1},center:{value:new Gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new jt},alphaMap:{value:null},alphaMapTransform:{value:new jt},alphaTest:{value:0}}},Rn={basic:{uniforms:We([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:We([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Nt(0)}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:We([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Nt(0)},specular:{value:new Nt(1118481)},shininess:{value:30}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:We([gt.common,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.roughnessmap,gt.metalnessmap,gt.fog,gt.lights,{emissive:{value:new Nt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:We([gt.common,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.gradientmap,gt.fog,gt.lights,{emissive:{value:new Nt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:We([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:We([gt.points,gt.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:We([gt.common,gt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:We([gt.common,gt.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:We([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:We([gt.sprite,gt.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new jt}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distanceRGBA:{uniforms:We([gt.common,gt.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distanceRGBA_vert,fragmentShader:$t.distanceRGBA_frag},shadow:{uniforms:We([gt.lights,gt.fog,{color:{value:new Nt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};Rn.physical={uniforms:We([Rn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new jt},clearcoatNormalScale:{value:new Gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new jt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new jt},sheen:{value:0},sheenColor:{value:new Nt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new jt},transmissionSamplerSize:{value:new Gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new jt},attenuationDistance:{value:0},attenuationColor:{value:new Nt(0)},specularColor:{value:new Nt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new jt},anisotropyVector:{value:new Gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new jt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};const Mr={r:0,b:0,g:0},yi=new wn,o_=new Xt;function a_(o,t,e,n,i,s,r){const a=new Nt(0);let c=s===!0?0:1,l,h,u=null,d=0,f=null;function _(v){let y=v.isScene===!0?v.background:null;return y&&y.isTexture&&(y=(v.backgroundBlurriness>0?e:t).get(y)),y}function g(v){let y=!1;const b=_(v);b===null?p(a,c):b&&b.isColor&&(p(b,1),y=!0);const M=o.xr.getEnvironmentBlendMode();M==="additive"?n.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(o.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil))}function m(v,y){const b=_(y);b&&(b.isCubeTexture||b.mapping===Yr)?(h===void 0&&(h=new Le(new Di(1,1,1),new rn({name:"BackgroundCubeMaterial",uniforms:hs(Rn.backgroundCube.uniforms),vertexShader:Rn.backgroundCube.vertexShader,fragmentShader:Rn.backgroundCube.fragmentShader,side:je,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(M,E,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),yi.copy(y.backgroundRotation),yi.x*=-1,yi.y*=-1,yi.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(yi.y*=-1,yi.z*=-1),h.material.uniforms.envMap.value=b,h.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(o_.makeRotationFromEuler(yi)),h.material.toneMapped=te.getTransfer(b.colorSpace)!==ue,(u!==b||d!==b.version||f!==o.toneMapping)&&(h.material.needsUpdate=!0,u=b,d=b.version,f=o.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new Le(new js(2,2),new rn({name:"BackgroundMaterial",uniforms:hs(Rn.background.uniforms),vertexShader:Rn.background.vertexShader,fragmentShader:Rn.background.fragmentShader,side:Kn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=te.getTransfer(b.colorSpace)!==ue,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||d!==b.version||f!==o.toneMapping)&&(l.material.needsUpdate=!0,u=b,d=b.version,f=o.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function p(v,y){v.getRGB(Mr,_h(o)),n.buffers.color.setClear(Mr.r,Mr.g,Mr.b,y,r)}function x(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(v,y=1){a.set(v),c=y,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(v){c=v,p(a,c)},render:g,addToRenderList:m,dispose:x}}function c_(o,t){const e=o.getParameter(o.MAX_VERTEX_ATTRIBS),n={},i=d(null);let s=i,r=!1;function a(T,I,F,z,H){let q=!1;const G=u(z,F,I);s!==G&&(s=G,l(s.object)),q=f(T,z,F,H),q&&_(T,z,F,H),H!==null&&t.update(H,o.ELEMENT_ARRAY_BUFFER),(q||r)&&(r=!1,y(T,I,F,z),H!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function c(){return o.createVertexArray()}function l(T){return o.bindVertexArray(T)}function h(T){return o.deleteVertexArray(T)}function u(T,I,F){const z=F.wireframe===!0;let H=n[T.id];H===void 0&&(H={},n[T.id]=H);let q=H[I.id];q===void 0&&(q={},H[I.id]=q);let G=q[z];return G===void 0&&(G=d(c()),q[z]=G),G}function d(T){const I=[],F=[],z=[];for(let H=0;H<e;H++)I[H]=0,F[H]=0,z[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:F,attributeDivisors:z,object:T,attributes:{},index:null}}function f(T,I,F,z){const H=s.attributes,q=I.attributes;let G=0;const O=F.getAttributes();for(const D in O)if(O[D].location>=0){const Z=H[D];let nt=q[D];if(nt===void 0&&(D==="instanceMatrix"&&T.instanceMatrix&&(nt=T.instanceMatrix),D==="instanceColor"&&T.instanceColor&&(nt=T.instanceColor)),Z===void 0||Z.attribute!==nt||nt&&Z.data!==nt.data)return!0;G++}return s.attributesNum!==G||s.index!==z}function _(T,I,F,z){const H={},q=I.attributes;let G=0;const O=F.getAttributes();for(const D in O)if(O[D].location>=0){let Z=q[D];Z===void 0&&(D==="instanceMatrix"&&T.instanceMatrix&&(Z=T.instanceMatrix),D==="instanceColor"&&T.instanceColor&&(Z=T.instanceColor));const nt={};nt.attribute=Z,Z&&Z.data&&(nt.data=Z.data),H[D]=nt,G++}s.attributes=H,s.attributesNum=G,s.index=z}function g(){const T=s.newAttributes;for(let I=0,F=T.length;I<F;I++)T[I]=0}function m(T){p(T,0)}function p(T,I){const F=s.newAttributes,z=s.enabledAttributes,H=s.attributeDivisors;F[T]=1,z[T]===0&&(o.enableVertexAttribArray(T),z[T]=1),H[T]!==I&&(o.vertexAttribDivisor(T,I),H[T]=I)}function x(){const T=s.newAttributes,I=s.enabledAttributes;for(let F=0,z=I.length;F<z;F++)I[F]!==T[F]&&(o.disableVertexAttribArray(F),I[F]=0)}function v(T,I,F,z,H,q,G){G===!0?o.vertexAttribIPointer(T,I,F,H,q):o.vertexAttribPointer(T,I,F,z,H,q)}function y(T,I,F,z){g();const H=z.attributes,q=F.getAttributes(),G=I.defaultAttributeValues;for(const O in q){const D=q[O];if(D.location>=0){let W=H[O];if(W===void 0&&(O==="instanceMatrix"&&T.instanceMatrix&&(W=T.instanceMatrix),O==="instanceColor"&&T.instanceColor&&(W=T.instanceColor)),W!==void 0){const Z=W.normalized,nt=W.itemSize,lt=t.get(W);if(lt===void 0)continue;const et=lt.buffer,rt=lt.type,ft=lt.bytesPerElement,X=rt===o.INT||rt===o.UNSIGNED_INT||W.gpuType===Ba;if(W.isInterleavedBufferAttribute){const K=W.data,ht=K.stride,mt=W.offset;if(K.isInstancedInterleavedBuffer){for(let ct=0;ct<D.locationSize;ct++)p(D.location+ct,K.meshPerAttribute);T.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let ct=0;ct<D.locationSize;ct++)m(D.location+ct);o.bindBuffer(o.ARRAY_BUFFER,et);for(let ct=0;ct<D.locationSize;ct++)v(D.location+ct,nt/D.locationSize,rt,Z,ht*ft,(mt+nt/D.locationSize*ct)*ft,X)}else{if(W.isInstancedBufferAttribute){for(let K=0;K<D.locationSize;K++)p(D.location+K,W.meshPerAttribute);T.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let K=0;K<D.locationSize;K++)m(D.location+K);o.bindBuffer(o.ARRAY_BUFFER,et);for(let K=0;K<D.locationSize;K++)v(D.location+K,nt/D.locationSize,rt,Z,nt*ft,nt/D.locationSize*K*ft,X)}}else if(G!==void 0){const Z=G[O];if(Z!==void 0)switch(Z.length){case 2:o.vertexAttrib2fv(D.location,Z);break;case 3:o.vertexAttrib3fv(D.location,Z);break;case 4:o.vertexAttrib4fv(D.location,Z);break;default:o.vertexAttrib1fv(D.location,Z)}}}}x()}function b(){R();for(const T in n){const I=n[T];for(const F in I){const z=I[F];for(const H in z)h(z[H].object),delete z[H];delete I[F]}delete n[T]}}function M(T){if(n[T.id]===void 0)return;const I=n[T.id];for(const F in I){const z=I[F];for(const H in z)h(z[H].object),delete z[H];delete I[F]}delete n[T.id]}function E(T){for(const I in n){const F=n[I];if(F[T.id]===void 0)continue;const z=F[T.id];for(const H in z)h(z[H].object),delete z[H];delete F[T.id]}}function R(){S(),r=!0,s!==i&&(s=i,l(s.object))}function S(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:R,resetDefaultState:S,dispose:b,releaseStatesOfGeometry:M,releaseStatesOfProgram:E,initAttributes:g,enableAttribute:m,disableUnusedAttributes:x}}function l_(o,t,e){let n;function i(l){n=l}function s(l,h){o.drawArrays(n,l,h),e.update(h,n,1)}function r(l,h,u){u!==0&&(o.drawArraysInstanced(n,l,h,u),e.update(h,n,u))}function a(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let _=0;_<u;_++)f+=h[_];e.update(f,n,1)}function c(l,h,u,d){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let _=0;_<l.length;_++)r(l[_],h[_],d[_]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let _=0;for(let g=0;g<u;g++)_+=h[g]*d[g];e.update(_,n,1)}}this.setMode=i,this.render=s,this.renderInstances=r,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function h_(o,t,e,n){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const E=t.get("EXT_texture_filter_anisotropic");i=o.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(E){return!(E!==nn&&n.convert(E)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){const R=E===ui&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(E!==Sn&&n.convert(E)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==pn&&!R)}function c(E){if(E==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),_=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=o.getParameter(o.MAX_TEXTURE_SIZE),m=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),p=o.getParameter(o.MAX_VERTEX_ATTRIBS),x=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),v=o.getParameter(o.MAX_VARYING_VECTORS),y=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),b=_>0,M=o.getParameter(o.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:_,maxTextureSize:g,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:x,maxVaryings:v,maxFragmentUniforms:y,vertexTextures:b,maxSamples:M}}function u_(o){const t=this;let e=null,n=0,i=!1,s=!1;const r=new Si,a=new jt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){const _=u.clippingPlanes,g=u.clipIntersection,m=u.clipShadows,p=o.get(u);if(!i||_===null||_.length===0||s&&!m)s?h(null):l();else{const x=s?0:n,v=x*4;let y=p.clippingState||null;c.value=y,y=h(_,d,v,f);for(let b=0;b!==v;++b)y[b]=e[b];p.clippingState=y,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,_){const g=u!==null?u.length:0;let m=null;if(g!==0){if(m=c.value,_!==!0||m===null){const p=f+g*4,x=d.matrixWorldInverse;a.getNormalMatrix(x),(m===null||m.length<p)&&(m=new Float32Array(p));for(let v=0,y=f;v!==g;++v,y+=4)r.copy(u[v]).applyMatrix4(x,a),r.normal.toArray(m,y),m[y+3]=r.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}function d_(o){let t=new WeakMap;function e(r,a){return a===Jo?r.mapping=as:a===Qo&&(r.mapping=cs),r}function n(r){if(r&&r.isTexture){const a=r.mapping;if(a===Jo||a===Qo)if(t.has(r)){const c=t.get(r).texture;return e(c,r.mapping)}else{const c=r.image;if(c&&c.height>0){const l=new Cd(c.height);return l.fromEquirectangularTexture(o,r),t.set(r,l),r.addEventListener("dispose",i),e(l.texture,r.mapping)}else return null}}return r}function i(r){const a=r.target;a.removeEventListener("dispose",i);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function s(){t=new WeakMap}return{get:n,dispose:s}}const ts=4,dl=[.125,.215,.35,.446,.526,.582],bi=20,Do=new Zr,fl=new Nt;let Lo=null,Fo=0,Uo=0,No=!1;const wi=(1+Math.sqrt(5))/2,$i=1/wi,pl=[new L(-wi,$i,0),new L(wi,$i,0),new L(-$i,0,wi),new L($i,0,wi),new L(0,wi,-$i),new L(0,wi,$i),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],f_=new L;class ml{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100,s={}){const{size:r=256,position:a=f_}=s;Lo=this._renderer.getRenderTarget(),Fo=this._renderer.getActiveCubeFace(),Uo=this._renderer.getActiveMipmapLevel(),No=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,i,c,a),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Lo,Fo,Uo),this._renderer.xr.enabled=No,t.scissorTest=!1,Tr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===as||t.mapping===cs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Lo=this._renderer.getRenderTarget(),Fo=this._renderer.getActiveCubeFace(),Uo=this._renderer.getActiveMipmapLevel(),No=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Xe,minFilter:Xe,generateMipmaps:!1,type:ui,format:nn,colorSpace:Ke,depthBuffer:!1},i=_l(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=_l(t,e,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=p_(s)),this._blurMaterial=m_(s,t,e)}return i}_compileMaterial(t){const e=new Le(this._lodPlanes[0],t);this._renderer.compile(e,Do)}_sceneToCubeUV(t,e,n,i,s){const c=new Oe(90,1,e,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(fl),u.toneMapping=li,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(i),u.clearDepth(),u.setRenderTarget(null));const g=new Xn({name:"PMREM.Background",side:je,depthWrite:!1,depthTest:!1}),m=new Le(new Di,g);let p=!1;const x=t.background;x?x.isColor&&(g.color.copy(x),t.background=null,p=!0):(g.color.copy(fl),p=!0);for(let v=0;v<6;v++){const y=v%3;y===0?(c.up.set(0,l[v],0),c.position.set(s.x,s.y,s.z),c.lookAt(s.x+h[v],s.y,s.z)):y===1?(c.up.set(0,0,l[v]),c.position.set(s.x,s.y,s.z),c.lookAt(s.x,s.y+h[v],s.z)):(c.up.set(0,l[v],0),c.position.set(s.x,s.y,s.z),c.lookAt(s.x,s.y,s.z+h[v]));const b=this._cubeSize;Tr(i,y*b,v>2?b:0,b,b),u.setRenderTarget(i),p&&u.render(m,c),u.render(t,c)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=f,u.autoClear=d,t.background=x}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===as||t.mapping===cs;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=xl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=gl());const s=i?this._cubemapMaterial:this._equirectMaterial,r=new Le(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=t;const c=this._cubeSize;Tr(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(r,Do)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let s=1;s<i;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=pl[(i-s-1)%pl.length];this._blur(t,s-1,s,r,a)}e.autoClear=n}_blur(t,e,n,i,s){const r=this._pingPongRenderTarget;this._halfBlur(t,r,e,n,i,"latitudinal",s),this._halfBlur(r,t,n,n,i,"longitudinal",s)}_halfBlur(t,e,n,i,s,r,a){const c=this._renderer,l=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new Le(this._lodPlanes[i],l),d=l.uniforms,f=this._sizeLods[n]-1,_=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*bi-1),g=s/_,m=isFinite(s)?1+Math.floor(h*g):bi;m>bi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${bi}`);const p=[];let x=0;for(let E=0;E<bi;++E){const R=E/g,S=Math.exp(-R*R/2);p.push(S),E===0?x+=S:E<m&&(x+=2*S)}for(let E=0;E<p.length;E++)p[E]=p[E]/x;d.envMap.value=t.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=r==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:v}=this;d.dTheta.value=_,d.mipInt.value=v-n;const y=this._sizeLods[i],b=3*y*(i>v-ts?i-v+ts:0),M=4*(this._cubeSize-y);Tr(e,b,M,3*y,2*y),c.setRenderTarget(e),c.render(u,Do)}}function p_(o){const t=[],e=[],n=[];let i=o;const s=o-ts+1+dl.length;for(let r=0;r<s;r++){const a=Math.pow(2,i);e.push(a);let c=1/a;r>o-ts?c=dl[r-o+ts-1]:r===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,_=6,g=3,m=2,p=1,x=new Float32Array(g*_*f),v=new Float32Array(m*_*f),y=new Float32Array(p*_*f);for(let M=0;M<f;M++){const E=M%3*2/3-1,R=M>2?0:-1,S=[E,R,0,E+2/3,R,0,E+2/3,R+1,0,E,R,0,E+2/3,R+1,0,E,R+1,0];x.set(S,g*_*M),v.set(d,m*_*M);const T=[M,M,M,M,M,M];y.set(T,p*_*M)}const b=new Ue;b.setAttribute("position",new ke(x,g)),b.setAttribute("uv",new ke(v,m)),b.setAttribute("faceIndex",new ke(y,p)),t.push(b),i>ts&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function _l(o,t,e){const n=new Pn(o,t,e);return n.texture.mapping=Yr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Tr(o,t,e,n,i){o.viewport.set(t,e,n,i),o.scissor.set(t,e,n,i)}function m_(o,t,e){const n=new Float32Array(bi),i=new L(0,1,0);return new rn({name:"SphericalGaussianBlur",defines:{n:bi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${o}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:uc(),fragmentShader:`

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
		`,blending:ci,depthTest:!1,depthWrite:!1})}function gl(){return new rn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:uc(),fragmentShader:`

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
		`,blending:ci,depthTest:!1,depthWrite:!1})}function xl(){return new rn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:uc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ci,depthTest:!1,depthWrite:!1})}function uc(){return`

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
	`}function __(o){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Jo||c===Qo,h=c===as||c===cs;if(l||h){let u=t.get(a);const d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new ml(o)),u=l?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const f=a.image;return l&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new ml(o)),u=l?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",s),u.texture):null}}}return a}function i(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function s(a){const c=a.target;c.removeEventListener("dispose",s);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function r(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:r}}function g_(o){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=o.getExtension("WEBGL_depth_texture")||o.getExtension("MOZ_WEBGL_depth_texture")||o.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=o.getExtension("EXT_texture_filter_anisotropic")||o.getExtension("MOZ_EXT_texture_filter_anisotropic")||o.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=o.getExtension("WEBGL_compressed_texture_s3tc")||o.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=o.getExtension("WEBGL_compressed_texture_pvrtc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=o.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Gs("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function x_(o,t,e,n){const i={},s=new WeakMap;function r(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const _ in d.attributes)t.remove(d.attributes[_]);d.removeEventListener("dispose",r),delete i[d.id];const f=s.get(d);f&&(t.remove(f),s.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return i[d.id]===!0||(d.addEventListener("dispose",r),i[d.id]=!0,e.memory.geometries++),d}function c(u){const d=u.attributes;for(const f in d)t.update(d[f],o.ARRAY_BUFFER)}function l(u){const d=[],f=u.index,_=u.attributes.position;let g=0;if(f!==null){const x=f.array;g=f.version;for(let v=0,y=x.length;v<y;v+=3){const b=x[v+0],M=x[v+1],E=x[v+2];d.push(b,M,M,E,E,b)}}else if(_!==void 0){const x=_.array;g=_.version;for(let v=0,y=x.length/3-1;v<y;v+=3){const b=v+0,M=v+1,E=v+2;d.push(b,M,M,E,E,b)}}else return;const m=new(hh(d)?mh:ph)(d,1);m.version=g;const p=s.get(u);p&&t.remove(p),s.set(u,m)}function h(u){const d=s.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return s.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function y_(o,t,e){let n;function i(d){n=d}let s,r;function a(d){s=d.type,r=d.bytesPerElement}function c(d,f){o.drawElements(n,f,s,d*r),e.update(f,n,1)}function l(d,f,_){_!==0&&(o.drawElementsInstanced(n,f,s,d*r,_),e.update(f,n,_))}function h(d,f,_){if(_===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,s,d,0,_);let m=0;for(let p=0;p<_;p++)m+=f[p];e.update(m,n,1)}function u(d,f,_,g){if(_===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)l(d[p]/r,f[p],g[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,s,d,0,g,0,_);let p=0;for(let x=0;x<_;x++)p+=f[x]*g[x];e.update(p,n,1)}}this.setMode=i,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function v_(o){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,r,a){switch(e.calls++,r){case o.TRIANGLES:e.triangles+=a*(s/3);break;case o.LINES:e.lines+=a*(s/2);break;case o.LINE_STRIP:e.lines+=a*(s-1);break;case o.LINE_LOOP:e.lines+=a*s;break;case o.POINTS:e.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function M_(o,t,e){const n=new WeakMap,i=new se;function s(r,a,c){const l=r.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==u){let T=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",T)};var f=T;d!==void 0&&d.texture.dispose();const _=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],x=a.morphAttributes.normal||[],v=a.morphAttributes.color||[];let y=0;_===!0&&(y=1),g===!0&&(y=2),m===!0&&(y=3);let b=a.attributes.position.count*y,M=1;b>t.maxTextureSize&&(M=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);const E=new Float32Array(b*M*4*u),R=new dh(E,b,M,u);R.type=pn,R.needsUpdate=!0;const S=y*4;for(let I=0;I<u;I++){const F=p[I],z=x[I],H=v[I],q=b*M*4*I;for(let G=0;G<F.count;G++){const O=G*S;_===!0&&(i.fromBufferAttribute(F,G),E[q+O+0]=i.x,E[q+O+1]=i.y,E[q+O+2]=i.z,E[q+O+3]=0),g===!0&&(i.fromBufferAttribute(z,G),E[q+O+4]=i.x,E[q+O+5]=i.y,E[q+O+6]=i.z,E[q+O+7]=0),m===!0&&(i.fromBufferAttribute(H,G),E[q+O+8]=i.x,E[q+O+9]=i.y,E[q+O+10]=i.z,E[q+O+11]=H.itemSize===4?i.w:1)}}d={count:u,texture:R,size:new Gt(b,M)},n.set(a,d),a.addEventListener("dispose",T)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(o,"morphTexture",r.morphTexture,e);else{let _=0;for(let m=0;m<l.length;m++)_+=l[m];const g=a.morphTargetsRelative?1:1-_;c.getUniforms().setValue(o,"morphTargetBaseInfluence",g),c.getUniforms().setValue(o,"morphTargetInfluences",l)}c.getUniforms().setValue(o,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(o,"morphTargetsTextureSize",d.size)}return{update:s}}function T_(o,t,e,n){let i=new WeakMap;function s(c){const l=n.render.frame,h=c.geometry,u=t.get(c,h);if(i.get(u)!==l&&(t.update(u),i.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),i.get(c)!==l&&(e.update(c.instanceMatrix,o.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,o.ARRAY_BUFFER),i.set(c,l))),c.isSkinnedMesh){const d=c.skeleton;i.get(d)!==l&&(d.update(),i.set(d,l))}return u}function r(){i=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:s,dispose:r}}const Ph=new Ae,yl=new ec(1,1),Dh=new dh,Lh=new dd,Fh=new xh,vl=[],Ml=[],Tl=new Float32Array(16),Sl=new Float32Array(9),wl=new Float32Array(4);function gs(o,t,e){const n=o[0];if(n<=0||n>0)return o;const i=t*e;let s=vl[i];if(s===void 0&&(s=new Float32Array(i),vl[i]=s),t!==0){n.toArray(s,0);for(let r=1,a=0;r!==t;++r)a+=e,o[r].toArray(s,a)}return s}function Re(o,t){if(o.length!==t.length)return!1;for(let e=0,n=o.length;e<n;e++)if(o[e]!==t[e])return!1;return!0}function Ce(o,t){for(let e=0,n=t.length;e<n;e++)o[e]=t[e]}function Jr(o,t){let e=Ml[t];e===void 0&&(e=new Int32Array(t),Ml[t]=e);for(let n=0;n!==t;++n)e[n]=o.allocateTextureUnit();return e}function S_(o,t){const e=this.cache;e[0]!==t&&(o.uniform1f(this.addr,t),e[0]=t)}function w_(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(o.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;o.uniform2fv(this.addr,t),Ce(e,t)}}function E_(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(o.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(o.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Re(e,t))return;o.uniform3fv(this.addr,t),Ce(e,t)}}function b_(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(o.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;o.uniform4fv(this.addr,t),Ce(e,t)}}function A_(o,t){const e=this.cache,n=t.elements;if(n===void 0){if(Re(e,t))return;o.uniformMatrix2fv(this.addr,!1,t),Ce(e,t)}else{if(Re(e,n))return;wl.set(n),o.uniformMatrix2fv(this.addr,!1,wl),Ce(e,n)}}function R_(o,t){const e=this.cache,n=t.elements;if(n===void 0){if(Re(e,t))return;o.uniformMatrix3fv(this.addr,!1,t),Ce(e,t)}else{if(Re(e,n))return;Sl.set(n),o.uniformMatrix3fv(this.addr,!1,Sl),Ce(e,n)}}function C_(o,t){const e=this.cache,n=t.elements;if(n===void 0){if(Re(e,t))return;o.uniformMatrix4fv(this.addr,!1,t),Ce(e,t)}else{if(Re(e,n))return;Tl.set(n),o.uniformMatrix4fv(this.addr,!1,Tl),Ce(e,n)}}function I_(o,t){const e=this.cache;e[0]!==t&&(o.uniform1i(this.addr,t),e[0]=t)}function P_(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(o.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;o.uniform2iv(this.addr,t),Ce(e,t)}}function D_(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(o.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Re(e,t))return;o.uniform3iv(this.addr,t),Ce(e,t)}}function L_(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(o.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;o.uniform4iv(this.addr,t),Ce(e,t)}}function F_(o,t){const e=this.cache;e[0]!==t&&(o.uniform1ui(this.addr,t),e[0]=t)}function U_(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(o.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;o.uniform2uiv(this.addr,t),Ce(e,t)}}function N_(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(o.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Re(e,t))return;o.uniform3uiv(this.addr,t),Ce(e,t)}}function z_(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(o.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;o.uniform4uiv(this.addr,t),Ce(e,t)}}function O_(o,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i);let s;this.type===o.SAMPLER_2D_SHADOW?(yl.compareFunction=ah,s=yl):s=Ph,e.setTexture2D(t||s,i)}function B_(o,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Lh,i)}function k_(o,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Fh,i)}function H_(o,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Dh,i)}function G_(o){switch(o){case 5126:return S_;case 35664:return w_;case 35665:return E_;case 35666:return b_;case 35674:return A_;case 35675:return R_;case 35676:return C_;case 5124:case 35670:return I_;case 35667:case 35671:return P_;case 35668:case 35672:return D_;case 35669:case 35673:return L_;case 5125:return F_;case 36294:return U_;case 36295:return N_;case 36296:return z_;case 35678:case 36198:case 36298:case 36306:case 35682:return O_;case 35679:case 36299:case 36307:return B_;case 35680:case 36300:case 36308:case 36293:return k_;case 36289:case 36303:case 36311:case 36292:return H_}}function V_(o,t){o.uniform1fv(this.addr,t)}function W_(o,t){const e=gs(t,this.size,2);o.uniform2fv(this.addr,e)}function X_(o,t){const e=gs(t,this.size,3);o.uniform3fv(this.addr,e)}function q_(o,t){const e=gs(t,this.size,4);o.uniform4fv(this.addr,e)}function j_(o,t){const e=gs(t,this.size,4);o.uniformMatrix2fv(this.addr,!1,e)}function Y_(o,t){const e=gs(t,this.size,9);o.uniformMatrix3fv(this.addr,!1,e)}function K_(o,t){const e=gs(t,this.size,16);o.uniformMatrix4fv(this.addr,!1,e)}function $_(o,t){o.uniform1iv(this.addr,t)}function Z_(o,t){o.uniform2iv(this.addr,t)}function J_(o,t){o.uniform3iv(this.addr,t)}function Q_(o,t){o.uniform4iv(this.addr,t)}function t0(o,t){o.uniform1uiv(this.addr,t)}function e0(o,t){o.uniform2uiv(this.addr,t)}function n0(o,t){o.uniform3uiv(this.addr,t)}function i0(o,t){o.uniform4uiv(this.addr,t)}function s0(o,t,e){const n=this.cache,i=t.length,s=Jr(e,i);Re(n,s)||(o.uniform1iv(this.addr,s),Ce(n,s));for(let r=0;r!==i;++r)e.setTexture2D(t[r]||Ph,s[r])}function r0(o,t,e){const n=this.cache,i=t.length,s=Jr(e,i);Re(n,s)||(o.uniform1iv(this.addr,s),Ce(n,s));for(let r=0;r!==i;++r)e.setTexture3D(t[r]||Lh,s[r])}function o0(o,t,e){const n=this.cache,i=t.length,s=Jr(e,i);Re(n,s)||(o.uniform1iv(this.addr,s),Ce(n,s));for(let r=0;r!==i;++r)e.setTextureCube(t[r]||Fh,s[r])}function a0(o,t,e){const n=this.cache,i=t.length,s=Jr(e,i);Re(n,s)||(o.uniform1iv(this.addr,s),Ce(n,s));for(let r=0;r!==i;++r)e.setTexture2DArray(t[r]||Dh,s[r])}function c0(o){switch(o){case 5126:return V_;case 35664:return W_;case 35665:return X_;case 35666:return q_;case 35674:return j_;case 35675:return Y_;case 35676:return K_;case 5124:case 35670:return $_;case 35667:case 35671:return Z_;case 35668:case 35672:return J_;case 35669:case 35673:return Q_;case 5125:return t0;case 36294:return e0;case 36295:return n0;case 36296:return i0;case 35678:case 36198:case 36298:case 36306:case 35682:return s0;case 35679:case 36299:case 36307:return r0;case 35680:case 36300:case 36308:case 36293:return o0;case 36289:case 36303:case 36311:case 36292:return a0}}class l0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=G_(e.type)}}class h0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=c0(e.type)}}class u0{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let s=0,r=i.length;s!==r;++s){const a=i[s];a.setValue(t,e[a.id],n)}}}const zo=/(\w+)(\])?(\[|\.)?/g;function El(o,t){o.seq.push(t),o.map[t.id]=t}function d0(o,t,e){const n=o.name,i=n.length;for(zo.lastIndex=0;;){const s=zo.exec(n),r=zo.lastIndex;let a=s[1];const c=s[2]==="]",l=s[3];if(c&&(a=a|0),l===void 0||l==="["&&r+2===i){El(e,l===void 0?new l0(a,o,t):new h0(a,o,t));break}else{let u=e.map[a];u===void 0&&(u=new u0(a),El(e,u)),e=u}}}class Fr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const s=t.getActiveUniform(e,i),r=t.getUniformLocation(e,s.name);d0(s,r,this)}}setValue(t,e,n,i){const s=this.map[e];s!==void 0&&s.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let s=0,r=e.length;s!==r;++s){const a=e[s],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,s=t.length;i!==s;++i){const r=t[i];r.id in e&&n.push(r)}return n}}function bl(o,t,e){const n=o.createShader(t);return o.shaderSource(n,e),o.compileShader(n),n}const f0=37297;let p0=0;function m0(o,t){const e=o.split(`
`),n=[],i=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let r=i;r<s;r++){const a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}const Al=new jt;function _0(o){te._getMatrix(Al,te.workingColorSpace,o);const t=`mat3( ${Al.elements.map(e=>e.toFixed(4))} )`;switch(te.getTransfer(o)){case Or:return[t,"LinearTransferOETF"];case ue:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",o),[t,"LinearTransferOETF"]}}function Rl(o,t,e){const n=o.getShaderParameter(t,o.COMPILE_STATUS),s=(o.getShaderInfoLog(t)||"").trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+m0(o.getShaderSource(t),a)}else return s}function g0(o,t){const e=_0(t);return[`vec4 ${o}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function x0(o,t){let e;switch(t){case yu:e="Linear";break;case vu:e="Reinhard";break;case Mu:e="Cineon";break;case Tu:e="ACESFilmic";break;case wu:e="AgX";break;case Eu:e="Neutral";break;case Su:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+o+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const Sr=new L;function y0(){te.getLuminanceCoefficients(Sr);const o=Sr.x.toFixed(4),t=Sr.y.toFixed(4),e=Sr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${o}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function v0(o){return[o.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",o.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ps).join(`
`)}function M0(o){const t=[];for(const e in o){const n=o[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function T0(o,t){const e={},n=o.getProgramParameter(t,o.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const s=o.getActiveAttrib(t,i),r=s.name;let a=1;s.type===o.FLOAT_MAT2&&(a=2),s.type===o.FLOAT_MAT3&&(a=3),s.type===o.FLOAT_MAT4&&(a=4),e[r]={type:s.type,location:o.getAttribLocation(t,r),locationSize:a}}return e}function Ps(o){return o!==""}function Cl(o,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return o.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Il(o,t){return o.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const S0=/^[ \t]*#include +<([\w\d./]+)>/gm;function La(o){return o.replace(S0,E0)}const w0=new Map;function E0(o,t){let e=$t[t];if(e===void 0){const n=w0.get(t);if(n!==void 0)e=$t[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return La(e)}const b0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pl(o){return o.replace(b0,A0)}function A0(o,t,e,n){let i="";for(let s=parseInt(t);s<parseInt(e);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function Dl(o){let t=`precision ${o.precision} float;
	precision ${o.precision} int;
	precision ${o.precision} sampler2D;
	precision ${o.precision} samplerCube;
	precision ${o.precision} sampler3D;
	precision ${o.precision} sampler2DArray;
	precision ${o.precision} sampler2DShadow;
	precision ${o.precision} samplerCubeShadow;
	precision ${o.precision} sampler2DArrayShadow;
	precision ${o.precision} isampler2D;
	precision ${o.precision} isampler3D;
	precision ${o.precision} isamplerCube;
	precision ${o.precision} isampler2DArray;
	precision ${o.precision} usampler2D;
	precision ${o.precision} usampler3D;
	precision ${o.precision} usamplerCube;
	precision ${o.precision} usampler2DArray;
	`;return o.precision==="highp"?t+=`
#define HIGH_PRECISION`:o.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function R0(o){let t="SHADOWMAP_TYPE_BASIC";return o.shadowMapType===Kl?t="SHADOWMAP_TYPE_PCF":o.shadowMapType===$l?t="SHADOWMAP_TYPE_PCF_SOFT":o.shadowMapType===Gn&&(t="SHADOWMAP_TYPE_VSM"),t}function C0(o){let t="ENVMAP_TYPE_CUBE";if(o.envMap)switch(o.envMapMode){case as:case cs:t="ENVMAP_TYPE_CUBE";break;case Yr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function I0(o){let t="ENVMAP_MODE_REFLECTION";if(o.envMap)switch(o.envMapMode){case cs:t="ENVMAP_MODE_REFRACTION";break}return t}function P0(o){let t="ENVMAP_BLENDING_NONE";if(o.envMap)switch(o.combine){case Oa:t="ENVMAP_BLENDING_MULTIPLY";break;case gu:t="ENVMAP_BLENDING_MIX";break;case xu:t="ENVMAP_BLENDING_ADD";break}return t}function D0(o){const t=o.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function L0(o,t,e,n){const i=o.getContext(),s=e.defines;let r=e.vertexShader,a=e.fragmentShader;const c=R0(e),l=C0(e),h=I0(e),u=P0(e),d=D0(e),f=v0(e),_=M0(s),g=i.createProgram();let m,p,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Ps).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Ps).join(`
`),p.length>0&&(p+=`
`)):(m=[Dl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ps).join(`
`),p=[Dl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==li?"#define TONE_MAPPING":"",e.toneMapping!==li?$t.tonemapping_pars_fragment:"",e.toneMapping!==li?x0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,g0("linearToOutputTexel",e.outputColorSpace),y0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ps).join(`
`)),r=La(r),r=Cl(r,e),r=Il(r,e),a=La(a),a=Cl(a,e),a=Il(a,e),r=Pl(r),a=Pl(a),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===bc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===bc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const v=x+m+r,y=x+p+a,b=bl(i,i.VERTEX_SHADER,v),M=bl(i,i.FRAGMENT_SHADER,y);i.attachShader(g,b),i.attachShader(g,M),e.index0AttributeName!==void 0?i.bindAttribLocation(g,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(g,0,"position"),i.linkProgram(g);function E(I){if(o.debug.checkShaderErrors){const F=i.getProgramInfoLog(g)||"",z=i.getShaderInfoLog(b)||"",H=i.getShaderInfoLog(M)||"",q=F.trim(),G=z.trim(),O=H.trim();let D=!0,W=!0;if(i.getProgramParameter(g,i.LINK_STATUS)===!1)if(D=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(i,g,b,M);else{const Z=Rl(i,b,"vertex"),nt=Rl(i,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(g,i.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+q+`
`+Z+`
`+nt)}else q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",q):(G===""||O==="")&&(W=!1);W&&(I.diagnostics={runnable:D,programLog:q,vertexShader:{log:G,prefix:m},fragmentShader:{log:O,prefix:p}})}i.deleteShader(b),i.deleteShader(M),R=new Fr(i,g),S=T0(i,g)}let R;this.getUniforms=function(){return R===void 0&&E(this),R};let S;this.getAttributes=function(){return S===void 0&&E(this),S};let T=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(g,f0)),T},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=p0++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=b,this.fragmentShader=M,this}let F0=0;class U0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),s=this._getShaderStage(n),r=this._getShaderCacheForMaterial(t);return r.has(i)===!1&&(r.add(i),i.usedTimes++),r.has(s)===!1&&(r.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new N0(t),e.set(t,n)),n}}class N0{constructor(t){this.id=F0++,this.code=t,this.usedTimes=0}}function z0(o,t,e,n,i,s,r){const a=new $a,c=new U0,l=new Set,h=[],u=i.logarithmicDepthBuffer,d=i.vertexTextures;let f=i.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(S){return l.add(S),S===0?"uv":`uv${S}`}function m(S,T,I,F,z){const H=F.fog,q=z.geometry,G=S.isMeshStandardMaterial?F.environment:null,O=(S.isMeshStandardMaterial?e:t).get(S.envMap||G),D=O&&O.mapping===Yr?O.image.height:null,W=_[S.type];S.precision!==null&&(f=i.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));const Z=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,nt=Z!==void 0?Z.length:0;let lt=0;q.morphAttributes.position!==void 0&&(lt=1),q.morphAttributes.normal!==void 0&&(lt=2),q.morphAttributes.color!==void 0&&(lt=3);let et,rt,ft,X;if(W){const oe=Rn[W];et=oe.vertexShader,rt=oe.fragmentShader}else et=S.vertexShader,rt=S.fragmentShader,c.update(S),ft=c.getVertexShaderID(S),X=c.getFragmentShaderID(S);const K=o.getRenderTarget(),ht=o.state.buffers.depth.getReversed(),mt=z.isInstancedMesh===!0,ct=z.isBatchedMesh===!0,Tt=!!S.map,re=!!S.matcap,P=!!O,ee=!!S.aoMap,zt=!!S.lightMap,Lt=!!S.bumpMap,wt=!!S.normalMap,ce=!!S.displacementMap,Rt=!!S.emissiveMap,Yt=!!S.metalnessMap,Ie=!!S.roughnessMap,Se=S.anisotropy>0,C=S.clearcoat>0,w=S.dispersion>0,V=S.iridescence>0,Q=S.sheen>0,st=S.transmission>0,$=Se&&!!S.anisotropyMap,Dt=C&&!!S.clearcoatMap,pt=C&&!!S.clearcoatNormalMap,Ct=C&&!!S.clearcoatRoughnessMap,It=V&&!!S.iridescenceMap,ut=V&&!!S.iridescenceThicknessMap,vt=Q&&!!S.sheenColorMap,Bt=Q&&!!S.sheenRoughnessMap,Pt=!!S.specularMap,xt=!!S.specularColorMap,qt=!!S.specularIntensityMap,U=st&&!!S.transmissionMap,dt=st&&!!S.thicknessMap,_t=!!S.gradientMap,Et=!!S.alphaMap,ot=S.alphaTest>0,tt=!!S.alphaHash,At=!!S.extensions;let Vt=li;S.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Vt=o.toneMapping);const me={shaderID:W,shaderType:S.type,shaderName:S.name,vertexShader:et,fragmentShader:rt,defines:S.defines,customVertexShaderID:ft,customFragmentShaderID:X,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:ct,batchingColor:ct&&z._colorsTexture!==null,instancing:mt,instancingColor:mt&&z.instanceColor!==null,instancingMorph:mt&&z.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:K===null?o.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:Ke,alphaToCoverage:!!S.alphaToCoverage,map:Tt,matcap:re,envMap:P,envMapMode:P&&O.mapping,envMapCubeUVHeight:D,aoMap:ee,lightMap:zt,bumpMap:Lt,normalMap:wt,displacementMap:d&&ce,emissiveMap:Rt,normalMapObjectSpace:wt&&S.normalMapType===Fu,normalMapTangentSpace:wt&&S.normalMapType===ja,metalnessMap:Yt,roughnessMap:Ie,anisotropy:Se,anisotropyMap:$,clearcoat:C,clearcoatMap:Dt,clearcoatNormalMap:pt,clearcoatRoughnessMap:Ct,dispersion:w,iridescence:V,iridescenceMap:It,iridescenceThicknessMap:ut,sheen:Q,sheenColorMap:vt,sheenRoughnessMap:Bt,specularMap:Pt,specularColorMap:xt,specularIntensityMap:qt,transmission:st,transmissionMap:U,thicknessMap:dt,gradientMap:_t,opaque:S.transparent===!1&&S.blending===ns&&S.alphaToCoverage===!1,alphaMap:Et,alphaTest:ot,alphaHash:tt,combine:S.combine,mapUv:Tt&&g(S.map.channel),aoMapUv:ee&&g(S.aoMap.channel),lightMapUv:zt&&g(S.lightMap.channel),bumpMapUv:Lt&&g(S.bumpMap.channel),normalMapUv:wt&&g(S.normalMap.channel),displacementMapUv:ce&&g(S.displacementMap.channel),emissiveMapUv:Rt&&g(S.emissiveMap.channel),metalnessMapUv:Yt&&g(S.metalnessMap.channel),roughnessMapUv:Ie&&g(S.roughnessMap.channel),anisotropyMapUv:$&&g(S.anisotropyMap.channel),clearcoatMapUv:Dt&&g(S.clearcoatMap.channel),clearcoatNormalMapUv:pt&&g(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ct&&g(S.clearcoatRoughnessMap.channel),iridescenceMapUv:It&&g(S.iridescenceMap.channel),iridescenceThicknessMapUv:ut&&g(S.iridescenceThicknessMap.channel),sheenColorMapUv:vt&&g(S.sheenColorMap.channel),sheenRoughnessMapUv:Bt&&g(S.sheenRoughnessMap.channel),specularMapUv:Pt&&g(S.specularMap.channel),specularColorMapUv:xt&&g(S.specularColorMap.channel),specularIntensityMapUv:qt&&g(S.specularIntensityMap.channel),transmissionMapUv:U&&g(S.transmissionMap.channel),thicknessMapUv:dt&&g(S.thicknessMap.channel),alphaMapUv:Et&&g(S.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(wt||Se),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!q.attributes.uv&&(Tt||Et),fog:!!H,useFog:S.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:S.flatShading===!0&&S.wireframe===!1,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ht,skinning:z.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:nt,morphTextureStride:lt,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:S.dithering,shadowMapEnabled:o.shadowMap.enabled&&I.length>0,shadowMapType:o.shadowMap.type,toneMapping:Vt,decodeVideoTexture:Tt&&S.map.isVideoTexture===!0&&te.getTransfer(S.map.colorSpace)===ue,decodeVideoTextureEmissive:Rt&&S.emissiveMap.isVideoTexture===!0&&te.getTransfer(S.emissiveMap.colorSpace)===ue,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===fn,flipSided:S.side===je,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:At&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(At&&S.extensions.multiDraw===!0||ct)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return me.vertexUv1s=l.has(1),me.vertexUv2s=l.has(2),me.vertexUv3s=l.has(3),l.clear(),me}function p(S){const T=[];if(S.shaderID?T.push(S.shaderID):(T.push(S.customVertexShaderID),T.push(S.customFragmentShaderID)),S.defines!==void 0)for(const I in S.defines)T.push(I),T.push(S.defines[I]);return S.isRawShaderMaterial===!1&&(x(T,S),v(T,S),T.push(o.outputColorSpace)),T.push(S.customProgramCacheKey),T.join()}function x(S,T){S.push(T.precision),S.push(T.outputColorSpace),S.push(T.envMapMode),S.push(T.envMapCubeUVHeight),S.push(T.mapUv),S.push(T.alphaMapUv),S.push(T.lightMapUv),S.push(T.aoMapUv),S.push(T.bumpMapUv),S.push(T.normalMapUv),S.push(T.displacementMapUv),S.push(T.emissiveMapUv),S.push(T.metalnessMapUv),S.push(T.roughnessMapUv),S.push(T.anisotropyMapUv),S.push(T.clearcoatMapUv),S.push(T.clearcoatNormalMapUv),S.push(T.clearcoatRoughnessMapUv),S.push(T.iridescenceMapUv),S.push(T.iridescenceThicknessMapUv),S.push(T.sheenColorMapUv),S.push(T.sheenRoughnessMapUv),S.push(T.specularMapUv),S.push(T.specularColorMapUv),S.push(T.specularIntensityMapUv),S.push(T.transmissionMapUv),S.push(T.thicknessMapUv),S.push(T.combine),S.push(T.fogExp2),S.push(T.sizeAttenuation),S.push(T.morphTargetsCount),S.push(T.morphAttributeCount),S.push(T.numDirLights),S.push(T.numPointLights),S.push(T.numSpotLights),S.push(T.numSpotLightMaps),S.push(T.numHemiLights),S.push(T.numRectAreaLights),S.push(T.numDirLightShadows),S.push(T.numPointLightShadows),S.push(T.numSpotLightShadows),S.push(T.numSpotLightShadowsWithMaps),S.push(T.numLightProbes),S.push(T.shadowMapType),S.push(T.toneMapping),S.push(T.numClippingPlanes),S.push(T.numClipIntersection),S.push(T.depthPacking)}function v(S,T){a.disableAll(),T.supportsVertexTextures&&a.enable(0),T.instancing&&a.enable(1),T.instancingColor&&a.enable(2),T.instancingMorph&&a.enable(3),T.matcap&&a.enable(4),T.envMap&&a.enable(5),T.normalMapObjectSpace&&a.enable(6),T.normalMapTangentSpace&&a.enable(7),T.clearcoat&&a.enable(8),T.iridescence&&a.enable(9),T.alphaTest&&a.enable(10),T.vertexColors&&a.enable(11),T.vertexAlphas&&a.enable(12),T.vertexUv1s&&a.enable(13),T.vertexUv2s&&a.enable(14),T.vertexUv3s&&a.enable(15),T.vertexTangents&&a.enable(16),T.anisotropy&&a.enable(17),T.alphaHash&&a.enable(18),T.batching&&a.enable(19),T.dispersion&&a.enable(20),T.batchingColor&&a.enable(21),T.gradientMap&&a.enable(22),S.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.reversedDepthBuffer&&a.enable(4),T.skinning&&a.enable(5),T.morphTargets&&a.enable(6),T.morphNormals&&a.enable(7),T.morphColors&&a.enable(8),T.premultipliedAlpha&&a.enable(9),T.shadowMapEnabled&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),T.decodeVideoTextureEmissive&&a.enable(20),T.alphaToCoverage&&a.enable(21),S.push(a.mask)}function y(S){const T=_[S.type];let I;if(T){const F=Rn[T];I=Ed.clone(F.uniforms)}else I=S.uniforms;return I}function b(S,T){let I;for(let F=0,z=h.length;F<z;F++){const H=h[F];if(H.cacheKey===T){I=H,++I.usedTimes;break}}return I===void 0&&(I=new L0(o,T,S,s),h.push(I)),I}function M(S){if(--S.usedTimes===0){const T=h.indexOf(S);h[T]=h[h.length-1],h.pop(),S.destroy()}}function E(S){c.remove(S)}function R(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:y,acquireProgram:b,releaseProgram:M,releaseShaderCache:E,programs:h,dispose:R}}function O0(){let o=new WeakMap;function t(r){return o.has(r)}function e(r){let a=o.get(r);return a===void 0&&(a={},o.set(r,a)),a}function n(r){o.delete(r)}function i(r,a,c){o.get(r)[a]=c}function s(){o=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:s}}function B0(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.material.id!==t.material.id?o.material.id-t.material.id:o.z!==t.z?o.z-t.z:o.id-t.id}function Ll(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.z!==t.z?t.z-o.z:o.id-t.id}function Fl(){const o=[];let t=0;const e=[],n=[],i=[];function s(){t=0,e.length=0,n.length=0,i.length=0}function r(u,d,f,_,g,m){let p=o[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:_,renderOrder:u.renderOrder,z:g,group:m},o[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=_,p.renderOrder=u.renderOrder,p.z=g,p.group=m),t++,p}function a(u,d,f,_,g,m){const p=r(u,d,f,_,g,m);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):e.push(p)}function c(u,d,f,_,g,m){const p=r(u,d,f,_,g,m);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):e.unshift(p)}function l(u,d){e.length>1&&e.sort(u||B0),n.length>1&&n.sort(d||Ll),i.length>1&&i.sort(d||Ll)}function h(){for(let u=t,d=o.length;u<d;u++){const f=o[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:s,push:a,unshift:c,finish:h,sort:l}}function k0(){let o=new WeakMap;function t(n,i){const s=o.get(n);let r;return s===void 0?(r=new Fl,o.set(n,[r])):i>=s.length?(r=new Fl,s.push(r)):r=s[i],r}function e(){o=new WeakMap}return{get:t,dispose:e}}function H0(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new Nt};break;case"SpotLight":e={position:new L,direction:new L,color:new Nt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new Nt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new Nt,groundColor:new Nt};break;case"RectAreaLight":e={color:new Nt,position:new L,halfWidth:new L,halfHeight:new L};break}return o[t.id]=e,e}}}function G0(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Gt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Gt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[t.id]=e,e}}}let V0=0;function W0(o,t){return(t.castShadow?2:0)-(o.castShadow?2:0)+(t.map?1:0)-(o.map?1:0)}function X0(o){const t=new H0,e=G0(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);const i=new L,s=new Xt,r=new Xt;function a(l){let h=0,u=0,d=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let f=0,_=0,g=0,m=0,p=0,x=0,v=0,y=0,b=0,M=0,E=0;l.sort(W0);for(let S=0,T=l.length;S<T;S++){const I=l[S],F=I.color,z=I.intensity,H=I.distance,q=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=F.r*z,u+=F.g*z,d+=F.b*z;else if(I.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(I.sh.coefficients[G],z);E++}else if(I.isDirectionalLight){const G=t.get(I);if(G.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){const O=I.shadow,D=e.get(I);D.shadowIntensity=O.intensity,D.shadowBias=O.bias,D.shadowNormalBias=O.normalBias,D.shadowRadius=O.radius,D.shadowMapSize=O.mapSize,n.directionalShadow[f]=D,n.directionalShadowMap[f]=q,n.directionalShadowMatrix[f]=I.shadow.matrix,x++}n.directional[f]=G,f++}else if(I.isSpotLight){const G=t.get(I);G.position.setFromMatrixPosition(I.matrixWorld),G.color.copy(F).multiplyScalar(z),G.distance=H,G.coneCos=Math.cos(I.angle),G.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),G.decay=I.decay,n.spot[g]=G;const O=I.shadow;if(I.map&&(n.spotLightMap[b]=I.map,b++,O.updateMatrices(I),I.castShadow&&M++),n.spotLightMatrix[g]=O.matrix,I.castShadow){const D=e.get(I);D.shadowIntensity=O.intensity,D.shadowBias=O.bias,D.shadowNormalBias=O.normalBias,D.shadowRadius=O.radius,D.shadowMapSize=O.mapSize,n.spotShadow[g]=D,n.spotShadowMap[g]=q,y++}g++}else if(I.isRectAreaLight){const G=t.get(I);G.color.copy(F).multiplyScalar(z),G.halfWidth.set(I.width*.5,0,0),G.halfHeight.set(0,I.height*.5,0),n.rectArea[m]=G,m++}else if(I.isPointLight){const G=t.get(I);if(G.color.copy(I.color).multiplyScalar(I.intensity),G.distance=I.distance,G.decay=I.decay,I.castShadow){const O=I.shadow,D=e.get(I);D.shadowIntensity=O.intensity,D.shadowBias=O.bias,D.shadowNormalBias=O.normalBias,D.shadowRadius=O.radius,D.shadowMapSize=O.mapSize,D.shadowCameraNear=O.camera.near,D.shadowCameraFar=O.camera.far,n.pointShadow[_]=D,n.pointShadowMap[_]=q,n.pointShadowMatrix[_]=I.shadow.matrix,v++}n.point[_]=G,_++}else if(I.isHemisphereLight){const G=t.get(I);G.skyColor.copy(I.color).multiplyScalar(z),G.groundColor.copy(I.groundColor).multiplyScalar(z),n.hemi[p]=G,p++}}m>0&&(o.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=gt.LTC_FLOAT_1,n.rectAreaLTC2=gt.LTC_FLOAT_2):(n.rectAreaLTC1=gt.LTC_HALF_1,n.rectAreaLTC2=gt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const R=n.hash;(R.directionalLength!==f||R.pointLength!==_||R.spotLength!==g||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==x||R.numPointShadows!==v||R.numSpotShadows!==y||R.numSpotMaps!==b||R.numLightProbes!==E)&&(n.directional.length=f,n.spot.length=g,n.rectArea.length=m,n.point.length=_,n.hemi.length=p,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=y+b-M,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=M,n.numLightProbes=E,R.directionalLength=f,R.pointLength=_,R.spotLength=g,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=x,R.numPointShadows=v,R.numSpotShadows=y,R.numSpotMaps=b,R.numLightProbes=E,n.version=V0++)}function c(l,h){let u=0,d=0,f=0,_=0,g=0;const m=h.matrixWorldInverse;for(let p=0,x=l.length;p<x;p++){const v=l[p];if(v.isDirectionalLight){const y=n.directional[u];y.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(m),u++}else if(v.isSpotLight){const y=n.spot[f];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(m),y.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(m),f++}else if(v.isRectAreaLight){const y=n.rectArea[_];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(m),r.identity(),s.copy(v.matrixWorld),s.premultiply(m),r.extractRotation(s),y.halfWidth.set(v.width*.5,0,0),y.halfHeight.set(0,v.height*.5,0),y.halfWidth.applyMatrix4(r),y.halfHeight.applyMatrix4(r),_++}else if(v.isPointLight){const y=n.point[d];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(m),d++}else if(v.isHemisphereLight){const y=n.hemi[g];y.direction.setFromMatrixPosition(v.matrixWorld),y.direction.transformDirection(m),g++}}}return{setup:a,setupView:c,state:n}}function Ul(o){const t=new X0(o),e=[],n=[];function i(h){l.camera=h,e.length=0,n.length=0}function s(h){e.push(h)}function r(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:a,setupLightsView:c,pushLight:s,pushShadow:r}}function q0(o){let t=new WeakMap;function e(i,s=0){const r=t.get(i);let a;return r===void 0?(a=new Ul(o),t.set(i,[a])):s>=r.length?(a=new Ul(o),r.push(a)):a=r[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const j0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Y0=`uniform sampler2D shadow_pass;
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
}`;function K0(o,t,e){let n=new Qa;const i=new Gt,s=new Gt,r=new se,a=new Vd({depthPacking:Lu}),c=new Wd,l={},h=e.maxTextureSize,u={[Kn]:je,[je]:Kn,[fn]:fn},d=new rn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Gt},radius:{value:4}},vertexShader:j0,fragmentShader:Y0}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const _=new Ue;_.setAttribute("position",new ke(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new Le(_,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Kl;let p=this.type;this.render=function(M,E,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;const S=o.getRenderTarget(),T=o.getActiveCubeFace(),I=o.getActiveMipmapLevel(),F=o.state;F.setBlending(ci),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const z=p!==Gn&&this.type===Gn,H=p===Gn&&this.type!==Gn;for(let q=0,G=M.length;q<G;q++){const O=M[q],D=O.shadow;if(D===void 0){console.warn("THREE.WebGLShadowMap:",O,"has no shadow.");continue}if(D.autoUpdate===!1&&D.needsUpdate===!1)continue;i.copy(D.mapSize);const W=D.getFrameExtents();if(i.multiply(W),s.copy(D.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/W.x),i.x=s.x*W.x,D.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/W.y),i.y=s.y*W.y,D.mapSize.y=s.y)),D.map===null||z===!0||H===!0){const nt=this.type!==Gn?{minFilter:Ye,magFilter:Ye}:{};D.map!==null&&D.map.dispose(),D.map=new Pn(i.x,i.y,nt),D.map.texture.name=O.name+".shadowMap",D.camera.updateProjectionMatrix()}o.setRenderTarget(D.map),o.clear();const Z=D.getViewportCount();for(let nt=0;nt<Z;nt++){const lt=D.getViewport(nt);r.set(s.x*lt.x,s.y*lt.y,s.x*lt.z,s.y*lt.w),F.viewport(r),D.updateMatrices(O,nt),n=D.getFrustum(),y(E,R,D.camera,O,this.type)}D.isPointLightShadow!==!0&&this.type===Gn&&x(D,R),D.needsUpdate=!1}p=this.type,m.needsUpdate=!1,o.setRenderTarget(S,T,I)};function x(M,E){const R=t.update(g);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new Pn(i.x,i.y)),d.uniforms.shadow_pass.value=M.map.texture,d.uniforms.resolution.value=M.mapSize,d.uniforms.radius.value=M.radius,o.setRenderTarget(M.mapPass),o.clear(),o.renderBufferDirect(E,null,R,d,g,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value=M.mapSize,f.uniforms.radius.value=M.radius,o.setRenderTarget(M.map),o.clear(),o.renderBufferDirect(E,null,R,f,g,null)}function v(M,E,R,S){let T=null;const I=R.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(I!==void 0)T=I;else if(T=R.isPointLight===!0?c:a,o.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){const F=T.uuid,z=E.uuid;let H=l[F];H===void 0&&(H={},l[F]=H);let q=H[z];q===void 0&&(q=T.clone(),H[z]=q,E.addEventListener("dispose",b)),T=q}if(T.visible=E.visible,T.wireframe=E.wireframe,S===Gn?T.side=E.shadowSide!==null?E.shadowSide:E.side:T.side=E.shadowSide!==null?E.shadowSide:u[E.side],T.alphaMap=E.alphaMap,T.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,T.map=E.map,T.clipShadows=E.clipShadows,T.clippingPlanes=E.clippingPlanes,T.clipIntersection=E.clipIntersection,T.displacementMap=E.displacementMap,T.displacementScale=E.displacementScale,T.displacementBias=E.displacementBias,T.wireframeLinewidth=E.wireframeLinewidth,T.linewidth=E.linewidth,R.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const F=o.properties.get(T);F.light=R}return T}function y(M,E,R,S,T){if(M.visible===!1)return;if(M.layers.test(E.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&T===Gn)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,M.matrixWorld);const z=t.update(M),H=M.material;if(Array.isArray(H)){const q=z.groups;for(let G=0,O=q.length;G<O;G++){const D=q[G],W=H[D.materialIndex];if(W&&W.visible){const Z=v(M,W,S,T);M.onBeforeShadow(o,M,E,R,z,Z,D),o.renderBufferDirect(R,null,z,Z,M,D),M.onAfterShadow(o,M,E,R,z,Z,D)}}}else if(H.visible){const q=v(M,H,S,T);M.onBeforeShadow(o,M,E,R,z,q,null),o.renderBufferDirect(R,null,z,q,M,null),M.onAfterShadow(o,M,E,R,z,q,null)}}const F=M.children;for(let z=0,H=F.length;z<H;z++)y(F[z],E,R,S,T)}function b(M){M.target.removeEventListener("dispose",b);for(const R in l){const S=l[R],T=M.target.uuid;T in S&&(S[T].dispose(),delete S[T])}}}const $0={[Xo]:qo,[jo]:$o,[Yo]:Zo,[os]:Ko,[qo]:Xo,[$o]:jo,[Zo]:Yo,[Ko]:os};function Z0(o,t){function e(){let U=!1;const dt=new se;let _t=null;const Et=new se(0,0,0,0);return{setMask:function(ot){_t!==ot&&!U&&(o.colorMask(ot,ot,ot,ot),_t=ot)},setLocked:function(ot){U=ot},setClear:function(ot,tt,At,Vt,me){me===!0&&(ot*=Vt,tt*=Vt,At*=Vt),dt.set(ot,tt,At,Vt),Et.equals(dt)===!1&&(o.clearColor(ot,tt,At,Vt),Et.copy(dt))},reset:function(){U=!1,_t=null,Et.set(-1,0,0,0)}}}function n(){let U=!1,dt=!1,_t=null,Et=null,ot=null;return{setReversed:function(tt){if(dt!==tt){const At=t.get("EXT_clip_control");tt?At.clipControlEXT(At.LOWER_LEFT_EXT,At.ZERO_TO_ONE_EXT):At.clipControlEXT(At.LOWER_LEFT_EXT,At.NEGATIVE_ONE_TO_ONE_EXT),dt=tt;const Vt=ot;ot=null,this.setClear(Vt)}},getReversed:function(){return dt},setTest:function(tt){tt?K(o.DEPTH_TEST):ht(o.DEPTH_TEST)},setMask:function(tt){_t!==tt&&!U&&(o.depthMask(tt),_t=tt)},setFunc:function(tt){if(dt&&(tt=$0[tt]),Et!==tt){switch(tt){case Xo:o.depthFunc(o.NEVER);break;case qo:o.depthFunc(o.ALWAYS);break;case jo:o.depthFunc(o.LESS);break;case os:o.depthFunc(o.LEQUAL);break;case Yo:o.depthFunc(o.EQUAL);break;case Ko:o.depthFunc(o.GEQUAL);break;case $o:o.depthFunc(o.GREATER);break;case Zo:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}Et=tt}},setLocked:function(tt){U=tt},setClear:function(tt){ot!==tt&&(dt&&(tt=1-tt),o.clearDepth(tt),ot=tt)},reset:function(){U=!1,_t=null,Et=null,ot=null,dt=!1}}}function i(){let U=!1,dt=null,_t=null,Et=null,ot=null,tt=null,At=null,Vt=null,me=null;return{setTest:function(oe){U||(oe?K(o.STENCIL_TEST):ht(o.STENCIL_TEST))},setMask:function(oe){dt!==oe&&!U&&(o.stencilMask(oe),dt=oe)},setFunc:function(oe,Un,bn){(_t!==oe||Et!==Un||ot!==bn)&&(o.stencilFunc(oe,Un,bn),_t=oe,Et=Un,ot=bn)},setOp:function(oe,Un,bn){(tt!==oe||At!==Un||Vt!==bn)&&(o.stencilOp(oe,Un,bn),tt=oe,At=Un,Vt=bn)},setLocked:function(oe){U=oe},setClear:function(oe){me!==oe&&(o.clearStencil(oe),me=oe)},reset:function(){U=!1,dt=null,_t=null,Et=null,ot=null,tt=null,At=null,Vt=null,me=null}}}const s=new e,r=new n,a=new i,c=new WeakMap,l=new WeakMap;let h={},u={},d=new WeakMap,f=[],_=null,g=!1,m=null,p=null,x=null,v=null,y=null,b=null,M=null,E=new Nt(0,0,0),R=0,S=!1,T=null,I=null,F=null,z=null,H=null;const q=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,O=0;const D=o.getParameter(o.VERSION);D.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(D)[1]),G=O>=1):D.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(D)[1]),G=O>=2);let W=null,Z={};const nt=o.getParameter(o.SCISSOR_BOX),lt=o.getParameter(o.VIEWPORT),et=new se().fromArray(nt),rt=new se().fromArray(lt);function ft(U,dt,_t,Et){const ot=new Uint8Array(4),tt=o.createTexture();o.bindTexture(U,tt),o.texParameteri(U,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(U,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let At=0;At<_t;At++)U===o.TEXTURE_3D||U===o.TEXTURE_2D_ARRAY?o.texImage3D(dt,0,o.RGBA,1,1,Et,0,o.RGBA,o.UNSIGNED_BYTE,ot):o.texImage2D(dt+At,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,ot);return tt}const X={};X[o.TEXTURE_2D]=ft(o.TEXTURE_2D,o.TEXTURE_2D,1),X[o.TEXTURE_CUBE_MAP]=ft(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[o.TEXTURE_2D_ARRAY]=ft(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),X[o.TEXTURE_3D]=ft(o.TEXTURE_3D,o.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),a.setClear(0),K(o.DEPTH_TEST),r.setFunc(os),Lt(!1),wt(vc),K(o.CULL_FACE),ee(ci);function K(U){h[U]!==!0&&(o.enable(U),h[U]=!0)}function ht(U){h[U]!==!1&&(o.disable(U),h[U]=!1)}function mt(U,dt){return u[U]!==dt?(o.bindFramebuffer(U,dt),u[U]=dt,U===o.DRAW_FRAMEBUFFER&&(u[o.FRAMEBUFFER]=dt),U===o.FRAMEBUFFER&&(u[o.DRAW_FRAMEBUFFER]=dt),!0):!1}function ct(U,dt){let _t=f,Et=!1;if(U){_t=d.get(dt),_t===void 0&&(_t=[],d.set(dt,_t));const ot=U.textures;if(_t.length!==ot.length||_t[0]!==o.COLOR_ATTACHMENT0){for(let tt=0,At=ot.length;tt<At;tt++)_t[tt]=o.COLOR_ATTACHMENT0+tt;_t.length=ot.length,Et=!0}}else _t[0]!==o.BACK&&(_t[0]=o.BACK,Et=!0);Et&&o.drawBuffers(_t)}function Tt(U){return _!==U?(o.useProgram(U),_=U,!0):!1}const re={[Ei]:o.FUNC_ADD,[tu]:o.FUNC_SUBTRACT,[eu]:o.FUNC_REVERSE_SUBTRACT};re[nu]=o.MIN,re[iu]=o.MAX;const P={[su]:o.ZERO,[ru]:o.ONE,[ou]:o.SRC_COLOR,[Vo]:o.SRC_ALPHA,[du]:o.SRC_ALPHA_SATURATE,[hu]:o.DST_COLOR,[cu]:o.DST_ALPHA,[au]:o.ONE_MINUS_SRC_COLOR,[Wo]:o.ONE_MINUS_SRC_ALPHA,[uu]:o.ONE_MINUS_DST_COLOR,[lu]:o.ONE_MINUS_DST_ALPHA,[fu]:o.CONSTANT_COLOR,[pu]:o.ONE_MINUS_CONSTANT_COLOR,[mu]:o.CONSTANT_ALPHA,[_u]:o.ONE_MINUS_CONSTANT_ALPHA};function ee(U,dt,_t,Et,ot,tt,At,Vt,me,oe){if(U===ci){g===!0&&(ht(o.BLEND),g=!1);return}if(g===!1&&(K(o.BLEND),g=!0),U!==Qh){if(U!==m||oe!==S){if((p!==Ei||y!==Ei)&&(o.blendEquation(o.FUNC_ADD),p=Ei,y=Ei),oe)switch(U){case ns:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Mc:o.blendFunc(o.ONE,o.ONE);break;case Tc:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case Sc:o.blendFuncSeparate(o.DST_COLOR,o.ONE_MINUS_SRC_ALPHA,o.ZERO,o.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case ns:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Mc:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE,o.ONE,o.ONE);break;case Tc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Sc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}x=null,v=null,b=null,M=null,E.set(0,0,0),R=0,m=U,S=oe}return}ot=ot||dt,tt=tt||_t,At=At||Et,(dt!==p||ot!==y)&&(o.blendEquationSeparate(re[dt],re[ot]),p=dt,y=ot),(_t!==x||Et!==v||tt!==b||At!==M)&&(o.blendFuncSeparate(P[_t],P[Et],P[tt],P[At]),x=_t,v=Et,b=tt,M=At),(Vt.equals(E)===!1||me!==R)&&(o.blendColor(Vt.r,Vt.g,Vt.b,me),E.copy(Vt),R=me),m=U,S=!1}function zt(U,dt){U.side===fn?ht(o.CULL_FACE):K(o.CULL_FACE);let _t=U.side===je;dt&&(_t=!_t),Lt(_t),U.blending===ns&&U.transparent===!1?ee(ci):ee(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),r.setFunc(U.depthFunc),r.setTest(U.depthTest),r.setMask(U.depthWrite),s.setMask(U.colorWrite);const Et=U.stencilWrite;a.setTest(Et),Et&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Rt(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?K(o.SAMPLE_ALPHA_TO_COVERAGE):ht(o.SAMPLE_ALPHA_TO_COVERAGE)}function Lt(U){T!==U&&(U?o.frontFace(o.CW):o.frontFace(o.CCW),T=U)}function wt(U){U!==Zh?(K(o.CULL_FACE),U!==I&&(U===vc?o.cullFace(o.BACK):U===Jh?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):ht(o.CULL_FACE),I=U}function ce(U){U!==F&&(G&&o.lineWidth(U),F=U)}function Rt(U,dt,_t){U?(K(o.POLYGON_OFFSET_FILL),(z!==dt||H!==_t)&&(o.polygonOffset(dt,_t),z=dt,H=_t)):ht(o.POLYGON_OFFSET_FILL)}function Yt(U){U?K(o.SCISSOR_TEST):ht(o.SCISSOR_TEST)}function Ie(U){U===void 0&&(U=o.TEXTURE0+q-1),W!==U&&(o.activeTexture(U),W=U)}function Se(U,dt,_t){_t===void 0&&(W===null?_t=o.TEXTURE0+q-1:_t=W);let Et=Z[_t];Et===void 0&&(Et={type:void 0,texture:void 0},Z[_t]=Et),(Et.type!==U||Et.texture!==dt)&&(W!==_t&&(o.activeTexture(_t),W=_t),o.bindTexture(U,dt||X[U]),Et.type=U,Et.texture=dt)}function C(){const U=Z[W];U!==void 0&&U.type!==void 0&&(o.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function w(){try{o.compressedTexImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function V(){try{o.compressedTexImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Q(){try{o.texSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function st(){try{o.texSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $(){try{o.compressedTexSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Dt(){try{o.compressedTexSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function pt(){try{o.texStorage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ct(){try{o.texStorage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function It(){try{o.texImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ut(){try{o.texImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function vt(U){et.equals(U)===!1&&(o.scissor(U.x,U.y,U.z,U.w),et.copy(U))}function Bt(U){rt.equals(U)===!1&&(o.viewport(U.x,U.y,U.z,U.w),rt.copy(U))}function Pt(U,dt){let _t=l.get(dt);_t===void 0&&(_t=new WeakMap,l.set(dt,_t));let Et=_t.get(U);Et===void 0&&(Et=o.getUniformBlockIndex(dt,U.name),_t.set(U,Et))}function xt(U,dt){const Et=l.get(dt).get(U);c.get(dt)!==Et&&(o.uniformBlockBinding(dt,Et,U.__bindingPointIndex),c.set(dt,Et))}function qt(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.blendColor(0,0,0,0),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),r.setReversed(!1),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),h={},W=null,Z={},u={},d=new WeakMap,f=[],_=null,g=!1,m=null,p=null,x=null,v=null,y=null,b=null,M=null,E=new Nt(0,0,0),R=0,S=!1,T=null,I=null,F=null,z=null,H=null,et.set(0,0,o.canvas.width,o.canvas.height),rt.set(0,0,o.canvas.width,o.canvas.height),s.reset(),r.reset(),a.reset()}return{buffers:{color:s,depth:r,stencil:a},enable:K,disable:ht,bindFramebuffer:mt,drawBuffers:ct,useProgram:Tt,setBlending:ee,setMaterial:zt,setFlipSided:Lt,setCullFace:wt,setLineWidth:ce,setPolygonOffset:Rt,setScissorTest:Yt,activeTexture:Ie,bindTexture:Se,unbindTexture:C,compressedTexImage2D:w,compressedTexImage3D:V,texImage2D:It,texImage3D:ut,updateUBOMapping:Pt,uniformBlockBinding:xt,texStorage2D:pt,texStorage3D:Ct,texSubImage2D:Q,texSubImage3D:st,compressedTexSubImage2D:$,compressedTexSubImage3D:Dt,scissor:vt,viewport:Bt,reset:qt}}function J0(o,t,e,n,i,s,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Gt,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(C,w){return f?new OffscreenCanvas(C,w):Hs("canvas")}function g(C,w,V){let Q=1;const st=Se(C);if((st.width>V||st.height>V)&&(Q=V/Math.max(st.width,st.height)),Q<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const $=Math.floor(Q*st.width),Dt=Math.floor(Q*st.height);u===void 0&&(u=_($,Dt));const pt=w?_($,Dt):u;return pt.width=$,pt.height=Dt,pt.getContext("2d").drawImage(C,0,0,$,Dt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+$+"x"+Dt+")."),pt}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),C;return C}function m(C){return C.generateMipmaps}function p(C){o.generateMipmap(C)}function x(C){return C.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?o.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function v(C,w,V,Q,st=!1){if(C!==null){if(o[C]!==void 0)return o[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let $=w;if(w===o.RED&&(V===o.FLOAT&&($=o.R32F),V===o.HALF_FLOAT&&($=o.R16F),V===o.UNSIGNED_BYTE&&($=o.R8)),w===o.RED_INTEGER&&(V===o.UNSIGNED_BYTE&&($=o.R8UI),V===o.UNSIGNED_SHORT&&($=o.R16UI),V===o.UNSIGNED_INT&&($=o.R32UI),V===o.BYTE&&($=o.R8I),V===o.SHORT&&($=o.R16I),V===o.INT&&($=o.R32I)),w===o.RG&&(V===o.FLOAT&&($=o.RG32F),V===o.HALF_FLOAT&&($=o.RG16F),V===o.UNSIGNED_BYTE&&($=o.RG8)),w===o.RG_INTEGER&&(V===o.UNSIGNED_BYTE&&($=o.RG8UI),V===o.UNSIGNED_SHORT&&($=o.RG16UI),V===o.UNSIGNED_INT&&($=o.RG32UI),V===o.BYTE&&($=o.RG8I),V===o.SHORT&&($=o.RG16I),V===o.INT&&($=o.RG32I)),w===o.RGB_INTEGER&&(V===o.UNSIGNED_BYTE&&($=o.RGB8UI),V===o.UNSIGNED_SHORT&&($=o.RGB16UI),V===o.UNSIGNED_INT&&($=o.RGB32UI),V===o.BYTE&&($=o.RGB8I),V===o.SHORT&&($=o.RGB16I),V===o.INT&&($=o.RGB32I)),w===o.RGBA_INTEGER&&(V===o.UNSIGNED_BYTE&&($=o.RGBA8UI),V===o.UNSIGNED_SHORT&&($=o.RGBA16UI),V===o.UNSIGNED_INT&&($=o.RGBA32UI),V===o.BYTE&&($=o.RGBA8I),V===o.SHORT&&($=o.RGBA16I),V===o.INT&&($=o.RGBA32I)),w===o.RGB&&(V===o.UNSIGNED_INT_5_9_9_9_REV&&($=o.RGB9_E5),V===o.UNSIGNED_INT_10F_11F_11F_REV&&($=o.R11F_G11F_B10F)),w===o.RGBA){const Dt=st?Or:te.getTransfer(Q);V===o.FLOAT&&($=o.RGBA32F),V===o.HALF_FLOAT&&($=o.RGBA16F),V===o.UNSIGNED_BYTE&&($=Dt===ue?o.SRGB8_ALPHA8:o.RGBA8),V===o.UNSIGNED_SHORT_4_4_4_4&&($=o.RGBA4),V===o.UNSIGNED_SHORT_5_5_5_1&&($=o.RGB5_A1)}return($===o.R16F||$===o.R32F||$===o.RG16F||$===o.RG32F||$===o.RGBA16F||$===o.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function y(C,w){let V;return C?w===null||w===Ci||w===Ns?V=o.DEPTH24_STENCIL8:w===pn?V=o.DEPTH32F_STENCIL8:w===Us&&(V=o.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Ci||w===Ns?V=o.DEPTH_COMPONENT24:w===pn?V=o.DEPTH_COMPONENT32F:w===Us&&(V=o.DEPTH_COMPONENT16),V}function b(C,w){return m(C)===!0||C.isFramebufferTexture&&C.minFilter!==Ye&&C.minFilter!==Xe?Math.log2(Math.max(w.width,w.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?w.mipmaps.length:1}function M(C){const w=C.target;w.removeEventListener("dispose",M),R(w),w.isVideoTexture&&h.delete(w)}function E(C){const w=C.target;w.removeEventListener("dispose",E),T(w)}function R(C){const w=n.get(C);if(w.__webglInit===void 0)return;const V=C.source,Q=d.get(V);if(Q){const st=Q[w.__cacheKey];st.usedTimes--,st.usedTimes===0&&S(C),Object.keys(Q).length===0&&d.delete(V)}n.remove(C)}function S(C){const w=n.get(C);o.deleteTexture(w.__webglTexture);const V=C.source,Q=d.get(V);delete Q[w.__cacheKey],r.memory.textures--}function T(C){const w=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(w.__webglFramebuffer[Q]))for(let st=0;st<w.__webglFramebuffer[Q].length;st++)o.deleteFramebuffer(w.__webglFramebuffer[Q][st]);else o.deleteFramebuffer(w.__webglFramebuffer[Q]);w.__webglDepthbuffer&&o.deleteRenderbuffer(w.__webglDepthbuffer[Q])}else{if(Array.isArray(w.__webglFramebuffer))for(let Q=0;Q<w.__webglFramebuffer.length;Q++)o.deleteFramebuffer(w.__webglFramebuffer[Q]);else o.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&o.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&o.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let Q=0;Q<w.__webglColorRenderbuffer.length;Q++)w.__webglColorRenderbuffer[Q]&&o.deleteRenderbuffer(w.__webglColorRenderbuffer[Q]);w.__webglDepthRenderbuffer&&o.deleteRenderbuffer(w.__webglDepthRenderbuffer)}const V=C.textures;for(let Q=0,st=V.length;Q<st;Q++){const $=n.get(V[Q]);$.__webglTexture&&(o.deleteTexture($.__webglTexture),r.memory.textures--),n.remove(V[Q])}n.remove(C)}let I=0;function F(){I=0}function z(){const C=I;return C>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+i.maxTextures),I+=1,C}function H(C){const w=[];return w.push(C.wrapS),w.push(C.wrapT),w.push(C.wrapR||0),w.push(C.magFilter),w.push(C.minFilter),w.push(C.anisotropy),w.push(C.internalFormat),w.push(C.format),w.push(C.type),w.push(C.generateMipmaps),w.push(C.premultiplyAlpha),w.push(C.flipY),w.push(C.unpackAlignment),w.push(C.colorSpace),w.join()}function q(C,w){const V=n.get(C);if(C.isVideoTexture&&Yt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&V.__version!==C.version){const Q=C.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(V,C,w);return}}else C.isExternalTexture&&(V.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(o.TEXTURE_2D,V.__webglTexture,o.TEXTURE0+w)}function G(C,w){const V=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&V.__version!==C.version){X(V,C,w);return}e.bindTexture(o.TEXTURE_2D_ARRAY,V.__webglTexture,o.TEXTURE0+w)}function O(C,w){const V=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&V.__version!==C.version){X(V,C,w);return}e.bindTexture(o.TEXTURE_3D,V.__webglTexture,o.TEXTURE0+w)}function D(C,w){const V=n.get(C);if(C.version>0&&V.__version!==C.version){K(V,C,w);return}e.bindTexture(o.TEXTURE_CUBE_MAP,V.__webglTexture,o.TEXTURE0+w)}const W={[Ri]:o.REPEAT,[ai]:o.CLAMP_TO_EDGE,[Nr]:o.MIRRORED_REPEAT},Z={[Ye]:o.NEAREST,[Jl]:o.NEAREST_MIPMAP_NEAREST,[Is]:o.NEAREST_MIPMAP_LINEAR,[Xe]:o.LINEAR,[Cr]:o.LINEAR_MIPMAP_NEAREST,[Cn]:o.LINEAR_MIPMAP_LINEAR},nt={[Uu]:o.NEVER,[Hu]:o.ALWAYS,[Nu]:o.LESS,[ah]:o.LEQUAL,[zu]:o.EQUAL,[ku]:o.GEQUAL,[Ou]:o.GREATER,[Bu]:o.NOTEQUAL};function lt(C,w){if(w.type===pn&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===Xe||w.magFilter===Cr||w.magFilter===Is||w.magFilter===Cn||w.minFilter===Xe||w.minFilter===Cr||w.minFilter===Is||w.minFilter===Cn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),o.texParameteri(C,o.TEXTURE_WRAP_S,W[w.wrapS]),o.texParameteri(C,o.TEXTURE_WRAP_T,W[w.wrapT]),(C===o.TEXTURE_3D||C===o.TEXTURE_2D_ARRAY)&&o.texParameteri(C,o.TEXTURE_WRAP_R,W[w.wrapR]),o.texParameteri(C,o.TEXTURE_MAG_FILTER,Z[w.magFilter]),o.texParameteri(C,o.TEXTURE_MIN_FILTER,Z[w.minFilter]),w.compareFunction&&(o.texParameteri(C,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(C,o.TEXTURE_COMPARE_FUNC,nt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Ye||w.minFilter!==Is&&w.minFilter!==Cn||w.type===pn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){const V=t.get("EXT_texture_filter_anisotropic");o.texParameterf(C,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,i.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function et(C,w){let V=!1;C.__webglInit===void 0&&(C.__webglInit=!0,w.addEventListener("dispose",M));const Q=w.source;let st=d.get(Q);st===void 0&&(st={},d.set(Q,st));const $=H(w);if($!==C.__cacheKey){st[$]===void 0&&(st[$]={texture:o.createTexture(),usedTimes:0},r.memory.textures++,V=!0),st[$].usedTimes++;const Dt=st[C.__cacheKey];Dt!==void 0&&(st[C.__cacheKey].usedTimes--,Dt.usedTimes===0&&S(w)),C.__cacheKey=$,C.__webglTexture=st[$].texture}return V}function rt(C,w,V){return Math.floor(Math.floor(C/V)/w)}function ft(C,w,V,Q){const $=C.updateRanges;if($.length===0)e.texSubImage2D(o.TEXTURE_2D,0,0,0,w.width,w.height,V,Q,w.data);else{$.sort((ut,vt)=>ut.start-vt.start);let Dt=0;for(let ut=1;ut<$.length;ut++){const vt=$[Dt],Bt=$[ut],Pt=vt.start+vt.count,xt=rt(Bt.start,w.width,4),qt=rt(vt.start,w.width,4);Bt.start<=Pt+1&&xt===qt&&rt(Bt.start+Bt.count-1,w.width,4)===xt?vt.count=Math.max(vt.count,Bt.start+Bt.count-vt.start):(++Dt,$[Dt]=Bt)}$.length=Dt+1;const pt=o.getParameter(o.UNPACK_ROW_LENGTH),Ct=o.getParameter(o.UNPACK_SKIP_PIXELS),It=o.getParameter(o.UNPACK_SKIP_ROWS);o.pixelStorei(o.UNPACK_ROW_LENGTH,w.width);for(let ut=0,vt=$.length;ut<vt;ut++){const Bt=$[ut],Pt=Math.floor(Bt.start/4),xt=Math.ceil(Bt.count/4),qt=Pt%w.width,U=Math.floor(Pt/w.width),dt=xt,_t=1;o.pixelStorei(o.UNPACK_SKIP_PIXELS,qt),o.pixelStorei(o.UNPACK_SKIP_ROWS,U),e.texSubImage2D(o.TEXTURE_2D,0,qt,U,dt,_t,V,Q,w.data)}C.clearUpdateRanges(),o.pixelStorei(o.UNPACK_ROW_LENGTH,pt),o.pixelStorei(o.UNPACK_SKIP_PIXELS,Ct),o.pixelStorei(o.UNPACK_SKIP_ROWS,It)}}function X(C,w,V){let Q=o.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(Q=o.TEXTURE_2D_ARRAY),w.isData3DTexture&&(Q=o.TEXTURE_3D);const st=et(C,w),$=w.source;e.bindTexture(Q,C.__webglTexture,o.TEXTURE0+V);const Dt=n.get($);if($.version!==Dt.__version||st===!0){e.activeTexture(o.TEXTURE0+V);const pt=te.getPrimaries(te.workingColorSpace),Ct=w.colorSpace===oi?null:te.getPrimaries(w.colorSpace),It=w.colorSpace===oi||pt===Ct?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,w.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,w.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,It);let ut=g(w.image,!1,i.maxTextureSize);ut=Ie(w,ut);const vt=s.convert(w.format,w.colorSpace),Bt=s.convert(w.type);let Pt=v(w.internalFormat,vt,Bt,w.colorSpace,w.isVideoTexture);lt(Q,w);let xt;const qt=w.mipmaps,U=w.isVideoTexture!==!0,dt=Dt.__version===void 0||st===!0,_t=$.dataReady,Et=b(w,ut);if(w.isDepthTexture)Pt=y(w.format===Os,w.type),dt&&(U?e.texStorage2D(o.TEXTURE_2D,1,Pt,ut.width,ut.height):e.texImage2D(o.TEXTURE_2D,0,Pt,ut.width,ut.height,0,vt,Bt,null));else if(w.isDataTexture)if(qt.length>0){U&&dt&&e.texStorage2D(o.TEXTURE_2D,Et,Pt,qt[0].width,qt[0].height);for(let ot=0,tt=qt.length;ot<tt;ot++)xt=qt[ot],U?_t&&e.texSubImage2D(o.TEXTURE_2D,ot,0,0,xt.width,xt.height,vt,Bt,xt.data):e.texImage2D(o.TEXTURE_2D,ot,Pt,xt.width,xt.height,0,vt,Bt,xt.data);w.generateMipmaps=!1}else U?(dt&&e.texStorage2D(o.TEXTURE_2D,Et,Pt,ut.width,ut.height),_t&&ft(w,ut,vt,Bt)):e.texImage2D(o.TEXTURE_2D,0,Pt,ut.width,ut.height,0,vt,Bt,ut.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){U&&dt&&e.texStorage3D(o.TEXTURE_2D_ARRAY,Et,Pt,qt[0].width,qt[0].height,ut.depth);for(let ot=0,tt=qt.length;ot<tt;ot++)if(xt=qt[ot],w.format!==nn)if(vt!==null)if(U){if(_t)if(w.layerUpdates.size>0){const At=ul(xt.width,xt.height,w.format,w.type);for(const Vt of w.layerUpdates){const me=xt.data.subarray(Vt*At/xt.data.BYTES_PER_ELEMENT,(Vt+1)*At/xt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,ot,0,0,Vt,xt.width,xt.height,1,vt,me)}w.clearLayerUpdates()}else e.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,ot,0,0,0,xt.width,xt.height,ut.depth,vt,xt.data)}else e.compressedTexImage3D(o.TEXTURE_2D_ARRAY,ot,Pt,xt.width,xt.height,ut.depth,0,xt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else U?_t&&e.texSubImage3D(o.TEXTURE_2D_ARRAY,ot,0,0,0,xt.width,xt.height,ut.depth,vt,Bt,xt.data):e.texImage3D(o.TEXTURE_2D_ARRAY,ot,Pt,xt.width,xt.height,ut.depth,0,vt,Bt,xt.data)}else{U&&dt&&e.texStorage2D(o.TEXTURE_2D,Et,Pt,qt[0].width,qt[0].height);for(let ot=0,tt=qt.length;ot<tt;ot++)xt=qt[ot],w.format!==nn?vt!==null?U?_t&&e.compressedTexSubImage2D(o.TEXTURE_2D,ot,0,0,xt.width,xt.height,vt,xt.data):e.compressedTexImage2D(o.TEXTURE_2D,ot,Pt,xt.width,xt.height,0,xt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):U?_t&&e.texSubImage2D(o.TEXTURE_2D,ot,0,0,xt.width,xt.height,vt,Bt,xt.data):e.texImage2D(o.TEXTURE_2D,ot,Pt,xt.width,xt.height,0,vt,Bt,xt.data)}else if(w.isDataArrayTexture)if(U){if(dt&&e.texStorage3D(o.TEXTURE_2D_ARRAY,Et,Pt,ut.width,ut.height,ut.depth),_t)if(w.layerUpdates.size>0){const ot=ul(ut.width,ut.height,w.format,w.type);for(const tt of w.layerUpdates){const At=ut.data.subarray(tt*ot/ut.data.BYTES_PER_ELEMENT,(tt+1)*ot/ut.data.BYTES_PER_ELEMENT);e.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,tt,ut.width,ut.height,1,vt,Bt,At)}w.clearLayerUpdates()}else e.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,ut.width,ut.height,ut.depth,vt,Bt,ut.data)}else e.texImage3D(o.TEXTURE_2D_ARRAY,0,Pt,ut.width,ut.height,ut.depth,0,vt,Bt,ut.data);else if(w.isData3DTexture)U?(dt&&e.texStorage3D(o.TEXTURE_3D,Et,Pt,ut.width,ut.height,ut.depth),_t&&e.texSubImage3D(o.TEXTURE_3D,0,0,0,0,ut.width,ut.height,ut.depth,vt,Bt,ut.data)):e.texImage3D(o.TEXTURE_3D,0,Pt,ut.width,ut.height,ut.depth,0,vt,Bt,ut.data);else if(w.isFramebufferTexture){if(dt)if(U)e.texStorage2D(o.TEXTURE_2D,Et,Pt,ut.width,ut.height);else{let ot=ut.width,tt=ut.height;for(let At=0;At<Et;At++)e.texImage2D(o.TEXTURE_2D,At,Pt,ot,tt,0,vt,Bt,null),ot>>=1,tt>>=1}}else if(qt.length>0){if(U&&dt){const ot=Se(qt[0]);e.texStorage2D(o.TEXTURE_2D,Et,Pt,ot.width,ot.height)}for(let ot=0,tt=qt.length;ot<tt;ot++)xt=qt[ot],U?_t&&e.texSubImage2D(o.TEXTURE_2D,ot,0,0,vt,Bt,xt):e.texImage2D(o.TEXTURE_2D,ot,Pt,vt,Bt,xt);w.generateMipmaps=!1}else if(U){if(dt){const ot=Se(ut);e.texStorage2D(o.TEXTURE_2D,Et,Pt,ot.width,ot.height)}_t&&e.texSubImage2D(o.TEXTURE_2D,0,0,0,vt,Bt,ut)}else e.texImage2D(o.TEXTURE_2D,0,Pt,vt,Bt,ut);m(w)&&p(Q),Dt.__version=$.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function K(C,w,V){if(w.image.length!==6)return;const Q=et(C,w),st=w.source;e.bindTexture(o.TEXTURE_CUBE_MAP,C.__webglTexture,o.TEXTURE0+V);const $=n.get(st);if(st.version!==$.__version||Q===!0){e.activeTexture(o.TEXTURE0+V);const Dt=te.getPrimaries(te.workingColorSpace),pt=w.colorSpace===oi?null:te.getPrimaries(w.colorSpace),Ct=w.colorSpace===oi||Dt===pt?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,w.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,w.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ct);const It=w.isCompressedTexture||w.image[0].isCompressedTexture,ut=w.image[0]&&w.image[0].isDataTexture,vt=[];for(let tt=0;tt<6;tt++)!It&&!ut?vt[tt]=g(w.image[tt],!0,i.maxCubemapSize):vt[tt]=ut?w.image[tt].image:w.image[tt],vt[tt]=Ie(w,vt[tt]);const Bt=vt[0],Pt=s.convert(w.format,w.colorSpace),xt=s.convert(w.type),qt=v(w.internalFormat,Pt,xt,w.colorSpace),U=w.isVideoTexture!==!0,dt=$.__version===void 0||Q===!0,_t=st.dataReady;let Et=b(w,Bt);lt(o.TEXTURE_CUBE_MAP,w);let ot;if(It){U&&dt&&e.texStorage2D(o.TEXTURE_CUBE_MAP,Et,qt,Bt.width,Bt.height);for(let tt=0;tt<6;tt++){ot=vt[tt].mipmaps;for(let At=0;At<ot.length;At++){const Vt=ot[At];w.format!==nn?Pt!==null?U?_t&&e.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,At,0,0,Vt.width,Vt.height,Pt,Vt.data):e.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,At,qt,Vt.width,Vt.height,0,Vt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):U?_t&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,At,0,0,Vt.width,Vt.height,Pt,xt,Vt.data):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,At,qt,Vt.width,Vt.height,0,Pt,xt,Vt.data)}}}else{if(ot=w.mipmaps,U&&dt){ot.length>0&&Et++;const tt=Se(vt[0]);e.texStorage2D(o.TEXTURE_CUBE_MAP,Et,qt,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(ut){U?_t&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,vt[tt].width,vt[tt].height,Pt,xt,vt[tt].data):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,qt,vt[tt].width,vt[tt].height,0,Pt,xt,vt[tt].data);for(let At=0;At<ot.length;At++){const me=ot[At].image[tt].image;U?_t&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,At+1,0,0,me.width,me.height,Pt,xt,me.data):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,At+1,qt,me.width,me.height,0,Pt,xt,me.data)}}else{U?_t&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,Pt,xt,vt[tt]):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,qt,Pt,xt,vt[tt]);for(let At=0;At<ot.length;At++){const Vt=ot[At];U?_t&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,At+1,0,0,Pt,xt,Vt.image[tt]):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,At+1,qt,Pt,xt,Vt.image[tt])}}}m(w)&&p(o.TEXTURE_CUBE_MAP),$.__version=st.version,w.onUpdate&&w.onUpdate(w)}C.__version=w.version}function ht(C,w,V,Q,st,$){const Dt=s.convert(V.format,V.colorSpace),pt=s.convert(V.type),Ct=v(V.internalFormat,Dt,pt,V.colorSpace),It=n.get(w),ut=n.get(V);if(ut.__renderTarget=w,!It.__hasExternalTextures){const vt=Math.max(1,w.width>>$),Bt=Math.max(1,w.height>>$);st===o.TEXTURE_3D||st===o.TEXTURE_2D_ARRAY?e.texImage3D(st,$,Ct,vt,Bt,w.depth,0,Dt,pt,null):e.texImage2D(st,$,Ct,vt,Bt,0,Dt,pt,null)}e.bindFramebuffer(o.FRAMEBUFFER,C),Rt(w)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Q,st,ut.__webglTexture,0,ce(w)):(st===o.TEXTURE_2D||st>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,Q,st,ut.__webglTexture,$),e.bindFramebuffer(o.FRAMEBUFFER,null)}function mt(C,w,V){if(o.bindRenderbuffer(o.RENDERBUFFER,C),w.depthBuffer){const Q=w.depthTexture,st=Q&&Q.isDepthTexture?Q.type:null,$=y(w.stencilBuffer,st),Dt=w.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,pt=ce(w);Rt(w)?a.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,pt,$,w.width,w.height):V?o.renderbufferStorageMultisample(o.RENDERBUFFER,pt,$,w.width,w.height):o.renderbufferStorage(o.RENDERBUFFER,$,w.width,w.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,Dt,o.RENDERBUFFER,C)}else{const Q=w.textures;for(let st=0;st<Q.length;st++){const $=Q[st],Dt=s.convert($.format,$.colorSpace),pt=s.convert($.type),Ct=v($.internalFormat,Dt,pt,$.colorSpace),It=ce(w);V&&Rt(w)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,It,Ct,w.width,w.height):Rt(w)?a.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,It,Ct,w.width,w.height):o.renderbufferStorage(o.RENDERBUFFER,Ct,w.width,w.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function ct(C,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(o.FRAMEBUFFER,C),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Q=n.get(w.depthTexture);Q.__renderTarget=w,(!Q.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),q(w.depthTexture,0);const st=Q.__webglTexture,$=ce(w);if(w.depthTexture.format===zs)Rt(w)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,st,0,$):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,st,0);else if(w.depthTexture.format===Os)Rt(w)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,st,0,$):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,st,0);else throw new Error("Unknown depthTexture format")}function Tt(C){const w=n.get(C),V=C.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==C.depthTexture){const Q=C.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),Q){const st=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,Q.removeEventListener("dispose",st)};Q.addEventListener("dispose",st),w.__depthDisposeCallback=st}w.__boundDepthTexture=Q}if(C.depthTexture&&!w.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");const Q=C.texture.mipmaps;Q&&Q.length>0?ct(w.__webglFramebuffer[0],C):ct(w.__webglFramebuffer,C)}else if(V){w.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(e.bindFramebuffer(o.FRAMEBUFFER,w.__webglFramebuffer[Q]),w.__webglDepthbuffer[Q]===void 0)w.__webglDepthbuffer[Q]=o.createRenderbuffer(),mt(w.__webglDepthbuffer[Q],C,!1);else{const st=C.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,$=w.__webglDepthbuffer[Q];o.bindRenderbuffer(o.RENDERBUFFER,$),o.framebufferRenderbuffer(o.FRAMEBUFFER,st,o.RENDERBUFFER,$)}}else{const Q=C.texture.mipmaps;if(Q&&Q.length>0?e.bindFramebuffer(o.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(o.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=o.createRenderbuffer(),mt(w.__webglDepthbuffer,C,!1);else{const st=C.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,$=w.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,$),o.framebufferRenderbuffer(o.FRAMEBUFFER,st,o.RENDERBUFFER,$)}}e.bindFramebuffer(o.FRAMEBUFFER,null)}function re(C,w,V){const Q=n.get(C);w!==void 0&&ht(Q.__webglFramebuffer,C,C.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),V!==void 0&&Tt(C)}function P(C){const w=C.texture,V=n.get(C),Q=n.get(w);C.addEventListener("dispose",E);const st=C.textures,$=C.isWebGLCubeRenderTarget===!0,Dt=st.length>1;if(Dt||(Q.__webglTexture===void 0&&(Q.__webglTexture=o.createTexture()),Q.__version=w.version,r.memory.textures++),$){V.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(w.mipmaps&&w.mipmaps.length>0){V.__webglFramebuffer[pt]=[];for(let Ct=0;Ct<w.mipmaps.length;Ct++)V.__webglFramebuffer[pt][Ct]=o.createFramebuffer()}else V.__webglFramebuffer[pt]=o.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){V.__webglFramebuffer=[];for(let pt=0;pt<w.mipmaps.length;pt++)V.__webglFramebuffer[pt]=o.createFramebuffer()}else V.__webglFramebuffer=o.createFramebuffer();if(Dt)for(let pt=0,Ct=st.length;pt<Ct;pt++){const It=n.get(st[pt]);It.__webglTexture===void 0&&(It.__webglTexture=o.createTexture(),r.memory.textures++)}if(C.samples>0&&Rt(C)===!1){V.__webglMultisampledFramebuffer=o.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(o.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let pt=0;pt<st.length;pt++){const Ct=st[pt];V.__webglColorRenderbuffer[pt]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,V.__webglColorRenderbuffer[pt]);const It=s.convert(Ct.format,Ct.colorSpace),ut=s.convert(Ct.type),vt=v(Ct.internalFormat,It,ut,Ct.colorSpace,C.isXRRenderTarget===!0),Bt=ce(C);o.renderbufferStorageMultisample(o.RENDERBUFFER,Bt,vt,C.width,C.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+pt,o.RENDERBUFFER,V.__webglColorRenderbuffer[pt])}o.bindRenderbuffer(o.RENDERBUFFER,null),C.depthBuffer&&(V.__webglDepthRenderbuffer=o.createRenderbuffer(),mt(V.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(o.FRAMEBUFFER,null)}}if($){e.bindTexture(o.TEXTURE_CUBE_MAP,Q.__webglTexture),lt(o.TEXTURE_CUBE_MAP,w);for(let pt=0;pt<6;pt++)if(w.mipmaps&&w.mipmaps.length>0)for(let Ct=0;Ct<w.mipmaps.length;Ct++)ht(V.__webglFramebuffer[pt][Ct],C,w,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Ct);else ht(V.__webglFramebuffer[pt],C,w,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);m(w)&&p(o.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Dt){for(let pt=0,Ct=st.length;pt<Ct;pt++){const It=st[pt],ut=n.get(It);let vt=o.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(vt=C.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),e.bindTexture(vt,ut.__webglTexture),lt(vt,It),ht(V.__webglFramebuffer,C,It,o.COLOR_ATTACHMENT0+pt,vt,0),m(It)&&p(vt)}e.unbindTexture()}else{let pt=o.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(pt=C.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),e.bindTexture(pt,Q.__webglTexture),lt(pt,w),w.mipmaps&&w.mipmaps.length>0)for(let Ct=0;Ct<w.mipmaps.length;Ct++)ht(V.__webglFramebuffer[Ct],C,w,o.COLOR_ATTACHMENT0,pt,Ct);else ht(V.__webglFramebuffer,C,w,o.COLOR_ATTACHMENT0,pt,0);m(w)&&p(pt),e.unbindTexture()}C.depthBuffer&&Tt(C)}function ee(C){const w=C.textures;for(let V=0,Q=w.length;V<Q;V++){const st=w[V];if(m(st)){const $=x(C),Dt=n.get(st).__webglTexture;e.bindTexture($,Dt),p($),e.unbindTexture()}}}const zt=[],Lt=[];function wt(C){if(C.samples>0){if(Rt(C)===!1){const w=C.textures,V=C.width,Q=C.height;let st=o.COLOR_BUFFER_BIT;const $=C.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Dt=n.get(C),pt=w.length>1;if(pt)for(let It=0;It<w.length;It++)e.bindFramebuffer(o.FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+It,o.RENDERBUFFER,null),e.bindFramebuffer(o.FRAMEBUFFER,Dt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+It,o.TEXTURE_2D,null,0);e.bindFramebuffer(o.READ_FRAMEBUFFER,Dt.__webglMultisampledFramebuffer);const Ct=C.texture.mipmaps;Ct&&Ct.length>0?e.bindFramebuffer(o.DRAW_FRAMEBUFFER,Dt.__webglFramebuffer[0]):e.bindFramebuffer(o.DRAW_FRAMEBUFFER,Dt.__webglFramebuffer);for(let It=0;It<w.length;It++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(st|=o.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(st|=o.STENCIL_BUFFER_BIT)),pt){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,Dt.__webglColorRenderbuffer[It]);const ut=n.get(w[It]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,ut,0)}o.blitFramebuffer(0,0,V,Q,0,0,V,Q,st,o.NEAREST),c===!0&&(zt.length=0,Lt.length=0,zt.push(o.COLOR_ATTACHMENT0+It),C.depthBuffer&&C.resolveDepthBuffer===!1&&(zt.push($),Lt.push($),o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,Lt)),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,zt))}if(e.bindFramebuffer(o.READ_FRAMEBUFFER,null),e.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),pt)for(let It=0;It<w.length;It++){e.bindFramebuffer(o.FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+It,o.RENDERBUFFER,Dt.__webglColorRenderbuffer[It]);const ut=n.get(w[It]).__webglTexture;e.bindFramebuffer(o.FRAMEBUFFER,Dt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+It,o.TEXTURE_2D,ut,0)}e.bindFramebuffer(o.DRAW_FRAMEBUFFER,Dt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&c){const w=C.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[w])}}}function ce(C){return Math.min(i.maxSamples,C.samples)}function Rt(C){const w=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Yt(C){const w=r.render.frame;h.get(C)!==w&&(h.set(C,w),C.update())}function Ie(C,w){const V=C.colorSpace,Q=C.format,st=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||V!==Ke&&V!==oi&&(te.getTransfer(V)===ue?(Q!==nn||st!==Sn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),w}function Se(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=z,this.resetTextureUnits=F,this.setTexture2D=q,this.setTexture2DArray=G,this.setTexture3D=O,this.setTextureCube=D,this.rebindTextures=re,this.setupRenderTarget=P,this.updateRenderTargetMipmap=ee,this.updateMultisampleRenderTarget=wt,this.setupDepthRenderbuffer=Tt,this.setupFrameBufferTexture=ht,this.useMultisampledRTT=Rt}function Q0(o,t){function e(n,i=oi){let s;const r=te.getTransfer(i);if(n===Sn)return o.UNSIGNED_BYTE;if(n===ka)return o.UNSIGNED_SHORT_4_4_4_4;if(n===Ha)return o.UNSIGNED_SHORT_5_5_5_1;if(n===eh)return o.UNSIGNED_INT_5_9_9_9_REV;if(n===nh)return o.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ql)return o.BYTE;if(n===th)return o.SHORT;if(n===Us)return o.UNSIGNED_SHORT;if(n===Ba)return o.INT;if(n===Ci)return o.UNSIGNED_INT;if(n===pn)return o.FLOAT;if(n===ui)return o.HALF_FLOAT;if(n===ih)return o.ALPHA;if(n===sh)return o.RGB;if(n===nn)return o.RGBA;if(n===zs)return o.DEPTH_COMPONENT;if(n===Os)return o.DEPTH_STENCIL;if(n===Ga)return o.RED;if(n===Va)return o.RED_INTEGER;if(n===rh)return o.RG;if(n===Wa)return o.RG_INTEGER;if(n===Xa)return o.RGBA_INTEGER;if(n===Ir||n===Pr||n===Dr||n===Lr)if(r===ue)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===Ir)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Pr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Dr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Lr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===Ir)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Pr)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Dr)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Lr)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ta||n===ea||n===na||n===ia)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===ta)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ea)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===na)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ia)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===sa||n===ra||n===oa)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===sa||n===ra)return r===ue?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===oa)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===aa||n===ca||n===la||n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===_a||n===ga||n===xa||n===ya||n===va)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===aa)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ca)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===la)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ha)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ua)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===da)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===fa)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===pa)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ma)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===_a)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ga)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===xa)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ya)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===va)return r===ue?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ma||n===Ta||n===Sa)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===Ma)return r===ue?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ta)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Sa)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===wa||n===Ea||n===ba||n===Aa)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===wa)return s.COMPRESSED_RED_RGTC1_EXT;if(n===Ea)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ba)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Aa)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ns?o.UNSIGNED_INT_24_8:o[n]!==void 0?o[n]:null}return{convert:e}}const tg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,eg=`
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

}`;class ng{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new Sh(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new rn({vertexShader:tg,fragmentShader:eg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Le(new js(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ig extends Pi{constructor(t,e){super();const n=this;let i=null,s=1,r=null,a="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,_=null;const g=typeof XRWebGLBinding<"u",m=new ng,p={},x=e.getContextAttributes();let v=null,y=null;const b=[],M=[],E=new Gt;let R=null;const S=new Oe;S.viewport=new se;const T=new Oe;T.viewport=new se;const I=[S,T],F=new hf;let z=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let K=b[X];return K===void 0&&(K=new wo,b[X]=K),K.getTargetRaySpace()},this.getControllerGrip=function(X){let K=b[X];return K===void 0&&(K=new wo,b[X]=K),K.getGripSpace()},this.getHand=function(X){let K=b[X];return K===void 0&&(K=new wo,b[X]=K),K.getHandSpace()};function q(X){const K=M.indexOf(X.inputSource);if(K===-1)return;const ht=b[K];ht!==void 0&&(ht.update(X.inputSource,X.frame,l||r),ht.dispatchEvent({type:X.type,data:X.inputSource}))}function G(){i.removeEventListener("select",q),i.removeEventListener("selectstart",q),i.removeEventListener("selectend",q),i.removeEventListener("squeeze",q),i.removeEventListener("squeezestart",q),i.removeEventListener("squeezeend",q),i.removeEventListener("end",G),i.removeEventListener("inputsourceschange",O);for(let X=0;X<b.length;X++){const K=M[X];K!==null&&(M[X]=null,b[X].disconnect(K))}z=null,H=null,m.reset();for(const X in p)delete p[X];t.setRenderTarget(v),f=null,d=null,u=null,i=null,y=null,ft.stop(),n.isPresenting=!1,t.setPixelRatio(R),t.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){s=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(X){l=X},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return _},this.getSession=function(){return i},this.setSession=async function(X){if(i=X,i!==null){if(v=t.getRenderTarget(),i.addEventListener("select",q),i.addEventListener("selectstart",q),i.addEventListener("selectend",q),i.addEventListener("squeeze",q),i.addEventListener("squeezestart",q),i.addEventListener("squeezeend",q),i.addEventListener("end",G),i.addEventListener("inputsourceschange",O),x.xrCompatible!==!0&&await e.makeXRCompatible(),R=t.getPixelRatio(),t.getSize(E),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let ht=null,mt=null,ct=null;x.depth&&(ct=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ht=x.stencil?Os:zs,mt=x.stencil?Ns:Ci);const Tt={colorFormat:e.RGBA8,depthFormat:ct,scaleFactor:s};u=this.getBinding(),d=u.createProjectionLayer(Tt),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new Pn(d.textureWidth,d.textureHeight,{format:nn,type:Sn,depthTexture:new ec(d.textureWidth,d.textureHeight,mt,void 0,void 0,void 0,void 0,void 0,void 0,ht),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const ht={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(i,e,ht),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Pn(f.framebufferWidth,f.framebufferHeight,{format:nn,type:Sn,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,r=await i.requestReferenceSpace(a),ft.setContext(i),ft.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function O(X){for(let K=0;K<X.removed.length;K++){const ht=X.removed[K],mt=M.indexOf(ht);mt>=0&&(M[mt]=null,b[mt].disconnect(ht))}for(let K=0;K<X.added.length;K++){const ht=X.added[K];let mt=M.indexOf(ht);if(mt===-1){for(let Tt=0;Tt<b.length;Tt++)if(Tt>=M.length){M.push(ht),mt=Tt;break}else if(M[Tt]===null){M[Tt]=ht,mt=Tt;break}if(mt===-1)break}const ct=b[mt];ct&&ct.connect(ht)}}const D=new L,W=new L;function Z(X,K,ht){D.setFromMatrixPosition(K.matrixWorld),W.setFromMatrixPosition(ht.matrixWorld);const mt=D.distanceTo(W),ct=K.projectionMatrix.elements,Tt=ht.projectionMatrix.elements,re=ct[14]/(ct[10]-1),P=ct[14]/(ct[10]+1),ee=(ct[9]+1)/ct[5],zt=(ct[9]-1)/ct[5],Lt=(ct[8]-1)/ct[0],wt=(Tt[8]+1)/Tt[0],ce=re*Lt,Rt=re*wt,Yt=mt/(-Lt+wt),Ie=Yt*-Lt;if(K.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Ie),X.translateZ(Yt),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),ct[10]===-1)X.projectionMatrix.copy(K.projectionMatrix),X.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{const Se=re+Yt,C=P+Yt,w=ce-Ie,V=Rt+(mt-Ie),Q=ee*P/C*Se,st=zt*P/C*Se;X.projectionMatrix.makePerspective(w,V,Q,st,Se,C),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function nt(X,K){K===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(K.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(i===null)return;let K=X.near,ht=X.far;m.texture!==null&&(m.depthNear>0&&(K=m.depthNear),m.depthFar>0&&(ht=m.depthFar)),F.near=T.near=S.near=K,F.far=T.far=S.far=ht,(z!==F.near||H!==F.far)&&(i.updateRenderState({depthNear:F.near,depthFar:F.far}),z=F.near,H=F.far),F.layers.mask=X.layers.mask|6,S.layers.mask=F.layers.mask&3,T.layers.mask=F.layers.mask&5;const mt=X.parent,ct=F.cameras;nt(F,mt);for(let Tt=0;Tt<ct.length;Tt++)nt(ct[Tt],mt);ct.length===2?Z(F,S,T):F.projectionMatrix.copy(S.projectionMatrix),lt(X,F,mt)};function lt(X,K,ht){ht===null?X.matrix.copy(K.matrixWorld):(X.matrix.copy(ht.matrixWorld),X.matrix.invert(),X.matrix.multiply(K.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(K.projectionMatrix),X.projectionMatrixInverse.copy(K.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=ls*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return F},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(X){c=X,d!==null&&(d.fixedFoveation=X),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=X)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(F)},this.getCameraTexture=function(X){return p[X]};let et=null;function rt(X,K){if(h=K.getViewerPose(l||r),_=K,h!==null){const ht=h.views;f!==null&&(t.setRenderTargetFramebuffer(y,f.framebuffer),t.setRenderTarget(y));let mt=!1;ht.length!==F.cameras.length&&(F.cameras.length=0,mt=!0);for(let P=0;P<ht.length;P++){const ee=ht[P];let zt=null;if(f!==null)zt=f.getViewport(ee);else{const wt=u.getViewSubImage(d,ee);zt=wt.viewport,P===0&&(t.setRenderTargetTextures(y,wt.colorTexture,wt.depthStencilTexture),t.setRenderTarget(y))}let Lt=I[P];Lt===void 0&&(Lt=new Oe,Lt.layers.enable(P),Lt.viewport=new se,I[P]=Lt),Lt.matrix.fromArray(ee.transform.matrix),Lt.matrix.decompose(Lt.position,Lt.quaternion,Lt.scale),Lt.projectionMatrix.fromArray(ee.projectionMatrix),Lt.projectionMatrixInverse.copy(Lt.projectionMatrix).invert(),Lt.viewport.set(zt.x,zt.y,zt.width,zt.height),P===0&&(F.matrix.copy(Lt.matrix),F.matrix.decompose(F.position,F.quaternion,F.scale)),mt===!0&&F.cameras.push(Lt)}const ct=i.enabledFeatures;if(ct&&ct.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&g){u=n.getBinding();const P=u.getDepthInformation(ht[0]);P&&P.isValid&&P.texture&&m.init(P,i.renderState)}if(ct&&ct.includes("camera-access")&&g){t.state.unbindTexture(),u=n.getBinding();for(let P=0;P<ht.length;P++){const ee=ht[P].camera;if(ee){let zt=p[ee];zt||(zt=new Sh,p[ee]=zt);const Lt=u.getCameraImage(ee);zt.sourceTexture=Lt}}}}for(let ht=0;ht<b.length;ht++){const mt=M[ht],ct=b[ht];mt!==null&&ct!==void 0&&ct.update(mt,K,l||r)}et&&et(X,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),_=null}const ft=new Ih;ft.setAnimationLoop(rt),this.setAnimationLoop=function(X){et=X},this.dispose=function(){}}}const vi=new wn,sg=new Xt;function rg(o,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,_h(o)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,x,v,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(m,p):p.isMeshToonMaterial?(s(m,p),u(m,p)):p.isMeshPhongMaterial?(s(m,p),h(m,p)):p.isMeshStandardMaterial?(s(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,y)):p.isMeshMatcapMaterial?(s(m,p),_(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),g(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(r(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,x,v):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===je&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===je&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const x=t.get(p),v=x.envMap,y=x.envMapRotation;v&&(m.envMap.value=v,vi.copy(y),vi.x*=-1,vi.y*=-1,vi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(vi.y*=-1,vi.z*=-1),m.envMapRotation.value.setFromMatrix4(sg.makeRotationFromEuler(vi)),m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function r(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,x,v){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*x,m.scale.value=v*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,x){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===je&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,p){p.matcap&&(m.matcap.value=p.matcap)}function g(m,p){const x=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function og(o,t,e,n){let i={},s={},r=[];const a=o.getParameter(o.MAX_UNIFORM_BUFFER_BINDINGS);function c(x,v){const y=v.program;n.uniformBlockBinding(x,y)}function l(x,v){let y=i[x.id];y===void 0&&(_(x),y=h(x),i[x.id]=y,x.addEventListener("dispose",m));const b=v.program;n.updateUBOMapping(x,b);const M=t.render.frame;s[x.id]!==M&&(d(x),s[x.id]=M)}function h(x){const v=u();x.__bindingPointIndex=v;const y=o.createBuffer(),b=x.__size,M=x.usage;return o.bindBuffer(o.UNIFORM_BUFFER,y),o.bufferData(o.UNIFORM_BUFFER,b,M),o.bindBuffer(o.UNIFORM_BUFFER,null),o.bindBufferBase(o.UNIFORM_BUFFER,v,y),y}function u(){for(let x=0;x<a;x++)if(r.indexOf(x)===-1)return r.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(x){const v=i[x.id],y=x.uniforms,b=x.__cache;o.bindBuffer(o.UNIFORM_BUFFER,v);for(let M=0,E=y.length;M<E;M++){const R=Array.isArray(y[M])?y[M]:[y[M]];for(let S=0,T=R.length;S<T;S++){const I=R[S];if(f(I,M,S,b)===!0){const F=I.__offset,z=Array.isArray(I.value)?I.value:[I.value];let H=0;for(let q=0;q<z.length;q++){const G=z[q],O=g(G);typeof G=="number"||typeof G=="boolean"?(I.__data[0]=G,o.bufferSubData(o.UNIFORM_BUFFER,F+H,I.__data)):G.isMatrix3?(I.__data[0]=G.elements[0],I.__data[1]=G.elements[1],I.__data[2]=G.elements[2],I.__data[3]=0,I.__data[4]=G.elements[3],I.__data[5]=G.elements[4],I.__data[6]=G.elements[5],I.__data[7]=0,I.__data[8]=G.elements[6],I.__data[9]=G.elements[7],I.__data[10]=G.elements[8],I.__data[11]=0):(G.toArray(I.__data,H),H+=O.storage/Float32Array.BYTES_PER_ELEMENT)}o.bufferSubData(o.UNIFORM_BUFFER,F,I.__data)}}}o.bindBuffer(o.UNIFORM_BUFFER,null)}function f(x,v,y,b){const M=x.value,E=v+"_"+y;if(b[E]===void 0)return typeof M=="number"||typeof M=="boolean"?b[E]=M:b[E]=M.clone(),!0;{const R=b[E];if(typeof M=="number"||typeof M=="boolean"){if(R!==M)return b[E]=M,!0}else if(R.equals(M)===!1)return R.copy(M),!0}return!1}function _(x){const v=x.uniforms;let y=0;const b=16;for(let E=0,R=v.length;E<R;E++){const S=Array.isArray(v[E])?v[E]:[v[E]];for(let T=0,I=S.length;T<I;T++){const F=S[T],z=Array.isArray(F.value)?F.value:[F.value];for(let H=0,q=z.length;H<q;H++){const G=z[H],O=g(G),D=y%b,W=D%O.boundary,Z=D+W;y+=W,Z!==0&&b-Z<O.storage&&(y+=b-Z),F.__data=new Float32Array(O.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=y,y+=O.storage}}}const M=y%b;return M>0&&(y+=b-M),x.__size=y,x.__cache={},this}function g(x){const v={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(v.boundary=4,v.storage=4):x.isVector2?(v.boundary=8,v.storage=8):x.isVector3||x.isColor?(v.boundary=16,v.storage=12):x.isVector4?(v.boundary=16,v.storage=16):x.isMatrix3?(v.boundary=48,v.storage=48):x.isMatrix4?(v.boundary=64,v.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),v}function m(x){const v=x.target;v.removeEventListener("dispose",m);const y=r.indexOf(v.__bindingPointIndex);r.splice(y,1),o.deleteBuffer(i[v.id]),delete i[v.id],delete s[v.id]}function p(){for(const x in i)o.deleteBuffer(i[x]);r=[],i={},s={}}return{bind:c,update:l,dispose:p}}class ag{constructor(t={}){const{canvas:e=rd(),context:n=null,depth:i=!0,stencil:s=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;const _=new Uint32Array(4),g=new Int32Array(4);let m=null,p=null;const x=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=li,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const y=this;let b=!1;this._outputColorSpace=Fe;let M=0,E=0,R=null,S=-1,T=null;const I=new se,F=new se;let z=null;const H=new Nt(0);let q=0,G=e.width,O=e.height,D=1,W=null,Z=null;const nt=new se(0,0,G,O),lt=new se(0,0,G,O);let et=!1;const rt=new Qa;let ft=!1,X=!1;const K=new Xt,ht=new L,mt=new se,ct={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Tt=!1;function re(){return R===null?D:1}let P=n;function ee(A,B){return e.getContext(A,B)}try{const A={alpha:!0,depth:i,stencil:s,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${za}`),e.addEventListener("webglcontextlost",_t,!1),e.addEventListener("webglcontextrestored",Et,!1),e.addEventListener("webglcontextcreationerror",ot,!1),P===null){const B="webgl2";if(P=ee(B,A),P===null)throw ee(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let zt,Lt,wt,ce,Rt,Yt,Ie,Se,C,w,V,Q,st,$,Dt,pt,Ct,It,ut,vt,Bt,Pt,xt,qt;function U(){zt=new g_(P),zt.init(),Pt=new Q0(P,zt),Lt=new h_(P,zt,t,Pt),wt=new Z0(P,zt),Lt.reversedDepthBuffer&&d&&wt.buffers.depth.setReversed(!0),ce=new v_(P),Rt=new O0,Yt=new J0(P,zt,wt,Rt,Lt,Pt,ce),Ie=new d_(y),Se=new __(y),C=new bf(P),xt=new c_(P,C),w=new x_(P,C,ce,xt),V=new T_(P,w,C,ce),ut=new M_(P,Lt,Yt),pt=new u_(Rt),Q=new z0(y,Ie,Se,zt,Lt,xt,pt),st=new rg(y,Rt),$=new k0,Dt=new q0(zt),It=new a_(y,Ie,Se,wt,V,f,c),Ct=new K0(y,V,Lt),qt=new og(P,ce,Lt,wt),vt=new l_(P,zt,ce),Bt=new y_(P,zt,ce),ce.programs=Q.programs,y.capabilities=Lt,y.extensions=zt,y.properties=Rt,y.renderLists=$,y.shadowMap=Ct,y.state=wt,y.info=ce}U();const dt=new ig(y,P);this.xr=dt,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){const A=zt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=zt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return D},this.setPixelRatio=function(A){A!==void 0&&(D=A,this.setSize(G,O,!1))},this.getSize=function(A){return A.set(G,O)},this.setSize=function(A,B,j=!0){if(dt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=A,O=B,e.width=Math.floor(A*D),e.height=Math.floor(B*D),j===!0&&(e.style.width=A+"px",e.style.height=B+"px"),this.setViewport(0,0,A,B)},this.getDrawingBufferSize=function(A){return A.set(G*D,O*D).floor()},this.setDrawingBufferSize=function(A,B,j){G=A,O=B,D=j,e.width=Math.floor(A*j),e.height=Math.floor(B*j),this.setViewport(0,0,A,B)},this.getCurrentViewport=function(A){return A.copy(I)},this.getViewport=function(A){return A.copy(nt)},this.setViewport=function(A,B,j,Y){A.isVector4?nt.set(A.x,A.y,A.z,A.w):nt.set(A,B,j,Y),wt.viewport(I.copy(nt).multiplyScalar(D).round())},this.getScissor=function(A){return A.copy(lt)},this.setScissor=function(A,B,j,Y){A.isVector4?lt.set(A.x,A.y,A.z,A.w):lt.set(A,B,j,Y),wt.scissor(F.copy(lt).multiplyScalar(D).round())},this.getScissorTest=function(){return et},this.setScissorTest=function(A){wt.setScissorTest(et=A)},this.setOpaqueSort=function(A){W=A},this.setTransparentSort=function(A){Z=A},this.getClearColor=function(A){return A.copy(It.getClearColor())},this.setClearColor=function(){It.setClearColor(...arguments)},this.getClearAlpha=function(){return It.getClearAlpha()},this.setClearAlpha=function(){It.setClearAlpha(...arguments)},this.clear=function(A=!0,B=!0,j=!0){let Y=0;if(A){let k=!1;if(R!==null){const at=R.texture.format;k=at===Xa||at===Wa||at===Va}if(k){const at=R.texture.type,yt=at===Sn||at===Ci||at===Us||at===Ns||at===ka||at===Ha,bt=It.getClearColor(),St=It.getClearAlpha(),Ot=bt.r,kt=bt.g,Ft=bt.b;yt?(_[0]=Ot,_[1]=kt,_[2]=Ft,_[3]=St,P.clearBufferuiv(P.COLOR,0,_)):(g[0]=Ot,g[1]=kt,g[2]=Ft,g[3]=St,P.clearBufferiv(P.COLOR,0,g))}else Y|=P.COLOR_BUFFER_BIT}B&&(Y|=P.DEPTH_BUFFER_BIT),j&&(Y|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),P.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",_t,!1),e.removeEventListener("webglcontextrestored",Et,!1),e.removeEventListener("webglcontextcreationerror",ot,!1),It.dispose(),$.dispose(),Dt.dispose(),Rt.dispose(),Ie.dispose(),Se.dispose(),V.dispose(),xt.dispose(),qt.dispose(),Q.dispose(),dt.dispose(),dt.removeEventListener("sessionstart",bn),dt.removeEventListener("sessionend",pc),fi.stop()};function _t(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function Et(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;const A=ce.autoReset,B=Ct.enabled,j=Ct.autoUpdate,Y=Ct.needsUpdate,k=Ct.type;U(),ce.autoReset=A,Ct.enabled=B,Ct.autoUpdate=j,Ct.needsUpdate=Y,Ct.type=k}function ot(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function tt(A){const B=A.target;B.removeEventListener("dispose",tt),At(B)}function At(A){Vt(A),Rt.remove(A)}function Vt(A){const B=Rt.get(A).programs;B!==void 0&&(B.forEach(function(j){Q.releaseProgram(j)}),A.isShaderMaterial&&Q.releaseShaderCache(A))}this.renderBufferDirect=function(A,B,j,Y,k,at){B===null&&(B=ct);const yt=k.isMesh&&k.matrixWorld.determinant()<0,bt=Xh(A,B,j,Y,k);wt.setMaterial(Y,yt);let St=j.index,Ot=1;if(Y.wireframe===!0){if(St=w.getWireframeAttribute(j),St===void 0)return;Ot=2}const kt=j.drawRange,Ft=j.attributes.position;let Qt=kt.start*Ot,he=(kt.start+kt.count)*Ot;at!==null&&(Qt=Math.max(Qt,at.start*Ot),he=Math.min(he,(at.start+at.count)*Ot)),St!==null?(Qt=Math.max(Qt,0),he=Math.min(he,St.count)):Ft!=null&&(Qt=Math.max(Qt,0),he=Math.min(he,Ft.count));const Te=he-Qt;if(Te<0||Te===1/0)return;xt.setup(k,Y,bt,j,St);let ge,fe=vt;if(St!==null&&(ge=C.get(St),fe=Bt,fe.setIndex(ge)),k.isMesh)Y.wireframe===!0?(wt.setLineWidth(Y.wireframeLinewidth*re()),fe.setMode(P.LINES)):fe.setMode(P.TRIANGLES);else if(k.isLine){let Ut=Y.linewidth;Ut===void 0&&(Ut=1),wt.setLineWidth(Ut*re()),k.isLineSegments?fe.setMode(P.LINES):k.isLineLoop?fe.setMode(P.LINE_LOOP):fe.setMode(P.LINE_STRIP)}else k.isPoints?fe.setMode(P.POINTS):k.isSprite&&fe.setMode(P.TRIANGLES);if(k.isBatchedMesh)if(k._multiDrawInstances!==null)Gs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),fe.renderMultiDrawInstances(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount,k._multiDrawInstances);else if(zt.get("WEBGL_multi_draw"))fe.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const Ut=k._multiDrawStarts,ve=k._multiDrawCounts,ne=k._multiDrawCount,Je=St?C.get(St).bytesPerElement:1,Fi=Rt.get(Y).currentProgram.getUniforms();for(let Qe=0;Qe<ne;Qe++)Fi.setValue(P,"_gl_DrawID",Qe),fe.render(Ut[Qe]/Je,ve[Qe])}else if(k.isInstancedMesh)fe.renderInstances(Qt,Te,k.count);else if(j.isInstancedBufferGeometry){const Ut=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,ve=Math.min(j.instanceCount,Ut);fe.renderInstances(Qt,Te,ve)}else fe.render(Qt,Te)};function me(A,B,j){A.transparent===!0&&A.side===fn&&A.forceSinglePass===!1?(A.side=je,A.needsUpdate=!0,$s(A,B,j),A.side=Kn,A.needsUpdate=!0,$s(A,B,j),A.side=fn):$s(A,B,j)}this.compile=function(A,B,j=null){j===null&&(j=A),p=Dt.get(j),p.init(B),v.push(p),j.traverseVisible(function(k){k.isLight&&k.layers.test(B.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),A!==j&&A.traverseVisible(function(k){k.isLight&&k.layers.test(B.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),p.setupLights();const Y=new Set;return A.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const at=k.material;if(at)if(Array.isArray(at))for(let yt=0;yt<at.length;yt++){const bt=at[yt];me(bt,j,k),Y.add(bt)}else me(at,j,k),Y.add(at)}),p=v.pop(),Y},this.compileAsync=function(A,B,j=null){const Y=this.compile(A,B,j);return new Promise(k=>{function at(){if(Y.forEach(function(yt){Rt.get(yt).currentProgram.isReady()&&Y.delete(yt)}),Y.size===0){k(A);return}setTimeout(at,10)}zt.get("KHR_parallel_shader_compile")!==null?at():setTimeout(at,10)})};let oe=null;function Un(A){oe&&oe(A)}function bn(){fi.stop()}function pc(){fi.start()}const fi=new Ih;fi.setAnimationLoop(Un),typeof self<"u"&&fi.setContext(self),this.setAnimationLoop=function(A){oe=A,dt.setAnimationLoop(A),A===null?fi.stop():fi.start()},dt.addEventListener("sessionstart",bn),dt.addEventListener("sessionend",pc),this.render=function(A,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),dt.enabled===!0&&dt.isPresenting===!0&&(dt.cameraAutoUpdate===!0&&dt.updateCamera(B),B=dt.getCamera()),A.isScene===!0&&A.onBeforeRender(y,A,B,R),p=Dt.get(A,v.length),p.init(B),v.push(p),K.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),rt.setFromProjectionMatrix(K,In,B.reversedDepth),X=this.localClippingEnabled,ft=pt.init(this.clippingPlanes,X),m=$.get(A,x.length),m.init(),x.push(m),dt.enabled===!0&&dt.isPresenting===!0){const at=y.xr.getDepthSensingMesh();at!==null&&to(at,B,-1/0,y.sortObjects)}to(A,B,0,y.sortObjects),m.finish(),y.sortObjects===!0&&m.sort(W,Z),Tt=dt.enabled===!1||dt.isPresenting===!1||dt.hasDepthSensing()===!1,Tt&&It.addToRenderList(m,A),this.info.render.frame++,ft===!0&&pt.beginShadows();const j=p.state.shadowsArray;Ct.render(j,A,B),ft===!0&&pt.endShadows(),this.info.autoReset===!0&&this.info.reset();const Y=m.opaque,k=m.transmissive;if(p.setupLights(),B.isArrayCamera){const at=B.cameras;if(k.length>0)for(let yt=0,bt=at.length;yt<bt;yt++){const St=at[yt];_c(Y,k,A,St)}Tt&&It.render(A);for(let yt=0,bt=at.length;yt<bt;yt++){const St=at[yt];mc(m,A,St,St.viewport)}}else k.length>0&&_c(Y,k,A,B),Tt&&It.render(A),mc(m,A,B);R!==null&&E===0&&(Yt.updateMultisampleRenderTarget(R),Yt.updateRenderTargetMipmap(R)),A.isScene===!0&&A.onAfterRender(y,A,B),xt.resetDefaultState(),S=-1,T=null,v.pop(),v.length>0?(p=v[v.length-1],ft===!0&&pt.setGlobalState(y.clippingPlanes,p.state.camera)):p=null,x.pop(),x.length>0?m=x[x.length-1]:m=null};function to(A,B,j,Y){if(A.visible===!1)return;if(A.layers.test(B.layers)){if(A.isGroup)j=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(B);else if(A.isLight)p.pushLight(A),A.castShadow&&p.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||rt.intersectsSprite(A)){Y&&mt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(K);const yt=V.update(A),bt=A.material;bt.visible&&m.push(A,yt,bt,j,mt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||rt.intersectsObject(A))){const yt=V.update(A),bt=A.material;if(Y&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),mt.copy(A.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),mt.copy(yt.boundingSphere.center)),mt.applyMatrix4(A.matrixWorld).applyMatrix4(K)),Array.isArray(bt)){const St=yt.groups;for(let Ot=0,kt=St.length;Ot<kt;Ot++){const Ft=St[Ot],Qt=bt[Ft.materialIndex];Qt&&Qt.visible&&m.push(A,yt,Qt,j,mt.z,Ft)}}else bt.visible&&m.push(A,yt,bt,j,mt.z,null)}}const at=A.children;for(let yt=0,bt=at.length;yt<bt;yt++)to(at[yt],B,j,Y)}function mc(A,B,j,Y){const k=A.opaque,at=A.transmissive,yt=A.transparent;p.setupLightsView(j),ft===!0&&pt.setGlobalState(y.clippingPlanes,j),Y&&wt.viewport(I.copy(Y)),k.length>0&&Ks(k,B,j),at.length>0&&Ks(at,B,j),yt.length>0&&Ks(yt,B,j),wt.buffers.depth.setTest(!0),wt.buffers.depth.setMask(!0),wt.buffers.color.setMask(!0),wt.setPolygonOffset(!1)}function _c(A,B,j,Y){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[Y.id]===void 0&&(p.state.transmissionRenderTarget[Y.id]=new Pn(1,1,{generateMipmaps:!0,type:zt.has("EXT_color_buffer_half_float")||zt.has("EXT_color_buffer_float")?ui:Sn,minFilter:Cn,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:te.workingColorSpace}));const at=p.state.transmissionRenderTarget[Y.id],yt=Y.viewport||I;at.setSize(yt.z*y.transmissionResolutionScale,yt.w*y.transmissionResolutionScale);const bt=y.getRenderTarget(),St=y.getActiveCubeFace(),Ot=y.getActiveMipmapLevel();y.setRenderTarget(at),y.getClearColor(H),q=y.getClearAlpha(),q<1&&y.setClearColor(16777215,.5),y.clear(),Tt&&It.render(j);const kt=y.toneMapping;y.toneMapping=li;const Ft=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),p.setupLightsView(Y),ft===!0&&pt.setGlobalState(y.clippingPlanes,Y),Ks(A,j,Y),Yt.updateMultisampleRenderTarget(at),Yt.updateRenderTargetMipmap(at),zt.has("WEBGL_multisampled_render_to_texture")===!1){let Qt=!1;for(let he=0,Te=B.length;he<Te;he++){const ge=B[he],fe=ge.object,Ut=ge.geometry,ve=ge.material,ne=ge.group;if(ve.side===fn&&fe.layers.test(Y.layers)){const Je=ve.side;ve.side=je,ve.needsUpdate=!0,gc(fe,j,Y,Ut,ve,ne),ve.side=Je,ve.needsUpdate=!0,Qt=!0}}Qt===!0&&(Yt.updateMultisampleRenderTarget(at),Yt.updateRenderTargetMipmap(at))}y.setRenderTarget(bt,St,Ot),y.setClearColor(H,q),Ft!==void 0&&(Y.viewport=Ft),y.toneMapping=kt}function Ks(A,B,j){const Y=B.isScene===!0?B.overrideMaterial:null;for(let k=0,at=A.length;k<at;k++){const yt=A[k],bt=yt.object,St=yt.geometry,Ot=yt.group;let kt=yt.material;kt.allowOverride===!0&&Y!==null&&(kt=Y),bt.layers.test(j.layers)&&gc(bt,B,j,St,kt,Ot)}}function gc(A,B,j,Y,k,at){A.onBeforeRender(y,B,j,Y,k,at),A.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),k.onBeforeRender(y,B,j,Y,A,at),k.transparent===!0&&k.side===fn&&k.forceSinglePass===!1?(k.side=je,k.needsUpdate=!0,y.renderBufferDirect(j,B,Y,k,A,at),k.side=Kn,k.needsUpdate=!0,y.renderBufferDirect(j,B,Y,k,A,at),k.side=fn):y.renderBufferDirect(j,B,Y,k,A,at),A.onAfterRender(y,B,j,Y,k,at)}function $s(A,B,j){B.isScene!==!0&&(B=ct);const Y=Rt.get(A),k=p.state.lights,at=p.state.shadowsArray,yt=k.state.version,bt=Q.getParameters(A,k.state,at,B,j),St=Q.getProgramCacheKey(bt);let Ot=Y.programs;Y.environment=A.isMeshStandardMaterial?B.environment:null,Y.fog=B.fog,Y.envMap=(A.isMeshStandardMaterial?Se:Ie).get(A.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&A.envMap===null?B.environmentRotation:A.envMapRotation,Ot===void 0&&(A.addEventListener("dispose",tt),Ot=new Map,Y.programs=Ot);let kt=Ot.get(St);if(kt!==void 0){if(Y.currentProgram===kt&&Y.lightsStateVersion===yt)return yc(A,bt),kt}else bt.uniforms=Q.getUniforms(A),A.onBeforeCompile(bt,y),kt=Q.acquireProgram(bt,St),Ot.set(St,kt),Y.uniforms=bt.uniforms;const Ft=Y.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Ft.clippingPlanes=pt.uniform),yc(A,bt),Y.needsLights=jh(A),Y.lightsStateVersion=yt,Y.needsLights&&(Ft.ambientLightColor.value=k.state.ambient,Ft.lightProbe.value=k.state.probe,Ft.directionalLights.value=k.state.directional,Ft.directionalLightShadows.value=k.state.directionalShadow,Ft.spotLights.value=k.state.spot,Ft.spotLightShadows.value=k.state.spotShadow,Ft.rectAreaLights.value=k.state.rectArea,Ft.ltc_1.value=k.state.rectAreaLTC1,Ft.ltc_2.value=k.state.rectAreaLTC2,Ft.pointLights.value=k.state.point,Ft.pointLightShadows.value=k.state.pointShadow,Ft.hemisphereLights.value=k.state.hemi,Ft.directionalShadowMap.value=k.state.directionalShadowMap,Ft.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Ft.spotShadowMap.value=k.state.spotShadowMap,Ft.spotLightMatrix.value=k.state.spotLightMatrix,Ft.spotLightMap.value=k.state.spotLightMap,Ft.pointShadowMap.value=k.state.pointShadowMap,Ft.pointShadowMatrix.value=k.state.pointShadowMatrix),Y.currentProgram=kt,Y.uniformsList=null,kt}function xc(A){if(A.uniformsList===null){const B=A.currentProgram.getUniforms();A.uniformsList=Fr.seqWithValue(B.seq,A.uniforms)}return A.uniformsList}function yc(A,B){const j=Rt.get(A);j.outputColorSpace=B.outputColorSpace,j.batching=B.batching,j.batchingColor=B.batchingColor,j.instancing=B.instancing,j.instancingColor=B.instancingColor,j.instancingMorph=B.instancingMorph,j.skinning=B.skinning,j.morphTargets=B.morphTargets,j.morphNormals=B.morphNormals,j.morphColors=B.morphColors,j.morphTargetsCount=B.morphTargetsCount,j.numClippingPlanes=B.numClippingPlanes,j.numIntersection=B.numClipIntersection,j.vertexAlphas=B.vertexAlphas,j.vertexTangents=B.vertexTangents,j.toneMapping=B.toneMapping}function Xh(A,B,j,Y,k){B.isScene!==!0&&(B=ct),Yt.resetTextureUnits();const at=B.fog,yt=Y.isMeshStandardMaterial?B.environment:null,bt=R===null?y.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:Ke,St=(Y.isMeshStandardMaterial?Se:Ie).get(Y.envMap||yt),Ot=Y.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,kt=!!j.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Ft=!!j.morphAttributes.position,Qt=!!j.morphAttributes.normal,he=!!j.morphAttributes.color;let Te=li;Y.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(Te=y.toneMapping);const ge=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,fe=ge!==void 0?ge.length:0,Ut=Rt.get(Y),ve=p.state.lights;if(ft===!0&&(X===!0||A!==T)){const He=A===T&&Y.id===S;pt.setState(Y,A,He)}let ne=!1;Y.version===Ut.__version?(Ut.needsLights&&Ut.lightsStateVersion!==ve.state.version||Ut.outputColorSpace!==bt||k.isBatchedMesh&&Ut.batching===!1||!k.isBatchedMesh&&Ut.batching===!0||k.isBatchedMesh&&Ut.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&Ut.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&Ut.instancing===!1||!k.isInstancedMesh&&Ut.instancing===!0||k.isSkinnedMesh&&Ut.skinning===!1||!k.isSkinnedMesh&&Ut.skinning===!0||k.isInstancedMesh&&Ut.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Ut.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Ut.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Ut.instancingMorph===!1&&k.morphTexture!==null||Ut.envMap!==St||Y.fog===!0&&Ut.fog!==at||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==pt.numPlanes||Ut.numIntersection!==pt.numIntersection)||Ut.vertexAlphas!==Ot||Ut.vertexTangents!==kt||Ut.morphTargets!==Ft||Ut.morphNormals!==Qt||Ut.morphColors!==he||Ut.toneMapping!==Te||Ut.morphTargetsCount!==fe)&&(ne=!0):(ne=!0,Ut.__version=Y.version);let Je=Ut.currentProgram;ne===!0&&(Je=$s(Y,B,k));let Fi=!1,Qe=!1,xs=!1;const Me=Je.getUniforms(),on=Ut.uniforms;if(wt.useProgram(Je.program)&&(Fi=!0,Qe=!0,xs=!0),Y.id!==S&&(S=Y.id,Qe=!0),Fi||T!==A){wt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Me.setValue(P,"projectionMatrix",A.projectionMatrix),Me.setValue(P,"viewMatrix",A.matrixWorldInverse);const $e=Me.map.cameraPosition;$e!==void 0&&$e.setValue(P,ht.setFromMatrixPosition(A.matrixWorld)),Lt.logarithmicDepthBuffer&&Me.setValue(P,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&Me.setValue(P,"isOrthographic",A.isOrthographicCamera===!0),T!==A&&(T=A,Qe=!0,xs=!0)}if(k.isSkinnedMesh){Me.setOptional(P,k,"bindMatrix"),Me.setOptional(P,k,"bindMatrixInverse");const He=k.skeleton;He&&(He.boneTexture===null&&He.computeBoneTexture(),Me.setValue(P,"boneTexture",He.boneTexture,Yt))}k.isBatchedMesh&&(Me.setOptional(P,k,"batchingTexture"),Me.setValue(P,"batchingTexture",k._matricesTexture,Yt),Me.setOptional(P,k,"batchingIdTexture"),Me.setValue(P,"batchingIdTexture",k._indirectTexture,Yt),Me.setOptional(P,k,"batchingColorTexture"),k._colorsTexture!==null&&Me.setValue(P,"batchingColorTexture",k._colorsTexture,Yt));const an=j.morphAttributes;if((an.position!==void 0||an.normal!==void 0||an.color!==void 0)&&ut.update(k,j,Je),(Qe||Ut.receiveShadow!==k.receiveShadow)&&(Ut.receiveShadow=k.receiveShadow,Me.setValue(P,"receiveShadow",k.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(on.envMap.value=St,on.flipEnvMap.value=St.isCubeTexture&&St.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&B.environment!==null&&(on.envMapIntensity.value=B.environmentIntensity),Qe&&(Me.setValue(P,"toneMappingExposure",y.toneMappingExposure),Ut.needsLights&&qh(on,xs),at&&Y.fog===!0&&st.refreshFogUniforms(on,at),st.refreshMaterialUniforms(on,Y,D,O,p.state.transmissionRenderTarget[A.id]),Fr.upload(P,xc(Ut),on,Yt)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(Fr.upload(P,xc(Ut),on,Yt),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&Me.setValue(P,"center",k.center),Me.setValue(P,"modelViewMatrix",k.modelViewMatrix),Me.setValue(P,"normalMatrix",k.normalMatrix),Me.setValue(P,"modelMatrix",k.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){const He=Y.uniformsGroups;for(let $e=0,eo=He.length;$e<eo;$e++){const pi=He[$e];qt.update(pi,Je),qt.bind(pi,Je)}}return Je}function qh(A,B){A.ambientLightColor.needsUpdate=B,A.lightProbe.needsUpdate=B,A.directionalLights.needsUpdate=B,A.directionalLightShadows.needsUpdate=B,A.pointLights.needsUpdate=B,A.pointLightShadows.needsUpdate=B,A.spotLights.needsUpdate=B,A.spotLightShadows.needsUpdate=B,A.rectAreaLights.needsUpdate=B,A.hemisphereLights.needsUpdate=B}function jh(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return M},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(A,B,j){const Y=Rt.get(A);Y.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),Rt.get(A.texture).__webglTexture=B,Rt.get(A.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:j,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,B){const j=Rt.get(A);j.__webglFramebuffer=B,j.__useDefaultFramebuffer=B===void 0};const Yh=P.createFramebuffer();this.setRenderTarget=function(A,B=0,j=0){R=A,M=B,E=j;let Y=!0,k=null,at=!1,yt=!1;if(A){const St=Rt.get(A);if(St.__useDefaultFramebuffer!==void 0)wt.bindFramebuffer(P.FRAMEBUFFER,null),Y=!1;else if(St.__webglFramebuffer===void 0)Yt.setupRenderTarget(A);else if(St.__hasExternalTextures)Yt.rebindTextures(A,Rt.get(A.texture).__webglTexture,Rt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const Ft=A.depthTexture;if(St.__boundDepthTexture!==Ft){if(Ft!==null&&Rt.has(Ft)&&(A.width!==Ft.image.width||A.height!==Ft.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Yt.setupDepthRenderbuffer(A)}}const Ot=A.texture;(Ot.isData3DTexture||Ot.isDataArrayTexture||Ot.isCompressedArrayTexture)&&(yt=!0);const kt=Rt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(kt[B])?k=kt[B][j]:k=kt[B],at=!0):A.samples>0&&Yt.useMultisampledRTT(A)===!1?k=Rt.get(A).__webglMultisampledFramebuffer:Array.isArray(kt)?k=kt[j]:k=kt,I.copy(A.viewport),F.copy(A.scissor),z=A.scissorTest}else I.copy(nt).multiplyScalar(D).floor(),F.copy(lt).multiplyScalar(D).floor(),z=et;if(j!==0&&(k=Yh),wt.bindFramebuffer(P.FRAMEBUFFER,k)&&Y&&wt.drawBuffers(A,k),wt.viewport(I),wt.scissor(F),wt.setScissorTest(z),at){const St=Rt.get(A.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+B,St.__webglTexture,j)}else if(yt){const St=B;for(let Ot=0;Ot<A.textures.length;Ot++){const kt=Rt.get(A.textures[Ot]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+Ot,kt.__webglTexture,j,St)}}else if(A!==null&&j!==0){const St=Rt.get(A.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,St.__webglTexture,j)}S=-1},this.readRenderTargetPixels=function(A,B,j,Y,k,at,yt,bt=0){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let St=Rt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&yt!==void 0&&(St=St[yt]),St){wt.bindFramebuffer(P.FRAMEBUFFER,St);try{const Ot=A.textures[bt],kt=Ot.format,Ft=Ot.type;if(!Lt.textureFormatReadable(kt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Lt.textureTypeReadable(Ft)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=A.width-Y&&j>=0&&j<=A.height-k&&(A.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+bt),P.readPixels(B,j,Y,k,Pt.convert(kt),Pt.convert(Ft),at))}finally{const Ot=R!==null?Rt.get(R).__webglFramebuffer:null;wt.bindFramebuffer(P.FRAMEBUFFER,Ot)}}},this.readRenderTargetPixelsAsync=async function(A,B,j,Y,k,at,yt,bt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let St=Rt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&yt!==void 0&&(St=St[yt]),St)if(B>=0&&B<=A.width-Y&&j>=0&&j<=A.height-k){wt.bindFramebuffer(P.FRAMEBUFFER,St);const Ot=A.textures[bt],kt=Ot.format,Ft=Ot.type;if(!Lt.textureFormatReadable(kt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Lt.textureTypeReadable(Ft))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Qt=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,Qt),P.bufferData(P.PIXEL_PACK_BUFFER,at.byteLength,P.STREAM_READ),A.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+bt),P.readPixels(B,j,Y,k,Pt.convert(kt),Pt.convert(Ft),0);const he=R!==null?Rt.get(R).__webglFramebuffer:null;wt.bindFramebuffer(P.FRAMEBUFFER,he);const Te=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await od(P,Te,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,Qt),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,at),P.deleteBuffer(Qt),P.deleteSync(Te),at}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,B=null,j=0){const Y=Math.pow(2,-j),k=Math.floor(A.image.width*Y),at=Math.floor(A.image.height*Y),yt=B!==null?B.x:0,bt=B!==null?B.y:0;Yt.setTexture2D(A,0),P.copyTexSubImage2D(P.TEXTURE_2D,j,0,0,yt,bt,k,at),wt.unbindTexture()};const Kh=P.createFramebuffer(),$h=P.createFramebuffer();this.copyTextureToTexture=function(A,B,j=null,Y=null,k=0,at=null){at===null&&(k!==0?(Gs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),at=k,k=0):at=0);let yt,bt,St,Ot,kt,Ft,Qt,he,Te;const ge=A.isCompressedTexture?A.mipmaps[at]:A.image;if(j!==null)yt=j.max.x-j.min.x,bt=j.max.y-j.min.y,St=j.isBox3?j.max.z-j.min.z:1,Ot=j.min.x,kt=j.min.y,Ft=j.isBox3?j.min.z:0;else{const an=Math.pow(2,-k);yt=Math.floor(ge.width*an),bt=Math.floor(ge.height*an),A.isDataArrayTexture?St=ge.depth:A.isData3DTexture?St=Math.floor(ge.depth*an):St=1,Ot=0,kt=0,Ft=0}Y!==null?(Qt=Y.x,he=Y.y,Te=Y.z):(Qt=0,he=0,Te=0);const fe=Pt.convert(B.format),Ut=Pt.convert(B.type);let ve;B.isData3DTexture?(Yt.setTexture3D(B,0),ve=P.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Yt.setTexture2DArray(B,0),ve=P.TEXTURE_2D_ARRAY):(Yt.setTexture2D(B,0),ve=P.TEXTURE_2D),P.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,B.flipY),P.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),P.pixelStorei(P.UNPACK_ALIGNMENT,B.unpackAlignment);const ne=P.getParameter(P.UNPACK_ROW_LENGTH),Je=P.getParameter(P.UNPACK_IMAGE_HEIGHT),Fi=P.getParameter(P.UNPACK_SKIP_PIXELS),Qe=P.getParameter(P.UNPACK_SKIP_ROWS),xs=P.getParameter(P.UNPACK_SKIP_IMAGES);P.pixelStorei(P.UNPACK_ROW_LENGTH,ge.width),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,ge.height),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Ot),P.pixelStorei(P.UNPACK_SKIP_ROWS,kt),P.pixelStorei(P.UNPACK_SKIP_IMAGES,Ft);const Me=A.isDataArrayTexture||A.isData3DTexture,on=B.isDataArrayTexture||B.isData3DTexture;if(A.isDepthTexture){const an=Rt.get(A),He=Rt.get(B),$e=Rt.get(an.__renderTarget),eo=Rt.get(He.__renderTarget);wt.bindFramebuffer(P.READ_FRAMEBUFFER,$e.__webglFramebuffer),wt.bindFramebuffer(P.DRAW_FRAMEBUFFER,eo.__webglFramebuffer);for(let pi=0;pi<St;pi++)Me&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Rt.get(A).__webglTexture,k,Ft+pi),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,Rt.get(B).__webglTexture,at,Te+pi)),P.blitFramebuffer(Ot,kt,yt,bt,Qt,he,yt,bt,P.DEPTH_BUFFER_BIT,P.NEAREST);wt.bindFramebuffer(P.READ_FRAMEBUFFER,null),wt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(k!==0||A.isRenderTargetTexture||Rt.has(A)){const an=Rt.get(A),He=Rt.get(B);wt.bindFramebuffer(P.READ_FRAMEBUFFER,Kh),wt.bindFramebuffer(P.DRAW_FRAMEBUFFER,$h);for(let $e=0;$e<St;$e++)Me?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,an.__webglTexture,k,Ft+$e):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,an.__webglTexture,k),on?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,He.__webglTexture,at,Te+$e):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,He.__webglTexture,at),k!==0?P.blitFramebuffer(Ot,kt,yt,bt,Qt,he,yt,bt,P.COLOR_BUFFER_BIT,P.NEAREST):on?P.copyTexSubImage3D(ve,at,Qt,he,Te+$e,Ot,kt,yt,bt):P.copyTexSubImage2D(ve,at,Qt,he,Ot,kt,yt,bt);wt.bindFramebuffer(P.READ_FRAMEBUFFER,null),wt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else on?A.isDataTexture||A.isData3DTexture?P.texSubImage3D(ve,at,Qt,he,Te,yt,bt,St,fe,Ut,ge.data):B.isCompressedArrayTexture?P.compressedTexSubImage3D(ve,at,Qt,he,Te,yt,bt,St,fe,ge.data):P.texSubImage3D(ve,at,Qt,he,Te,yt,bt,St,fe,Ut,ge):A.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,at,Qt,he,yt,bt,fe,Ut,ge.data):A.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,at,Qt,he,ge.width,ge.height,fe,ge.data):P.texSubImage2D(P.TEXTURE_2D,at,Qt,he,yt,bt,fe,Ut,ge);P.pixelStorei(P.UNPACK_ROW_LENGTH,ne),P.pixelStorei(P.UNPACK_IMAGE_HEIGHT,Je),P.pixelStorei(P.UNPACK_SKIP_PIXELS,Fi),P.pixelStorei(P.UNPACK_SKIP_ROWS,Qe),P.pixelStorei(P.UNPACK_SKIP_IMAGES,xs),at===0&&B.generateMipmaps&&P.generateMipmap(ve),wt.unbindTexture()},this.initRenderTarget=function(A){Rt.get(A).__webglFramebuffer===void 0&&Yt.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?Yt.setTextureCube(A,0):A.isData3DTexture?Yt.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?Yt.setTexture2DArray(A,0):Yt.setTexture2D(A,0),wt.unbindTexture()},this.resetState=function(){M=0,E=0,R=null,wt.reset(),xt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return In}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=te._getDrawingBufferColorSpace(t),e.unpackColorSpace=te._getUnpackColorSpace()}}const De=.001;function cg(o,t){const e=[];for(let n=0;n<o;++n)e.push(t());return e}function di(o,t){return cg(o,t)}const lg={};function Qr(o,t){lg[o]=t}class Ee{static SetMatrixPrecision(t){if(Ee.MatrixTrackPrecisionChange=!1,t&&!Ee.MatrixUse64Bits&&Ee.MatrixTrackedMatrices)for(let e=0;e<Ee.MatrixTrackedMatrices.length;++e){const n=Ee.MatrixTrackedMatrices[e],i=n._m;n._m=new Array(16);for(let s=0;s<16;++s)n._m[s]=i[s]}Ee.MatrixUse64Bits=t,Ee.MatrixCurrentType=Ee.MatrixUse64Bits?Array:Float32Array,Ee.MatrixTrackedMatrices=null}}Ee.MatrixUse64Bits=!1;Ee.MatrixTrackPrecisionChange=!0;Ee.MatrixCurrentType=Float32Array;Ee.MatrixTrackedMatrices=[];const hg=typeof WeakRef<"u";class ug{constructor(t,e=!1,n,i){this.initialize(t,e,n,i)}initialize(t,e=!1,n,i){return this.mask=t,this.skipNextObservers=e,this.target=n,this.currentTarget=i,this}}class dg{constructor(t,e,n=null){this.callback=t,this.mask=e,this.scope=n,this._willBeUnregistered=!1,this.unregisterOnNextCall=!1,this._remove=null}remove(t=!1){this._remove&&this._remove(t)}}class Wr{static FromPromise(t,e){const n=new Wr;return t.then(i=>{n.notifyObservers(i)}).catch(i=>{if(e)e.notifyObservers(i);else throw i}),n}get observers(){return this._observers}constructor(t,e=!1){this.notifyIfTriggered=e,this._observers=new Array,this._numObserversMarkedAsDeleted=0,this._hasNotified=!1,this._eventState=new ug(0),t&&(this._onObserverAdded=t)}add(t,e=-1,n=!1,i=null,s=!1){if(!t)return null;const r=new dg(t,e,i);r.unregisterOnNextCall=s,n?this._observers.unshift(r):this._observers.push(r),this._onObserverAdded&&this._onObserverAdded(r),this._hasNotified&&this.notifyIfTriggered&&this._lastNotifiedValue!==void 0&&this.notifyObserver(r,this._lastNotifiedValue);const a=hg?new WeakRef(this):{deref:()=>this};return r._remove=(c=!1)=>{const l=a.deref();l&&(c?l.remove(r):l._remove(r))},r}addOnce(t){return this.add(t,void 0,void 0,void 0,!0)}remove(t){return t?(t._remove=null,this._observers.indexOf(t)!==-1?(this._deferUnregister(t),!0):!1):!1}removeCallback(t,e){for(let n=0;n<this._observers.length;n++){const i=this._observers[n];if(!i._willBeUnregistered&&i.callback===t&&(!e||e===i.scope))return this._deferUnregister(i),!0}return!1}_deferUnregister(t){t._willBeUnregistered||(this._numObserversMarkedAsDeleted++,t.unregisterOnNextCall=!1,t._willBeUnregistered=!0,setTimeout(()=>{this._remove(t)},0))}_remove(t,e=!0){if(!t)return!1;const n=this._observers.indexOf(t);return n!==-1?(e&&this._numObserversMarkedAsDeleted--,this._observers.splice(n,1),!0):!1}makeObserverTopPriority(t){this._remove(t,!1),this._observers.unshift(t)}makeObserverBottomPriority(t){this._remove(t,!1),this._observers.push(t)}notifyObservers(t,e=-1,n,i,s){if(this.notifyIfTriggered&&(this._hasNotified=!0,this._lastNotifiedValue=t),!this._observers.length)return!0;const r=this._eventState;r.mask=e,r.target=n,r.currentTarget=i,r.skipNextObservers=!1,r.lastReturnValue=t,r.userInfo=s;for(const a of this._observers)if(!a._willBeUnregistered&&(a.mask&e&&(a.unregisterOnNextCall&&this._deferUnregister(a),a.scope?r.lastReturnValue=a.callback.apply(a.scope,[t,r]):r.lastReturnValue=a.callback(t,r)),r.skipNextObservers))return!1;return!0}notifyObserver(t,e,n=-1){if(this.notifyIfTriggered&&(this._hasNotified=!0,this._lastNotifiedValue=e),t._willBeUnregistered)return;const i=this._eventState;i.mask=n,i.skipNextObservers=!1,t.unregisterOnNextCall&&this._deferUnregister(t),t.callback(e,i)}hasObservers(){return this._observers.length-this._numObserversMarkedAsDeleted>0}clear(){for(;this._observers.length;){const t=this._observers.pop();t&&(t._remove=null)}this._onObserverAdded=null,this._numObserversMarkedAsDeleted=0,this.cleanLastNotifiedState()}cleanLastNotifiedState(){this._hasNotified=!1,this._lastNotifiedValue=void 0}clone(){const t=new Wr;return t._observers=this._observers.slice(0),t}hasSpecificMask(t=-1){for(const e of this._observers)if(e.mask&t||e.mask===t)return!0;return!1}}class Ii{static get LastCreatedEngine(){return this.Instances.length===0?null:this.Instances[this.Instances.length-1]}static get LastCreatedScene(){return this._LastCreatedScene}}Ii.Instances=[];Ii.OnEnginesDisposedObservable=new Wr;Ii._LastCreatedScene=null;Ii.UseFallbackTexture=!0;Ii.FallbackTexture="";function de(o,t,e=1401298e-51){return Math.abs(o-t)<=e}function _e(o,t){return o===t?o:Math.random()*(t-o)+o}function fg(o,t,e){return o+(t-o)*e}function Be(o,t=0,e=1){return Math.min(e,Math.max(t,o))}function pg(o){return o-=Math.PI*2*Math.floor((o+Math.PI)/(Math.PI*2)),o}class Uh{}Uh._UpdateFlagSeed=0;function mg(o,t,e,n=0){const i=o.asArray(),s=t.asArray(),r=i[0],a=i[1],c=i[2],l=i[3],h=i[4],u=i[5],d=i[6],f=i[7],_=i[8],g=i[9],m=i[10],p=i[11],x=i[12],v=i[13],y=i[14],b=i[15],M=s[0],E=s[1],R=s[2],S=s[3],T=s[4],I=s[5],F=s[6],z=s[7],H=s[8],q=s[9],G=s[10],O=s[11],D=s[12],W=s[13],Z=s[14],nt=s[15];e[n]=r*M+a*T+c*H+l*D,e[n+1]=r*E+a*I+c*q+l*W,e[n+2]=r*R+a*F+c*G+l*Z,e[n+3]=r*S+a*z+c*O+l*nt,e[n+4]=h*M+u*T+d*H+f*D,e[n+5]=h*E+u*I+d*q+f*W,e[n+6]=h*R+u*F+d*G+f*Z,e[n+7]=h*S+u*z+d*O+f*nt,e[n+8]=_*M+g*T+m*H+p*D,e[n+9]=_*E+g*I+m*q+p*W,e[n+10]=_*R+g*F+m*G+p*Z,e[n+11]=_*S+g*z+m*O+p*nt,e[n+12]=x*M+v*T+y*H+b*D,e[n+13]=x*E+v*I+y*q+b*W,e[n+14]=x*R+v*F+y*G+b*Z,e[n+15]=x*S+v*z+y*O+b*nt}function _g(o,t,e=0){const n=o.asArray();t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15]}function gg(o,t){const e=o.asArray(),n=e[0],i=e[1],s=e[2],r=e[3],a=e[4],c=e[5],l=e[6],h=e[7],u=e[8],d=e[9],f=e[10],_=e[11],g=e[12],m=e[13],p=e[14],x=e[15],v=f*x-p*_,y=d*x-m*_,b=d*p-m*f,M=u*x-g*_,E=u*p-f*g,R=u*m-g*d,S=+(c*v-l*y+h*b),T=-(a*v-l*M+h*E),I=+(a*y-c*M+h*R),F=-(a*b-c*E+l*R),z=n*S+i*T+s*I+r*F;if(z===0)return!1;const H=1/z,q=l*x-p*h,G=c*x-m*h,O=c*p-m*l,D=a*x-g*h,W=a*p-g*l,Z=a*m-g*c,nt=l*_-f*h,lt=c*_-d*h,et=c*f-d*l,rt=a*_-u*h,ft=a*f-u*l,X=a*d-u*c,K=-(i*v-s*y+r*b),ht=+(n*v-s*M+r*E),mt=-(n*y-i*M+r*R),ct=+(n*b-i*E+s*R),Tt=+(i*q-s*G+r*O),re=-(n*q-s*D+r*W),P=+(n*G-i*D+r*Z),ee=-(n*O-i*W+s*Z),zt=-(i*nt-s*lt+r*et),Lt=+(n*nt-s*rt+r*ft),wt=-(n*lt-i*rt+r*X),ce=+(n*et-i*ft+s*X);return t[0]=S*H,t[1]=K*H,t[2]=Tt*H,t[3]=zt*H,t[4]=T*H,t[5]=ht*H,t[6]=re*H,t[7]=Lt*H,t[8]=I*H,t[9]=mt*H,t[10]=P*H,t[11]=wt*H,t[12]=F*H,t[13]=ct*H,t[14]=ee*H,t[15]=ce*H,!0}const qe=o=>parseInt(o.toString().replace(/\W/g,""));class Ht{constructor(t=0,e=0){this.x=t,this.y=e}toString(){return`{X: ${this.x} Y: ${this.y}}`}getClassName(){return"Vector2"}getHashCode(){const t=qe(this.x),e=qe(this.y);let n=t;return n=n*397^e,n}toArray(t,e=0){return t[e]=this.x,t[e+1]=this.y,this}fromArray(t,e=0){return Ht.FromArrayToRef(t,e,this),this}asArray(){return[this.x,this.y]}copyFrom(t){return this.x=t.x,this.y=t.y,this}copyFromFloats(t,e){return this.x=t,this.y=e,this}set(t,e){return this.copyFromFloats(t,e)}setAll(t){return this.copyFromFloats(t,t)}add(t){return new Ht(this.x+t.x,this.y+t.y)}addToRef(t,e){return e.x=this.x+t.x,e.y=this.y+t.y,e}addInPlace(t){return this.x+=t.x,this.y+=t.y,this}addInPlaceFromFloats(t,e){return this.x+=t,this.y+=e,this}addVector3(t){return new Ht(this.x+t.x,this.y+t.y)}subtract(t){return new Ht(this.x-t.x,this.y-t.y)}subtractToRef(t,e){return e.x=this.x-t.x,e.y=this.y-t.y,e}subtractInPlace(t){return this.x-=t.x,this.y-=t.y,this}multiplyInPlace(t){return this.x*=t.x,this.y*=t.y,this}multiply(t){return new Ht(this.x*t.x,this.y*t.y)}multiplyToRef(t,e){return e.x=this.x*t.x,e.y=this.y*t.y,e}multiplyByFloats(t,e){return new Ht(this.x*t,this.y*e)}divide(t){return new Ht(this.x/t.x,this.y/t.y)}divideToRef(t,e){return e.x=this.x/t.x,e.y=this.y/t.y,e}divideInPlace(t){return this.x=this.x/t.x,this.y=this.y/t.y,this}minimizeInPlace(t){return this.minimizeInPlaceFromFloats(t.x,t.y)}maximizeInPlace(t){return this.maximizeInPlaceFromFloats(t.x,t.y)}minimizeInPlaceFromFloats(t,e){return this.x=Math.min(t,this.x),this.y=Math.min(e,this.y),this}maximizeInPlaceFromFloats(t,e){return this.x=Math.max(t,this.x),this.y=Math.max(e,this.y),this}subtractFromFloats(t,e){return new Ht(this.x-t,this.y-e)}subtractFromFloatsToRef(t,e,n){return n.x=this.x-t,n.y=this.y-e,n}negate(){return new Ht(-this.x,-this.y)}negateInPlace(){return this.x*=-1,this.y*=-1,this}negateToRef(t){return t.x=-this.x,t.y=-this.y,t}scaleInPlace(t){return this.x*=t,this.y*=t,this}scale(t){return new Ht(this.x*t,this.y*t)}scaleToRef(t,e){return e.x=this.x*t,e.y=this.y*t,e}scaleAndAddToRef(t,e){return e.x+=this.x*t,e.y+=this.y*t,e}equals(t){return t&&this.x===t.x&&this.y===t.y}equalsWithEpsilon(t,e=De){return t&&de(this.x,t.x,e)&&de(this.y,t.y,e)}equalsToFloats(t,e){return this.x===t&&this.y===e}floor(){return new Ht(Math.floor(this.x),Math.floor(this.y))}floorToRef(t){return t.x=Math.floor(this.x),t.y=Math.floor(this.y),t}fract(){return new Ht(this.x-Math.floor(this.x),this.y-Math.floor(this.y))}fractToRef(t){return t.x=this.x-Math.floor(this.x),t.y=this.y-Math.floor(this.y),t}rotate(t){return this.rotateToRef(t,new Ht)}rotateToRef(t,e){const n=Math.cos(t),i=Math.sin(t);return e.x=n*this.x-i*this.y,e.y=i*this.x+n*this.y,e}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}lengthSquared(){return this.x*this.x+this.y*this.y}normalize(){return this.normalizeFromLength(this.length())}normalizeFromLength(t){return t===0||t===1?this:this.scaleInPlace(1/t)}normalizeToNew(){const t=new Ht;return this.normalizeToRef(t),t}normalizeToRef(t){const e=this.length();return e===0&&(t.x=this.x,t.y=this.y),this.scaleToRef(1/e,t)}clone(){return new Ht(this.x,this.y)}dot(t){return this.x*t.x+this.y*t.y}static Zero(){return new Ht(0,0)}static One(){return new Ht(1,1)}static Random(t=0,e=1){return new Ht(_e(t,e),_e(t,e))}static RandomToRef(t=0,e=1,n){return n.copyFromFloats(_e(t,e),_e(t,e))}static get ZeroReadOnly(){return Ht._ZeroReadOnly}static FromArray(t,e=0){return new Ht(t[e],t[e+1])}static FromArrayToRef(t,e,n){return n.x=t[e],n.y=t[e+1],n}static FromFloatsToRef(t,e,n){return n.copyFromFloats(t,e),n}static CatmullRom(t,e,n,i,s){const r=s*s,a=s*r,c=.5*(2*e.x+(-t.x+n.x)*s+(2*t.x-5*e.x+4*n.x-i.x)*r+(-t.x+3*e.x-3*n.x+i.x)*a),l=.5*(2*e.y+(-t.y+n.y)*s+(2*t.y-5*e.y+4*n.y-i.y)*r+(-t.y+3*e.y-3*n.y+i.y)*a);return new Ht(c,l)}static ClampToRef(t,e,n,i){return i.x=Be(t.x,e.x,n.x),i.y=Be(t.y,e.y,n.y),i}static Clamp(t,e,n){const i=Be(t.x,e.x,n.x),s=Be(t.y,e.y,n.y);return new Ht(i,s)}static Hermite(t,e,n,i,s){const r=s*s,a=s*r,c=2*a-3*r+1,l=-2*a+3*r,h=a-2*r+s,u=a-r,d=t.x*c+n.x*l+e.x*h+i.x*u,f=t.y*c+n.y*l+e.y*h+i.y*u;return new Ht(d,f)}static Hermite1stDerivative(t,e,n,i,s){return this.Hermite1stDerivativeToRef(t,e,n,i,s,new Ht)}static Hermite1stDerivativeToRef(t,e,n,i,s,r){const a=s*s;return r.x=(a-s)*6*t.x+(3*a-4*s+1)*e.x+(-a+s)*6*n.x+(3*a-2*s)*i.x,r.y=(a-s)*6*t.y+(3*a-4*s+1)*e.y+(-a+s)*6*n.y+(3*a-2*s)*i.y,r}static Lerp(t,e,n){return Ht.LerpToRef(t,e,n,new Ht)}static LerpToRef(t,e,n,i){return i.x=t.x+(e.x-t.x)*n,i.y=t.y+(e.y-t.y)*n,i}static Dot(t,e){return t.x*e.x+t.y*e.y}static Normalize(t){return Ht.NormalizeToRef(t,new Ht)}static NormalizeToRef(t,e){return t.normalizeToRef(e),e}static Minimize(t,e){const n=t.x<e.x?t.x:e.x,i=t.y<e.y?t.y:e.y;return new Ht(n,i)}static Maximize(t,e){const n=t.x>e.x?t.x:e.x,i=t.y>e.y?t.y:e.y;return new Ht(n,i)}static Transform(t,e){return Ht.TransformToRef(t,e,new Ht)}static TransformToRef(t,e,n){const i=e.m,s=t.x*i[0]+t.y*i[4]+i[12],r=t.x*i[1]+t.y*i[5]+i[13];return n.x=s,n.y=r,n}static PointInTriangle(t,e,n,i){const s=.5*(-n.y*i.x+e.y*(-n.x+i.x)+e.x*(n.y-i.y)+n.x*i.y),r=s<0?-1:1,a=(e.y*i.x-e.x*i.y+(i.y-e.y)*t.x+(e.x-i.x)*t.y)*r,c=(e.x*n.y-e.y*n.x+(e.y-n.y)*t.x+(n.x-e.x)*t.y)*r;return a>0&&c>0&&a+c<2*s*r}static Distance(t,e){return Math.sqrt(Ht.DistanceSquared(t,e))}static DistanceSquared(t,e){const n=t.x-e.x,i=t.y-e.y;return n*n+i*i}static Center(t,e){return Ht.CenterToRef(t,e,new Ht)}static CenterToRef(t,e,n){return n.copyFromFloats((t.x+e.x)/2,(t.y+e.y)/2)}static DistanceOfPointFromSegment(t,e,n){const i=Ht.DistanceSquared(e,n);if(i===0)return Ht.Distance(t,e);const s=n.subtract(e),r=Math.max(0,Math.min(1,Ht.Dot(t.subtract(e),s)/i)),a=e.add(s.multiplyByFloats(r,r));return Ht.Distance(t,a)}}Ht._V8PerformanceHack=new Ht(.5,.5);Ht._ZeroReadOnly=Ht.Zero();Object.defineProperties(Ht.prototype,{dimension:{value:[2]},rank:{value:1}});class N{get x(){return this._x}set x(t){this._x=t,this._isDirty=!0}get y(){return this._y}set y(t){this._y=t,this._isDirty=!0}get z(){return this._z}set z(t){this._z=t,this._isDirty=!0}constructor(t=0,e=0,n=0){this._isDirty=!0,this._x=t,this._y=e,this._z=n}toString(){return`{X: ${this._x} Y: ${this._y} Z: ${this._z}}`}getClassName(){return"Vector3"}getHashCode(){const t=qe(this._x),e=qe(this._y),n=qe(this._z);let i=t;return i=i*397^e,i=i*397^n,i}asArray(){return[this._x,this._y,this._z]}toArray(t,e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,this}fromArray(t,e=0){return N.FromArrayToRef(t,e,this),this}toQuaternion(){return Mt.RotationYawPitchRoll(this._y,this._x,this._z)}addInPlace(t){return this._x+=t._x,this._y+=t._y,this._z+=t._z,this._isDirty=!0,this}addInPlaceFromFloats(t,e,n){return this._x+=t,this._y+=e,this._z+=n,this._isDirty=!0,this}add(t){return new N(this._x+t._x,this._y+t._y,this._z+t._z)}addToRef(t,e){return e._x=this._x+t._x,e._y=this._y+t._y,e._z=this._z+t._z,e._isDirty=!0,e}subtractInPlace(t){return this._x-=t._x,this._y-=t._y,this._z-=t._z,this._isDirty=!0,this}subtract(t){return new N(this._x-t._x,this._y-t._y,this._z-t._z)}subtractToRef(t,e){return this.subtractFromFloatsToRef(t._x,t._y,t._z,e)}subtractFromFloats(t,e,n){return new N(this._x-t,this._y-e,this._z-n)}subtractFromFloatsToRef(t,e,n,i){return i._x=this._x-t,i._y=this._y-e,i._z=this._z-n,i._isDirty=!0,i}negate(){return new N(-this._x,-this._y,-this._z)}negateInPlace(){return this._x*=-1,this._y*=-1,this._z*=-1,this._isDirty=!0,this}negateToRef(t){return t._x=this._x*-1,t._y=this._y*-1,t._z=this._z*-1,t._isDirty=!0,t}scaleInPlace(t){return this._x*=t,this._y*=t,this._z*=t,this._isDirty=!0,this}scale(t){return new N(this._x*t,this._y*t,this._z*t)}scaleToRef(t,e){return e._x=this._x*t,e._y=this._y*t,e._z=this._z*t,e._isDirty=!0,e}getNormalToRef(t){const e=this.length();let n=Math.acos(this._y/e);const i=Math.atan2(this._z,this._x);n>Math.PI/2?n-=Math.PI/2:n+=Math.PI/2;const s=e*Math.sin(n)*Math.cos(i),r=e*Math.cos(n),a=e*Math.sin(n)*Math.sin(i);return t.set(s,r,a),t}applyRotationQuaternionToRef(t,e){const n=this._x,i=this._y,s=this._z,r=t._x,a=t._y,c=t._z,l=t._w,h=2*(a*s-c*i),u=2*(c*n-r*s),d=2*(r*i-a*n);return e._x=n+l*h+a*d-c*u,e._y=i+l*u+c*h-r*d,e._z=s+l*d+r*u-a*h,e._isDirty=!0,e}applyRotationQuaternionInPlace(t){return this.applyRotationQuaternionToRef(t,this)}applyRotationQuaternion(t){return this.applyRotationQuaternionToRef(t,new N)}scaleAndAddToRef(t,e){return e._x+=this._x*t,e._y+=this._y*t,e._z+=this._z*t,e._isDirty=!0,e}projectOnPlane(t,e){return this.projectOnPlaneToRef(t,e,new N)}projectOnPlaneToRef(t,e,n){const i=t.normal,s=t.d,r=it.Vector3[0];this.subtractToRef(e,r),r.normalize();const a=N.Dot(r,i);if(Math.abs(a)<1e-10)n.setAll(1/0);else{const c=-(N.Dot(e,i)+s)/a,l=r.scaleInPlace(c);e.addToRef(l,n)}return n}equals(t){return t&&this._x===t._x&&this._y===t._y&&this._z===t._z}equalsWithEpsilon(t,e=De){return t&&de(this._x,t._x,e)&&de(this._y,t._y,e)&&de(this._z,t._z,e)}equalsToFloats(t,e,n){return this._x===t&&this._y===e&&this._z===n}multiplyInPlace(t){return this._x*=t._x,this._y*=t._y,this._z*=t._z,this._isDirty=!0,this}multiply(t){return this.multiplyByFloats(t._x,t._y,t._z)}multiplyToRef(t,e){return e._x=this._x*t._x,e._y=this._y*t._y,e._z=this._z*t._z,e._isDirty=!0,e}multiplyByFloats(t,e,n){return new N(this._x*t,this._y*e,this._z*n)}divide(t){return new N(this._x/t._x,this._y/t._y,this._z/t._z)}divideToRef(t,e){return e._x=this._x/t._x,e._y=this._y/t._y,e._z=this._z/t._z,e._isDirty=!0,e}divideInPlace(t){return this._x=this._x/t._x,this._y=this._y/t._y,this._z=this._z/t._z,this._isDirty=!0,this}minimizeInPlace(t){return this.minimizeInPlaceFromFloats(t._x,t._y,t._z)}maximizeInPlace(t){return this.maximizeInPlaceFromFloats(t._x,t._y,t._z)}minimizeInPlaceFromFloats(t,e,n){return t<this._x&&(this.x=t),e<this._y&&(this.y=e),n<this._z&&(this.z=n),this}maximizeInPlaceFromFloats(t,e,n){return t>this._x&&(this.x=t),e>this._y&&(this.y=e),n>this._z&&(this.z=n),this}isNonUniformWithinEpsilon(t){const e=Math.abs(this._x),n=Math.abs(this._y);if(!de(e,n,t))return!0;const i=Math.abs(this._z);return!de(e,i,t)||!de(n,i,t)}get isNonUniform(){const t=Math.abs(this._x),e=Math.abs(this._y);if(t!==e)return!0;const n=Math.abs(this._z);return t!==n}floorToRef(t){return t._x=Math.floor(this._x),t._y=Math.floor(this._y),t._z=Math.floor(this._z),t._isDirty=!0,t}floor(){return new N(Math.floor(this._x),Math.floor(this._y),Math.floor(this._z))}fractToRef(t){return t._x=this._x-Math.floor(this._x),t._y=this._y-Math.floor(this._y),t._z=this._z-Math.floor(this._z),t._isDirty=!0,t}fract(){return new N(this._x-Math.floor(this._x),this._y-Math.floor(this._y),this._z-Math.floor(this._z))}length(){return Math.sqrt(this.lengthSquared())}lengthSquared(){return this._x*this._x+this._y*this._y+this._z*this._z}get hasAZeroComponent(){return this._x*this._y*this._z===0}normalize(){return this.normalizeFromLength(this.length())}reorderInPlace(t){if(t=t.toLowerCase(),t==="xyz")return this;const e=it.Vector3[0].copyFrom(this);return this.x=e[t[0]],this.y=e[t[1]],this.z=e[t[2]],this}rotateByQuaternionToRef(t,e){return t.toRotationMatrix(it.Matrix[0]),N.TransformCoordinatesToRef(this,it.Matrix[0],e),e}rotateByQuaternionAroundPointToRef(t,e,n){return this.subtractToRef(e,it.Vector3[0]),it.Vector3[0].rotateByQuaternionToRef(t,it.Vector3[0]),e.addToRef(it.Vector3[0],n),n}cross(t){return N.CrossToRef(this,t,new N)}normalizeFromLength(t){return t===0||t===1?this:this.scaleInPlace(1/t)}normalizeToNew(){return this.normalizeToRef(new N)}normalizeToRef(t){const e=this.length();return e===0||e===1?(t._x=this._x,t._y=this._y,t._z=this._z,t._isDirty=!0,t):this.scaleToRef(1/e,t)}clone(){return new N(this._x,this._y,this._z)}copyFrom(t){return this.copyFromFloats(t._x,t._y,t._z)}copyFromFloats(t,e,n){return this._x=t,this._y=e,this._z=n,this._isDirty=!0,this}set(t,e,n){return this.copyFromFloats(t,e,n)}setAll(t){return this._x=this._y=this._z=t,this._isDirty=!0,this}static GetClipFactor(t,e,n,i){const s=N.Dot(t,n),r=N.Dot(e,n);return(s-i)/(s-r)}static GetAngleBetweenVectors(t,e,n){const i=t.normalizeToRef(it.Vector3[1]),s=e.normalizeToRef(it.Vector3[2]);let r=N.Dot(i,s);r=Be(r,-1,1);const a=Math.acos(r),c=it.Vector3[3];return N.CrossToRef(i,s,c),N.Dot(c,n)>0?isNaN(a)?0:a:isNaN(a)?-Math.PI:-Math.acos(r)}static GetAngleBetweenVectorsOnPlane(t,e,n){it.Vector3[0].copyFrom(t);const i=it.Vector3[0];it.Vector3[1].copyFrom(e);const s=it.Vector3[1];it.Vector3[2].copyFrom(n);const r=it.Vector3[2],a=it.Vector3[3],c=it.Vector3[4];i.normalize(),s.normalize(),r.normalize(),N.CrossToRef(r,i,a),N.CrossToRef(a,r,c);const l=Math.atan2(N.Dot(s,a),N.Dot(s,c));return pg(l)}static PitchYawRollToMoveBetweenPointsToRef(t,e,n){const i=vn.Vector3[0];return e.subtractToRef(t,i),n._y=Math.atan2(i.x,i.z)||0,n._x=Math.atan2(Math.sqrt(i.x**2+i.z**2),i.y)||0,n._z=0,n._isDirty=!0,n}static PitchYawRollToMoveBetweenPoints(t,e){const n=N.Zero();return N.PitchYawRollToMoveBetweenPointsToRef(t,e,n)}static SlerpToRef(t,e,n,i){n=Be(n,0,1);const s=it.Vector3[0],r=it.Vector3[1];s.copyFrom(t);const a=s.length();s.normalizeFromLength(a),r.copyFrom(e);const c=r.length();r.normalizeFromLength(c);const l=N.Dot(s,r);let h,u;if(l<1-De){const d=Math.acos(l),f=1/Math.sin(d);h=Math.sin((1-n)*d)*f,u=Math.sin(n*d)*f}else h=1-n,u=n;return s.scaleInPlace(h),r.scaleInPlace(u),i.copyFrom(s).addInPlace(r),i.scaleInPlace(fg(a,c,n)),i}static SmoothToRef(t,e,n,i,s){return N.SlerpToRef(t,e,i===0?1:n/i,s),s}static FromArray(t,e=0){return new N(t[e],t[e+1],t[e+2])}static FromFloatArray(t,e){return N.FromArray(t,e)}static FromArrayToRef(t,e,n){return n._x=t[e],n._y=t[e+1],n._z=t[e+2],n._isDirty=!0,n}static FromFloatArrayToRef(t,e,n){return N.FromArrayToRef(t,e,n)}static FromFloatsToRef(t,e,n,i){return i.copyFromFloats(t,e,n),i}static Zero(){return new N(0,0,0)}static One(){return new N(1,1,1)}static Up(){return new N(0,1,0)}static get UpReadOnly(){return N._UpReadOnly}static get DownReadOnly(){return N._DownReadOnly}static get RightReadOnly(){return N._RightReadOnly}static get LeftReadOnly(){return N._LeftReadOnly}static get LeftHandedForwardReadOnly(){return N._LeftHandedForwardReadOnly}static get RightHandedForwardReadOnly(){return N._RightHandedForwardReadOnly}static get LeftHandedBackwardReadOnly(){return N._LeftHandedBackwardReadOnly}static get RightHandedBackwardReadOnly(){return N._RightHandedBackwardReadOnly}static get ZeroReadOnly(){return N._ZeroReadOnly}static get OneReadOnly(){return N._OneReadOnly}static Down(){return new N(0,-1,0)}static Forward(t=!1){return new N(0,0,t?-1:1)}static Backward(t=!1){return new N(0,0,t?1:-1)}static Right(){return new N(1,0,0)}static Left(){return new N(-1,0,0)}static Random(t=0,e=1){return new N(_e(t,e),_e(t,e),_e(t,e))}static RandomToRef(t=0,e=1,n){return n.copyFromFloats(_e(t,e),_e(t,e),_e(t,e))}static TransformCoordinates(t,e){const n=N.Zero();return N.TransformCoordinatesToRef(t,e,n),n}static TransformCoordinatesToRef(t,e,n){return N.TransformCoordinatesFromFloatsToRef(t._x,t._y,t._z,e,n),n}static TransformCoordinatesFromFloatsToRef(t,e,n,i,s){const r=i.m,a=t*r[0]+e*r[4]+n*r[8]+r[12],c=t*r[1]+e*r[5]+n*r[9]+r[13],l=t*r[2]+e*r[6]+n*r[10]+r[14],h=1/(t*r[3]+e*r[7]+n*r[11]+r[15]);return s._x=a*h,s._y=c*h,s._z=l*h,s._isDirty=!0,s}static TransformNormal(t,e){const n=N.Zero();return N.TransformNormalToRef(t,e,n),n}static TransformNormalToRef(t,e,n){return this.TransformNormalFromFloatsToRef(t._x,t._y,t._z,e,n),n}static TransformNormalFromFloatsToRef(t,e,n,i,s){const r=i.m;return s._x=t*r[0]+e*r[4]+n*r[8],s._y=t*r[1]+e*r[5]+n*r[9],s._z=t*r[2]+e*r[6]+n*r[10],s._isDirty=!0,s}static CatmullRom(t,e,n,i,s){const r=s*s,a=s*r,c=.5*(2*e._x+(-t._x+n._x)*s+(2*t._x-5*e._x+4*n._x-i._x)*r+(-t._x+3*e._x-3*n._x+i._x)*a),l=.5*(2*e._y+(-t._y+n._y)*s+(2*t._y-5*e._y+4*n._y-i._y)*r+(-t._y+3*e._y-3*n._y+i._y)*a),h=.5*(2*e._z+(-t._z+n._z)*s+(2*t._z-5*e._z+4*n._z-i._z)*r+(-t._z+3*e._z-3*n._z+i._z)*a);return new N(c,l,h)}static Clamp(t,e,n){const i=new N;return N.ClampToRef(t,e,n,i),i}static ClampToRef(t,e,n,i){let s=t._x;s=s>n._x?n._x:s,s=s<e._x?e._x:s;let r=t._y;r=r>n._y?n._y:r,r=r<e._y?e._y:r;let a=t._z;return a=a>n._z?n._z:a,a=a<e._z?e._z:a,i.copyFromFloats(s,r,a),i}static CheckExtends(t,e,n){e.minimizeInPlace(t),n.maximizeInPlace(t)}static Hermite(t,e,n,i,s){const r=s*s,a=s*r,c=2*a-3*r+1,l=-2*a+3*r,h=a-2*r+s,u=a-r,d=t._x*c+n._x*l+e._x*h+i._x*u,f=t._y*c+n._y*l+e._y*h+i._y*u,_=t._z*c+n._z*l+e._z*h+i._z*u;return new N(d,f,_)}static Hermite1stDerivative(t,e,n,i,s){const r=new N;return this.Hermite1stDerivativeToRef(t,e,n,i,s,r),r}static Hermite1stDerivativeToRef(t,e,n,i,s,r){const a=s*s;return r._x=(a-s)*6*t._x+(3*a-4*s+1)*e._x+(-a+s)*6*n._x+(3*a-2*s)*i._x,r._y=(a-s)*6*t._y+(3*a-4*s+1)*e._y+(-a+s)*6*n._y+(3*a-2*s)*i._y,r._z=(a-s)*6*t._z+(3*a-4*s+1)*e._z+(-a+s)*6*n._z+(3*a-2*s)*i._z,r._isDirty=!0,r}static Lerp(t,e,n){const i=new N(0,0,0);return N.LerpToRef(t,e,n,i),i}static LerpToRef(t,e,n,i){return i._x=t._x+(e._x-t._x)*n,i._y=t._y+(e._y-t._y)*n,i._z=t._z+(e._z-t._z)*n,i._isDirty=!0,i}static Dot(t,e){return t._x*e._x+t._y*e._y+t._z*e._z}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z}static Cross(t,e){const n=new N;return N.CrossToRef(t,e,n),n}static CrossToRef(t,e,n){const i=t._y*e._z-t._z*e._y,s=t._z*e._x-t._x*e._z,r=t._x*e._y-t._y*e._x;return n.copyFromFloats(i,s,r),n}static Normalize(t){const e=N.Zero();return N.NormalizeToRef(t,e),e}static NormalizeToRef(t,e){return t.normalizeToRef(e),e}static Project(t,e,n,i){const s=new N;return N.ProjectToRef(t,e,n,i,s),s}static ProjectToRef(t,e,n,i,s){const r=i.width,a=i.height,c=i.x,l=i.y,h=it.Matrix[1],u=Ii.LastCreatedEngine?.isNDCHalfZRange,d=u?1:.5,f=u?0:.5;J.FromValuesToRef(r/2,0,0,0,0,-a/2,0,0,0,0,d,0,c+r/2,a/2+l,f,1,h);const _=it.Matrix[0];return e.multiplyToRef(n,_),_.multiplyToRef(h,_),N.TransformCoordinatesToRef(t,_,s),s}static Reflect(t,e){return this.ReflectToRef(t,e,new N)}static ReflectToRef(t,e,n){const i=vn.Vector3[0];return i.copyFrom(e).scaleInPlace(2*N.Dot(t,e)),n.copyFrom(t).subtractInPlace(i)}static UnprojectFromTransform(t,e,n,i,s){return this.Unproject(t,e,n,i,s,J.IdentityReadOnly)}static Unproject(t,e,n,i,s,r){const a=new N;return N.UnprojectToRef(t,e,n,i,s,r,a),a}static UnprojectToRef(t,e,n,i,s,r,a){return N.UnprojectFloatsToRef(t._x,t._y,t._z,e,n,i,s,r,a),a}static UnprojectFloatsToRef(t,e,n,i,s,r,a,c,l){const h=it.Matrix[0];r.multiplyToRef(a,h),h.multiplyToRef(c,h),h.invert();const u=it.Vector3[0];return u.x=t/i*2-1,u.y=-(e/s*2-1),Ii.LastCreatedEngine?.isNDCHalfZRange?u.z=n:u.z=2*n-1,N.TransformCoordinatesToRef(u,h,l),l}static Minimize(t,e){const n=new N;return n.copyFrom(t),n.minimizeInPlace(e),n}static Maximize(t,e){const n=new N;return n.copyFrom(t),n.maximizeInPlace(e),n}static Distance(t,e){return Math.sqrt(N.DistanceSquared(t,e))}static DistanceSquared(t,e){const n=t._x-e._x,i=t._y-e._y,s=t._z-e._z;return n*n+i*i+s*s}static ProjectOnTriangleToRef(t,e,n,i,s){const r=it.Vector3[0],a=it.Vector3[1],c=it.Vector3[2],l=it.Vector3[3],h=it.Vector3[4];n.subtractToRef(e,r),i.subtractToRef(e,a),i.subtractToRef(n,c);const u=r.length(),d=a.length(),f=c.length();if(u<De||d<De||f<De)return s.copyFrom(e),N.Distance(t,e);t.subtractToRef(e,h),N.CrossToRef(r,a,l);const _=l.length();if(_<De)return s.copyFrom(e),N.Distance(t,e);l.normalizeFromLength(_);let g=h.length();if(g<De)return s.copyFrom(e),0;h.normalizeFromLength(g);const m=N.Dot(l,h),p=it.Vector3[5],x=it.Vector3[6];p.copyFrom(l).scaleInPlace(-g*m),x.copyFrom(t).addInPlace(p);const v=it.Vector3[4],y=it.Vector3[5],b=it.Vector3[7],M=it.Vector3[8];v.copyFrom(r).scaleInPlace(1/u),M.copyFrom(a).scaleInPlace(1/d),v.addInPlace(M).scaleInPlace(-1),y.copyFrom(r).scaleInPlace(-1/u),M.copyFrom(c).scaleInPlace(1/f),y.addInPlace(M).scaleInPlace(-1),b.copyFrom(c).scaleInPlace(-1/f),M.copyFrom(a).scaleInPlace(-1/d),b.addInPlace(M).scaleInPlace(-1);const E=it.Vector3[9];let R;E.copyFrom(x).subtractInPlace(e),N.CrossToRef(v,E,M),R=N.Dot(M,l);const S=R;E.copyFrom(x).subtractInPlace(n),N.CrossToRef(y,E,M),R=N.Dot(M,l);const T=R;E.copyFrom(x).subtractInPlace(i),N.CrossToRef(b,E,M),R=N.Dot(M,l);const I=R,F=it.Vector3[10];let z,H;S>0&&T<0?(F.copyFrom(r),z=e,H=n):T>0&&I<0?(F.copyFrom(c),z=n,H=i):(F.copyFrom(a).scaleInPlace(-1),z=i,H=e);const q=it.Vector3[9],G=it.Vector3[4];if(z.subtractToRef(x,M),H.subtractToRef(x,q),N.CrossToRef(M,q,G),!(N.Dot(G,l)<0))return s.copyFrom(x),Math.abs(g*m);const D=it.Vector3[5];N.CrossToRef(F,G,D),D.normalize();const W=it.Vector3[9];W.copyFrom(z).subtractInPlace(x);const Z=W.length();if(Z<De)return s.copyFrom(z),N.Distance(t,z);W.normalizeFromLength(Z);const nt=N.Dot(D,W),lt=it.Vector3[7];lt.copyFrom(x).addInPlace(D.scaleInPlace(Z*nt)),M.copyFrom(lt).subtractInPlace(z),g=F.length(),F.normalizeFromLength(g);let et=N.Dot(M,F)/Math.max(g,De);return et=Be(et,0,1),lt.copyFrom(z).addInPlace(F.scaleInPlace(et*g)),s.copyFrom(lt),N.Distance(t,lt)}static Center(t,e){return N.CenterToRef(t,e,N.Zero())}static CenterToRef(t,e,n){return n.copyFromFloats((t._x+e._x)/2,(t._y+e._y)/2,(t._z+e._z)/2)}static RotationFromAxis(t,e,n){const i=new N;return N.RotationFromAxisToRef(t,e,n,i),i}static RotationFromAxisToRef(t,e,n,i){const s=it.Quaternion[0];return Mt.RotationQuaternionFromAxisToRef(t,e,n,s),s.toEulerAnglesToRef(i),i}}N._V8PerformanceHack=new N(.5,.5,.5);N._UpReadOnly=N.Up();N._DownReadOnly=N.Down();N._LeftHandedForwardReadOnly=N.Forward(!1);N._RightHandedForwardReadOnly=N.Forward(!0);N._LeftHandedBackwardReadOnly=N.Backward(!1);N._RightHandedBackwardReadOnly=N.Backward(!0);N._RightReadOnly=N.Right();N._LeftReadOnly=N.Left();N._ZeroReadOnly=N.Zero();N._OneReadOnly=N.One();Object.defineProperties(N.prototype,{dimension:{value:[3]},rank:{value:1}});class Wt{get x(){return this._x}set x(t){this._x=t,this._isDirty=!0}get y(){return this._y}set y(t){this._y=t,this._isDirty=!0}get z(){return this._z}set z(t){this._z=t,this._isDirty=!0}get w(){return this._w}set w(t){this._w=t,this._isDirty=!0}constructor(t=0,e=0,n=0,i=0){this._isDirty=!0,this._x=t,this._y=e,this._z=n,this._w=i}toString(){return`{X: ${this._x} Y: ${this._y} Z: ${this._z} W: ${this._w}}`}getClassName(){return"Vector4"}getHashCode(){const t=qe(this._x),e=qe(this._y),n=qe(this._z),i=qe(this._w);let s=t;return s=s*397^e,s=s*397^n,s=s*397^i,s}asArray(){return[this._x,this._y,this._z,this._w]}toArray(t,e){return e===void 0&&(e=0),t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,this}fromArray(t,e=0){return Wt.FromArrayToRef(t,e,this),this}addInPlace(t){return this.x+=t._x,this.y+=t._y,this.z+=t._z,this.w+=t._w,this}addInPlaceFromFloats(t,e,n,i){return this.x+=t,this.y+=e,this.z+=n,this.w+=i,this}add(t){return new Wt(this._x+t.x,this._y+t.y,this._z+t.z,this._w+t.w)}addToRef(t,e){return e.x=this._x+t.x,e.y=this._y+t.y,e.z=this._z+t.z,e.w=this._w+t.w,e}subtractInPlace(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subtract(t){return new Wt(this._x-t.x,this._y-t.y,this._z-t.z,this._w-t.w)}subtractToRef(t,e){return e.x=this._x-t.x,e.y=this._y-t.y,e.z=this._z-t.z,e.w=this._w-t.w,e}subtractFromFloats(t,e,n,i){return new Wt(this._x-t,this._y-e,this._z-n,this._w-i)}subtractFromFloatsToRef(t,e,n,i,s){return s.x=this._x-t,s.y=this._y-e,s.z=this._z-n,s.w=this._w-i,s}negate(){return new Wt(-this._x,-this._y,-this._z,-this._w)}negateInPlace(){return this.x*=-1,this.y*=-1,this.z*=-1,this.w*=-1,this}negateToRef(t){return t.x=-this._x,t.y=-this._y,t.z=-this._z,t.w=-this._w,t}scaleInPlace(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}scale(t){return new Wt(this._x*t,this._y*t,this._z*t,this._w*t)}scaleToRef(t,e){return e.x=this._x*t,e.y=this._y*t,e.z=this._z*t,e.w=this._w*t,e}scaleAndAddToRef(t,e){return e.x+=this._x*t,e.y+=this._y*t,e.z+=this._z*t,e.w+=this._w*t,e}equals(t){return t&&this._x===t.x&&this._y===t.y&&this._z===t.z&&this._w===t.w}equalsWithEpsilon(t,e=De){return t&&de(this._x,t.x,e)&&de(this._y,t.y,e)&&de(this._z,t.z,e)&&de(this._w,t.w,e)}equalsToFloats(t,e,n,i){return this._x===t&&this._y===e&&this._z===n&&this._w===i}multiplyInPlace(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiply(t){return new Wt(this._x*t.x,this._y*t.y,this._z*t.z,this._w*t.w)}multiplyToRef(t,e){return e.x=this._x*t.x,e.y=this._y*t.y,e.z=this._z*t.z,e.w=this._w*t.w,e}multiplyByFloats(t,e,n,i){return new Wt(this._x*t,this._y*e,this._z*n,this._w*i)}divide(t){return new Wt(this._x/t.x,this._y/t.y,this._z/t.z,this._w/t.w)}divideToRef(t,e){return e.x=this._x/t.x,e.y=this._y/t.y,e.z=this._z/t.z,e.w=this._w/t.w,e}divideInPlace(t){return this.divideToRef(t,this)}minimizeInPlace(t){return t.x<this._x&&(this.x=t.x),t.y<this._y&&(this.y=t.y),t.z<this._z&&(this.z=t.z),t.w<this._w&&(this.w=t.w),this}maximizeInPlace(t){return t.x>this._x&&(this.x=t.x),t.y>this._y&&(this.y=t.y),t.z>this._z&&(this.z=t.z),t.w>this._w&&(this.w=t.w),this}minimizeInPlaceFromFloats(t,e,n,i){return this.x=Math.min(t,this._x),this.y=Math.min(e,this._y),this.z=Math.min(n,this._z),this.w=Math.min(i,this._w),this}maximizeInPlaceFromFloats(t,e,n,i){return this.x=Math.max(t,this._x),this.y=Math.max(e,this._y),this.z=Math.max(n,this._z),this.w=Math.max(i,this._w),this}floorToRef(t){return t.x=Math.floor(this._x),t.y=Math.floor(this._y),t.z=Math.floor(this._z),t.w=Math.floor(this._w),t}floor(){return new Wt(Math.floor(this._x),Math.floor(this._y),Math.floor(this._z),Math.floor(this._w))}fractToRef(t){return t.x=this._x-Math.floor(this._x),t.y=this._y-Math.floor(this._y),t.z=this._z-Math.floor(this._z),t.w=this._w-Math.floor(this._w),t}fract(){return new Wt(this._x-Math.floor(this._x),this._y-Math.floor(this._y),this._z-Math.floor(this._z),this._w-Math.floor(this._w))}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}lengthSquared(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}normalize(){return this.normalizeFromLength(this.length())}normalizeFromLength(t){return t===0||t===1?this:this.scaleInPlace(1/t)}normalizeToNew(){return this.normalizeToRef(new Wt)}normalizeToRef(t){const e=this.length();return e===0||e===1?(t.x=this._x,t.y=this._y,t.z=this._z,t.w=this._w,t):this.scaleToRef(1/e,t)}toVector3(){return new N(this._x,this._y,this._z)}clone(){return new Wt(this._x,this._y,this._z,this._w)}copyFrom(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w,this}copyFromFloats(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}set(t,e,n,i){return this.copyFromFloats(t,e,n,i)}setAll(t){return this.x=this.y=this.z=this.w=t,this}dot(t){return this._x*t.x+this._y*t.y+this._z*t.z+this._w*t.w}static FromArray(t,e){return e||(e=0),new Wt(t[e],t[e+1],t[e+2],t[e+3])}static FromArrayToRef(t,e,n){return n.x=t[e],n.y=t[e+1],n.z=t[e+2],n.w=t[e+3],n}static FromFloatArrayToRef(t,e,n){return Wt.FromArrayToRef(t,e,n),n}static FromFloatsToRef(t,e,n,i,s){return s.x=t,s.y=e,s.z=n,s.w=i,s}static Zero(){return new Wt(0,0,0,0)}static One(){return new Wt(1,1,1,1)}static Random(t=0,e=1){return new Wt(_e(t,e),_e(t,e),_e(t,e),_e(t,e))}static RandomToRef(t=0,e=1,n){return n.x=_e(t,e),n.y=_e(t,e),n.z=_e(t,e),n.w=_e(t,e),n}static Clamp(t,e,n){return Wt.ClampToRef(t,e,n,new Wt)}static ClampToRef(t,e,n,i){return i.x=Be(t.x,e.x,n.x),i.y=Be(t.y,e.y,n.y),i.z=Be(t.z,e.z,n.z),i.w=Be(t.w,e.w,n.w),i}static CheckExtends(t,e,n){e.minimizeInPlace(t),n.maximizeInPlace(t)}static get ZeroReadOnly(){return Wt._ZeroReadOnly}static Normalize(t){return Wt.NormalizeToRef(t,new Wt)}static NormalizeToRef(t,e){return t.normalizeToRef(e),e}static Minimize(t,e){const n=new Wt;return n.copyFrom(t),n.minimizeInPlace(e),n}static Maximize(t,e){const n=new Wt;return n.copyFrom(t),n.maximizeInPlace(e),n}static Distance(t,e){return Math.sqrt(Wt.DistanceSquared(t,e))}static DistanceSquared(t,e){const n=t.x-e.x,i=t.y-e.y,s=t.z-e.z,r=t.w-e.w;return n*n+i*i+s*s+r*r}static Center(t,e){return Wt.CenterToRef(t,e,new Wt)}static CenterToRef(t,e,n){return n.x=(t.x+e.x)/2,n.y=(t.y+e.y)/2,n.z=(t.z+e.z)/2,n.w=(t.w+e.w)/2,n}static TransformCoordinates(t,e){return Wt.TransformCoordinatesToRef(t,e,new Wt)}static TransformCoordinatesToRef(t,e,n){return Wt.TransformCoordinatesFromFloatsToRef(t._x,t._y,t._z,e,n),n}static TransformCoordinatesFromFloatsToRef(t,e,n,i,s){const r=i.m,a=t*r[0]+e*r[4]+n*r[8]+r[12],c=t*r[1]+e*r[5]+n*r[9]+r[13],l=t*r[2]+e*r[6]+n*r[10]+r[14],h=t*r[3]+e*r[7]+n*r[11]+r[15];return s.x=a,s.y=c,s.z=l,s.w=h,s}static TransformNormal(t,e){return Wt.TransformNormalToRef(t,e,new Wt)}static TransformNormalToRef(t,e,n){const i=e.m,s=t.x*i[0]+t.y*i[4]+t.z*i[8],r=t.x*i[1]+t.y*i[5]+t.z*i[9],a=t.x*i[2]+t.y*i[6]+t.z*i[10];return n.x=s,n.y=r,n.z=a,n.w=t.w,n}static TransformNormalFromFloatsToRef(t,e,n,i,s,r){const a=s.m;return r.x=t*a[0]+e*a[4]+n*a[8],r.y=t*a[1]+e*a[5]+n*a[9],r.z=t*a[2]+e*a[6]+n*a[10],r.w=i,r}static FromVector3(t,e=0){return new Wt(t._x,t._y,t._z,e)}static Dot(t,e){return t.x*e.x+t.y*e.y+t.z*e.z+t.w*e.w}}Wt._V8PerformanceHack=new Wt(.5,.5,.5,.5);Wt._ZeroReadOnly=Wt.Zero();Object.defineProperties(Wt.prototype,{dimension:{value:[4]},rank:{value:1}});class Mt{get x(){return this._x}set x(t){this._x=t,this._isDirty=!0}get y(){return this._y}set y(t){this._y=t,this._isDirty=!0}get z(){return this._z}set z(t){this._z=t,this._isDirty=!0}get w(){return this._w}set w(t){this._w=t,this._isDirty=!0}constructor(t=0,e=0,n=0,i=1){this._isDirty=!0,this._x=t,this._y=e,this._z=n,this._w=i}toString(){return`{X: ${this._x} Y: ${this._y} Z: ${this._z} W: ${this._w}}`}getClassName(){return"Quaternion"}getHashCode(){const t=qe(this._x),e=qe(this._y),n=qe(this._z),i=qe(this._w);let s=t;return s=s*397^e,s=s*397^n,s=s*397^i,s}asArray(){return[this._x,this._y,this._z,this._w]}toArray(t,e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,this}fromArray(t,e=0){return Mt.FromArrayToRef(t,e,this)}equals(t){return t&&this._x===t._x&&this._y===t._y&&this._z===t._z&&this._w===t._w}equalsWithEpsilon(t,e=De){return t&&de(this._x,t._x,e)&&de(this._y,t._y,e)&&de(this._z,t._z,e)&&de(this._w,t._w,e)}isApprox(t,e=De){return t&&(de(this._x,t._x,e)&&de(this._y,t._y,e)&&de(this._z,t._z,e)&&de(this._w,t._w,e)||de(this._x,-t._x,e)&&de(this._y,-t._y,e)&&de(this._z,-t._z,e)&&de(this._w,-t._w,e))}clone(){return new Mt(this._x,this._y,this._z,this._w)}copyFrom(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._w=t._w,this._isDirty=!0,this}copyFromFloats(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._isDirty=!0,this}set(t,e,n,i){return this.copyFromFloats(t,e,n,i)}setAll(t){return this.copyFromFloats(t,t,t,t)}add(t){return new Mt(this._x+t._x,this._y+t._y,this._z+t._z,this._w+t._w)}addInPlace(t){return this._x+=t._x,this._y+=t._y,this._z+=t._z,this._w+=t._w,this._isDirty=!0,this}addToRef(t,e){return e._x=this._x+t._x,e._y=this._y+t._y,e._z=this._z+t._z,e._w=this._w+t._w,e._isDirty=!0,e}addInPlaceFromFloats(t,e,n,i){return this._x+=t,this._y+=e,this._z+=n,this._w+=i,this._isDirty=!0,this}subtractToRef(t,e){return e._x=this._x-t._x,e._y=this._y-t._y,e._z=this._z-t._z,e._w=this._w-t._w,e._isDirty=!0,e}subtractFromFloats(t,e,n,i){return this.subtractFromFloatsToRef(t,e,n,i,new Mt)}subtractFromFloatsToRef(t,e,n,i,s){return s._x=this._x-t,s._y=this._y-e,s._z=this._z-n,s._w=this._w-i,s._isDirty=!0,s}subtract(t){return new Mt(this._x-t._x,this._y-t._y,this._z-t._z,this._w-t._w)}subtractInPlace(t){return this._x-=t._x,this._y-=t._y,this._z-=t._z,this._w-=t._w,this._isDirty=!0,this}scale(t){return new Mt(this._x*t,this._y*t,this._z*t,this._w*t)}scaleToRef(t,e){return e._x=this._x*t,e._y=this._y*t,e._z=this._z*t,e._w=this._w*t,e._isDirty=!0,e}scaleInPlace(t){return this._x*=t,this._y*=t,this._z*=t,this._w*=t,this._isDirty=!0,this}scaleAndAddToRef(t,e){return e._x+=this._x*t,e._y+=this._y*t,e._z+=this._z*t,e._w+=this._w*t,e._isDirty=!0,e}multiply(t){const e=new Mt(0,0,0,1);return this.multiplyToRef(t,e),e}multiplyToRef(t,e){const n=this._x*t._w+this._y*t._z-this._z*t._y+this._w*t._x,i=-this._x*t._z+this._y*t._w+this._z*t._x+this._w*t._y,s=this._x*t._y-this._y*t._x+this._z*t._w+this._w*t._z,r=-this._x*t._x-this._y*t._y-this._z*t._z+this._w*t._w;return e.copyFromFloats(n,i,s,r),e}multiplyInPlace(t){return this.multiplyToRef(t,this)}multiplyByFloats(t,e,n,i){return this._x*=t,this._y*=e,this._z*=n,this._w*=i,this._isDirty=!0,this}divide(t){throw new ReferenceError("Can not divide a quaternion")}divideToRef(t,e){throw new ReferenceError("Can not divide a quaternion")}divideInPlace(t){throw new ReferenceError("Can not divide a quaternion")}minimizeInPlace(){throw new ReferenceError("Can not minimize a quaternion")}minimizeInPlaceFromFloats(){throw new ReferenceError("Can not minimize a quaternion")}maximizeInPlace(){throw new ReferenceError("Can not maximize a quaternion")}maximizeInPlaceFromFloats(){throw new ReferenceError("Can not maximize a quaternion")}negate(){return this.negateToRef(new Mt)}negateInPlace(){return this._x=-this._x,this._y=-this._y,this._z=-this._z,this._w=-this._w,this._isDirty=!0,this}negateToRef(t){return t._x=-this._x,t._y=-this._y,t._z=-this._z,t._w=-this._w,t._isDirty=!0,t}equalsToFloats(t,e,n,i){return this._x===t&&this._y===e&&this._z===n&&this._w===i}floorToRef(t){throw new ReferenceError("Can not floor a quaternion")}floor(){throw new ReferenceError("Can not floor a quaternion")}fractToRef(t){throw new ReferenceError("Can not fract a quaternion")}fract(){throw new ReferenceError("Can not fract a quaternion")}conjugateToRef(t){return t.copyFromFloats(-this._x,-this._y,-this._z,this._w),t}conjugateInPlace(){return this._x*=-1,this._y*=-1,this._z*=-1,this._isDirty=!0,this}conjugate(){return new Mt(-this._x,-this._y,-this._z,this._w)}invert(){const t=this.conjugate(),e=this.lengthSquared();return e==0||e==1||t.scaleInPlace(1/e),t}invertInPlace(){this.conjugateInPlace();const t=this.lengthSquared();return t==0||t==1?this:(this.scaleInPlace(1/t),this)}lengthSquared(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this.lengthSquared())}normalize(){return this.normalizeFromLength(this.length())}normalizeFromLength(t){return t===0||t===1?this:this.scaleInPlace(1/t)}normalizeToNew(){const t=new Mt(0,0,0,1);return this.normalizeToRef(t),t}normalizeToRef(t){const e=this.length();return e===0||e===1?t.copyFromFloats(this._x,this._y,this._z,this._w):this.scaleToRef(1/e,t)}toEulerAngles(){const t=N.Zero();return this.toEulerAnglesToRef(t),t}toEulerAnglesToRef(t){const e=this._z,n=this._x,i=this._y,s=this._w,r=i*e-n*s,a=.4999999;if(r<-a)t._y=2*Math.atan2(i,s),t._x=Math.PI/2,t._z=0,t._isDirty=!0;else if(r>a)t._y=2*Math.atan2(i,s),t._x=-Math.PI/2,t._z=0,t._isDirty=!0;else{const c=s*s,l=e*e,h=n*n,u=i*i;t._z=Math.atan2(2*(n*i+e*s),-l-h+u+c),t._x=Math.asin(-2*r),t._y=Math.atan2(2*(e*n+i*s),l-h-u+c),t._isDirty=!0}return t}toAlphaBetaGammaToRef(t){const e=this._z,n=this._x,i=this._y,s=this._w,r=Math.sqrt(n*n+i*i),a=Math.sqrt(e*e+s*s),c=2*Math.atan2(r,a),l=2*Math.atan2(e,s),h=2*Math.atan2(i,n),u=(l+h)/2,d=(l-h)/2;return t.set(d,c,u),t}toRotationMatrix(t){return J.FromQuaternionToRef(this,t),t}fromRotationMatrix(t){return Mt.FromRotationMatrixToRef(t,this),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}toAxisAngle(){const t=N.Zero(),e=this.toAxisAngleToRef(t);return{axis:t,angle:e}}toAxisAngleToRef(t){let e=0;const n=Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z),i=this._w;return n>0?(e=2*Math.atan2(n,i),t.set(this._x/n,this._y/n,this._z/n)):(e=0,t.set(1,0,0)),e}static FromRotationMatrix(t){const e=new Mt;return Mt.FromRotationMatrixToRef(t,e),e}static FromRotationMatrixToRef(t,e){const n=t.m,i=n[0],s=n[4],r=n[8],a=n[1],c=n[5],l=n[9],h=n[2],u=n[6],d=n[10],f=i+c+d;let _;return f>0?(_=.5/Math.sqrt(f+1),e._w=.25/_,e._x=(u-l)*_,e._y=(r-h)*_,e._z=(a-s)*_,e._isDirty=!0):i>c&&i>d?(_=2*Math.sqrt(1+i-c-d),e._w=(u-l)/_,e._x=.25*_,e._y=(s+a)/_,e._z=(r+h)/_,e._isDirty=!0):c>d?(_=2*Math.sqrt(1+c-i-d),e._w=(r-h)/_,e._x=(s+a)/_,e._y=.25*_,e._z=(l+u)/_,e._isDirty=!0):(_=2*Math.sqrt(1+d-i-c),e._w=(a-s)/_,e._x=(r+h)/_,e._y=(l+u)/_,e._z=.25*_,e._isDirty=!0),e}static Dot(t,e){return t._x*e._x+t._y*e._y+t._z*e._z+t._w*e._w}static AreClose(t,e,n=.1){const i=Mt.Dot(t,e);return 1-i*i<=n}static SmoothToRef(t,e,n,i,s){let r=i===0?1:n/i;return r=Be(r,0,1),Mt.SlerpToRef(t,e,r,s),s}static Zero(){return new Mt(0,0,0,0)}static Inverse(t){return new Mt(-t._x,-t._y,-t._z,t._w)}static InverseToRef(t,e){return e.set(-t._x,-t._y,-t._z,t._w),e}static Identity(){return new Mt(0,0,0,1)}static IsIdentity(t){return t&&t._x===0&&t._y===0&&t._z===0&&t._w===1}static RotationAxis(t,e){return Mt.RotationAxisToRef(t,e,new Mt)}static RotationAxisToRef(t,e,n){n._w=Math.cos(e/2);const i=Math.sin(e/2)/t.length();return n._x=t._x*i,n._y=t._y*i,n._z=t._z*i,n._isDirty=!0,n}static FromArray(t,e){return e||(e=0),new Mt(t[e],t[e+1],t[e+2],t[e+3])}static FromArrayToRef(t,e,n){return n._x=t[e],n._y=t[e+1],n._z=t[e+2],n._w=t[e+3],n._isDirty=!0,n}static FromFloatsToRef(t,e,n,i,s){return s.copyFromFloats(t,e,n,i),s}static FromEulerAngles(t,e,n){const i=new Mt;return Mt.RotationYawPitchRollToRef(e,t,n,i),i}static FromEulerAnglesToRef(t,e,n,i){return Mt.RotationYawPitchRollToRef(e,t,n,i),i}static FromEulerVector(t){const e=new Mt;return Mt.RotationYawPitchRollToRef(t._y,t._x,t._z,e),e}static FromEulerVectorToRef(t,e){return Mt.RotationYawPitchRollToRef(t._y,t._x,t._z,e),e}static FromUnitVectorsToRef(t,e,n,i=De){const s=N.Dot(t,e)+1;return s<i?Math.abs(t.x)>Math.abs(t.z)?n.set(-t.y,t.x,0,0):n.set(0,-t.z,t.y,0):(N.CrossToRef(t,e,vn.Vector3[0]),n.set(vn.Vector3[0].x,vn.Vector3[0].y,vn.Vector3[0].z,s)),n.normalize()}static RotationYawPitchRoll(t,e,n){const i=new Mt;return Mt.RotationYawPitchRollToRef(t,e,n,i),i}static RotationYawPitchRollToRef(t,e,n,i){const s=n*.5,r=e*.5,a=t*.5,c=Math.sin(s),l=Math.cos(s),h=Math.sin(r),u=Math.cos(r),d=Math.sin(a),f=Math.cos(a);return i._x=f*h*l+d*u*c,i._y=d*u*l-f*h*c,i._z=f*u*c-d*h*l,i._w=f*u*l+d*h*c,i._isDirty=!0,i}static RotationAlphaBetaGamma(t,e,n){const i=new Mt;return Mt.RotationAlphaBetaGammaToRef(t,e,n,i),i}static RotationAlphaBetaGammaToRef(t,e,n,i){const s=(n+t)*.5,r=(n-t)*.5,a=e*.5;return i._x=Math.cos(r)*Math.sin(a),i._y=Math.sin(r)*Math.sin(a),i._z=Math.sin(s)*Math.cos(a),i._w=Math.cos(s)*Math.cos(a),i._isDirty=!0,i}static RotationQuaternionFromAxis(t,e,n){const i=new Mt(0,0,0,0);return Mt.RotationQuaternionFromAxisToRef(t,e,n,i),i}static RotationQuaternionFromAxisToRef(t,e,n,i){const s=it.Matrix[0];return t=t.normalizeToRef(it.Vector3[0]),e=e.normalizeToRef(it.Vector3[1]),n=n.normalizeToRef(it.Vector3[2]),J.FromXYZAxesToRef(t,e,n,s),Mt.FromRotationMatrixToRef(s,i),i}static FromLookDirectionLH(t,e){const n=new Mt;return Mt.FromLookDirectionLHToRef(t,e,n),n}static FromLookDirectionLHToRef(t,e,n){const i=it.Matrix[0];return J.LookDirectionLHToRef(t,e,i),Mt.FromRotationMatrixToRef(i,n),n}static FromLookDirectionRH(t,e){const n=new Mt;return Mt.FromLookDirectionRHToRef(t,e,n),n}static FromLookDirectionRHToRef(t,e,n){const i=it.Matrix[0];return J.LookDirectionRHToRef(t,e,i),Mt.FromRotationMatrixToRef(i,n)}static Slerp(t,e,n){const i=Mt.Identity();return Mt.SlerpToRef(t,e,n,i),i}static SlerpToRef(t,e,n,i){let s,r,a=t._x*e._x+t._y*e._y+t._z*e._z+t._w*e._w,c=!1;if(a<0&&(c=!0,a=-a),a>.999999)r=1-n,s=c?-n:n;else{const l=Math.acos(a),h=1/Math.sin(l);r=Math.sin((1-n)*l)*h,s=c?-Math.sin(n*l)*h:Math.sin(n*l)*h}return i._x=r*t._x+s*e._x,i._y=r*t._y+s*e._y,i._z=r*t._z+s*e._z,i._w=r*t._w+s*e._w,i._isDirty=!0,i}static Hermite(t,e,n,i,s){const r=s*s,a=s*r,c=2*a-3*r+1,l=-2*a+3*r,h=a-2*r+s,u=a-r,d=t._x*c+n._x*l+e._x*h+i._x*u,f=t._y*c+n._y*l+e._y*h+i._y*u,_=t._z*c+n._z*l+e._z*h+i._z*u,g=t._w*c+n._w*l+e._w*h+i._w*u;return new Mt(d,f,_,g)}static Hermite1stDerivative(t,e,n,i,s){const r=new Mt;return this.Hermite1stDerivativeToRef(t,e,n,i,s,r),r}static Hermite1stDerivativeToRef(t,e,n,i,s,r){const a=s*s;return r._x=(a-s)*6*t._x+(3*a-4*s+1)*e._x+(-a+s)*6*n._x+(3*a-2*s)*i._x,r._y=(a-s)*6*t._y+(3*a-4*s+1)*e._y+(-a+s)*6*n._y+(3*a-2*s)*i._y,r._z=(a-s)*6*t._z+(3*a-4*s+1)*e._z+(-a+s)*6*n._z+(3*a-2*s)*i._z,r._w=(a-s)*6*t._w+(3*a-4*s+1)*e._w+(-a+s)*6*n._w+(3*a-2*s)*i._w,r._isDirty=!0,r}static Normalize(t){const e=Mt.Zero();return Mt.NormalizeToRef(t,e),e}static NormalizeToRef(t,e){return t.normalizeToRef(e),e}static Clamp(t,e,n){const i=new Mt;return Mt.ClampToRef(t,e,n,i),i}static ClampToRef(t,e,n,i){return i.copyFromFloats(Be(t.x,e.x,n.x),Be(t.y,e.y,n.y),Be(t.z,e.z,n.z),Be(t.w,e.w,n.w))}static Random(t=0,e=1){return new Mt(_e(t,e),_e(t,e),_e(t,e),_e(t,e))}static RandomToRef(t=0,e=1,n){return n.copyFromFloats(_e(t,e),_e(t,e),_e(t,e),_e(t,e))}static Minimize(){throw new ReferenceError("Quaternion.Minimize does not make sense")}static Maximize(){throw new ReferenceError("Quaternion.Maximize does not make sense")}static Distance(t,e){return Math.sqrt(Mt.DistanceSquared(t,e))}static DistanceSquared(t,e){const n=t.x-e.x,i=t.y-e.y,s=t.z-e.z,r=t.w-e.w;return n*n+i*i+s*s+r*r}static Center(t,e){return Mt.CenterToRef(t,e,Mt.Zero())}static CenterToRef(t,e,n){return n.copyFromFloats((t.x+e.x)/2,(t.y+e.y)/2,(t.z+e.z)/2,(t.w+e.w)/2)}}Mt._V8PerformanceHack=new Mt(.5,.5,.5,.5);Object.defineProperties(Mt.prototype,{dimension:{value:[4]},rank:{value:1}});class J{static get Use64Bits(){return Ee.MatrixUse64Bits}get m(){return this._m}markAsUpdated(){this.updateFlag=Uh._UpdateFlagSeed++,this._isIdentity=!1,this._isIdentity3x2=!1,this._isIdentityDirty=!0,this._isIdentity3x2Dirty=!0}_updateIdentityStatus(t,e=!1,n=!1,i=!0){this._isIdentity=t,this._isIdentity3x2=t||n,this._isIdentityDirty=this._isIdentity?!1:e,this._isIdentity3x2Dirty=this._isIdentity3x2?!1:i}constructor(){this._isIdentity=!1,this._isIdentityDirty=!0,this._isIdentity3x2=!0,this._isIdentity3x2Dirty=!0,this.updateFlag=-1,Ee.MatrixTrackPrecisionChange&&Ee.MatrixTrackedMatrices.push(this),this._m=new Ee.MatrixCurrentType(16),this.markAsUpdated()}isIdentity(){if(this._isIdentityDirty){this._isIdentityDirty=!1;const t=this._m;this._isIdentity=t[0]===1&&t[1]===0&&t[2]===0&&t[3]===0&&t[4]===0&&t[5]===1&&t[6]===0&&t[7]===0&&t[8]===0&&t[9]===0&&t[10]===1&&t[11]===0&&t[12]===0&&t[13]===0&&t[14]===0&&t[15]===1}return this._isIdentity}isIdentityAs3x2(){return this._isIdentity3x2Dirty&&(this._isIdentity3x2Dirty=!1,this._m[0]!==1||this._m[5]!==1||this._m[15]!==1?this._isIdentity3x2=!1:this._m[1]!==0||this._m[2]!==0||this._m[3]!==0||this._m[4]!==0||this._m[6]!==0||this._m[7]!==0||this._m[8]!==0||this._m[9]!==0||this._m[10]!==0||this._m[11]!==0||this._m[12]!==0||this._m[13]!==0||this._m[14]!==0?this._isIdentity3x2=!1:this._isIdentity3x2=!0),this._isIdentity3x2}determinant(){if(this._isIdentity===!0)return 1;const t=this._m,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],d=t[10],f=t[11],_=t[12],g=t[13],m=t[14],p=t[15],x=d*p-m*f,v=u*p-g*f,y=u*m-g*d,b=h*p-_*f,M=h*m-d*_,E=h*g-_*u,R=+(a*x-c*v+l*y),S=-(r*x-c*b+l*M),T=+(r*v-a*b+l*E),I=-(r*y-a*M+c*E);return e*R+n*S+i*T+s*I}toString(){return`{${this.m[0]}, ${this.m[1]}, ${this.m[2]}, ${this.m[3]}
${this.m[4]}, ${this.m[5]}, ${this.m[6]}, ${this.m[7]}
${this.m[8]}, ${this.m[9]}, ${this.m[10]}, ${this.m[11]}
${this.m[12]}, ${this.m[13]}, ${this.m[14]}, ${this.m[15]}}`}toArray(t=null,e=0){if(!t)return this._m;const n=this._m;for(let i=0;i<16;i++)t[e+i]=n[i];return this}asArray(){return this._m}fromArray(t,e=0){return J.FromArrayToRef(t,e,this)}copyFromFloats(...t){return J.FromArrayToRef(t,0,this)}set(...t){const e=this._m;for(let n=0;n<16;n++)e[n]=t[n];return this.markAsUpdated(),this}setAll(t){const e=this._m;for(let n=0;n<16;n++)e[n]=t;return this.markAsUpdated(),this}invert(){return this.invertToRef(this),this}reset(){return J.FromValuesToRef(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,this),this._updateIdentityStatus(!1),this}add(t){const e=new J;return this.addToRef(t,e),e}addToRef(t,e){const n=this._m,i=e._m,s=t.m;for(let r=0;r<16;r++)i[r]=n[r]+s[r];return e.markAsUpdated(),e}addToSelf(t){const e=this._m,n=t.m;return e[0]+=n[0],e[1]+=n[1],e[2]+=n[2],e[3]+=n[3],e[4]+=n[4],e[5]+=n[5],e[6]+=n[6],e[7]+=n[7],e[8]+=n[8],e[9]+=n[9],e[10]+=n[10],e[11]+=n[11],e[12]+=n[12],e[13]+=n[13],e[14]+=n[14],e[15]+=n[15],this.markAsUpdated(),this}addInPlace(t){const e=this._m,n=t.m;for(let i=0;i<16;i++)e[i]+=n[i];return this.markAsUpdated(),this}addInPlaceFromFloats(...t){const e=this._m;for(let n=0;n<16;n++)e[n]+=t[n];return this.markAsUpdated(),this}subtract(t){const e=this._m,n=t.m;for(let i=0;i<16;i++)e[i]-=n[i];return this.markAsUpdated(),this}subtractToRef(t,e){const n=this._m,i=t.m,s=e._m;for(let r=0;r<16;r++)s[r]=n[r]-i[r];return e.markAsUpdated(),e}subtractInPlace(t){const e=this._m,n=t.m;for(let i=0;i<16;i++)e[i]-=n[i];return this.markAsUpdated(),this}subtractFromFloats(...t){return this.subtractFromFloatsToRef(...t,new J)}subtractFromFloatsToRef(...t){const e=t.pop(),n=this._m,i=e._m,s=t;for(let r=0;r<16;r++)i[r]=n[r]-s[r];return e.markAsUpdated(),e}invertToRef(t){return this._isIdentity===!0?(J.IdentityToRef(t),t):(gg(this,t.asArray())?t.markAsUpdated():t.copyFrom(this),t)}addAtIndex(t,e){return this._m[t]+=e,this.markAsUpdated(),this}multiplyAtIndex(t,e){return this._m[t]*=e,this.markAsUpdated(),this}setTranslationFromFloats(t,e,n){return this._m[12]=t,this._m[13]=e,this._m[14]=n,this.markAsUpdated(),this}addTranslationFromFloats(t,e,n){return this._m[12]+=t,this._m[13]+=e,this._m[14]+=n,this.markAsUpdated(),this}setTranslation(t){return this.setTranslationFromFloats(t._x,t._y,t._z)}getTranslation(){return new N(this._m[12],this._m[13],this._m[14])}getTranslationToRef(t){return t.x=this._m[12],t.y=this._m[13],t.z=this._m[14],t}removeRotationAndScaling(){const t=this.m;return J.FromValuesToRef(1,0,0,0,0,1,0,0,0,0,1,0,t[12],t[13],t[14],t[15],this),this._updateIdentityStatus(t[12]===0&&t[13]===0&&t[14]===0&&t[15]===1),this}copyFrom(t){t.copyToArray(this._m);const e=t;return this.updateFlag=e.updateFlag,this._updateIdentityStatus(e._isIdentity,e._isIdentityDirty,e._isIdentity3x2,e._isIdentity3x2Dirty),this}copyToArray(t,e=0){return _g(this,t,e),this}multiply(t){const e=new J;return this.multiplyToRef(t,e),e}multiplyInPlace(t){const e=this._m,n=t.m;for(let i=0;i<16;i++)e[i]*=n[i];return this.markAsUpdated(),this}multiplyByFloats(...t){const e=this._m;for(let n=0;n<16;n++)e[n]*=t[n];return this.markAsUpdated(),this}multiplyByFloatsToRef(...t){const e=t.pop(),n=this._m,i=e._m,s=t;for(let r=0;r<16;r++)i[r]=n[r]*s[r];return e.markAsUpdated(),e}multiplyToRef(t,e){return this._isIdentity?(e.copyFrom(t),e):t._isIdentity?(e.copyFrom(this),e):(this.multiplyToArray(t,e._m,0),e.markAsUpdated(),e)}multiplyToArray(t,e,n){return mg(this,t,e,n),this}divide(t){return this.divideToRef(t,new J)}divideToRef(t,e){const n=this._m,i=t.m,s=e._m;for(let r=0;r<16;r++)s[r]=n[r]/i[r];return e.markAsUpdated(),e}divideInPlace(t){const e=this._m,n=t.m;for(let i=0;i<16;i++)e[i]/=n[i];return this.markAsUpdated(),this}minimizeInPlace(t){const e=this._m,n=t.m;for(let i=0;i<16;i++)e[i]=Math.min(e[i],n[i]);return this.markAsUpdated(),this}minimizeInPlaceFromFloats(...t){const e=this._m;for(let n=0;n<16;n++)e[n]=Math.min(e[n],t[n]);return this.markAsUpdated(),this}maximizeInPlace(t){const e=this._m,n=t.m;for(let i=0;i<16;i++)e[i]=Math.min(e[i],n[i]);return this.markAsUpdated(),this}maximizeInPlaceFromFloats(...t){const e=this._m;for(let n=0;n<16;n++)e[n]=Math.min(e[n],t[n]);return this.markAsUpdated(),this}negate(){return this.negateToRef(new J)}negateInPlace(){const t=this._m;for(let e=0;e<16;e++)t[e]=-t[e];return this.markAsUpdated(),this}negateToRef(t){const e=this._m,n=t._m;for(let i=0;i<16;i++)n[i]=-e[i];return t.markAsUpdated(),t}equals(t){const e=t;if(!e)return!1;if((this._isIdentity||e._isIdentity)&&!this._isIdentityDirty&&!e._isIdentityDirty)return this._isIdentity&&e._isIdentity;const n=this.m,i=e.m;return n[0]===i[0]&&n[1]===i[1]&&n[2]===i[2]&&n[3]===i[3]&&n[4]===i[4]&&n[5]===i[5]&&n[6]===i[6]&&n[7]===i[7]&&n[8]===i[8]&&n[9]===i[9]&&n[10]===i[10]&&n[11]===i[11]&&n[12]===i[12]&&n[13]===i[13]&&n[14]===i[14]&&n[15]===i[15]}equalsWithEpsilon(t,e=0){const n=this._m,i=t.m;for(let s=0;s<16;s++)if(!de(n[s],i[s],e))return!1;return!0}equalsToFloats(...t){const e=this._m;for(let n=0;n<16;n++)if(e[n]!=t[n])return!1;return!0}floor(){return this.floorToRef(new J)}floorToRef(t){const e=this._m,n=t._m;for(let i=0;i<16;i++)n[i]=Math.floor(e[i]);return t.markAsUpdated(),t}fract(){return this.fractToRef(new J)}fractToRef(t){const e=this._m,n=t._m;for(let i=0;i<16;i++)n[i]=e[i]-Math.floor(e[i]);return t.markAsUpdated(),t}clone(){const t=new J;return t.copyFrom(this),t}getClassName(){return"Matrix"}getHashCode(){let t=qe(this._m[0]);for(let e=1;e<16;e++)t=t*397^qe(this._m[e]);return t}decomposeToTransformNode(t){return t.rotationQuaternion=t.rotationQuaternion||new Mt,this.decompose(t.scaling,t.rotationQuaternion,t.position)}decompose(t,e,n,i,s=!0){if(this._isIdentity)return n&&n.setAll(0),t&&t.setAll(1),e&&e.copyFromFloats(0,0,0,1),!0;const r=this._m;if(n&&n.copyFromFloats(r[12],r[13],r[14]),t=t||it.Vector3[0],t.x=Math.sqrt(r[0]*r[0]+r[1]*r[1]+r[2]*r[2]),t.y=Math.sqrt(r[4]*r[4]+r[5]*r[5]+r[6]*r[6]),t.z=Math.sqrt(r[8]*r[8]+r[9]*r[9]+r[10]*r[10]),i){const a=(s?i.absoluteScaling.x:i.scaling.x)<0?-1:1,c=(s?i.absoluteScaling.y:i.scaling.y)<0?-1:1,l=(s?i.absoluteScaling.z:i.scaling.z)<0?-1:1;t.x*=a,t.y*=c,t.z*=l}else this.determinant()<=0&&(t.y*=-1);if(t._x===0||t._y===0||t._z===0)return e&&e.copyFromFloats(0,0,0,1),!1;if(e){const a=1/t._x,c=1/t._y,l=1/t._z;J.FromValuesToRef(r[0]*a,r[1]*a,r[2]*a,0,r[4]*c,r[5]*c,r[6]*c,0,r[8]*l,r[9]*l,r[10]*l,0,0,0,0,1,it.Matrix[0]),Mt.FromRotationMatrixToRef(it.Matrix[0],e)}return!0}getRow(t){if(t<0||t>3)return null;const e=t*4;return new Wt(this._m[e+0],this._m[e+1],this._m[e+2],this._m[e+3])}getRowToRef(t,e){if(t>=0&&t<=3){const n=t*4;e.x=this._m[n+0],e.y=this._m[n+1],e.z=this._m[n+2],e.w=this._m[n+3]}return e}setRow(t,e){return this.setRowFromFloats(t,e.x,e.y,e.z,e.w)}transpose(){const t=new J;return J.TransposeToRef(this,t),t}transposeToRef(t){return J.TransposeToRef(this,t),t}setRowFromFloats(t,e,n,i,s){if(t<0||t>3)return this;const r=t*4;return this._m[r+0]=e,this._m[r+1]=n,this._m[r+2]=i,this._m[r+3]=s,this.markAsUpdated(),this}scale(t){const e=new J;return this.scaleToRef(t,e),e}scaleToRef(t,e){for(let n=0;n<16;n++)e._m[n]=this._m[n]*t;return e.markAsUpdated(),e}scaleAndAddToRef(t,e){for(let n=0;n<16;n++)e._m[n]+=this._m[n]*t;return e.markAsUpdated(),e}scaleInPlace(t){const e=this._m;for(let n=0;n<16;n++)e[n]*=t;return this.markAsUpdated(),this}toNormalMatrix(t){const e=it.Matrix[0];this.invertToRef(e),e.transposeToRef(t);const n=t._m;return J.FromValuesToRef(n[0],n[1],n[2],0,n[4],n[5],n[6],0,n[8],n[9],n[10],0,0,0,0,1,t),t}getRotationMatrix(){const t=new J;return this.getRotationMatrixToRef(t),t}getRotationMatrixToRef(t){const e=it.Vector3[0];if(!this.decompose(e))return J.IdentityToRef(t),t;const n=this._m,i=1/e._x,s=1/e._y,r=1/e._z;return J.FromValuesToRef(n[0]*i,n[1]*i,n[2]*i,0,n[4]*s,n[5]*s,n[6]*s,0,n[8]*r,n[9]*r,n[10]*r,0,0,0,0,1,t),t}toggleModelMatrixHandInPlace(){const t=this._m;return t[2]*=-1,t[6]*=-1,t[8]*=-1,t[9]*=-1,t[14]*=-1,this.markAsUpdated(),this}toggleProjectionMatrixHandInPlace(){const t=this._m;return t[8]*=-1,t[9]*=-1,t[10]*=-1,t[11]*=-1,this.markAsUpdated(),this}static FromArray(t,e=0){const n=new J;return J.FromArrayToRef(t,e,n),n}static FromArrayToRef(t,e,n){for(let i=0;i<16;i++)n._m[i]=t[i+e];return n.markAsUpdated(),n}static FromFloat32ArrayToRefScaled(t,e,n,i){return i._m[0]=t[0+e]*n,i._m[1]=t[1+e]*n,i._m[2]=t[2+e]*n,i._m[3]=t[3+e]*n,i._m[4]=t[4+e]*n,i._m[5]=t[5+e]*n,i._m[6]=t[6+e]*n,i._m[7]=t[7+e]*n,i._m[8]=t[8+e]*n,i._m[9]=t[9+e]*n,i._m[10]=t[10+e]*n,i._m[11]=t[11+e]*n,i._m[12]=t[12+e]*n,i._m[13]=t[13+e]*n,i._m[14]=t[14+e]*n,i._m[15]=t[15+e]*n,i.markAsUpdated(),i}static get IdentityReadOnly(){return J._IdentityReadOnly}static FromValuesToRef(t,e,n,i,s,r,a,c,l,h,u,d,f,_,g,m,p){const x=p._m;x[0]=t,x[1]=e,x[2]=n,x[3]=i,x[4]=s,x[5]=r,x[6]=a,x[7]=c,x[8]=l,x[9]=h,x[10]=u,x[11]=d,x[12]=f,x[13]=_,x[14]=g,x[15]=m,p.markAsUpdated()}static FromValues(t,e,n,i,s,r,a,c,l,h,u,d,f,_,g,m){const p=new J,x=p._m;return x[0]=t,x[1]=e,x[2]=n,x[3]=i,x[4]=s,x[5]=r,x[6]=a,x[7]=c,x[8]=l,x[9]=h,x[10]=u,x[11]=d,x[12]=f,x[13]=_,x[14]=g,x[15]=m,p.markAsUpdated(),p}static Compose(t,e,n){const i=new J;return J.ComposeToRef(t,e,n,i),i}static ComposeToRef(t,e,n,i){const s=i._m,r=e._x,a=e._y,c=e._z,l=e._w,h=r+r,u=a+a,d=c+c,f=r*h,_=r*u,g=r*d,m=a*u,p=a*d,x=c*d,v=l*h,y=l*u,b=l*d,M=t._x,E=t._y,R=t._z;return s[0]=(1-(m+x))*M,s[1]=(_+b)*M,s[2]=(g-y)*M,s[3]=0,s[4]=(_-b)*E,s[5]=(1-(f+x))*E,s[6]=(p+v)*E,s[7]=0,s[8]=(g+y)*R,s[9]=(p-v)*R,s[10]=(1-(f+m))*R,s[11]=0,s[12]=n._x,s[13]=n._y,s[14]=n._z,s[15]=1,i.markAsUpdated(),i}static Identity(){const t=J.FromValues(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1);return t._updateIdentityStatus(!0),t}static IdentityToRef(t){return J.FromValuesToRef(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1,t),t._updateIdentityStatus(!0),t}static Zero(){const t=J.FromValues(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);return t._updateIdentityStatus(!1),t}static RotationX(t){const e=new J;return J.RotationXToRef(t,e),e}static Invert(t){const e=new J;return t.invertToRef(e),e}static RotationXToRef(t,e){const n=Math.sin(t),i=Math.cos(t);return J.FromValuesToRef(1,0,0,0,0,i,n,0,0,-n,i,0,0,0,0,1,e),e._updateIdentityStatus(i===1&&n===0),e}static RotationY(t){const e=new J;return J.RotationYToRef(t,e),e}static RotationYToRef(t,e){const n=Math.sin(t),i=Math.cos(t);return J.FromValuesToRef(i,0,-n,0,0,1,0,0,n,0,i,0,0,0,0,1,e),e._updateIdentityStatus(i===1&&n===0),e}static RotationZ(t){const e=new J;return J.RotationZToRef(t,e),e}static RotationZToRef(t,e){const n=Math.sin(t),i=Math.cos(t);return J.FromValuesToRef(i,n,0,0,-n,i,0,0,0,0,1,0,0,0,0,1,e),e._updateIdentityStatus(i===1&&n===0),e}static RotationAxis(t,e){const n=new J;return J.RotationAxisToRef(t,e,n),n}static RotationAxisToRef(t,e,n){const i=Math.sin(-e),s=Math.cos(-e),r=1-s;t=t.normalizeToRef(it.Vector3[0]);const a=n._m;return a[0]=t._x*t._x*r+s,a[1]=t._x*t._y*r-t._z*i,a[2]=t._x*t._z*r+t._y*i,a[3]=0,a[4]=t._y*t._x*r+t._z*i,a[5]=t._y*t._y*r+s,a[6]=t._y*t._z*r-t._x*i,a[7]=0,a[8]=t._z*t._x*r-t._y*i,a[9]=t._z*t._y*r+t._x*i,a[10]=t._z*t._z*r+s,a[11]=0,a[12]=0,a[13]=0,a[14]=0,a[15]=1,n.markAsUpdated(),n}static RotationAlignToRef(t,e,n,i=!1){const s=N.Dot(e,t),r=n._m;if(s<-1+De)r[0]=-1,r[1]=0,r[2]=0,r[3]=0,r[4]=0,r[5]=i?1:-1,r[6]=0,r[7]=0,r[8]=0,r[9]=0,r[10]=i?-1:1,r[11]=0;else{const a=N.Cross(e,t),c=1/(1+s);r[0]=a._x*a._x*c+s,r[1]=a._y*a._x*c-a._z,r[2]=a._z*a._x*c+a._y,r[3]=0,r[4]=a._x*a._y*c+a._z,r[5]=a._y*a._y*c+s,r[6]=a._z*a._y*c-a._x,r[7]=0,r[8]=a._x*a._z*c-a._y,r[9]=a._y*a._z*c+a._x,r[10]=a._z*a._z*c+s,r[11]=0}return r[12]=0,r[13]=0,r[14]=0,r[15]=1,n.markAsUpdated(),n}static RotationYawPitchRoll(t,e,n){const i=new J;return J.RotationYawPitchRollToRef(t,e,n,i),i}static RotationYawPitchRollToRef(t,e,n,i){return Mt.RotationYawPitchRollToRef(t,e,n,it.Quaternion[0]),it.Quaternion[0].toRotationMatrix(i),i}static Scaling(t,e,n){const i=new J;return J.ScalingToRef(t,e,n,i),i}static ScalingToRef(t,e,n,i){return J.FromValuesToRef(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1,i),i._updateIdentityStatus(t===1&&e===1&&n===1),i}static Translation(t,e,n){const i=new J;return J.TranslationToRef(t,e,n,i),i}static TranslationToRef(t,e,n,i){return J.FromValuesToRef(1,0,0,0,0,1,0,0,0,0,1,0,t,e,n,1,i),i._updateIdentityStatus(t===0&&e===0&&n===0),i}static Lerp(t,e,n){const i=new J;return J.LerpToRef(t,e,n,i),i}static LerpToRef(t,e,n,i){const s=i._m,r=t.m,a=e.m;for(let c=0;c<16;c++)s[c]=r[c]*(1-n)+a[c]*n;return i.markAsUpdated(),i}static DecomposeLerp(t,e,n){const i=new J;return J.DecomposeLerpToRef(t,e,n,i),i}static DecomposeLerpToRef(t,e,n,i){const s=it.Vector3[0],r=it.Quaternion[0],a=it.Vector3[1];t.decompose(s,r,a);const c=it.Vector3[2],l=it.Quaternion[1],h=it.Vector3[3];e.decompose(c,l,h);const u=it.Vector3[4];N.LerpToRef(s,c,n,u);const d=it.Quaternion[2];Mt.SlerpToRef(r,l,n,d);const f=it.Vector3[5];return N.LerpToRef(a,h,n,f),J.ComposeToRef(u,d,f,i),i}static LookAtLH(t,e,n){const i=new J;return J.LookAtLHToRef(t,e,n,i),i}static LookAtLHToRef(t,e,n,i){const s=it.Vector3[0],r=it.Vector3[1],a=it.Vector3[2];e.subtractToRef(t,a),a.normalize(),N.CrossToRef(n,a,s);const c=s.lengthSquared();c===0?s.x=1:s.normalizeFromLength(Math.sqrt(c)),N.CrossToRef(a,s,r),r.normalize();const l=-N.Dot(s,t),h=-N.Dot(r,t),u=-N.Dot(a,t);return J.FromValuesToRef(s._x,r._x,a._x,0,s._y,r._y,a._y,0,s._z,r._z,a._z,0,l,h,u,1,i),i}static LookAtRH(t,e,n){const i=new J;return J.LookAtRHToRef(t,e,n,i),i}static LookAtRHToRef(t,e,n,i){const s=it.Vector3[0],r=it.Vector3[1],a=it.Vector3[2];t.subtractToRef(e,a),a.normalize(),N.CrossToRef(n,a,s);const c=s.lengthSquared();c===0?s.x=1:s.normalizeFromLength(Math.sqrt(c)),N.CrossToRef(a,s,r),r.normalize();const l=-N.Dot(s,t),h=-N.Dot(r,t),u=-N.Dot(a,t);return J.FromValuesToRef(s._x,r._x,a._x,0,s._y,r._y,a._y,0,s._z,r._z,a._z,0,l,h,u,1,i),i}static LookDirectionLH(t,e){const n=new J;return J.LookDirectionLHToRef(t,e,n),n}static LookDirectionLHToRef(t,e,n){const i=it.Vector3[0];i.copyFrom(t),i.scaleInPlace(-1);const s=it.Vector3[1];return N.CrossToRef(e,i,s),J.FromValuesToRef(s._x,s._y,s._z,0,e._x,e._y,e._z,0,i._x,i._y,i._z,0,0,0,0,1,n),n}static LookDirectionRH(t,e){const n=new J;return J.LookDirectionRHToRef(t,e,n),n}static LookDirectionRHToRef(t,e,n){const i=it.Vector3[2];return N.CrossToRef(e,t,i),J.FromValuesToRef(i._x,i._y,i._z,0,e._x,e._y,e._z,0,t._x,t._y,t._z,0,0,0,0,1,n),n}static OrthoLH(t,e,n,i,s){const r=new J;return J.OrthoLHToRef(t,e,n,i,r,s),r}static OrthoLHToRef(t,e,n,i,s,r){const a=n,c=i,l=2/t,h=2/e,u=2/(c-a),d=-(c+a)/(c-a);return J.FromValuesToRef(l,0,0,0,0,h,0,0,0,0,u,0,0,0,d,1,s),r&&s.multiplyToRef(Mi,s),s._updateIdentityStatus(l===1&&h===1&&u===1&&d===0),s}static OrthoOffCenterLH(t,e,n,i,s,r,a){const c=new J;return J.OrthoOffCenterLHToRef(t,e,n,i,s,r,c,a),c}static OrthoOffCenterLHToRef(t,e,n,i,s,r,a,c){const l=s,h=r,u=2/(e-t),d=2/(i-n),f=2/(h-l),_=-(h+l)/(h-l),g=(t+e)/(t-e),m=(i+n)/(n-i);return J.FromValuesToRef(u,0,0,0,0,d,0,0,0,0,f,0,g,m,_,1,a),c&&a.multiplyToRef(Mi,a),a.markAsUpdated(),a}static ObliqueOffCenterLHToRef(t,e,n,i,s,r,a,c,l,h,u){const d=-a*Math.cos(c),f=-a*Math.sin(c);return J.TranslationToRef(0,0,-l,it.Matrix[1]),J.FromValuesToRef(1,0,0,0,0,1,0,0,d,f,1,0,0,0,0,1,it.Matrix[0]),it.Matrix[1].multiplyToRef(it.Matrix[0],it.Matrix[0]),J.TranslationToRef(0,0,l,it.Matrix[1]),it.Matrix[0].multiplyToRef(it.Matrix[1],it.Matrix[0]),J.OrthoOffCenterLHToRef(t,e,n,i,s,r,h,u),it.Matrix[0].multiplyToRef(h,h),h}static OrthoOffCenterRH(t,e,n,i,s,r,a){const c=new J;return J.OrthoOffCenterRHToRef(t,e,n,i,s,r,c,a),c}static OrthoOffCenterRHToRef(t,e,n,i,s,r,a,c){return J.OrthoOffCenterLHToRef(t,e,n,i,s,r,a,c),a._m[10]*=-1,a}static ObliqueOffCenterRHToRef(t,e,n,i,s,r,a,c,l,h,u){const d=a*Math.cos(c),f=a*Math.sin(c);return J.TranslationToRef(0,0,l,it.Matrix[1]),J.FromValuesToRef(1,0,0,0,0,1,0,0,d,f,1,0,0,0,0,1,it.Matrix[0]),it.Matrix[1].multiplyToRef(it.Matrix[0],it.Matrix[0]),J.TranslationToRef(0,0,-l,it.Matrix[1]),it.Matrix[0].multiplyToRef(it.Matrix[1],it.Matrix[0]),J.OrthoOffCenterRHToRef(t,e,n,i,s,r,h,u),it.Matrix[0].multiplyToRef(h,h),h}static PerspectiveLH(t,e,n,i,s,r=0){const a=new J,c=n,l=i,h=2*c/t,u=2*c/e,d=(l+c)/(l-c),f=-2*l*c/(l-c),_=Math.tan(r);return J.FromValuesToRef(h,0,0,0,0,u,0,_,0,0,d,1,0,0,f,0,a),s&&a.multiplyToRef(Mi,a),a._updateIdentityStatus(!1),a}static PerspectiveFovLH(t,e,n,i,s,r=0,a=!1){const c=new J;return J.PerspectiveFovLHToRef(t,e,n,i,c,!0,s,r,a),c}static PerspectiveFovLHToRef(t,e,n,i,s,r=!0,a,c=0,l=!1){const h=n,u=i,d=1/Math.tan(t*.5),f=r?d/e:d,_=r?d:d*e,g=l&&h===0?-1:u!==0?(u+h)/(u-h):1,m=l&&h===0?2*u:u!==0?-2*u*h/(u-h):-2*h,p=Math.tan(c);return J.FromValuesToRef(f,0,0,0,0,_,0,p,0,0,g,1,0,0,m,0,s),a&&s.multiplyToRef(Mi,s),s._updateIdentityStatus(!1),s}static PerspectiveFovReverseLHToRef(t,e,n,i,s,r=!0,a,c=0){const l=1/Math.tan(t*.5),h=r?l/e:l,u=r?l:l*e,d=Math.tan(c);return J.FromValuesToRef(h,0,0,0,0,u,0,d,0,0,-n,1,0,0,1,0,s),a&&s.multiplyToRef(Mi,s),s._updateIdentityStatus(!1),s}static PerspectiveFovRH(t,e,n,i,s,r=0,a=!1){const c=new J;return J.PerspectiveFovRHToRef(t,e,n,i,c,!0,s,r,a),c}static PerspectiveFovRHToRef(t,e,n,i,s,r=!0,a,c=0,l=!1){const h=n,u=i,d=1/Math.tan(t*.5),f=r?d/e:d,_=r?d:d*e,g=l&&h===0?1:u!==0?-(u+h)/(u-h):-1,m=l&&h===0?2*u:u!==0?-2*u*h/(u-h):-2*h,p=Math.tan(c);return J.FromValuesToRef(f,0,0,0,0,_,0,p,0,0,g,-1,0,0,m,0,s),a&&s.multiplyToRef(Mi,s),s._updateIdentityStatus(!1),s}static PerspectiveFovReverseRHToRef(t,e,n,i,s,r=!0,a,c=0){const l=1/Math.tan(t*.5),h=r?l/e:l,u=r?l:l*e,d=Math.tan(c);return J.FromValuesToRef(h,0,0,0,0,u,0,d,0,0,-n,-1,0,0,-1,0,s),a&&s.multiplyToRef(Mi,s),s._updateIdentityStatus(!1),s}static GetFinalMatrix(t,e,n,i,s,r){const a=t.width,c=t.height,l=t.x,h=t.y,u=J.FromValues(a/2,0,0,0,0,-c/2,0,0,0,0,r-s,0,l+a/2,c/2+h,s,1),d=new J;return e.multiplyToRef(n,d),d.multiplyToRef(i,d),d.multiplyToRef(u,d)}static GetAsMatrix2x2(t){const e=t.m,n=[e[0],e[1],e[4],e[5]];return Ee.MatrixUse64Bits?n:new Float32Array(n)}static GetAsMatrix3x3(t){const e=t.m,n=[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]];return Ee.MatrixUse64Bits?n:new Float32Array(n)}static Transpose(t){const e=new J;return J.TransposeToRef(t,e),e}static TransposeToRef(t,e){const n=t.m,i=n[0],s=n[4],r=n[8],a=n[12],c=n[1],l=n[5],h=n[9],u=n[13],d=n[2],f=n[6],_=n[10],g=n[14],m=n[3],p=n[7],x=n[11],v=n[15],y=e._m;return y[0]=i,y[1]=s,y[2]=r,y[3]=a,y[4]=c,y[5]=l,y[6]=h,y[7]=u,y[8]=d,y[9]=f,y[10]=_,y[11]=g,y[12]=m,y[13]=p,y[14]=x,y[15]=v,e.markAsUpdated(),e._updateIdentityStatus(t._isIdentity,t._isIdentityDirty),e}static Reflection(t){const e=new J;return J.ReflectionToRef(t,e),e}static ReflectionToRef(t,e){t.normalize();const n=t.normal.x,i=t.normal.y,s=t.normal.z,r=-2*n,a=-2*i,c=-2*s;return J.FromValuesToRef(r*n+1,a*n,c*n,0,r*i,a*i+1,c*i,0,r*s,a*s,c*s+1,0,r*t.d,a*t.d,c*t.d,1,e),e}static FromXYZAxesToRef(t,e,n,i){return J.FromValuesToRef(t._x,t._y,t._z,0,e._x,e._y,e._z,0,n._x,n._y,n._z,0,0,0,0,1,i),i}static FromQuaternionToRef(t,e){const n=t._x*t._x,i=t._y*t._y,s=t._z*t._z,r=t._x*t._y,a=t._z*t._w,c=t._z*t._x,l=t._y*t._w,h=t._y*t._z,u=t._x*t._w;return e._m[0]=1-2*(i+s),e._m[1]=2*(r+a),e._m[2]=2*(c-l),e._m[3]=0,e._m[4]=2*(r-a),e._m[5]=1-2*(s+n),e._m[6]=2*(h+u),e._m[7]=0,e._m[8]=2*(c+l),e._m[9]=2*(h-u),e._m[10]=1-2*(i+n),e._m[11]=0,e._m[12]=0,e._m[13]=0,e._m[14]=0,e._m[15]=1,e.markAsUpdated(),e}}J._IdentityReadOnly=J.Identity();Object.defineProperties(J.prototype,{dimension:{value:[4,4]},rank:{value:2}});class it{}it.Vector3=di(11,N.Zero);it.Matrix=di(2,J.Identity);it.Quaternion=di(3,Mt.Zero);class vn{}vn.Vector2=di(3,Ht.Zero);vn.Vector3=di(13,N.Zero);vn.Vector4=di(3,Wt.Zero);vn.Quaternion=di(3,Mt.Zero);vn.Matrix=di(8,J.Identity);Qr("BABYLON.Vector2",Ht);Qr("BABYLON.Vector3",N);Qr("BABYLON.Vector4",Wt);Qr("BABYLON.Matrix",J);const Mi=J.FromValues(1,0,0,0,0,1,0,0,0,0,.5,0,0,0,.5,1);var Nl;(function(o){o[o.CW=0]="CW",o[o.CCW=1]="CCW"})(Nl||(Nl={}));class dc{constructor(t,e=null,n,i=!1){this.path=t,this._curve=new Array,this._distances=new Array,this._tangents=new Array,this._normals=new Array,this._binormals=new Array,this._pointAtData={id:0,point:N.Zero(),previousPointArrayIndex:0,position:0,subPosition:0,interpolateReady:!1,interpolationMatrix:J.Identity()};for(let s=0;s<t.length;s++)this._curve[s]=t[s].clone();this._raw=n||!1,this._alignTangentsWithPath=i,this._compute(e,i)}getCurve(){return this._curve}getPoints(){return this._curve}length(){return this._distances[this._distances.length-1]}getTangents(){return this._tangents}getNormals(){return this._normals}getBinormals(){return this._binormals}getDistances(){return this._distances}getPointAt(t){return this._updatePointAtData(t).point}getTangentAt(t,e=!1){return this._updatePointAtData(t,e),e?N.TransformCoordinates(N.Forward(),this._pointAtData.interpolationMatrix):this._tangents[this._pointAtData.previousPointArrayIndex]}getNormalAt(t,e=!1){return this._updatePointAtData(t,e),e?N.TransformCoordinates(N.Right(),this._pointAtData.interpolationMatrix):this._normals[this._pointAtData.previousPointArrayIndex]}getBinormalAt(t,e=!1){return this._updatePointAtData(t,e),e?N.TransformCoordinates(N.UpReadOnly,this._pointAtData.interpolationMatrix):this._binormals[this._pointAtData.previousPointArrayIndex]}getDistanceAt(t){return this.length()*t}getPreviousPointIndexAt(t){return this._updatePointAtData(t),this._pointAtData.previousPointArrayIndex}getSubPositionAt(t){return this._updatePointAtData(t),this._pointAtData.subPosition}getClosestPositionTo(t){let e=Number.MAX_VALUE,n=0;for(let i=0;i<this._curve.length-1;i++){const s=this._curve[i+0],r=this._curve[i+1].subtract(s).normalize(),a=this._distances[i+1]-this._distances[i+0],c=Math.min(Math.max(N.Dot(r,t.subtract(s).normalize()),0)*N.Distance(s,t)/a,1),l=N.Distance(s.add(r.scale(c*a)),t);l<e&&(e=l,n=(this._distances[i+0]+a*c)/this.length())}return n}slice(t=0,e=1){if(t<0&&(t=1-t*-1%1),e<0&&(e=1-e*-1%1),t>e){const l=t;t=e,e=l}const n=this.getCurve(),i=this.getPointAt(t);let s=this.getPreviousPointIndexAt(t);const r=this.getPointAt(e),a=this.getPreviousPointIndexAt(e)+1,c=[];return t!==0&&(s++,c.push(i)),c.push(...n.slice(s,a)),(e!==1||t===1)&&c.push(r),new dc(c,this.getNormalAt(t),this._raw,this._alignTangentsWithPath)}update(t,e=null,n=!1){for(let i=0;i<t.length;i++)this._curve[i].x=t[i].x,this._curve[i].y=t[i].y,this._curve[i].z=t[i].z;return this._compute(e,n),this}_compute(t,e=!1){const n=this._curve.length;if(n<2)return;this._tangents[0]=this._getFirstNonNullVector(0),this._raw||this._tangents[0].normalize(),this._tangents[n-1]=this._curve[n-1].subtract(this._curve[n-2]),this._raw||this._tangents[n-1].normalize();const i=this._tangents[0],s=this._normalVector(i,t);this._normals[0]=s,this._raw||this._normals[0].normalize(),this._binormals[0]=N.Cross(i,this._normals[0]),this._raw||this._binormals[0].normalize(),this._distances[0]=0;let r,a,c,l,h;for(let u=1;u<n;u++)r=this._getLastNonNullVector(u),u<n-1&&(a=this._getFirstNonNullVector(u),this._tangents[u]=e?a:r.add(a),this._tangents[u].normalize()),this._distances[u]=this._distances[u-1]+this._curve[u].subtract(this._curve[u-1]).length(),c=this._tangents[u],h=this._binormals[u-1],this._normals[u]=N.Cross(h,c),this._raw||(this._normals[u].length()===0?(l=this._normals[u-1],this._normals[u]=l.clone()):this._normals[u].normalize()),this._binormals[u]=N.Cross(c,this._normals[u]),this._raw||this._binormals[u].normalize();this._pointAtData.id=NaN}_getFirstNonNullVector(t){let e=1,n=this._curve[t+e].subtract(this._curve[t]);for(;n.length()===0&&t+e+1<this._curve.length;)e++,n=this._curve[t+e].subtract(this._curve[t]);return n}_getLastNonNullVector(t){let e=1,n=this._curve[t].subtract(this._curve[t-e]);for(;n.length()===0&&t>e+1;)e++,n=this._curve[t].subtract(this._curve[t-e]);return n}_normalVector(t,e){let n,i=t.length();if(i===0&&(i=1),e==null){let s;de(Math.abs(t.y)/i,1,De)?de(Math.abs(t.x)/i,1,De)?de(Math.abs(t.z)/i,1,De)?s=N.Zero():s=new N(0,0,1):s=new N(1,0,0):s=new N(0,-1,0),n=N.Cross(t,s)}else n=N.Cross(t,e),N.CrossToRef(n,t,n);return n.normalize(),n}_updatePointAtData(t,e=!1){if(this._pointAtData.id===t)return this._pointAtData.interpolateReady||this._updateInterpolationMatrix(),this._pointAtData;this._pointAtData.id=t;const n=this.getPoints();if(t<=0)return this._setPointAtData(0,0,n[0],0,e);if(t>=1)return this._setPointAtData(1,1,n[n.length-1],n.length-1,e);let i=n[0],s,r=0;const a=t*this.length();for(let c=1;c<n.length;c++){s=n[c];const l=N.Distance(i,s);if(r+=l,r===a)return this._setPointAtData(t,1,s,c,e);if(r>a){const u=(r-a)/l,d=i.subtract(s),f=s.add(d.scaleInPlace(u));return this._setPointAtData(t,1-u,f,c-1,e)}i=s}return this._pointAtData}_setPointAtData(t,e,n,i,s){return this._pointAtData.point=n,this._pointAtData.position=t,this._pointAtData.subPosition=e,this._pointAtData.previousPointArrayIndex=i,this._pointAtData.interpolateReady=s,s&&this._updateInterpolationMatrix(),this._pointAtData}_updateInterpolationMatrix(){this._pointAtData.interpolationMatrix=J.Identity();const t=this._pointAtData.previousPointArrayIndex;if(t!==this._tangents.length-1){const e=t+1,n=this._tangents[t].clone(),i=this._normals[t].clone(),s=this._binormals[t].clone(),r=this._tangents[e].clone(),a=this._normals[e].clone(),c=this._binormals[e].clone(),l=Mt.RotationQuaternionFromAxis(i,s,n),h=Mt.RotationQuaternionFromAxis(a,c,r);Mt.Slerp(l,h,this._pointAtData.subPosition).toRotationMatrix(this._pointAtData.interpolationMatrix)}}}class Wn{static CreateQuadraticBezier(t,e,n,i){i=i>2?i:3;const s=[],r=(a,c,l,h)=>(1-a)*(1-a)*c+2*a*(1-a)*l+a*a*h;for(let a=0;a<=i;a++)s.push(new N(r(a/i,t.x,e.x,n.x),r(a/i,t.y,e.y,n.y),r(a/i,t.z,e.z,n.z)));return new Wn(s)}static CreateCubicBezier(t,e,n,i,s){s=s>3?s:4;const r=[],a=(c,l,h,u,d)=>(1-c)*(1-c)*(1-c)*l+3*c*(1-c)*(1-c)*h+3*c*c*(1-c)*u+c*c*c*d;for(let c=0;c<=s;c++)r.push(new N(a(c/s,t.x,e.x,n.x,i.x),a(c/s,t.y,e.y,n.y,i.y),a(c/s,t.z,e.z,n.z,i.z)));return new Wn(r)}static CreateHermiteSpline(t,e,n,i,s){const r=[],a=1/s;for(let c=0;c<=s;c++)r.push(N.Hermite(t,e,n,i,c*a));return new Wn(r)}static CreateCatmullRomSpline(t,e,n){const i=[],s=1/e;let r=0;if(n){const a=t.length;for(let c=0;c<a;c++){r=0;for(let l=0;l<e;l++)i.push(N.CatmullRom(t[c%a],t[(c+1)%a],t[(c+2)%a],t[(c+3)%a],r)),r+=s}i.push(i[0])}else{const a=[];a.push(t[0].clone()),Array.prototype.push.apply(a,t),a.push(t[t.length-1].clone());let c=0;for(;c<a.length-3;c++){r=0;for(let l=0;l<e;l++)i.push(N.CatmullRom(a[c],a[c+1],a[c+2],a[c+3],r)),r+=s}c--,i.push(N.CatmullRom(a[c],a[c+1],a[c+2],a[c+3],r))}return new Wn(i)}static ArcThru3Points(t,e,n,i=32,s=!1,r=!1){const a=[],c=e.subtract(t),l=n.subtract(e),h=t.subtract(n),u=N.Cross(c,l),d=u.length();if(d<Math.pow(10,-8))return new Wn(a);const f=c.lengthSquared(),_=l.lengthSquared(),g=h.lengthSquared(),m=u.lengthSquared(),p=c.length(),x=l.length(),v=h.length(),y=.5*p*x*v/d,b=N.Dot(c,h),M=N.Dot(c,l),E=N.Dot(l,h),R=-.5*_*b/m,S=-.5*g*M/m,T=-.5*f*E/m,I=t.scale(R).add(e.scale(S)).add(n.scale(T)),z=t.subtract(I).normalize(),H=N.Cross(u,z).normalize();if(r){const q=2*Math.PI/i;for(let G=0;G<=2*Math.PI;G+=q)a.push(I.add(z.scale(y*Math.cos(G)).add(H.scale(y*Math.sin(G)))));a.push(t)}else{const q=1/i;let G=0,O=N.Zero();do O=I.add(z.scale(y*Math.cos(G)).add(H.scale(y*Math.sin(G)))),a.push(O),G+=q;while(!O.equalsWithEpsilon(n,y*q*1.1));a.push(n),s&&a.push(t)}return new Wn(a)}constructor(t){this._length=0,this._points=t,this._length=this._computeLength(t)}getPoints(){return this._points}length(){return this._length}continue(t){const e=this._points[this._points.length-1],n=this._points.slice(),i=t.getPoints();for(let r=1;r<i.length;r++)n.push(i[r].subtract(i[0]).add(e));return new Wn(n)}_computeLength(t){let e=0;for(let n=1;n<t.length;n++)e+=t[n].subtract(t[n-1]).length();return e}}const xe=(o,t=0,e=1)=>Math.max(t,Math.min(e,o)),hi=(o,t,e)=>o+(t-o)*e,be=(o,t,e)=>{const n=xe((e-o)/(t-o));return n*n*(3-2*n)};function Li(o){return()=>(o=Math.imul(1664525,o)+1013904223>>>0)/4294967296}const xg=Li(749),yg=Float32Array.from({length:65536},xg);function Ze(o,t){const e=Math.floor(o),n=Math.floor(t),i=be(0,1,o-e),s=be(0,1,t-n),r=(a,c)=>yg[(a&255)+((c&255)<<8)];return hi(hi(r(e,n),r(e+1,n),i),hi(r(e,n+1),r(e+1,n+1),i),s)}const jn=[[9.8,-12.8,-.97,1],[-37,-55,.85,.8],[26,-43,-.5,.82],[63,36,-1.8,1]],Xr=o=>2.8*Math.sin(-o*.134)+1.2*Math.sin(-o*.29),Ws=(o,t)=>Math.min(Math.hypot((o+19)/18,(t+29)/18),Math.hypot((o-42)/15,(t-45)/12))+.15*(Ze(o*.15,t*.15)-.5);function vg(o,t){const e=Math.hypot(o,t),n=be(.97,1.22,Ws(o,t)),i=be(12,105,e),s=1.3+Math.max(-.65,Math.min(.4,t*.067))+.65*(Ze(o*.094+3,t*.094)-.5)+.12*Ze(o*.43,t*.43)+.045*Ze(o*1.46,t*1.46),r=i*(Ze(o*.028+5,t*.028)*7+Ze(o*.115,t*.115)*1.2+be(58,150,e)*(6+Ze(o*.014,t*.014)*16));let a=s+r;for(const[c,l]of jn)a=hi(1.25,a,be(5,9,Math.hypot(o-c,t-l)));return a*n}const Nh={"Light snow":[-8,26,9,110,18,38,10,16.71],Clear:[-5,0,4,60,8,9,6,12.4],Overcast:[-4,0,16,180,28,93,32,14.3],Snowstorm:[-10,77,33,245,55,93,58,15.2],Blizzard:[-16,100,77,282,98,100,98,13.45],"Polar night":[-24,6,5,90,10,14,10,.6]},Oo=["temp","snow","wind","angle","gust","cloud","fog","time"],wr=o=>-4*Math.cos((o-3)*Math.PI/12);class Mg{constructor(){Object.assign(this,{depth:36,rate:1,melt:1,speed:1,elapsed:0,wx:0,wz:0,pulse:0}),this.select("Light snow"),this.advance(10),this.elapsed=0}select(t){this.name=t,this.start=Oo.map(e=>this[e]),this.goal=Nh[t],this.fade=0,this.start[0]==null&&(this.start=this.goal)}set(t,e){t==="time"&&(this.temp=xe(this.temp+wr(e)-wr(this.time),-30,12)),this.fade=1,this[t]=e,Oo.includes(t)&&(this.name="Custom")}advance(t){if(this.elapsed+=t,this.fade<1)this.fade=xe(this.fade+t*.32),Oo.forEach((i,s)=>{let r=this.goal[s]-this.start[s];const a=i==="time"?24:i==="angle"?360:0;a&&(r-=Math.round(r/a)*a),this[i]=this.start[s]+r*be(0,1,this.fade),a&&(this[i]=(this[i]+a)%a)});else{const i=(this.time+t/90)%24;this.temp=xe(this.temp+wr(i)-wr(this.time),-30,12),this.time=i}const e=this.angle*Math.PI/180,n=this.elapsed;this.pulse=this.gust*.01*Math.pow(.5+.5*Math.sin(n*1.17+Math.sin(n*.55)),3),this.velocity=this.wind/3.6*(1+this.pulse),this.wx=Math.sin(e)*this.velocity,this.wz=-Math.cos(e)*this.velocity,this.solid=this.snow*be(2,-2,this.temp),this.fall=this.rate*this.solid*35e-6,this.thaw=this.melt*75e-5*Math.max(0,this.temp)}}const ie=512,Tg=320,ii=Tg/ie,si=32,Ve=128,Ur=1024;class Sg{constructor(){this.grid=new Float32Array(ie*ie*4),this.drift=new Float32Array(ie*ie),this.shade=new Float32Array(ie*ie).fill(1),this.tiles=new Map,this.map=new Uint8Array(Ur*Ur*4),this.refill=0,this.heat=0,this.dirty=!0,this.updated=!0,this.depth=.36,this.roofs=jn.map(()=>[.28,.28]),this.needles=.8,this.canopy=[.8,.8,.8,.8],this.originX=this.originZ=-16;for(let t=0;t<ie;t++)for(let e=0;e<ie;e++){const n=(e-ie/2)*ii,i=(t-ie/2)*ii,s=e+ie*t,r=vg(n,i),a=be(.84,1.09,Ws(n,i)),c=be(1.85,.45,Math.abs(n-Xr(i))+.64*Ze(n*2,i*2)),l=a*(1-c*.49)*(.84+.43*Ze(n*.34,i*.34)+.27*(Ze(n*.65,i*.65)-.5)),h=jn.some(([u,d])=>Math.abs(u-n)<4&&Math.abs(d-i)<3.6);this.grid.set([r,h?0:l*.36,h?-1:l,c],4*s),this.drift[s]=Ze(n*.28,i*.28)-.5}}shelter(t,e,n,i){const s=t/ii+ie/2,r=e/ii+ie/2,a=n/ii;for(let c=Math.floor(r-a);c<=r+a;c++)for(let l=Math.floor(s-a);l<=s+a;l++){if(c<0||l<0||l>=ie||c>=ie)continue;const h=l+ie*c,u=1-i*be(a,0,Math.hypot(l-s,c-r));this.shade[h]*=u,this.grid[4*h+1]*=.5+u*.5}}tick(t,e){const n=this.grid,i=t.depth*.01-this.depth;this.depth=t.depth*.01;const s=e*t.fall,r=e*t.thaw;this.refill+=s,this.heat+=r;const a=Math.round(Math.sin(t.angle*Math.PI/180))+ie*Math.round(-Math.cos(t.angle*Math.PI/180)),c=e*21e-6*t.velocity*t.velocity;for(let l=0;l<ie*ie;l++){const h=l*4,u=xe(l-a,0,ie*ie-1);if(n[h+2]<0){n[h+1]=0;continue}const d=this.shade[l],f=(n[u*4]-n[h])/ii,_=xe(1+f*.42+this.drift[l]*t.velocity*.03,.2,1.6)/Math.sqrt(1+f*f),g=Math.min(n[h+1]*.1,c*d*xe(.4-f*.8+this.drift[l]));g&&u!==l&&l+a>=0&&l+a<ie*ie&&(n[(l+a)*4+1]+=g),n[h+1]=xe(n[h+1]+i*n[h+2]+s*(.1+n[h+2]*.9)*_*d-r*(.6+.4*d)-g,0,1.8)}for(let l=0;l<jn.length;l++)for(let h=0;h<2;h++){const u=Math.sin(t.angle*Math.PI/180-jn[l][2])*(h?1:-1);this.roofs[l][h]=xe(this.roofs[l][h]+(s+i)*.77*(1+u*t.velocity*.023)-r*.85,0,.84)}for(let l=0;l<4;l++){const h=Math.cos(t.angle*Math.PI/180-l*Math.PI/2);this.canopy[l]=xe(this.canopy[l]+(s+i)*2*xe(1-h*t.velocity*.027,.3,1.7)-r*3-c*(.24+.19*h))}this.needles=this.canopy.reduce((l,h)=>l+h,0)/4,this.updated=!0,(s||r||i)&&(this.dirty=!0)}sample(t,e,n=0){const i=xe(t/ii+ie/2,0,ie-1.01),s=xe(e/ii+ie/2,0,ie-1.01),r=((i|0)+ie*(s|0))*4+n,a=i%1,c=this.grid;return hi(hi(c[r],c[r+4],a),hi(c[r+ie*4],c[r+ie*4+4],a),s%1)}tile(t,e,n){const i=t+1024*e;let s=this.tiles.get(i);if(!s&&n&&(s={h:new Float32Array(Ve*Ve),c:new Float32Array(Ve*Ve),fill:this.refill,heat:this.heat},this.tiles.set(i,s)),s&&(s.fill!==this.refill||s.heat!==this.heat)){const r=Math.exp(-9*(this.refill-s.fill)-5*(this.heat-s.heat));for(let a=0;a<Ve*Ve;a++)s.h[a]*=r,s.c[a]*=r;s.fill=this.refill,s.heat=this.heat}return s}offset(t,e){const n=Math.floor(t/4),i=Math.floor(e/4),s=this.tile(n,i);return s?s.h[Math.floor((t-4*n)*si)+Ve*Math.floor((e-4*i)*si)]:0}snow(t,e){return Math.max(0,this.sample(t,e,1)+this.offset(t,e))}height(t,e){return this.sample(t,e)+this.snow(t,e)}deform(t,e,n,i){const s=Math.floor((t-n)*si),r=Math.floor((e-n)*si);for(let a=r;a<=(e+n)*si;a++)for(let c=s;c<=(t+n)*si;c++){const l=(c+.5)/si-t,h=(a+.5)/si-e;if(l*l+h*h>n*n)continue;const u=this.tile(Math.floor(c/Ve),Math.floor(a/Ve),!0),d=(a&127)*Ve+(c&127),f=this.sample(t+l,e+h,1);u.h[d]=xe(i(l,h,u.h[d],f,u.c,d),-Math.min(f,.985),.99)}this.dirty=!0}stamp(t,e,n,i=1){const s=Math.cos(n),r=Math.sin(n);this.deform(t,e,.26,(a,c,l,h,u,d)=>{const f=a*s-c*r,_=a*r+c*s,g=Math.min(Math.hypot(f/.081,(_-.052)/.12),Math.hypot(f/.067,(_+.094)/.074)),m=be(1.15,.74,g),p=Math.exp(-((g-1.29)**2)*24);u[d]=Math.max(u[d],m*Math.min(1,h*12));const x=Math.cos(85*_+Math.abs(f)*48)*.012;return l+Math.min(1,h*8)*p*.023-m*xe((h+l)*.44+x,0,.117)*i})}brush(t,e,n,i,s){const r=n==="Gust"?3.5:.83;this.deform(t,e,r,(a,c,l,h,u,d)=>{const f=Math.hypot(a,c)/r,_=(a*Math.sin(s)-c*Math.cos(s))/r,g=be(1,0,f);return u[d]*=1-g*.4,n==="Gust"?l+i*1.7*g*(_*3-.12):l+(n==="Carve"?-1:1)*i*g*.9})}pack(t,e){const n=(Math.floor(t/4)-4)*4,i=(Math.floor(e/4)-4)*4;if(!this.dirty&&this.originX===n&&this.originZ===i)return!1;this.originX=n,this.originZ=i,this.dirty=!1;const s=this.map;new Uint32Array(s.buffer).fill(127);for(let r=0;r<8;r++)for(let a=0;a<8;a++){const c=this.tile(a+n/4,r+i/4);if(c)for(let l=0;l<Ve;l++)for(let h=0;h<Ve;h++){const u=l*Ve+h,d=((r*Ve+l)*Ur+a*Ve+h)*4;s[d]=127+Math.round(c.h[u]*127),s[d+1]=c.c[u]*255}}return!0}}const wg=L,Zi=Nt;function Eg(){const o=Li(2451),t=Uint8Array.from({length:256*256*4},()=>o()*256),e=new Kr(t,256,256);return e.wrapS=e.wrapT=Ri,e.magFilter=Xe,e.minFilter=Cn,e.generateMipmaps=!0,e.needsUpdate=!0,e}const Dn=`
uniform sampler2D grain;
uniform vec3 solar,lightDir,haze,horizon,zenith,shine;
uniform float day,dusk,cloud,clockT,veil,level,loadSnow;
uniform vec2 breeze,flow;
uniform vec4 gustAt;
float n2(vec2 p){return texture2D(grain,(p+.5)/256.).r;}
float n3(vec3 p){
 float h=floor(p.y),t=fract(p.y);vec2 q=p.xz+h*vec2(37.,17.);
 return mix(n2(q),n2(q+vec2(37.,17.)),t*t*(3.-2.*t));
}
float hash(vec2 p){return fract(dot(texture2D(grain,(floor(p)+.5)/256.).gb,vec2(1.,.5343)));}
`;function bg(o){const t={},e=new Ch,n=new sf,i=e.shadow;e.castShadow=!0,i.mapSize.set(2048,2048),Object.assign(i.camera,{left:-27,right:27,top:27,bottom:-27,near:.1,far:150}),i.camera.updateProjectionMatrix(),i.bias=-23e-5,i.normalBias=.032,i.radius=2,o.add(e,e.target,n);const s=new Gt,r=new se(0,0,0,0),a=h=>{for(const[u,d]of Object.entries(h))t[u]?t[u].value=d:t[u]={value:d}};a({grain:Eg(),flow:s,gustAt:r,level:1});const c=new Le(new oc(2100,40,25),new rn({side:je,depthWrite:!1,uniforms:t,vertexShader:`varying vec3 look;
  void main(){look=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;}`,fragmentShader:Dn+`
  varying vec3 look;
  float gas(vec3 p){
   float a=n3(p)*.57+n3(p*2.26+.5)*.26+n3(p*4.52)*.12+n3(p*9.3)*.05;
   return smoothstep(.713-cloud*.55,.913-cloud*.55,a);
  }
  void main(){
   vec3 d=normalize(look);float y=max(0.,d.y);
   float mu=dot(d,solar),ss=length(d-solar),ms=length(d+solar);
   vec3 sky=mix(horizon,zenith,1.-exp(-y*5.5));
   sky+=dusk*vec3(1.,.35,.09)*pow(max(mu,0.),7.)*.73;
   sky+=shine*day*(.004/(.008+ss*ss)+.14*exp(-ss*6.));
   vec2 grid=d.xz/(abs(d.y)+.68)*630.;
   float star=texture2D(grain,(floor(grid)+.5)/256.).g;
   sky+=step(.993,star)*smoothstep(.37,.04,length(fract(grid)-.5))*(1.-day)*smoothstep(.02,.28,y)*(.6+.4*sin(star*800.+clockT*1.3));
   sky+=vec3(8.,5.,2.3)*smoothstep(.025,.019,ss);
   sky+=vec3(.77,.9,1.)*(smoothstep(.029,.026,ms)+.002/(.015+ms*ms));
   if(y>.006&&cloud>.005){
    vec3 ray=d/(y+.055),radiance=vec3(0.);
    float tr=1.,cnt=level<.6?5.:level>1.1?14.:11.;
    float jitter=hash(gl_FragCoord.xy);
    for(int i=0;i<14;i++){
     if(float(i)>=cnt||tr<.025)break;
     float h=(float(i)+jitter)/cnt;
     vec3 p=ray*(2.+h*1.25);p.xz-=flow*.0018;p.y*=1.95;
     float den=gas(p)*smoothstep(0.,.18,h)*smoothstep(1.,.59,h);
     if(den>.008){
      float lit=clamp(1.16-1.5*gas(p+lightDir*.33),.14,1.);
      vec3 l=mix(haze*.47,horizon*.86,h)+shine*lit*(.45+pow(max(mu,0.),16.));
      float a=1.-exp(-den*6./cnt/(y+.27));radiance+=tr*a*l;tr*=1.-a;
     }
    }
    sky=mix(sky,sky*tr+radiance,smoothstep(0.,.115,y));
    sky+=shine*vec3(1.,.7,.32)*(1.-smoothstep(.22,.87,cloud))*(.9*exp(-ss*10.)+3.*smoothstep(.028,.018,ss));
   }
   gl_FragColor=vec4(mix(sky,haze,smoothstep(.56,1.,cloud)*.65),1.);
  }`}));c.frustumCulled=!1,c.renderOrder=20,o.add(c);function l(h,u,d){const f=(h.time-6)*Math.PI/12,_=.67*Math.sin(f),g=new wg(.28*Math.cos(f),_,-.85).normalize(),m=be(-.13,.16,_),p=Math.exp(-((_-.1)**2)*15),x=h.cloud/100,v=be(.31,.98,x),y=g.clone().multiplyScalar(_<-.05?-1:1);y.y=Math.max(.07,y.y),y.normalize();const b=(T,I,F)=>new Zi(T).lerp(new Zi(I),m).lerp(new Zi(F),p*.95*(1-v)),M=b(12048639,16774110,16751695).multiplyScalar((1-v*.88)*(.12+.88*m)),E=b(3294561,11719917,15451056).lerp(new Zi(10597319).multiplyScalar(.14+.86*m),v*.83),R=b(264480,2319779,2573681).lerp(E,v*.37),S=b(3425378,13889014,16759430).lerp(E,v);e.color.copy(M),e.intensity=4.5,e.target.position.copy(u),e.position.copy(u).addScaledVector(y,68),n.color.copy(new Zi(9878779).lerp(new Zi(14476796),v*.69)),n.groundColor.set(9415374),n.intensity=hi(.21,1.54,m)*(1-.22*v),s.x+=h.wx*d,s.y+=h.wz*d,r.z=Math.max(0,r.z-d*.54),a({day:m,dusk:p,solar:g,lightDir:y,shine:M,haze:E,zenith:R,horizon:S,cloud:x,clockT:h.elapsed,breeze:new Gt(h.wx,h.wz),veil:h.fog*.01,loadSnow:h.needles??.8})}return{update:l,uniforms:t,set:a,sun:e,gust:r}}function Ag(o,t,e){const n=new Pn(1,1,{type:ui,depthTexture:new ec(1,1)}),i=new Pn(1,1,{type:ui,depthBuffer:!1}),s=i.clone(),r=new Le(new js(2,2)),a=new Zr(-1,1,1,-1,0,1),c="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",l=new rn({vertexShader:c,uniforms:{src:{value:null},delta:{value:new Gt}},fragmentShader:`
 uniform sampler2D src;uniform vec2 delta;varying vec2 v;
 void main(){vec3 c=vec3(0.);
 for(int i=-5;i<=5;i++){
  vec3 s=texture2D(src,v+delta*float(i)).rgb;
  if(delta.x>0.)s=max(vec3(0.),s-.74);
  c+=s*(6.-abs(float(i)))/36.;
 }gl_FragColor=vec4(c,1.);}`}),h=new rn({vertexShader:c,uniforms:{...e.uniforms,source:{value:n.texture},glow:{value:s.texture},zbuf:{value:n.depthTexture},inv:{value:t.projectionMatrixInverse},world:{value:t.matrixWorld}},fragmentShader:Dn+`
  uniform mat4 inv,world;
  uniform sampler2D source,zbuf,glow;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(source,v).rgb;
   float z=texture2D(zbuf,v).r;
   vec4 pt=inv*vec4(v*2.-1.,z*2.-1.,1.);
   vec3 ray=mat3(world)*pt.xyz/pt.w;
   float dist=length(ray);
   vec3 d=normalize(ray);
   float scatter=pow(max(dot(d,solar),0.),12.);
   float extinction=0.;
   if(dist<35.&&level>.5){
    vec2 pixel=1./vec2(textureSize(zbuf,0));
    float radius=clamp(.19*float(textureSize(zbuf,0).y)/dist,2.,33.);
    float occ=0.;
    vec2 dir=vec2(.932,.362);
    for(int i=0;i<16;i++){
     dir=mat2(-.737,.675,-.675,-.737)*dir;
     vec2 uv=v+dir*pixel*(.09+float(i)*.063)*radius;
     float z2=texture2D(zbuf,uv).r;
     float dz=-pt.z/pt.w-1./(inv[2].w*(z2*2.-1.)+inv[3].w);
     occ+=smoothstep(.023,.12,dz)*smoothstep(.6,.17,dz);
    }
    c*=1.-min(.49,occ*.046)*smoothstep(35.,17.,dist);
   }
   if(z<1.||veil>.38){
    float len=min(160.,dist),steps=level<.65?3.:6.;
    for(int i=0;i<6;i++){
     if(float(i)>=steps)break;
     vec3 p=world[3].xyz+d*len*(float(i)+hash(gl_FragCoord.xy))/steps;
     float den=exp(-max(p.y-1.,0.)*.055)*(.48+n3(vec3((p.xz-flow*.4)*.037,p.y*.06).xzy));
     extinction+=den*len/steps*(.0008+veil*.012+pow(veil,4.)*.085);
    }
    if(z<1.)extinction+=dist*.00082;
    vec3 air=haze*(.68+.12*day)+shine*scatter*(.26+.31*dusk);
    c=mix(c,air,1.-exp(-extinction));
   }
   c+=texture2D(glow,v).rgb*.32;
   c*=1.21-.28*dot(v-.5,v-.5);
   c=clamp((c*(1.98*c+.09))/(c*(1.77*c+.69)+.17),0.,1.);
   c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,1.09);
   c*=1.-.38*dot(v-.5,v-.5);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)/235.;
  }`});return{resize(u,d,f){n.samples=f?4:0,n.setSize(u,d),i.setSize(Math.ceil(u/4),Math.ceil(d/4)),s.setSize(i.width,i.height)},render(u){o.setRenderTarget(n),o.render(u,t),r.material=l,l.uniforms.src.value=n.texture,l.uniforms.delta.value.set(1/i.width,0),o.setRenderTarget(i),o.render(r,a),l.uniforms.src.value=i.texture,l.uniforms.delta.value.set(0,1/i.height),o.setRenderTarget(s),o.render(r,a),r.material=h,o.setRenderTarget(null),o.render(r,a)}}}const zh=`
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
`;function Oh(o,t){const e=new Ue;return e.setAttribute("position",new ye(o,3)),e.setIndex(t),e.computeVertexNormals(),e}function Rg(){const o=[],t=[];for(let n=0;n<8;n++){o.length/3;const i=.04*2**n;for(let s=-144/2;s<=144/2;s++)for(let r=-144/2;r<=144/2;r++){let a=r,c=s;Math.abs(r)===144/2&&(c-=s&1),Math.abs(s)===144/2&&(a-=r&1);const l=o.length/3;o.push(a*i,i,c*i),r<144/2&&s<144/2&&(!n||Math.max(Math.abs(r+.5),Math.abs(s+.5))>144/4)&&t.push(l,l+144+1,l+1,l+1,l+144+1,l+144+2)}}return Oh(o,t)}function Cg(o,t,e){const n=(f,_,g)=>{const m=new Kr(f,_,_,nn,g);return m.minFilter=m.magFilter=Xe,m.needsUpdate=!0,m},i=n(e.grid,ie,pn),s=n(e.map,Ur,Sn),r=new Gt,a=new Gt,c=new Pn(640,360,{type:ui}),l=new Oe,h=new Xt;t.set({baseField:i,tracks:s,trackStart:r,centerGrid:a,mirror:c.texture,mirrorVP:h});const u=new Vs;u.onBeforeCompile=f=>{Object.assign(f.uniforms,t.uniforms);const _=Dn+zh+`varying vec3 wp; varying float bowl;
`;f.vertexShader=_+f.vertexShader.replace("#include <beginnormal_vertex>",`
   vec2 p=position.xz+centerGrid;
   float e=min(.35,position.y*.86);
   float h=heightAt(p);
   float a=heightAt(p-vec2(e,0)),b=heightAt(p+vec2(e,0)),c=heightAt(p-vec2(0,e)),d=heightAt(p+vec2(0,e));
   vec3 objectNormal=normalize(vec3(a-b,e*2.,c-d));
   bowl=clamp((a+b+c+d-4.*h)/e,-1.,1.);
  `).replace("#include <begin_vertex>","vec3 transformed=vec3(p.x,h,p.y);wp=transformed;"),f.fragmentShader=_+`uniform sampler2D mirror; uniform mat4 mirrorVP; uniform vec3 contact[4];
`+f.fragmentShader.replace("#include <color_fragment>",`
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
  `).replace("#include <normal_fragment_maps>",`
   vec3 detail=texture2D(grain,p*.23).xyz-.5;
   normal=normalize(normal+detail*(.11+crust*.29)+.06*(splotch-.5));
  `).replace("#include <opaque_fragment>",`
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
  `)};const d=new Le(Rg(),u);return d.frustumCulled=!1,d.receiveShadow=!0,o.add(d),Ig(o,t),{update(f,_){a.set(Math.round(f*5)*.2,Math.round(_*5)*.2),e.updated&&(i.needsUpdate=!0,e.updated=!1),e.pack(f,_)&&(r.set(e.originX,e.originZ),s.needsUpdate=!0)},reflect(f,_){l.copy(_),l.position.y*=-1;const g=_.getWorldDirection(new L);g.y*=-1,l.up.set(0,-1,0),l.lookAt(g.add(l.position)),l.updateMatrixWorld(),h.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse),d.visible=!1,f.shadowMap.autoUpdate=!1,f.setRenderTarget(c),f.render(o,l),f.shadowMap.autoUpdate=!0,d.visible=!0}}}function Ig(o,t){const e=[],n=[];for(let c=0;c<=198;c++)for(let l=0;l<=1152;l++){const h=l/1152*Math.PI*2,u=124+Math.pow(c/198,1.35)*1230,d=u*Math.sin(h),f=-u*Math.cos(h),_=d+53*(Ze(d*.005,f*.005)-.5),g=f+56*(Ze(f*.006,d*.006)-.5);let m=0,p=.004,x=1;for(let R=0;R<7;R++){const S=1-Math.abs(Ze(_*p,g*p)*2-1);m+=x*S*S,x*=.52,p*=2.08}let v=0;for(const[R,S,T,I]of[[57,-441,172,.73],[-67,-490,118,.75],[-321,-422,128,.71],[267,-460,153,.67],[-237,-669,137,.68],[64,-820,190,.68]])v=Math.max(v,T-Math.hypot(_-R,g-S)*I);const y=be(131,325,u),b=(.071*u+v*.53)*(1+.3*(m-.95)),M=y*(b+m*15-17)+7+m*5-45*(1-be(124,159,u)),E=e.length/3;e.push(d,M,f),l<1152&&c<198&&n.push(E,E+1,E+1152+1,E+1,E+1152+2,E+1152+1)}const r=new rn({uniforms:t.uniforms,vertexShader:`varying vec3 wp,nrm;
 void main(){wp=position;nrm=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:Dn+`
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
 }`}),a=new Le(Oh(e,n),r);return o.add(a),a}const As=new L;function ln(o,t,e,n,i,s){const r=2*Math.PI*i/4,a=Math.max(s-2*i,0),c=Math.PI/4;As.copy(t),As[n]=0,As.normalize();const l=.5*r/(r+a),h=1-As.angleTo(o)/c;return Math.sign(As[e])===1?h*l:a/(r+a)+l+l*(1-h)}class fc extends Di{constructor(t=1,e=1,n=1,i=2,s=.1){const r=i*2+1;if(s=Math.min(t/2,e/2,n/2,s),super(1,1,1,r,r,r),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:i,radius:s},r===1)return;const a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;const c=new L,l=new L,h=new L(t,e,n).divideScalar(2).subScalar(s),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,_=u.length/6,g=new L,m=.5/r;for(let p=0,x=0;p<u.length;p+=3,x+=2)switch(c.fromArray(u,p),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),u[p+0]=h.x*Math.sign(c.x)+l.x*s,u[p+1]=h.y*Math.sign(c.y)+l.y*s,u[p+2]=h.z*Math.sign(c.z)+l.z*s,d[p+0]=l.x,d[p+1]=l.y,d[p+2]=l.z,Math.floor(p/_)){case 0:g.set(1,0,0),f[x+0]=ln(g,l,"z","y",s,n),f[x+1]=1-ln(g,l,"y","z",s,e);break;case 1:g.set(-1,0,0),f[x+0]=1-ln(g,l,"z","y",s,n),f[x+1]=1-ln(g,l,"y","z",s,e);break;case 2:g.set(0,1,0),f[x+0]=1-ln(g,l,"x","z",s,t),f[x+1]=ln(g,l,"z","x",s,n);break;case 3:g.set(0,-1,0),f[x+0]=1-ln(g,l,"x","z",s,t),f[x+1]=1-ln(g,l,"z","x",s,n);break;case 4:g.set(0,0,1),f[x+0]=1-ln(g,l,"x","y",s,t),f[x+1]=1-ln(g,l,"y","x",s,e);break;case 5:g.set(0,0,-1),f[x+0]=ln(g,l,"x","y",s,t),f[x+1]=1-ln(g,l,"y","x",s,e);break}}static fromJSON(t){return new fc(t.width,t.height,t.depth,t.segments,t.radius)}}function Pg(o,t=1e-4){t=Math.max(t,Number.EPSILON);const e={},n=o.getIndex(),i=o.getAttribute("position"),s=n?n.count:i.count;let r=0;const a=Object.keys(o.attributes),c={},l={},h=[],u=["getX","getY","getZ","getW"],d=["setX","setY","setZ","setW"];for(let x=0,v=a.length;x<v;x++){const y=a[x],b=o.attributes[y];c[y]=new b.constructor(new b.array.constructor(b.count*b.itemSize),b.itemSize,b.normalized);const M=o.morphAttributes[y];M&&(l[y]||(l[y]=[]),M.forEach((E,R)=>{const S=new E.array.constructor(E.count*E.itemSize);l[y][R]=new E.constructor(S,E.itemSize,E.normalized)}))}const f=t*.5,_=Math.log10(1/t),g=Math.pow(10,_),m=f*g;for(let x=0;x<s;x++){const v=n?n.getX(x):x;let y="";for(let b=0,M=a.length;b<M;b++){const E=a[b],R=o.getAttribute(E),S=R.itemSize;for(let T=0;T<S;T++)y+=`${~~(R[u[T]](v)*g+m)},`}if(y in e)h.push(e[y]);else{for(let b=0,M=a.length;b<M;b++){const E=a[b],R=o.getAttribute(E),S=o.morphAttributes[E],T=R.itemSize,I=c[E],F=l[E];for(let z=0;z<T;z++){const H=u[z],q=d[z];if(I[q](r,R[H](v)),S)for(let G=0,O=S.length;G<O;G++)F[G][q](r,S[G][H](v))}}e[y]=r,h.push(r),r++}}const p=o.clone();for(const x in o.attributes){const v=c[x];if(p.setAttribute(x,new v.constructor(v.array.slice(0,r*v.itemSize),v.itemSize,v.normalized)),x in l)for(let y=0;y<l[x].length;y++){const b=l[x][y];p.morphAttributes[x][y]=new b.constructor(b.array.slice(0,r*b.itemSize),b.itemSize,b.normalized)}}return p.setIndex(h),p}function zl(o,t){if(t===Pu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),o;if(t===Ra||t===oh){let e=o.getIndex();if(e===null){const r=[],a=o.getAttribute("position");if(a!==void 0){for(let c=0;c<a.count;c++)r.push(c);o.setIndex(r),e=o.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),o}const n=e.count-2,i=[];if(t===Ra)for(let r=1;r<=n;r++)i.push(e.getX(0)),i.push(e.getX(r)),i.push(e.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(e.getX(r)),i.push(e.getX(r+1)),i.push(e.getX(r+2))):(i.push(e.getX(r+2)),i.push(e.getX(r+1)),i.push(e.getX(r)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const s=o.clone();return s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),o}class Dg{cells=new Map;add(t,e,n){const i=Math.floor(t/4)+512*Math.floor(e/4);this.cells.has(i)||this.cells.set(i,[]),this.cells.get(i).push({x:t,z:e,r:n})}hit(t,e,n=.27){if(Math.abs(t)>112||Math.abs(e)>112)return!0;for(let i=-1;i<=1;i++)for(let s=-1;s<=1;s++){const r=this.cells.get(Math.floor(t/4)+s+512*(Math.floor(e/4)+i));if(r&&r.some(a=>(a.x-t)**2+(a.z-e)**2<(a.r+n)**2))return!0}return!1}}function Lg(o,t,e,n){const i=Li(713),s=new Di,r=new qs(1,1,1,12),a=new nc(1,1,6),c=new fc(1,1,1,3,.174),l=new sc(1,5);l.deleteAttribute("normal"),l.deleteAttribute("uv");const h=Pg(l),u=h.attributes.position;for(let O=0;O<u.count;O++){const D=u.getX(O),W=u.getY(O),Z=u.getZ(O);u.setXYZ(O,D+.095*Math.sin(5*W+Z*3),W+.056*Math.cos(D*4+Z*5)+.021*Math.sin(D*13+W*8),Z+.067*Math.sin(7*D+W*3))}h.computeVertexNormals();const d=new Vs,f=d.clone(),_=d.clone(),g=d.clone(),m=new Xn({color:new Nt(3.7,1.13,.21)}),p=new Vs({color:2696496});f.onBeforeCompile=O=>{Object.assign(O.uniforms,t.uniforms),O.vertexShader=`varying vec3 board;
`+O.vertexShader.replace("#include <begin_vertex>",`
   #include <begin_vertex>
   board=position;
  `),O.fragmentShader=Dn+`varying vec3 board;
`+O.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   vec2 uv=vec2(board.y,board.x+board.z);
   float knot=n2(uv*vec2(9.,2.));
   float grainy=n2(vec2(uv.x*26.,uv.y*35.+3.*knot));
   diffuseColor.rgb*=.49+.61*grainy+.24*knot+.13*sin(uv.y*265.+knot*16.);
  `)};function x(O,D){O.customProgramCacheKey=()=>D?"rock":"cap",O.onBeforeCompile=W=>{Object.assign(W.uniforms,t.uniforms),W.vertexShader=`varying vec3 topN,place;
`+W.vertexShader.replace("#include <project_vertex>",`
    #include <project_vertex>
    topN=normalize(mat3(instanceMatrix)*normal);
    place=(instanceMatrix*vec4(position,1.)).xyz;
   `),W.fragmentShader=Dn+`varying vec3 topN,place;
`+W.fragmentShader.replace("#include <color_fragment>",`
    #include <color_fragment>
    vec2 terrainUV=place.xz+place.y*vec2(.65,.9);
    float strata=n2(terrainUV*vec2(5.,12.)+n2(terrainUV*2.));
    float v=.75*n2(terrainUV*3.)+.38*strata+.26*n2(terrainUV*29.)+.17*n2(terrainUV*95.);
    float frost=`+(D?"smoothstep(1.17-loadSnow*.91,1.37-loadSnow*.91,topN.y+(v-.7)*.42-dot(topN.xz,breeze)*.009)":"1.")+`;
    diffuseColor.rgb=mix(diffuseColor.rgb*(.23+v*.6),vec3(.78,.87,.99)*(.78+v*.22),frost);
   `)}}x(g,!0),x(_,!1);const v=[],y=new Map,b=new pe,M=new pe,E=[],R=[],S=[];function T(O,D,W,Z,nt,lt,et,rt,ft,X=0,K=0,ht=0){b.position.set(Z,nt,lt),b.scale.set(et,rt,ft),b.rotation.set(X,K,ht),b.updateMatrix();const mt=new Xt().multiplyMatrices(M.matrix,b.matrix);O===s&&D===_&&(O=c);const ct=O.id+"-"+D.id+(O===h?"-"+Math.floor(Z/24)+"-"+Math.floor(lt/24):"");y.has(ct)||y.set(ct,{geo:O,mat:D,parts:[]});const Tt=y.get(ct).parts,re={m:mt,col:new Nt(W).multiplyScalar(D===f?.65+i()*.58:1)};return Tt.push(re),D===_&&et<5&&v.push({el:re,original:mt.clone()}),re}function I(O,D,W,Z){T(r,p,16777215,O,D+.195,W,.15,.06,.15),T(r,p,16777215,O,D-.19,W,.125,.07,.125),T(r,m,16777215,O,D,W,.103,.33,.103),T(a,p,16777215,O,D+.26,W,.186,.146,.186);for(const nt of[-1,1])for(const lt of[-1,1])T(s,p,16777215,O+nt*.085,D,W+lt*.085,.018,.38,.018);if(Z){const nt=new Rh(16751170,Z,6.8,1.7);nt.position.set(O,D,W).applyMatrix4(M.matrix),o.add(nt),S.push([nt,Z])}}const F=9262129,z=4598560,H=12420177;for(const[O,[D,W,Z,nt]]of jn.entries()){let et=function(rt,ft,X,K=!1){function ht(mt,ct,Tt,re,P,ee,zt,Lt=f){K?T(s,Lt,mt,rt+re,ft+Tt,X+ct,zt,ee,P):T(s,Lt,mt,rt+ct,ft+Tt,X+re,P,ee,zt)}ht(z,0,0,0,1.55,1.67,.15);for(let mt=-1;mt<=1;mt++)for(let ct=-1;ct<=1;ct++){const Tt=new Nt(1,.73+.19*(ct+1),.85).multiplyScalar(.54+.21*(ct+1)+.12*Math.cos(mt+ct));ht(Tt,mt*.398,ct*.409,.09,.398,.409,.05,m)}for(const mt of[-1,1]){ht(z,mt*.91,.01,.028,.31,1.37,.09);for(let ct=-4;ct<=4;ct++)ht(F,mt*.91,.139*ct,.081,.28,.11,.059)}for(const mt of[-1,1])ht(H,mt*.665,0,.12,.12,1.54,.14),ht(H,0,mt*.714,.13,1.58,.14,.18),ht(z,mt*.211,0,.14,.052,1.32,.05),ht(z,0,.21*mt,.14,1.27,.052,.05);ht(16777215,0,-.61,.25,1.57,.069,.2,_)};var G=et;M.position.set(D,1.29,W),M.rotation.y=Z,M.scale.setScalar(nt),M.updateMatrix();const lt=(rt,ft,X)=>new L(rt,ft,X).applyMatrix4(M.matrix);for(let rt=-3;rt<=3;rt++)for(let ft=-3;ft<=3;ft++){const X=lt(rt,0,ft);n.add(X.x,X.z,nt*.73)}for(let rt=0;rt<25;rt++){const ft=rt*.263-.44,X=Math.min(7.1,(6.03-ft)*2.65);if(!(X<.05))for(const K of[-1,1])T(r,f,F,0,ft,3.08*K,.144,X,.144,0,0,1.571),ft<3.5&&T(r,f,F,3.17*K,ft,0,.144,6.98,.144,1.571)}for(const rt of[-1,1])et(rt*1.99,1.76,3.25),et(3.35,1.76,rt*1.57,!0);et(0,4.36,3.25),T(s,f,z,0,1.49,3.3,1.65,2.55,.15);for(let rt=-3;rt<=3;rt++)T(s,f,F,rt*.177,1.51,3.406,.17,2.33,.106);T(s,m,16777215,0,2.18,3.49,.69,.53,.03),T(s,f,z,0,2.18,3.52,.052,.55,.04),T(s,f,z,0,2.18,3.52,.68,.048,.04),T(r,p,16777215,.44,1.37,3.51,.064,.19,.064,1.57);for(let rt=0;rt<3;rt++)T(s,f,z,0,.32-rt*.13,3.89+rt*.36,2.41,.22,.58);for(const rt of[-1,1]){const ft=-rt*.637;T(s,f,z,rt*1.99,4.62,0,5.16,.34,8.23,0,0,ft),T(s,f,H,rt*1.98,4.63,4.128,5.19,.27,.128,0,0,ft);const X=T(s,_,16777215,rt*2.03,4.91,0,5.26,.28,8.28,0,0,ft);E.push({cap:X,id:O,side:rt>0?1:0,base:X.m.clone()});for(let K=0;K<31;K++){const ht=i()**3*.55+.092;T(a,d,13098477,rt*4.02,3.06-ht*.5,i()*8-4,.024+i()*.027,ht,.043,Math.PI)}for(let K=0;K<18;K++)T(r,f,z,rt*3.86,3.03,-3.96+.465*K,.1,.67,.1,0,0,ft+1.57)}for(let rt=0;rt<29;rt++){const ft=(rt-14)*.271;T(a,d,11717855,ft,5.94-Math.abs(ft)*.74,4.17,.025,.19+.32*Math.abs(Math.sin(rt*7.71))**7,.038,Math.PI)}T(s,g,7496019,1.81,5.65,-1.28,.87,3.16,.8),T(s,p,16777215,1.81,7.23,-1.28,1.03,.19,.96),R.push(lt(1.81,7.36,-1.28)),I(-.91,2.31,3.72,O===0?13:0);for(let rt=0;rt<5;rt++)for(let ft=0;ft<8-rt;ft++)T(r,f,H,-2.86+ft*.28+rt*.14,.36+rt*.235,3.82,.135,.91,.135,Math.PI/2)}M.position.set(0,0,0),M.rotation.y=0,M.scale.setScalar(1),M.updateMatrix();let q;for(let O=0;O<11;O++){const D=3.3-O*2.05,W=-2.85+Math.sin(O*.56)*.94-O*.07,Z=e.height(W,D);if(T(s,f,z,W,Z+.43,D,.18,1.73,.2),T(s,_,16777215,W,Z+1.34,D,.246,.13,.244),n.add(W,D,.16),q){const nt=W-q.x,lt=D-q.z,et=Math.hypot(nt,lt),rt=Math.atan2(nt,lt);for(const ft of[.38,.96]){const X=[W-nt*.5,(Z+q.y)*.5+ft,D-lt*.5,.092,.137,et+.22],K=T(s,f,F,...X,0,rt),ht=new sn().setFromUnitVectors(new L(0,0,1),new L(nt,Z-q.y,lt).normalize());K.m.compose(new L(...X.slice(0,3)),ht,new L(.105,.145,et+.19));const mt=T(s,_,16777215,...X,0,rt);mt.m.copy(K.m),mt.m.elements[13]+=.093,mt.m.scale(new L(1.32,.47,1))}n.add(W-nt*.5,D-lt*.5,.59)}q={x:W,y:Z,z:D}}for(const[O,D]of[[-2.6,-.76],[3.35,-7.6],[-2.71,-14.9],[.7,-29]]){const W=e.height(O,D);T(s,f,z,O,W+.83,D,.16,2.8,.16),T(s,f,F,O+.16,W+2.07,D,.68,.13,.15),T(s,_,16777215,O+.16,W+2.18,D,.72,.123,.18),I(O+.36,W+1.76,D,14),n.add(O,D,.15)}for(let O=0;O<1050;O++){const D=i()*145-72,W=i()*145-72;if(Math.abs(Xr(W)-D)<2.45||Ws(D,W)<.99||jn.some(([et,rt])=>Math.hypot(D-et,W-rt)<5.65))continue;const Z=.31+i()**3*1.69,nt=e.sample(D,W),lt=Math.hypot(D,W)<7?Z*.62:Z;T(h,g,5394522,D,nt+.08,W,lt*1.16,lt*.68,lt,i()*.32,i()*6,.24),lt>.6&&n.add(D,W,lt*.73),e.shelter(D,W,lt*1.5,.63)}for(let O=0;O<1200;O++){const D=i()*70-35,W=i()*70-35;if(Math.abs(Xr(W)-D)<1.8||Ws(D,W)<1.05)continue;const Z=e.sample(D,W),nt=.25+i()*.56;for(let lt=0;lt<6;lt++)T(a,d,8939323,D+i()*.34,Z+.26,W+i()*.26,.014,nt*i()+.35,.011,i()-.5,0,i()-.5)}for(const O of v)O.original.copy(O.el.m);for(const{geo:O,mat:D,parts:W}of y.values()){const Z=new kr(O,D,W.length);W.forEach((nt,lt)=>{Z.setMatrixAt(lt,nt.m),Z.setColorAt(lt,nt.col),nt.index=lt,nt.batch=Z}),Z.castShadow=D!==m&&O!==a,Z.receiveShadow=!0,o.add(Z)}return{vents:R,update(O){for(const[D,W]of S)D.intensity=W*(.98+.04*Math.sin(O*7)+.02*Math.sin(O*19));for(const{el:D,original:W}of v){const Z=Math.min(2,e.needles*1.22);D.m.copy(W),D.m.elements[13]+=(Z-1)*.054,D.m.scale(new L(1,Math.max(.001,Z),1)),Z||(D.m.elements[13]=-15),D.batch.setMatrixAt(D.index,D.m),D.batch.instanceMatrix.needsUpdate=!0}for(const{cap:D,base:W,id:Z,side:nt}of E){const lt=e.roofs[Z][nt];D.m.copy(W),D.m.scale(new L(1,Math.max(.01,lt/.28),1)),D.m.elements[13]+=(lt-.28)*.5,lt===0&&(D.m.elements[13]=-15),D.batch.setMatrixAt(D.index,D.m),D.batch.instanceMatrix.needsUpdate=!0}}}}const qr=Math.PI*2;function Ol(o,t){const e=document.createElement("canvas");return e.width=o,e.height=t,e.getContext("2d")}function Bl(o){const t=new Gd(o.canvas);return t.anisotropy=4,t}function Fg(){const o=Li(177),t=Ol(768,384);function e(r,a,c,l,h,u){t.beginPath(),t.moveTo(r,a),t.lineTo(c,l),t.strokeStyle=u,t.lineWidth=h,t.stroke()}function n(r,a,c){return"rgb("+Math.floor(r)+","+Math.floor(a)+","+Math.floor(c)+")"}t.lineCap="round";const i=[];for(let r=0;r<154;r++){const a=o(),c=14+655*a,l=80+133*Math.sin(a*1.93)+o()*26,h=(.46+.54*o())*(1-.59*a),u=c+(60+100*o())*h,d=l+(-85+263*o())*h;i.push([c,l,u,d,h]),e(c,l,u,d,9*h,n(0,48,44))}for(const[r,a,c,l,h]of i.sort((u,d)=>d[3]-u[3])){const u=48+o()*94;for(let f=0;f<33;f++){const _=f/32,g=r+(c-r)*_,m=a+(l-a)*_,p=(34+o()*43)*h*(1-_*.5),x=g+p*(.28+o()),v=m+p*(o()-.23),y=n(0,u,40+94*o());e(g,m,x,v,4*h,y);for(let b=0;b<6;b++){const M=o(),E=g+(x-g)*M,R=m+(v-m)*M;e(E,R,E+h*(o()*37-11),R+h*(o()*47-6),1.7,n(0,u+o()*70,o()*162))}}if(l>a+70&&o()<.8)continue;const d=.6+.4*o();for(let f=0;f<22;f++){const _=f/22,g=r+(c-r)*_,m=a+(l-a)*_-4,p=(18+24*o())*h*(1-.56*_),x=t.createLinearGradient(g,m-p,g,m+p);x.addColorStop(0,n(255*d,245,95)),x.addColorStop(.52,n(235*d,196,88)),x.addColorStop(1,n(158*d,96,77)),t.fillStyle=x,t.beginPath(),t.ellipse(g,m,p*1.21,p,-.25,0,qr),t.fill()}}const s=Ol(384,896);s.fillStyle="rgb(2,65,49)",s.fillRect(186,30,12,866);for(let r=0;r<52;r++){const a=r/52,c=(.91-a*.79)*183;for(const l of[-1,1])s.save(),s.translate(192,761-750*a),s.scale(l,1),s.rotate((o()-.45)*.43-a*.48),s.drawImage(t.canvas,0,-.16*c,c*(.47+o()*.67),c*.65),s.restore()}return[Bl(t),Bl(s)]}function kl(o){const t=[],e=[],n=[],i=[],s=Li(256);function r(c,l){const h=t.length/3;t.push(...c.flat()),e.push(0,1,1,1,1,0,0,0);for(let u=0;u<4;u++)i.push(l,l,l);n.push(h,h+1,h+2,h,h+2,h+3)}if(o)for(let c=0;c<19;c++){const l=c/19,h=.135+l*.85,u=7-Math.floor(l*3),d=s()*qr;for(let f=0;f<u;f++){const _=d+f/u*qr+s()*.46,g=(.218-.16*l)*(.72+.48*s()),m=h+s()*.039,p=.59+.27*s()+.17*l,x=(y,b,M)=>[g*(Math.sin(_)*y+Math.cos(_)*M),m+b*g,g*(Math.cos(_)*y-Math.sin(_)*M)],v=-.05+.42*l+(s()-.38)*.48;r([x(-.05,.17,0),x(1,v,0),x(1,v-.63,0),x(-.05,-.49,0)],p),r([x(0,.032,-.23),x(1,v-.08,-.28),x(1,v-.44,.29),x(0,-.04,.27)],p)}}else for(let c=0;c<3;c++){const l=Math.sin(c*Math.PI/3)*.233,h=Math.cos(c*Math.PI/3)*.233;r([[-l,1,-h],[l,1,h],[l,0,h],[-l,0,-h]],.82)}const a=new Ue;for(const[c,l,h]of[["position",t,3],["uv",e,2],["color",i,3]])a.setAttribute(c,new ye(l,h));return a.setIndex(n),a.computeVertexNormals(),a}function Ug(o,t,e,n){const i=Li(546),s=Fg(),r=kl(!0),a=kl(!1),c=s.map((g,m)=>{const p=new Vs({map:g,side:fn,alphaTest:.36,vertexColors:!0});return p.onBeforeCompile=x=>{Object.assign(x.uniforms,t.uniforms),x.vertexShader=Dn+`uniform vec4 canopy; varying float capLoad;
`+x.vertexShader.replace("#include <beginnormal_vertex>",`
    vec3 objectNormal=normalize(vec3(position.x,.126,position.z));
   `).replace("#include <begin_vertex>",`
    vec3 transformed=position;
    vec2 w=instanceMatrix[3].xz;
    vec2 branch=normalize((mat3(instanceMatrix)*position).xz+vec2(.0001));
    capLoad=mix(branch.x>0.?canopy.y:canopy.w,branch.y<0.?canopy.x:canopy.z,abs(branch.y));
    float gust=gustAt.z*max(0.,1.-distance(w,gustAt.xy)*.097);
    float sway=sin(clockT*1.7+dot(w,vec2(.39,.23)))+.31*sin(clockT*4.+position.y*9.);
    transformed.xz+=position.y*position.y*(breeze*.0018*(.6+.4*sway)+vec2(.12,.07)*gust*sway);
   `),x.fragmentShader=Dn+`varying float capLoad;
`+x.fragmentShader.replace("#include <map_fragment>",`
    vec4 t=texture2D(map,vMapUv);
    float coat=smoothstep(max(.035,1.-capLoad),1.27-capLoad,t.r);
    vec3 green=vec3(.013,.052,.048)*(.47+t.b*2.3);
    diffuseColor.rgb=mix(green,vec3(.94,.97,1.)*t.g*(.42+t.g*.64),coat);
    diffuseColor.a=t.a;
   `).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
 if(!gl_FrontFacing)normal=-normal;`)},p}),l=new Map;function h(g,m,p){const x=e.sample(g,m),v=Math.floor(g/16)+256*Math.floor(m/16);l.has(v)||l.set(v,[]),l.get(v).push({x:g,z:m,y:x,h:p,a:i()*qr,w:(1.02+.33*i())*p}),Math.abs(g)<120&&Math.abs(m)<120&&(n.add(g,m,.015*p+.12),e.shelter(g,m,p*.21,.71))}for(let g=0;g<6300;g++){const m=(i()-.5)*346,p=(i()-.5)*346;Math.abs(Xr(p)-m)<3.3||Ws(m,p)<1.075||jn.some(([x,v])=>Math.hypot(x-m,v-p)<8.1)||p>-30&&p<10&&m>-16&&m<17||p<0&&p>-47&&m>-17&&m<13||Math.hypot(m,p)<93&&i()<.42||h(m,p,3.4+i()**.8*11)}for(const g of[[-5.4,-2,9.1],[-7.9,-5,12],[-6.5,-8,5],[-12,-8.1,8],[-4.4,-6.7,4],[-4.6,-1,2.5],[-4.2,4.9,12],[5.7,1,10],[6.6,-2,7],[14,-5,11],[17,-8.3,9],[4.5,-22,11],[3,-24,6],[12,-21,16],[16,-19,12],[.8,-33,8],[.3,-28,4],[-2,-38,12],[-14,-47,14],[8,8,11]])h(...g);const u=new qs(.002,.014,1,7).translate(0,.5,0),d=new Vs({color:3811617}),f=new pe,_=[];for(const g of l.values()){const m=new kr(a,c[1],g.length),p=new kr(u,d,g.length);m.receiveShadow=!0,g.forEach(({x,y:v,z:y,h:b,w:M,a:E},R)=>{f.position.set(x,v-.24,y),f.scale.set(M,b,M),f.rotation.y=E,f.updateMatrix(),m.setMatrixAt(R,f.matrix),p.setMatrixAt(R,f.matrix)}),m.computeBoundingSphere(),m.boundingSphere.radius+=1,_.push({leaves:m,trunks:p,center:m.boundingSphere.center}),o.add(m,p)}return(g,m,p)=>{for(const{leaves:x,trunks:v,center:y}of _){const b=Math.hypot(g-y.x,m-y.z),M=b<(p===0?24:p===1?39:55);x.geometry=M?r:a,x.material=c[M?0:1],v.visible=M,v.castShadow=x.castShadow=b<46}}}class Ng extends _s{constructor(t){super(t),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new Hg(e)}),this.register(function(e){return new Gg(e)}),this.register(function(e){return new Zg(e)}),this.register(function(e){return new Jg(e)}),this.register(function(e){return new Qg(e)}),this.register(function(e){return new Wg(e)}),this.register(function(e){return new Xg(e)}),this.register(function(e){return new qg(e)}),this.register(function(e){return new jg(e)}),this.register(function(e){return new kg(e)}),this.register(function(e){return new Yg(e)}),this.register(function(e){return new Vg(e)}),this.register(function(e){return new $g(e)}),this.register(function(e){return new Kg(e)}),this.register(function(e){return new Og(e)}),this.register(function(e){return new tx(e)}),this.register(function(e){return new ex(e)})}load(t,e,n,i){const s=this;let r;if(this.resourcePath!=="")r=this.resourcePath;else if(this.path!==""){const l=Fs.extractUrlBase(t);r=Fs.resolveURL(l,this.path)}else r=Fs.extractUrlBase(t);this.manager.itemStart(t);const a=function(l){i?i(l):console.error(l),s.manager.itemError(t),s.manager.itemEnd(t)},c=new Ah(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(t,function(l){try{s.parse(l,r,function(h){e(h),s.manager.itemEnd(t)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(t){return this.dracoLoader=t,this}setKTX2Loader(t){return this.ktx2Loader=t,this}setMeshoptDecoder(t){return this.meshoptDecoder=t,this}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}parse(t,e,n,i){let s;const r={},a={},c=new TextDecoder;if(typeof t=="string")s=JSON.parse(t);else if(t instanceof ArrayBuffer)if(c.decode(new Uint8Array(t,0,4))===Bh){try{r[Jt.KHR_BINARY_GLTF]=new nx(t)}catch(u){i&&i(u);return}s=JSON.parse(r[Jt.KHR_BINARY_GLTF].content)}else s=JSON.parse(c.decode(t));else s=t;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const l=new mx(s,{path:e||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){const u=this.pluginCallbacks[h](l);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,r[u.name]=!0}if(s.extensionsUsed)for(let h=0;h<s.extensionsUsed.length;++h){const u=s.extensionsUsed[h],d=s.extensionsRequired||[];switch(u){case Jt.KHR_MATERIALS_UNLIT:r[u]=new Bg;break;case Jt.KHR_DRACO_MESH_COMPRESSION:r[u]=new ix(s,this.dracoLoader);break;case Jt.KHR_TEXTURE_TRANSFORM:r[u]=new sx;break;case Jt.KHR_MESH_QUANTIZATION:r[u]=new rx;break;default:d.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}l.setExtensions(r),l.setPlugins(a),l.parse(n,i)}parseAsync(t,e){const n=this;return new Promise(function(i,s){n.parse(t,e,i,s)})}}function zg(){let o={};return{get:function(t){return o[t]},add:function(t,e){o[t]=e},remove:function(t){delete o[t]},removeAll:function(){o={}}}}const Jt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class Og{constructor(t){this.parser=t,this.name=Jt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const t=this.parser,e=this.parser.json.nodes||[];for(let n=0,i=e.length;n<i;n++){const s=e[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&t._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(t){const e=this.parser,n="light:"+t;let i=e.cache.get(n);if(i)return i;const s=e.json,c=((s.extensions&&s.extensions[this.name]||{}).lights||[])[t];let l;const h=new Nt(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],Ke);const u=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new Ch(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Rh(h),l.distance=u;break;case"spot":l=new of(h),l.distance=u,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),An(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=e.createUniqueName(c.name||"light_"+t),i=Promise.resolve(l),e.cache.add(n,i),i}getDependency(t,e){if(t==="light")return this._loadLight(e)}createNodeAttachment(t){const e=this,n=this.parser,s=n.json.nodes[t],a=(s.extensions&&s.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(e.cache,a,c)})}}class Bg{constructor(){this.name=Jt.KHR_MATERIALS_UNLIT}getMaterialType(){return Xn}extendParams(t,e,n){const i=[];t.color=new Nt(1,1,1),t.opacity=1;const s=e.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){const r=s.baseColorFactor;t.color.setRGB(r[0],r[1],r[2],Ke),t.opacity=r[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(t,"map",s.baseColorTexture,Fe))}return Promise.all(i)}}class kg{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(t,e){const i=this.parser.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=i.extensions[this.name].emissiveStrength;return s!==void 0&&(e.emissiveIntensity=s),Promise.resolve()}}class Hg{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_CLEARCOAT}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],r=i.extensions[this.name];if(r.clearcoatFactor!==void 0&&(e.clearcoat=r.clearcoatFactor),r.clearcoatTexture!==void 0&&s.push(n.assignTexture(e,"clearcoatMap",r.clearcoatTexture)),r.clearcoatRoughnessFactor!==void 0&&(e.clearcoatRoughness=r.clearcoatRoughnessFactor),r.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(e,"clearcoatRoughnessMap",r.clearcoatRoughnessTexture)),r.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(e,"clearcoatNormalMap",r.clearcoatNormalTexture)),r.clearcoatNormalTexture.scale!==void 0)){const a=r.clearcoatNormalTexture.scale;e.clearcoatNormalScale=new Gt(a,a)}return Promise.all(s)}}class Gg{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_DISPERSION}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const i=this.parser.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=i.extensions[this.name];return e.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}}class Vg{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],r=i.extensions[this.name];return r.iridescenceFactor!==void 0&&(e.iridescence=r.iridescenceFactor),r.iridescenceTexture!==void 0&&s.push(n.assignTexture(e,"iridescenceMap",r.iridescenceTexture)),r.iridescenceIor!==void 0&&(e.iridescenceIOR=r.iridescenceIor),e.iridescenceThicknessRange===void 0&&(e.iridescenceThicknessRange=[100,400]),r.iridescenceThicknessMinimum!==void 0&&(e.iridescenceThicknessRange[0]=r.iridescenceThicknessMinimum),r.iridescenceThicknessMaximum!==void 0&&(e.iridescenceThicknessRange[1]=r.iridescenceThicknessMaximum),r.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(e,"iridescenceThicknessMap",r.iridescenceThicknessTexture)),Promise.all(s)}}class Wg{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_SHEEN}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[];e.sheenColor=new Nt(0,0,0),e.sheenRoughness=0,e.sheen=1;const r=i.extensions[this.name];if(r.sheenColorFactor!==void 0){const a=r.sheenColorFactor;e.sheenColor.setRGB(a[0],a[1],a[2],Ke)}return r.sheenRoughnessFactor!==void 0&&(e.sheenRoughness=r.sheenRoughnessFactor),r.sheenColorTexture!==void 0&&s.push(n.assignTexture(e,"sheenColorMap",r.sheenColorTexture,Fe)),r.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(e,"sheenRoughnessMap",r.sheenRoughnessTexture)),Promise.all(s)}}class Xg{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_TRANSMISSION}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],r=i.extensions[this.name];return r.transmissionFactor!==void 0&&(e.transmission=r.transmissionFactor),r.transmissionTexture!==void 0&&s.push(n.assignTexture(e,"transmissionMap",r.transmissionTexture)),Promise.all(s)}}class qg{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_VOLUME}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],r=i.extensions[this.name];e.thickness=r.thicknessFactor!==void 0?r.thicknessFactor:0,r.thicknessTexture!==void 0&&s.push(n.assignTexture(e,"thicknessMap",r.thicknessTexture)),e.attenuationDistance=r.attenuationDistance||1/0;const a=r.attenuationColor||[1,1,1];return e.attenuationColor=new Nt().setRGB(a[0],a[1],a[2],Ke),Promise.all(s)}}class jg{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_IOR}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const i=this.parser.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=i.extensions[this.name];return e.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}}class Yg{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_SPECULAR}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],r=i.extensions[this.name];e.specularIntensity=r.specularFactor!==void 0?r.specularFactor:1,r.specularTexture!==void 0&&s.push(n.assignTexture(e,"specularIntensityMap",r.specularTexture));const a=r.specularColorFactor||[1,1,1];return e.specularColor=new Nt().setRGB(a[0],a[1],a[2],Ke),r.specularColorTexture!==void 0&&s.push(n.assignTexture(e,"specularColorMap",r.specularColorTexture,Fe)),Promise.all(s)}}class Kg{constructor(t){this.parser=t,this.name=Jt.EXT_MATERIALS_BUMP}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],r=i.extensions[this.name];return e.bumpScale=r.bumpFactor!==void 0?r.bumpFactor:1,r.bumpTexture!==void 0&&s.push(n.assignTexture(e,"bumpMap",r.bumpTexture)),Promise.all(s)}}class $g{constructor(t){this.parser=t,this.name=Jt.KHR_MATERIALS_ANISOTROPY}getMaterialType(t){const n=this.parser.json.materials[t];return!n.extensions||!n.extensions[this.name]?null:Fn}extendMaterialParams(t,e){const n=this.parser,i=n.json.materials[t];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],r=i.extensions[this.name];return r.anisotropyStrength!==void 0&&(e.anisotropy=r.anisotropyStrength),r.anisotropyRotation!==void 0&&(e.anisotropyRotation=r.anisotropyRotation),r.anisotropyTexture!==void 0&&s.push(n.assignTexture(e,"anisotropyMap",r.anisotropyTexture)),Promise.all(s)}}class Zg{constructor(t){this.parser=t,this.name=Jt.KHR_TEXTURE_BASISU}loadTexture(t){const e=this.parser,n=e.json,i=n.textures[t];if(!i.extensions||!i.extensions[this.name])return null;const s=i.extensions[this.name],r=e.options.ktx2Loader;if(!r){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return e.loadTextureImage(t,s.source,r)}}class Jg{constructor(t){this.parser=t,this.name=Jt.EXT_TEXTURE_WEBP}loadTexture(t){const e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;const r=s.extensions[e],a=i.images[r.source];let c=n.textureLoader;if(a.uri){const l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(t,r.source,c)}}class Qg{constructor(t){this.parser=t,this.name=Jt.EXT_TEXTURE_AVIF}loadTexture(t){const e=this.name,n=this.parser,i=n.json,s=i.textures[t];if(!s.extensions||!s.extensions[e])return null;const r=s.extensions[e],a=i.images[r.source];let c=n.textureLoader;if(a.uri){const l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(t,r.source,c)}}class tx{constructor(t){this.name=Jt.EXT_MESHOPT_COMPRESSION,this.parser=t}loadBufferView(t){const e=this.parser.json,n=e.bufferViews[t];if(n.extensions&&n.extensions[this.name]){const i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),r=this.parser.options.meshoptDecoder;if(!r||!r.supported){if(e.extensionsRequired&&e.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(a){const c=i.byteOffset||0,l=i.byteLength||0,h=i.count,u=i.byteStride,d=new Uint8Array(a,c,l);return r.decodeGltfBufferAsync?r.decodeGltfBufferAsync(h,u,d,i.mode,i.filter).then(function(f){return f.buffer}):r.ready.then(function(){const f=new ArrayBuffer(h*u);return r.decodeGltfBuffer(new Uint8Array(f),h,u,d,i.mode,i.filter),f})})}else return null}}class ex{constructor(t){this.name=Jt.EXT_MESH_GPU_INSTANCING,this.parser=t}createNodeMesh(t){const e=this.parser.json,n=e.nodes[t];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const i=e.meshes[n.mesh];for(const l of i.primitives)if(l.mode!==dn.TRIANGLES&&l.mode!==dn.TRIANGLE_STRIP&&l.mode!==dn.TRIANGLE_FAN&&l.mode!==void 0)return null;const r=n.extensions[this.name].attributes,a=[],c={};for(const l in r)a.push(this.parser.getDependency("accessor",r[l]).then(h=>(c[l]=h,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(t)),Promise.all(a).then(l=>{const h=l.pop(),u=h.isGroup?h.children:[h],d=l[0].count,f=[];for(const _ of u){const g=new Xt,m=new L,p=new sn,x=new L(1,1,1),v=new kr(_.geometry,_.material,d);for(let y=0;y<d;y++)c.TRANSLATION&&m.fromBufferAttribute(c.TRANSLATION,y),c.ROTATION&&p.fromBufferAttribute(c.ROTATION,y),c.SCALE&&x.fromBufferAttribute(c.SCALE,y),v.setMatrixAt(y,g.compose(m,p,x));for(const y in c)if(y==="_COLOR_0"){const b=c[y];v.instanceColor=new Ia(b.array,b.itemSize,b.normalized)}else y!=="TRANSLATION"&&y!=="ROTATION"&&y!=="SCALE"&&_.geometry.setAttribute(y,c[y]);pe.prototype.copy.call(v,_),this.parser.assignFinalMaterial(v),f.push(v)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}}const Bh="glTF",Rs=12,Hl={JSON:1313821514,BIN:5130562};class nx{constructor(t){this.name=Jt.KHR_BINARY_GLTF,this.content=null,this.body=null;const e=new DataView(t,0,Rs),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(t.slice(0,4))),version:e.getUint32(4,!0),length:e.getUint32(8,!0)},this.header.magic!==Bh)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const i=this.header.length-Rs,s=new DataView(t,Rs);let r=0;for(;r<i;){const a=s.getUint32(r,!0);r+=4;const c=s.getUint32(r,!0);if(r+=4,c===Hl.JSON){const l=new Uint8Array(t,Rs+r,a);this.content=n.decode(l)}else if(c===Hl.BIN){const l=Rs+r;this.body=t.slice(l,l+a)}r+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class ix{constructor(t,e){if(!e)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Jt.KHR_DRACO_MESH_COMPRESSION,this.json=t,this.dracoLoader=e,this.dracoLoader.preload()}decodePrimitive(t,e){const n=this.json,i=this.dracoLoader,s=t.extensions[this.name].bufferView,r=t.extensions[this.name].attributes,a={},c={},l={};for(const h in r){const u=Fa[h]||h.toLowerCase();a[u]=r[h]}for(const h in t.attributes){const u=Fa[h]||h.toLowerCase();if(r[h]!==void 0){const d=n.accessors[t.attributes[h]],f=ss[d.componentType];l[u]=f.name,c[u]=d.normalized===!0}}return e.getDependency("bufferView",s).then(function(h){return new Promise(function(u,d){i.decodeDracoFile(h,function(f){for(const _ in f.attributes){const g=f.attributes[_],m=c[_];m!==void 0&&(g.normalized=m)}u(f)},a,l,Ke,d)})})}}class sx{constructor(){this.name=Jt.KHR_TEXTURE_TRANSFORM}extendTexture(t,e){return(e.texCoord===void 0||e.texCoord===t.channel)&&e.offset===void 0&&e.rotation===void 0&&e.scale===void 0||(t=t.clone(),e.texCoord!==void 0&&(t.channel=e.texCoord),e.offset!==void 0&&t.offset.fromArray(e.offset),e.rotation!==void 0&&(t.rotation=e.rotation),e.scale!==void 0&&t.repeat.fromArray(e.scale),t.needsUpdate=!0),t}}class rx{constructor(){this.name=Jt.KHR_MESH_QUANTIZATION}}class kh extends Ys{constructor(t,e,n,i){super(t,e,n,i)}copySampleValue_(t){const e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i*3+i;for(let r=0;r!==i;r++)e[r]=n[s+r];return e}interpolate_(t,e,n,i){const s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,h=i-e,u=(n-e)/h,d=u*u,f=d*u,_=t*l,g=_-l,m=-2*f+3*d,p=f-d,x=1-m,v=p-d+u;for(let y=0;y!==a;y++){const b=r[g+y+a],M=r[g+y+c]*h,E=r[_+y+a],R=r[_+y]*h;s[y]=x*b+v*M+m*E+p*R}return s}}const ox=new sn;class ax extends kh{interpolate_(t,e,n,i){const s=super.interpolate_(t,e,n,i);return ox.fromArray(s).normalize().toArray(s),s}}const dn={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},ss={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Gl={9728:Ye,9729:Xe,9984:Jl,9985:Cr,9986:Is,9987:Cn},Vl={33071:ai,33648:Nr,10497:Ri},Bo={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Fa={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ri={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},cx={CUBICSPLINE:void 0,LINEAR:ks,STEP:Bs},ko={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function lx(o){return o.DefaultMaterial===void 0&&(o.DefaultMaterial=new ac({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Kn})),o.DefaultMaterial}function Ti(o,t,e){for(const n in e.extensions)o[n]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[n]=e.extensions[n])}function An(o,t){t.extras!==void 0&&(typeof t.extras=="object"?Object.assign(o.userData,t.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras))}function hx(o,t,e){let n=!1,i=!1,s=!1;for(let l=0,h=t.length;l<h;l++){const u=t[l];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(o);const r=[],a=[],c=[];for(let l=0,h=t.length;l<h;l++){const u=t[l];if(n){const d=u.POSITION!==void 0?e.getDependency("accessor",u.POSITION):o.attributes.position;r.push(d)}if(i){const d=u.NORMAL!==void 0?e.getDependency("accessor",u.NORMAL):o.attributes.normal;a.push(d)}if(s){const d=u.COLOR_0!==void 0?e.getDependency("accessor",u.COLOR_0):o.attributes.color;c.push(d)}}return Promise.all([Promise.all(r),Promise.all(a),Promise.all(c)]).then(function(l){const h=l[0],u=l[1],d=l[2];return n&&(o.morphAttributes.position=h),i&&(o.morphAttributes.normal=u),s&&(o.morphAttributes.color=d),o.morphTargetsRelative=!0,o})}function ux(o,t){if(o.updateMorphTargets(),t.weights!==void 0)for(let e=0,n=t.weights.length;e<n;e++)o.morphTargetInfluences[e]=t.weights[e];if(t.extras&&Array.isArray(t.extras.targetNames)){const e=t.extras.targetNames;if(o.morphTargetInfluences.length===e.length){o.morphTargetDictionary={};for(let n=0,i=e.length;n<i;n++)o.morphTargetDictionary[e[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function dx(o){let t;const e=o.extensions&&o.extensions[Jt.KHR_DRACO_MESH_COMPRESSION];if(e?t="draco:"+e.bufferView+":"+e.indices+":"+Ho(e.attributes):t=o.indices+":"+Ho(o.attributes)+":"+o.mode,o.targets!==void 0)for(let n=0,i=o.targets.length;n<i;n++)t+=":"+Ho(o.targets[n]);return t}function Ho(o){let t="";const e=Object.keys(o).sort();for(let n=0,i=e.length;n<i;n++)t+=e[n]+":"+o[e[n]]+";";return t}function Ua(o){switch(o){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function fx(o){return o.search(/\.jpe?g($|\?)/i)>0||o.search(/^data\:image\/jpeg/)===0?"image/jpeg":o.search(/\.webp($|\?)/i)>0||o.search(/^data\:image\/webp/)===0?"image/webp":o.search(/\.ktx2($|\?)/i)>0||o.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const px=new Xt;class mx{constructor(t={},e={}){this.json=t,this.extensions={},this.plugins={},this.options=e,this.cache=new zg,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,s=!1,r=-1;if(typeof navigator<"u"){const a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;const c=a.match(/Version\/(\d+)/);i=n&&c?parseInt(c[1],10):-1,s=a.indexOf("Firefox")>-1,r=s?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||s&&r<98?this.textureLoader=new nf(this.options.manager):this.textureLoader=new lf(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ah(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(t){this.extensions=t}setPlugins(t){this.plugins=t}parse(t,e){const n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(r){return r._markDefs&&r._markDefs()}),Promise.all(this._invokeAll(function(r){return r.beforeRoot&&r.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(r){const a={scene:r[0][i.scene||0],scenes:r[0],animations:r[1],cameras:r[2],asset:i.asset,parser:n,userData:{}};return Ti(s,a,i),An(a,i),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(const c of a.scenes)c.updateMatrixWorld();t(a)})}).catch(e)}_markDefs(){const t=this.json.nodes||[],e=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=e.length;i<s;i++){const r=e[i].joints;for(let a=0,c=r.length;a<c;a++)t[r[a]].isBone=!0}for(let i=0,s=t.length;i<s;i++){const r=t[i];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(t,e){e!==void 0&&(t.refs[e]===void 0&&(t.refs[e]=t.uses[e]=0),t.refs[e]++)}_getNodeRef(t,e,n){if(t.refs[e]<=1)return n;const i=n.clone(),s=(r,a)=>{const c=this.associations.get(r);c!=null&&this.associations.set(a,c);for(const[l,h]of r.children.entries())s(h,a.children[l])};return s(n,i),i.name+="_instance_"+t.uses[e]++,i}_invokeOne(t){const e=Object.values(this.plugins);e.push(this);for(let n=0;n<e.length;n++){const i=t(e[n]);if(i)return i}return null}_invokeAll(t){const e=Object.values(this.plugins);e.unshift(this);const n=[];for(let i=0;i<e.length;i++){const s=t(e[i]);s&&n.push(s)}return n}getDependency(t,e){const n=t+":"+e;let i=this.cache.get(n);if(!i){switch(t){case"scene":i=this.loadScene(e);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(e)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(e)});break;case"accessor":i=this.loadAccessor(e);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(e)});break;case"buffer":i=this.loadBuffer(e);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(e)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(e)});break;case"skin":i=this.loadSkin(e);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(e)});break;case"camera":i=this.loadCamera(e);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(t,e)}),!i)throw new Error("Unknown type: "+t);break}this.cache.add(n,i)}return i}getDependencies(t){let e=this.cache.get(t);if(!e){const n=this,i=this.json[t+(t==="mesh"?"es":"s")]||[];e=Promise.all(i.map(function(s,r){return n.getDependency(t,r)})),this.cache.add(t,e)}return e}loadBuffer(t){const e=this.json.buffers[t],n=this.fileLoader;if(e.type&&e.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+e.type+" buffer type is not supported.");if(e.uri===void 0&&t===0)return Promise.resolve(this.extensions[Jt.KHR_BINARY_GLTF].body);const i=this.options;return new Promise(function(s,r){n.load(Fs.resolveURL(e.uri,i.path),s,void 0,function(){r(new Error('THREE.GLTFLoader: Failed to load buffer "'+e.uri+'".'))})})}loadBufferView(t){const e=this.json.bufferViews[t];return this.getDependency("buffer",e.buffer).then(function(n){const i=e.byteLength||0,s=e.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(t){const e=this,n=this.json,i=this.json.accessors[t];if(i.bufferView===void 0&&i.sparse===void 0){const r=Bo[i.type],a=ss[i.componentType],c=i.normalized===!0,l=new a(i.count*r);return Promise.resolve(new ke(l,r,c))}const s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(r){const a=r[0],c=Bo[i.type],l=ss[i.componentType],h=l.BYTES_PER_ELEMENT,u=h*c,d=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,_=i.normalized===!0;let g,m;if(f&&f!==u){const p=Math.floor(d/f),x="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count;let v=e.cache.get(x);v||(g=new l(a,p*f,i.count*f/h),v=new Dd(g,f/h),e.cache.add(x,v)),m=new Za(v,c,d%f/h,_)}else a===null?g=new l(i.count*c):g=new l(a,d,i.count*c),m=new ke(g,c,_);if(i.sparse!==void 0){const p=Bo.SCALAR,x=ss[i.sparse.indices.componentType],v=i.sparse.indices.byteOffset||0,y=i.sparse.values.byteOffset||0,b=new x(r[1],v,i.sparse.count*p),M=new l(r[2],y,i.sparse.count*c);a!==null&&(m=new ke(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let E=0,R=b.length;E<R;E++){const S=b[E];if(m.setX(S,M[E*c]),c>=2&&m.setY(S,M[E*c+1]),c>=3&&m.setZ(S,M[E*c+2]),c>=4&&m.setW(S,M[E*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=_}return m})}loadTexture(t){const e=this.json,n=this.options,s=e.textures[t].source,r=e.images[s];let a=this.textureLoader;if(r.uri){const c=n.manager.getHandler(r.uri);c!==null&&(a=c)}return this.loadTextureImage(t,s,a)}loadTextureImage(t,e,n){const i=this,s=this.json,r=s.textures[t],a=s.images[e],c=(a.uri||a.bufferView)+":"+r.sampler;if(this.textureCache[c])return this.textureCache[c];const l=this.loadImageSource(e,n).then(function(h){h.flipY=!1,h.name=r.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);const d=(s.samplers||{})[r.sampler]||{};return h.magFilter=Gl[d.magFilter]||Xe,h.minFilter=Gl[d.minFilter]||Cn,h.wrapS=Vl[d.wrapS]||Ri,h.wrapT=Vl[d.wrapT]||Ri,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Ye&&h.minFilter!==Xe,i.associations.set(h,{textures:t}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(t,e){const n=this,i=this.json,s=this.options;if(this.sourceCache[t]!==void 0)return this.sourceCache[t].then(u=>u.clone());const r=i.images[t],a=self.URL||self.webkitURL;let c=r.uri||"",l=!1;if(r.bufferView!==void 0)c=n.getDependency("bufferView",r.bufferView).then(function(u){l=!0;const d=new Blob([u],{type:r.mimeType});return c=a.createObjectURL(d),c});else if(r.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+t+" is missing URI and bufferView");const h=Promise.resolve(c).then(function(u){return new Promise(function(d,f){let _=d;e.isImageBitmapLoader===!0&&(_=function(g){const m=new Ae(g);m.needsUpdate=!0,d(m)}),e.load(Fs.resolveURL(u,s.path),_,void 0,f)})}).then(function(u){return l===!0&&a.revokeObjectURL(c),An(u,r),u.userData.mimeType=r.mimeType||fx(r.uri),u}).catch(function(u){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),u});return this.sourceCache[t]=h,h}assignTexture(t,e,n,i){const s=this;return this.getDependency("texture",n.index).then(function(r){if(!r)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(r=r.clone(),r.channel=n.texCoord),s.extensions[Jt.KHR_TEXTURE_TRANSFORM]){const a=n.extensions!==void 0?n.extensions[Jt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){const c=s.associations.get(r);r=s.extensions[Jt.KHR_TEXTURE_TRANSFORM].extendTexture(r,a),s.associations.set(r,c)}}return i!==void 0&&(r.colorSpace=i),t[e]=r,r})}assignFinalMaterial(t){const e=t.geometry;let n=t.material;const i=e.attributes.tangent===void 0,s=e.attributes.color!==void 0,r=e.attributes.normal===void 0;if(t.isPoints){const a="PointsMaterial:"+n.uuid;let c=this.cache.get(a);c||(c=new Mh,Tn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(t.isLine){const a="LineBasicMaterial:"+n.uuid;let c=this.cache.get(a);c||(c=new vh,Tn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(i||s||r){let a="ClonedMaterial:"+n.uuid+":";i&&(a+="derivative-tangents:"),s&&(a+="vertex-colors:"),r&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),s&&(c.vertexColors=!0),r&&(c.flatShading=!0),i&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}t.material=n}getMaterialType(){return ac}loadMaterial(t){const e=this,n=this.json,i=this.extensions,s=n.materials[t];let r;const a={},c=s.extensions||{},l=[];if(c[Jt.KHR_MATERIALS_UNLIT]){const u=i[Jt.KHR_MATERIALS_UNLIT];r=u.getMaterialType(),l.push(u.extendParams(a,s,e))}else{const u=s.pbrMetallicRoughness||{};if(a.color=new Nt(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){const d=u.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],Ke),a.opacity=d[3]}u.baseColorTexture!==void 0&&l.push(e.assignTexture(a,"map",u.baseColorTexture,Fe)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(l.push(e.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),l.push(e.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),r=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(t)}),l.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(t,a)})))}s.doubleSided===!0&&(a.side=fn);const h=s.alphaMode||ko.OPAQUE;if(h===ko.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===ko.MASK&&(a.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&r!==Xn&&(l.push(e.assignTexture(a,"normalMap",s.normalTexture)),a.normalScale=new Gt(1,1),s.normalTexture.scale!==void 0)){const u=s.normalTexture.scale;a.normalScale.set(u,u)}if(s.occlusionTexture!==void 0&&r!==Xn&&(l.push(e.assignTexture(a,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&r!==Xn){const u=s.emissiveFactor;a.emissive=new Nt().setRGB(u[0],u[1],u[2],Ke)}return s.emissiveTexture!==void 0&&r!==Xn&&l.push(e.assignTexture(a,"emissiveMap",s.emissiveTexture,Fe)),Promise.all(l).then(function(){const u=new r(a);return s.name&&(u.name=s.name),An(u,s),e.associations.set(u,{materials:t}),s.extensions&&Ti(i,u,s),u})}createUniqueName(t){const e=ae.sanitizeNodeName(t||"");return e in this.nodeNamesUsed?e+"_"+ ++this.nodeNamesUsed[e]:(this.nodeNamesUsed[e]=0,e)}loadGeometries(t){const e=this,n=this.extensions,i=this.primitiveCache;function s(a){return n[Jt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,e).then(function(c){return Wl(c,a,e)})}const r=[];for(let a=0,c=t.length;a<c;a++){const l=t[a],h=dx(l),u=i[h];if(u)r.push(u.promise);else{let d;l.extensions&&l.extensions[Jt.KHR_DRACO_MESH_COMPRESSION]?d=s(l):d=Wl(new Ue,l,e),i[h]={primitive:l,promise:d},r.push(d)}}return Promise.all(r)}loadMesh(t){const e=this,n=this.json,i=this.extensions,s=n.meshes[t],r=s.primitives,a=[];for(let c=0,l=r.length;c<l;c++){const h=r[c].material===void 0?lx(this.cache):this.getDependency("material",r[c].material);a.push(h)}return a.push(e.loadGeometries(r)),Promise.all(a).then(function(c){const l=c.slice(0,c.length-1),h=c[c.length-1],u=[];for(let f=0,_=h.length;f<_;f++){const g=h[f],m=r[f];let p;const x=l[f];if(m.mode===dn.TRIANGLES||m.mode===dn.TRIANGLE_STRIP||m.mode===dn.TRIANGLE_FAN||m.mode===void 0)p=s.isSkinnedMesh===!0?new Fd(g,x):new Le(g,x),p.isSkinnedMesh===!0&&p.normalizeSkinWeights(),m.mode===dn.TRIANGLE_STRIP?p.geometry=zl(p.geometry,oh):m.mode===dn.TRIANGLE_FAN&&(p.geometry=zl(p.geometry,Ra));else if(m.mode===dn.LINES)p=new kd(g,x);else if(m.mode===dn.LINE_STRIP)p=new tc(g,x);else if(m.mode===dn.LINE_LOOP)p=new Hd(g,x);else if(m.mode===dn.POINTS)p=new Th(g,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(p.geometry.morphAttributes).length>0&&ux(p,s),p.name=e.createUniqueName(s.name||"mesh_"+t),An(p,s),m.extensions&&Ti(i,p,m),e.assignFinalMaterial(p),u.push(p)}for(let f=0,_=u.length;f<_;f++)e.associations.set(u[f],{meshes:t,primitives:f});if(u.length===1)return s.extensions&&Ti(i,u[0],s),u[0];const d=new Ai;s.extensions&&Ti(i,d,s),e.associations.set(d,{meshes:t});for(let f=0,_=u.length;f<_;f++)d.add(u[f]);return d})}loadCamera(t){let e;const n=this.json.cameras[t],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?e=new Oe(sd.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(e=new Zr(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(e.name=this.createUniqueName(n.name)),An(e,n),Promise.resolve(e)}loadSkin(t){const e=this.json.skins[t],n=[];for(let i=0,s=e.joints.length;i<s;i++)n.push(this._loadNodeShallow(e.joints[i]));return e.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",e.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){const s=i.pop(),r=i,a=[],c=[];for(let l=0,h=r.length;l<h;l++){const u=r[l];if(u){a.push(u);const d=new Xt;s!==null&&d.fromArray(s.array,l*16),c.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',e.joints[l])}return new Ja(a,c)})}loadAnimation(t){const e=this.json,n=this,i=e.animations[t],s=i.name?i.name:"animation_"+t,r=[],a=[],c=[],l=[],h=[];for(let u=0,d=i.channels.length;u<d;u++){const f=i.channels[u],_=i.samplers[f.sampler],g=f.target,m=g.node,p=i.parameters!==void 0?i.parameters[_.input]:_.input,x=i.parameters!==void 0?i.parameters[_.output]:_.output;g.node!==void 0&&(r.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",p)),c.push(this.getDependency("accessor",x)),l.push(_),h.push(g))}return Promise.all([Promise.all(r),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(u){const d=u[0],f=u[1],_=u[2],g=u[3],m=u[4],p=[];for(let v=0,y=d.length;v<y;v++){const b=d[v],M=f[v],E=_[v],R=g[v],S=m[v];if(b===void 0)continue;b.updateMatrix&&b.updateMatrix();const T=n._createAnimationTracks(b,M,E,R,S);if(T)for(let I=0;I<T.length;I++)p.push(T[I])}const x=new Vr(s,void 0,p);return An(x,i),x})}createNodeMesh(t){const e=this.json,n=this,i=e.nodes[t];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){const r=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&r.traverse(function(a){if(a.isMesh)for(let c=0,l=i.weights.length;c<l;c++)a.morphTargetInfluences[c]=i.weights[c]}),r})}loadNode(t){const e=this.json,n=this,i=e.nodes[t],s=n._loadNodeShallow(t),r=[],a=i.children||[];for(let l=0,h=a.length;l<h;l++)r.push(n.getDependency("node",a[l]));const c=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(r),c]).then(function(l){const h=l[0],u=l[1],d=l[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,px)});for(let f=0,_=u.length;f<_;f++)h.add(u[f]);return h})}_loadNodeShallow(t){const e=this.json,n=this.extensions,i=this;if(this.nodeCache[t]!==void 0)return this.nodeCache[t];const s=e.nodes[t],r=s.name?i.createUniqueName(s.name):"",a=[],c=i._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(t)});return c&&a.push(c),s.camera!==void 0&&a.push(i.getDependency("camera",s.camera).then(function(l){return i._getNodeRef(i.cameraCache,s.camera,l)})),i._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(t)}).forEach(function(l){a.push(l)}),this.nodeCache[t]=Promise.all(a).then(function(l){let h;if(s.isBone===!0?h=new yh:l.length>1?h=new Ai:l.length===1?h=l[0]:h=new pe,h!==l[0])for(let u=0,d=l.length;u<d;u++)h.add(l[u]);if(s.name&&(h.userData.name=s.name,h.name=r),An(h,s),s.extensions&&Ti(n,h,s),s.matrix!==void 0){const u=new Xt;u.fromArray(s.matrix),h.applyMatrix4(u)}else s.translation!==void 0&&h.position.fromArray(s.translation),s.rotation!==void 0&&h.quaternion.fromArray(s.rotation),s.scale!==void 0&&h.scale.fromArray(s.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(s.mesh!==void 0&&i.meshCache.refs[s.mesh]>1){const u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=t,h}),this.nodeCache[t]}loadScene(t){const e=this.extensions,n=this.json.scenes[t],i=this,s=new Ai;n.name&&(s.name=i.createUniqueName(n.name)),An(s,n),n.extensions&&Ti(e,s,n);const r=n.nodes||[],a=[];for(let c=0,l=r.length;c<l;c++)a.push(i.getDependency("node",r[c]));return Promise.all(a).then(function(c){for(let h=0,u=c.length;h<u;h++)s.add(c[h]);const l=h=>{const u=new Map;for(const[d,f]of i.associations)(d instanceof Tn||d instanceof Ae)&&u.set(d,f);return h.traverse(d=>{const f=i.associations.get(d);f!=null&&u.set(d,f)}),u};return i.associations=l(s),s})}_createAnimationTracks(t,e,n,i,s){const r=[],a=t.name?t.name:t.uuid,c=[];ri[s.path]===ri.weights?t.traverse(function(d){d.morphTargetInfluences&&c.push(d.name?d.name:d.uuid)}):c.push(a);let l;switch(ri[s.path]){case ri.weights:l=us;break;case ri.rotation:l=ds;break;case ri.translation:case ri.scale:l=fs;break;default:switch(n.itemSize){case 1:l=us;break;case 2:case 3:default:l=fs;break}break}const h=i.interpolation!==void 0?cx[i.interpolation]:ks,u=this._getArrayFromAccessor(n);for(let d=0,f=c.length;d<f;d++){const _=new l(c[d]+"."+ri[s.path],e.array,u,h);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),r.push(_)}return r}_getArrayFromAccessor(t){let e=t.array;if(t.normalized){const n=Ua(e.constructor),i=new Float32Array(e.length);for(let s=0,r=e.length;s<r;s++)i[s]=e[s]*n;e=i}return e}_createCubicSplineTrackInterpolant(t){t.createInterpolant=function(n){const i=this instanceof ds?ax:kh;return new i(this.times,this.values,this.getValueSize()/3,n)},t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function _x(o,t,e){const n=t.attributes,i=new $n;if(n.POSITION!==void 0){const a=e.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(i.set(new L(c[0],c[1],c[2]),new L(l[0],l[1],l[2])),a.normalized){const h=Ua(ss[a.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const s=t.targets;if(s!==void 0){const a=new L,c=new L;for(let l=0,h=s.length;l<h;l++){const u=s[l];if(u.POSITION!==void 0){const d=e.json.accessors[u.POSITION],f=d.min,_=d.max;if(f!==void 0&&_!==void 0){if(c.setX(Math.max(Math.abs(f[0]),Math.abs(_[0]))),c.setY(Math.max(Math.abs(f[1]),Math.abs(_[1]))),c.setZ(Math.max(Math.abs(f[2]),Math.abs(_[2]))),d.normalized){const g=Ua(ss[d.componentType]);c.multiplyScalar(g)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(a)}o.boundingBox=i;const r=new Ln;i.getCenter(r.center),r.radius=i.min.distanceTo(i.max)/2,o.boundingSphere=r}function Wl(o,t,e){const n=t.attributes,i=[];function s(r,a){return e.getDependency("accessor",r).then(function(c){o.setAttribute(a,c)})}for(const r in n){const a=Fa[r]||r.toLowerCase();a in o.attributes||i.push(s(n[r],a))}if(t.indices!==void 0&&!o.index){const r=e.getDependency("accessor",t.indices).then(function(a){o.setIndex(a)});i.push(r)}return te.workingColorSpace!==Ke&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${te.workingColorSpace}" not supported.`),An(o,t),_x(o,t,e),Promise.all(i).then(function(){return t.targets!==void 0?hx(o,t.targets,e):o})}function gx(o){const t=new Map,e=new Map,n=o.clone();return Hh(o,n,function(i,s){t.set(s,i),e.set(i,s)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;const s=i,r=t.get(i),a=r.skeleton.bones;s.skeleton=r.skeleton.clone(),s.bindMatrix.copy(r.bindMatrix),s.skeleton.bones=a.map(function(c){return e.get(c)}),s.bind(s.skeleton,s.bindMatrix)}),n}function Hh(o,t,e){e(o,t);for(let n=0;n<o.children.length;n++)Hh(o.children[n],t.children[n],e)}const jr=L,es=sn,rs=o=>o.getWorldPosition(new jr);function Xl(o,t,e){const n=rs(o),i=o.parent.getWorldQuaternion(new es),s=new es().setFromUnitVectors(rs(t).sub(n).normalize(),e.clone().sub(n).normalize());o.quaternion.premultiply(i.clone().invert().multiply(s).multiply(i)),o.updateMatrixWorld(!0)}function xx([o,t,e],n,i,s,r){const a=rs(o),c=rs(t),l=rs(e),h=l.clone(),u=n.height(l.x,l.z),d=Math.min(.134,n.snow(l.x,l.z)*.43),f=u-d+r-l.y,_=s*be(-.2,-.02,f);if(_<.001)return;h.y+=xe(f,-.12,.18)*_;const g=new jr(n.height(l.x-.11,l.z)-n.height(l.x+.11,l.z),.22,n.height(l.x,l.z-.11)-n.height(l.x,l.z+.11)).normalize(),m=e.getWorldQuaternion(new es),p=h.clone().sub(a),x=c.distanceTo(a),v=l.distanceTo(c),y=xe(p.length(),.05,x+v-1e-4),b=(y*y+x*x-v*v)/(2*y);p.normalize();const M=c.clone().sub(a);M.addScaledVector(p,-M.dot(p)),M.length()<.024&&M.copy(i);const E=a.clone().addScaledVector(p,b).addScaledVector(M.normalize(),Math.sqrt(Math.max(0,x*x-b*b)));Xl(o,t,E),Xl(t,e,h);const R=new es().setFromUnitVectors(new jr(0,1,0),g);m.premultiply(new es().slerp(R,_*.49)),e.quaternion.copy(t.getWorldQuaternion(new es).invert().multiply(m))}function yx(o,t,e){const n=new Set,i=[],s=new Map,r=(a,c,l,h)=>{const u=a+c*512;n.has(u)||(s.get(u)??1/0)<=l||(s.set(u,l),i.push({x:a,z:c,c:l,key:u,parent:h,f:l+Math.hypot(a-t[0],c-t[1])}))};for(r(Math.round(o.x),Math.round(o.z),0,null);i.length&&n.size<2800;){let a=0;for(let l=1;l<i.length;l++)i[l].f<i[a].f&&(a=l);let c=i[a];if(i[a]=i.at(-1),i.pop(),!n.has(c.key)){if(n.add(c.key),Math.hypot(c.x-t[0],c.z-t[1])<1.25){const l=[];for(;c.parent;)l.unshift(c),c=c.parent;return l}for(let l=-1;l<=1;l++)for(let h=-1;h<=1;h++)!l&&!h||e.hit(c.x+l,c.z+h,.42)||e.hit(c.x+l*.5,c.z+h*.5,.34)||r(c.x+l,c.z+h,c.c+Math.hypot(l,h),c)}}return[]}async function vx(o,t,e,n){const i=new Ng,[s,r]=await Promise.all(["rowan","sage"].map(d=>i.loadAsync("./"+d+".glb"))),a=[];function c(d,f,_,g){const m=gx(d.scene);m.traverse(b=>{b.isMesh&&(b.castShadow=b.receiveShadow=!0,b.frustumCulled=!1,b.material.map&&(b.material.map.anisotropy=4))}),o.add(m);const p=new Sf(m),x=["Idle","Walking","Running"].map(b=>p.clipAction(Vr.findByName(d.animations,b)).play()),v=["Left","Right"].map(b=>["UpLeg","Leg","Foot"].map(M=>m.getObjectByName("mixamorig"+b+M))),y={root:m,mixer:p,actions:x,legs:v,x:f,z:_,y:t.height(f,_),vy:0,lift:0,yaw:Math.PI,waypoints:g,stage:0,path:[],wait:0,speed:0,phase:.29,landed:!0,sole:d===s?.154:.14};return a.push(y),y}const l=c(s,0,0);c(r,1.7,-14,[[3,-9],[2,-23],[-9,-30],[-28,-39],[-34,-49],[1,-24]]),c(s,-13,-23,[[-25,-17],[-34,-47],[5,-36],[14,-33]]),c(r,17,-29,[[8,-25],[21,-39],[25,-24],[6,-23]]);for(let d=1;d<=13;d++)t.stamp(d%2?.135:-.135,.57*d,Math.PI+(d%2?-.09:.09));function h(d,f,_){const g=rs(d.legs[f][2]),m=g.x+.04*Math.sin(d.yaw),p=g.z+.04*Math.cos(d.yaw),x=t.height(m,p),v=t.snow(m,p);t.stamp(m,p,d.yaw+(f?-.09:.09),_),n.step(m,x,p,v,d===l)}function u(d,f,_){for(const g of a){let m=f.x,p=f.z,x=f.sprint?4.92:2.08;if(g!==l){g.wait-=d,!g.path.length&&g.wait<=0&&(g.path=yx(g,g.waypoints[g.stage++%g.waypoints.length],e),g.wait=2),m=p=0;const G=g.path[0];G&&(m=G.x-g.x,p=G.z-g.z,Math.hypot(m,p)<.29&&(g.path.shift(),g.path.length||(g.wait=3.7))),x=1.52}g===l&&_&&g.landed&&(g.vy=4.65,g.landed=!1);const v=t.snow(g.x,g.z),y=Math.hypot(m,p);let b=0;if(y>.001){const G=Math.atan2(m,p),O=G-g.yaw;g.yaw+=Math.atan2(Math.sin(O),Math.cos(O))*(1-Math.exp(-d*13));const D=x*d/(1+v*.78),W=m/y*D,Z=p/y*D;let nt=g.x,lt=g.z;e.hit(nt+W,lt)||(nt+=W),e.hit(nt,lt+Z)||(lt+=Z),b=Math.hypot(nt-g.x,lt-g.z),g.x=nt,g.z=lt,g!==l&&b<D*.21&&(g.path=[],g.wait=.35)}g.speed+=(b/Math.max(1e-4,d)-g.speed)*(1-Math.exp(-d*11));let M=!1;g.landed||(g.vy-=11.6*d,g.lift+=g.vy*d,g.lift<=0&&(g.lift=g.vy=0,M=g.landed=!0));const[E,R,S]=g.actions,T=be(.02,1.1,g.speed),I=be(2.1,3.72,g.speed);E.weight=1-T,R.weight=T*(1-I),S.weight=T*I;const F=g.phase,z=F+b/(1.56+1.16*I),H=F<.26&&z>=.26?0:F<.76&&z>=.76?1:-1;g.phase=z%1;for(const G of[R,S])G.timeScale=0,G.time=g.phase*G.getClip().duration;g.mixer.update(d);const q=t.height(g.x,g.z)-Math.min(.15,v*.42);if(g.y+=(q-g.y)*(1-Math.exp(-d*21)),g.root.position.set(g.x,g.y+g.lift-T*(.038+.015*I),g.z),g.root.rotation.y=g.yaw,g.landed||(g.legs[0][0].rotateX(-.48*g.lift),g.legs[1][1].rotateX(.72*g.lift)),g.root.updateMatrixWorld(!0),g.landed){const G=new jr(Math.sin(g.yaw),0,Math.cos(g.yaw));for(const O of g.legs)xx(O,t,G,1,g.sole);M?(h(g,0,1.3),h(g,1,1.3)):H!==-1&&h(g,H,1)}}}return{player:l,list:a,update:u}}function Mx(){let o,t,e,n,i=!1,s,r=0;function a(){const c=o.createBufferSource();return c.buffer=t,c}return{toggle(){if(!o){o=new AudioContext,t=o.createBuffer(1,o.sampleRate*7,o.sampleRate);const c=t.getChannelData(0);let l=0;for(let f=0;f<c.length;f++){const _=Math.random()*2-1;l=(l+_*.04)*.986,c[f]=l*.86+_*.086}const h=a();e=o.createBiquadFilter(),e.type="lowpass",e.Q.value=.87,s=o.createGain(),s.gain.value=0,s.connect(o.destination);const u=a(),d=o.createBiquadFilter();d.type="bandpass",d.frequency.value=560,d.Q.value=.62,u.loop=!0,u.playbackRate.value=.61,u.connect(d).connect(s),u.start(),n=o.createGain(),n.gain.value=0,h.loop=!0,h.connect(e).connect(n).connect(o.destination),h.start()}return o.resume(),i=!i,i},update(c,l,h){if(!o)return;const u=o.currentTime,d=Math.min(...jn.map(([_,g])=>Math.hypot(_-l.x,g-l.z))),f=Math.max(0,Math.min(1,(12-d)/7));if(s.gain.setTargetAtTime(i?f*.26:0,u,.15),i&&f>0&&u>r){const _=a(),g=o.createGain();_.playbackRate.value=1.8+Math.random(),g.gain.setValueAtTime(.3+Math.random(),u),g.gain.exponentialRampToValueAtTime(.001,u+.06),_.connect(g).connect(s),_.start(u,Math.random()*5,.17),r=u+.055+Math.random()*.43}e.frequency.setTargetAtTime(260+c.velocity*49+h*570+82*Math.sin(c.elapsed*.73),u,.12),n.gain.setTargetAtTime(i?.085+Math.min(.49,c.velocity*.019)+h*.18:0,u,.1)},boot(c){if(!i)return;const l=a(),h=o.createGain(),u=o.createBiquadFilter(),d=o.currentTime;u.type="highpass",u.frequency.value=c<.025?610:112,l.playbackRate.value=.8+Math.random()*.4,h.gain.setValueAtTime(.001,d),h.gain.linearRampToValueAtTime(.77,d+.016),h.gain.exponentialRampToValueAtTime(.21,d+.079),h.gain.linearRampToValueAtTime(.33,d+.105),h.gain.exponentialRampToValueAtTime(.001,d+.26),l.connect(u).connect(h).connect(o.destination),l.start(d,Math.random()*6,.31)}}}function Tx(o,t,e){const n=Li(802),i=Mx();function s(d,f,_,g={}){const m=new Ue;m.setAttribute("position",new ye(Array.from({length:d*3},n),3));const p=new rn({uniforms:{...t.uniforms,...g},vertexShader:Dn+zh+f,fragmentShader:Dn+_,transparent:!0,depthWrite:!1}),x=new Th(m,p);return x.frustumCulled=!1,x.renderOrder=40,o.add(x),x}const r=s(54e3,`
 uniform float res,precip;
 varying float vis,smear;
 void main(){
  float a=position.x,b=position.z;
  float k=fract(a*973.7),phase=clockT*(.9+k)+a*78.;
  vec3 p=position*vec3(38.,19.,38.);
  p.y-=clockT*(.79+k*.88);
  p.xz+=flow*(.58+b*.33)+vec2(sin(phase),cos(phase*.7))*(.23+.47*k);
  p=mod(p-cameraPosition,vec3(38.,19.,38.))-vec3(19.,7.,19.)+cameraPosition;
  float local=gustAt.z*smoothstep(6.,0.,distance(p.xz,gustAt.xy));
  p.xz+=vec2(cos(phase),sin(phase))*local*2.7;
  p.y+=local*1.65;
  vec4 mv=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  float z=max(-mv.z,.12);
  smear=clamp(length(breeze)*.028,0.,.76);
  gl_PointSize=clamp(res*(.012+k*k*.038)/z,1.15,19.);
  vis=smoothstep(.33,1.8,z)*smoothstep(19.,12.,z)*(.5+k*.52)*smoothstep(0.,.1,p.y-heightAt(p.xz));
 }`,`varying float vis,smear;
 void main(){
  vec2 p=gl_PointCoord-.5;
  p.y+=p.x*.31;p.y*=1.+smear*1.58;
  float a=smoothstep(.5,.16,length(p))*vis;
  gl_FragColor=vec4(vec3(1.18+1.24*day)+shine*.24,a);
 }`,{res:{value:800}}),a=s(2100,`
 varying float alpha;uniform float res;
 void main(){
  vec2 xz=mod(position.xz*30.+flow*.86-cameraPosition.xz,30.)+cameraPosition.xz-15.;
  float l=gustAt.z*smoothstep(5.,0.,distance(xz,gustAt.xy));
  float y=heightAt(xz)+.087+position.y*position.y*(.64+l*1.4);
  vec4 mv=viewMatrix*vec4(xz.x,y,xz.y,1.);
  gl_Position=projectionMatrix*mv;gl_PointSize=clamp(res*(.3+position.y*.54)/max(.01,-mv.z),1.,138.);
  alpha=clamp((length(breeze)-3.)*.006+l*.23,0.,.21)*smoothstep(1.,3.,-mv.z)*smoothstep(15.,9.,-mv.z)*smoothstep(0.,.12,baseAt(xz).g);
 }`,`varying float alpha;
 void main(){
  vec2 q=gl_PointCoord-.5;q.y*=1.78;
  gl_FragColor=vec4(vec3(.12+.85*day),alpha*smoothstep(.5,.05,length(q)));
 }`,{res:r.material.uniforms.res}),c=s(420,`
 attribute vec4 birth;
 varying float alpha;uniform float res;
 void main(){
  float t=clockT-birth.w;
  vec3 p=birth.xyz+(position-vec3(.5,0.,.5))*vec3(1.2,1.7,1.2)*t;
  p.xz+=breeze*.076*t;p.y-=2.8*t*t;
  vec4 mv=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;gl_PointSize=clamp(res*.042/max(.1,-mv.z),1.,29.);
  alpha=t<0.?0.:.79*smoothstep(.56,.1,t);
 }`,`varying float alpha;
 void main(){gl_FragColor=vec4(vec3(.24+.83*day),alpha*smoothstep(.5,.1,length(gl_PointCoord-.5)));}`,{res:r.material.uniforms.res}),l=new ke(new Float32Array(420*4).fill(-1e3),4);c.geometry.setAttribute("birth",l);const h=s(256,`
 uniform vec3 chimneys[4];uniform float res;
 varying float alpha;
 void main(){
  float t=fract(position.y+clockT*.116);
  vec3 p=chimneys[gl_VertexID%4]+vec3(0.,t*6.,0.);
  p.xz+=(position.xz-.5)*(.35+1.84*t)+breeze*.42*t*t;
  p.x+=sin(t*9.+clockT*.85)*.29*t;
  vec4 mv=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;gl_PointSize=clamp(res*(.52+3.4*t)/max(.01,-mv.z),1.,192.);
  alpha=(1.-t)*.19;
 }`,`varying float alpha;
 void main(){gl_FragColor=vec4(haze*.64+.1,alpha*smoothstep(.5,.04,length(gl_PointCoord-.5)));}`,{res:r.material.uniforms.res,chimneys:{value:e}});let u=0;return{audio:i,step(d,f,_,g,m){if(m&&i.boot(g),!(g<.01)){for(let p=0;p<32;p++)l.setXYZW(u++%420,d+(n()-.5)*.15,f,_+(n()-.5)*.15,t.uniforms.clockT.value);l.needsUpdate=!0}},update(d,f,_){r.geometry.setDrawRange(0,Math.round(d.solid*536)),r.material.uniforms.res.value=f,i.update(d,_,t.gust.z)},hide(d){for(const f of[r,a,c,h])f.visible=!d}}}async function Sx(o,t,e){const n=await new Promise((i,s)=>{const r=indexedDB.open("frostline-valley-v1",1);r.onupgradeneeded=()=>r.result.createObjectStore("snow"),r.onsuccess=()=>i(r.result),r.onerror=()=>s(r.error)});try{const i=await new Promise((s,r)=>{const a=n.transaction("snow",o==="save"?"readwrite":"readonly"),c=a.objectStore("snow"),{grid:l,tiles:h,refill:u,heat:d,needles:f,canopy:_,roofs:g,depth:m}=t,p=o==="save"?c.put({grid:l,tiles:h,refill:u,heat:d,needles:f,canopy:_,roofs:g,depth:m,weather:{...e}},"valley"):c.get("valley");a.oncomplete=()=>s(p.result),a.onabort=()=>r(a.error)});if(o==="save")return"Snow and weather saved on this device.";if(!i)return"No saved snowpack on this device.";t.grid.set(i.grid);for(const s of["tiles","refill","heat","needles","canopy","roofs","depth"])t[s]=i[s];return Object.assign(e,i.weather),t.dirty=t.updated=!0,"Snow and weather restored."}finally{n.close()}}const wx={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};const Gh=([o,t,e])=>{const n=document.createElementNS("http://www.w3.org/2000/svg",o);return Object.keys(t).forEach(i=>{n.setAttribute(i,String(t[i]))}),e?.length&&e.forEach(i=>{const s=Gh(i);n.appendChild(s)}),n},Ex=(o,t={})=>{const n={...wx,...t};return Gh(["svg",n,o])};const bx=[["path",{d:"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"}],["circle",{cx:"12",cy:"13",r:"3"}]];const Ax=[["path",{d:"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"}],["path",{d:"m6.2 5.3 3.1 3.9"}],["path",{d:"m12.4 3.4 3.1 4"}],["path",{d:"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"}]];const Rx=[["path",{d:"M12 6v6h4"}],["circle",{cx:"12",cy:"12",r:"10"}]];const Cx=[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M8 15h.01"}],["path",{d:"M8 19h.01"}],["path",{d:"M12 17h.01"}],["path",{d:"M12 21h.01"}],["path",{d:"M16 15h.01"}],["path",{d:"M16 19h.01"}]];const Ix=[["path",{d:"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"}]];const Px=[["path",{d:"M17.5 21H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"}],["path",{d:"M22 10a3 3 0 0 0-3-3h-2.207a5.502 5.502 0 0 0-10.702.5"}]];const Dx=[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]];const Lx=[["path",{d:"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"}],["path",{d:"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"}],["path",{d:"M16 17h4"}],["path",{d:"M4 13h4"}]];const Fx=[["path",{d:"M10 8h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M14 8h.01"}],["path",{d:"M16 12h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"M6 8h.01"}],["path",{d:"M7 16h10"}],["path",{d:"M8 12h.01"}],["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}]];const ql=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];const Ux=[["path",{d:"M8 3v3a2 2 0 0 1-2 2H3"}],["path",{d:"M21 8h-3a2 2 0 0 1-2-2V3"}],["path",{d:"M3 16h3a2 2 0 0 1 2 2v3"}],["path",{d:"M16 21v-3a2 2 0 0 1 2-2h3"}]];const Nx=[["path",{d:"M18 5h4"}],["path",{d:"M20 3v4"}],["path",{d:"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]];const zx=[["path",{d:"m8 3 4 8 5-5 5 15H2L8 3z"}],["path",{d:"M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"}]];const Ox=[["path",{d:"M8 6L12 2L16 6"}],["path",{d:"M12 2V22"}]];const Bx=[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1"}]];const kx=[["circle",{cx:"12",cy:"5",r:"1"}],["path",{d:"m9 20 3-6 3 6"}],["path",{d:"m6 8 6 2 6-2"}],["path",{d:"M12 10v4"}]];const Hx=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];const Gx=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];const Vx=[["path",{d:"M21.56 4.56a1.5 1.5 0 0 1 0 2.122l-.47.47a3 3 0 0 1-4.212-.03 3 3 0 0 1 0-4.243l.44-.44a1.5 1.5 0 0 1 2.121 0z"}],["path",{d:"M3 22a1 1 0 0 1-1-1v-3.586a1 1 0 0 1 .293-.707l3.355-3.355a1.205 1.205 0 0 1 1.704 0l3.296 3.296a1.205 1.205 0 0 1 0 1.704l-3.355 3.355a1 1 0 0 1-.707.293z"}],["path",{d:"m9 15 7.879-7.878"}]];const Wx=[["path",{d:"M10 5H3"}],["path",{d:"M12 19H3"}],["path",{d:"M14 3v4"}],["path",{d:"M16 17v4"}],["path",{d:"M21 12h-9"}],["path",{d:"M21 19h-5"}],["path",{d:"M21 5h-7"}],["path",{d:"M8 10v4"}],["path",{d:"M8 12H3"}]];const Xx=[["path",{d:"m10 20-1.25-2.5L6 18"}],["path",{d:"M10 4 8.75 6.5 6 6"}],["path",{d:"m14 20 1.25-2.5L18 18"}],["path",{d:"m14 4 1.25 2.5L18 6"}],["path",{d:"m17 21-3-6h-4"}],["path",{d:"m17 3-3 6 1.5 3"}],["path",{d:"M2 12h6.5L10 9"}],["path",{d:"m20 10-1.5 2 1.5 2"}],["path",{d:"M22 12h-6.5L14 15"}],["path",{d:"m4 10 1.5 2L4 14"}],["path",{d:"m7 21 3-6-1.5-3"}],["path",{d:"m7 3 3 6h4"}]];const qx=[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]];const jx=[["path",{d:"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}]];const Yx=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]];const jl=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15"}]];const Na=[["path",{d:"M12.8 19.6A2 2 0 1 0 14 16H2"}],["path",{d:"M17.5 8a2.5 2.5 0 1 1 2 4H2"}],["path",{d:"M9.8 4.4A2 2 0 1 1 11 8H2"}]];const Go=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]],Vn=(o,t=18)=>Ex(o,{width:t,height:t,"stroke-width":1.65,"aria-hidden":!0}).outerHTML,Kt=o=>document.getElementById(o),hn=(o,t,e,n="")=>`<button id="${o}" title="${t}" aria-label="${t}">${Vn(e,19)}${n}</button>`,Vh=o=>[Math.floor(o),Math.floor(o*60)%60].map(t=>String(t).padStart(2,"0")).join(":"),Er=["Explore","Carve","Build","Gust"],br=Object.keys(Nh),Yl=[Cx,qx,Ix,Px,Na,Nx],Cs=[["time","Time of day",0,23.99,.01,Vh],["temp","Temperature",-30,12,1,"°C"],["snow","Snowfall",0,100,1,"%"],["cloud","Cloud cover",0,100,1,"%"],["fog","Volumetric fog",0,100,1,"%"],["wind","Wind speed",0,100,1," km/h"],["angle","Direction",0,360,1,"°"],["gust","Gust intensity",0,100,1,"%"],["depth","Snow depth",0,120,1," cm"],["rate","Accumulation",0,10,.1,"×"],["melt","Melt rate",0,10,.1,"×"],["speed","Simulation speed",.25,10,.25,"×"]],Kx=[["W A S D","Move"],["Shift","Sprint"],["Space","Jump"],["Drag","Look around"],["Scroll","Zoom"],["V","Switch view"],["C","Cinematic camera"],["1 2 3 4","Select tool"],["Left drag","Sculpt snow or blow a gust"],["Right drag","Look while using tools"],["E","Environment"],["M","Sound"],["H","Hide or show interface"],["R","Return to trailhead"]];function Ar(o){return o.map(([t,e,n,i,s])=>`<label>${e}<output id="v${t}"></output><input aria-label="${e}" id="s${t}" type="range" min="${n}" max="${i}" step="${s}"></label>`).join("")}function $x({settings:o,weather:t,input:e,mode:n,toggleSound:i,resize:s,reset:r,save:a}){const c=Kt("hud"),l=["Third person","First person","Cinematic"];c.innerHTML=`
 <div id="brand"><img src="./peak.svg" alt="">FROSTLINE</div>
 <div id="bearing"><div id="ruler"></div></div>
 <div id="actions" class="glass">${hn("sound","Sound (M)",jl)}${hn("view","Camera (V)",bx)}${hn("full","Fullscreen",ql)}<i></i>${hn("edit","Environment (E)",Wx,"<span>Environment</span>")}</div>
 <div id="conditions"><div id="forecast"></div><div id="readings"></div></div>
 <div id="dock" class="glass">${Er.map((M,E)=>hn("tool"+E,M+" ("+(E+1)+")",[Lx,Vx,zx,Na][E],"<span>"+M+"</span>")).join("")}</div>
 <div id="status"><span id="fps"></span>${hn("keys","Controls (?)",Fx,"<span>Controls</span>")}</div>
 <div id="touch"><div id="stick"><b></b></div>${hn("leap","Jump",Ox)}</div>
 <aside id="environment" class="panel glass" hidden>
  <header>Environment${hn("closeE","Close environment",Go)}</header>
  <div class="scroll">
  <h3>Weather presets</h3>
  <div id="presets">${br.map((M,E)=>hn("pre"+E,M,Yl[E],M)).join("")}</div>
  <div id="tabs">${["Weather","Snow","Playback"].map((M,E)=>'<button id="tab'+E+'">'+M+"</button>").join("")}</div>
  <section>${Ar(Cs.slice(0,8))}</section>
  <section hidden>${Ar(Cs.slice(8,11))}<div class="info" id="depthRead"></div><p>Use Carve to dig, Build to add powder, or Gust to move loose snow downwind. Snow melts above 0°C.</p>
  <button class="wide" id="save">Save snow &amp; weather</button>
  <button class="wide" id="restore">Restore saved conditions</button>
  <p id="notice" role="status"></p></section>
  <section hidden>${Ar(Cs.slice(11))}<button class="wide" id="play"></button>
   <label>Graphics quality<select id="quality"><option>Performance</option><option selected>Balanced</option><option>Ultra</option></select></label>
   <div class="info" id="stats"></div><button class="wide" id="reset">${Vn(Gx)}Return to trailhead</button>
  </section></div></aside>
 <aside class="panel glass" id="camera" hidden><header>Camera${hn("closeC","Close camera",Go)}</header>
 <div class="scroll">${l.map((M,E)=>hn("cam"+E,M,[kx,Dx,Ax][E],M)).join("")}
 ${Ar([["fov","Field of view",35,85,1],["cineRate","Flyover speed",.25,3,.25]])}
 </div></aside>
 <aside class="panel glass" id="help" hidden><header>Controls${hn("closeH","Close controls",Go)}</header><div class="scroll">${Kx.map(([M,E])=>`<div class="row">${E}<kbd>${M}</kbd></div>`).join("")}</div></aside>`;const h=["environment","help","camera"],u=()=>h.forEach(M=>Kt(M).hidden=!0),d=M=>{const E=Kt(M).hidden;u(),Kt(M).hidden=!E};Kt("edit").onclick=()=>d("environment"),Kt("view").onclick=()=>d("camera"),Kt("keys").onclick=()=>d("help");for(const M of["closeE","closeH","closeC"])Kt(M).onclick=u;Kt("sound").onclick=i,Kt("full").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();for(const M of["save","restore"])Kt(M).onclick=async()=>{Kt("save").disabled=Kt("restore").disabled=!0;try{Kt("notice").textContent=await a(M)}catch{Kt("notice").textContent="Browser storage unavailable."}finally{Kt("save").disabled=Kt("restore").disabled=!1}};Kt("reset").onclick=()=>{r(),u()},Kt("play").onclick=()=>o.paused=!o.paused,Kt("quality").onchange=M=>{o.quality=M.target.selectedIndex,s()};function f(M){o.tool=Er[M],e.paint=!1,u()}Er.forEach((M,E)=>Kt("tool"+E).onclick=()=>f(E)),l.forEach((M,E)=>Kt("cam"+E).onclick=()=>{n(M),E!==2&&u()}),br.forEach((M,E)=>Kt("pre"+E).onclick=()=>{o.paused=!1,t.select(M)});const _=Array.from(c.querySelectorAll("section"));function g(M){_.forEach((E,R)=>{E.hidden=M!==R,Kt("tab"+R).classList.toggle("active",M===R)})}_.forEach((M,E)=>Kt("tab"+E).onclick=()=>g(E)),g(0),Cs.forEach(([M])=>Kt("s"+M).oninput=E=>t.set(M,+E.target.value));for(const M of["fov","cineRate"])Kt("s"+M).oninput=E=>o[M]=+E.target.value;const m=Kt("stick");m.onpointerdown=M=>{m.setPointerCapture(M.pointerId),m.onpointermove(M)},m.onpointermove=M=>{if(!m.hasPointerCapture(M.pointerId))return;const E=m.getBoundingClientRect();e.mx=xe((M.clientX-E.x-E.width*.5)/35,-1,1),e.mz=xe((M.clientY-E.y-E.height*.5)/35,-1,1),m.firstChild.style.transform="translate("+e.mx*27+"px,"+e.mz*27+"px)"},m.onlostpointercapture=()=>{e.mx=e.mz=0,m.firstChild.style.transform=""},Kt("leap").onpointerdown=()=>e.jump=!0;const p=document.createDocumentFragment();for(let M=-18;M<=90;M++){const E=document.createElement("span");E.style.left=M*13+"px",M%9===0&&(E.innerText=["N","NE","E","SE","S","SW","W","NW"][(M/9+8)%8]),p.append(E)}Kt("ruler").append(p);function x(M){M==="Escape"&&(u(),c.classList.remove("hidden"),f(0)),M==="KeyH"&&c.classList.toggle("hidden"),M==="KeyE"&&d("environment"),M==="Slash"&&d("help"),/^Digit[1-4]$/.test(M)&&f(+M.slice(-1)-1)}const v=(M,E)=>{const R=Kt(M);R.dataset.last!==E&&(R.innerHTML=E,R.dataset.last=E)};let y=-1e3;function b(M){if(Kt("ruler").style.transform="translateX("+-o.heading*2.6+"px)",!(M-y<95)){y=M,v("sound",Vn(o.sound?Yx:jl,19)),v("full",Vn(document.fullscreenElement?Ux:ql,19)),v("forecast",Vn(Yl[br.indexOf(t.name)]||Xx,24)+t.name),v("readings",Vn(Rx,15)+Vh(t.time)+"<i></i>"+Vn(jx,15)+Math.round(t.temp)+"°C<i></i>"+Vn(Na,16)+Math.round(t.wind)+" km/h"),v("fps",o.fps?o.fps+" <small>FPS</small>":""),v("play",Vn(o.paused?Hx:Bx)+(o.paused?"Resume weather":"Pause weather")),v("depthRead","Snow underfoot <b>"+Math.round(o.localDepth*100)+" cm</b>"),v("stats","Frame rate <b>"+o.fps+" fps</b><br>Triangles <b>"+(o.triangles/1e6).toFixed(2)+" M</b>");for(const[E,R,S]of[[br,"pre",t.name],[Er,"tool",o.tool],[l,"cam",o.camera]])E.forEach((T,I)=>Kt(R+I).setAttribute("aria-pressed",String(T===S)));Kt("edit").setAttribute("aria-expanded",!Kt("environment").hidden),Kt("view").setAttribute("aria-expanded",!Kt("camera").hidden),Kt("sound").setAttribute("aria-pressed",o.sound);for(const[E,,R,S,T,I]of[...Cs,["fov","",35,85,1,"°"],["cineRate","",.25,3,.25,"×"]]){const F=Kt("s"+E),z=t[E]??o[E];F.matches(":active")||(F.value=z),F.style.setProperty("--pct",(z-R)/(S-R)*100+"%"),Kt("v"+E).textContent=typeof I=="function"?I(z):+(Math.round(z/T)*T).toFixed(2)+I}}}return{update:b,key:x,close:u}}const un=document.querySelector("#world"),Wh=document.querySelector("#loading"),Rr=L;async function Zx(){const o=new ag({canvas:un,powerPreference:"high-performance"});o.shadowMap.enabled=!0,o.shadowMap.type=$l,o.info.autoReset=!1;const t=new Pd,e=new Oe(55,1,.065,2600),n=new Mg,i=new Sg,s=new Dg,r=bg(t),a=Cg(t,r,i),c=Ug(t,r,i,s),l=Lg(t,r,i,s),h=Tx(t,r,l.vents),u=await vx(t,i,s,h),d=u.player,f=Array.from({length:4},()=>new L);r.set({contact:f});const _={camera:"Third person",tool:"Explore",quality:1,sound:!1,yaw:0,pitch:.063,distance:5.45,paused:!1,fps:0,triangles:0,cineRate:1,fov:61},g=new Set,m=new Gt,p=new wf,x={drag:!1,paint:!1,over:!1,jump:!1,mx:0,mz:0},v=new Le(new rc(.976,1,80),new Xn({color:16763510,transparent:!0,opacity:.95,depthTest:!1,side:fn}));v.rotation.x=-Math.PI/2,v.renderOrder=75,t.add(v);const y=new dc(Wn.CreateCatmullRomSpline([[0,3,6],[-4,6,2],[-8,9,-9],[-1,12,-23],[11,15,-17],[14,10,-6],[9,6,5]].map(et=>new N(...et)),32,!0).getPoints()),b=new Rr,M=new Rr;let E=0,R=0,S=0,T=0,I=0;function F(et){const{yaw:rt,pitch:ft,distance:X}=_,K=_.camera==="First person",ht=_.camera==="Cinematic";d.root.visible=!K;const mt=e.aspect,ct=d.y+d.lift+(K?1.64:1.93);if(M.set(d.x,ct,d.z),e.fov=_.fov,e.updateProjectionMatrix(),ht){E=(E+et*.024*_.cineRate)%1;const Tt=y.getPointAt(E);e.position.set(d.x+Tt.x,d.y+Tt.y,d.z+Tt.z),e.position.y=Math.max(e.position.y,i.height(e.position.x,e.position.z)+1.5),e.lookAt(d.x,d.y+1.2,d.z-1.7)}else{const Tt=new Rr(Math.sin(rt)*Math.cos(ft),-Math.sin(ft),-Math.cos(rt)*Math.cos(ft));if(e.position.copy(M),!K){const re=X*(mt<.9?1.25:1);let P=.32;for(;P<re;P+=.12){const wt=d.x-Tt.x*P,ce=d.z-Tt.z*P;if(s.hit(wt,ce,.055)&&ct-Tt.y*P<i.height(wt,ce)+4)break}const ee=Math.min(P,re);e.position.y-=Math.max(0,1-ee/5.45)*1.16,e.position.addScaledVector(Tt,-ee),d.root.visible=ee>1.12;const{x:zt,z:Lt}=e.position;e.position.y=Math.max(e.position.y,i.height(zt,Lt)+.27)}e.lookAt(e.position.clone().add(Tt))}e.updateMatrixWorld()}function z(et){if(v.visible=!1,!x.over||_.tool==="Explore")return;p.setFromCamera(m,e);const rt=new Rr;for(let ft=.25;ft<15;ft+=.05){if(p.ray.at(ft,rt),rt.y>i.height(rt.x,rt.z))continue;const{x:X,z:K}=rt,ht=_.tool==="Gust";v.visible=!0,v.position.copy(rt);const mt=ht?3.5:.83,ct=v.geometry.attributes.position;v.scale.set(mt,mt,1);for(let Tt=0;Tt<ct.count;Tt++)ct.setZ(Tt,i.height(X+ct.getX(Tt)*mt,K-ct.getY(Tt)*mt)-rt.y+.013);ct.needsUpdate=!0,x.paint&&(i.brush(X,K,_.tool,et,n.angle*Math.PI/180),ht&&r.gust.set(X,K,1,n.elapsed),Math.random()<.48&&h.step(X,rt.y,K,i.snow(X,K),!1));break}}function H(et){_.camera=et,E=0,et==="First person"&&(_.pitch=.04),et==="Third person"&&(_.pitch=.063)}function q(){_.sound=h.audio.toggle()}function G(){const et=_.quality,rt=Math.min([.78,1,1.6][et],devicePixelRatio,Math.sqrt([104e4,225e4,421e4][et]/(innerWidth*innerHeight)));o.setPixelRatio(rt),o.setSize(innerWidth,innerHeight,!1),e.aspect=innerWidth/innerHeight,e.updateProjectionMatrix(),r.set({level:[.45,1,1.4][et]}),D.resize(un.width,un.height,et===2);const ft=r.sun.shadow,X=[1024,2048,4096][et];ft.mapSize.x!==X&&(ft.mapSize.set(X,X),ft.map?.dispose(),ft.map=null)}function O(){d.x=d.z=d.lift=d.vy=0,d.y=i.height(0,0),d.yaw=Math.PI,d.landed=!0,_.yaw=0,_.distance=5.45,_.fov=61,H("Third person")}r.update(n,b,0);const D=Ag(o,e,r);G();const W=$x({settings:_,weather:n,input:x,mode:H,toggleSound:q,resize:G,reset:O,save:et=>Sx(et,i,n)});window.addEventListener("resize",G),window.addEventListener("keydown",et=>{et.ctrlKey||et.metaKey||et.altKey||et.target.matches("select,input")&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(et.code)||(et.code==="Space"&&et.preventDefault(),et.repeat||(et.code==="Space"&&(x.jump=!0),et.code==="KeyV"&&H(_.camera==="First person"?"Third person":"First person"),et.code==="KeyC"&&H(_.camera==="Cinematic"?"Third person":"Cinematic"),et.code==="KeyM"&&q(),et.code==="KeyR"&&O(),W.key(et.code)),g.add(et.code))}),window.addEventListener("keyup",et=>g.delete(et.code)),window.addEventListener("blur",()=>{g.clear(),x.paint=x.drag=!1,x.mx=x.mz=0}),un.addEventListener("contextmenu",et=>et.preventDefault());function Z(et){m.set(2*et.clientX/innerWidth-1,1-2*et.clientY/innerHeight),x.over=!0}un.addEventListener("pointerdown",et=>{un.setPointerCapture(et.pointerId),Z(et),W.close(),x.paint=_.tool!=="Explore"&&et.button===0,x.drag=!x.paint,x.drag&&_.camera==="Cinematic"&&H("Third person")}),un.addEventListener("pointerup",()=>{x.drag=x.paint=!1}),un.addEventListener("pointercancel",()=>{x.drag=x.paint=!1}),un.addEventListener("pointerleave",()=>{x.over=!1}),un.addEventListener("pointermove",et=>{Z(et),x.drag&&(_.yaw+=et.movementX*.005,_.pitch=xe(_.pitch+et.movementY*.004,-.56,1.31))}),un.addEventListener("wheel",et=>{_.camera==="Third person"?_.distance=xe(_.distance+et.deltaY*.004,2.1,10):_.fov=xe(_.fov+et.deltaY*.04,35,85)},{passive:!0});function nt(et){const rt=S?(et-S)*.001:.016,ft=xe(rt,.001,.08),X=_.paused?0:ft*n.speed;S=et,lt>=4&&(T++,I+=rt),I>.6&&T>3&&(_.fps=Math.round(T/I),T=I=0),n.advance(X),R+=X,(R>=.23||Math.abs(n.depth*.01-i.depth)>.001)&&(i.tick(n,R),R=0),n.needles=i.needles,r.set({canopy:new se(...i.canopy)});const K=Tt=>Number(g.has(Tt)),ht=K("KeyW")-K("KeyS")-x.mz,mt=K("KeyD")-K("KeyA")+x.mx;_.yaw+=ft*1.9*(K("ArrowRight")-K("ArrowLeft")),_.pitch=xe(_.pitch+ft*(K("ArrowDown")-K("ArrowUp")),-.56,1.31);const ct=_.yaw;u.update(ft,{x:ht*Math.sin(ct)+mt*Math.cos(ct),z:-ht*Math.cos(ct)+mt*Math.sin(ct),sprint:!!(K("ShiftLeft")||K("ShiftRight"))},x.jump),x.jump=!1,F(ft),u.list.forEach((Tt,re)=>f[re].set(Tt.x,Tt.z,Math.max(0,1-Tt.lift*2))),z(ft),a.update(d.x,d.z),c(d.x,d.z,_.quality),b.set(d.x,d.y,d.z),r.update(n,b,X),l.update(n.elapsed),h.update(n,un.height,d),o.info.reset(),lt++%[6,3,1][_.quality]||(h.hide(!0),a.reflect(o,e),h.hide(!1)),D.render(t),_.triangles=o.info.render.triangles,_.localDepth=i.snow(d.x,d.z),_.heading=(Math.atan2(-e.matrixWorld.elements[8],e.matrixWorld.elements[10])*180/Math.PI+360)%360,W.update(et),lt===1&&(Wh.remove(),document.body.dataset.ready="yes"),requestAnimationFrame(nt)}let lt=0;location.search.includes("qa")&&(window.qa={p:d,actors:u,settings:_,weather:n,snow:i,camera:e,env:r,renderer:o,blocks:s}),requestAnimationFrame(nt)}Zx().catch(o=>{console.error(o),Wh.lastElementChild.textContent="Unable to load the valley. Use a WebGL 2 browser and reload."});
