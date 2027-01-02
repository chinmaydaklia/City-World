(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var y=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),b=(e,t,n)=>e+(t-e)*n,C=(e,t,n)=>Math.min(n,Math.max(t,e)),va=(e,t,n)=>{let r=C((n-e)/(t-e),0,1);return r*r*(3-2*r)},i=(e,t,n)=>({x:b(e.x,t.x,n),z:b(e.z,t.z,n)});function a(e,t){let n=1-t,r=n*n*n,i=3*n*n*t,a=3*n*t*t,o=t*t*t;return{x:r*e[0].x+i*e[1].x+a*e[2].x+o*e[3].x,z:r*e[0].z+i*e[1].z+a*e[2].z+o*e[3].z}}function o(e,t){let n=1-t,r=3*n*n,i=6*n*t,a=3*t*t;return{x:r*(e[1].x-e[0].x)+i*(e[2].x-e[1].x)+a*(e[3].x-e[2].x),z:r*(e[1].z-e[0].z)+i*(e[2].z-e[1].z)+a*(e[3].z-e[2].z)}}function s(e,t){let n=o(e,t),r=Math.hypot(n.x,n.z);return r<1e-6&&(n={x:e[3].x-e[0].x,z:e[3].z-e[0].z},r=Math.hypot(n.x,n.z)||1),{x:n.x/r,z:n.z/r}}function c(e,t){let n=i(e[0],e[1],t),r=i(e[1],e[2],t),a=i(e[2],e[3],t),o=i(n,r,t),s=i(r,a,t),c=i(o,s,t);return[[e[0],n,o,c],[c,s,a,e[3]]]}function l(e,t,n){if(t<=0&&n>=1)return e;let r=t>0?c(e,t)[1]:e;return n>=1?r:c(r,t>0?(n-t)/(1-t):n)[0]}function u(e,t,n){let r={x:t.x-e[0].x,z:t.z-e[0].z},i={x:n.x-e[3].x,z:n.z-e[3].z};return[{x:t.x,z:t.z},{x:e[1].x+r.x,z:e[1].z+r.z},{x:e[2].x+i.x,z:e[2].z+i.z},{x:n.x,z:n.z}]}var d=class{c;n;length;table;constructor(e,t=64){this.c=e,this.n=t,this.table=new Float64Array(t+1);let n=e[0],r=0;for(let i=1;i<=t;i++){let o=a(e,i/t);r+=y(n,o),this.table[i]=r,n=o}this.length=r}tAt(e){let t=this.table;if(e<=0)return 0;if(e>=this.length)return 1;let n=0,r=this.n;for(;r-n>1;){let i=n+r>>1;t[i]<=e?n=i:r=i}return(n+(e-t[n])/(t[r]-t[n]||1))/this.n}};function f(e){let t=1/0;for(let n=0;n<=40;n++){let r=C(n/40,.002,.998),i=o(e,r),a=1-r,s=6*a*(e[2].x-2*e[1].x+e[0].x)+6*r*(e[3].x-2*e[2].x+e[1].x),c=6*a*(e[2].z-2*e[1].z+e[0].z)+6*r*(e[3].z-2*e[2].z+e[1].z),l=Math.abs(i.x*c-i.z*s),u=Math.hypot(i.x,i.z);l>1e-9&&(t=Math.min(t,u*u*u/l))}return t}var p=(e,t)=>[{x:e.x,z:e.z},i(e,t,1/3),i(e,t,2/3),{x:t.x,z:t.z}];function m(e,t,n){let r={x:2*n.x-(e.x+t.x)/2,z:2*n.z-(e.z+t.z)/2};return[{x:e.x,z:e.z},i(e,r,2/3),i(t,r,2/3),{x:t.x,z:t.z}]}function h(e,t,n){let r=y(e,n);if(r<1e-6)return null;let i=(n.x-e.x)/r,a=(n.z-e.z)/r,o=Math.atan2(t.x*a-t.z*i,t.x*i+t.z*a);if(Math.abs(o)>1.75)return null;if(Math.abs(o)<.01)return p(e,n);let s=r/(2*Math.sin(Math.abs(o))),c=4/3*Math.tan(Math.abs(o)/2)*s,l=Math.cos(2*o),u=Math.sin(2*o),d={x:t.x*l-t.z*u,z:t.x*u+t.z*l};return[{x:e.x,z:e.z},{x:e.x+t.x*c,z:e.z+t.z*c},{x:n.x-d.x*c,z:n.z-d.z*c},{x:n.x,z:n.z}]}function g(e,t,n){let r=e[n].x-e[t].x,i=e[n].z-e[t].z,a=Math.hypot(r,i)||1;return{x:r/a,z:i/a}}function _(e,t,n,r,i,s,c){let l=e[t],u=e[n],d=()=>{let e=y(l,u)/3;return[l,{x:l.x+r.x*e,z:l.z+r.z*e},{x:u.x+i.x*e,z:u.z+i.z*e},u]};if(n-t<2){c.push(d());return}let f=[0];for(let r=t+1;r<=n;r++)f.push(f[f.length-1]+y(e[r],e[r-1]));let p=f[f.length-1];for(let e=0;e<f.length;e++)f[e]/=p;let m=t+(n-t>>1);for(let l=0;l<5;l++){let l=v(e,t,n,f,r,i)??d(),u=0;for(let n=1;n<f.length-1;n++){let r=y(a(l,f[n]),e[t+n]);r>u&&(u=r,m=t+n)}if(u<=s){c.push(l);return}if(u>s*5)break;for(let n=1;n<f.length-1;n++){let r=a(l,f[n]),i=o(l,f[n]),s=e[t+n],c=i.x*i.x+i.z*i.z;c>1e-9&&(f[n]=C(f[n]-((r.x-s.x)*i.x+(r.z-s.z)*i.z)/c,0,1))}}let h=C(m,t+1,n-1),b=g(e,Math.min(n,h+1),Math.max(t,h-1));_(e,t,h,r,b,s,c),_(e,h,n,{x:-b.x,z:-b.z},i,s,c)}function v(e,t,n,r,i,a){let o=e[t],s=e[n],c=0,l=0,u=0,d=0,f=0;for(let n=0;n<r.length;n++){let p=r[n],m=1-p,h=3*m*m*p,g=3*m*p*p,_=m*m*m,v=p*p*p,y=i.x*h,b=i.z*h,x=a.x*g,S=a.z*g;c+=y*y+b*b,l+=y*x+b*S,u+=x*x+S*S;let C=e[t+n].x-(o.x*(_+h)+s.x*(g+v)),w=e[t+n].z-(o.z*(_+h)+s.z*(g+v));d+=y*C+b*w,f+=x*C+S*w}let p=c*u-l*l;if(Math.abs(p)<1e-9)return null;let m=(d*u-f*l)/p,h=(c*f-l*d)/p,g=y(o,s);return m<g*.05||h<g*.05||m>g*3||h>g*3?null:[o,{x:o.x+i.x*m,z:o.z+i.z*m},{x:s.x+a.x*h,z:s.z+a.z*h},s]}var e=e=>({...e,kind:e.id}),t=(e,t,n,r,i,a)=>({...e,id:t,lanes:n,name:`${r}-lane ${e.name.toLowerCase()}`,hint:e.hint.replace(`Four`,r),carriage:e.carriage+(n-e.lanes)*i,cost:e.cost+(n-e.lanes)*a}),x=3.45,S=4.2,n={lane:e({id:`lane`,name:`Lane`,hint:`Narrow, no footpath`,carriage:5.5,footpath:0,median:0,lanes:2,oneWay:!1,barrier:!1,minRadius:10,maxGrade:.13,speed:30,cost:9e3}),street:e({id:`street`,name:`Street`,hint:`Two-way with footpaths`,carriage:7.5,footpath:2,median:0,lanes:2,oneWay:!1,barrier:!1,minRadius:14,maxGrade:.1,speed:40,cost:18e3}),oneway:e({id:`oneway`,name:`One-way`,hint:`Runs the way you draw it`,carriage:7,footpath:2,median:0,lanes:2,oneWay:!0,barrier:!1,minRadius:14,maxGrade:.1,speed:40,cost:17e3}),avenue:e({id:`avenue`,name:`Avenue`,hint:`Four lanes and a median`,carriage:16.4,footpath:2.5,median:2.4,lanes:4,oneWay:!1,barrier:!1,minRadius:28,maxGrade:.08,speed:60,cost:42e3}),highway:e({id:`highway`,name:`Highway`,hint:`Four fast lanes, barriers`,carriage:22,footpath:0,median:2.4,lanes:4,oneWay:!1,barrier:!0,minRadius:110,maxGrade:.06,speed:100,cost:78e3}),ramp:e({id:`ramp`,name:`Ramp`,hint:`One-way link for highways`,carriage:6.5,footpath:0,median:0,lanes:1,oneWay:!0,barrier:!0,minRadius:22,maxGrade:.08,speed:50,cost:26e3})},w={...n,avenue6:t(n.avenue,`avenue6`,6,`Six`,x,8e3),avenue8:t(n.avenue,`avenue8`,8,`Eight`,x,8e3),highway6:t(n.highway,`highway6`,6,`Six`,S,14e3),highway8:t(n.highway,`highway8`,8,`Eight`,S,14e3)},T=e=>w[e].kind,E=e=>w[e].carriage/2+w[e].footpath,D={open:1,bridge:4.5,tunnel:7},O=()=>({nodes:new Map,segs:new Map,nextId:1});function k(e,t){let n=e.length-1,r=Math.min(n,Math.max(0,t*n)),i=Math.min(n-1,Math.floor(r));return e[i]+(e[i+1]-e[i])*(r-i)}function A(e,t){let n=new d(e),r=n.length,i=Math.max(5,f(e)),o=Math.min(8,Math.max(1.5,Math.sqrt(8*i*.04))),c=Math.max(2,Math.ceil(r/o)),l=[],u=1/0,p=-1/0,m=1/0,h=-1/0;for(let i=0;i<=c;i++){let o=i/c,d=n.tAt(o*r),f=a(e,d),g=s(e,d);l.push({x:f.x,z:f.z,y:k(t,o),s:o*r,tx:g.x,tz:g.z}),u=Math.min(u,f.x),p=Math.max(p,f.x),m=Math.min(m,f.z),h=Math.max(h,f.z)}return{pts:l,length:r,minX:u,maxX:p,minZ:m,maxZ:h}}var j=new WeakMap;function M(e){let t=j.get(e);return t||j.set(e,t=A(e.c,e.ys)),t}function N(e,t){let{pts:n,length:r}=e,i=n.length-1,a=Math.min(i,Math.max(0,t/(r||1)*i)),o=Math.min(i-1,Math.floor(a)),s=a-o,c=n[o],l=n[o+1],u=c.tx+(l.tx-c.tx)*s,d=c.tz+(l.tz-c.tz)*s,f=Math.hypot(u,d)||1;return u/=f,d/=f,{x:c.x+(l.x-c.x)*s,y:c.y+(l.y-c.y)*s,z:c.z+(l.z-c.z)*s,s:Math.min(r,Math.max(0,t)),tx:u,tz:d}}var P=8,ee=new WeakMap;function te(e){let t=ee.get(e.pts);if(!t){t=[];for(let n=0;n<e.pts.length-1;n+=P){let r={i0:n+1,i1:Math.min(e.pts.length-1,n+P),x0:1/0,x1:-1/0,z0:1/0,z1:-1/0};for(let t=n;t<=r.i1;t++){let n=e.pts[t];r.x0=Math.min(r.x0,n.x),r.x1=Math.max(r.x1,n.x),r.z0=Math.min(r.z0,n.z),r.z1=Math.max(r.z1,n.z)}t.push(r)}ee.set(e.pts,t)}return t}function ne(e,t){let n=1/0,r=0;for(let i of te(e)){let a=Math.max(i.x0-t.x,0,t.x-i.x1),o=Math.max(i.z0-t.z,0,t.z-i.z1);if(!(a*a+o*o>=n*n))for(let a=i.i0;a<=i.i1;a++){let i=e.pts[a-1],o=e.pts[a],s=o.x-i.x,c=o.z-i.z,l=Math.min(1,Math.max(0,((t.x-i.x)*s+(t.z-i.z)*c)/(s*s+c*c||1))),u=Math.hypot(i.x+s*l-t.x,i.z+c*l-t.z);u<n&&(n=u,r=i.s+(o.s-i.s)*l)}}return{s:r,d:n}}var re=new WeakMap;function ie(e,t){let n=re.get(e);if(!n){n=new Map;for(let t of e.segs.values()){let{pts:e}=M(t),r=e[0],i=e[e.length-1],a=e[1],o=e[e.length-2],s=(e,t)=>{let r=n.get(e);r?r.push(t):n.set(e,[t])};s(t.a,{seg:t,atA:!0,dx:r.tx,dz:r.tz,slope:(a.y-r.y)/(a.s-r.s)}),s(t.b,{seg:t,atA:!1,dx:-i.tx,dz:-i.tz,slope:(o.y-i.y)/(i.s-o.s)})}re.set(e,n)}return n.get(t)??[]}function ae(e,t){let n=[];if(e.minX>t.maxX||t.minX>e.maxX||e.minZ>t.maxZ||t.minZ>e.maxZ)return n;for(let r of te(e))for(let i of te(t))r.x0<=i.x1&&r.x1>=i.x0&&r.z0<=i.z1&&r.z1>=i.z0&&oe(e,t,r,i,n);return n}function oe(e,t,n,r,i){for(let a=n.i0;a<=n.i1;a++){let n=e.pts[a-1],o=e.pts[a],s=Math.min(n.x,o.x),c=Math.max(n.x,o.x),l=Math.min(n.z,o.z),u=Math.max(n.z,o.z);if(!(s>r.x1||c<r.x0||l>r.z1||u<r.z0))for(let e=r.i0;e<=r.i1;e++){let r=t.pts[e-1],a=t.pts[e];if(Math.min(r.x,a.x)>c||Math.max(r.x,a.x)<s||Math.min(r.z,a.z)>u||Math.max(r.z,a.z)<l)continue;let d=o.x-n.x,f=o.z-n.z,p=a.x-r.x,m=a.z-r.z,h=d*m-f*p;if(Math.abs(h)<1e-9)continue;let g=((r.x-n.x)*m-(r.z-n.z)*p)/h,_=((r.x-n.x)*f-(r.z-n.z)*d)/h;if(g<0||g>1||_<0||_>1)continue;let v=n.s+(o.s-n.s)*g,y=r.s+(a.s-r.s)*_;if(i.some(e=>Math.abs(e.sA-v)<.5&&Math.abs(e.sB-y)<.5))continue;let b=Math.abs(d*p+f*m)/(Math.hypot(d,f)*Math.hypot(p,m));i.push({sA:v,sB:y,x:n.x+d*g,z:n.z+f*g,angle:Math.acos(Math.min(1,b))*180/Math.PI})}}}var F=new WeakMap;function se(e,t){let n=M(e),r=M(t);if(n.minX>r.maxX||r.minX>n.maxX||n.minZ>r.maxZ||r.minZ>n.maxZ)return[];let i=F.get(e);i||F.set(e,i=new WeakMap);let a=i.get(t);return a||i.set(t,a=ae(n,r)),a}function ce(e,t){let n=new Map(e.segs);for(let e of t)n.delete(e);let r=new Set;for(let e of n.values())r.add(e.a),r.add(e.b);return{nodes:new Map([...e.nodes].filter(([e])=>r.has(e))),segs:n,nextId:e.nextId}}function le(e,t,n){let r=e.segs.get(t);return r?{...e,segs:new Map(e.segs).set(t,{...r,...n})}:e}function ue(e,t){let n=e.segs.get(t),r=new Set([t]);if(!n)return[];for(let t of[!0,!1]){let i=n,a=t;for(;;){let t=ie(e,a?i.a:i.b),n=t.find(e=>e.seg===i&&e.atA===a),o=n&&t.filter(e=>e.seg!==i&&T(e.seg.type)===T(i.type)&&e.dx*n.dx+e.dz*n.dz<-.8).sort((e,t)=>e.dx*n.dx+e.dz*n.dz-(t.dx*n.dx+t.dz*n.dz))[0];if(!o||r.has(o.seg.id))break;r.add(o.seg.id),i=o.seg,a=!o.atA}}return[...r]}function de(e,t,n){let r=e.nodes.get(t);return r?{...e,nodes:new Map(e.nodes).set(t,{...r,ctl:n})}:e}function fe(e,t,n){let r=e.heightAt(t,n);return r<.6?7:r+.3}function pe(e,t,n=[],r=[]){let i=e.pts.map(e=>{let r=t.heightAt(e.x,e.z);return r<.6?e.y>1?`bridge`:`tunnel`:n.some(t=>Math.abs(t.s-e.s)<=t.r)||e.y-r>3.2?`bridge`:r-e.y>8?`tunnel`:`open`}),a=[];e.pts.forEach((e,t)=>{let n=a[a.length-1];if(n&&n.kind===i[t])n.s1=e.s;else{let r=n?(n.s1+e.s)/2:0;n&&(n.s1=r),a.push({kind:i[t],s0:r,s1:e.s})}});for(let n of a)n.kind!==`tunnel`||n.s1-n.s0>45||n.s0<=0||n.s1>=e.length||r.some(e=>e>=n.s0&&e<=n.s1)||e.pts.every(e=>e.s<n.s0||e.s>n.s1||t.heightAt(e.x,e.z)-e.y<11&&t.heightAt(e.x,e.z)>.6)&&(n.kind=`open`);for(a=me(a);;){let e=-1;if(a.forEach((t,n)=>{t.s1-t.s0<14&&n>0&&n<a.length-1&&(e<0||t.s1-t.s0<a[e].s1-a[e].s0)&&(e=n)}),e<0)break;a[e].kind=a[e-1].kind,a=me(a)}return a}var me=e=>e.reduce((e,t)=>{let n=e[e.length-1];return n&&n.kind===t.kind?n.s1=t.s1:e.push({...t}),e},[]),he=new WeakMap,ge=new WeakMap;function _e(e,t){let n=ge.get(e);if(n)return n;let r=[...e.segs.values()],i=new Map,a=new Map;for(let e=0;e<r.length;e++)for(let n=e+1;n<r.length;n++){let o=M(r[e]),s=M(r[n]);for(let c of se(r[e],r[n])){let l=N(o,c.sA).y,u=N(s,c.sB).y;if(Math.abs(l-u)<3)continue;let[d,f,p,m]=l>u?[r[e],c.sA,r[n],c.sB]:[r[n],c.sB,r[e],c.sA],h=N(M(p),m);if(t.heightAt(h.x,h.z)-h.y>8){a.set(p.id,[...a.get(p.id)??[],m]);continue}let g=c.angle*Math.PI/180,_=(E(p.type)+3+E(d.type)*Math.abs(Math.cos(g)))/Math.max(.35,Math.sin(g)),v=i.get(d.id)??[];v.push({s:f,r:C(_,9,60)}),i.set(d.id,v)}}let o=new Map;for(let e of r){let n=i.get(e.id)??[],r=a.get(e.id)??[],s=`${n.map(e=>`${e.s.toFixed(1)}:${e.r.toFixed(1)}`).join()}|${r.map(e=>e.toFixed(1)).join()}`,c=he.get(e);c&&c.key===s||he.set(e,c={key:s,v:pe(M(e),t,n,r)}),o.set(e.id,c.v)}return ge.set(e,o),o}var ve=(e,t)=>(e.find(e=>t<=e.s1)??e[e.length-1])?.kind??`open`,ye=new WeakMap,be=3.2,xe=6.4,Se=1.2,I=14,Ce=e=>Math.max(1.5,Math.min(2.3,E(e)*.2)),we=new WeakMap;function Te(e,t){let n=we.get(e);if(n!==void 0)return n;let r=Math.cos(e.rot),i=Math.sin(e.rot);n=e.y;for(let a of[-.6,0,.6])for(let o of[-.6,0,.6])n=Math.max(n,t.heightAt(e.x+a*e.w*r+o*e.d*i,e.z-a*e.w*i+o*e.d*r));return n=Math.min(n,e.y+3),we.set(e,n),n}function L(e,t){let n=t-e.y+.18;return e.y+(e.kind===`shed`?Math.max(e.h,n+4):n+Math.max(1,Math.floor((e.h+.5-n)/be))*be)}var Ee=e=>e.y+e.h+(e.kind===`tower`?24:4.7),R=e=>e.w*e.d*Math.max(1,Math.round(e.h/be))*2500;function z(e,t,n){let r=Math.cos(e.rot),i=Math.sin(e.rot),a=t-e.x,o=n-e.z;return[a*r-o*i,a*i+o*r]}function et(e,t,n){let r=Math.min(e.w,e.d)/2,i=Math.max(e.w,e.d),a=Math.max(1,Math.ceil(i/(r*1.5))),o=r+n+1,s=[],c=i/2+o;for(let n of t){if(Math.abs(n.x-e.x)>c||Math.abs(n.z-e.z)>c)continue;let[t,l]=z(e,n.x,n.z);for(let c=0;c<a;c++){let u=a===1?0:(c/(a-1)*2-1)*(i/2-r);if((e.w>=e.d?Math.hypot(t-u,l):Math.hypot(t,l-u))<o){s.push(n);break}}}return s.length?{s0:s[0].s,s1:s[s.length-1].s,pts:s}:null}var tt=e=>Math.abs(e.reduce((t,n,r)=>{let i=e[(r+1)%e.length];return t+n[0]*i[1]-i[0]*n[1]},0))/2;function nt(e,t,n,r){let i=[];return e.forEach((a,o)=>{let s=e[(o+1)%e.length],c=a[0]*t+a[1]*n-r,l=s[0]*t+s[1]*n-r;if(c>=0&&i.push(a),c*l<0){let e=c/(c-l);i.push([a[0]+(s[0]-a[0])*e,a[1]+(s[1]-a[1])*e])}}),i.length>2&&tt(i)>1?i:[]}function rt(e,t,n,r){if(e.kind===`house`||e.kind===`shed`||e.kind===`barn`)return null;let i=E(r),a=Te(e,t),o=e.w/2,s=e.d/2,c=n.map(t=>({p:t,l:z(e,t.x,t.z)})).filter(({l:e})=>Math.abs(e[0])<o+4&&Math.abs(e[1])<s+4);if(c.length<2)return null;let l=c[0].l,u=c[c.length-1].l,d=Math.hypot(u[0]-l[0],u[1]-l[1]);if(d<3)return null;let f=-(u[1]-l[1])/d,p=(u[0]-l[0])/d,m=c.map(({l:e})=>e[0]*f+e[1]*p),h=Math.min(...m),g=Math.max(...m);if(g-h>5)return null;let _=(h+g)/2,v=i+.8+(g-h)/2,y=c.map(({p:e})=>e.y),b=Math.min(...y),x=Math.max(...y)+xe;if(b<a-1.2||L(e,a)-x-1.2<5.9)return null;let S=[[-o,-s],[o,-s],[o,s],[-o,s]],C=Math.abs(f)*o+Math.abs(p)*s,w=[nt(S,-f,-p,v-_),nt(S,f,p,v+_)];if((tt(w[0])+tt(w[1]))/(e.w*e.d)<.25)return null;for(let e of[0,1]){let t=C-v-(e?_:-_);if(t<1.6&&(w[e]=[]),t<-3)return null}if(!w[0].length&&!w[1].length)return null;let T=b-Ce(r)-.3;return{nx:f,nz:p,o:_,hw:v,y0:T-a>3.2?T:null,y1:x,sides:w}}var it=e=>e.kind!==`house`&&e.kind!==`shed`&&e.kind!==`barn`&&Math.min(e.w,e.d)>=9,at=(e,t,n)=>L(e,Te(e,t))+Ce(n)+.7;function ot(e,t,n,r){if(!it(e))return null;let i=L(e,Te(e,t)),a=Ce(r),o=[],s=-1/0;for(let t of n){let[n,r]=z(e,t.x,t.z);if(Math.abs(n)>e.w/2-1||Math.abs(r)>e.d/2-1)continue;let c=t.y-a;if(c<i+.35||c>i+I)return null;if(t.s-s<6)continue;s=t.s;let l=Math.cos(e.rot),u=Math.sin(e.rot);o.push({x:n,z:r,y:c,tx:t.tx*l-t.tz*u,tz:t.tx*u+t.tz*l})}return o.length?{half:E(r),at:o}:null}function st(e){let t=e.flat();if(e.length<2)return t;let n=-1,r=1,i=0;for(let e of t)for(let a of t){let t=Math.hypot(a.x-e.x,a.z-e.z);t>n&&(n=t,r=a.x-e.x,i=a.z-e.z)}return t.sort((e,t)=>(e.x-t.x)*r+(e.z-t.z)*i)}var ct=(e,t,n,r)=>t.some(t=>{let[i,a]=function(e,t,n){let r=ve(t,e.s);return r===`bridge`?[e.y-2,e.y+5]:r===`tunnel`?[e.y-1.5,e.y+6]:[e.y-60,Math.max(e.y,n.heightAt(e.x,e.z))+5]}(t,n,r);return a>e.y-4&&i<Ee(e)+1}),lt={highway:5,avenue:4,street:3,oneway:3,ramp:2,lane:1},ut=3.2,dt=4.5;function ft(e){let t=(t,n)=>Array.from({length:w[e].lanes/2},(e,r)=>-t-r*n).reverse();switch(T(e)){case`lane`:return[-1.4];case`street`:return[-1.875];case`oneway`:return[-1.75,1.75];case`avenue`:return t(2.95,x);case`highway`:return t(3.6,S);case`ramp`:return[0]}}var pt=(e,t)=>{let n=t-e;return n<=0?n+Math.PI*2:n},mt=(e,t)=>Math.asin(Math.min(.9,Math.abs(ft(e.arm.seg.type)[0])/t))+6.5/t;function ht(e,t,n){if(n.length<3)return{why:`A roundabout needs three roads or more.`};let r=Math.max(15,Math.max(...n.map(e=>e.c))+11.5),i=0;for(let e=r;e<=r+12&&!i;e++)n.every((t,r)=>{let i=n[(r+1)%n.length];return pt(t.ang,i.ang)>mt(t,e)+mt(i,e)+5/e})&&(i=e);if(!i)return{why:`These roads meet too close together for a roundabout.`};let a=i+ut,o=a+dt;for(let e of n)if(M(e.arm.seg).length*.45<o)return{why:`A road here is too short for a roundabout.`};let s=new Set(n.map(e=>e.arm.seg));for(let n of e.segs.values()){if(s.has(n))continue;let e=M(n),r=a+2+E(n.type);if(t.x<e.minX-r||t.x>e.maxX+r||t.z<e.minZ-r||t.z>e.maxZ+r)continue;let i=ne(e,t);if(i.d<r&&Math.abs(N(e,i.s).y-t.y)<5)return{why:`Another road is in the way of a roundabout.`}}return{r:i}}var gt=new WeakMap;function _t(e,t){let n=gt.get(e);n||gt.set(e,n=new Map);let r=n.get(t.id);return r||n.set(t.id,r=function(e,t){let n=vt(e,t.id);if(n.length<2)return{node:t,arms:n,plain:!0,ring:null};if(n.length===2){let[e,r]=n;if(e.arm.seg.type===r.arm.seg.type&&e.arm.dx*r.arm.dx+e.arm.dz*r.arm.dz<-.998)return{node:t,arms:n,plain:!0,ring:null}}if(t.ctl?.kind===`roundabout`){let r=ht(e,t,n);if(`r`in r){let e=r.r+ut;for(let t of n)t.trim=e+dt;let i=n.map(e=>{let t=M(e.arm.seg);return N(t,e.arm.atA?e.trim:t.length-e.trim).y});return{node:t,arms:n,plain:!1,ring:{r:r.r,inner:r.r-ut,outer:e,y:e=>{for(let t=0;t<n.length;t++){let r=(t+1)%n.length,a=pt(n[t].ang,n[r].ang),o=((e-n[t].ang)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);if(o<=a){let e=o/a,n=e*e*(3-2*e);return i[t]+(i[r]-i[t])*n}}return i[0]}}}}}if(n.length===2){let[e,r]=n,i=w[e.arm.seg.type],a=w[r.arm.seg.type];if(i.median&&i.kind===a.kind&&e.arm.dx*r.arm.dx+e.arm.dz*r.arm.dz<-.9){for(let e of n)e.trim=Math.min(2+Math.abs(i.lanes-a.lanes)*5,M(e.arm.seg).length*.42);return{node:t,arms:n,plain:!1,ring:null,through:{a:e,b:r,sides:[]}}}}n.forEach((e,t)=>{let r=n[(t+1)%n.length],i=pt(e.ang,r.ang),a=n.length===2?2:Math.min(7,2.5+(e.c+r.c)*.22);if(i<Math.PI*.97){let t=Math.sin(i),n=Math.cos(i);e.trim=Math.max(e.trim,(r.w+e.w*n)/t+a),r.trim=Math.max(r.trim,(e.w+r.w*n)/t+a)}else e.trim=Math.max(e.trim,a),r.trim=Math.max(r.trim,a)});let r=(e,t,n)=>{let r=M(e.arm.seg),i=e.arm.atA?1:-1,a=Math.min(r.length*.42,e.trim+45),o=M(n.arm.seg);for(;e.trim<a;e.trim++){let a=N(r,e.arm.atA?e.trim:r.length-e.trim),s=t*i*e.w;if(ne(o,{x:a.x-a.tz*s,z:a.z+a.tx*s}).d>n.w+.6)break}};n.length>2&&n.forEach((e,t)=>{let i=n[(t+1)%n.length];pt(e.ang,i.ang)<Math.PI*.97&&(r(e,1,i),r(i,-1,e))});for(let e of n)e.trim=Math.min(e.trim,M(e.arm.seg).length*.42);let i={node:t,arms:n,plain:!1,ring:null};return i.through=function(e){if(e.node.ctl?.kind===`merge`){let t=bt(e.arms);if(t)return t}let t=e.arms.filter(e=>T(e.arm.seg.type)===`highway`),[n,r]=t;return t.length!==2||!n||!r||e.arms.length>4||n.arm.dx*r.arm.dx+n.arm.dz*r.arm.dz>-.9||Tt(e)!==`giveway`?null:yt(e.arms,n,r)}(i),i}(e,t)),r}var vt=(e,t)=>ie(e,t).map(e=>({arm:e,ang:Math.atan2(e.dz,e.dx),trim:0,c:w[e.seg.type].carriage/2,w:E(e.seg.type)})).sort((e,t)=>e.ang-t.ang);function yt(e,t,n){let r=e.filter(e=>e!==t&&e!==n),i=e.length;return i>4||r.length===2&&(e.indexOf(n)-e.indexOf(t)+i)%i!==2?null:{a:t,b:n,sides:r}}function bt(e){if(e.length<3)return null;let t=-1/0,n=null;for(let r of e)for(let i of e){let a=r.arm.dx*i.arm.dx+r.arm.dz*i.arm.dz,o=Ct(r)*2-a;if(r.arm.seg.id>=i.arm.seg.id||T(r.arm.seg.type)!==T(i.arm.seg.type)||a>-.9||o<=t||w[r.arm.seg.type].oneWay&&r.arm.atA===i.arm.atA)continue;let s=yt(e,r,i);s&&(t=o,n=s)}return n}var xt=e=>!!e.through&&e.node.ctl?.kind===`merge`&&e.through.sides.length>0;function St(e,t,n){let r=e=>e.arm.seg.type===`ramp`;if(!e.through||t===n)return!0;let i=e.through.sides.includes(t)||e.through.sides.includes(n);return!(r(t)||r(n))&&!(xt(e)&&i)?!0:e.through.sides.includes(t)&&e.through.sides.includes(n)?!1:xt(e)&&w[e.through.a.arm.seg.type].oneWay?!0:-t.arm.dx*n.arm.dz+t.arm.dz*n.arm.dx<0}var Ct=e=>lt[T(e.arm.seg.type)];function wt(e){let t=-1/0,n=null;for(let r=0;r<e.length;r++)for(let i=r+1;i<e.length;i++){let a=e[r],o=e[i],s=(Ct(a)+Ct(o))*2-(a.arm.dx*o.arm.dx+a.arm.dz*o.arm.dz)*2.5;s>t&&(t=s,n=[a,o])}return n}function Tt(e){if(e.arms.length<3)return`none`;if(e.ring)return`roundabout`;let t=e.node.ctl?.kind??`auto`;return t===`signals`||t===`auto`&&e.arms.filter(e=>Ct(e)>=4).length>=3?`signals`:`giveway`}function Et(e){let t=e.arms.filter(e=>!(w[e.arm.seg.type].oneWay&&e.arm.atA));if(e.node.ctl?.split)return t.map(e=>[e]);let n=[...t],r=[];for(;n.length;){let e=wt(n);if(e&&e[0].arm.dx*e[1].arm.dx+e[0].arm.dz*e[1].arm.dz<-.6){r.push([...e]);for(let t of e)n.splice(n.indexOf(t),1)}else{let e=n.findIndex(e=>!n.some(t=>t!==e&&e.arm.dx*t.arm.dx+e.arm.dz*t.arm.dz<-.6));r.push(n.splice(Math.max(0,e),1))}}return r}var en=(e,t)=>e.node.ctl?.green?.[t]??20,tn=(e,t,n)=>e.node.ctl?.ban?.includes(`${t}>${n}`)??!1,nn=e=>String.fromCharCode(65+e),rn=2.1,an=2.65;function on(e,t,n,r){let i=[0];for(let t=1;t<e.length;t++)i.push(i[t-1]+Math.hypot(e[t]-e[t-1],n[t]-n[t-1]));let a=i[i.length-1],o=Math.max(1,Math.ceil(a/r)),s=new Float32Array((o+1)*5),c=new Float32Array(o+1).fill(99);for(let r=0,c=1;r<=o;r++){let l=a*r/o;for(;c<i.length-1&&i[c]<l;)c++;let u=i[c]-i[c-1],d=u>0?Math.min(1,(l-i[c-1])/u):0;s[r*5]=e[c-1]+(e[c]-e[c-1])*d,s[r*5+1]=t[c-1]+(t[c]-t[c-1])*d,s[r*5+2]=n[c-1]+(n[c]-n[c-1])*d}for(let e=0;e<=o;e++){let t=Math.max(0,e-1),n=Math.min(o,e+1),r=s[n*5]-s[t*5],i=s[n*5+2]-s[t*5+2],a=Math.hypot(r,i)||1;s[e*5+3]=r/a,s[e*5+4]=i/a}let l=a/o;for(let e=0;e<=o;e++){let t=Math.max(0,e-1)*5,n=Math.min(o,e+1)*5,r=Math.abs(Math.atan2(s[t+3]*s[n+4]-s[t+4]*s[n+3],s[t+3]*s[n+3]+s[t+4]*s[n+4]))/Math.max(.5,(n-t)/5*l);r>1e-4&&(c[e]=Math.max(1.6,Math.sqrt(rn/r)))}for(let e=o-1;e>=0;e--)c[e]=Math.min(c[e],Math.sqrt(c[e+1]**2+3.2*l));return{length:a,n:o,step:l,p:s,cap:c}}var sn=(e,t)=>e.cap[Math.max(0,Math.min(e.n,Math.round(t/(e.step||1))))],cn=(e,t,n,r)=>!e||r-n<52?null:Math.min(r-24,Math.max(n+24,e.at*t)),ln=e=>{let{gate:t,fwd:n,s0:r,s1:i,length:a}=e.link;return t===null?null:(n?t-r:i-t)/a*e.length},un=new WeakMap;function dn(e,t,n,r){let i=un.get(e.c);i||un.set(e.c,i=new Map);let a=`${e.id}|${e.type}|${e.a}|${e.b}|${t}|${n.toFixed(2)}|${r.toFixed(2)}`,o=i.get(a);if(o&&o.seg.ys===e.ys)return o.seg!==e&&(o.seg=e,o.gate=cn(e.toll,M(e).length,o.s0,o.s1)),o;let s=M(e),c=w[e.type],l=s.length,u=[N(s,n),...s.pts.filter(e=>e.s>n+.3&&e.s<l-r-.3),N(s,l-r)];t||u.reverse();let d=t?1:-1,f=[],p={id:`${e.id}${t?`+`:`-`}`,seg:e,fwd:t,from:t?e.a:e.b,to:t?e.b:e.a,lanes:f,length:l-n-r,speed:c.speed/3.6,s0:n,s1:l-r,next:[],alive:!0,gate:cn(e.toll,l,n,l-r),ease:1,count:0,sum:0,mark:0,g:0,prev:null,done:!1};return ft(e.type).forEach((e,t)=>{let n=on(u.map(t=>t.x-t.tz*d*e),u.map(e=>e.y),u.map(t=>t.z+t.tx*d*e),2);f.push({...n,kind:`lane`,link:p,index:t,stop:Math.max(n.length*.45,n.length-5.3),vehs:[],ghosts:[],coming:[],turns:[]})}),i.set(a,p),p}var fn=e=>({x:e.p[0],y:e.p[1],z:e.p[2],tx:e.p[3],tz:e.p[4]}),pn=e=>{let t=e.n*5;return{x:e.p[t],y:e.p[t+1],z:e.p[t+2],tx:e.p[t+3],tz:e.p[t+4]}};function mn(e,t,n,r,i,a=.4){let o=Math.hypot(t.x-e.x,t.z-e.z)*(e.tx*t.tx+e.tz*t.tz>.9?.34:a);for(let a=+!!n.length;a<=i;a++){let s=a/i,c=1-s,l=c*c*c,u=3*c*c*s,d=3*c*s*s,f=s*s*s;n.push(l*e.x+u*(e.x+e.tx*o)+d*(t.x-t.tx*o)+f*t.x),r.push(l*e.z+u*(e.z+e.tz*o)+d*(t.z-t.tz*o)+f*t.z)}}function hn(e,t,n,r,i){let a=pn(t),o=fn(n),s=[],c=[],{node:l,ring:u}=e;if(u){let e=e=>({x:l.x+Math.cos(e)*u.r,y:0,z:l.z+Math.sin(e)*u.r,tx:-Math.sin(e),tz:Math.cos(e)}),t=r.ang+mt(r,u.r),n=i.ang-mt(i,u.r);for(;n<=t;)n+=Math.PI*2;mn(a,e(t),s,c,10,.38);let d=Math.max(2,Math.ceil((n-t)*u.r/1.2));for(let r=1;r<=d;r++){let i=e(t+(n-t)*r/d);s.push(i.x),c.push(i.z)}return mn(e(n),o,s,c,10,.38),on(s,s.map((e,t)=>{let n=Math.hypot(e-l.x,c[t]-l.z),i=u.y(Math.atan2(c[t]-l.z,e-l.x));return i+((t<s.length/2?a.y:o.y)-i)*Math.min(1,Math.max(0,(n-u.r)/Math.max(1,r.trim-u.r)))}),c,.8)}if(r===i){let e=(a.x+o.x)/2,t=(a.z+o.z)/2,n=Math.hypot(o.x-a.x,o.z-a.z)/2,r=(a.x-e)/(n||1),i=(a.z-t)/(n||1);for(let o=0;o<=12;o++){let l=Math.PI*o/12;s.push(e+r*Math.cos(l)*n+a.tx*Math.sin(l)*n),c.push(t+i*Math.cos(l)*n+a.tz*Math.sin(l)*n)}return on(s,s.map(()=>a.y),c,.6)}mn(a,o,s,c,14,.46);let d=Math.max(1,r.trim,i.trim);return on(s,s.map((e,t)=>{let n=a.y+(o.y-a.y)*t/14,r=Math.max(0,1-Math.hypot(e-l.x,c[t]-l.z)/d);return n+(l.y-n)*r}),c,.8)}function gn(e,t){let n=e=>e.from.link.seg===e.to.link.seg&&!e.at.j.ring?.8:e.speed<5.6?.2:0,r=(an+n(e)+n(t))**2,i=[],a=[],o=n=>{let{a0:r,a1:a,b0:o,b1:s,off:c,sameStart:l}=n;i.push({a0:Math.max(0,r-e.step*.5),a1:Math.min(e.length,a+e.step*.5),b0:Math.max(0,o-t.step*.5),b1:Math.min(t.length,s+t.step*.5),follow:l||n.dot>.8,sameStart:l,off:c})};for(let n=0;n<=e.n;n++){let i=e.p[n*5],s=e.p[n*5+2],c=n*e.step,l=[];for(let o=0;o<=t.n;o++){let u=1/0,d=-1,f=o;for(;o<=t.n;o++){let e=(t.p[o*5]-i)**2+(t.p[o*5+2]-s)**2;if(e>=r)break;e<u&&(u=e,d=o)}if(d<0)continue;let p=f*t.step,m=(o-1)*t.step,h=e.p[n*5+3]*t.p[d*5+3]+e.p[n*5+4]*t.p[d*5+4],g=d*t.step-c,_=a.find(e=>p<=e.hi+3&&m>=e.lo-3);_?(a.splice(a.indexOf(_),1),_.a1=c,_.b0=Math.min(_.b0,p),_.b1=Math.max(_.b1,m),_.lo=p,_.hi=m,_.dot=h,u<=_.best&&(_.best=u,_.off=g),l.push(_)):l.push({a0:c,a1:c,b0:p,b1:m,lo:p,hi:m,dot:h,best:u,off:g,follow:!1,sameStart:n===0&&e.from===t.from&&f===0})}a.forEach(o),a=l}return a.forEach(o),i}var _n=(e,t,n,r)=>e*r-t*n,vn=(e,t,n)=>t>1&&n>1?Math.max(0,e+n-t):Math.min(e,n-1);function yn(e,t,n){let{j:r}=e,i=r.ring||r.arms.length<3?null:r.through?[r.through.a,r.through.b]:wt(r.arms),a=0;for(let[o,s]of t){let t=o.arm.seg.id,c=[...n].filter(([e])=>(e!==o||!!r.ring)&&St(r,o,e)&&!tn(r,t,e.arm.seg.id));c.length||(c=[...n].filter(([e])=>e===o||!tn(r,t,e.arm.seg.id)));let l=-o.arm.dx,u=-o.arm.dz,d=c.map(([e,t])=>({B:e,link:t,bend:e===o?Math.PI*.99:Math.atan2(_n(l,u,e.arm.dx,e.arm.dz),l*e.arm.dx+u*e.arm.dz)})).sort((e,t)=>e.bend-t.bend);if(!d.length)continue;let f=d.reduce((e,t)=>Math.abs(t.bend)<Math.abs(e.bend)?t:e),p=Math.abs(f.bend)<.9&&!(r.through&&(r.through.sides.includes(o)||r.through.sides.includes(f.B))),m=s.lanes.length-1,h=(e,t)=>m===0||!!r.ring||t===f&&p||(t.bend<0?e.index===0:e.index===m);for(let t of s.lanes){let n=d.filter(e=>h(t,e));n.length||(n=d);for(let c of n){let n=c.link.lanes.length,l=c===f&&p,u=c.link.lanes[l?vn(t.index,m+1,n):r.ring||c.bend<0?0:n-1],d=hn(r,t,u,o,c.B),h=!i||i.includes(o),g=l||c.bend<0,_=99;for(let e of d.cap)_=Math.min(_,e);let v={...d,kind:`turn`,at:e,from:t,to:u,speed:_,free:!1,rank:0,easy:g,main:h,zones:new Map,id:a++,bearing:c.bend,vehs:[]};t.turns.push(v),e.turns.push(v),s.next.some(e=>e.link===c.link)||s.next.push({link:c.link,cost:0})}}}for(let t of e.turns)for(let n of e.turns)if(t!==n){let e=gn(t,n);e.length&&t.zones.set(n,e)}for(let t of e.turns)t.free=t.zones.size===0}var bn=class{links=new Map;crosses=new Map;version=0;update(e){this.version++;let t=new Map,n=new Map,r=(e,t,r)=>n.get(e).arms.find(e=>e.arm.seg===t&&e.arm.atA===r)?.trim??0;for(let t of e.nodes.values())n.set(t.id,_t(e,t));for(let n of e.segs.values()){let e=r(n.a,n,!0),i=r(n.b,n,!1);for(let r of w[n.type].oneWay?[!0]:[!0,!1]){let a=dn(n,r,e,i);t.set(a.id,a)}}for(let e of this.links.values())t.get(e.id)!==e&&this.drop(e);for(let e of t.values())e.alive=!0;this.links=t;let i=new Map;for(let[e,r]of n){let n=new Map,a=new Map;for(let e of r.arms){let r=t.get(`${e.arm.seg.id}+`),i=t.get(`${e.arm.seg.id}-`),o=e.arm.atA?i:r,s=e.arm.atA?r:i;o&&n.set(e,o),s&&a.set(e,s)}let o=[...n.values(),...a.values(),+!!r.ring,+!!r.through,+!!xt(r),(r.node.ctl?.ban??[]).join()],s=this.crosses.get(e),c;if(s&&s.geo.length===o.length&&s.geo.every((e,t)=>e===o[t]))c=s;else{if(s)for(let e of s.turns)e.vehs.length=0;for(let e of n.values()){e.next=[];for(let t of e.lanes)t.turns=[]}c={node:e,x:0,y:0,z:0,j:r,inbound:[...n.values()],turns:[],claims:[],control:Tt(r),phases:[],green:[],phase:0,clock:e*7%15,light:`green`,geo:o},yn(c,n,a)}this.settle(c,r),i.set(e,c)}this.crosses=i}drop(e){e.alive=!1,e.next=[],e.ease=1;for(let t of e.lanes)t.vehs=[],t.ghosts=[],t.coming=[],t.turns=[]}settle(e,t){e.j=t,e.x=t.node.x,e.y=t.node.y,e.z=t.node.z,e.control=Tt(t);for(let t of e.turns)t.rank=e.control===`roundabout`?1:(e.control===`signals`||t.main?2:0)+ +!!t.easy;let n=e.control===`signals`?Et(t):[];e.phases=n.map(e=>new Set(e.map(e=>e.arm.seg))),e.green=n.map((e,n)=>t.node.ctl?.green?.[n]??20),e.phase>=n.length&&(e.phase=0,e.clock=0,e.light=`red`);let r=e.green.reduce((e,t)=>e+t+5,0);for(let t of e.inbound){let n=e.phases.findIndex(e=>e.has(t.seg)),i=n<0?0:r-e.green[n],a=e.control===`signals`?i*i/(2*(r||1)):e.control===`roundabout`?2.5:0;for(let n of t.next){let r=e.turns.find(e=>e.from.link===t&&e.to.link===n.link);n.cost=a+r.length/Math.min(r.speed,t.speed)+(e.control===`giveway`?(3-r.rank)*2:r.rank<3&&e.control===`signals`?4:0)+(n.link.seg===t.seg?15:0)}}}};function xn(e,t){return e.control===`signals`?e.phases[e.phase]?.has(t)?e.light:`red`:`green`}var Sn=3e3,Cn=2980,wn=e=>({...e,x:C(e.x,-2980,Cn),z:C(e.z,-2980,Cn)});function Tn(e,t,n){let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,0x55fdc781);return(((r=Math.imul(r^r>>>13,0x4bf19f61))^r>>>16)>>>0)/4294967296}function En(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*a*(a*(a*6-15)+10),c=o*o*o*(o*(o*6-15)+10);return b(b(Tn(r,i,n),Tn(r+1,i,n),s),b(Tn(r,i+1,n),Tn(r+1,i+1,n),s),c)}function er(e,t,n,r){let i=.5,a=0,o=0;for(let s=0;s<r;s++)a+=i*En(e,t,n+s*17),o+=i,i*=.5,e=e*2.03+11.3,t=t*2.03-7.1;return a/o}function tr(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}var nr=class{seed;constructor(e){this.seed=e}riverZ(e){return 420+330*Math.sin(e/830+.6)+130*Math.sin(e/370+2.1)}riverIn(e,t,n){if(e-n/2>2600)return!1;for(let r=0;r<=16;r++)if(Math.abs(this.riverZ(C(e+(r/16-.5)*n,-9e3,2600))-t)<n/2+n/16+100)return!0;return!1}coastX(e){return 2050+210*Math.sin(e/900+1.2)+260*(En(e/420,3.7,this.seed+5)-.5)}heightAt(e,t,n=0){let r=this.seed,i=7.5+5*er(e/620,t/620,r,2),a=va(-500,-2900,e+700*(En(e/1500,t/1500,r+31)-.5))+.75*va(-900,-2900,t+700*(En(e/1300,t/1300,r+47)-.5)),o=i;if(a>0){let n=er(e/900,t/900,r+71,5),i=1+2.6*va(3200,9500,Math.max(-e,-t));o+=C(a,0,1.3)*C((n-.22)*1.5,0,1.4)**1.5*230*i}let s=C(e,-9e3,2600),c=330/830*Math.cos(s/830+.6)+130/370*Math.cos(s/370+2.1),l=Math.abs(t-this.riverZ(s))/Math.sqrt(1+c*c),u=Math.max(n,b(38,95,va(-2500,2200,e)));l<u+420&&(o=b(Math.min(o,6.5+9e-4*l*l),o,va(u+120,u+420,l)),o=b(-5.5,o,va(u*.72,u+26,l)));let d=e-this.coastX(t);if(d>-330){let n=-d*.028,i=Math.max(-26,-d*.05);if(o=d>0?Math.min(o,i):b(o,Math.min(o,n),va(-330,-110,d)),d>1400){let n=er(e/1500,t/1500,r+91,4);o=Math.max(o,-26+va(1400,3200,d)*((n-.6)*420+26))}}return o}},rr=6.5,ir=10;function ar(e,t){let n=e.pts,r=0,i=n.length-1;for(;i-r>1;){let e=r+i>>1;n[e].s<=t?r=e:i=e}let a=n[r],o=n[i],s=Math.min(1,Math.max(0,(t-a.s)/(o.s-a.s||1)));return{x:a.x+(o.x-a.x)*s,y:a.y+(o.y-a.y)*s,z:a.z+(o.z-a.z)*s,s:t,tx:o.tx*s+a.tx*(1-s),tz:o.tz*s+a.tz*(1-s)}}function or(e,t,n){if(!t)return;if(t.kind===`node`)return e.nodes.has(t.id)?{node:t.id}:void 0;let r=e.segs.get(t.id);if(!r)return;let i=M(r),{s:a}=ne(i,n);return a<ir?{node:r.a}:a>i.length-ir?{node:r.b}:{seg:r.id,s:a}}var sr=(e,t)=>`node`in t?e.nodes.get(t.node).y:N(M(e.segs.get(t.seg)),t.s).y,cr=(e,t)=>!!e&&(`node`in e?t.a===e.node||t.b===e.node:e.seg===t.id);function lr(e,t,n){if(!t||!(`node`in t))return;let r=ie(e,t.node);return r.length===1?-r[0].slope*n:void 0}function ur(e,t,n,r=[]){let i=w[n.type],a=E(n.type),{path:o,joints:s}=function(e){let t=[],n=[0],r=0,i=1/0,a=-1/0,o=1/0,s=-1/0;return e.forEach((e,c)=>{let l=A(e,[0,0]);for(let e of c?l.pts.slice(1):l.pts)t.push({...e,s:e.s+r});r+=l.length,n.push(r),i=Math.min(i,l.minX),a=Math.max(a,l.maxX),o=Math.min(o,l.minZ),s=Math.max(s,l.maxZ)}),{path:{pts:t,length:r,minX:i,maxX:a,minZ:o,maxZ:s},joints:n}}(n.curves),c=o.length,l=o.pts[0],u=o.pts[o.pts.length-1],d=[],p=or(e,n.start.snap,l),m=or(e,n.end.snap,u),h=function(e,t,n,r){let i=[],a=new Set,o=t.length;n&&`node`in n&&a.add(n.node),r&&`node`in r&&a.add(r.node);let s=n=>{if(a.has(n))return;a.add(n);let r=e.nodes.get(n),{s:o}=ne(t,r),s=ar(t,o),c=90;for(let t of ie(e,n))c=Math.min(c,Math.acos(Math.min(1,Math.abs(t.dx*s.tx+t.dz*s.tz)))*180/Math.PI);i.push({s:o,x:r.x,z:r.z,y:r.y,target:{node:n},angle:c,action:`join`})};for(let a of e.segs.values()){let e=M(a);for(let c of ae(t,e))c.sA<14&&cr(n,a)||c.sA>o-14&&cr(r,a)||(c.sB<ir?s(a.a):c.sB>e.length-ir?s(a.b):i.push({s:c.sA,x:c.x,z:c.z,y:N(e,c.sB).y,target:{seg:a.id,s:c.sB},angle:c.angle,action:`join`}))}for(let n of e.nodes.values())a.has(n.id)||n.x<t.minX-8||n.x>t.maxX+8||n.z<t.minZ-8||n.z>t.maxZ+8||ne(t,n).d<8&&s(n.id);return i.sort((e,t)=>e.s-t.s)}(e,o,p,m),g=function(e,t,n){let r=e.length,i=Array(r),a=Array(r);for(let n=0;n<r;n++){let r=t.heightAt(e[n].x,e[n].z);a[n]=r<.6,i[n]=a[n]?7:r+.3}let o=(t,r)=>Math.abs(e[t].s-e[r].s)*n;for(let e=1,t=-1/0;e<r;e++)t=a[e]?7:t-o(e,e-1),i[e]=Math.max(i[e],t);for(let e=r-2,t=-1/0;e>=0;e--)t=a[e]?7:t-o(e,e+1),i[e]=Math.max(i[e],t);for(let e=1;e<r;e++)i[e]=Math.min(i[e],i[e-1]+o(e,e-1));for(let e=r-2;e>=0;e--)i[e]=Math.min(i[e],i[e+1]+o(e,e+1));for(let e=0;e<r;e++)a[e]&&(i[e]=Math.max(i[e],7));for(let e=1;e<r;e++)i[e]=Math.max(i[e],i[e-1]-o(e,e-1));for(let e=r-2;e>=0;e--)i[e]=Math.max(i[e],i[e+1]-o(e,e+1));let s=i;for(let e=0;e<3;e++){let e=s;s=e.map((t,n)=>{let i=Math.min(4,n,r-1-n),a=0;for(let t=n-i;t<=n+i;t++)a+=e[t];return a/(2*i+1)})}return s}(o.pts,t,i.maxGrade*.8),_=e=>{let t=o.pts,n=0,r=t.length-1;for(;r-n>1;){let i=n+r>>1;t[i].s<=e?n=i:r=i}return g[n]+(g[r]-g[n])*Math.min(1,Math.max(0,(e-t[n].s)/(t[r].s-t[n].s||1)))},v=p?sr(e,p):fe(t,l.x,l.z)+n.start.h,y=m?sr(e,m):fe(t,u.x,u.z)+n.end.h,b=v-g[0],x=y-g[g.length-1],S=Math.abs(b)>2.5&&Math.abs(x)>2.5&&b*x>0,C=S?()=>0:_,T=[{s:0,y:v,slope:lr(e,p,1)},{s:c,y,slope:lr(e,m,-1)}],O=e=>{let t=[T[0],...e.filter(e=>e.s>1&&e.s<c-1),T[1]].map(e=>({...e,y:e.y-C(e.s)})),n=S?t:function(e,t){let n=[];return e.forEach((r,i)=>{let a=Math.abs(r.y)*1.5/(t*.85),o=e[i-1],s=e[i+1];if(Math.abs(r.y)>1.5&&o){let e=r.s-a;e>o.s+Math.abs(o.y)*1.5/(t*.85)+5&&n.push({s:e,y:0})}if(n.push(r),Math.abs(r.y)>1.5&&s){let e=r.s+a;e<s.s-Math.abs(s.y)*1.5/(t*.85)-5&&n.push({s:e,y:0})}}),n.sort((e,t)=>e.s-t.s).filter((e,t,n)=>t===0||e.s-n[t-1].s>.01)}(t,i.maxGrade);return e=>C(e)+function(e,t){let n=e.length;if(n===0)return 0;if(n===1||t<=e[0].s)return e[0].y;if(t>=e[n-1].s)return e[n-1].y;let r=0;for(;r<n-2&&t>e[r+1].s;)r++;let i=e[r],a=e[r+1],o=a.s-i.s,s=(a.y-i.y)/o,c=t=>{let r=e[t],i=r.slope;if(i===void 0){if(t===0||t===n-1)return 0;let a=(r.y-e[t-1].y)/(r.s-e[t-1].s),o=(e[t+1].y-r.y)/(e[t+1].s-r.s);i=a*o<=0?0:2*a*o/(a+o)}return i},l=e=>s===0||e/s<0?0:Math.abs(e)>3*Math.abs(s)?3*s:e,u=l(c(r))*o,d=l(c(r+1))*o,f=(t-i.s)/o,p=f*f,m=p*f;return(2*m-3*p+1)*i.y+(m-2*p+f)*u+(3*p-2*m)*a.y+(m-p)*d}(n,e)},k=[];if(n.midH!==null){let e=ar(o,c/2);k.push({s:c/2,y:fe(t,e.x,e.z)+n.midH})}let j=O(k),P=[],ee=[],te=new Map;for(let e of r){let t=Math.hypot(e.w,e.d)/2+a+1;if(e.x<o.minX-t||e.x>o.maxX+t||e.z<o.minZ-t||e.z>o.maxZ+t)continue;let n=et(e,o.pts,a);n?(P.push({b:e,s0:n.s0,s1:n.s1}),te.set(e,n.pts)):et(e,o.pts,a+1.5)&&ee.push(e)}P.sort((e,t)=>e.s0-t.s0);let re=new Map;for(let t of[p,m])if(t)for(let n of`node`in t?ie(e,t.node).map(e=>e.seg):[e.segs.get(t.seg)])for(let e of n.keep??[])re.set(e.id,e.how);let oe=new Set([...e.segs.values()].flatMap(e=>(e.keep??[]).filter(e=>e.how===`through`&&!re.has(e.id)).map(e=>e.id))),F=(e,t)=>te.get(e).map(e=>({...e,y:t(e.s)})),se=(e,r)=>!oe.has(e.id)&&rt(e,t,F(e,r),n.type)!==null,ce=j,le=P.length?pe({...o,pts:o.pts.map(e=>({...e,y:ce(e.s)}))},t):[],ue=P.filter(({b:e})=>ct(e,F(e,ce),le,t)),de=[],me=[],he=P.filter(({b:e})=>it(e));(ue.length||n.meet&&n.meet!==`clear`&&P.length)&&(me.push(`clear`),P.some(({b:e})=>se(e,ce))&&me.push(`through`),he.length&&me.push(`roof`),me.push(`over`,`under`));let ge=n.meet&&me.includes(n.meet)?n.meet:me.includes(`through`)?`through`:`clear`;if(ge===`roof`||ge===`over`||ge===`under`){let e=ge!==`under`,r=ge===`roof`?he:P,a=r.map(({b:r})=>ge===`roof`?at(r,t,n.type):e?Ee(r)+3.4:Math.min(r.y,Te(r,t))-10.6),o=t=>{if(ge!==`roof`)return(e?Math.max:Math.min)(...t.map(e=>a[e]));let n=-1,i=a[t[0]];for(let e of new Set(t.map(e=>a[e]))){let o=t.reduce((t,n)=>{let{b:i}=r[n],o=e-a[n];return t+(r[n].s1-r[n].s0+6)*(o>-.01&&o<13?1:o>0?.3:se(i,()=>e)?.2:0)},0);o>n+.01&&(n=o,i=e)}return i},s=[];r.forEach((e,t)=>{let n={s0:e.s0,s1:e.s1,all:[t],y:a[t]};for(let e=s[s.length-1];e&&n.s0-e.s1<Math.max(40,Math.abs(n.y-e.y)*1.5/(i.maxGrade*.85)+10);e=s[s.length-1]){s.pop();let t=[...e.all,...n.all];n={s0:e.s0,s1:Math.max(e.s1,n.s1),all:t,y:o(t)}}s.push(n)});let l=[];for(let{s0:e,s1:t,y:n}of s){let r=(e,t)=>{t>Math.max(2,Math.abs(n-e.y)*.5/i.maxGrade)||(e.y=n,t>2&&de.push(e))};p||r(T[0],e),m||r(T[1],c-t);let a=Math.max(e-5,1.5),o=Math.min(Math.max(t+5,a+1),c-1.5),s=Math.max(1,Math.ceil((o-a)/10));if(o>a)for(let e=0;e<=s;e++)l.push({s:a+(o-a)*e/s,y:n})}k=[...k.filter(e=>l.every(t=>Math.abs(t.s-e.s)>40)),...l].sort((e,t)=>e.s-t.s),j=O(k)}let _e=[];if(n.cross===`join`)for(let e of h)Math.abs(j(e.s)-e.y)<=2.5&&_e.push({s:e.s,y:e.y});else{let e=n.cross===`over`?1:-1;if(h.some(t=>(j(t.s)-t.y)*e<5.5)){let t=h.map(t=>Math.max((t.y+rr*e)*e,j(t.s)*e));h.forEach((n,r)=>{_e.length&&n.s-_e[_e.length-1].s<.5||_e.push({s:n.s,y:e*Math.max(...t.filter((e,t)=>Math.abs(h[t].s-n.s)<30||t===r))})})}}if(_e.length){let e=ge===`clear`||ge===`through`?40:12;k=k.filter(t=>_e.every(n=>Math.abs(n.s-t.s)>e)),k=[...k,..._e].sort((e,t)=>e.s-t.s),j=O(k)}let ye=[];if(o.pts.forEach((e,n)=>{let r=t.heightAt(e.x,e.z);if(r>=.6||j(e.s)>4)return;let i=ye[ye.length-1],a=o.pts[n-1];i&&a&&i.s1===a.s?(i.s1=e.s,i.bed=Math.min(i.bed,r)):ye.push({s0:e.s,s1:e.s,bed:r})}),ye.length){let e=ye.flatMap(e=>[{s:e.s0,y:e.bed-8-.5},{s:Math.max(e.s1,e.s0+1),y:e.bed-8-.5}]);k=[...k.filter(e=>ye.every(t=>e.s<t.s0-5||e.s>t.s1+5)),...e].sort((e,t)=>e.s-t.s),j=O(k)}let be={...o,pts:o.pts.map(e=>({...e,y:j(e.s)}))};be.pts.some(e=>{let n=t.heightAt(e.x,e.z);return n<.3&&e.y<2&&e.y>n-5})&&d.push({level:`block`,code:`water`,text:`This dips into the water. Raise it into a bridge or lower it into a tunnel.`}),de.length&&d.push({level:`warn`,code:`hung`,text:`No room for a ramp here, so ${de.length>1?`both ends stay`:de[0]===T[0]?`the start stays`:`the end stays`} ${ge===`under`?`below ground`:`up in the air`}. Carry on from there, or draw it longer.`});for(let e of h){let t=j(e.s)-e.y;e.action=Math.abs(t)<1?`join`:Math.abs(t)<5.49?`clash`:t>0?`over`:`under`}let Se=0,I=c,Ce=h.filter(e=>e.action===`join`);if(!p&&Ce[0]&&Ce[0].s<12){let e=Ce.shift();Se=e.s,p=e.target}if(!m&&Ce.length&&c-Ce[Ce.length-1].s<12){let e=Ce.pop();I=e.s,m=e.target}for(let e of h)e.action===`clash`&&d.push({level:`block`,code:`clearance`,text:`Only ${Math.abs(j(e.s)-e.y).toFixed(1)} m from another road. Pass over it or under it.`,s0:e.s-15,s1:e.s+15});let we=e=>d.push({level:`block`,code:`angle`,text:`Roads meet too sharply. Keep at least 25° between them.`,s0:e-20,s1:e+20});for(let t of Ce)`node`in t.target&&ie(e,t.target.node).length+2>6&&d.push({level:`block`,code:`arms`,text:`A junction can have 6 roads at most.`}),t.angle<25&&we(t.s);let L=(t,n,r)=>{if(!t)return;let i=ar(be,n),a=i.tx*r,o=i.tz*r,s=Math.cos(25*Math.PI/180);if(`node`in t){let r=ie(e,t.node);r.length+1>6&&d.push({level:`block`,code:`arms`,text:`A junction can have 6 roads at most.`}),r.some(e=>e.dx*a+e.dz*o>s)&&we(n)}else{let r=N(M(e.segs.get(t.seg)),t.s);Math.abs(r.tx*a+r.tz*o)>s&&we(n)}};L(p,Se,1),L(m,I,-1),I-Se<12&&d.push({level:`block`,code:`short`,text:`Too short. Drag a little further.`});let z=1/0;n.curves.forEach((e,t)=>{let n=f(e);z=Math.min(z,n),n<i.minRadius&&d.push({level:`block`,code:`radius`,text:`Curve is ${Math.round(n)} m. ${i.name} needs ${i.minRadius} m or wider.`,s0:s[t],s1:s[t+1]})}),be.pts.some(e=>Math.abs(e.x)>3e3||Math.abs(e.z)>3e3)&&d.push({level:`block`,code:`bounds`,text:`This crosses the city edge. Move it back inside the glowing line.`});let tt=0,nt=0;for(let e=1;e<be.pts.length;e++){let t=be.pts[e-1],n=be.pts[e],r=Math.abs(n.y-t.y)/(n.s-t.s||1);r>tt&&(tt=r,nt=t.s)}if(tt>i.maxGrade*1.02){let e=Math.ceil(c*(tt/i.maxGrade-1)/10)*10;d.push({level:`warn`,code:`steep`,text:`Steep: ${(tt*100).toFixed(0)}% slope. ${e<2e3?`About ${e} m more length would ease it.`:`Lower it, or use a spiral.`}`,s0:nt-25,s1:nt+25})}for(let e of ae(be,be))if(!(e.sB-e.sA<20||e.sA<1&&e.sB>c-1)&&Math.abs(j(e.sA)-j(e.sB))<5.5){d.push({level:`block`,code:`self`,text:`The road crosses itself. Climb more between loops.`,s0:e.sB-15,s1:e.sB+15});break}let st=new Map;for(let e of[p,m,...Ce.map(e=>e.target)])e&&`seg`in e&&st.set(e.seg,[...st.get(e.seg)??[],e.s]);let lt=[...Ce,...p?[{s:Se,target:p}]:[],...m?[{s:I,target:m}]:[]].sort((e,t)=>e.s-t.s);(lt.some((e,t)=>t>0&&e.s-lt[t-1].s<12)||[...st.values()].some(e=>e.sort((e,t)=>e-t).some((t,n)=>n>0&&t-e[n-1]<14)))&&I-Se>=12&&d.push({level:`block`,code:`close`,text:`Junctions are too close together.`});e:for(let t of e.segs.values()){let e=M(t),n=a+E(t.type),r=n/Math.sin(25*Math.PI/180)+8;if(e.minX>be.maxX+n||e.maxX<be.minX-n||e.minZ>be.maxZ+n||e.maxZ<be.minZ-n)continue;let i=lt.filter(e=>cr(e.target,t)).map(e=>e.s);for(let a of be.pts){if(a.s<Se||a.s>I||i.some(e=>Math.abs(e-a.s)<r)||a.x<e.minX-n||a.x>e.maxX+n||a.z<e.minZ-n||a.z>e.maxZ+n)continue;let o=ne(e,a);if(o.d<n&&Math.abs(N(e,o.s).y-a.y)<4.8&&!h.some(e=>e.action!==`join`&&Math.abs(e.s-a.s)<r)){if([t.a,t.b].some(e=>lt.some(t=>`node`in t.target&&t.target.node===e&&Math.abs(t.s-a.s)<r)))continue;d.push({level:`block`,code:`overlap`,text:`Too close to another road. Move it away, or pass over or under.`,s0:a.s-15,s1:a.s+30});break e}}}let ut=pe(be,t,h.filter(e=>e.action===`over`).map(e=>({s:e.s,r:20})),h.filter(e=>e.action===`under`&&t.heightAt(e.x,e.z)-j(e.s)>8).map(e=>e.s)),dt=ut.reduce((e,t)=>e+(t.s1-t.s0)*i.cost*D[t.kind],0),ft=[];for(let{b:e,s0:r,s1:i}of P){let o=F(e,j).filter(e=>e.s>=Se-1&&e.s<=I+1).flatMap(e=>tt>.4?[e,{...e,y:j(Math.max(0,e.s-8))},{...e,y:j(Math.min(c,e.s+8))}]:[e]),s=re.get(e.id);if(!o.length)continue;let l=2*a*Math.min(i-r,Math.hypot(e.w,e.d));(ge===`roof`||s===`roof`)&&ot(e,t,o,n.type)?(ft.push({building:e,how:`roof`}),dt+=l*6e3):ct(e,o,ut,t)?(ge===`through`||ge===`roof`||s===`through`)&&se(e,j)?(ft.push({building:e,how:`through`}),dt+=l*xe*9e3):(ft.push({building:e,how:`clear`}),dt+=R(e)*1.2):me.length&&ft.push({building:e,how:o[0].y>e.y?`over`:`under`})}let pt=e=>et(e,be.pts,a+1.5).pts.some(e=>e.s>=Se-1&&e.s<=I+1&&ve(ut,e.s)===`open`&&t.heightAt(e.x,e.z)-e.y>.9);for(let e of ft)(e.how===`under`||e.how===`over`)&&pt(e.building)&&(e.how=`clear`,dt+=R(e.building)*1.2);for(let e of ee)pt(e)&&(ft.push({building:e,how:`clear`}),dt+=R(e)*1.2);return{ok:!d.some(e=>e.level===`block`),draft:n,issues:d,path:be,length:I-Se,cost:dt,minRadius:z,maxSlope:tt,structure:ut,crossings:h,s0:Se,s1:I,from:p,to:m,joints:s,met:ft,meet:ge,choices:me}}function dr(e,t,n,r){let i=Math.max(2,Math.ceil(r/6));return Array.from({length:i+1},(r,a)=>k(e,t+(n-t)*a/i))}function fr(e,t,n){let r=t-e[0],i=n-e[e.length-1],a=e.length-1;return e.map((e,t)=>e+r+(i-r)*t/a)}function pr(e,t,n=!1){if(!t.ok)throw Error(`Cannot build a plan that has blocking issues`);let r=new Map(e.nodes),i=new Map(e.segs),a=e.nextId,o=e=>{let t={id:a++,x:e.x,y:e.y,z:e.z};return r.set(t.id,t),t},s=new Map,c=t=>{if(`node`in t)return r.get(t.node);let n=o(N(M(e.segs.get(t.seg)),t.s));return s.set(t.seg,[...s.get(t.seg)??[],{s:t.s,node:n}]),n},{path:f,s0:p,s1:m,draft:h}=t,g=t.met.flatMap(e=>e.how===`through`||e.how===`roof`?[{id:e.building.id,how:e.how}]:[]),_=[{s:p,node:t.from?c(t.from):o(ar(f,p))}],v=t.crossings.filter(e=>e.action===`join`&&e.s>p+1e-6&&e.s<m-1e-6).map(e=>({s:e.s,node:c(e.target)}));_.push(...v);let y={s:m,node:t.to?c(t.to):o(ar(f,m))};for(let e of t.joints.slice(1,-1))e>p+ir&&e<m-ir&&v.every(t=>Math.abs(t.s-e)>ir)&&_.push({s:e,node:o(ar(f,e))});_.push(y),_.sort((e,t)=>e.s-t.s);for(let[t,n]of s){let o=e.segs.get(t),s=new d(o.c),c=s.length,f=[{s:0,node:r.get(o.a)},...n.sort((e,t)=>e.s-t.s),{s:c,node:r.get(o.b)}];i.delete(t);let p=-1;if(o.toll){let e=o.toll.at*c,t=e=>f[e].s-f[e-1].s;for(let n=1;n<f.length;n++)e>=f[n-1].s&&e<=f[n].s&&t(n)>=70&&(p=n);if(p<0)for(let e=1;e<f.length;e++)t(e)>=70&&(p<0||t(e)>t(p))&&(p=e)}for(let e=1;e<f.length;e++){let t=f[e-1],n=f[e],{toll:r,...d}=o,m=fr(dr(o.ys,t.s/c,n.s/c,n.s-t.s),t.node.y,n.node.y);i.set(a,{...d,...r&&e===p&&{toll:{...r,at:Math.min(.95,Math.max(.05,(r.at*c-t.s)/(n.s-t.s)))}},id:a++,a:t.node.id,b:n.node.id,c:u(l(o.c,s.tAt(t.s),s.tAt(n.s)),t.node,n.node),ys:m})}}for(let e=1;e<_.length;e++){let r=_[e-1],o=_[e],s=(r.s+o.s)/2,c=0;for(;c<h.curves.length-1&&s>t.joints[c+1];)c++;let p=h.curves[c],m=new d(p),v=t.joints[c],y=l(p,m.tAt(r.s-v),m.tAt(o.s-v)),b=Math.max(2,Math.ceil((o.s-r.s)/6)),x=Array.from({length:b+1},(e,t)=>ar(f,r.s+(o.s-r.s)*t/b).y);i.set(a,{id:a++,mode:`road`,type:h.type,bridge:h.bridge,a:r.node.id,b:o.node.id,...g.length&&{keep:g},...n&&{own:!0},c:u(y,r.node,o.node),ys:fr(x,r.node.y,o.node.y)})}return{nodes:r,segs:i,nextId:a}}function mr(e,t,n){let r=[];for(let i of[t.from,t.to]){if(!i)continue;let t=`node`in i?e.nodes.get(i.node):N(M(e.segs.get(i.seg)),i.s),a=`node`in i?n.nodes.get(i.node):[...n.nodes.values()].find(n=>!e.nodes.has(n.id)&&Math.hypot(n.x-t.x,n.z-t.z)<.05);a&&bt(vt(n,a.id))&&r.push(a.id)}return r}var hr=48,gr=class{grid=new Map;maxR=0;key(e,t){return e*100003+t}add(e){this.maxR=Math.max(this.maxR,e.r);let t=this.key(Math.floor(e.x/hr),Math.floor(e.z/hr)),n=this.grid.get(t);n?n.push(e):this.grid.set(t,[e])}remove(e,t,n){let r=this.key(Math.floor(t/hr),Math.floor(n/hr)),i=this.grid.get(r);i&&this.grid.set(r,i.filter(r=>r.owner!==e||r.x!==t||r.z!==n))}all(e,t,n){let r=new Set;return this.hit(e,t,n,-1/0,1/0,void 0,e=>(r.add(e.owner),!1)),r}hit(e,t,n,r,i,a,o){let s=n+this.maxR;for(let c=Math.floor((e-s)/hr);c<=Math.floor((e+s)/hr);c++)for(let l=Math.floor((t-s)/hr);l<=Math.floor((t+s)/hr);l++)for(let s of this.grid.get(this.key(c,l))??[])if(s.owner!==a&&s.y1>r&&s.y0<i&&Math.hypot(s.x-e,s.z-t)<s.r+n&&(!o||o(s)))return s}};function _r(e,t,n){let r=new gr;for(let i of e.segs.values()){let e=M(i),a=E(i.type),o=t.get(i.id),s=-1/0;for(let t of e.pts){if(t.s-s<a*.7&&t.s<e.length)continue;s=t.s;let c=ve(o,t.s),l=c===`open`?n.heightAt(t.x,t.z):0,u=c===`open`&&l-t.y>.9;r.add({owner:i.id,x:t.x,z:t.z,r:a+(u?2.5:1),y0:c===`bridge`?t.y-2:c===`tunnel`?t.y-1.5:t.y-60,y1:c===`tunnel`?t.y+6:Math.max(t.y,l)+5})}}for(let t of e.nodes.values()){let i=t.ctl?.kind===`roundabout`?_t(e,t).ring:null;if(!i)continue;let a=t.y-n.heightAt(t.x,t.z)>3.2;for(let[e,n,o]of[[16,i.outer-5,8.5],[7,i.outer*.45,8],[1,0,6]])for(let i=0;i<e;i++){let s=i/e*Math.PI*2;r.add({owner:-t.id,x:t.x+Math.cos(s)*n,z:t.z+Math.sin(s)*n,r:o,y0:a?t.y-2:t.y-60,y1:t.y+5})}}return r}var vr={x:620,z:-180,r:900},yr=[{x:-1250,z:-420,r:260,name:`Neempur`},{x:-650,z:1500,r:260,name:`Kasarwadi`},{x:1150,z:1650,r:280,name:`Sagarpada`}],br=(e,t)=>{let n=Math.max(0,1-Math.hypot(e-vr.x,(t-vr.z)*1.25)/vr.r);for(let r of yr)n=Math.max(n,.6*Math.max(0,1-Math.hypot(e-r.x,t-r.z)/r.r));return n},xr=(e,t)=>Math.hypot(e-vr.x,(t-vr.z)*1.25)<vr.r,Sr=(e,t,n)=>En(e/340,t/340,n+200)*.65+En(e/90,t/90,n+201)*.35,Cr={house:[8,4,8,4],shop:[10,8,11,5],flats:[16,12,13,5],office:[22,14,18,8],tower:[24,8,24,8],shed:[22,16,16,10],barn:[10,4,14,5]},wr=3.2;function Tr(e,t,n,r,i,a,o,s,c,l){let u=Math.min(a,o)/2,d=Math.max(1,Math.ceil(Math.max(a,o)/(u*1.5))),f=a>=o;for(let p=0;p<d;p++){let m=d===1?0:(p/(d-1)*2-1)*(Math.max(a,o)/2-u),h=f?t+r*m:t-i*m,g=f?n+i*m:n+r*m;if(e.hit(h,g,u,s,c,void 0,l))return!0}return!1}function Er(e,t,n){let r=new Set;for(let i of e)Tr(t,i.x,i.z,Math.cos(i.rot),-Math.sin(i.rot),i.w,i.d,i.y-4,Ee(i)+1,n&&(e=>!n(e.owner,i.id)))&&r.add(i.id);return r}var ei={house:1,shop:3,flats:4,office:6,tower:10,shed:2,barn:1},ti=40,ni=(e,t)=>Math.floor(e/ti)*8192+Math.floor(t/ti),ri=new WeakMap,ii=class{byBuilding=new Map;list=[];sums=[];total=0;constructor(e,t,n,r){let i=function(e){let t=ri.get(e);if(t)return t;ri.set(e,t=new Map);for(let n of e.segs.values())w[n.type].barrier||M(n).pts.forEach((e,r)=>{let i=ni(e.x,e.z),a=t.get(i);a?a.push({seg:n,i:r}):t.set(i,[{seg:n,i:r}])});return t}(e);for(let e of n){if(r.has(e.id)||e.until!==void 0)continue;let n=(e.d/2+34)**2,a=null;for(let t=-1;t<=1;t++)for(let r=-1;r<=1;r++)for(let o of i.get(ni(e.x+t*ti,e.z+r*ti))??[]){let t=M(o.seg).pts[o.i],r=(t.x-e.x)**2+(t.z-e.z)**2;r<n&&Math.abs(t.y-e.y)<6&&(n=r,a=o)}if(!a)continue;let o=M(a.seg).pts[a.i],s=((e.x-o.x)*-o.tz+(e.z-o.z)*o.tx>0?t.links.get(`${a.seg.id}-`):void 0)??t.links.get(`${a.seg.id}+`),c=s?.lanes[0];if(!s||!c||c.length<34)continue;let l=(s.fwd?o.s-s.s0:s.s1-o.s)*(c.length/s.length),u={building:e,link:s,s:Math.min(c.length-20,Math.max(12,l)),weight:ei[e.kind],home:e.kind===`house`||e.kind===`flats`};this.byBuilding.set(e.id,u),this.list.push(u),this.sums.push(this.total+=u.weight)}}pick(e){let t=e*this.total,n=0,r=this.sums.length-1;for(;n<r;){let e=n+r>>1;this.sums[e]<t?n=e+1:r=e}return this.list[n]}},ai=.1,oi={bike:{name:`Motorbike`,len:2,wid:.8,top:21,acc:2.4,share:30},auto:{name:`Auto`,len:2.75,wid:1.35,top:14,acc:1.5,share:22},car:{name:`Car`,len:4.1,wid:1.75,top:34,acc:2,share:32},van:{name:`Van`,len:4.8,wid:1.9,top:28,acc:1.6,share:7},bus:{name:`Bus`,len:8.6,wid:2.4,top:22,acc:1.1,share:3},truck:{name:`Truck`,len:7,wid:2.3,top:21,acc:1,share:5},tractor:{name:`Tractor`,len:6.2,wid:2,top:8.5,acc:.9,share:1}},si=Object.keys(oi),ci={off:0,quiet:40,normal:90,busy:160,rush:260},li={bike:0,auto:0,car:1,van:1.5,bus:3,truck:3,tractor:0},ui=1,di={x:0,y:0,z:0},fi={x:0,y:0,z:0},pi=e=>e.slid<e.slideLen+e.len;function mi(e,t){if(e.exit>0){let n=Math.min(1,Math.max(0,(e.exit-t)/7));return-5*n*n*(3-2*n)}if(!pi(e))return 0;let n=Math.min(1,Math.max(0,1-(e.slid-t)/e.slideLen));return e.slideFrom*n*n*(3-2*n)}var hi=5,gi=7,_i=2.2,vi=1.7,yi=1.15,bi=(e,t,n)=>e<=0?0:-n*ai+Math.sqrt(n*n*ai*ai+t*t+2*n*e);function xi(e,t,n,r){if(e<=0)return 0;if(t>=r)return e/Math.max(.5,t);let i=(r*r-t*t)/(2*n);return e<i?(-t+Math.sqrt(t*t+2*n*e))/n:(r-t)/n+(e-i)/r}var Si=(e,t)=>{let n=e.indexOf(t);n>=0&&e.splice(n,1)},Ci=(e,t)=>[t,...t?[]:e.coming].some(t=>t?.claims.some(t=>t.turn.from===e)),wi=class{net;buildings;graph=new bn;places;vehicles=[];leaving=[];failures=[];metres=0;seconds=0;arrived=0;failed=0;cleared=0;time=0;rate=ci.normal;ticks=0;owed=0;nextId=1;stamp=0;rand;acc=0;top=0;constructor(e,t,n,r){this.net=e,this.buildings=t,this.rand=tr(r*7919+13),this.graph.update(e),this.places=new ii(e,this.graph,t,n),this.base=this.places.total}base;get bustle(){return Math.min(4,Math.max(.25,this.places.total/(this.base||1)))}setBuildings(e,t){this.buildings=e,this.places=new ii(this.net,this.graph,e,t);for(let e of[...this.vehicles])this.places.byBuilding.has(e.to)||this.redirect(e,!0)}setNetwork(e,t){let n=this.graph.crosses;this.net=e,this.graph.update(e),this.places=new ii(e,this.graph,this.buildings,t);let r=new Map;for(let[e,t]of this.graph.crosses){let i=n.get(e);if(i&&i!==t){for(let e of i.turns){let n=t.turns.find(t=>t.from===e.from&&t.to===e.to&&Math.abs(t.length-e.length)<.05);n&&r.set(e,n)}for(let e of i.claims){let n=r.get(e.turn);n&&(e.turn=n,t.claims.push(e))}}}let i=e=>this.graph.crosses.get(e.at.node)===e.at,a=e=>e.kind===`lane`?e.link.alive&&this.graph.links.get(e.link.id)===e.link:i(e);for(let e of this.graph.links.values())for(let t of e.lanes)t.coming=[];for(let e of[...this.vehicles]){e.path=e.path.map(e=>e.kind===`turn`?r.get(e)??e:e),e.trail=e.trail.map(e=>e.kind===`turn`?r.get(e)??e:e),e.claims=e.claims.filter(e=>i(e.turn));let t=e.path[0],n=e.trail[e.trail.length-1],o=t.kind===`turn`&&!t.vehs.includes(e);if(!a(t)||t.kind===`lane`&&e.s<e.len&&n?.kind===`turn`&&!a(n)){this.rehome(e);continue}o&&(t.vehs.push(e),t.vehs.sort((e,t)=>t.s-e.s)),e.shadow&&!a(e.shadow)&&(e.shadow=null);let s=e.path.findIndex(e=>!a(e));s>0&&(e.path.length=s);for(let n of e.claims)n.turn.to!==t&&!e.trail.includes(n.turn.to)&&n.turn.to.coming.push(e);this.redirect(e,!0)}for(let e of this.graph.crosses.values())e.claims=e.claims.filter(e=>!e.v.gone&&e.v.claims.includes(e))}rehome(e){let t=this.point(e,0),n=this.point(e,e.len),r=t.x-n.x,i=t.z-n.z;this.unhook(e);let a=2.2,o=null,s=0;for(let e of this.graph.links.values()){let n=M(e.seg);if(t.x<n.minX-12||t.x>n.maxX+12||t.z<n.minZ-12||t.z>n.maxZ+12)continue;let c=ne(n,t),l=e.fwd?(c.s-e.s0)/e.length:(e.s1-c.s)/e.length;if(!(l<0||l>1||c.d>12))for(let n of e.lanes){let e=Math.round(l*n.n)*5,c=Math.hypot(n.p[e]-t.x,n.p[e+2]-t.z);c<a+1.2&&n.p[e+3]*r+n.p[e+4]*i>.7*Math.hypot(r,i)&&Math.abs(n.p[e+1]-t.y)<3&&c<a&&(a=c,o=n,s=l*n.length)}}o&&s>e.len+.5&&s<o.stop&&this.insert(e,o,s,.8)?(e.trail=[],e.claims=[],e.slideLen=0,e.slid=99,this.redirect(e,!0)):(this.cleared++,this.forget(e))}insert(e,t,n,r){let i=t.vehs.findIndex(e=>e.s<n);i<0&&(i=t.vehs.length);let a=t.vehs[i-1],o=t.vehs[i];return Ci(t,o)||a&&a.s-a.len<n+r||o&&n-e.len<o.s+r?!1:(t.vehs.splice(i,0,e),e.s=n,e.path=[t],!0)}unhook(e){Si(e.path[0].vehs,e),e.shadow&&=(Si(e.shadow.ghosts,e),null);for(let t of e.claims)Si(t.turn.at.claims,t),Si(t.turn.to.coming,e)}forget(e){e.gone=!0,Si(this.vehicles,e)}fail(e,t){let n=this.point(e,e.len/2);this.failed++,this.failures.push({...n,why:t,t:this.time,kind:e.kind}),this.failures.length>30&&this.failures.shift(),this.unhook(e),this.forget(e)}takings=0;tolls=new Map;tollTime(e,t){let n=e.seg.toll;if(!n||e.gate===null)return 0;let r=t?li[t.kind]:1;return(n.tag?2:r?7:3)+n.fee*ui*(r>1?r/2:r)*(t?.5+t.look:1)}gate(e,t,n){return!n.seg.toll.tag&&li[e.kind]>0&&e.paid!==1/0&&this.see(e,t,0,.3),Math.sqrt((n.seg.toll.tag?8:4)**2+3.6*Math.max(0,t))}pay(e,t){let n=t.seg.toll.fee*li[e.kind];if(e.paid=1/0,!n)return;this.takings+=n;let r=this.tolls.get(t.seg.id)??{rupees:0,count:0};r.rupees+=n,r.count++,this.tolls.set(t.seg.id,r)}get takingsNow(){return{total:this.takings,roads:[...this.tolls].filter(([e])=>this.net.segs.get(e)?.toll).map(([e,t])=>[e,t.rupees,t.count])}}openTakings(e){if(e){this.takings=e.total;for(let[t,n,r]of e.roads)this.tolls.set(t,{rupees:n,count:r})}}linkTime(e){return e.length/(e.speed*Math.max(.07,e.ease))}route(e,t,n,r,i){if(e===n.link&&t<n.s-5&&!i)return{links:[e],cost:0};let a=++this.stamp,o=[],s=r!==void 0&&r.len>6,c=n.link,l=n.building.x,u=n.building.z,d=(e,t)=>{let n=o.push({f:e,l:t})-1;for(;n;){let e=n-1>>1;if(o[e].f<=o[n].f)break;[o[e],o[n]]=[o[n],o[e]],n=e}},f=()=>{let e=o[0],t=o.pop();if(o.length){o[0]=t;for(let e=0;;){let t=e*2+1;if(t>=o.length||(t+1<o.length&&o[t+1].f<o[t].f&&t++,o[t].f>=o[e].f))break;[o[t],o[e]]=[o[e],o[t]],e=t}}return e},p=(e,t,n)=>{for(let o of e.next){let c=o.link;if(n&&i&&!i.has(c))continue;let f=t+o.cost+this.linkTime(c)*(s&&c.seg.type===`lane`?2.5:1)+this.tollTime(c,r);if(c.mark===a&&c.g<=f)continue;c.mark=a,c.g=f,c.prev=n?null:e,c.done=!1;let p=this.graph.crosses.get(c.to);d(f+Math.max(0,Math.hypot(p.x-l,p.z-u)-60)/28,c)}};for(p(e,0,!0);o.length;){let{l:t}=f();if(!t.done){if(t.done=!0,t===c){let n=[];for(let e=t;e;e=e.prev)n.push(e);return n.push(e),{links:n.reverse(),cost:t.g}}p(t,t.g,!1)}}return null}spread(e,t,n){let r=++this.stamp,i=[{f:0,l:e}];for(e.mark=r,e.g=0,e.done=!1;i.length;){let{l:a,f:o}=i[0],s=i.pop();if(i.length){i[0]=s;for(let e=0;;){let t=e*2+1;if(t>=i.length||(t+1<i.length&&i[t+1].f<i[t].f&&t++,i[t].f>=i[e].f))break;[i[t],i[e]]=[i[e],i[t]],e=t}}if(!(a.done||o>a.g)){a.done=!0,n(a,o-(a===e?0:this.linkTime(a)/2));for(let e of a.next){let n=o+e.cost+this.linkTime(e.link)+this.tollTime(e.link);if(n>t||e.link.mark===r&&e.link.g<=n)continue;e.link.mark=r,e.link.g=n,e.link.done=!1;let a=i.push({f:n,l:e.link})-1;for(;a;){let e=a-1>>1;if(i[e].f<=i[a].f)break;[i[e],i[a]]=[i[a],i[e]],a=e}}}}}costOf(e,t){let n=0;for(let r=1;r<e.length;r++)n+=(e[r-1].next.find(t=>t.link===e[r])?.cost??1e4)+this.linkTime(e[r])+this.tollTime(e[r],t);return n}redirect(e,t,n=.8){let r=this.places.byBuilding.get(e.to);if(!r){if(!(r=this.places.pick(this.rand()))){this.fail(e,`noway`);return}e.to=r.building.id}let i=0;for(let t=0;t<e.path.length;t++){let n=e.path[t];n.kind===`lane`&&(t===0||t===1||e.claims.some(e=>e.turn.to===n))&&(i=t)}let a=e.path[i],o=[];if(a.kind!==`lane`)return;for(let t=0;t<i;t++){let n=e.path[t];n.kind===`lane`&&o.push(n.link)}let s=e.route.indexOf(a.link),c=s<0?[]:e.route.slice(s),l=i===0?e.s:0,u=c.length>0&&c[c.length-1]===r.link&&c.every((e,t)=>e.alive&&this.graph.links.get(e.id)===e&&(t===0||c[t-1].next.some(t=>t.link===e)))&&(c.length>1||l<r.s);if(u&&!t){let t=this.route(a.link,l,r,e);if(!t||t.cost>this.costOf(c,e)*n-4)return;e.route=[...o,...t.links]}else if(u)return;else{let t=this.route(a.link,l,r,e);for(let n=0;!t&&n<6;n++){let n=this.places.pick(this.rand());n&&(t=this.route(a.link,l,n,e))&&(e.to=n.building.id)}if(!t){this.fail(e,`noway`);return}e.route=[...o,...t.links]}e.path.length=i+1}extend(e,t){let n=-e.s;for(let t of e.path)n+=t.length;let r=0;for(let t=1;t<e.path.length;t++)(e.path[t].kind===`lane`&&e.path[0].kind===`lane`||e.path[t].kind===`lane`&&t>1)&&r++;for(;n<t&&e.path.length<9;){let t=e.path[e.path.length-1];if(t.kind===`turn`){e.path.push(t.to),n+=t.to.length;continue}let i=e.route[r+1],a=e.route[r+2],o;if(!i)return;for(let e of t.turns)e.to.link===i&&(!o||a&&!o.to.turns.some(e=>e.to.link===a)&&e.to.turns.some(e=>e.to.link===a))&&(o=e);if(!o)return;e.path.push(o,o.to),n+=o.length+o.to.length,r++}}see(e,t,n,r=vi){let i=Math.max(.05,t),a=r+Math.max(0,e.v*yi+e.v*(e.v-n)/(2*Math.sqrt(e.acc*_i)));this.acc=Math.min(this.acc,e.acc*(1-(a/i)**2));let o=t-Math.min(.5,r);this.top=Math.min(this.top,bi(o,n,gi),Math.max(0,o)/ai)}hold(e,t){let n=e.odo-t.odo;for(let r of t.turn.at.claims){if(r===t)return;if(r.turn===t.turn)continue;let i=t.turn.zones.get(r.turn);if(!i)continue;let a=r.v.odo-r.odo-r.v.len;for(let t of i){if(a>=t.b1||n>t.a1)continue;if(t.sameStart){a-n>-r.v.len&&this.see(e,a-n,r.v.v);continue}if(t.follow){let i=a-t.off;if(i>t.a0){this.see(e,i-n,r.v.v);continue}}if(n>t.a0)continue;let i=t.a0-n-.1;this.top=Math.min(this.top,bi(i,0,3.2),Math.max(0,i)/ai)}}}ask(e,t,n){let r=t.at,i=n-(t.from.length-t.from.stop),a=t.to;if(e.blocked=!1,e.shadow)return!1;let o=xn(r,t.from.link.seg);if(o===`red`||o===`yellow`&&!(i<e.v*e.v/6.4||t.rank<3&&e.wait>2&&i<5))return!1;let s=a.length,c=0,l=a.vehs[a.vehs.length-1];l&&(s=l.s-l.len+(l.v>2?Math.min(5,l.v*.6):0));for(let e of a.ghosts)s=Math.min(s,e.s-e.len);for(let e of a.coming)c+=e.len+vi+.4;if(c+(c?e.len+vi+.4:Math.min(e.len+vi+.4,a.length-.6))>s)return e.blocked=!0,!1;let u=Math.min(t.speed+1,e.top,t.from.link.speed),d=r.claims,f=0,p=[];for(let r=0;r<d.length;r++){let i=d[r];if(i.turn.from===t.from){f=r+1;continue}let a=t.zones.get(i.turn);if(!a)continue;let o=i.v.odo-i.odo,s=Math.min(i.turn.speed+1,i.v.top,i.turn.from.link.speed),c=!0,l=!0;for(let t of a){if(o-i.v.len>=t.b1)continue;let r=xi((t.follow?Math.min(t.b1,t.b0+2):t.b1)+i.v.len-o,i.v.v,i.v.acc,s);xi(n+t.a0,e.v,e.acc,u)+.4<r&&(c=!1);let a=xi(n+(t.follow?Math.min(t.a1,t.a0+3):t.a1)+e.len,e.v,e.acc,u);(t.b0-o<i.v.v*i.v.v/5+3||a+.9>xi(t.b0-o,i.v.v,i.v.acc,s))&&(l=!1)}if(!c){if(!l)return!1;p.push(r)}}let m=d.length;if(p.length){if((m=p[0])<f)return!1;for(let e=m;e<d.length;e++)if(!p.includes(e)&&t.zones.has(d[e].turn))return!1}if(e.wait<45)for(let[i,a]of t.zones){if(i.rank<=t.rank||xn(r,i.from.link.seg)===`red`)continue;let o=i.from.vehs.find(e=>!e.claims.some(e=>e.turn.from===i.from));if(!o||o.path[1]!==i||o.blocked||o.wait>1.5)continue;let s=i.from.length-o.s,c=Math.min(i.speed+1,o.top,i.from.link.speed),l=e.wait>15?0:.8;for(let t of a)if(xi(n+t.a1+e.len,e.v,e.acc,u)+l>xi(s+t.b0,o.v,o.acc,c))return!1}let h={v:e,turn:t,odo:e.odo+n};return d.splice(m,0,h),e.claims.push(h),a.coming.push(e),e.wait=0,!0}lanes(e,t,n,r){let i=t.link.lanes,a=t.stop-e.s,o=Math.max(11,e.v*2.4);if(e.s<e.len+1||a<o+3||pi(e))return;let s=ln(t);if(s!==null&&e.s+o+6>s&&e.s-e.len-8<s)return;let c=e.route[1],l=e.route.length===1,u=e=>l?e.index===0:!c||e.turns.some(e=>e.to.link===c),d=-1,f=u(t),p=a<260+e.v*6;if(!f&&p)for(let e of i)u(e)&&(d<0||Math.abs(e.index-t.index)<Math.abs(d-t.index))&&(d=e.index);else{let o=Math.min(e.top,t.link.speed);if(t.index>0&&e.top<16?d=t.index-1:r&&n<15+e.v*2.5&&Math.min(r.v,r.top)<o*.8&&(d=t.index<i.length-1?t.index+1:t.index-1),d<0||!i[d]||!u(i[d])&&a<500)return}if(d<0)return;let m=i[d>t.index?t.index+1:t.index-1],h=e.s*m.length/t.length;if(m.ghosts.length||m.coming.length&&h<e.len+40)return;let g=m.vehs.findIndex(e=>e.s<h);g<0&&(g=m.vehs.length);let _=m.vehs[g-1],v=m.vehs[g],y=!Ci(m,v),b=_?_.s-_.len-h:999,x=v?h-e.len-v.s:999;if(!y||_&&(b<1.2+e.v*.35+Math.max(0,e.v*(e.v-_.v)/4)||f&&b<n*1.4+8)||v&&x<1.2+v.v*.35+Math.max(0,v.v*(v.v-e.v)/(f?3:5)))return;Si(t.vehs,e),m.vehs.splice(g,0,e),t.ghosts.push(e),e.shadow=t,e.s=h,e.path=[m];let S=t.p,C=Math.round(h/m.length*m.n)*5,w=Math.min(t.n,Math.round(h/m.length*t.n))*5;e.slideFrom=(S[w]-m.p[C])*-m.p[C+4]+(S[w+2]-m.p[C+2])*m.p[C+3],e.slideLen=o,e.slid=0}drive(e,t){e.tick=this.ticks,e.odo0=e.odo;let n=e.path[0],r=e.v*e.v/(2*_i)+e.v*1.5+32;this.extend(e,r);let i=n.kind===`lane`?n.link:n.to.link,a=Math.min(e.top,i.speed*(.94+e.look*.14),sn(n,e.s));this.acc=99,this.top=99;let o=n.vehs[t-1],s=o?o.s-o.len-e.s:999;if(o&&this.see(e,s,o.v),n.kind===`lane`)for(let t of n.ghosts){let r=t.path[0]===n?t.s:t.s*n.length/t.path[0].length;r>e.s&&t!==e&&this.see(e,r-t.len-e.s,t.v)}if(e.shadow){let t=e.s*e.shadow.length/n.length,r;for(let n of e.shadow.vehs)if(n.s>t)r=n;else break;r&&this.see(e,r.s-r.len-t,r.v)}for(let t of e.claims)e.odo-t.odo<=t.turn.length&&t.odo-e.odo<70&&this.hold(e,t);let c=e.route.length===1?this.places.byBuilding.get(e.to)?.s??0:1/0,l=n.kind===`lane`?ln(n):null;l!==null&&e.s<l&&c>l&&(a=Math.min(a,this.gate(e,l-e.s,i)),l-e.s<2.5&&e.v<.6&&e.paid!==1/0&&(e.paid+=ai,e.paid>=3&&this.pay(e,i)));let u=n.length-e.s,d=!o,f=e=>d||o!==void 0&&o.path[0]===e.from&&o.claims.some(t=>t.turn.from===e.from);for(let t=1;t<e.path.length&&u<r;t++){let n=e.path[t];if(n.kind===`turn`){if(!n.free&&!e.claims.some(e=>e.turn===n)){for(let t of n.at.claims)if(t.turn.from===n.from){let n=t.v.odo-t.odo-t.v.len;n<0&&this.see(e,u+n,t.v.v)}let t=u-(n.from.length-n.from.stop);if(!((e.v>.5||(this.ticks+e.id)%3==0)&&f(n)&&t<e.v*e.v/(2*_i)+e.v+9&&this.ask(e,n,u))){d&&this.see(e,t,0,.3),d&&t<3&&(e.wait+=ai);break}}a=Math.min(a,Math.sqrt(sn(n,0)**2+3.2*u))}if(d){let t=n.vehs[n.vehs.length-1];if(t&&(o=t,s=u+t.s-t.len,d=!1,this.see(e,s,t.v)),n.kind===`lane`)for(let t of n.ghosts)this.see(e,u+t.s-t.len,t.v)}if(n.kind===`lane`){let t=ln(n);if(t!==null&&(e.route.length>2||e.route[e.route.length-1]!==n.link||(this.places.byBuilding.get(e.to)?.s??0)>t)){let r=e.paid;e.paid=0,a=Math.min(a,this.gate(e,u+t,n.link)),e.paid=r}}u+=n.length}e.route.length>1&&n.kind===`lane`&&e.path.length===1?(this.see(e,n.stop-e.s,0,.3),n.stop-e.s<Math.max(13,e.v*2.6)&&n.turns.length&&this.settleFor(e,n)):n.kind===`lane`&&!n.turns.length&&e.route.length>1&&this.see(e,n.stop-e.s,0,.3);let p=this.places.byBuilding.get(e.to);e.route.length===1&&n.kind===`lane`&&p&&(a=Math.min(a,Math.sqrt(25+3.6*Math.max(0,p.s-e.s))));let m=e.v<=a?e.acc*(1-(e.v/Math.max(.1,a))**4):Math.max(-2.6,(a-e.v)*1.5),h=Math.max(-7,Math.min(m,this.acc)),g=Math.max(0,Math.min(e.v+h*ai,this.top));e.a=e.a*.7+(g-e.v)/ai*.3,e.v=g;let _=g*ai;for(l!==null&&e.s<l&&e.s+_>=l&&e.paid!==1/0&&this.pay(e,i),e.s+=_,e.odo+=_,e.slid+=_,e.shadow&&e.slid-e.len*.8>e.slideLen*.7&&(Si(e.shadow.ghosts,e),e.shadow=null),e.still=g<.15?e.still+ai:0;e.s>=e.path[0].length;){let t=e.path[0],n=e.path[1];if(!n){e.s=t.length;break}Si(t.vehs,e),e.s-=t.length,e.trail.push(t),e.trail.length>5&&e.trail.shift(),e.path.shift(),n.vehs.push(e),n.kind===`turn`?e.route.shift():(e.paid=0,Si(n.coming,e),e.route.length>2&&this.rand()<.3&&this.redirect(e,!1))}let v=e.claims[0];v&&e.odo-v.odo-e.len>v.turn.length&&(e.claims.shift(),Si(v.turn.at.claims,v));let y=e.path[0];if(y.kind===`lane`){if(e.route.length===1&&p&&e.s>=p.s&&y.link===p.link){this.arrive(e,y);return}y.link.lanes.length>1&&(this.ticks+e.id)%6==0&&!e.claims.some(e=>e.turn.from===y)&&this.lanes(e,y,s,o)}e.still>(e.blocked?100:420)?this.fail(e,`jam`):e.blocked&&e.still>15&&this.time-e.tried>12&&(e.tried=this.time,y.kind===`lane`&&!e.claims.some(e=>e.turn.from===y)&&this.redirect(e,!1,1.4))}settleFor(e,t){let n=this.places.byBuilding.get(e.to),r=n&&this.route(t.link,e.s,n,e,new Set(t.turns.map(e=>e.to.link)));r?e.route=r.links:this.fail(e,`noway`)}arrive(e,t){this.arrived++,this.metres+=e.odo,this.seconds+=this.time-e.born,this.unhook(e),this.forget(e),e.claims=[],t.index===0&&!pi(e)&&(e.exit=.01,this.leaving.push({v:e}))}kindFor(e){let t=this.rand()*100,n=e.building.kind;if(n===`house`&&this.rand()<.03||n===`barn`&&t<70)return`tractor`;if(n===`shed`&&t<50)return t<32?`truck`:`van`;if(n===`shop`&&t>88)return`van`;for(let e of si)if((t-=oi[e].share)<0)return e;return`car`}make(e,t,n){let r=oi[e],i=this.rand();return{id:this.nextId++,kind:e,len:r.len,wid:r.wid,top:r.top*(.92+i*.16),acc:r.acc,look:i,s:0,v:0,a:0,odo:0,odo0:0,path:[],trail:[],route:[],claims:[],slid:99,slideLen:0,slideFrom:0,shadow:null,exit:0,from:t,to:n,born:this.time,still:0,wait:0,blocked:!1,tick:this.ticks,gone:!1,tried:0,paid:0}}destination(e,t){for(let n=0;n<10;n++){let n=this.places.pick(this.rand());if(!n)return;if(n.home===t&&this.rand()<.6)continue;let r=Math.hypot(n.building.x-e.x,n.building.z-e.z);if(r>220&&this.rand()<Math.exp(-r/2600))return n}}spawn(){let e=this.places.pick(this.rand()),t=e&&this.destination(e.building,e.home);if(!e||!t)return!1;let n=e.link.lanes[0],r=this.make(this.kindFor(e),e.building.id,t.building.id),i=e.s;if(i-r.len<1||n.coming.length&&i<60||n.ghosts.length)return!1;let a=n.vehs.find(e=>e.s<i),o=[...n.vehs].reverse().find(e=>e.s>=i);if(a&&i-r.len-a.s<3+a.v*a.v/4+a.v*.5||o&&o.s-o.len-i<4)return!1;let s=this.route(e.link,i,t,r);return!s||!this.insert(r,n,i,1)?!1:(r.route=s.links,r.v=1.5,r.slideLen=9,r.slid=0,r.slideFrom=-4.5,this.vehicles.push(r),!0)}prime(e){let t=[...this.graph.links.values()].filter(e=>e.length>45);if(t.length&&this.places.list.length)for(let n=0,r=0;r<e&&n<e*5;n++){let e=t[Math.floor(this.rand()*t.length)],n=e.lanes[Math.floor(this.rand()*e.lanes.length)],i=this.places.pick(this.rand()),a=this.make(this.kindFor(i),i.building.id,0),o=a.len+2+this.rand()*(n.stop-a.len-12);if(o>n.stop-10||o<a.len+1)continue;let s=this.destination({x:n.p[0],z:n.p[2]}),c=s&&this.route(e,o,s,a);s&&c&&this.insert(a,n,o,9)&&(a.to=s.building.id,a.route=c.links,a.v=Math.min(e.speed,a.top,sn(n,o))*.5,this.vehicles.push(a),r++)}}lights(){for(let e of this.graph.crosses.values()){if(e.phases.length<1)continue;e.clock+=ai;let t=e.green[e.phase];e.light===`green`&&e.clock>=t?(e.light=`yellow`,e.clock=0):e.light===`yellow`&&e.clock>=3?(e.light=`red`,e.clock=0):e.light===`red`&&e.clock>=2&&(e.light=`green`,e.clock=0,e.phase=(e.phase+1)%e.phases.length)}}step(){if(this.ticks++,this.time+=ai,this.lights(),this.owed=Math.min(8,this.owed+this.rate/60*this.bustle*ai),this.owed>=1){this.owed--;for(let e=0;e<4&&this.vehicles.length<1500&&!this.spawn();e++);}let e=e=>{for(let t=0;t<e.length;){let n=e[t];n.tick!==this.ticks&&this.drive(n,t),e[t]===n&&t++}};for(let t of this.graph.crosses.values())for(let n of t.turns)n.vehs.length&&e(n.vehs);for(let t of this.graph.links.values())for(let n of t.lanes)n.vehs.length&&e(n.vehs);if(this.ticks%10==0){for(let e of this.graph.links.values())e.count=0,e.sum=0;for(let e of this.vehicles){let t=e.path[0],n=t.kind===`lane`?t.link:t.to.link;n.count++,n.sum+=e.v/Math.min(n.speed,e.top)}for(let e of this.graph.links.values()){let t=e.count?Math.min(1,e.sum/e.count):1;e.ease+=(t-e.ease)*(e.count?.04:.08)}}let t=!1;for(let{v:e}of this.leaving){let n=hi*.85*ai;e.odo0=e.odo,e.odo+=n,e.s+=n,e.exit+=n,e.a=0,e.v=hi*.85,e.exit>8&&(t=!0)}t&&(this.leaving=this.leaving.filter(e=>e.v.exit<=8))}point(e,t,n={x:0,y:0,z:0},r=0){let i=e.path[0],a=e.s-t,o=e.trail.length;for(;a<0&&o>0;)i=e.trail[--o],a+=i.length;let s=Math.min(i.n,a/(i.step||1)),c=Math.max(0,Math.min(i.n-1,Math.floor(s))),l=s-c,u=c*5,d=i.p,f=d[u+3],p=d[u+4];return n.x=d[u]+(d[u+5]-d[u])*l-p*r,n.y=d[u+1]+(d[u+6]-d[u+1])*l,n.z=d[u+2]+(d[u+7]-d[u+2])*l+f*r,n}pose(e,t,n=0){let r=(e.odo-e.odo0)*n,i=this.point(e,r+e.len*.18,di,mi(e,r+e.len*.18)),a=this.point(e,r+e.len*.8,fi,mi(e,r+e.len*.8)),o=i.x-a.x,s=i.z-a.z,c=Math.hypot(o,s)||1,l=e.len*.32;return t.ux=o/c,t.uz=s/c,t.climb=(i.y-a.y)/c,t.x=i.x-t.ux*l,t.z=i.z-t.uz*l,t.y=i.y-t.climb*l,t}waiting(){let e=0;for(let t of this.vehicles)t.still>4&&e++;return e}crossAt(e){return this.graph.crosses.get(e)}};function Ti(e){let t=e.w*e.d*.7*Math.max(1,Math.round(e.h/3.2)),n=e=>Math.round(e);switch(e.kind){case`house`:return{people:5,jobs:0,shops:0,goods:0};case`flats`:return{people:n(t/20),jobs:0,shops:0,goods:0};case`shop`:return{people:0,jobs:n(t/45),shops:n(t/14),goods:0};case`office`:return{people:0,jobs:n(t/34),shops:0,goods:0};case`tower`:return{people:n(t/50),jobs:n(t/90),shops:20,goods:0};case`shed`:return{people:0,jobs:n(t/40),shops:0,goods:n(t/20)};case`barn`:return{people:2,jobs:4,shops:0,goods:40}}}var Ei=[`people`,`jobs`,`shops`,`goods`],ea={people:5200,jobs:3200,shops:1500,goods:900},ta=110,na=540,ra={homes:{jobs:.6,shops:.4},village:{jobs:.6,shops:.4},shops:{people:.75,goods:.25},core:{people:.5,jobs:.25,shops:.25},works:{people:.6,shops:.4},farm:{shops:.6,people:.4}},ia=class{traffic;kept=new Map;offers=new Map;total={people:0,jobs:0,shops:0,goods:0};constructor(e){this.traffic=e,this.recount()}recount(e=!0){this.offers=new Map,this.total={people:0,jobs:0,shops:0,goods:0};for(let e of this.traffic.places.list){let t=Ti(e.building),n=this.offers.get(e.link)??{people:0,jobs:0,shops:0,goods:0};for(let e of Ei)n[e]+=t[e],this.total[e]+=t[e];this.offers.set(e.link,n)}e&&this.kept.clear()}from(e,t=.5,n=45){let r=this.traffic.graph.links.get(`${e.seg.id}${e.fwd?`-`:`+`}`),i=this.leaving(e,n),a=r&&this.leaving(r,n),o={people:0,jobs:0,shops:0,goods:0},s=Math.exp(-(1-t)*this.traffic.linkTime(e)/ta),c=r?Math.exp(-t*this.traffic.linkTime(r)/ta):0,l=this.offers.get(e),u=r&&this.offers.get(r);for(let e of Ei)o[e]=1-Math.exp(-(Math.max(i[e]*s,a?a[e]*c:0)+.8*((l?.[e]??0)+(u?.[e]??0)))/ea[e]);return o}leaving(e,t){let n=this.traffic.time,r=this.kept.get(e);if(r&&n-r.t<t)return r.sum;let i={people:0,jobs:0,shops:0,goods:0};return this.traffic.spread(e,na,(t,n)=>{let r=t===e?void 0:this.offers.get(t);if(r){let e=Math.exp(-n/ta);for(let t of Ei)i[t]+=r[t]*e}}),this.kept.set(e,{t:n,sum:i}),i}score(e,t,n){let r=this.from(e,t),i=0,a=`jobs`,o=-1;for(let e of Ei){let t=ra[n][e];t&&(i+=t*r[e],t*(1-r[e])>o&&(o=t*(1-r[e]),a=e))}return{score:i,lacks:a,reach:r}}demand(){let{people:e,jobs:t,shops:n}=this.total,r=e=>Math.min(1,Math.max(.25,e)),i=e*.55;return{homes:r(.5+1.5*(t-i)/(t+i+200)),work:r(.5+1.5*(i-t)/(t+i+200)),shops:r(.5+1.5*(e*.3-n)/(e*.3+n+100))}}},aa=[`homes`,`shops`,`core`,`works`,`farm`,`village`],oa={homes:`Homes`,shops:`Shops`,core:`Towers`,works:`Industry`,farm:`Farmland`,village:`Village`},sa=-3072,ca=32,la=768/ca,ua=e=>Math.floor((e-sa)/8);function da(e,t,n){return t<0||n<0||t>=768||n>=768?0:e.blocks.get(Math.floor(n/ca)*la+Math.floor(t/ca))?.[n%ca*ca+t%ca]??0}var fa=(e,t,n)=>aa[da(e,ua(t),ua(n))-1]??null;function pa(e,t,n,r){let i=n?aa.indexOf(n)+1:0,a=new Map(e.blocks),o=new Set;for(let e of t)for(let t=Math.max(0,ua(e.z-e.r));t<=Math.min(767,ua(e.z+e.r));t++)for(let n=Math.max(0,ua(e.x-e.r));n<=Math.min(767,ua(e.x+e.r));n++){let s=sa+(n+.5)*8,c=sa+(t+.5)*8;if(Math.hypot(s-e.x,c-e.z)>e.r||da({blocks:a},n,t)===i||i&&r.heightAt(s,c)<2.6)continue;let l=Math.floor(t/ca)*la+Math.floor(n/ca);o.has(l)||(o.add(l),a.set(l,a.get(l)?.slice()??new Uint8Array(1024))),a.get(l)[t%ca*ca+n%ca]=i}if(!o.size)return e;for(let e of o)a.get(e).every(e=>e===0)&&a.delete(e);return{blocks:a}}function ma(e,t,n=1,r=0){for(let e=r;e<t.length;e+=n)t[e]=0;for(let[i,a]of e.blocks){let e=i%la*ca,o=Math.floor(i/la)*ca;for(let i=0;i<a.length;i++)t[((o+Math.floor(i/ca))*768+e+i%ca)*n+r]=a[i]}}function ha(e,t,n,r=1,i=0){for(let e=i;e<n.length;e+=r)n[e]=0;for(let a of e.segs.values()){if(w[a.type].barrier)continue;let e=E(a.type)+40,o=t.get(a.id),s=-99;for(let t of M(a).pts)if(!(t.s-s<9||ve(o,t.s)!==`open`)){s=t.s;for(let a=Math.max(0,ua(t.z-e));a<=Math.min(767,ua(t.z+e));a++){let o=e*e-(sa+(a+.5)*8-t.z)**2;if(o<=0)continue;let s=Math.sqrt(o);for(let e=Math.max(0,ua(t.x-s));e<=Math.min(767,ua(t.x+s));e++)n[(a*768+e)*r+i]=255}}}}var ga=1e5,_a=3.2,r={kind:`house`,size:[8,4,8,4],floors:[1,2],from:.16,time:18},ya={kind:`flats`,size:[16,12,13,5],floors:[4,9],from:.5,time:40},ba={kind:`shop`,size:[10,8,11,5],floors:[2,4],from:.16,time:22},xa={kind:`office`,size:[22,12,17,7],floors:[5,13],from:.55,time:50},Sa={kind:`tower`,size:[23,7,23,7],floors:[14,44],from:.76,time:90},Ca={homes:[r,ya,{...Sa,from:.82,floors:[12,30]}],village:[{...r,from:.31},{...ba,from:.35},{...ya,from:.5,floors:[3,6]}],shops:[ba,xa,{...Sa,from:.84}],core:[{...ba,from:.3,floors:[3,5]},{...xa,from:.5},Sa],works:[{kind:`shed`,size:[14,8,12,5],floors:[2,2],from:.14,time:20},{kind:`shed`,size:[28,16,20,9],floors:[3,3],from:.42,time:40}],farm:[{kind:`barn`,size:[10,4,14,5],floors:[2,2],from:.06,time:20}]},wa={house:0,shop:0,barn:0,shed:0,flats:1,office:1,tower:2},Ta=e=>wa[e.kind]+ +(e.kind===`shed`&&e.w>25),Ea={homes:[`house`,`flats`,`tower`],village:[`house`,`shop`,`flats`],shops:[`shop`,`office`,`tower`],core:[`shop`,`office`,`flats`,`tower`],works:[`shed`],farm:[`barn`]},eo=(e,t=100)=>Math.round(e*t)/t,to=class{g;seed;tick=0;nextId=ga;razed=new Set;access;fronts=[];owed=0;taken=new gr;byId=new Map;sites=[];constructor(e,t,n){if(this.g=e,this.seed=t,n){this.tick=n.tick,this.nextId=n.nextId;for(let e of n.razed)this.razed.add(e)}this.access=new ia(e.traffic);for(let t of e.buildings)this.claim(t);this.survey()}save(){return{tick:this.tick,nextId:this.nextId,razed:[...this.razed],built:this.g.buildings.filter(e=>e.id>=ga).map(e=>({...e}))}}survey(){this.fronts=[];let{net:e,zones:t,structures:n}=this.g;if(t.blocks.size)for(let r of e.segs.values()){if(w[r.type].barrier)continue;let e=M(r),i=n.get(r.id),a=E(r.type)+11;for(let n=9;n<e.length-9;n+=7){if(ve(i,n)!==`open`)continue;let o=N(e,n);for(let e of[1,-1]){let i=fa(t,o.x-o.tz*e*a,o.z+o.tx*e*a);i&&this.fronts.push({seg:r,side:e,s:n,zone:i})}}}}get frontage(){return this.fronts.length*7}circles(e){let t=Math.min(e.w,e.d)/2,n=Math.max(e.w,e.d),r=Math.max(1,Math.ceil(n/(t*1.5))),i=Math.cos(e.rot),a=Math.sin(e.rot),o=[];for(let s=0;s<r;s++){let c=r===1?0:(s/(r-1)*2-1)*(n/2-t),[l,u]=e.w>=e.d?[c,0]:[0,c];o.push({x:e.x+l*i+u*a,z:e.z-l*a+u*i,r:t})}return o}claim(e){this.byId.set(e.id,e);for(let t of this.circles(e))this.taken.add({owner:e.id,...t,y0:0,y1:1});e.until!==void 0&&this.sites.push(e)}free(e){this.byId.delete(e.id);for(let t of this.circles(e))this.taken.remove(e.id,t.x,t.z);this.sites=this.sites.filter(t=>t!==e)}step(){this.tick++;let e={added:[],removed:[],finished:[]};for(let t of this.sites)t.until<=this.tick&&e.finished.push(t);if(e.finished.length){this.sites=this.sites.filter(e=>e.until>this.tick);for(let t of e.finished)delete t.from,delete t.until}if(this.fronts.length){this.owed+=Math.min(6,Math.max(.6,this.fronts.length/60));for(let t=0;this.owed>=1;t++,this.owed--)this.attempt(t,e)}return e.added.length||e.removed.length||e.finished.length?e:null}attempt(e,t){let n=Math.imul(this.seed+1,0x9e3779b1)^Math.imul(this.tick+1,0x5f356495)^Math.imul(e+1,0xe336beb9)|0,r=()=>{n=n+0x6d2b79f5|0;let e=Math.imul(n^n>>>15,n|1);return(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296},{g:i}=this,a=this.fronts[Math.floor(r()*this.fronts.length)],o=(a.side>0?i.traffic.graph.links.get(`${a.seg.id}-`):void 0)??i.traffic.graph.links.get(`${a.seg.id}+`);if(!o)return;let{score:s}=this.access.score(o,(o.fwd?a.s-o.s0:o.s1-a.s)/o.length,a.zone),c=Ca[a.zone],l=this.access.demand(),u=c.length-1;for(;u>=0&&c[u].from>s;)u--;if(u<0)return;for(;u>0&&r()<(a.zone===`village`?.55:.3);)u--;let d=c[u],f=d.kind===`house`||d.kind===`flats`?l.homes:d.kind===`shop`?l.shops:d.kind===`barn`?1:a.zone===`core`?Math.max(.5,l.work):l.work;if(r()>f)return;let p=Math.min(1,Math.max(0,(s-d.from)/(1-d.from)*1.5)),m=d.floors[0]+Math.floor((d.floors[1]-d.floors[0]+.99)*r()*(.35+.65*p)),h=N(M(a.seg),a.s),g=d.size[0]+r()*d.size[1],_=d.size[2]+r()*d.size[3],v=d.kind===`house`&&r()<.35?22:0,y=E(a.seg.type)+(d.kind===`house`?5:d.kind===`barn`?9:3.8)+_/2+v;if(y+_/2>E(a.seg.type)+40+4)return;let b=eo(h.x-h.tz*a.side*y),x=eo(h.z+h.tx*a.side*y),S=eo(Math.atan2(-h.tz,h.tx)+(a.side>0?Math.PI:0),1e4);if(fa(i.zones,b,x)!==a.zone)return;let C=i.terrain,w=Math.cos(S),T=Math.sin(S),D=(e,t)=>C.heightAt(b+e*w+t*T,x-e*T+t*w),O=C.heightAt(b,x),k=Math.min(D(g/2,_/2),D(-g/2,_/2),D(g/2,-_/2),D(-g/2,-_/2));if(k<2.6||O-k>4||Math.abs(O-h.y)>5.5||Tr(i.space,b,x,w,-T,g+1,_+1,k-5,k+220))return;let A={id:this.nextId,kind:d.kind,x:b,z:x,y:eo(k),rot:S,w:eo(g),d:eo(_),h:eo(m*_a+(O-k)),seed:eo(r(),1e6),from:this.tick,until:this.tick+Math.round(d.time*(.8+m/(d.floors[1]*2.5)))},j=d.kind===`barn`?24:d.kind===`house`?2.2:1.3,P=new Set,ee=0;for(let e of this.circles(A))for(let t of this.taken.all(e.x,e.z,e.r+j)){let e=this.byId.get(t);if(!P.has(e)){if(!i.gone.has(t)){let n=fa(i.zones,e.x,e.z),r=n!==null&&t>=1e5&&!Ea[n].includes(e.kind);if(i.shapes.has(t)||e.until!==void 0||n!==a.zone||!r&&Ta(e)>=Ta(A))return;ee+=r?0:e.w*e.d*e.h}P.add(e)}}if(!(ee>A.w*A.d*A.h*.8)&&!(!P.size&&i.buildings.length-i.gone.size>=3e3)){this.nextId++;for(let e of P)this.free(e),e.id<1e5&&this.razed.add(e.id),t.removed.push(e);P.size&&(i.buildings=i.buildings.filter(e=>!P.has(e))),i.buildings.push(A),this.claim(A),t.added.push(A)}}},no=(e,t,n)=>typeof e==`number`&&e>=t&&e<=n,ro=class{cur;limit;past=[];future=[];constructor(e,t=100){this.cur=e,this.limit=t}get value(){return this.cur}get canUndo(){return this.past.length>0}get canRedo(){return this.future.length>0}push(e){this.past.push(this.cur),this.past.length>this.limit&&this.past.shift(),this.cur=e,this.future=[]}undo(){return this.past.length?(this.future.push(this.cur),this.cur=this.past.pop(),!0):!1}redo(){return this.future.length?(this.past.push(this.cur),this.cur=this.future.pop(),!0):!1}reset(e){this.cur=e,this.past=[],this.future=[]}},io=1500,ao=.75,oo=25,so=35,co=20,lo=.004,uo={signals:15e5,roundabout:4e6},fo={booth:6e6,tag:9e6},po=(e,t)=>t.reduce((t,n)=>t+(n.s1-n.s0)*w[e].cost*D[n.kind],0),mo=()=>({tax:0,trips:0,tolls:0,upkeep:0,prizes:0}),ho=34,go=[{id:`kasarwadi`,name:`Wake up Kasarwadi`,hint:`Build a quicker road to it, until 5 new buildings stand there`,prize:4e7,near:e=>(e.villages[1]??0)/5},{id:`toll`,name:`A road that pays`,hint:`Collect ₹1 Cr at toll gates`,prize:3e7,near:(e,t)=>t.tolled/1e7},{id:`people30`,name:`30,000 people`,hint:`Paint homes where access is good`,prize:3e7,near:e=>e.people/3e4},{id:`flow`,name:`Keep it moving`,hint:`Trips average ${ho} km/h for 3 months running, with Rush traffic`,prize:6e7,near:(e,t)=>t.swift/3},{id:`tower`,name:`First new tower`,hint:`Paint Towers where access is best`,prize:4e7,near:e=>e.towers},{id:`villages`,name:`Three growing villages`,hint:`25 new buildings in each village`,prize:8e7,near:e=>e.villages.reduce((e,t)=>e+Math.min(1,t/25),0)/Math.max(1,e.villages.length)},{id:`people40`,name:`40,000 people`,hint:`Keep homes, work and roads in step`,prize:8e7,near:e=>e.people/4e4}],_o=class{on;earned=2e8;month=1;now=mo();last=null;done=new Set;swift=0;tolled=0;speed=null;facts=null;part=0;from=null;prev=null;constructor(e,t){if(this.on=e,t){this.earned=t.earned,this.month=t.month,this.part=t.part,this.now={...t.now},this.last=t.last&&{...t.last},this.swift=t.swift,this.tolled=t.tolled;for(let e of t.done)this.done.add(e)}}save(e){return{earned:this.earned,spent:e,month:this.month,part:this.part,now:{...this.now},last:this.last&&{...this.last},done:[...this.done],swift:this.swift,tolled:this.tolled}}step(e){let t=this.prev??e;if(this.prev=this.facts=e,this.from??=e,!this.on)return this.from=e,[];let n=this.now,r=(e.people*oo+e.jobs*so)/60,i=(e.arrived-t.arrived)*co*io,a=(e.tolls-t.tolls)*io,o=e.roads*lo/60;if(n.tax+=r,n.trips+=i,n.tolls+=a,n.upkeep+=o,this.earned+=r+i+a-o,this.tolled+=a,++this.part>=60){let t=e.seconds-this.from.seconds;this.speed=t>0?(e.metres-this.from.metres)/t*3.6:null,this.swift=e.full&&e.arrived-this.from.arrived>=30&&this.speed!==null&&this.speed>=ho?this.swift+1:0,this.part=0,this.from=e,this.last=n,this.now=mo(),this.month++}let s=go.filter(t=>!this.done.has(t.id)&&t.near(e,this)>=1);for(let e of s)this.done.add(e.id),this.earned+=e.prize,this.now.prizes+=e.prize;return s}},vo=e=>typeof e==`number`&&Number.isFinite(e),yo=e=>!!e&&[`tax`,`trips`,`tolls`,`upkeep`,`prizes`].every(t=>vo(e[t])),bo=class{seed;terrain;buildings;history;structures;troughs;space;gone=new Set;shapes=new Map;standing=new gr;byId=new Map;traffic;growth;money;onGoals=()=>{};listeners=[];constructor(e,t,n,r,i,a=`sandbox`,o){this.seed=e,this.terrain=new nr(e);let s=function(e){let t=O(),n=n=>{let r={type:`street`,bridge:`auto`,start:{h:0},end:{h:0},midH:null,cross:`join`,...n},i=e=>[...t.nodes.values()].find(t=>Math.hypot(t.x-e.x,t.z-e.z)<14),a=i(r.curves[0][0]),o=i(r.curves[r.curves.length-1][3]);a&&(r.start={h:0,snap:{kind:`node`,id:a.id}}),o&&(r.end={h:0,snap:{kind:`node`,id:o.id}}),ur(t,e,r).ok&&(t=function(e,t,n){let r=ur(e,t,{type:`street`,bridge:`auto`,start:{h:0},end:{h:0},midH:null,cross:`join`,...n});if(!r.ok)throw Error(r.issues.map(e=>e.text).join(` `));return pr(e,r)}(t,e,r))},r=(e,t)=>({x:e,z:t});n({type:`avenue`,curves:[m(r(-220,-60),r(1500,-330),r(640,-90))]}),n({type:`street`,curves:[m(r(-1250,-420),r(-220,-60),r(-720,-330))]}),n({type:`avenue`,curves:[m(r(560,-900),r(700,330),r(560,-260))]}),n({curves:[m(r(150,-640),r(180,260),r(205,-200))]}),n({curves:[m(r(1010,-820),r(1080,240),r(1e3,-280))]}),n({curves:[m(r(1320,-760),r(1400,160),r(1350,-300))]}),n({curves:[m(r(-60,-420),r(1420,-640),r(680,-480))]}),n({curves:[m(r(20,200),r(1460,60),r(700,170))]}),n({type:`oneway`,curves:[m(r(150,-640),r(1010,-820),r(570,-760))]}),n({type:`lane`,curves:[m(r(380,-300),r(380,60),r(396,-110))]}),n({type:`lane`,curves:[m(r(870,-330),r(880,60),r(868,-110))]}),n({curves:[m(r(1400,160),r(1560,-1300),r(1640,-540))]}),n({type:`avenue`,curves:[m(r(700,330),r(760,1250),r(690,800))]}),n({curves:[m(r(760,1250),r(1150,1650),r(880,1500))]}),n({curves:[m(r(760,1250),r(-650,1500),r(80,1330))]});for(let e of yr)n({type:`lane`,curves:[m(r(e.x-170,e.z+90),r(e.x+150,e.z+130),r(e.x,e.z+150))]}),n({type:`lane`,curves:[p(r(e.x,e.z),r(e.x-10,e.z+200))]}),n({type:`lane`,curves:[m(r(e.x,e.z),r(e.x-200,e.z-120),r(e.x-90,e.z-90))]});return t}(this.terrain),c=function(e,t){let n=tr(e.seed*7919+13),r=[],i=new gr,a=_r(t,_e(t,e),e),o=1,s=e=>{let t=n();return e>.68?t<.26?`tower`:t<.62?`office`:`flats`:e>.42?t<.08?`tower`:t<.3?`office`:t<.75?`flats`:`shop`:e>.18?t<.4?`flats`:t<.7?`shop`:`house`:t<.88?`house`:`shed`};for(let c of[0,1,2,3])for(let l of t.segs.values()){let t=M(l),u=E(l.type);for(let l of[-1,1]){let d=8+n()*6;for(;d<t.length-8;){let f=N(t,d),p=br(f.x,f.z);if(p<=.02){d+=30;continue}let m=s(xr(f.x,f.z)?Math.max(.05,p-c*.09):p*.45),[h,g,_,v]=Cr[m],y=h+n()*g,b=_+n()*v,x=m===`house`?5+n()*9:3+n()*5,S=N(t,d+y/2),C=u+(m===`house`?5:3.5)+b/2+c*(30+n()*7),w=S.x-S.tz*l*C,T=S.z+S.tx*l*C;if(d+=y+x,n()>[.94,.8,.62,.45][c]*Math.min(1,p*3+.35))continue;let E=e.heightAt(w,T),D=Math.hypot(y,b)/2,O=(t,n)=>e.heightAt(w+S.tx*t-S.tz*n,T+S.tz*t+S.tx*n),k=Math.min(O(y/2,b/2),O(-y/2,b/2),O(y/2,-b/2),O(-y/2,-b/2));if(E<3||E-k>4||Tr(a,w,T,S.tx,S.tz,y,b,E-5,E+200)||i.hit(w,T,D*.86,0,1))continue;i.add({owner:o,x:w,z:T,r:D*.86,y0:0,y1:1});let A=1+.9*En(w/260,T/260,e.seed+3),j=m===`house`?1+Math.floor(n()*2.2):m===`shop`?2+Math.floor(n()*3):m===`shed`?2:m===`flats`?4+Math.floor(n()*5*A):m===`office`?5+Math.floor(n()*8*A):11+Math.floor(n()*n()*26*A);r.push({id:o++,kind:m,x:w,z:T,y:k,rot:Math.atan2(-S.tz,S.tx)+(l>0?Math.PI:0),w:y,d:b,h:j*wr+(E-k),seed:n()})}}}return r}(this.terrain,s),l=new Set(r?.razed);this.buildings=[...c.filter(e=>!l.has(e.id)),...(r?.built??[]).map(e=>({...e}))],this.byId=new Map(this.buildings.map(e=>[e.id,e])),this.history=new ro({net:t??s,zones:n??(e=>pa({blocks:new Map},yr.map(e=>({x:e.x,z:e.z+40,r:230})),`village`,e))(this.terrain),spent:o?.spent??0}),this.money=new _o(a===`challenge`,o),this.derive(),this.traffic=new wi(this.net,this.buildings,this.gone,e),this.traffic.base=c.reduce((e,t)=>e+ei[t.kind],0)*.53,this.traffic.prime(130),this.traffic.openTakings(i),this.growth=new to(this,e,r??void 0)}get net(){return this.history.value.net}get zones(){return this.history.value.zones}get canUndo(){return this.history.canUndo}get canRedo(){return this.history.canRedo}onChange(e){this.listeners.push(e)}derive(){this.structures=_e(this.net,this.terrain),this.troughs=function(e,t,n){let r=ye.get(e);if(r)return r;let i=new Map,a=t=>{let n=ie(e,t);return n.length===2&&n[0].seg.type===n[1].seg.type&&n[0].dx*n[1].dx+n[0].dz*n[1].dz<-.998?0:n.length===1?7:20};for(let r of e.segs.values()){let e=M(r),o=t.get(r.id),s=a(r.a),c=e.length-a(r.b),l=[];o.forEach((t,r)=>{if(t.kind!==`open`)return;let i=null,a=()=>{if(!i)return;let n=i.s0===t.s0&&o[r-1]?.kind===`tunnel`||i.s1===t.s1&&o[r+1]?.kind===`tunnel`,a=n?.6:1,u=Math.max(s*a,i.s0),d=Math.min(e.length-(e.length-c)*a,i.s1);d-u>(n?1:4)&&(i.deep>3||n)&&l.push({s0:u,s1:d}),i=null},u=[N(e,t.s0),...e.pts.filter(e=>e.s>t.s0&&e.s<t.s1),N(e,t.s1)];for(let e of u){let t=n.heightAt(e.x,e.z),r=t-e.y;r<.9||t<.6?a():(i??={s0:e.s,s1:e.s,deep:0},i.s1=e.s,i.deep=Math.max(i.deep,r))}a()}),l.length&&i.set(r.id,l)}return ye.set(e,i),i}(this.net,this.structures,this.terrain),this.space=_r(this.net,this.structures,this.terrain),{gone:this.gone,shapes:this.shapes}=this.settle(this.net,this.space),this.standing=this.stood()}stood(){return function(e,t,n){let r=new gr;for(let i of e){let e=Math.min(i.w,i.d)/2,a=Math.max(i.w,i.d),o=Math.max(1,Math.ceil(a/(e*1.5))),s=Math.cos(i.rot),c=Math.sin(i.rot),l=t.get(i.id)?.rest?L(i,Te(i,n)):Ee(i);for(let t=0;t<o;t++){let n=o===1?0:(t/(o-1)*2-1)*(a/2-e),[u,d]=i.w>=i.d?[n,0]:[0,n];r.add({owner:i.id,x:i.x+u*s+d*c,z:i.z-u*c+d*s,r:e,y0:i.y-4,y1:l})}}return r}(this.buildings.filter(e=>!this.gone.has(e.id)),this.shapes,this.terrain)}settle(e,t){let n=function(e,t,n,r){let i=new Map;for(let t of e)for(let e of t.keep??[]){let n=`${e.how}|${e.id}`,r=i.get(n);r?r.push(t):i.set(n,[t])}let a=new Map;for(let[e,o]of i){let[i,s]=e.split(`|`),c=Number(s),l=n.get(c);if(!l)continue;let u=o.reduce((e,t)=>E(t.type)>E(e.type)?t:e).type,d=o.map(e=>({s:e,pts:et(l,t(e),E(e.type))?.pts??[]})).filter(e=>e.pts.length);if(!d.length)continue;let f=a.get(c)??{open:null,rest:null};if(i===`through`)f.open=rt(l,r,st(d.map(e=>e.pts)),u);else{let e=d.map(e=>ot(l,r,e.pts,e.s.type)).filter(e=>e!==null);e.length&&(f.rest={half:Math.max(...e.map(e=>e.half)),at:e.flatMap(e=>e.at)})}(f.open||f.rest)&&a.set(c,f)}return a}(e.segs.values(),e=>M(e).pts,this.byId,this.terrain),r=Er(this.buildings,t,n.size?(t,r)=>{let i=n.get(r);return!!i&&!!e.segs.get(t)?.keep?.some(e=>e.id===r&&(e.how===`through`?i.open:i.rest))}:void 0);for(let e of r)n.delete(e);return{gone:r,shapes:n}}tell(e,t){for(let n of this.listeners)n(e,t)}changed(e){if(e.zones!==this.zones&&(e.net===this.net&&this.growth.survey(),this.tell(function(e,t){let n=[];for(let r of new Set([...e.blocks.keys(),...t.blocks.keys()])){if(e.blocks.get(r)===t.blocks.get(r))continue;let i=sa+r%la*256,a=sa+Math.floor(r/la)*256;n.push({x0:i,z0:a,x1:i+256,z1:a+256})}return n}(e.zones,this.zones),`zones`)),e.net===this.net)return;let t=e.net;this.derive(),this.traffic.setNetwork(this.net,this.gone),this.growth.survey(),this.growth.access.recount();let n=[];for(let[e,r]of[[t,this.net],[this.net,t]]){for(let[t,i]of e.segs){if(r.segs.get(t)===i)continue;let e=M(i);n.push({x0:e.minX-50,z0:e.minZ-50,x1:e.maxX+50,z1:e.maxZ+50})}for(let[t,i]of e.nodes)r.nodes.get(t)?.ctl!==i.ctl&&n.push({x0:i.x-60,z0:i.z-60,x1:i.x+60,z1:i.z+60})}this.tell(n,`net`)}apply(e,t=0){if(!this.can(t))return!1;let n=this.history.value,r={...n,...e,spent:n.spent+(this.money.on?t:0)};return r.net===n.net&&r.zones===n.zones||(this.history.push(r),this.changed(n)),!0}setZones(e){this.apply({zones:e})}get now(){return this.growth.tick+this.part/10}part=0;step(){if(this.traffic.step(),++this.part<10)return;this.part=0;let e=this.growth.step();e&&this.grew(e);let t=this.money.step(this.facts());t.length&&this.onGoals(t)}get balance(){return this.money.earned-this.history.value.spent}can(e){return!this.money.on||e<=0||e<=this.balance}get books(){return this.money.on||this.money.month>1?this.money.save(this.history.value.spent):null}worth=null;facts(){if(this.worth?.net!==this.net){let e=0;for(let t of this.net.segs.values())e+=po(t.type,this.structures.get(t.id));this.worth={net:this.net,value:e}}let e=this.traffic,{people:t,jobs:n}=this.growth.access.total,r=yr.map(()=>0),i=0;for(let e of this.buildings)e.id<1e5||e.until!==void 0||(e.kind===`tower`&&i++,yr.forEach((t,n)=>{Math.hypot(e.x-t.x,e.z-t.z)<t.r*1.3&&r[n]++}));return{people:t,jobs:n,arrived:e.arrived,metres:e.metres,seconds:e.seconds,tolls:e.takings,roads:this.worth.value,villages:r,towers:i,full:e.rate>=ci.rush}}refund(e){return e.reduce((e,t)=>{let n=this.net.segs.get(t);return e+(n?((e,t)=>e.own?po(e.type,t)*ao:0)(n,this.structures.get(t)):0)},0)}priceOf(e,t){return e.cost-(t===void 0?0:this.refund([t]))}priceOfChange(e){let t=_e(e,this.terrain),{gone:n}=this.settle(e,_r(e,t,this.terrain)),r=0;for(let[n,i]of e.segs){let e=this.net.segs.get(n);if(!e||e.type===i.type)continue;let a=po(i.type,t.get(n))-po(e.type,this.structures.get(n));r+=a>0?a:i.own?a*ao:0}for(let e of n)this.gone.has(e)||(r+=R(this.byId.get(e))*1.2);return r}grew(e){for(let t of e.removed)this.byId.delete(t.id),this.gone.delete(t.id);for(let t of e.added)this.byId.set(t.id,t);this.stand=null,(e.added.length||e.removed.length)&&(this.standing=this.stood()),(e.finished.length||e.removed.some(e=>e.until===void 0))&&(this.traffic.setBuildings(this.buildings,this.gone),this.growth.access.recount(!1)),this.tell([...e.added,...e.removed].map(e=>{let t=Math.hypot(e.w,e.d)/2+2;return{x0:e.x-t,z0:e.z-t,x1:e.x+t,z1:e.z+t}}),`buildings`)}building(e){return this.byId.get(e)}without(e){return e===void 0?this.net:ce(this.net,[e])}plan(e,t){let n=this.baseFor(t);if(this.stand?.net!==n){let e=n===this.net?this.gone:this.settle(n,_r(n,_e(n,this.terrain),this.terrain)).gone;this.stand={net:n,list:this.buildings.filter(t=>!e.has(t.id))}}return ur(n,this.terrain,e,this.stand.list)}stand=null;base=null;baseFor(e){return e===void 0?this.net:((this.base?.net!==this.net||this.base.id!==e)&&(this.base={net:this.net,id:e,value:this.without(e)}),this.base.value)}adopt(e,t=0){return this.apply({net:e},t)}retype(e){return this.apply({net:e},this.money.on?this.priceOfChange(e):0)}build(e,t,n=!1){let r=this.baseFor(t),i=pr(r,e,!0);if(n)for(let t of mr(r,e,i))i=de(i,t,{kind:`merge`});let a=t===void 0?void 0:this.net.segs.get(t)?.toll;if(a){let t=[...i.segs.values()].filter(t=>!r.segs.has(t.id)&&t.type===e.draft.type).sort((e,t)=>M(t).length-M(e).length)[0];t&&M(t).length>=70&&(i=le(i,t.id,{toll:{...a,at:.5}}))}return this.apply({net:i},this.priceOf(e,t))}canMerge(e,t){let n=this.baseFor(t);return e.ok&&!!(e.from||e.to)&&mr(n,e,pr(n,e)).length>0}demolish(e){this.apply({net:ce(this.net,e)},-this.refund(e))}setBridge(e,t){this.apply({net:le(this.net,e,{bridge:t})})}setToll(e,t){let n=this.net.segs.get(e);if(!n)return!1;if(!t){let{toll:t,...r}=n;return n.toll&&this.apply({net:{...this.net,segs:new Map(this.net.segs).set(e,r)}}),!0}let r=n.toll?.at??this.tollSpot(e);return r===null?!1:this.apply({net:le(this.net,e,{toll:{...t,at:r}})},n.toll?.tag===t.tag?0:fo[t.tag?`tag`:`booth`])||`poor`}tollSpot(e){let t=this.net.segs.get(e),n=M(t),r=this.traffic.graph.links.get(`${e}+`),i=this.structures.get(e),a=E(t.type)+.6;if(!r||r.length<70)return null;for(let t=0;t<r.length/2-26;t+=4)for(let o of[(r.s0+r.s1)/2+t,(r.s0+r.s1)/2-t]){let t=N(n,o);if([-6,0,6].every(e=>ve(i,o+e)!==`tunnel`)&&!this.standing.hit(t.x,t.z,a-.5,t.y+.5,t.y+8)&&!this.space.hit(t.x,t.z,a,t.y+2,t.y+9,e))return o/n.length}return null}setControl(e,t){return this.apply({net:de(this.net,e,t)},(this.net.nodes.get(e)?.ctl?.kind??`auto`)===t.kind?0:uo[t.kind]??0)}clearRoads(){this.apply({net:{...O(),nextId:this.net.nextId}},-this.refund([...this.net.segs.keys()]))}undo(){let e=this.history.value,t=this.history.undo();return t&&this.changed(e),t}redo(){let e=this.history.value,t=this.history.redo();return t&&this.changed(e),t}},xo=1e3,So=1001,Co=1002,wo=1003,To=1004,Eo=1005,es=1006,ts=1007,ns=1008,rs=1009,is=1010,as=1011,os=1012,ss=1013,cs=1014,ls=1015,us=1016,ds=1017,fs=1018,ps=1020,ms=35902,hs=35899,gs=1021,_s=1022,vs=1023,ys=1026,bs=1027,xs=1028,Ss=1029,Cs=1030,ws=1031,Ts=1033,Es=33776,ec=33777,tc=33778,nc=33779,rc=35840,ic=35841,ac=35842,oc=35843,sc=36196,cc=37492,lc=37496,uc=37488,dc=37489,fc=37490,pc=37491,mc=37808,hc=37809,gc=37810,_c=37811,vc=37812,yc=37813,bc=37814,xc=37815,Sc=37816,Cc=37817,wc=37818,Tc=37819,Ec=37820,el=37821,tl=36492,nl=36494,rl=36495,il=36283,al=36284,ol=36285,sl=36286,cl=2300,ll=2301,ul=2302,dl=2303,fl=2400,pl=2401,ml=2402,hl=3200,gl=`srgb`,_l=`srgb-linear`,vl=`linear`,yl=`srgb`,bl=7680,xl=35044,Sl=35048,Cl=2e3;function wl(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var Tl={};function El(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function eu(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function B(...e){e=eu(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function V(...e){e=eu(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function tu(...e){let t=e.join(` `);t in Tl||(Tl[t]=!0,B(...e))}var nu={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},ru=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},iu=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),au=Math.PI/180,ou=180/Math.PI;function su(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(iu[e&255]+iu[e>>8&255]+iu[e>>16&255]+iu[e>>24&255]+`-`+iu[t&255]+iu[t>>8&255]+`-`+iu[t>>16&15|64]+iu[t>>24&255]+`-`+iu[n&63|128]+iu[n>>8&255]+`-`+iu[n>>16&255]+iu[n>>24&255]+iu[r&255]+iu[r>>8&255]+iu[r>>16&255]+iu[r>>24&255]).toLowerCase()}function cu(e,t,n){return Math.max(t,Math.min(n,e))}function lu(e,t,n){return(1-n)*e+n*t}function uu(e){return 2**Math.floor(Math.log2(e))}function du(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}var H=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=cu(this.x,e.x,t.x),this.y=cu(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=cu(this.x,e,t),this.y=cu(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(cu(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(cu(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},fu=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:B(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(cu(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(mu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(mu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=cu(this.x,e.x,t.x),this.y=cu(this.y,e.y,t.y),this.z=cu(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=cu(this.x,e,t),this.y=cu(this.y,e,t),this.z=cu(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(cu(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return pu.copy(this).projectOnVector(e),this.sub(pu)}reflect(e){return this.sub(pu.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(cu(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},pu=new U,mu=new fu,W=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return tu(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(hu.makeScale(e,t)),this}rotate(e){return tu(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(hu.makeRotation(-e)),this}translate(e,t){return tu(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(hu.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},hu=new W,gu=new W().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_u=new W().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),vu=function(){let e={enabled:!0,workingColorSpace:_l,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=yu(e.r),e.g=yu(e.g),e.b=yu(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=bu(e.r),e.g=bu(e.g),e.b=bu(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?vl:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[_l]:{primaries:t,whitePoint:r,transfer:vl,toXYZ:gu,fromXYZ:_u,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:gl},outputColorSpaceConfig:{drawingBufferColorSpace:gl}},[gl]:{primaries:t,whitePoint:r,transfer:yl,toXYZ:gu,fromXYZ:_u,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:gl}}}),e}();function yu(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function bu(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var xu,Su=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{xu===void 0&&(xu=wl(`canvas`)),xu.width=e.width,xu.height=e.height;let t=xu.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=xu}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=wl(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=yu(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(yu(t[e]/255)*255):t[e]=yu(t[e]);return{data:t,width:e.width,height:e.height}}return B(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Cu=0,wu=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Cu++}),this.uuid=su(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Tu(r[t].image)):e.push(Tu(r[t]))}else e=Tu(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Tu(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Su.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(B(`Texture: Unable to serialize Texture.`),{})}var Eu=0,ed=new U,td=class e extends ru{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=So,i=So,a=es,o=ns,s=vs,c=rs,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Eu++}),this.uuid=su(),this.name=``,this.source=new wu(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new H(0,0),this.repeat=new H(1,1),this.center=new H(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new W,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ed).x}get height(){return this.source.getSize(ed).y}get depth(){return this.source.getSize(ed).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){B(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case xo:e.x-=Math.floor(e.x);break;case So:e.x=e.x<0?0:1;break;case Co:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case xo:e.y-=Math.floor(e.y);break;case So:e.y=e.y<0?0:1;break;case Co:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};td.DEFAULT_IMAGE=null,td.DEFAULT_MAPPING=300,td.DEFAULT_ANISOTROPY=1;var nd=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=cu(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=cu(this.x,e.x,t.x),this.y=cu(this.y,e.y,t.y),this.z=cu(this.z,e.z,t.z),this.w=cu(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=cu(this.x,e,t),this.y=cu(this.y,e,t),this.z=cu(this.z,e,t),this.w=cu(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(cu(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},rd=class extends ru{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:es,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new nd(0,0,e,t),this.scissorTest=!1,this.viewport=new nd(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new td({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:es,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new wu(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},id=class extends rd{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ad=class extends td{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=wo,this.minFilter=wo,this.wrapR=So,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},od=class extends td{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=wo,this.minFilter=wo,this.wrapR=So,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},sd=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/cd.setFromMatrixColumn(e,0).length(),i=1/cd.setFromMatrixColumn(e,1).length(),a=1/cd.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ud,e,dd)}lookAt(e,t,n){let r=this.elements;return md.subVectors(e,t),md.lengthSq()===0&&(md.z=1),md.normalize(),fd.crossVectors(n,md),fd.lengthSq()===0&&(Math.abs(n.z)===1?md.x+=1e-4:md.z+=1e-4,md.normalize(),fd.crossVectors(n,md)),fd.normalize(),pd.crossVectors(md,fd),r[0]=fd.x,r[4]=pd.x,r[8]=md.x,r[1]=fd.y,r[5]=pd.y,r[9]=md.y,r[2]=fd.z,r[6]=pd.z,r[10]=md.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],ee=r[11],te=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*ee,i[12]=a*w+o*O+s*M+c*te,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*ee,i[13]=l*w+u*O+d*M+f*te,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*ee,i[14]=p*w+m*O+h*M+g*te,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*ee,i[15]=_*w+v*O+y*M+b*te,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=cd.set(r[0],r[1],r[2]).length(),o=cd.set(r[4],r[5],r[6]).length(),s=cd.set(r[8],r[9],r[10]).length();i<0&&(a=-a),ld.copy(this);let c=1/a,l=1/o,u=1/s;return ld.elements[0]*=c,ld.elements[1]*=c,ld.elements[2]*=c,ld.elements[4]*=l,ld.elements[5]*=l,ld.elements[6]*=l,ld.elements[8]*=u,ld.elements[9]*=u,ld.elements[10]*=u,t.setFromRotationMatrix(ld),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Cl,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Cl,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},cd=new U,ld=new sd,ud=new U(0,0,0),dd=new U(1,1,1),fd=new U,pd=new U,md=new U,hd=new sd,gd=new fu,_d=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(cu(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-cu(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(cu(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-cu(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(cu(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-cu(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:B(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return hd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(hd,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return gd.setFromEuler(this),this.setFromQuaternion(gd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};_d.DEFAULT_ORDER=`XYZ`;var vd=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},yd=0,bd=new U,xd=new fu,Sd=new sd,Cd=new U,wd=new U,Td=new U,Ed=new fu,ef=new U(1,0,0),tf=new U(0,1,0),nf=new U(0,0,1),rf={type:`added`},af={type:`removed`},of={type:`childadded`,child:null},sf={type:`childremoved`,child:null},cf=!0,lf=!0,uf=class e extends ru{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:yd++}),this.uuid=su(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new U,n=new _d,r=new fu,i=new U(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new sd},normalMatrix:{value:new W}}),this.matrix=new sd,this.matrixWorld=new sd,this.matrixAutoUpdate=cf,this.matrixWorldAutoUpdate=lf,this.matrixWorldNeedsUpdate=!1,this.layers=new vd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return xd.setFromAxisAngle(e,t),this.quaternion.multiply(xd),this}rotateOnWorldAxis(e,t){return xd.setFromAxisAngle(e,t),this.quaternion.premultiply(xd),this}rotateX(e){return this.rotateOnAxis(ef,e)}rotateY(e){return this.rotateOnAxis(tf,e)}rotateZ(e){return this.rotateOnAxis(nf,e)}translateOnAxis(e,t){return bd.copy(e).applyQuaternion(this.quaternion),this.position.add(bd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ef,e)}translateY(e){return this.translateOnAxis(tf,e)}translateZ(e){return this.translateOnAxis(nf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Sd.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Cd.copy(e):Cd.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),wd.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Sd.lookAt(wd,Cd,this.up):Sd.lookAt(Cd,wd,this.up),this.quaternion.setFromRotationMatrix(Sd),r&&(Sd.extractRotation(r.matrixWorld),xd.setFromRotationMatrix(Sd),this.quaternion.premultiply(xd.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?V(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(rf),of.child=e,this.dispatchEvent(of),of.child=null):V(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(af),sf.child=e,this.dispatchEvent(sf),sf.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Sd.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Sd.multiply(e.parent.matrixWorld)),e.applyMatrix4(Sd),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(rf),of.child=e,this.dispatchEvent(of),of.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wd,e,Td),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wd,Ed,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return tu(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),cf}static set DEFAULT_MATRIX_AUTO_UPDATE(e){tu(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),cf=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return tu(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),lf}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){tu(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),lf=e}};uf.DEFAULT_UP=new U(0,1,0);var df=class extends uf{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ff={type:`move`},pf=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new df,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new df,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new df,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ff)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new df;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},mf={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},hf={h:0,s:0,l:0},gf={h:0,s:0,l:0};function _f(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var G=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=gl){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,vu.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=vu.workingColorSpace){return this.r=e,this.g=t,this.b=n,vu.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=vu.workingColorSpace){if(e=function(e,t){return(e%t+t)%t}(e,1),t=cu(t,0,1),n=cu(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=_f(i,r,e+1/3),this.g=_f(i,r,e),this.b=_f(i,r,e-1/3)}return vu.colorSpaceToWorking(this,r),this}setStyle(e,t=gl){function n(t){t!==void 0&&parseFloat(t)<1&&B(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:B(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);B(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=gl){let n=mf[e.toLowerCase()];return n===void 0?B(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=yu(e.r),this.g=yu(e.g),this.b=yu(e.b),this}copyLinearToSRGB(e){return this.r=bu(e.r),this.g=bu(e.g),this.b=bu(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=gl){return vu.workingToColorSpace(vf.copy(this),e),Math.round(cu(vf.r*255,0,255))*65536+Math.round(cu(vf.g*255,0,255))*256+Math.round(cu(vf.b*255,0,255))}getHexString(e=gl){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=vu.workingColorSpace){vu.workingToColorSpace(vf.copy(this),t);let n=vf.r,r=vf.g,i=vf.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=vu.workingColorSpace){return vu.workingToColorSpace(vf.copy(this),t),e.r=vf.r,e.g=vf.g,e.b=vf.b,e}getStyle(e=gl){vu.workingToColorSpace(vf.copy(this),e);let t=vf.r,n=vf.g,r=vf.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(hf),this.setHSL(hf.h+e,hf.s+t,hf.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(hf),e.getHSL(gf),hf.s===0&&(hf.h=gf.h),gf.s===0&&(gf.h=hf.h);let n=lu(hf.h,gf.h,t),r=lu(hf.s,gf.s,t),i=lu(hf.l,gf.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},vf=new G;G.NAMES=mf;var yf=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new G(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},bf=class extends uf{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new _d,this.environmentIntensity=1,this.environmentRotation=new _d,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},xf=new U,Sf=new U,Cf=new U,wf=new U,Tf=new U,Ef=new U,ep=new U,tp=new U,np=new U,rp=new U,ip=new nd,ap=new nd,op=new nd,sp=class e{constructor(e=new U,t=new U,n=new U){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),xf.subVectors(e,t),r.cross(xf);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){xf.subVectors(r,t),Sf.subVectors(n,t),Cf.subVectors(e,t);let a=xf.dot(xf),o=xf.dot(Sf),s=xf.dot(Cf),c=Sf.dot(Sf),l=Sf.dot(Cf),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,wf)!==null&&wf.x>=0&&wf.y>=0&&wf.x+wf.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,wf)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,wf.x),s.addScaledVector(a,wf.y),s.addScaledVector(o,wf.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ip.setScalar(0),ap.setScalar(0),op.setScalar(0),ip.fromBufferAttribute(e,t),ap.fromBufferAttribute(e,n),op.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ip,i.x),a.addScaledVector(ap,i.y),a.addScaledVector(op,i.z),a}static isFrontFacing(e,t,n,r){return xf.subVectors(n,t),Sf.subVectors(e,t),xf.cross(Sf).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return xf.subVectors(this.c,this.b),Sf.subVectors(this.a,this.b),xf.cross(Sf).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Tf.subVectors(r,n),Ef.subVectors(i,n),tp.subVectors(e,n);let s=Tf.dot(tp),c=Ef.dot(tp);if(s<=0&&c<=0)return t.copy(n);np.subVectors(e,r);let l=Tf.dot(np),u=Ef.dot(np);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Tf,a);rp.subVectors(e,i);let f=Tf.dot(rp),p=Ef.dot(rp);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Ef,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return ep.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(ep,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Tf,a).addScaledVector(Ef,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},cp=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(up.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(up.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=up.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,up):up.fromBufferAttribute(r,t),up.applyMatrix4(e.matrixWorld),this.expandByPoint(up);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),dp.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),dp.copy(e.boundingBox)),dp.applyMatrix4(e.matrixWorld),this.union(dp)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,up),up.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(vp),yp.subVectors(this.max,vp),fp.subVectors(e.a,vp),pp.subVectors(e.b,vp),mp.subVectors(e.c,vp),!Cp(Sp,fp,pp,mp,yp)))return!1;hp.subVectors(pp,fp),gp.subVectors(mp,pp),_p.subVectors(fp,mp);let t=[0,-hp.z,hp.y,0,-gp.z,gp.y,0,-_p.z,_p.y,hp.z,0,-hp.x,gp.z,0,-gp.x,_p.z,0,-_p.x,-hp.y,hp.x,0,-gp.y,gp.x,0,-_p.y,_p.x,0];return Cp(t,fp,pp,mp,yp)?(bp.crossVectors(hp,gp),t=[bp.x,bp.y,bp.z],Cp(t,fp,pp,mp,yp)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,up).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(up).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(lp[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),lp[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),lp[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),lp[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),lp[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),lp[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),lp[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),lp[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(lp)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},lp=[new U,new U,new U,new U,new U,new U,new U,new U],up=new U,dp=new cp,fp=new U,pp=new U,mp=new U,hp=new U,gp=new U,_p=new U,vp=new U,yp=new U,bp=new U,xp=new U,Sp=[1,0,0,0,1,0,0,0,1];function Cp(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){xp.fromArray(e,a);let o=i.x*Math.abs(xp.x)+i.y*Math.abs(xp.y)+i.z*Math.abs(xp.z),s=t.dot(xp),c=n.dot(xp),l=r.dot(xp);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var wp=new U,Tp=new H,Ep=0,em=class extends ru{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ep++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=xl,this.updateRanges=[],this.gpuType=ls,this.version=0,this._normalizationScale=e===void 0?void 0:du(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Tp.fromBufferAttribute(this,t),Tp.applyMatrix3(e),this.setXY(t,Tp.x,Tp.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)wp.fromBufferAttribute(this,t),wp.applyMatrix3(e),this.setXYZ(t,wp.x,wp.y,wp.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)wp.fromBufferAttribute(this,t),wp.applyMatrix4(e),this.setXYZ(t,wp.x,wp.y,wp.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)wp.fromBufferAttribute(this,t),wp.applyNormalMatrix(e),this.setXYZ(t,wp.x,wp.y,wp.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)wp.fromBufferAttribute(this,t),wp.transformDirection(e),this.setXYZ(t,wp.x,wp.y,wp.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?function(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=du(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?function(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=du(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}(e,this.array):Math.round(e*t)}},tm=class extends em{constructor(e,t,n){super(new Uint16Array(e),t,n)}},nm=class extends em{constructor(e,t,n){super(new Uint32Array(e),t,n)}},rm=class extends em{constructor(e,t,n){super(new Float32Array(e),t,n)}},im=new cp,am=new U,om=new U,sm=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?im.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;am.subVectors(e,this.center);let t=am.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(am,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(om.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(am.copy(e.center).add(om)),this.expandByPoint(am.copy(e.center).sub(om)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},cm=0,lm=new sd,um=new uf,dm=new U,fm=new cp,pm=new cp,mm=new U,hm=new U,gm=new U,_m=class e extends ru{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:cm++}),this.uuid=su(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?nm:tm)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new W().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return lm.makeRotationFromQuaternion(e),this.applyMatrix4(lm),this}rotateX(e){return lm.makeRotationX(e),this.applyMatrix4(lm),this}rotateY(e){return lm.makeRotationY(e),this.applyMatrix4(lm),this}rotateZ(e){return lm.makeRotationZ(e),this.applyMatrix4(lm),this}translate(e,t,n){return lm.makeTranslation(e,t,n),this.applyMatrix4(lm),this}scale(e,t,n){return lm.makeScale(e,t,n),this.applyMatrix4(lm),this}lookAt(e){return um.lookAt(e),um.updateMatrix(),this.applyMatrix4(um.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(dm).negate(),this.translate(dm.x,dm.y,dm.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new rm(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&B(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new cp);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];fm.setFromBufferAttribute(n),this.morphTargetsRelative?(hm.addVectors(this.boundingBox.min,fm.min),gm.addVectors(this.boundingBox.max,fm.max),this.boundingBox.expandByPoint(hm),this.boundingBox.expandByPoint(gm)):(this.boundingBox.expandByPoint(fm.min),this.boundingBox.expandByPoint(fm.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&V(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new sm);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new U,1/0);else if(e){let n=this.boundingSphere.center;if(fm.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];pm.setFromBufferAttribute(n),this.morphTargetsRelative?(hm.addVectors(fm.min,pm.min),gm.addVectors(fm.max,pm.max),fm.expandByPoint(hm),fm.expandByPoint(gm)):(fm.expandByPoint(pm.min),fm.expandByPoint(pm.max))}fm.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)mm.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(mm));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)mm.fromBufferAttribute(a,t),o&&(dm.fromBufferAttribute(e,t),mm.add(dm)),r=Math.max(r,n.distanceToSquared(mm))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&V(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){V(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new em(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new U,s[e]=new U;let l=new U,u=new U,d=new U,f=new H,p=new H,m=new H,h=new U,g=new U;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new U,b=new U,x=new U,S=new U;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new em(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new U,i=new U,a=new U,o=new U,s=new U,c=new U,l=new U,u=new U;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)mm.fromBufferAttribute(e,t),mm.normalize(),e.setXYZ(t,mm.x,mm.y,mm.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new em(a,r,i)}if(this.index===null)return B(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},vm=new U,ym=new U,bm=new W,xm=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=vm.subVectors(n,t).cross(ym.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(vm),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||bm.getNormalMatrix(e),r=this.coplanarPoint(vm).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Sm=0,Cm=class extends ru{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Sm++}),this.uuid=su(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new G(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bl,this.stencilZFail=bl,this.stencilZPass=bl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){B(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new G().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new xm().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new H().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new H().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},wm=new U,Tm=new U,Em=new U,eh=new U,th=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,wm)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=wm.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(wm.copy(this.origin).addScaledVector(this.direction,t),wm.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Tm.copy(e).add(t).multiplyScalar(.5),Em.copy(t).sub(e).normalize(),eh.copy(this.origin).sub(Tm);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Em),o=eh.dot(this.direction),s=-eh.dot(Em),c=eh.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Tm).addScaledVector(Em,d),f}intersectSphere(e,t){if(e.radius<0)return null;wm.subVectors(e.center,this.origin);let n=wm.dot(this.direction),r=wm.dot(wm)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,wm)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,ee=C/w,te=1/w,ne=T-P*D,re=E-ee*D,ie=O-P*A,ae=k-ee*A,oe=j-P*N,F=M-ee*N,se=oe*ae-F*ie,ce=ne*F-re*oe,le=ie*re-ae*ne;if(r){if(se<0||ce<0||le<0)return null}else if((se<0||ce<0||le<0)&&(se>0||ce>0||le>0))return null;let ue=se+ce+le;if(ue===0)return null;let de=te*(se*D+ce*A+le*N);return(ue>0?de<0:de>0)?null:this.at(de/ue,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},nh=class extends Cm{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new G(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _d,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},rh=new sd,ih=new th,ah=new sm,oh=new U,sh=new U,ch=new U,lh=new U,uh=new U,dh=new U,fh=new U,ph=new H,mh=new H,hh=new H,gh=new nd,_h=new nd,vh=new U,yh=new U,bh=class extends uf{constructor(e=new _m,t=new nh){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){_h.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(gh.fromBufferAttribute(a[e],t),o?_h.addScaledVector(gh,r):_h.addScaledVector(gh.sub(n),r))}n.add(_h)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ah.copy(n.boundingSphere),ah.applyMatrix4(i),ih.copy(e.ray).recast(e.near),ah.containsPoint(ih.origin)===!1&&(ih.intersectSphere(ah,oh)===null||ih.origin.distanceToSquared(oh)>(e.far-e.near)**2)||(rh.copy(i).invert(),ih.copy(e.ray).applyMatrix4(rh),(n.boundingBox===null||ih.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,ih)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=xh(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=xh(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=xh(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=xh(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function xh(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,sh),e.getVertexAttribute(`position`,c,ch),e.getVertexAttribute(`position`,l,lh);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;yh.copy(s),yh.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(yh);return c<n.near||c>n.far?null:{distance:c,point:yh.clone(),object:e}}(e,t,n,r,sh,ch,lh,vh);if(u){let t=new U;sp.getBarycoord(vh,sh,ch,lh,t),i&&(e.getVertexAttribute(`uv`,s,ph),e.getVertexAttribute(`uv`,c,mh),e.getVertexAttribute(`uv`,l,hh),u.uv=new H().addScaledVector(ph,t.x).addScaledVector(mh,t.y).addScaledVector(hh,t.z)),a&&(e.getVertexAttribute(`uv1`,s,ph),e.getVertexAttribute(`uv1`,c,mh),e.getVertexAttribute(`uv1`,l,hh),u.uv1=new H().addScaledVector(ph,t.x).addScaledVector(mh,t.y).addScaledVector(hh,t.z)),o&&(e.getVertexAttribute(`normal`,s,uh),e.getVertexAttribute(`normal`,c,dh),e.getVertexAttribute(`normal`,l,fh),u.normal=new U().addScaledVector(uh,t.x).addScaledVector(dh,t.y).addScaledVector(fh,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new U,materialIndex:0};sp.getNormal(sh,ch,lh,n.normal),u.face=n,u.barycoord=t}return u}var Sh=class extends td{constructor(e=null,t=1,n=1,r,i,a,o,s,c=wo,l=wo,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ch=class extends em{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},wh=new sd,Th=new sd,Eh=[],eg=new cp,tg=new sd,ng=new bh,rg=new sm,ig=class extends bh{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ch(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,tg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new cp),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,wh),eg.copy(e.boundingBox).applyMatrix4(wh),this.boundingBox.union(eg)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new sm),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,wh),rg.copy(e.boundingSphere).applyMatrix4(wh),this.boundingSphere.union(rg)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(ng.geometry=this.geometry,ng.material=this.material,ng.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),rg.copy(this.boundingSphere),rg.applyMatrix4(n),e.ray.intersectsSphere(rg)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,wh),Th.multiplyMatrices(n,wh),ng.matrixWorld=Th,ng.raycast(e,Eh);for(let e=0,n=Eh.length;e<n;e++){let n=Eh[e];n.instanceId=i,n.object=this,t.push(n)}Eh.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ch(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Sh(new Float32Array(r*this.count),r,this.count,xs,ls));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ag=new sm,og=new H(.5,.5),sg=new U,cg=class{constructor(e=new xm,t=new xm,n=new xm,r=new xm,i=new xm,a=new xm){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Cl,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ag.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ag.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ag)}intersectsSprite(e){return ag.center.set(0,0,0),ag.radius=.7071067811865476+og.distanceTo(e.center),ag.applyMatrix4(e.matrixWorld),this.intersectsSphere(ag)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(sg.x=r.normal.x>0?e.max.x:e.min.x,sg.y=r.normal.y>0?e.max.y:e.min.y,sg.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(sg)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},lg=new sd,ug=class e{constructor(){this.coordinateSystem=Cl,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];lg.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new cg),n[e].setFromProjectionMatrix(lg,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new cg),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},dg=class extends Cm{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new G(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},fg=new U,pg=new U,mg=new sd,hg=new th,gg=new sm,_g=new U,vg=new U,yg=class extends uf{constructor(e=new _m,t=new dg){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)fg.fromBufferAttribute(t,e-1),pg.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=fg.distanceTo(pg);e.setAttribute(`lineDistance`,new rm(n,1))}else B(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),gg.copy(n.boundingSphere),gg.applyMatrix4(r),gg.radius+=i,e.ray.intersectsSphere(gg)===!1)return;mg.copy(r).invert(),hg.copy(e.ray).applyMatrix4(mg);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=bg(this,e,hg,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=bg(this,e,hg,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=bg(this,e,hg,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=bg(this,e,hg,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function bg(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(fg.fromBufferAttribute(s,i),pg.fromBufferAttribute(s,a),n.distanceSqToSegment(fg,pg,_g,vg)>r)return;_g.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(_g);if(!(c<t.near||c>t.far))return{distance:c,point:vg.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var xg=new U,Sg=new U,Cg=class extends yg{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)xg.fromBufferAttribute(t,e),Sg.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+xg.distanceTo(Sg);e.setAttribute(`lineDistance`,new rm(n,1))}else B(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},wg=class extends td{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Tg=class extends td{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Eg=class extends td{constructor(e,t,n=cs,r,i,a,o=wo,s=wo,c,l=ys,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new wu(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},e_=class extends Eg{constructor(e,t=cs,n=301,r,i,a=wo,o=wo,s,c=ys){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},t_=class extends td{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},n_=class e extends _m{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new rm(c,3)),this.setAttribute(`normal`,new rm(l,3)),this.setAttribute(`uv`,new rm(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new U;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},r_=class e extends _m{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new U,_=new U,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new rm(u,3)),this.setAttribute(`normal`,new rm(d,3)),this.setAttribute(`uv`,new rm(f,2));function _(n){let i=p,a=new H,m=new U,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},i_=class e extends _m{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new U,r=new U,i=new U;for(let a=0;a<t.length;a+=3)c(t[a+0],n),c(t[a+1],r),c(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new U;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new U;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=u(e)/2/Math.PI+.5,r=d(e)/Math.PI+.5;a.push(n,1-r)}(function(){let e=new U,t=new U,n=new U,r=new U,o=new H,s=new H,c=new H;for(let d=0,f=0;d<i.length;d+=9,f+=6){e.set(i[d+0],i[d+1],i[d+2]),t.set(i[d+3],i[d+4],i[d+5]),n.set(i[d+6],i[d+7],i[d+8]),o.set(a[f+0],a[f+1]),s.set(a[f+2],a[f+3]),c.set(a[f+4],a[f+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=u(r);l(o,f+0,e,p),l(s,f+2,t,p),l(c,f+4,n,p)}})(),function(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}()}(),this.setAttribute(`position`,new rm(i,3)),this.setAttribute(`normal`,new rm(i.slice(),3)),this.setAttribute(`uv`,new rm(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(s(a[e][n+1]),s(a[e+1][n]),s(a[e][n])):(s(a[e][n+1]),s(a[e+1][n+1]),s(a[e+1][n]))}}function s(e){i.push(e.x,e.y,e.z)}function c(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function l(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function u(e){return Math.atan2(e.z,-e.x)}function d(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}};function a_(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=o_(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=o_(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(__(o))}i.sort(p_);for(let e=0;e<i.length;e++)n=m_(i[e],n);return n}(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return c_(a,o,n,s,c,l,0),o}function o_(e,t,n,r,i){let a;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=t1(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=t1(i/r|0,e[i],e[i+1],a);return a&&S_(a,a.next)&&(n1(a),a=a.next),a}function s_(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(S_(n,n.next)||x_(n.prev,n,n.next)===0)){if(n1(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function c_(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=g_(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}(i)}(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?u_(e,r,i,a):l_(e))t.push(c.i,e.i,l.i),n1(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=d_(s_(e),t),c_(e,t,n,r,i,a,2)):o===2&&f_(e,t,n,r,i,a):c_(s_(e),t,n,r,i,a,1);break}}}function l_(e){let t=e.prev,n=e.next;if(x_(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=Math.min(r,i,a),u=Math.min(o,s,c),d=Math.max(r,i,a),f=Math.max(o,s,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&y_(r,o,i,s,a,c,p.x,p.y)&&x_(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function u_(e,t,n,r){let i=e.prev,a=e.next;if(x_(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=Math.min(o,s,c),p=Math.min(l,u,d),m=Math.max(o,s,c),h=Math.max(l,u,d),g=g_(f,p,t,n,r),_=g_(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&y_(o,l,s,u,c,d,v.x,v.y)&&x_(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&y_(o,l,s,u,c,d,y.x,y.y)&&x_(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&y_(o,l,s,u,c,d,v.x,v.y)&&x_(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&y_(o,l,s,u,c,d,y.x,y.y)&&x_(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function d_(e,t){let n=e;do{let r=n.prev,i=n.next.next;!S_(r,i)&&C_(r,n,n.next,i)&&E_(r,i)&&E_(i,r)&&(t.push(r.i,n.i,i.i),n1(n),n1(n.next),n=e=i),n=n.next}while(n!==e);return s_(n)}function f_(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&b_(o,e)){let s=e1(o,e);o=s_(o,o.next),s=s_(s,s.next),c_(o,t,n,r,i,a,0),c_(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function p_(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function m_(e,t){let n=function(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(S_(e,n))return n;do{if(S_(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&v_(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);E_(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&h_(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}(e,t);if(!n)return t;let r=e1(n,e);return s_(r,r.next),s_(n,n.next)}function h_(e,t){return x_(e.prev,e,t.prev)<0&&x_(t.next,e,e.next)<0}function g_(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function __(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function v_(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function y_(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&v_(e,t,n,r,i,a,o,s)}function b_(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&C_(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(E_(e,t)&&E_(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(x_(e.prev,e,t.prev)||x_(e,t.prev,t))||S_(e,t)&&x_(e.prev,e,e.next)>0&&x_(t.prev,t,t.next)>0)}function x_(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function S_(e,t){return e.x===t.x&&e.y===t.y}function C_(e,t,n,r){let i=T_(x_(e,t,n)),a=T_(x_(e,t,r)),o=T_(x_(n,r,e)),s=T_(x_(n,r,t));return!!(i!==a&&o!==s||i===0&&w_(e,n,t)||a===0&&w_(e,r,t)||o===0&&w_(n,e,r)||s===0&&w_(n,t,r))}function w_(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function T_(e){return e>0?1:e<0?-1:0}function E_(e,t){return x_(e.prev,e,e.next)<0?x_(e,t,e.next)>=0&&x_(e,e.prev,t)>=0:x_(e,t,e.prev)<0||x_(e,e.next,t)<0}function e1(e,t){let n=r1(e.i,e.x,e.y),r=r1(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function t1(e,t,n,r){let i=r1(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function n1(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function r1(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var i1=class{static triangulate(e,t,n=2){return a_(e,t,n)}},a1=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];o1(e),s1(n,e);let a=e.length;t.forEach(o1);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,s1(n,t[e]);let o=i1.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function o1(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function s1(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var c1=class e extends i_{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},l1=class e extends _m{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new rm(p,3)),this.setAttribute(`normal`,new rm(m,3)),this.setAttribute(`uv`,new rm(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},u1=class e extends _m{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new U,d=new U,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new rm(p,3)),this.setAttribute(`normal`,new rm(m,3)),this.setAttribute(`uv`,new rm(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function d1(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(p1(i))i.isRenderTargetTexture?(B(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(p1(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function f1(e){let t={};for(let n=0;n<e.length;n++){let r=d1(e[n]);for(let e in r)t[e]=r[e]}return t}function p1(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function m1(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:vu.workingColorSpace}var h1={clone:d1,merge:f1},g1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,v1=class extends Cm{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=g1,this.fragmentShader=_1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=d1(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new G().setHex(r.value);break;case`v2`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new nd().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new sd().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},y1=class extends v1{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},b1=class extends Cm{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new G(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new G(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new H(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _d,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},x1=class extends Cm{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=hl,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},S1=class extends Cm{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function C1(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function w1(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var T1=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},E1=class extends T1{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:fl,endingEnd:fl}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case pl:i=e,o=2*t-n;break;case ml:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case pl:a=e,s=2*n-t;break;case ml:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},e0=class extends T1{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},t0=class extends T1{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},n0=class extends T1{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=a0(n,t,g,y,r);i[p]=r0(x,o,_,b,m)}return i}};function r0(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function i0(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function a0(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=r0(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=i0(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var o0=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=C1(t,this.TimeBufferType),this.values=C1(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:C1(e.times,Array),values:C1(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),w1(e.settings)&&(n.settings={inTangents:C1(e.settings.inTangents,Array),outTangents:C1(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new t0(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new e0(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new E1(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new n0(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case cl:t=this.InterpolantFactoryMethodDiscrete;break;case ll:t=this.InterpolantFactoryMethodLinear;break;case ul:t=this.InterpolantFactoryMethodSmooth;break;case dl:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return B(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return cl;case this.InterpolantFactoryMethodLinear:return ll;case this.InterpolantFactoryMethodSmooth:return ul;case this.InterpolantFactoryMethodBezier:return dl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;w1(this.settings)&&(s0(this.settings.inTangents,e),s0(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;w1(this.settings)&&(c0(this.settings.inTangents,e),c0(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(V(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(V(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){V(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){V(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){V(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ul,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,w1(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function s0(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function c0(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}o0.prototype.ValueTypeName=``,o0.prototype.TimeBufferType=Float32Array,o0.prototype.ValueBufferType=Float32Array,o0.prototype.DefaultInterpolation=ll;var l0=class extends o0{constructor(e,t,n){super(e,t,n)}};l0.prototype.ValueTypeName=`bool`,l0.prototype.ValueBufferType=Array,l0.prototype.DefaultInterpolation=cl,l0.prototype.InterpolantFactoryMethodLinear=void 0,l0.prototype.InterpolantFactoryMethodSmooth=void 0;var u0=class extends o0{constructor(e,t,n,r){super(e,t,n,r)}};u0.prototype.ValueTypeName=`color`;var d0=class extends o0{constructor(e,t,n,r){super(e,t,n,r)}};d0.prototype.ValueTypeName=`number`;var f0=class extends T1{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)fu.slerpFlat(i,0,a,c-o,a,c,s);return i}},p0=class extends o0{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new f0(this.times,this.values,this.getValueSize(),e)}};p0.prototype.ValueTypeName=`quaternion`,p0.prototype.InterpolantFactoryMethodSmooth=void 0;var m0=class extends o0{constructor(e,t,n){super(e,t,n)}};m0.prototype.ValueTypeName=`string`,m0.prototype.ValueBufferType=Array,m0.prototype.DefaultInterpolation=cl,m0.prototype.InterpolantFactoryMethodLinear=void 0,m0.prototype.InterpolantFactoryMethodSmooth=void 0;var h0=class extends o0{constructor(e,t,n,r){super(e,t,n,r)}};h0.prototype.ValueTypeName=`vector`;var g0=class extends uf{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new G(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},_0=class extends g0{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(uf.DEFAULT_UP),this.updateMatrix(),this.groundColor=new G(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},v0=new sd,y0=new U,b0=new U,x0=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new H(512,512),this.mapType=rs,this.map=null,this.mapPass=null,this.matrix=new sd,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new cg,this._frameExtents=new H(1,1),this._viewportCount=1,this._viewports=[new nd(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;y0.setFromMatrixPosition(e.matrixWorld),t.position.copy(y0),b0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(b0),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){v0.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(v0,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(v0)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},S0=new U,C0=new fu,w0=new U,T0=class extends uf{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new sd,this.projectionMatrix=new sd,this.projectionMatrixInverse=new sd,this.coordinateSystem=Cl,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(S0,C0,w0),w0.x===1&&w0.y===1&&w0.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(S0,C0,w0.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(S0,C0,w0),w0.x===1&&w0.y===1&&w0.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(S0,C0,w0.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},E0=new U,ev=new H,tv=new H,nv=class extends T0{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ou*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(au*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ou*2*Math.atan(Math.tan(au*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){E0.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(E0.x,E0.y).multiplyScalar(-e/E0.z),E0.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(E0.x,E0.y).multiplyScalar(-e/E0.z)}getViewSize(e,t){return this.getViewBounds(e,ev,tv),t.subVectors(tv,ev)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(au*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},rv=class extends T0{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},iv=class extends x0{constructor(){super(new rv(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},av=class extends g0{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(uf.DEFAULT_UP),this.updateMatrix(),this.target=new uf,this.shadow=new iv}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},ov=-90,sv=1,cv=class extends uf{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new nv(ov,sv,e,t);r.layers=this.layers,this.add(r);let i=new nv(ov,sv,e,t);i.layers=this.layers,this.add(i);let a=new nv(ov,sv,e,t);a.layers=this.layers,this.add(a);let o=new nv(ov,sv,e,t);o.layers=this.layers,this.add(o);let s=new nv(ov,sv,e,t);s.layers=this.layers,this.add(s);let c=new nv(ov,sv,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},lv=class extends nv{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},uv=RegExp(`[\\[\\]\\.:\\/]`,`g`),dv=`[^\\[\\]\\.:\\/]`,fv=`((?:WC+[\\/:])*)`.replace(`WC`,dv),pv=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,dv),mv=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,dv),hv=RegExp(`^`+fv+`([^\\[\\]:\\/]+)?`+pv+mv+`$`),gv=[`material`,`materials`,`bones`,`map`],_v=[`__proto__`,`constructor`,`prototype`],vv=class{constructor(e,t,n){let r=n||yv.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},yv=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(uv,``)}static parseTrackName(e){let t=hv.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);gv.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){B(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(_v.includes(r)||_v.includes(n.objectIndex)||_v.includes(i)||_v.includes(a)){V(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){V(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){V(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){V(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){V(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){V(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){V(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){V(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};function bv(e,t,n,r){let i=function(e){switch(e){case rs:case is:return{byteLength:1,components:1};case os:case as:case us:return{byteLength:2,components:1};case ds:case fs:return{byteLength:2,components:4};case cs:case ss:case ls:return{byteLength:4,components:1};case ms:case hs:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case gs:return e*t;case xs:case Ss:return e*t/i.components*i.byteLength;case Cs:case ws:return e*t*2/i.components*i.byteLength;case _s:return e*t*3/i.components*i.byteLength;case vs:case Ts:return e*t*4/i.components*i.byteLength;case Es:case ec:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case tc:case nc:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ic:case oc:return Math.max(e,16)*Math.max(t,8)/4;case rc:case ac:return Math.max(e,8)*Math.max(t,8)/2;case sc:case cc:case uc:case dc:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case lc:case fc:case pc:case mc:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case hc:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case gc:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case _c:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case vc:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case yc:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case bc:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case xc:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Sc:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Cc:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case wc:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Tc:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Ec:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case el:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case tl:case nl:case rl:return Math.ceil(e/4)*Math.ceil(t/4)*16;case il:case al:return Math.ceil(e/4)*Math.ceil(t/4)*8;case ol:case sl:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}yv.Composite=vv,yv.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},yv.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},yv.prototype.GetterByBindingType=[yv.prototype._getValue_direct,yv.prototype._getValue_array,yv.prototype._getValue_arrayElement,yv.prototype._getValue_toArray],yv.prototype.SetterByBindingTypeAndVersioning=[[yv.prototype._setValue_direct,yv.prototype._setValue_direct_setNeedsUpdate,yv.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[yv.prototype._setValue_array,yv.prototype._setValue_array_setNeedsUpdate,yv.prototype._setValue_array_setMatrixWorldNeedsUpdate],[yv.prototype._setValue_arrayElement,yv.prototype._setValue_arrayElement_setNeedsUpdate,yv.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[yv.prototype._setValue_fromArray,yv.prototype._setValue_fromArray_setNeedsUpdate,yv.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?B(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function xv(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Sv(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var K={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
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
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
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
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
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
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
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
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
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
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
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
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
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
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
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
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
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
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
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
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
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
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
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
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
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
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
}`,distance_vert:`#define DISTANCE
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
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
}`,linedashed_frag:`uniform vec3 diffuse;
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
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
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
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
}`,shadow_vert:`#include <common>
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
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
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
}`,sprite_frag:`uniform vec3 diffuse;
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
}`},Cv=class extends id{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new wg(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new n_(5,5,5),i=new v1({name:`CubemapFromEquirect`,uniforms:d1(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new bh(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=es),new cv(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},wv=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new cv(1,10,null),this._boxMesh=new bh(new n_(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=ty(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=ey(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ty(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ey(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Tv(e,t,n){return new Cv(e,{minFilter:ns,generateMipmaps:t,type:us,colorSpace:_l,depthBuffer:n})}function Ev(e,t,n){return new v1({name:e,uniforms:t,vertexShader:K.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function ey(e){return Ev(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function ty(e){return Ev(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var ny=256,ry=256,iy=512,ay=class{constructor(e){this._cubeMapGenerator=new wv(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(uu(6/i),16),ny),o=Math.min(2*a,ry),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Tv(a,!1,!1),n.texture.minFilter=es);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=Ev(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(uu(n),ry),iy);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Tv(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},q={common:{diffuse:{value:new G(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new W}},envmap:{envMap:{value:null},envMapRotation:{value:new W},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new W}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new W}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new W},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new W},normalScale:{value:new H(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new W},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new W}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new W}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new W}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new G(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new G(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0},uvTransform:{value:new W}},sprite:{diffuse:{value:new G(0xffffff)},opacity:{value:1},center:{value:new H(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}}},oy={basic:{uniforms:f1([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.fog]),vertexShader:K.meshbasic_vert,fragmentShader:K.meshbasic_frag},lambert:{uniforms:f1([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new G(0)},envMapIntensity:{value:1}}]),vertexShader:K.meshlambert_vert,fragmentShader:K.meshlambert_frag},phong:{uniforms:f1([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new G(0)},specular:{value:new G(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:K.meshphong_vert,fragmentShader:K.meshphong_frag},standard:{uniforms:f1([q.common,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.roughnessmap,q.metalnessmap,q.fog,q.lights,{emissive:{value:new G(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:K.meshphysical_vert,fragmentShader:K.meshphysical_frag},toon:{uniforms:f1([q.common,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.gradientmap,q.fog,q.lights,{emissive:{value:new G(0)}}]),vertexShader:K.meshtoon_vert,fragmentShader:K.meshtoon_frag},matcap:{uniforms:f1([q.common,q.bumpmap,q.normalmap,q.displacementmap,q.fog,{matcap:{value:null}}]),vertexShader:K.meshmatcap_vert,fragmentShader:K.meshmatcap_frag},points:{uniforms:f1([q.points,q.fog]),vertexShader:K.points_vert,fragmentShader:K.points_frag},dashed:{uniforms:f1([q.common,q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:K.linedashed_vert,fragmentShader:K.linedashed_frag},depth:{uniforms:f1([q.common,q.displacementmap]),vertexShader:K.depth_vert,fragmentShader:K.depth_frag},normal:{uniforms:f1([q.common,q.bumpmap,q.normalmap,q.displacementmap,{opacity:{value:1}}]),vertexShader:K.meshnormal_vert,fragmentShader:K.meshnormal_frag},sprite:{uniforms:f1([q.sprite,q.fog]),vertexShader:K.sprite_vert,fragmentShader:K.sprite_frag},background:{uniforms:{uvTransform:{value:new W},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:K.background_vert,fragmentShader:K.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new W}},vertexShader:K.backgroundCube_vert,fragmentShader:K.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:K.cube_vert,fragmentShader:K.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:K.equirect_vert,fragmentShader:K.equirect_frag},distance:{uniforms:f1([q.common,q.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:K.distance_vert,fragmentShader:K.distance_frag},shadow:{uniforms:f1([q.lights,q.fog,{color:{value:new G(0)},opacity:{value:1}}]),vertexShader:K.shadow_vert,fragmentShader:K.shadow_frag}};oy.physical={uniforms:f1([oy.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new W},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new W},clearcoatNormalScale:{value:new H(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new W},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new W},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new W},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new W},sheen:{value:0},sheenColor:{value:new G(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new W},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new W},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new W},transmissionSamplerSize:{value:new H},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new W},attenuationDistance:{value:0},attenuationColor:{value:new G(0)},specularColor:{value:new G(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new W},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new W},anisotropyVector:{value:new H},anisotropyMap:{value:null},anisotropyMapTransform:{value:new W}}]),vertexShader:K.meshphysical_vert,fragmentShader:K.meshphysical_frag};var sy={r:0,b:0,g:0},cy=new sd,ly=new W;ly.set(-1,0,0,0,1,0,0,0,1);function uy(e,t,n,r,i,a){let o=new G(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new ay(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(sy,m1(e)),n.buffers.color.setClear(sy.r,sy.g,sy.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new bh(new n_(1,1,1),new v1({name:`BackgroundCubeMaterial`,uniforms:d1(oy.backgroundCube.uniforms),vertexShader:oy.backgroundCube.vertexShader,fragmentShader:oy.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(cy.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ly),l.material.toneMapped=vu.getTransfer(i.colorSpace)!==yl,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new bh(new l1(2,2),new v1({name:`BackgroundMaterial`,uniforms:d1(oy.background.uniforms),vertexShader:oy.background.vertexShader,fragmentShader:oy.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=vu.getTransfer(i.colorSpace)!==yl,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function dy(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function fy(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function py(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(B(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&B(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&B(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function my(e){let t=this,n=null,r=0,i=!1,a=!1,o=new xm,s=new W,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var hy=256,gy=3,_y=20,vy=256,yy=16,by=3,xy=new U,Sy=new G,Cy=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new wv(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=xy}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Sy));let h=new cv(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(hy,uu(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?hy:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Tv(e,!1,!1),n=Math.log2(e)-gy;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Tv(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Ev(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${vy}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=Ev(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:yy}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/yy);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-by)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(vy*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Ev(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${_y}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function wy(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new Cy(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new Cy(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new Cv(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function Ty(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&tu(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Ey(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?nm:tm)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function e2(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function t2(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:V(`WebGLInfo: Unknown draw mode:`,r)}}}}function n2(e,t,n){let r=new WeakMap,i=new nd;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new ad(h,p,m,u);g.type=ls,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new H(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function r2(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var i2={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function a2(e,t,n,r,i,a){let o=new id(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new _m;u.setAttribute(`position`,new rm([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new rm([0,2,0,0,2,0],2));let d=new y1({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new bh(u,d),p=new rv(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new id(t,n,{type:us,depthBuffer:!1,stencilBuffer:!1}),c=new id(t,n,{type:us,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Eg(t,n),a===!0&&(l.format=bs,l.type=ps)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},vu.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=i2[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var o2=new td,s2=new Eg(1,1),c2=new e_(1),l2=new ad,u2=new od,d2=new wg,f2=[],p2=[],m2=new Float32Array(16),h2=new Float32Array(9),g2=new Float32Array(4);function _2(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=f2[i];if(a===void 0&&(a=new Float32Array(i),f2[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function v2(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function y2(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function b2(e,t){let n=p2[t];n===void 0&&(n=new Int32Array(t),p2[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function x2(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function S2(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(v2(n,t))return;e.uniform2fv(this.addr,t),y2(n,t)}}function C2(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(v2(n,t))return;e.uniform3fv(this.addr,t),y2(n,t)}}function w2(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(v2(n,t))return;e.uniform4fv(this.addr,t),y2(n,t)}}function T2(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(v2(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),y2(n,t)}else{if(v2(n,r))return;g2.set(r),e.uniformMatrix2fv(this.addr,!1,g2),y2(n,r)}}function E2(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(v2(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),y2(n,t)}else{if(v2(n,r))return;h2.set(r),e.uniformMatrix3fv(this.addr,!1,h2),y2(n,r)}}function e4(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(v2(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),y2(n,t)}else{if(v2(n,r))return;m2.set(r),e.uniformMatrix4fv(this.addr,!1,m2),y2(n,r)}}function t4(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function n4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(v2(n,t))return;e.uniform2iv(this.addr,t),y2(n,t)}}function r4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(v2(n,t))return;e.uniform3iv(this.addr,t),y2(n,t)}}function i4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(v2(n,t))return;e.uniform4iv(this.addr,t),y2(n,t)}}function a4(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function o4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(v2(n,t))return;e.uniform2uiv(this.addr,t),y2(n,t)}}function s4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(v2(n,t))return;e.uniform3uiv(this.addr,t),y2(n,t)}}function c4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(v2(n,t))return;e.uniform4uiv(this.addr,t),y2(n,t)}}function l4(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function u4(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?l4(s2):o2,n.setTexture2D(t||a,i)}function d4(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||u2,i)}function f4(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?l4(c2):d2,n.setTextureCube(t||a,i)}function p4(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||l2,i)}function m4(e,t){e.uniform1fv(this.addr,t)}function h4(e,t){let n=_2(t,this.size,2);e.uniform2fv(this.addr,n)}function g4(e,t){let n=_2(t,this.size,3);e.uniform3fv(this.addr,n)}function _4(e,t){let n=_2(t,this.size,4);e.uniform4fv(this.addr,n)}function v4(e,t){let n=_2(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function y4(e,t){let n=_2(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function b4(e,t){let n=_2(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function x4(e,t){e.uniform1iv(this.addr,t)}function S4(e,t){e.uniform2iv(this.addr,t)}function C4(e,t){e.uniform3iv(this.addr,t)}function w4(e,t){e.uniform4iv(this.addr,t)}function T4(e,t){e.uniform1uiv(this.addr,t)}function E4(e,t){e.uniform2uiv(this.addr,t)}function e3(e,t){e.uniform3uiv(this.addr,t)}function t3(e,t){e.uniform4uiv(this.addr,t)}function n3(e,t,n){let r=this.cache,i=t.length,a=b2(n,i),o;v2(r,a)||(e.uniform1iv(this.addr,a),y2(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?l4(s2):o2;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function r3(e,t,n){let r=this.cache,i=t.length,a=b2(n,i);v2(r,a)||(e.uniform1iv(this.addr,a),y2(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||u2,a[e])}function i3(e,t,n){let r=this.cache,i=t.length,a=b2(n,i),o;v2(r,a)||(e.uniform1iv(this.addr,a),y2(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?l4(c2):d2;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function a3(e,t,n){let r=this.cache,i=t.length,a=b2(n,i);v2(r,a)||(e.uniform1iv(this.addr,a),y2(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||l2,a[e])}var o3=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return x2;case 35664:return S2;case 35665:return C2;case 35666:return w2;case 35674:return T2;case 35675:return E2;case 35676:return e4;case 5124:case 35670:return t4;case 35667:case 35671:return n4;case 35668:case 35672:return r4;case 35669:case 35673:return i4;case 5125:return a4;case 36294:return o4;case 36295:return s4;case 36296:return c4;case 35678:case 36198:case 36298:case 36306:case 35682:return u4;case 35679:case 36299:case 36307:return d4;case 35680:case 36300:case 36308:case 36293:return f4;case 36289:case 36303:case 36311:case 36292:return p4}}(t.type)}},s3=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return m4;case 35664:return h4;case 35665:return g4;case 35666:return _4;case 35674:return v4;case 35675:return y4;case 35676:return b4;case 5124:case 35670:return x4;case 35667:case 35671:return S4;case 35668:case 35672:return C4;case 35669:case 35673:return w4;case 5125:return T4;case 36294:return E4;case 36295:return e3;case 36296:return t3;case 35678:case 36198:case 36298:case 36306:case 35682:return n3;case 35679:case 36299:case 36307:return r3;case 35680:case 36300:case 36308:case 36293:return i3;case 36289:case 36303:case 36311:case 36292:return a3}}(t.type)}},c3=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},l3=/(\w+)(\])?(\[|\.)?/g;function u3(e,t){e.seq.push(t),e.map[t.id]=t}function d3(e,t,n){let r=e.name,i=r.length;for(l3.lastIndex=0;;){let a=l3.exec(r),o=l3.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){u3(n,l===void 0?new o3(s,e,t):new s3(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new c3(s),u3(n,e)),n=e}}}var f3=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);d3(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function p3(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var m3=37297,h3=0,g3=new W;function _3(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var v3={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},y3=new U;function b3(e){return e!==``}function x3(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function S3(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var C3=/^[ \t]*#include +<([\w\d./]+)>/gm;function w3(e){return e.replace(C3,T3)}function T3(e,t){let n=K[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return w3(n)}var E3=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function e6(e){return e.replace(E3,t6)}function t6(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function n6(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var r6={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},i6={302:`ENVMAP_MODE_REFRACTION`},a6={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function o6(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return r6[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:i6[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:a6[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(b3).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(b3).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(b3).join(`
`)).length>0&&(g+=`
`)):(h=[n6(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(b3).join(`
`),g=[n6(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:K.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=v3[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,K.colorspace_pars_fragment,function(e,t){let n=function(e){vu._getMatrix(g3,vu.workingColorSpace,e);let t=`mat3( ${g3.elements.map(e=>e.toFixed(4))} )`;switch(vu.getTransfer(e)){case vl:return[t,`LinearTransferOETF`];case yl:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(vu.getLuminanceCoefficients(y3),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${y3.x.toFixed(4)}, ${y3.y.toFixed(4)}, ${y3.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(b3).join(`
`)),o=w3(o),o=x3(o,n),o=S3(o,n),s=w3(s),s=x3(s,n),s=S3(s,n),o=e6(o),s=e6(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=p3(i,i.VERTEX_SHADER,v),x=p3(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=_3(i,b,`vertex`),n=_3(i,x,`fragment`);V(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new f3(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,m3)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=h3++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var s6=0,c6=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new l6(e),t.set(e,n)),n}},l6=class{constructor(e){this.id=s6++,this.code=e,this.usedTimes=0}};function u6(e,t,n,r,i,a){let o=new vd,s=new c6,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=oy[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,P=m.isBatchedMesh===!0,ee=!!i.map,te=!!i.matcap,ne=!!x,re=ne&&x.isPMREMTexture===!0,ie=!!i.aoMap,ae=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,F=!!i.normalMap,se=!!i.displacementMap,ce=!!i.emissiveMap,le=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,ge=i.iridescence>0,_e=i.sheen>0,ve=i.transmission>0,ye=de&&!!i.anisotropyMap,be=fe&&!!i.clearcoatMap,xe=fe&&!!i.clearcoatNormalMap,Se=fe&&!!i.clearcoatRoughnessMap,I=pe&&!!i.diffuseRoughnessMap,Ce=ge&&!!i.iridescenceMap,we=ge&&!!i.iridescenceThicknessMap,Te=_e&&!!i.sheenColorMap,L=_e&&!!i.sheenRoughnessMap,Ee=!!i.specularMap,R=!!i.specularColorMap,z=!!i.specularIntensityMap,et=ve&&!!i.transmissionMap,tt=ve&&!!i.thicknessMap,nt=!!i.gradientMap,rt=!!i.alphaMap,it=i.alphaTest>0,at=!!i.alphaHash,ot=!!i.extensions,st=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(st=e.toneMapping);let ct=re?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,lt={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:P,batchingColor:P&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:vu.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ee,matcap:te,envMap:ne,envMapMode:ne&&x.mapping,envMapPMREM:re,envMapMaxLod:re?ct.length-1:null,envMapSize:re?ct[0].width:null,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:F,displacementMap:se,emissiveMap:ce,normalMapObjectSpace:F&&i.normalMapType===1,normalMapTangentSpace:F&&i.normalMapType===0,packedNormalMap:F&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:le,roughnessMap:ue,anisotropy:de,anisotropyMap:ye,clearcoat:fe,clearcoatMap:be,clearcoatNormalMap:xe,clearcoatRoughnessMap:Se,diffuseRoughness:pe,diffuseRoughnessMap:I,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:Ce,iridescenceThicknessMap:we,sheen:_e,sheenColorMap:Te,sheenRoughnessMap:L,specularMap:Ee,specularColorMap:R,specularIntensityMap:z,transmission:ve,transmissionMap:et,thicknessMap:tt,gradientMap:nt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:rt,alphaTest:it,alphaHash:at,combine:i.combine,mapUv:ee&&p(i.map.channel),aoMapUv:ie&&p(i.aoMap.channel),lightMapUv:ae&&p(i.lightMap.channel),bumpMapUv:oe&&p(i.bumpMap.channel),normalMapUv:F&&p(i.normalMap.channel),displacementMapUv:se&&p(i.displacementMap.channel),emissiveMapUv:ce&&p(i.emissiveMap.channel),metalnessMapUv:le&&p(i.metalnessMap.channel),roughnessMapUv:ue&&p(i.roughnessMap.channel),anisotropyMapUv:ye&&p(i.anisotropyMap.channel),clearcoatMapUv:be&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:xe&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Se&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:I&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Ce&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:we&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Te&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:L&&p(i.sheenRoughnessMap.channel),specularMapUv:Ee&&p(i.specularMap.channel),specularColorMapUv:R&&p(i.specularColorMap.channel),specularIntensityMapUv:z&&p(i.specularIntensityMap.channel),transmissionMapUv:et&&p(i.transmissionMap.channel),thicknessMapUv:tt&&p(i.thicknessMap.channel),alphaMapUv:rt&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(F||de),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ee||rt),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&F===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:st,decodeVideoTexture:ee&&i.map.isVideoTexture===!0&&vu.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&i.emissiveMap.isVideoTexture===!0&&vu.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ot&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ot&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return lt.vertexUv1s=c.has(1),lt.vertexUv2s=c.has(2),lt.vertexUv3s=c.has(3),c.clear(),lt},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=oy[t];n=h1.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new o6(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function d6(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function f6(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function p6(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function m6(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||f6),r.length>1&&r.sort(t||p6),i.length>1&&i.sort(t||p6)}}}function h6(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new m6,e.set(t,[i])):n>=r.length?(i=new m6,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function g6(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new U,color:new G};break;case`SpotLight`:n={position:new U,direction:new U,color:new G,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new U,color:new G,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new U,skyColor:new G,groundColor:new G};break;case`RectAreaLight`:n={color:new G,position:new U,halfWidth:new U,halfHeight:new U}}return e[t.id]=n,n}}}var _6=0;function v6(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function y6(e){let t=new g6,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new H};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new H,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new U,a=new sd,o=new sd;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(v6);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=q.LTC_FLOAT_1,r.rectAreaLTC2=q.LTC_FLOAT_2):(r.rectAreaLTC1=q.LTC_HALF_1,r.rectAreaLTC2=q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=_6++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function b6(e){let t=new y6(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function x6(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new b6(e),t.set(n,[a])):r>=i.length?(a=new b6(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var S6=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,C6=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,w6=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],T6=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],E6=new sd,eb=new U,tb=new U;function nb(e,t,n){let r=new cg,i=new H,a=new H,o=new nd,s=new x1,c=new S1,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new v1({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new H},radius:{value:4}},vertexShader:S6,fragmentShader:C6}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new _m;m.setAttribute(`position`,new em(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new bh(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){B(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new id(i.x,i.y,{format:Cs,type:us,minFilter:es,magFilter:es,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Eg(i.x,i.y,ls),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=ys,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=wo,d.map.depthTexture.magFilter=wo}else l.isPointLight?(d.map=new Cv(i.x),d.map.depthTexture=new e_(i.x,cs)):(d.map=new id(i.x,i.y),d.map.depthTexture=new Eg(i.x,i.y,cs)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=ys,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=es,d.map.depthTexture.magFilter=es):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=wo,d.map.depthTexture.magFilter=wo);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),eb.setFromMatrixPosition(l.matrixWorld),e.position.copy(eb),tb.copy(e.position),tb.add(w6[t]),e.up.copy(T6[t]),e.lookAt(tb),e.updateMatrixWorld(),n.makeTranslation(-eb.x,-eb.y,-eb.z),E6.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(E6,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new id(i.x,i.y,{format:Cs,type:us}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function rb(e,t){let n=new function(){let t=!1,n=new nd,r=null,i=new nd(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):F(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=nu[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):F(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new G(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},ee=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new nd().fromArray(ee),re=new nd().fromArray(te);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),oe(e.DEPTH_TEST),r.setFunc(3),ue(!1),de(1),oe(e.CULL_FACE),le(0);function oe(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function F(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let se={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};se[103]=e.MIN,se[104]=e.MAX;let ce={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(F(e.BLEND),p=!1);else if(p===!1&&(oe(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:V(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:V(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:V(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:V(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(se[n],se[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ce[r],ce[i],ce[o],ce[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ue(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function de(t){t===0?F(e.CULL_FACE):(oe(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function fe(t,n,i){t?(oe(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):F(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:oe,disable:F,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:le,setMaterial:function(t,a){t.side===2?F(e.CULL_FACE):oe(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ue(o),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):F(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ue,setCullFace:de,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:fe,setScissorTest:function(t){t?oe(e.SCISSOR_TEST):F(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}},scissor:function(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))},viewport:function(t){re.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),re.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new G(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ne.set(0,0,e.canvas.width,e.canvas.height),re.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function ib(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new H,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):wl(`canvas`)}function v(e,t,n){let r=1,i=me(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||B(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?vl:vu.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&j(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(t){t.removeEventListener(`dispose`,O),E(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function j(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let M=0;function N(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{oe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function P(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=ie(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=vu.getPrimaries(vu.workingColorSpace),r=o.colorSpace===``?null:vu.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=pe(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(re(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===bs,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=me(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let ee={[xo]:e.REPEAT,[So]:e.CLAMP_TO_EDGE,[Co]:e.MIRRORED_REPEAT},te={[wo]:e.NEAREST,[To]:e.NEAREST_MIPMAP_NEAREST,[Eo]:e.NEAREST_MIPMAP_LINEAR,[es]:e.LINEAR,[ts]:e.LINEAR_MIPMAP_NEAREST,[ns]:e.LINEAR_MIPMAP_LINEAR},ne={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function re(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&tu(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=wo,s=s!==1003&&s!==1006&&a.mipmaps.length>0?To:wo),e.texParameteri(n,e.TEXTURE_WRAP_S,ee[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ee[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ee[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,te[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,te[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ne[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ie(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&j(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ae(e,t,n){return Math.floor(Math.floor(e/n)/t)}function oe(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ie(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=vu.getPrimaries(vu.workingColorSpace),r=o.colorSpace===``?null:vu.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=pe(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);re(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===bs,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ae(n.start,r.width,4),c=ae(t.start,r.width,4);n.start<=i+1&&a===c&&ae(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=bv(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=bv(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=me(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=me(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function F(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,de(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function se(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ce(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?P(i.depthTexture,0):N(i.depthTexture,0);let u=c.__webglTexture,d=de(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function le(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ce(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ce(i.__webglFramebuffer[0],t,0):ce(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),se(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),se(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ue=[];function de(e){return Math.min(i.maxSamples,e.samples)}function fe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function pe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(vu.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):V(`WebGLTextures: Unsupported texture color space:`,n)),t}function me(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=M;return e>=i.maxTextures&&B(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),M+=1,e},this.resetTextureUnits=function(){M=0},this.getTextureUnits=function(){return M},this.setTextureUnits=function(e){M=e},this.setTexture2D=N,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?oe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?oe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=P,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&F(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&le(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&fe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=de(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),se(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),re(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)F(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else F(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),re(c,a),F(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),re(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)F(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else F(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&le(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(fe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ue.length=0,ue.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ue.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ue))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=le,this.setupFrameBufferTexture=F,this.useMultisampledRTT=fe,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function ab(e,t){return{convert:function(n,r=``){let i,a=vu.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var ob=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,sb=`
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

}`,cb=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new t_(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new v1({vertexShader:ob,fragmentShader:sb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new bh(new l1(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},lb=class extends ru{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new cb,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new H,C=null,w=null,T=new nv;T.viewport=new nd;let E=new nv;E.viewport=new nd;let D=[T,E],O=new lv,k=null,A=null;function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,te.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new pf,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new pf,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new pf,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?bs:ys,a=_.stencil?ps:cs);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new id(d.textureWidth,d.textureHeight,{format:vs,type:rs,depthTexture:new Eg(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new id(f.framebufferWidth,f.framebufferHeight,{format:vs,type:rs,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),te.setContext(r),te.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ou*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,O,i)},this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ee=null,te=new xv;te.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new nv,o.layers.enable(n),o.viewport=new nd,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new t_,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ee&&ee(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ee=e},this.dispose=function(){}}},ub=new sd,db=new W;db.set(-1,0,0,0,1,0,0,0,1);function fb(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(ub.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(db),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,m1(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function pb(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):B(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var mb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),hb=null,gb=class{constructor(e={}){let{canvas:t=function(){let e=wl(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=rs}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([Ts,ws,Ss]),g=new Set([rs,cs,os,ps,ds,fs]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=gl;let j=0,M=0,N=null,P=-1,ee=null,te=new nd,ne=new nd,re=null,ie=new G(0),ae=0,oe=t.width,F=t.height,se=1,ce=null,le=null,ue=new nd(0,0,oe,F),de=new nd(0,0,oe,F),fe=!1,pe=new cg,me=new ug,he=!1,ge=!1,_e=new sd,ve=new U,ye=new nd,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},xe=!1;function Se(){return N===null?se:1}let I=n;function Ce(e,n){return t.getContext(e,n)}let we,Te,L,Ee,R,z,et,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft,pt,mt,ht,gt;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,yt,!1),t.addEventListener(`webglcontextrestored`,bt,!1),t.addEventListener(`webglcontextcreationerror`,xt,!1),I===null){let t=`webgl2`;if((I=Ce(t,e))===null)throw Ce(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}_t()}catch(e){throw t.removeEventListener(`webglcontextlost`,yt,!1),t.removeEventListener(`webglcontextrestored`,bt,!1),t.removeEventListener(`webglcontextcreationerror`,xt,!1),V(`WebGLRenderer: `+e.message),e}function _t(){we=new Ty(I),we.init(),mt=new ab(I,we),Te=new py(I,we,e,mt),L=new rb(I,we),Te.reversedDepthBuffer&&d&&L.buffers.depth.setReversed(!0),O=I.createFramebuffer(),k=I.createFramebuffer(),A=I.createFramebuffer(),Ee=new t2(I),R=new d6,z=new ib(I,we,L,R,Te,mt,Ee),et=new wy(T),tt=new Sv(I),ht=new dy(I,tt),nt=new Ey(I,tt,Ee,ht),rt=new r2(I,nt,tt,ht,Ee),dt=new n2(I,Te,z),ct=new my(R),it=new u6(T,et,we,Te,ht,ct),at=new fb(T,R),ot=new h6,st=new x6(we),ut=new uy(T,et,L,rt,p,s),lt=new nb(T,rt,Te),gt=new pb(I,Ee,Te,L),ft=new fy(I,we,Ee),pt=new e2(I,we,Ee),Ee.programs=it.programs,T.capabilities=Te,T.extensions=we,T.properties=R,T.renderLists=ot,T.shadowMap=lt,T.state=L,T.info=Ee}m!==1009&&(w=new a2(m,t.width,t.height,o,r,i));let vt=new lb(T,I);function yt(e){e.preventDefault(),El(`WebGLRenderer: Context Lost.`),E=!0}function bt(){El(`WebGLRenderer: Context Restored.`),E=!1;let e=Ee.autoReset,t=lt.enabled,n=lt.autoUpdate,r=lt.needsUpdate,i=lt.type;_t(),Ee.autoReset=e,lt.enabled=t,lt.autoUpdate=n,lt.needsUpdate=r,lt.type=i}function xt(e){V(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function St(e){let t=e.target;t.removeEventListener(`dispose`,St),function(e){(function(e){let t=R.get(e).programs;t!==void 0&&(t.forEach(function(e){it.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&it.releaseShaderCache(e)})(e),R.remove(e)}(t)}function Ct(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),he===!0&&ct.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,cn(e,t,r),e.side=0,e.needsUpdate=!0,cn(e,t,r),e.side=2):cn(e,t,r)}this.xr=vt,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=we.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=we.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return se},this.setPixelRatio=function(e){e!==void 0&&e!==se&&(se=e,this.setSize(oe,F,!1))},this.getSize=function(e){return e.set(oe,F)},this.setSize=function(e,n,r=!0){vt.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(oe=e,F=n,t.width=Math.floor(e*se),t.height=Math.floor(n*se),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(oe*se,F*se).floor()},this.setDrawingBufferSize=function(e,n,r){oe=e,F=n,se=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)V(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){B(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(te)},this.getViewport=function(e){return e.copy(ue)},this.setViewport=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),L.viewport(te.copy(ue).multiplyScalar(Se()).round())},this.getScissor=function(e){return e.copy(de)},this.setScissor=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),L.scissor(ne.copy(de).multiplyScalar(Se()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(e){L.setScissorTest(fe=e)},this.setOpaqueSort=function(e){ce=e},this.setTransparentSort=function(e){le=e},this.getClearColor=function(e){return e.copy(ut.getClearColor())},this.setClearColor=function(){ut.setClearColor(...arguments)},this.getClearAlpha=function(){return ut.getClearAlpha()},this.setClearAlpha=function(){ut.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=ut.getClearColor(),r=ut.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,I.clearBufferuiv(I.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,I.clearBufferiv(I.COLOR,0,v))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,yt,!1),t.removeEventListener(`webglcontextrestored`,bt,!1),t.removeEventListener(`webglcontextcreationerror`,xt,!1),w!==null&&w.dispose(),ut.dispose(),ot.dispose(),st.dispose(),z.dispose(),R.dispose(),et.dispose(),rt.dispose(),nt.dispose(),ht.dispose(),gt.dispose(),it.dispose(),vt.dispose(),vt.removeEventListener(`sessionstart`,Tt),vt.removeEventListener(`sessionend`,Et),en.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=be);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=be),z.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:vu.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=et.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=R.get(r),b=x.state.lights;if(he===!0&&(ge===!0||e!==ee)){let t=e===ee&&r.id===P;ct.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==ct.numPlanes||v.numIntersection!==ct.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===sn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=R.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=cn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):cn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(L.useProgram(w.program)&&(k=O=E=!0),r.id!==P&&(P=r.id,O=!0),E||ee!==e){L.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(I,`projectionMatrix`,e.projectionMatrix),A.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(I,ve.setFromMatrixPosition(e.matrixWorld)),Te.logarithmicDepthBuffer&&A.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),ee!==e&&(ee=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(I,`sunShadowMap`,b.state.sunShadowMap,z),b.state.directionalShadowMap.length>0&&A.setValue(I,`directionalShadowMap`,b.state.directionalShadowMap,z),b.state.spotShadowMap.length>0&&A.setValue(I,`spotShadowMap`,b.state.spotShadowMap,z),b.state.pointShadowMap.length>0&&A.setValue(I,`pointShadowMap`,b.state.pointShadowMap,z)),i.isSkinnedMesh){A.setOptional(I,i,`bindMatrix`),A.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(I,`boneTexture`,e.boneTexture,z))}i.isBatchedMesh&&(A.setOptional(I,i,`batchingTexture`),A.setValue(I,`batchingTexture`,i._matricesTexture,z),A.setOptional(I,i,`batchingIdTexture`),A.setValue(I,`batchingIdTexture`,i._indirectTexture,z),A.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(I,`batchingColorTexture`,i._colorsTexture,z));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&dt.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(I,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=(hb===null&&(hb=new Sh(mb,16,16,Cs,us),hb.name=`DFG_LUT`,hb.minFilter=es,hb.magFilter=es,hb.wrapS=So,hb.wrapT=So,hb.generateMipmaps=!1,hb.needsUpdate=!0),hb)),O){if(A.setValue(I,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(j,k),a&&r.fog===!0&&at.refreshFogUniforms(j,a),at.refreshMaterialUniforms(j,r,se,F,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}f3.upload(I,ln(v),j,z)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(f3.upload(I,ln(v),j,z),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(I,`center`,i.center),A.setValue(I,`modelViewMatrix`,i.modelViewMatrix),A.setValue(I,`normalMatrix`,i.normalMatrix),A.setValue(I,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];gt.update(n,w),gt.bind(n,w)}}return w}(e,t,n,r,i);L.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=nt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;ht.setup(i,r,s,n,c);let h,g=ft;if(c!==null&&(h=tt.get(c),(g=pt).setIndex(h)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*Se()),g.setMode(I.LINES)):g.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*Se()),i.isLineSegments?g.setMode(I.LINES):i.isLineLoop?g.setMode(I.LINE_LOOP):g.setMode(I.LINE_STRIP)}else i.isPoints?g.setMode(I.POINTS):i.isSprite&&g.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(we.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?tt.get(c).bytesPerElement:1,o=R.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=st.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ge=this.localClippingEnabled,(he=ct.init(this.clippingPlanes,ge))===!0&&ct.setGlobalState(this.clippingPlanes,t),D!==null&&lt.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];Ct(o,n,t,e),r.add(o)}else Ct(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=R.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}we.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let wt=null;function Tt(){en.stop()}function Et(){en.start()}let en=new xv;function tn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ye.setFromMatrixPosition(e.matrixWorld).applyMatrix4(_e);let i=rt.update(e),a=e.material;a.visible&&b.push(e,i,a,n,ye.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?me:pe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=rt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ye.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ye.copy(e.boundingSphere.center)),ye.applyMatrix4(e.matrixWorld).applyMatrix4(_e)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,ye.z,s,t)}}else a.visible&&b.push(e,i,a,n,ye.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)tn(i[e],t,n,r)}function nn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),he===!0&&ct.setGlobalState(T.clippingPlanes,n),r&&L.viewport(te.copy(r)),i.length>0&&an(i,t,n),a.length>0&&an(a,t,n),o.length>0&&an(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function rn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=we.has(`EXT_color_buffer_half_float`)||we.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new id(1,1,{generateMipmaps:!0,type:e?us:rs,minFilter:ns,samples:Math.max(4,Te.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:vu.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||te;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ie),(ae=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),xe&&ut.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),he===!0&&ct.setGlobalState(T.clippingPlanes,r),an(e,n,r),z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a),we.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,on(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(z.updateMultisampleRenderTarget(a),z.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ie,ae),d!==void 0&&(r.viewport=d),T.toneMapping=u}function an(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&on(o,t,n,s,l,c)}}function on(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function sn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function cn(e,t,n){t.isScene!==!0&&(t=be);let r=R.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=it.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=it.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=et.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,St),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return un(e,s),d}else s.uniforms=it.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=it.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=ct.uniform),un(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=sn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function ln(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=f3.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function un(e,t){let n=R.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function dn(e){let t=R.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Te.textureFormatReadable(e.format),t.__typeReadable=Te.textureTypeReadable(e.type)),t}en.setAnimationLoop(function(e){wt&&wt(e)}),typeof self<`u`&&en.setContext(self),this.setAnimationLoop=function(e){wt=e,vt.setAnimationLoop(e),e===null?en.stop():en.start()},vt.addEventListener(`sessionstart`,Tt),vt.addEventListener(`sessionend`,Et),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){V(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=vt.enabled===!0&&vt.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),vt.enabled===!0&&vt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(vt.cameraAutoUpdate===!0&&vt.updateCamera(t),t=vt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=st.get(e,C.length),x.init(t),x.state.textureUnits=z.getTextureUnits(),C.push(x),_e.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?me.setFromArrayCamera(t):pe.setFromProjectionMatrix(_e,Cl,t.reversedDepth),ge=this.localClippingEnabled,he=ct.init(this.clippingPlanes,ge),b=ot.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,vt.enabled===!0&&vt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&tn(e,t,-1/0,T.sortObjects)}tn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ce,le),(xe=vt.enabled===!1||vt.isPresenting===!1||vt.hasDepthSensing()===!1)&&ut.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),he===!0&&ct.beginShadows();let i=x.state.shadowsArray;if(lt.render(i,e,t),he===!0&&ct.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)rn(n,r,e,i[t]);xe&&ut.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];nn(b,e,n,n.viewport)}}else r.length>0&&rn(n,r,e,t),xe&&ut.render(e),nn(b,e,t)}N!==null&&M===0&&(z.updateMultisampleRenderTarget(N),z.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),ht.resetDefaultState(),P=-1,ee=null,C.pop(),C.length>0?(x=C[C.length-1],z.setTextureUnits(x.state.textureUnits),he===!0&&ct.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()},this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=R.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),R.get(e.texture).__webglTexture=t,R.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=R.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=R.get(e);if(o.__useDefaultFramebuffer!==void 0){L.bindFramebuffer(I.FRAMEBUFFER,o.__webglFramebuffer),te.copy(e.viewport),ne.copy(e.scissor),re=e.scissorTest,L.viewport(te),L.scissor(ne),L.setScissorTest(re),P=-1;return}if(o.__webglFramebuffer===void 0)z.setupRenderTarget(e);else if(o.__hasExternalTextures)z.rebindTextures(e,R.get(e.texture).__webglTexture,R.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&R.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);z.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=R.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&z.useMultisampledRTT(e)===!1?R.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,te.copy(e.viewport),ne.copy(e.scissor),re=e.scissorTest}else te.copy(ue).multiplyScalar(se).round(),ne.copy(de).multiplyScalar(se).round(),re=fe;if(n!==0&&(r=O),L.bindFramebuffer(I.FRAMEBUFFER,r)&&L.drawBuffers(e,r),L.viewport(te),L.scissor(ne),L.setScissorTest(re),i){let r=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=R.get(e.textures[r]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}P=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=L.getBoundFramebuffer(I.READ_FRAMEBUFFER);L.bindFramebuffer(I.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let u=dn(o);if(u.__formatReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,mt.convert(c),mt.convert(l),a)}finally{L.bindFramebuffer(I.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=L.getBoundFramebuffer(I.READ_FRAMEBUFFER);L.bindFramebuffer(I.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let f=dn(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,p),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,mt.convert(u),mt.convert(d),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),L.bindFramebuffer(I.READ_FRAMEBUFFER,o);let m=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(I,m,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,p),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(p),I.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;z.setTexture2D(e,0),L.activeTexture(I.TEXTURE0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=mt.convert(t.format),_=mt.convert(t.type),v;t.isData3DTexture?(z.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(z.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(z.setTexture2D(t,0),v=I.TEXTURE_2D),L.activeTexture(I.TEXTURE0),L.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(I.UNPACK_ROW_LENGTH),b=L.getParameter(I.UNPACK_IMAGE_HEIGHT),x=L.getParameter(I.UNPACK_SKIP_PIXELS),S=L.getParameter(I.UNPACK_SKIP_ROWS),C=L.getParameter(I.UNPACK_SKIP_IMAGES);L.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(I.UNPACK_SKIP_PIXELS,l),L.pixelStorei(I.UNPACK_SKIP_ROWS,u),L.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=R.get(e),r=R.get(t),h=R.get(n.__renderTarget),g=R.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.DEPTH_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||R.has(e)){let n=R.get(e),r=R.get(t);L.bindFramebuffer(I.READ_FRAMEBUFFER,k),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.COLOR_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(I.UNPACK_ROW_LENGTH,y),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(I.UNPACK_SKIP_PIXELS,x),L.pixelStorei(I.UNPACK_SKIP_ROWS,S),L.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&I.generateMipmap(v),L.unbindTexture()},this.initRenderTarget=function(e){R.get(e).__webglFramebuffer===void 0&&z.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?z.setTextureCube(e,0):e.isData3DTexture?z.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?z.setTexture2DArray(e,0):z.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,L.reset(),ht.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Cl}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=vu._getDrawingBufferColorSpace(e),t.unpackColorSpace=vu._getUnpackColorSpace()}},J={asphalt:0,concrete:1,paint:2,grass:3,metal:4,paving:5,wall:6},_b=new Map,vb=new G;function yb(e){let t=_b.get(e);return t||(vb.set(e),_b.set(e,t=[vb.r,vb.g,vb.b])),t}var bb=class{pos=[];nor=[];col=[];kind=[];idx=[];get count(){return this.pos.length/3}v(e,t,n,r,i,a,o,s,c=1){let l=yb(o);return this.pos.push(e,t,n),this.nor.push(r,i,a),this.col.push(l[0]*c,l[1]*c,l[2]*c),this.kind.push(s),this.pos.length/3-1}tri(e,t,n){this.idx.push(e,t,n)}quad(e,t,n,r,i,a,o=1){let s=n.x-e.x,c=n.y-e.y,l=n.z-e.z,u=r.x-t.x,d=r.y-t.y,f=r.z-t.z,p=c*f-l*d,m=l*u-s*f,h=s*d-c*u,g=Math.hypot(p,m,h)||1;p/=g,m/=g,h/=g;let _=[e,t,n,r].map(e=>this.v(e.x,e.y,e.z,p,m,h,i,a,o));this.tri(_[0],_[1],_[2]),this.tri(_[0],_[2],_[3])}box(e,t,n,r,i,a,o,s,c,l){let u=(n,r,c)=>({x:e+i*n*o*.5-a*r*s*.5,y:c,z:t+a*n*o*.5+i*r*s*.5}),d=[[-1,-1],[-1,1],[1,1],[1,-1]];d.forEach(([e,t],i)=>{let[a,o]=d[(i+1)%4];this.quad(u(e,t,n),u(a,o,n),u(a,o,r),u(e,t,r),c,l)}),this.quad(u(-1,-1,r),u(-1,1,r),u(1,1,r),u(1,-1,r),c,l),this.quad(u(-1,1,n),u(-1,-1,n),u(1,-1,n),u(1,1,n),c,l,.7)}cylinder(e,t,n,r,i,a,o,s,c=10){let l=this.count;for(let l=0;l<=c;l++){let u=l/c*Math.PI*2,d=Math.cos(u),f=Math.sin(u);this.v(e+d*i,n,t+f*i,d,0,f,o,s),this.v(e+d*a,r,t+f*a,d,0,f,o,s)}for(let e=0;e<c;e++){let t=l+e*2;this.tri(t,t+1,t+2),this.tri(t+1,t+3,t+2)}}rod(e,t,n,r,i){let a=new U(t.x-e.x,t.y-e.y,t.z-e.z).normalize(),o=new U(0,1,0).cross(a);o.lengthSq()<1e-4&&o.set(1,0,0),o.normalize().multiplyScalar(n);let s=new U().crossVectors(a,o),c=(e,t)=>{let n=[[1,1],[-1,1],[-1,-1],[1,-1]][t%4];return{x:e.x+o.x*n[0]+s.x*n[1],y:e.y+o.y*n[0]+s.y*n[1],z:e.z+o.z*n[0]+s.z*n[1]}};for(let n=0;n<4;n++)this.quad(c(e,n),c(e,n+1),c(t,n+1),c(t,n),r,i)}append(e){let t=this.count;for(let t of[`pos`,`nor`,`col`,`kind`]){let n=this[t],r=e[t];for(let e=0;e<r.length;e++)n.push(r[e])}for(let n of e.idx)this.idx.push(n+t)}toBuffer(e,t){let n=new _m,r=new Float32Array(this.pos);for(let n=0;n<r.length;n+=3)r[n]-=e,r[n+2]-=t;return n.setAttribute(`position`,new em(r,3)),n.setAttribute(`normal`,new em(Int8Array.from(this.nor,e=>Math.round(e*127)),3,!0)),n.setAttribute(`color`,new em(Uint16Array.from(this.col,e=>Math.round(Math.min(1,e)*65535)),3,!0)),n.setAttribute(`kind`,new em(new Uint8Array(this.kind),1)),n.setIndex(this.idx),n}},Y={plain:0,flats:1,glass:2,shop:3,house:4,ribbon:5,tile:6,green:7,solar:8,slab:9,metal:10,sign:11},xb={[Y.flats]:3.2,[Y.glass]:1.5,[Y.shop]:3.6,[Y.house]:3.4,[Y.ribbon]:2.4},Sb=3.2,Cb=(e,t=!1)=>({p:(e=>e.reduce((t,n,r)=>{let i=e[(r+1)%e.length];return t+n[0]*i[1]-i[0]*n[1]},0))(e)<0?[...e].reverse():e,soft:t}),wb=(e,t,n=0,r=0)=>Cb([[n-e/2,r-t/2],[n+e/2,r-t/2],[n+e/2,r+t/2],[n-e/2,r+t/2]]),Tb=(e,t,n,r=0,i=0)=>{let a=e/2,o=t/2;return Cb([[-a+n,-o],[a-n,-o],[a,-o+n],[a,o-n],[a-n,o],[-a+n,o],[-a,o-n],[-a,-o+n]].map(([e,t])=>[e+r,t+i]))},Eb=(e,t,n,r=4,i=0,a=0)=>{let o=[];n=Math.min(n,e/2-.01,t/2-.01);for(let[s,c,l]of[[0,1,1],[1,-1,1],[2,-1,-1],[3,1,-1]])for(let u=0;u<=r;u++){let d=(s+u/r)*Math.PI/2;o.push([i+c*(e/2-n)+Math.cos(d)*n,a+l*(t/2-n)+Math.sin(d)*n])}return Cb(o,!0)},e8=(e,t,n=20,r=0,i=0)=>Cb(Array.from({length:n},(a,o)=>{let s=o/n*Math.PI*2;return[r+Math.cos(s)*e/2,i+Math.sin(s)*t/2]}),!0),t8=(e,t,n,r=8)=>Cb([[-e/2,-t/2],[e/2,-t/2],...Array.from({length:r+1},(i,a)=>{let o=a/r;return[e/2-o*e,t/2-n+Math.sin(o*Math.PI)*n]})],!0),n8=(e,t,n,r)=>Cb([[-e/2,-t/2],[e/2,-t/2],[e/2,-t/2+r],[-e/2+n,-t/2+r],[-e/2+n,t/2],[-e/2,t/2]]),r8=(e,t,n,r)=>Cb([[-e/2,-t/2],[e/2,-t/2],[e/2,t/2],[e/2-n,t/2],[e/2-n,-t/2+r],[-e/2+n,-t/2+r],[-e/2+n,t/2],[-e/2,t/2]]),i8=(e,t,n,r)=>Cb([[-e/2,-t/2],[e/2,-t/2],[e/2,t/2],[n/2,t/2],[n/2,t/2-r],[-n/2,t/2-r],[-n/2,t/2],[-e/2,t/2]]),a8=(e,t,n=1)=>({...e,p:e.p.map(([e,r])=>[(e*Math.cos(t)-r*Math.sin(t))*n,(e*Math.sin(t)+r*Math.cos(t))*n])});function o8(e,t){let{p:n}=e,r=n.length;return{...e,p:n.map((e,i)=>{let a=n[(i+r-1)%r],o=n[(i+1)%r],s=Math.hypot(e[0]-a[0],e[1]-a[1])||1,c=Math.hypot(o[0]-e[0],o[1]-e[1])||1,l=[(e[1]-a[1])/s,-(e[0]-a[0])/s],u=[(o[1]-e[1])/c,-(o[0]-e[0])/c],d=t/Math.max(.35,1+l[0]*u[0]+l[1]*u[1]);return[e[0]+(l[0]+u[0])*d,e[1]+(l[1]+u[1])*d]})}}var s8=class{rough;pos=[];nor=[];col=[];uv=[];data=[];idx=[];bx=0;by=0;bz=0;co=1;si=0;seed=0;constructor(e=!1){this.rough=e}plain(e){return this.rough&&e.soft&&e.p.length>=12?{...e,p:e.p.filter((e,t)=>t%2==0)}:e}get empty(){return this.idx.length===0}lid=1/0;wall(e,t,n,r,i,a,o=0){let s=Math.hypot(t[0]-e[0],t[1]-e[1]),c=xb[a]??1,l=(t[1]-e[1])/(s||1),u=-(t[0]-e[0])/(s||1),d=c===1?s:Math.max(1,Math.round(s/c)),f=e=>c===1?e:(e-o)/Sb;if(s<.02||r<=n)return;let p=this.v(e[0],n,e[1],l,0,u,0,f(n),i,a),m=this.v(t[0],n,t[1],l,0,u,d,f(n),i,a),h=this.v(t[0],r,t[1],l,0,u,d,f(r),i,a),g=this.v(e[0],r,e[1],l,0,u,0,f(r),i,a);this.idx.push(p,h,m,p,g,h)}at(e,t,n,r,i){this.bx=e,this.by=t,this.bz=n,this.co=Math.cos(r),this.si=Math.sin(r),this.seed=Math.floor(i*255)}v(e,t,n,r,i,a,o,s,c,l,u=0){let d=yb(c),{co:f,si:p}=this;return this.pos.push(this.bx+e*f+n*p,this.by+t,this.bz-e*p+n*f),this.nor.push((r*f+a*p)*127,i*127,(-r*p+a*f)*127,0),this.col.push(d[0]*65535,d[1]*65535,d[2]*65535,65535),this.uv.push(o,s),this.data.push(l,this.seed,u,0),this.pos.length/3-1}loft(e,t,n,r,i,a,o=0){if(n>=this.lid-.05)return;if(this.lid<1/0){let e=r,t=this.lid;r=typeof e==`number`?Math.min(e,t):(n,r)=>Math.min(e(n,r),t)}e=this.plain(e),t=this.plain(t);let s=e.p.length,c=xb[a]??1,l=typeof r==`number`?()=>r:r,u=e.p.map((t,n)=>{let r=e.p[(n+1)%s];return Math.hypot(r[0]-t[0],r[1]-t[1])}),d=e.p.map((t,n)=>{let r=e.p[(n+1)%s];return[(r[1]-t[1])/(u[n]||1),-(r[0]-t[0])/(u[n]||1)]}),f=u.reduce((e,t)=>e+t,0),p=Math.max(1,Math.round(f/c))/f,m=0;for(let r=0;r<s;r++){let f=(r+1)%s,h=e.p[r],g=e.p[f],_=t.p[r],v=t.p[f];if(u[r]<.02)continue;let y=e.soft?u[r]*p:c===1?u[r]:Math.max(1,Math.round(u[r]/c)),b=d[r],x=t=>{let n=d[(t+s)%s];if(!e.soft||n[0]*b[0]+n[1]*b[1]<.8)return b;let r=Math.hypot(n[0]+b[0],n[1]+b[1]);return[(n[0]+b[0])/r,(n[1]+b[1])/r]},S=x(r-1),C=x(r+1),w=e=>c===1?e:(e-o)/Sb,T=e.soft?0:r*37%200,E=l(_[0],_[1]),D=l(v[0],v[1]),O=this.v(h[0],n,h[1],S[0],0,S[1],m,w(n),i,a,T),k=this.v(g[0],n,g[1],C[0],0,C[1],m+y,w(n),i,a,T),A=this.v(v[0],D,v[1],C[0],0,C[1],m+y,w(D),i,a,T),j=this.v(_[0],E,_[1],S[0],0,S[1],m,w(E),i,a,T);this.idx.push(O,A,k,O,j,A),m+=y}}cap(e,t,n,r=Y.slab,i=!1){if(this.rough&&i||typeof t==`number`&&t>this.lid+.01)return;e=this.plain(e);let a=typeof t==`number`?()=>t:(e,n)=>Math.min(t(e,n),this.lid),o=this.pos.length/3;for(let[t,o]of e.p)this.v(t,a(t,o),o,0,i?-1:1,0,t,o,n,r);for(let t of a1.triangulateShape(e.p.map(([e,t])=>new H(e,t)),[])){let[n,r,a]=t,[s,c,l]=[e.p[n],e.p[r],e.p[a]];(c[0]-s[0])*(l[1]-s[1])-(c[1]-s[1])*(l[0]-s[0])<0===i?this.idx.push(o+n,o+a,o+r):this.idx.push(o+n,o+r,o+a)}}prism(e,t,n,r,i,a=0xa8a49b,o=0){this.loft(e,e,t,n,r,i,o),this.cap(e,n,a)}band(e,t,n,r,i,a=0,o=!0){if(this.rough)return;let s=o8(e,r),c=o8(e,a);this.loft(s,s,t,n,i,Y.plain),this.ring(c,s,n,i,!1),o&&this.ring(c,s,t,i,!0)}parapet(e,t,n,r){if(this.rough)return;let i=o8(e,-.25);this.loft(e,e,t,t+n,r,Y.plain),this.ring(i,e,t+n,r,!1),this.loft({...i,p:[...i.p].reverse()},{...i,p:[...i.p].reverse()},t,t+n,r,Y.plain)}ring(e,t,n,r,i){if(n>this.lid+.01)return;let a=t.p.length,o=this.pos.length/3,s=i?-1:1;for(let i=0;i<a;i++){let a=e.p[i],o=t.p[i];this.v(a[0],n,a[1],0,s,0,a[0],a[1],r,Y.plain),this.v(o[0],n,o[1],0,s,0,o[0],o[1],r,Y.plain)}for(let e=0;e<a;e++){let t=o+e*2,n=o+(e+1)%a*2;i?this.idx.push(t,t+1,n+1,t,n+1,n):this.idx.push(t,n+1,t+1,t,n,n+1)}}box(e,t,n,r,i,a,o,s=Y.plain,c=o){(!this.rough||Math.max(i,a)>5)&&this.prism(wb(i,a,e,t),n,r,o,s,c)}drum(e,t,n,r,i,a,o=i){if(this.rough&&i<1.5)return;let s=e8(i*2,i*2,10,e,t),c=e8(o*2,o*2,10,e,t);this.loft(s,c,n,r,a,Y.plain),this.cap(c,r,a,Y.plain)}sheet(e,t,n,r=!0){if(Math.max(...e.map(e=>e[1]))>this.lid)return;let[i,a,o]=e,s=new U(a[0]-i[0],a[1]-i[1],a[2]-i[2]).cross(new U(o[0]-i[0],o[1]-i[1],o[2]-i[2])).normalize(),c=r?s.y<0:!1;c&&s.negate();let l=new U(a[0]-i[0],a[1]-i[1],a[2]-i[2]).normalize(),u=new U().crossVectors(s,l),d=this.pos.length/3;for(let r of e){let e=new U(r[0]-i[0],r[1]-i[1],r[2]-i[2]);this.v(r[0],r[1],r[2],s.x,s.y,s.z,e.dot(l),Math.abs(e.dot(u)),t,n)}for(let t=1;t<e.length-1;t++)c?this.idx.push(d,d+t+1,d+t):this.idx.push(d,d+t,d+t+1)}pitched(e,t,n,r,i,a,o,s,c){let l=n/2,u=r/2,d=l-o,f=(n,r,a)=>[e+n,i+r,t+a];this.sheet([f(-l,0,u),f(l,0,u),f(d,a,0),f(-d,a,0)],s,Y.tile),this.sheet([f(l,0,-u),f(-l,0,-u),f(-d,a,0),f(d,a,0)],s,Y.tile);for(let e of[-1,1]){let t=e>0?[f(l,0,u),f(l,0,-u),f(d,a,0)]:[f(-l,0,-u),f(-l,0,u),f(-d,a,0)];this.sheet(t,o>.1?s:c,o>.1?Y.tile:Y.plain,o>.1)}this.rough||(this.cap(wb(n,r,e,t),i-.02,9274744,Y.plain,!0),this.loft(wb(n,r,e,t),wb(n,r,e,t),i-.18,i+.02,0xd8d2c4,Y.plain))}build(e,t){let n=new _m,r=new Float32Array(this.pos);for(let n=0;n<r.length;n+=3)r[n]-=e,r[n+2]-=t;return n.setAttribute(`position`,new em(r,3)),n.setAttribute(`normal`,new em(new Int8Array(this.nor),4,!0)),n.setAttribute(`color`,new em(new Uint16Array(this.col),4,!0)),n.setAttribute(`wall`,new em(new Float32Array(this.uv),2)),n.setAttribute(`info`,new em(new Uint8Array(this.data),4)),n.setIndex(r.length/3>65535?new em(new Uint32Array(this.idx),1):new em(new Uint16Array(this.idx),1)),n.computeBoundingSphere(),n}},c8=0xc9c2b4,l8=0xa7a196,u8=9341053,d8=0xffe2b0,f8=0xa39479;function p8(e,t,n,r){let i=-99,a=99;for(let[o,s,c]of[[e.nx*t,-e.nz,n/2],[e.nz*t,e.nx,r/2]]){if(Math.abs(s)<1e-6)continue;let e=(-c-o)/s,t=(c-o)/s;i=Math.max(i,Math.min(e,t)),a=Math.min(a,Math.max(e,t))}return[i,a]}var m8=(e,t,n)=>{let r=[[-t/2,-n/2],[t/2,-n/2],[t/2,n/2],[-t/2,n/2]];return[nt(r,-e.nx,-e.nz,e.hw-e.o),nt(r,e.nx,e.nz,e.hw+e.o)].filter(e=>e.length>2)},h8=(e,t,n)=>n-Math.floor((n-(e.y1-t)-Se)/Sb+1e-6)*Sb,g8=[0xc4b496,0xb59a76,0xcfc6b2,0x9f998b,0xc29c6e,0xa9705a,0xc9b78f,9411739,0xd0ae76,0xb1b3aa,0xbf9480,0x9dac9a,0xb7a6a0],_8=[0xb4553a,4161414,0xd39a3a,8018506,5995096,9194066,4875400,0xe8e3d6],v8=[0xd3be90,0xc79a78,0xd8d0bc,0xa9bba8,0xcf9c80,0xd6c688,0x9cb3bd,0xd6ac98,0xbbb4cf],y8=[0x9a5038,8800053,0xab6244,7693915,9655872],b8=[7179160,5796994,8033936,9083040,6257280,9274994],x8=[0xc24a33,3110552,0xdfa531,4295262,8671359,0xf0ead8,2110524],S8=[0x9a948a,0xa89a86,9145482,0xa8735a,0xb0aba0,8358536,0x9c8a78],C8=0xb8b1a3,w8=2369578,T8=0xb9bfc1,E8=0xb1a897,ex=6123576,tx=6847040;function nx(e,t,n,r,i){let{f:a,r:o}=e;if(!a)return;a.parapet(t,n,1.05,C8);let s=(o()-.5)*r*.35,c=(o()-.5)*i*.3;a.box(s,c,n,n+2.7,4,3.4,0xcdc6b8,Y.plain,C8),a.box(s,c,n+2.7,n+2.9,4.7,4.1,C8);for(let e=0,t=1+Math.floor(o()*3);e<t;e++){let t=s+(e-.7)*1.7,r=o()<.6;a.drum(t,c,n+2.9,n+4.3,.72,r?w8:0xd8dcda),a.drum(t,c,n+4.3,n+4.6,.72,r?w8:0xd8dcda,.25)}let l=o();if(l<.4&&r>11)for(let e=0;e<3;e++){let t=-s*.9+(e-1)*2.4,r=-c*.8-Math.sign(c||1)*1.6;a.sheet([[t-1,n+.35,r+.8],[t+1,n+.35,r+.8],[t+1,n+1.3,r-.8],[t-1,n+1.3,r-.8]],2110543,Y.solar)}else if(l<.65)a.cap(wb(r*.32,i*.3,-s*.9,-c),n+.15,ex,Y.green);else for(let e=0;e<3;e++)a.box(-s*.9+(e-1)*2,-c,n,n+1.1,1.3,1,T8,Y.metal)}function rx(e,t,n,r,i){e.prism(t,n-.16,n,C8,Y.plain,C8),e.cap(t,n-.16,0x9b958a,Y.plain,!0);let a=o8(t,-.07);e.loft(t,t,n,n+(i?.95:.9),i?r:9415086,i?Y.plain:Y.metal),e.loft({...a,p:[...a.p].reverse()},{...a,p:[...a.p].reverse()},n,n+.95,i?r:9415086,Y.plain)}function ix(e,t,n,r){if(e.f&&!e.up){e.f.prism(Eb(n,3,1,3,0,t+1.2),e.g+3.3,e.g+3.65,r,Y.plain,C8);for(let r of[-1,1])e.f.drum(r*(n/2-.7),t+2.1,e.g-.6,e.g+3.3,.2,C8)}}function ax(e){let{m:t,f:n,r,w:i,d:a,g:o,top:s,pick:c}=e,l=s-o,u=c(b8),d=Math.floor(r()*6),f=r()<.5?Eb(i*1.22,a*1.18,5):Tb(i*1.22,a*1.18,3),p=e.up?o:o+Sb*2.6,m=c(g8),h=c(_8);e.up||(t.prism(f,-1,p,m,Y.shop,ex,o),t.band(f,p-.6,p+.5,.45,C8,-.4,!1),ix(e,a*.59,8,h));let g=(e,n)=>{t.drum(0,0,e,e+n*.4,.55,T8,.4),t.drum(0,0,e+n*.4,e+n,.3,T8,.05)},_=(e,r,i,a,o)=>{for(let s=r+a;s<i-1;s+=a)(a>8?t:n)?.band(e(s),s-.22,s+.22,o,C8,0,!0)};if(d===0){let n=Eb(i*.84,a*.84,i*.16,3),c=.6+r()*.6,d=Math.max(6,Math.round(l/7)),f=e=>{let t=(e-p)/(s-p);return a8(n,c*t,1-.16*t)};for(let e=0;e<d;e++){let n=p+(s-p)*e/d,r=p+(s-p)*(e+1)/d;t.loft(f(n),f(r),n,r,u,Y.glass,o),t.band(f(r),r-.2,r+.25,.32,C8)}t.cap(f(s),s,e.deck),t.parapet(f(s),s,1.6,C8),t.drum(0,0,s,s+4,i*.2,T8)}else if(d===1){let e=e8(i,a*.86,24),n=e=>s+e/i*i*.55;t.loft(e,e,p,n,u,Y.glass,o),t.cap(e,n,0x9fb0b6,Y.metal),_(()=>e,p,s-i*.3,12.8,.35);for(let e of[-1,1])t.box(e*i/2,0,p,s+e*i*.275+2,.7,a*.2,C8)}else if(d===2){let n=p,c=1;for(let r of[.42,.28,.18,.12]){let l=Tb(i*c,a*c,i*.14*c),d=n+(s-p)*r;t.prism(l,n,d,u,Y.glass,e.deck,o),t.band(l,d-.5,d+.8,.4,C8,-.35);for(let e of[-1,1])for(let r of[-.26,.26])t.box(e*i*c*.5,r*a*c,n,d+1.6,.6,.9,C8),t.box(r*i*c,e*a*c*.5,n,d+1.6,.9,.6,C8);n=d,c*=.8}g(n,14+r()*12)}else if(d===3){let n=Eb(i*.46,a*.92,3,3,-i*.25),r=Eb(i*.46,a*.92,3,3,i*.25),l=p+(s-p)*.82;t.prism(n,p,s,u,Y.glass,e.deck,o),t.prism(r,p,l,c(b8),Y.ribbon,e.deck,o),t.box(0,0,p,s+3,i*.2,a*.5,c(g8)),t.parapet(n,s,2,C8),t.parapet(r,l,1.6,C8),_(()=>n,p,s,16,.3),t.cap(Eb(i*.36,a*.7,2,3,i*.25),l+.2,ex,Y.green)}else if(d===4){let l=Eb(i*.8,a*.8,4),u=c(g8),d=r()*6;t.prism(l,p,s,u,Y.ribbon,e.deck,o);for(let e=p+Sb,r=0;e<s;e+=Sb,r++){let a={soft:!0,p:l.p.map(([e,t])=>{let n=1+(1.3+1.1*Math.sin(Math.atan2(t,e)*2+r*.33+d))/(i*.42);return[e*n,t*n]})};t.loft(a,a,e-.3,e+.55,0xcfc8b8,Y.plain),t.cap(a,e-.02,0x9f988b,Y.plain),n?.cap(a,e-.3,0xa19b8f,Y.plain,!0)}t.parapet(l,s,1.8,C8),t.prism(Eb(i*.4,a*.4,2),s,s+3.6,u,Y.plain,C8)}else{let e=Tb(i*.96,a*.96,i*.08),c=Tb(i*.66,a*.66,i*.2);t.loft(e,c,p,s,u,Y.glass,o),t.cap(c,s,C8);let l=o8(c,-.3);if(t.loft(l,l,s,s+6,u,Y.glass,o),t.parapet(c,s,2.2,T8),t.cap(l,s+6,C8),g(s+6,9+r()*9),n)for(let t=0;t<8;t++){let r=e.p[t],i=c.p[t],a=e=>wb(.4,.4,e[0],e[1]);n.loft(a(r),a(i),p,s+1,C8,Y.plain)}}}function ox(e){let{m:t,f:n,r,w:i,d:a,g:o,top:s,pick:c}=e,l=Math.floor(r()*5),u=c(b8),d=c(g8);if(l===0){let n=t8(i,a,a*.24);t.prism(n,e.b,s,u,Y.glass,e.deck,o);for(let e=o+Sb;e<s;e+=Sb*2)t.band(n,e-.2,e+.2,.55,C8);t.box(-i*.5+2.4,-a*.1,e.b,s+3.5,5,a*.7,d),nx(e,n,s,i*.7,a*.6)}else if(l===1){let n=n8(i,a,i*.42,a*.5);t.prism(n,e.b,s,d,Y.ribbon,e.deck,o),t.band(n,s-.4,s+.5,.5,C8,-.3);let r=Eb(i*.5,a*.42,3,3,i*.22,a*.24),c=o+Math.max(Sb*2,(s-o)*.45);t.prism(r,e.b,c,u,Y.glass,ex,o),t.band(r,c-.3,c+.6,.35,C8,-.3),nx(e,n,s,i*.3,a*.3)}else if(l===2){let n=(s-o)/3;for(let r=0;r<3;r++){let s=Eb(i*(1-r*.13),a*(1-r*.2),2.5,3,0,-a*r*.1),c=r?o+n*r:e.b,l=o+n*(r+1);t.prism(s,c,l,r%2?u:d,Y.ribbon,r<2?ex:e.deck,o),t.band(s,l-.4,l+.7,.3,C8,-.35),r===2&&nx(e,s,l,i*.4,a*.3)}}else if(l===3){let n=Eb(i,a,Math.min(i,a)*.3);t.prism(n,e.b,s,d,Y.ribbon,e.deck,o);for(let e=o+Sb;e<s+1;e+=Sb)t.band(n,e-.42,e+.32,.4,0xc6bfb0);nx(e,n,s,i*.6,a*.6)}else{let r=Tb(i,a,1.6),l=c(_8);if(t.prism(r,e.b,s,u,Y.glass,e.deck,o),t.band(r,s-.7,s+.8,.9,C8,-.35),t.band(r,o+Sb*1.25,o+Sb*1.45,.9,C8),n){let e=Math.floor(i/1.9);for(let t=1;t<e;t++)for(let r of[-1,1])n.box((t/e-.5)*i,r*(a/2+.35),o+Sb*1.45,s-.7,.16,.7,t%5?0xd8d3c7:l)}nx(e,r,s,i*.7,a*.7)}ix(e,a/2,6,c(_8))}function sx(e){let{m:t,f:n,r,w:i,d:a,g:o,top:s,pick:c}=e,l=Math.floor(r()*4),u=c(g8),d=r()<.6?c(_8):c(g8),f=r()<.5,p=Math.round((s-o)/Sb),m=l===0?i8(i,a,i*.24,1.8):l===1?r8(i,a,i*.36,a*.55):l===2?Eb(i,a,2.6,3):n8(i,a,i*.55,a*.6);if(t.prism(m,e.b,s,u,Y.flats,e.deck,o),t.band(m,o-.1,o+.35,.12,0x9c9486,0,!1),t.band(m,s-.25,s+.15,.55,C8,-.2),l===0){if(t.box(0,a/2-1.5,e.b,s+3,i*.2,1.2,d),n)for(let e=1;e<p;e++)n.box(0,a/2-.88,o+e*Sb+.6,o+e*Sb+2.4,1.3,.08,8362402,Y.metal)}else t.box(l===1?0:i*.2,l===1?-a/2+a*.55:l===2?a/2:-a/2+a*.6,e.b,s+2.6,3,1,d);let h=l===0?[[-i*.31,a/2,i*.27],[i*.31,a/2,i*.27]]:l===1?[[-i*.32,a/2,i*.26],[i*.32,a/2,i*.26]]:l===2?[[-i*.27,a/2,i*.32],[i*.36,a/2,i*.18]]:[[-i*.24,a/2,i*.36]],g=r()<.45;for(let e=1;e<p;e++)for(let[r,i,a]of h){if(l===2&&r>0&&e%2)continue;let s=o+e*Sb,c=g?Cb([[r-a/2,i-.1],...Array.from({length:7},(e,t)=>[r-a/2+a*t/6,i+.5+Math.sin(t/6*Math.PI)*1.1]),[r+a/2,i-.1]],!0):wb(a,1.5,r,i+.65);n?rx(n,c,s,e%3==0?d:0xcbc4b4,f):t.loft(c,c,s-.16,s+.9,f&&e%3==0?d:0xc2bbac,Y.plain)}if(n)for(let e=0;e<p*1.4;e++){let e=r()<.5?-1:1,t=Math.max(1,Math.round(a/3.2)),s=-a/2+Math.ceil(r()*t*.4)*a/t;if(l===1||l===0){let t=o+Math.floor(r()*p)*Sb+.3;n.box(e*(i/2+.28),s,t,t+.65,.5,.9,T8)}}nx(e,m,s,i*.6,a*.35),ix(e,l===0?a/2-1.2:a/2,4.5,d)}function cx(e){let{m:t,f:n,r,w:i,d:a,g:o,top:s,pick:c}=e,l=c(g8),u=c(x8),d=r()<.4,f=o+3.9,p=d?Eb(i,a,3.2,4):wb(i,a),m=d?Eb(i,a*.92,3.2,4,0,-a*.04):r()<.5?i8(i,a,i*.4,1.5):Tb(i,a,1.1);if(t.prism(p,e.b,f,0xa69f92,Y.shop,e.deck,o),t.prism(m,f,s,l,Y.flats,e.deck,o+.7),t.band(p,f-.15,f+.25,.7,C8),t.band(m,s-.3,s+.35,.5,c(_8),-.25),e.up||function(e,t,n,r){let{m:i,f:a,w:o,d:s,g:c,pick:l}=e,u=Math.max(2,Math.round(o/4.5)),d=(o-(n?5:.6))/u;for(let e=0;e<u;e++){let n=(e-(u-1)/2)*d,o=e%2?l(x8):t,f=l(x8),p=s/2;i.sheet([[n-d*.46,c+2.55,p+1.9],[n+d*.46,c+2.55,p+1.9],[n+d*.46,c+3.15,p],[n-d*.46,c+3.15,p]],o,Y.sign),a?.box(n,p+.78,r+.25,r+1.15,d*.86,.14,f,Y.sign)}}(e,u,d,f),n&&!d)for(let e=f+Sb;e<s-1;e+=Sb)rx(n,wb(i*.26,1.2,-i*.33,a/2+.55),e,c(_8),!1);nx(e,m,s,i*.6,a*.6)}function lx(e){let{m:t,f:n,r,w:i,d:a,g:o,top:s,pick:c}=e,l=c(v8),u=c(y8),d=Math.floor(r()*4),f=0xd9d2c2,p=e=>t.band(e,o-.6,o+.2,.12,0x9a8f80,0,!1);if(d===0){let e=wb(i,a*.56,0,-a*.22),n=wb(i*.46,a,-i*.27,0);t.prism(e,-1,s,l,Y.house,l,o),t.prism(n,-1,s,l,Y.house,l,o),p(e),t.pitched(0,-a*.22,i+1.2,a*.56+1.2,s,2.1,0,u,l);let r=-i*.27,c=i*.23+.6,d=-a*.2,f=a/2+.6,m=1.95;t.sheet([[r-c,s,d],[r-c,s,f],[r,s+m,f],[r,s+m,d]],u,Y.tile),t.sheet([[r+c,s,f],[r+c,s,d],[r,s+m,d],[r,s+m,f]],u,Y.tile),t.sheet([[r-c+.6,s,a/2],[r+c-.6,s,a/2],[r,s+m-.35,a/2]],l,Y.plain,!1)}else if(d===1){let e=wb(i,a);t.prism(e,-1,s,l,Y.house,l,o),p(e),t.pitched(0,0,i+1.5,a+1.5,s,2.4,a*.42,u,l),t.box(i*.28,-a*.12,s+.6,s+3,.7,.7,0xa3624b)}else if(d===2){let r=Tb(i,a,.5),u=wb(i*.62,a*.8,-i*.17,-a*.08),d=o+Sb,m=Math.max(s,d+Sb);t.prism(r,-1,d,l,Y.house,0xc3a98c,o),p(r),t.prism(u,d,m,c(v8),Y.house,e.deck,o),t.band(u,m-.15,m+.4,.6,f,-.2),n&&(n.parapet(r,d,.9,0xcbc4b4),n.drum(-i*.2,-a*.2,m+.4,m+1.8,.7,w8),n.box(i*.34,a/2-.4,d,m,.5,.5,c(_8)))}else{let e=Eb(i,a,1.8,3);t.prism(e,-1,s,l,Y.house,0xb9ae9c,o),p(e),t.band(e,s-.1,s+.25,.5,f,-.2),n&&(n.parapet(e,s,.95,l),n.box(-i*.2,-a*.2,s,s+2.5,3,2.8,l,Y.plain,C8),n.drum(-i*.2,-a*.2,s+2.5,s+3.9,.7,w8))}if(n){let e=i*.2,t=a/2;n.box(e,t+1,o+2.75,o+2.95,3.6,2.4,f);for(let r of[-1,1])n.drum(e+r*1.5,t+1.9,o-.7,o+2.75,.13,f);n.box(e,t+1,-1,o+.1,3.4,2.3,0xaaa08f),n.box(e,t+2.4,-1,o-.15,2,.6,0xaaa08f),n.box(e,t+.03,o,o+2.2,1.1,.1,7227954)}}function ux(e){let{m:t,f:n,r,w:i,d:a,g:o,top:s,pick:c}=e,l=c([0xa9b2b4,0xbdb8a4,9676720,0xc3b49c]),u=c([9279901,7310231,0xa35d48]);if(t.prism(wb(i,a),-1,s,l,Y.metal,u,o),r()<.5){let e=i/2+.4,n=a/2+.4,r=e=>s+Math.sin(e/8*Math.PI)*3.2,o=t=>-e+2*e*t/8;for(let e=0;e<8;e++)t.sheet([[o(e),r(e),n],[o(e+1),r(e+1),n],[o(e+1),r(e+1),-n],[o(e),r(e),-n]],u,Y.metal);for(let e of[-1,1])t.sheet((e>0?Array.from({length:9},(e,t)=>t):Array.from({length:9},(e,t)=>8-t)).reverse().map(t=>[o(t),r(t),e*a/2]),l,Y.metal,!1)}else{let e=Math.max(2,Math.round(i/7)),n=i/e;for(let r=0;r<e;r++){let e=-i/2+r*n;t.sheet([[e,s,a/2],[e+n,s+2.6,a/2],[e+n,s+2.6,-a/2],[e,s,-a/2]],u,Y.metal),t.sheet([[e+n,s,a/2],[e+n,s,-a/2],[e+n,s+2.6,-a/2],[e+n,s+2.6,a/2]],8362402,Y.metal,!1);for(let r of[1,-1]){let i=[[e,s,r*a/2],[e+n,s,r*a/2],[e+n,s+2.6,r*a/2]];t.sheet(r>0?i:i.reverse(),l,Y.metal,!1)}}t.drum(i*.32,-a*.3,o,s+11,.9,0xb0674f,.65)}if(n)for(let e=0;e<2;e++)n.box((e-.5)*i*.4,a/2+.04,o,o+4,4.2,.14,6256260,Y.metal)}function dx(e){let{m:t,f:n,r,w:i,d:a,g:o,top:s,pick:c}=e,l=c([0x9a4b35,0xb0886a,0xa39a84,9394748]),u=c([7301730,9067076,8359056]);t.prism(wb(i,a),-1,s,l,Y.metal,u,o);let d=i/2+.6,f=a/2+.6,p=i*.3,m=i*.22,h=i*.34;for(let e of[-1,1])t.sheet([[e*d,s-.2,f],[e*p,s+m,f],[e*p,s+m,-f],[e*d,s-.2,-f]],u,Y.metal),t.sheet([[e*p,s+m,f],[0,s+h,f],[0,s+h,-f],[e*p,s+m,-f]],u,Y.metal);for(let e of[1,-1]){let n=[[-i/2,s,e*a/2],[i/2,s,e*a/2],[p,s+m,e*a/2],[0,s+h,e*a/2],[-p,s+m,e*a/2]];t.sheet(e>0?n:n.reverse(),l,Y.metal,!1)}let g=1+Math.floor(r()*2);for(let e=0;e<g;e++){let n=-a*.28+e*5.2,o=i/2+3,c=s+2+r()*3;t.drum(o,n,-1,c,2.2,0xb4babb),t.drum(o,n,c,c+1.5,2.3,0x9aa2a4,.4)}if(!n)return;let _=a/2+.05;n.box(0,_,o-.2,o+3.6,i*.42,.14,6960422,Y.metal);for(let e of[-1,1])n.box(e*i*.22,_+.04,o-.2,o+3.8,.22,.16,0xe2dac8);n.box(0,_+.04,o+3.6,o+3.85,i*.46,.16,0xe2dac8),n.box(0,_,s+m*.3,s+m*.3+1.3,1.3,.14,3877408);for(let e=0;e<5;e++){let t=-i/2-1.7-e%2*1.3,r=-a*.3+Math.floor(e/2)*1.9;n.drum(t,r,o-.3,o+1.1,.7,0xc9a853)}}function fx(e,t,n,r,i=null){for(let t of[n,r])t?.at(e.x,e.y,e.z,e.rot,e.seed);let a=tr(Math.floor(e.seed*0xffffffff)),o=Te(e,t),s=o-e.y+.18,c=L(e,o)-e.y,l=i?.open??null,u=i?.rest??null,{w:d,d:f}=e,p={m:n,f:r,r:a,deck:S8[Math.floor(e.seed*7919)%S8.length],w:d,d:f,g:s,top:c,b:-1,up:!1,pick:e=>e[Math.floor(a()*e.length)]};if(l){let t=h8(l,e.y,c),i=e.kind===`tower`||e.kind===`office`;(function(e,t,n,r,i,a,o,s,c,l){let u=s-Se,d=n.y0===null?-1:n.y0-r,f=[-n.nz,n.nx],p=(e,t)=>[n.nx*t+f[0]*e,n.nz*t+f[1]*e],m=(e,t,n,r)=>Cb([p(e,n-r/2),p(t,n-r/2),p(t,n+r/2),p(e,n+r/2)]);n.y0!==null&&(e.prism(wb(i,a),-1,d,c,l,u8,o),e.band(wb(i,a),d-.7,d+.1,.35,c8,-.3));let h=[[-i/2,-a/2],[i/2,-a/2],[i/2,a/2],[-i/2,a/2]];n.sides.forEach((r,s)=>{let f=s?1:-1,g=n.o+f*n.hw;if(r.length){let s=Cb(r).p;s.forEach((r,i)=>{let a=s[(i+1)%s.length];[r,a].every(e=>Math.abs(e[0]*n.nx+e[1]*n.nz-g)<.02)?(e.wall(r,a,d,u,l8,Y.plain),t?.wall(...function(e,t,n){let r=Math.hypot(t[0]-e[0],t[1]-e[1])||1,i=(t[1]-e[1])/r*n,a=-(t[0]-e[0])/r*n;return[[e[0]+i,e[1]+a],[t[0]+i,t[1]+a]]}(r,a,.06),Math.max(d,o-1.5),Math.max(d,o-1.5)+3.4,f8,Y.sign)):e.wall(r,a,d,u,c,n.y0===null?Y.shop:l,o)});let[p,h]=p8(n,g,i,a);for(let t of[p,h])e.prism(m(t-.75,t+.75,g+f*.35,1),d,u,c8,Y.plain,c8)}else{let[t,r]=p8(n,Math.sign(g)*Math.min(Math.abs(g),Math.abs(n.nx)*i/2+Math.abs(n.nz)*a/2-3),i,a),o=Math.max(1,Math.round((r-t)/7));for(let n=0;n<=o;n++)e.prism(m(t+.7+(r-t-1.4)*n/o-.55,t+.7+(r-t-1.4)*n/o+.55,g+f*.55,1.1),d,u,c8,Y.plain,c8);for(let e of[t,r])h.push(p(e,g+f*1.1))}});let g=o8(Cb(function(e){let t=[...e].sort((e,t)=>e[0]-t[0]||e[1]-t[1]),n=e=>{let t=[];for(let n of e){for(;t.length>1;){let e=t[t.length-2],r=t[t.length-1];if((r[0]-e[0])*(n[1]-e[1])-(r[1]-e[1])*(n[0]-e[0])>1e-9)break;t.pop()}t.push(n)}return t.slice(0,-1)};return[...n(t),...n(t.reverse())]}(h)),.45);e.loft(g,g,u,s,c8,Y.plain),e.cap(g,s,u8),e.cap(g,u,u8,Y.plain,!0);let[_,v]=p8(n,Math.max(-i/2,Math.min(i/2,n.o)),i,a);for(let t of[-.45,.45])if(v-_>3){let r=m(_+.8,v-.8,n.o+t*n.hw,.3);e.loft(r,r,u-.12,u,d8,Y.sign),e.cap(r,u-.12,d8,Y.sign,!0)}})(n,r,l,e.y,d,f,s,t,i?b8[Math.floor(e.seed*977)%b8.length]:g8[Math.floor(e.seed*977)%g8.length],i?Y.ribbon:Y.flats),p.g=p.b=t,p.up=!0}if(u)for(let e of[n,r])e&&(e.lid=c);({tower:ax,office:ox,flats:sx,shop:cx,house:lx,shed:ux,barn:dx})[e.kind](p);for(let e of[n,r])e&&(e.lid=1/0);u&&function(e,t,n,r,i,a,o){let s=wb(i,a),c=o+.25;e.prism(s,o-.7,c,c8,Y.plain,u8),e.cap(s,o-.7,u8,Y.plain,!0),t?.band(s,o-.2,o+.2,.25,0xe0d9cb);for(let t of n.at){let o=-t.tz,s=t.tx,l=t.y-r-c,u=n.half*.95,d=e=>Math.max(.3,Math.min(u,...[[t.x,o*e,i/2],[t.z,s*e,a/2]].map(([e,t,n])=>Math.abs(t)<1e-6?99:(Math.sign(t)*(n-.8)-e)/t))),f=(e,n,r)=>Cb([[-e,-r],[n,-r],[n,r],[-e,r]].map(([e,n])=>[t.x+o*e+t.tx*n,t.z+s*e+t.tz*n])),p=d(-1),m=d(1),h=Math.min(l,1.5);if(e.loft(f(p,m,.65),f(u,u,.65),t.y-r-h,t.y-r+.15,c8,Y.plain),h<l)for(let n of[-p*.72,m*.72]){let i=Cb([[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([e,r])=>[t.x+o*(n+e)+t.tx*r,t.z+s*(n+e)+t.tz*r]));e.loft(i,i,c,t.y-r-h,c8,Y.plain)}}}(n,r,u,e.y,d,f,c),p.g=s,function(e,t,n){let{m:r,f:i,r:a,w:o,d:s,g:c}=e,l=t===`tower`?1.22:1,u=t===`house`,d=o*l+(u?4.4:t===`tower`?1:2.6),f=s*l+(u?6.2:t===`tower`?1.4:3.4),p=wb(d,f,0,.1);if(n&&n.y0===null)for(let e of m8(n,d,f))r.prism(Cb(e),-1.5,c-.02,0x9f978a,Y.plain,E8);else if(r.prism(p,-1.5,c-.02,0x9f978a,Y.plain,t===`house`?tx:t===`barn`?9732188:E8),i&&t!==`barn`){if(t===`house`){let e=a()<.5?0xd6cbb4:0xb98f74,t=c-.5,n=c+.95,r=f/2+.05;i.box(-d/2+.1,.1,t,n,.2,f,e),i.box(d/2-.1,.1,t,n,.2,f,e),i.box(0,-f/2+.2,t,n,d,.2,e),i.box(-d*.17,r,t,n,d*.64,.2,e),i.box(d*.44,r,t,n,d*.1,.2,e),i.cap(wb(2,2.2,o*.2,f/2-1),c+.02,E8,Y.slab)}else for(let e of[-1,1])if(a()<.7){let t=e*(d/2-.9),n=f*(.35+a()*.3);i.box(t,0,c-.1,c+.4,1.1,n,0xa69d8e,Y.plain,ex),i.box(t,0,c+.4,c+1,.8,n-.4,5400623,Y.green,ex)}}}(p,e.kind,l)}var px={uTime:{value:0},uSunDir:{value:new U(.4,.7,.3)},uSunCol:{value:new G},uSkyTop:{value:new G},uSkyLow:{value:new G},uNight:{value:0},uHole:{value:null},uHoleArea:{value:new U(0,0,0)},uNoise:{value:null},uZone:{value:null},uZoneShow:{value:0}},mx={day:{sun:[-.52,.74,.43],sunCol:0xfff0d8,sunI:3.1,top:4159672,low:0xc3d6e2,hemiTop:0xd3dfec,hemiLow:0x99917a,hemiI:2.1,night:0,exposure:.92},evening:{sun:[-.86,.3,.36],sunCol:0xffb070,sunI:3.3,top:5927321,low:0xeec3a0,hemiTop:0xccc6d8,hemiLow:0xa08870,hemiI:1.9,night:.28,exposure:1.02},night:{sun:[-.4,.72,.5],sunCol:0x9fb6e2,sunI:.9,top:660006,low:2372173,hemiTop:6979758,hemiLow:3948616,hemiI:1.25,night:1,exposure:1.15}},hx=class{renderer;sun=new av;hemi=new _0;fog=new yf(0xffffff,1e-4);sky;from=mx.day;to=mx.day;k=1;time=`day`;get moving(){return this.k<1}constructor(e,t){this.renderer=t,px.uNoise.value=function(){let e=new Uint8Array(65536),t=12345,n=()=>(t=Math.imul(t^t>>>15,0x85ebca77)+0x9e3779b9,((t^=t>>>13)>>>0)/4294967296),r=e=>{let t=Float32Array.from({length:e*e},n);return(n,r)=>{let i=n/128*e,a=r/128*e,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s;c=c*c*(3-2*c),l=l*l*(3-2*l);let u=(n,r)=>t[r%e*e+n%e];return(u(o,s)*(1-c)+u(o+1,s)*c)*(1-l)+(u(o,s+1)*(1-c)+u(o+1,s+1)*c)*l}},i=[8,16,32,64].map(r),a=[8,16,32,64].map(r),o=r(64);for(let t=0;t<128;t++)for(let r=0;r<128;r++){let s=e=>e[0](r,t)*.5+e[1](r,t)*.26+e[2](r,t)*.15+e[3](r,t)*.09;e.set([s(i)*255,s(a)*255,o(r,t)*255,n()*255],(t*128+r)*4)}let s=new Sh(e,128,128,vs);return s.wrapS=s.wrapT=xo,s.minFilter=ns,s.magFilter=es,s.generateMipmaps=!0,s.needsUpdate=!0,s}(),e.fog=this.fog,e.add(this.sun,this.sun.target,this.hemi),this.sun.shadow.bias=-4e-4,this.sky=new bh(new u1(1,24,16),new v1({side:1,depthWrite:!1,depthTest:!1,uniforms:{...px},vertexShader:`varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,fragmentShader:`varying vec3 vD; uniform vec3 uSkyTop,uSkyLow,uSunCol,uSunDir; uniform float uNight; uniform sampler2D uNoise;
        void main(){ vec3 d=normalize(vD); float h=max(d.y,0.); vec3 c=mix(uSkyLow,uSkyTop,1.-exp(-h*4.5));
        float s=max(dot(d,uSunDir),0.); c+=uSunCol*(pow(s,900.)*4.*(1.-uNight*.6)+pow(s,14.)*.16);
        vec2 q=d.xz/(d.y+.18); float cl=texture2D(uNoise,q*.07).r*.65+texture2D(uNoise,q*.19).g*.35;
        c=mix(c,mix(uSkyLow*1.12,uSunCol,.12),smoothstep(.52,.74,cl)*.55*smoothstep(.02,.2,d.y)*(1.-uNight*.8));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`})),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,e.add(this.sky),this.apply(1)}set(e,t=!1){this.time=e,this.from=this.current(),this.to=mx[e],this.k=+!!t,t&&this.apply(1)}current(){if(this.k>=1)return this.to;let e=this.k*this.k*(3-2*this.k),t=this.from,n=this.to,r=(t,n)=>new G(t).lerp(new G(n),e).getHex(),i=(t,n)=>t+(n-t)*e;return{sun:[i(t.sun[0],n.sun[0]),i(t.sun[1],n.sun[1]),i(t.sun[2],n.sun[2])],sunCol:r(t.sunCol,n.sunCol),sunI:i(t.sunI,n.sunI),top:r(t.top,n.top),low:r(t.low,n.low),hemiTop:r(t.hemiTop,n.hemiTop),hemiLow:r(t.hemiLow,n.hemiLow),hemiI:i(t.hemiI,n.hemiI),night:i(t.night,n.night),exposure:i(t.exposure,n.exposure)}}apply(e){let t=this.current();px.uSunDir.value.set(...t.sun).normalize(),px.uSunCol.value.set(t.sunCol).multiplyScalar(t.sunI/3),px.uSkyTop.value.set(t.top),px.uSkyLow.value.set(t.low),px.uNight.value=t.night,this.sun.color.set(t.sunCol),this.sun.intensity=t.sunI,this.hemi.color.set(t.hemiTop),this.hemi.groundColor.set(t.hemiLow),this.hemi.intensity=t.hemiI,this.fog.color.set(t.low),this.renderer.toneMappingExposure=t.exposure}update(e,t){px.uTime.value+=e,this.k<1&&(this.k=Math.min(1,this.k+e/1.6),this.apply(this.k)),this.fog.density=.42/(t*1.6+2600)}},gx=`
uniform sampler2D uNoise; uniform float uTime,uNight; uniform vec3 uSunDir,uSunCol,uSkyTop,uSkyLow;
float hash1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
`,_x=`
uniform sampler2D uHole; uniform vec3 uHoleArea;
void cutHole(vec2 p){ vec2 u=(p-uHoleArea.xy)*uHoleArea.z; if(uHoleArea.z>0.&&u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.&&texture2D(uHole,vec2(u.x,1.-u.y)).r>.5) discard; }
`;function vx(e){Object.assign(e.uniforms,px)}var yx=11111e3,bx=9073488,xx=0xe2a51c,Sx=3817540,Cx=e=>e*e*(3-2*e)*.35+e*.65,wx=class{game;facade;group=new df;live=new Map;deckGeo=new n_(1,1,1);deckMat=new b1({color:9276034});spare=[];constructor(e,t){this.game=e,this.facade=t,this.plain=t({hi:{value:1e5},lo:{value:-1e5}})}queue=new Map;get size(){return this.live.size+this.queue.size}get waiting(){return this.queue.size>0}has(e){return this.live.has(e)||this.queue.has(e)}add(e,t){this.has(e.id)||this.queue.set(e.id,{b:e,detailed:t})}mesh(e,t,n){let r=new bh(e.build(t.x,t.z),n);return r.position.set(t.x,0,t.z),r.receiveShadow=!0,this.group.add(r),r}cuts=new WeakMap;material(){return this.spare.pop()||[0,1].map(()=>{let e={hi:{value:0},lo:{value:-1e4}},t=this.facade(e);return this.cuts.set(t,e),t})}make(e,t){let n=this.material(),r=new s8(!t),i=this.game.terrain.heightAt(e.x,e.z);fx(e,this.game.terrain,r,t?r:null,this.game.shapes.get(e.id)??null);let a=this.mesh(r,e,n[0]),o=e.kind===`tower`?1.24:1,s=e.w*o+1.9,c=e.d*o+1.9,l=e.y+e.h+1.5;a.geometry.computeBoundingBox();let u=new s8,d=Math.max(2,Math.round(s/3.4)),f=Math.max(2,Math.round(c/3.4)),p=l-e.y+2;u.at(e.x,e.y,e.z,e.rot,.5);for(let e=0;e<=d;e++)for(let t of[-1,1])u.box((e/d-.5)*s,t*c/2,-1,p,.13,.13,yx);for(let e=1;e<f;e++)for(let t of[-1,1])u.box(t*s/2,(e/f-.5)*c,-1,p,.13,.13,yx);for(let e=2.2;e<p;e+=3.2)for(let t of[-1,1])u.box(0,t*c/2-t*.35,e,e+.1,s,.7,bx),u.box(t*s/2-t*.35,0,e,e+.1,.7,c,bx),u.box(0,t*c/2,e+1,e+1.1,s,.08,yx),u.box(t*s/2,0,e+1,e+1.1,.08,c,yx);let m=this.mesh(u,e,n[1]),h=null,g=null;if(e.kind!==`house`&&e.kind!==`barn`&&((h=new bh(this.deckGeo,this.deckMat)).scale.set(e.w*.8,.4,e.d*.78),h.rotation.y=e.rot,h.position.set(e.x,0,e.z),h.receiveShadow=!0,this.group.add(h)),e.h>15){let t=new s8,n=p+9,r=Math.min(34,14+e.w*.6),i=e.x+Math.cos(e.rot)*(s/2+1.6),a=e.z-Math.sin(e.rot)*(s/2+1.6);t.at(0,0,0,0,.5);for(let e of[-.7,.7])for(let r of[-.7,.7])t.box(e,r,-2,n,.16,.16,xx);for(let e=0;e<n;e+=2)t.box(0,.7,e,e+.12,1.5,.1,xx),t.box(0,-.7,e,e+.12,1.5,.1,xx),t.box(.7,0,e,e+.12,.1,1.5,xx),t.box(-.7,0,e,e+.12,.1,1.5,xx);for(let e of[-.45,.45])t.box(r/2-4,e,n,n+.18,r+8,.16,xx);t.box(r/2-4,0,n+1,n+1.16,r+2,.14,xx);for(let e=-4;e<r-2;e+=2.2)t.box(e,0,n,n+1.1,.1,.5,xx);t.box(.9,1.3,n-1.6,n+.3,1.6,1.3,Sx),t.box(-6.6,0,n-1.4,n+.4,1.9,1.5,0x9a9890),t.box(r*.7,0,n-9,n,.07,.07,Sx),t.box(r*.7,0,n-9.6,n-9,.9,.5,Sx),(g=new bh(t.build(0,0),this.plain)).position.set(i,e.y,a),g.castShadow=!0,this.group.add(g)}this.live.set(e.id,{b:e,body:a,frame:m,deck:h,crane:g,cut:this.cuts.get(n[0]),frameCut:this.cuts.get(n[1]),base:i,top:Math.max(l,a.geometry.boundingBox.max.y+.2),spin:e.seed*6})}plain;remove(e){this.queue.delete(e);let t=this.live.get(e);if(t){for(let e of[t.body,t.frame,t.crane])e?.removeFromParent(),e?.geometry.dispose();t.deck?.removeFromParent(),this.spare.push([t.body.material,t.frame.material]),this.live.delete(e)}}update(e,t,n,r){let[i]=this.queue.values();i&&(this.queue.delete(i.b.id),this.make(i.b,i.detailed));for(let i of this.live.values()){let{b:a}=i,o=a.until===void 0,s=o?1:Math.min(1,Math.max(0,(e-a.from)/(a.until-a.from))),c=Math.hypot(t.x-a.x,t.y-i.base,t.z-a.z)<n,l=Cx(Math.min(1,Math.max(0,(s-.05)/.85))),u=i.base+.15+(i.top-i.base)*l,d=!this.game.gone.has(a.id);i.cut.hi.value=l>=1?1e5:u,i.frameCut.hi.value=Math.min(i.top+1,u+2.6)-(s>.92?(s-.92)/.08*(i.top-i.base+4):0),i.frameCut.lo.value=u-13,i.body.visible=d,i.body.castShadow=s>.5,i.frame.visible=d&&c&&!o,i.deck&&(i.deck.visible=d&&c&&l>.02&&u<a.y+a.h-.6,i.deck.position.y=u-.25),i.crane&&(i.crane.visible=d&&c&&s<.94,i.crane.rotation.y=i.spin+Math.sin(r*.07+i.spin)*1.4)}}},Tx=260,Ex=1900;function e5(e){let t=new b1({vertexColors:!0,side:e?2:0});return e&&(t.defines={CUT:``}),t.onBeforeCompile=t=>{vx(t),e&&(t.uniforms.uHi=e.hi,t.uniforms.uLo=e.lo),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
      attribute vec2 wall; attribute vec4 info; varying vec2 vU; varying vec3 vW,vWN; flat varying vec3 vI;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
      vU=wall; vI=info.xyz; vW=(modelMatrix*vec4(position,1.)).xyz; vWN=normal;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
      varying vec2 vU; varying vec3 vW,vWN; flat varying vec3 vI; vec3 vGlow; ${gx}
      #ifdef CUT
      uniform float uHi,uLo;
      #endif
      vec2 boxIn(vec2 p,vec2 lo,vec2 hi,vec2 px){ return smoothstep(lo-px,lo+px,p)*(1.-smoothstep(hi-px,hi+px,p)); }`).replace(`#include <color_fragment>`,`#include <color_fragment>
      vGlow=vec3(0.);
      #ifdef CUT
      if(vW.y>uHi||vW.y<uLo) discard;
      if(!gl_FrontFacing) diffuseColor.rgb=vec3(.21,.2,.185); else
      #endif
      { float face=floor(vI.x+.5), id=vI.y*.37; vec3 N=normalize(vWN), V=normalize(cameraPosition-vW);
        vec3 grain=texture2D(uNoise,(abs(N.y)>.5?vW.xz:vec2(vW.x+vW.z,vW.y*.35))/23.+id).rgb;
        vec2 fw=fwidth(vU)+1e-4; float px=max(fw.x,fw.y);
        bool windows=(face>.5&&face<5.5);
        if(!windows){
          diffuseColor.rgb*=.84+.3*grain.r;
          if(face>5.5&&face<6.5){ float r=abs(fract(vU.y/.42)-.5), c=abs(fract(vU.x/.3)-.5); float k=1.-smoothstep(.1,.6,px); diffuseColor.rgb*=1.+k*(.5*(r-.25)+.35*(c-.25)); diffuseColor.rgb*=.86+.3*hash1(floor(vec2(vU.x/.3,vU.y/.42))+id)*k+.15*(1.-k); }
          else if(face>6.5&&face<7.5) diffuseColor.rgb*=.6+.9*texture2D(uNoise,vW.xz/3.).g;
          else if(face>7.5&&face<8.5){ vec2 g=abs(fract(vU/.5)-.5); diffuseColor.rgb+=step(.46,max(g.x,g.y))*.12; vec3 R=reflect(-V,N); vGlow=mix(uSkyLow,uSkyTop,.6)*(.1+.5*pow(1.-max(dot(N,V),0.),3.))*(1.-uNight*.8); }
          else if(face>8.5&&face<9.5){ vec2 g=abs(fract(vW.xz/2.4)-.5); diffuseColor.rgb*=.92-.1*step(.487,max(g.x,g.y))*(1.-smoothstep(.04,.2,px))+.12*(grain.g-.5); }
          else if(face>9.5&&face<10.5) diffuseColor.rgb*=1.-.16*(1.-smoothstep(.06,.3,px))*step(.5,fract(vU.x/.34));
          else if(face>10.5) vGlow=diffuseColor.rgb*smoothstep(.2,.8,uNight)*.7;
        } else {
          bool glass=face>1.5&&face<2.5, shop=face>2.5&&face<3.5, ribbon=face>4.5; float bw=face<1.5?3.2:glass?1.5:shop?3.6:ribbon?2.4:3.4, fh=3.2;
          vec2 cell=floor(vU+1e-3), f=fract(vU); float h=hash1(cell+vec2(id,vI.z)), h2=hash1(cell.yx*1.3+vec2(vI.z,id)+.71);
          bool ground=cell.y<.5&&!shop;
          vec2 lo=glass?vec2(.03,.2):shop?vec2(.05,.06):ribbon?vec2(.02,.32):vec2(.27,.3), hi=glass?vec2(.97,.98):shop?vec2(.95,.82):ribbon?vec2(.98,.86):vec2(.73,.82);
          // Some flats have tall balcony doors, and some walls are left blank.
          bool blank=false;
          if(face<1.5){ float t=hash1(vec2(cell.x*3.1+vI.z,id)); if(t>.62){lo=vec2(.16,.04);hi=vec2(.84,.82);} else if(t<.16){lo=vec2(.38,.52);hi=vec2(.62,.8);} }
          if(face>3.5&&face<4.5) blank=hash1(vec2(cell.x*2.3+vI.z,cell.y+id))<.22;
          vec2 e=boxIn(f,lo,hi,fw*.6); float open=blank?0.:e.x*e.y, far=smoothstep(.22,.8,px), avg=blank?0.:(hi.x-lo.x)*(hi.y-lo.y);
          // Glass sits back from the wall: slide the view into the opening and see whether it meets the side.
          float D=glass?.1:shop?.5:.28, c=max(dot(N,V),.12); vec3 T=vec3(-N.z,0.,N.x);
          vec2 q=f-vec2(dot(V,T)/bw,V.y/fh)*D/c, ee=boxIn(q,lo,hi,fw*.6); float seen=mix(ee.x*ee.y,1.,far);
          vec3 wallCol=diffuseColor.rgb*(.84+.3*grain.r);
          wallCol*=1.-.18*smoothstep(.45,.8,texture2D(uNoise,vec2((vW.x+vW.z)/3.1,vW.y/60.)+id).g);
          vec2 r=(q-lo)/(hi-lo); float frame=glass?.0:.035;
          float bars=glass?max(step(.985,f.x)+step(f.x,.015),0.):max(max(step(r.x,frame*1.6)+step(1.-frame*1.6,r.x),step(r.y,frame*1.4)+step(1.-frame*1.4,r.y)),step(abs(r.x-.5),frame*.7)); bars=clamp(bars,0.,1.)*(1.-far);
          vec3 R=reflect(-V,N); R.xz+=(h-.5)*.05; float fr=(glass?.2:.1)+.75*pow(1.-max(dot(N,V),0.),3.);
          vec3 sky=mix(uSkyLow,uSkyTop,1.-exp(-max(R.y,0.)*3.5)); sky=mix(sky*.38,sky,smoothstep(-.12,.14,R.y));
          // Reflections of a skyline break up large glass walls.
          float line=.1+.16*texture2D(uNoise,vec2(atan(R.x,R.z)*.35,id)).r; if(glass||ribbon) sky*=mix(.62,1.,smoothstep(line-.03,line+.03,R.y));
          float curtain=step(.42,h2)*(1.-(glass?.0:1.)*step(.3,abs(r.x-.5)*step(.75,h2)*0.)); float drape=(glass||shop)?0.:step(r.x,.18+.35*h)+step(.82-.3*h2,r.x);
          vec3 inside=mix(vec3(.035,.045,.052),vec3(.09,.085,.075),h); inside=mix(inside,mix(vec3(.42,.38,.31),vec3(.3,.34,.36),h)*.8,clamp(drape,0.,1.)*curtain);
          if(shop) inside=mix(vec3(.10,.085,.07),vec3(.28,.2,.13),h)*(.5+.7*r.y);
          if(glass) inside=diffuseColor.rgb*(.2+.2*h);
          vec3 pane=mix(inside,glass?diffuseColor.rgb*.75:mix(wallCol,vec3(.75),.35),bars);
          vec3 jamb=wallCol*(q.y>hi.y?.42:q.y<lo.y?1.05:.66);
          vec3 opening=mix(jamb,pane,seen);
          vec3 solid=glass?mix(diffuseColor.rgb*.55,vec3(.5),.12):wallCol;
          if(!glass&&!shop&&!blank){ float sill=step(abs(f.y-lo.y+.018),.02)*step(lo.x-.04,f.x)*step(f.x,hi.x+.04); float lintel=step(abs(f.y-hi.y-.03),.03)*step(lo.x-.05,f.x)*step(f.x,hi.x+.05); solid=mix(solid,mix(solid,vec3(.8,.78,.72),.55),(sill+lintel)*(1.-far)); }
          if(ribbon) solid*=1.-.1*step(.94,f.y);
          // Floor line and the soft dirt near the ground.
          solid*=1.-.1*(1.-far)*step(f.y,.025); solid*=mix(.78,1.,smoothstep(0.,.6,vU.y));
          float w=mix(open,avg,far); diffuseColor.rgb=mix(solid,opening,w);
          float lit=w*seen*(1.-bars);
          vGlow=lit*(sky*fr+uSunCol*pow(max(dot(R,uSunDir),0.),90.)*.9)*(1.-uNight*.55);
          float on=step(shop?.2:glass?.62:.58,hash1(cell*1.7+vec2(vI.z,id)+.37)); vec3 warm=mix(vec3(1.,.6,.27),vec3(1.,.88,.7),hash1(cell.yx+id));
          vGlow+=lit*on*smoothstep(.15,.8,uNight)*warm*(.3+.6*h)*(1.-.45*clamp(drape,0.,1.)*curtain)*.95;
        } }`).replace(`#include <emissivemap_fragment>`,`totalEmissiveRadiance+=vGlow;`)},t}var t5=class{game;group=new df;chunks=new Map;mat=e5();sites;seen=new Map;busy=!1;version=0;constructor(e){this.game=e,this.sites=new wx(e,e5),this.group.add(this.sites.group);for(let t of e.buildings)this.seen.set(t.id,t),t.until===void 0?this.chunkOf(t).list.push(t):this.sites.add(t,!1);this.sync()}get rising(){return this.sites.size}chunkOf(e){let t=Math.floor(e.x/Tx),n=Math.floor(e.z/Tx),r=`${t},${n}`,i=this.chunks.get(r);return i||this.chunks.set(r,i={list:[],x:(t+.5)*Tx,z:(n+.5)*Tx,key:`?`,far:null,near:null,rough:null,stale:!1}),i}design(e,t,n){this.game.gone.has(e.id)||fx(e,this.game.terrain,t,n,this.game.shapes.get(e.id))}put(e,t){if(t.empty)return null;let n=new bh(t.build(e.x,e.z),this.mat);return n.position.set(e.x,0,e.z),n.castShadow=n.receiveShadow=!0,this.group.add(n),n}make(e,t,n=!1){let r=new s8(n);for(let n of e.list)this.design(n,r,t?r:null);return this.put(e,r)}drop(e){return e?.removeFromParent(),e?.geometry.dispose(),null}look(e){let t=this.game.shapes.get(e.id);return this.game.gone.has(e.id)?`${e.id}`:t?`${e.id}${JSON.stringify(t)}`:``}sync(){for(let e of this.chunks.values()){let t=e.list.map(e=>this.look(e)).join(``);if(t===e.key)continue;e.key=t,this.job?.c===e&&(this.job=null);let n=e.near!==null;this.drop(e.far),e.near=this.drop(e.near),e.rough=this.drop(e.rough),e.far=this.make(e,!1),n&&(e.near=this.make(e,!0),e.far&&(e.far.visible=e.near===null)),e.stale=!1;for(let t of e.list)this.sites.remove(t.id);this.version++}}grow(e,t){let n=new Set;for(let r of this.game.buildings)if(n.add(r.id),this.seen.has(r.id)||(this.seen.set(r.id,r),this.sites.add(r,Math.hypot(e.x-r.x,e.y-r.y,e.z-r.z)<t)),r.until===void 0&&this.sites.has(r.id)){let e=this.chunkOf(r);e.list.includes(r)||(e.list.push(r),e.stale=!0)}for(let[e,t]of this.seen)if(!n.has(e)){this.seen.delete(e),this.sites.remove(e);let n=this.chunkOf(t);n.list.includes(t)&&(n.list=n.list.filter(e=>e!==t),n.stale=!0)}this.version++}job=null;update(e,t,n,r,i){this.sites.update(r,e,Math.max(420,t*1.6),i);let a=null,o=1/0,s=performance.now()+n;for(let n of this.chunks.values()){let r=Math.hypot(Math.max(0,Math.abs(e.x-n.x)-Tx/2),Math.max(0,e.y-(n.far?.geometry.boundingSphere.center.y??20)),Math.max(0,Math.abs(e.z-n.z)-Tx/2));if(n.stale&&r*.5<o&&(o=r*.5,a=n),!n.far)continue;n.near&&r>t*1.25&&(n.near=this.drop(n.near)),!n.near&&r<t&&r<o&&(o=r,a=n),r>Ex&&!n.rough&&performance.now()<s&&(n.rough=this.make(n,!1,!0));let i=n.rough!==null&&r>Ex;n.rough&&(n.rough.visible=i),n.far.visible=!n.near&&!i}if(this.busy=a!==null||this.sites.waiting,!a){this.job=null;return}(!this.job||this.job.c!==a&&!this.job.c.stale)&&(this.job={c:a,list:[...a.list],near:!a.stale,m:new s8,i:0,far:null});let c=this.job,{c:l}=c;for(;c.i<c.list.length&&performance.now()<s;){let e=c.list[c.i++];this.design(e,c.m,c.near?c.m:null)}if(!(c.i<c.list.length)){if(!c.near&&l.near)c.far=c.m,c.m=new s8,c.near=!0,c.i=0;else{if(c.far||!c.near){this.drop(l.far),l.rough=this.drop(l.rough),l.far=this.put(l,c.far??c.m);for(let e of c.list)this.sites.remove(e.id);l.key=c.list.map(e=>this.look(e)).join(``),l.stale=c.list.length!==l.list.length||c.list.some((e,t)=>e!==l.list[t]),this.version++}c.near&&(this.drop(l.near),l.near=this.put(l,c.m)),l.near&&l.far&&(l.far.visible=!1),this.job=null}}}},n5=3600,r5=class{terrain;cam=new nv(38,1,1,3e4);target=new U;goal={x:560,z:-120,dist:620,yaw:.5,pitch:.62};cur={...this.goal};y=10;flat=!1;keep={yaw:.5,pitch:.62};w=1;h=1;instant=!1;constructor(e){this.terrain=e,this.y=Math.max(0,e.heightAt(this.goal.x,this.goal.z))}get dist(){return this.cur.dist}get yaw(){return this.cur.yaw}get metresPerPixel(){return 2*this.cur.dist*Math.tan(this.cam.fov*Math.PI/360)/this.h}setTerrain(e){this.terrain=e}resize(e,t){this.w=e,this.h=t,this.cam.aspect=e/t,this.cam.fov=e<t?46:38,e<t?this.cam.setViewOffset(e,t,0,Math.round(t*.1),e,t):this.cam.clearViewOffset(),this.cam.updateProjectionMatrix()}setFlat(e){e!==this.flat&&(this.flat=e,e?(this.keep={yaw:this.goal.yaw,pitch:this.goal.pitch},this.goal.pitch=Math.PI/2-.002,this.goal.yaw=0):Object.assign(this.goal,this.keep))}jump(e){Object.assign(this.goal,e),this.cur={...this.goal},this.y=Math.max(0,this.terrain.heightAt(this.goal.x,this.goal.z))}pan(e,t){let n=this.metresPerPixel,r=Math.cos(this.goal.yaw),i=Math.sin(this.goal.yaw),a=t*n/Math.max(.35,Math.sin(this.cur.pitch));this.goal.x=C(this.goal.x-e*n*r-a*i,-3600,n5),this.goal.z=C(this.goal.z+e*n*i-a*r,-3600,n5)}zoom(e,t,n){let r=C(this.goal.dist*e,28,6500),i=r/this.goal.dist,a=this.ground(t,n);this.goal.dist=r,a&&(this.goal.x=C(a.x+(this.goal.x-a.x)*i,-3600,n5),this.goal.z=C(a.z+(this.goal.z-a.z)*i,-3600,n5))}turn(e,t){this.goal.yaw+=e,this.flat||(this.goal.pitch=C(this.goal.pitch+t,.16,1.5))}update(e){let t=this.instant?1:1-Math.exp(-e*13),n=this.cur,r=this.goal,i=n.x+n.z*3+n.dist*7+n.yaw*1e3+n.pitch*1e3;n.x=b(n.x,r.x,t),n.z=b(n.z,r.z,t),n.yaw=b(n.yaw,r.yaw,t),n.pitch=b(n.pitch,r.pitch,t),n.dist=Math.exp(b(Math.log(n.dist),Math.log(r.dist),t));let a=Math.max(0,this.terrain.heightAt(n.x,n.z));this.y=b(this.y,a,this.instant?1:1-Math.exp(-e*6)),this.target.set(n.x,this.y,n.z);let o=Math.cos(n.pitch)*n.dist,s=this.cam.position;return s.set(n.x+Math.sin(n.yaw)*o,this.y+Math.sin(n.pitch)*n.dist,n.z+Math.cos(n.yaw)*o),s.y=Math.max(s.y,this.terrain.heightAt(s.x,s.z)+4),this.cam.up.set(-Math.sin(n.yaw),n.pitch>1.45?0:1,-Math.cos(n.yaw)),n.pitch<=1.45&&this.cam.up.set(0,1,0),this.cam.lookAt(this.target),this.cam.near=Math.max(.8,n.dist*.03),this.cam.far=Math.max(9e3,n.dist*5+6e3),this.cam.updateProjectionMatrix(),this.cam.updateMatrixWorld(),Math.abs(i-(n.x+n.z*3+n.dist*7+n.yaw*1e3+n.pitch*1e3))>.01}ray(e,t){let n=new U(e/this.w*2-1,1-t/this.h*2,.5).unproject(this.cam);return new th(this.cam.position.clone(),n.sub(this.cam.position).normalize())}ground(e,t){let n=this.ray(e,t),r=e=>{let t=n.origin.x+n.direction.x*e,r=n.origin.z+n.direction.z*e;return n.origin.y+n.direction.y*e-Math.max(0,this.terrain.heightAt(t,r))},i=0,a=Math.max(2,this.cur.dist*.03);for(let e=0;e<260;e++){let e=i+a;if(r(e)<=0){let t=i,a=e;for(let e=0;e<14;e++){let e=(t+a)/2;r(e)>0?t=e:a=e}let o=n.at(a,new U);return{x:o.x,y:o.y,z:o.z}}if((i=e)>2e4)break;a*=1.012}return null}plane(e,t,n){let r=this.ray(e,t);if(Math.abs(r.direction.y)<.02)return null;let i=(n-r.origin.y)/r.direction.y;return i<=0||i>2e4?null:{x:r.origin.x+r.direction.x*i,y:n,z:r.origin.z+r.direction.z*i}}tmp=new U;project(e){let t=this.tmp.set(e.x,e.y,e.z).project(this.cam);return{x:(t.x+1)/2*this.w,y:(1-t.y)/2*this.h,front:t.z<1&&t.z>-1}}},i5=64,a5=`attribute vec4 side; attribute float cid; varying float vAlong; varying vec3 vData; varying float vEdge;
  uniform sampler2D uData; uniform float uPixel;
  void main(){ int i=int(cid+.5); vData=texelFetch(uData,ivec2(i%${i5},i/${i5}),0).rgb; vAlong=side.w; vEdge=sign(side.z);
    vec3 p=position; float w=max(abs(side.z),uPixel*1.6); p.xz+=side.xy*vEdge*w;
    vec4 mv=viewMatrix*vec4(p,1.); mv.xyz*=1.-.002-smoothstep(500.,3200.,length(mv.xyz))*.021; gl_Position=projectionMatrix*mv; }`,o5=class{group=new df;on=!1;mesh;route;mat;data=new Sh(new Float32Array(256),i5,1,vs,ls);links=[];phase=new Float32Array;version=-1;graph=null;shown=0;routeKey=``;constructor(){this.mat=new v1({transparent:!0,depthWrite:!1,side:2,uniforms:{...px,uData:{value:this.data},uPixel:{value:.1},uShow:{value:0}},vertexShader:a5,fragmentShader:`varying float vAlong; varying vec3 vData; varying float vEdge; uniform float uShow;
        void main(){ float e=vData.r; vec3 c=e>.55?mix(vec3(.98,.74,.16),vec3(.10,.74,.62),smoothstep(.55,.8,e)):mix(vec3(.86,.12,.10),vec3(.98,.74,.16),smoothstep(.16,.55,e));
          float f=fract(vAlong/26.-vData.g), dash=smoothstep(0.,.12,f)*(1.-smoothstep(.42,.55,f));
          float a=mix(.5,.92,vData.b); c=mix(c*.8,c*1.12+.05,dash*vData.b); a*=1.-smoothstep(.8,1.,abs(vEdge));
          gl_FragColor=vec4(c,a*uShow); }`}),this.mesh=new bh(new _m,this.mat);let e=new nh({color:4645068,transparent:!0,opacity:.72,depthWrite:!1,side:2,fog:!1,toneMapped:!1});e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
{ vec4 mv=mvPosition; mv.xyz*=1.-.002-smoothstep(500.,3200.,length(mv.xyz))*.0205; gl_Position=projectionMatrix*mv; }`)},this.route=new bh(new _m,e),this.mesh.frustumCulled=this.route.frustumCulled=!1,this.mesh.renderOrder=3,this.route.renderOrder=4,this.route.visible=!1,this.group.add(this.mesh,this.route)}update(e,t,n,r,i){let a=this.on?.92:Math.min(.85,Math.max(0,(n-1300)/900));if(this.shown+=(a-this.shown)*Math.min(1,t*6),Math.abs(a-this.shown)<.01&&(this.shown=a),this.mesh.visible=this.shown>.01,this.mat.uniforms.uShow.value=this.shown,this.mat.uniforms.uPixel.value=r,!this.mesh.visible)return;(e.graph!==this.graph||e.graph.version!==this.version)&&this.rebuild(e.graph);let o=this.data.image.data;this.links.forEach((e,n)=>{this.phase[n]=(this.phase[n]+Math.max(.03,e.ease)*e.speed*t*i/26)%1,o[n*4]=e.ease,o[n*4+1]=this.phase[n],o[n*4+2]=Math.min(1,e.count/Math.max(1.5,e.length/45))}),this.data.needsUpdate=!0}rebuild(e){this.graph=e,this.version=e.version,this.links=[...e.links.values()],this.phase=new Float32Array(this.links.length);let t=Math.max(1,Math.ceil(this.links.length/i5));this.data.dispose(),this.data=new Sh(new Float32Array(t*i5*4),i5,t,vs,ls),this.mat.uniforms.uData.value=this.data;let n=[],r=[],i=[],a=[];this.links.forEach((e,t)=>{let o=e.lanes[0],s=e.lanes[e.lanes.length-1],c=Math.max(1,Math.ceil(o.n/4)),l=e.lanes.length*1.35;for(let e=0;e<=c;e++){let u=Math.round(e/c*o.n)*5,d=Math.round(e/c*s.n)*5,f=i.length,p=(o.p[u]+s.p[d])/2,m=o.p[u+1]+.14,h=(o.p[u+2]+s.p[d+2])/2;for(let a of[-1,1])n.push(p,m,h),r.push(-o.p[u+4],o.p[u+3],a*l,e/c*o.length),i.push(t);e&&a.push(f-2,f-1,f,f-1,f+1,f)}}),this.mesh.geometry.dispose();let o=this.mesh.geometry=new _m;o.setAttribute(`position`,new rm(n,3)),o.setAttribute(`side`,new rm(r,4)),o.setAttribute(`cid`,new rm(i,1)),o.setIndex(a)}showRoute(e,t,n){if(this.route.visible=t!==null,!t){this.routeKey=``;return}let r=Math.max(.7,n*2),i=`${t.id}|${t.route.length}|${t.path[0].kind}|${Math.round(t.s/8)}|${r.toFixed(1)}`;if(i===this.routeKey)return;this.routeKey=i;let a=[],o=[],s=e.places.byBuilding.get(t.to),c=(e,t,n)=>{let i=Math.floor(t/e.step),s=Math.min(e.n,Math.ceil(n/e.step)),c=e.n>30?4:1;for(let t=i;t<=s;t+=t===s?1:Math.min(c,s-t)){let n=t*5,i=a.length/3;for(let t of[-r,r])a.push(e.p[n]-e.p[n+4]*t,e.p[n+1]+.12,e.p[n+2]+e.p[n+3]*t);i&&o.push(i-2,i-1,i,i-1,i+1,i)}},l=e=>s&&e===s.link&&e===t.route[t.route.length-1]?s.s:1/0,u=t.path[0],d=u.kind===`lane`?u:u.to;u.kind===`turn`?(c(u,t.s,u.length),c(d,0,Math.min(d.length,l(d.link)))):c(d,t.s,Math.min(d.length,t.route.length===1?l(d.link):1/0));for(let e=1;e<t.route.length;e++){let n=t.route[e],r=d.turns.find(e=>e.to.link===n);for(let e of d.link.lanes)r??=e.turns.find(e=>e.to.link===n);if(!r)break;c(r,0,r.length),d=r.to,c(d,0,Math.min(d.length,l(n)))}this.route.geometry.dispose();let f=this.route.geometry=new _m;f.setAttribute(`position`,new rm(a,3)),f.setIndex(o)}},s5=1600,c5={green:0,yellow:1,red:2},l5=class{mesh;state;list=[];version=-1;graph=null;constructor(){let e=new bb;e.cylinder(0,0,0,5.6,.1,.075,3356733,J.metal,6),e.rod({x:0,y:5.5,z:0},{x:3.4,y:5.75,z:0},.05,3356733,J.metal),e.box(0,0,0,.5,1,0,.34,.34,0xe2b02e,J.concrete);let t=(t,n)=>{e.box(t,0,n,n+1.12,1,0,.4,.26,1842978,J.metal);for(let[r,i]of[[2,0xff3a26],[1,0xffb21a],[0,3137658]]){let a=n+.2+r*.36,o=10+r,s=e.v(t,a,.145,0,0,1,i,o),c=e.count;for(let n=0;n<8;n++){let r=n/8*Math.PI*2;e.v(t+Math.cos(r)*.135,a+Math.sin(r)*.135,.145,0,0,1,i,o)}for(let t=0;t<8;t++)e.tri(s,c+t,c+(t+1)%8)}};t(0,2.5),t(3.3,4.75);let n=e.toBuffer(0,0);this.state=new Ch(new Float32Array(s5),1),n.setAttribute(`iState`,this.state);let r=new b1({vertexColors:!0});r.onBeforeCompile=e=>{vx(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float kind,iState; varying float vKind,vState;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vKind=kind; vState=iState;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vKind,vState; uniform float uNight;`).replace(`#include <opaque_fragment>`,`if(vKind>9.5){ float i=floor(vKind-9.5); float on=1.-step(.5,abs(i-vState)); outgoingLight=diffuseColor.rgb*(on>.5?2.6:.07); }
        #include <opaque_fragment>`)},this.mesh=new ig(n,r,s5),this.mesh.frustumCulled=!1,this.mesh.count=0}update(e,t){if(this.mesh.visible=t<1500,(e!==this.graph||e.version!==this.version)&&(this.graph=e,this.version=e.version,this.place(e)),!this.mesh.visible||!this.list.length)return;let n=this.state.array,r=!1;this.list.forEach(({c:e,l:t},i)=>{let a=c5[xn(e,t.seg)];n[i]!==a&&(n[i]=a,r=!0)}),r&&(this.state.needsUpdate=!0)}place(e){this.list=[];let t=new sd,n=new U,r=new U(0,1,0),i=new U;for(let a of e.crosses.values())if(a.control===`signals`)for(let e of a.inbound){if(this.list.length>=s5)break;let o=w[e.seg.type],s=N(M(e.seg),e.fwd?e.s1-1:e.s0+1),c=e.fwd?1:-1,l=s.tx*c,u=s.tz*c,d=-(o.carriage/2+(o.footpath?.45:.5));n.set(-u,0,l),i.set(-l,0,-u),t.makeBasis(n,r,i).setPosition(s.x-u*d,s.y+(o.footpath?.16:0),s.z+l*d),this.mesh.setMatrixAt(this.list.length,t),this.list.push({c:a,l:e})}this.state.array.fill(-1),this.mesh.count=this.list.length,this.mesh.instanceMatrix.needsUpdate=!0}},u5=400,d5=10,f5=11,p5=5858156,m5=0xe9ecee,h5=1920913,g5=0xffb648,_5=class{group=new df;mat=new b1({vertexColors:!0,side:2});arms;signs=new Map;built=[];list=[];glow=new v1({transparent:!0,depthWrite:!1,blending:2,uniforms:{uNight:px.uNight},vertexShader:`varying vec2 vUv; void main(){ vUv=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:`varying vec2 vUv; uniform float uNight; void main(){ vec2 e=1.-smoothstep(vec2(.35),vec2(1.),abs(vUv)); gl_FragColor=vec4(vec3(1.,.74,.44)*e.x*e.y*uNight*.3,1.); }`});version=-1;graph=null;key=``;constructor(){this.mat.onBeforeCompile=e=>{vx(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float kind; varying float vKind;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vKind=kind;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vKind; uniform float uNight;`).replace(`#include <emissivemap_fragment>`,`if(vKind>10.5) totalEmissiveRadiance+=vec3(.1,1.,.42)*1.4; else if(vKind>9.5) totalEmissiveRadiance+=vec3(1.,.74,.42)*uNight*2.2;`)};let e=new bb;for(let t=0;t<6;t++)e.rod({x:.1+t*.44,y:0,z:0},{x:.54+t*.44,y:0,z:0},.05,t%2?m5:0xc8322b,J.metal);e.box(-.25,0,-.1,.1,1,0,.5,.16,p5,J.metal),this.arms=new ig(e.toBuffer(0,0),this.mat,u5),this.arms.frustumCulled=!1,this.arms.count=0,this.arms.castShadow=!0,this.group.add(this.arms)}update(e,t,n){this.group.visible=t<2600;let r=!1;if(e.graph!==this.graph||e.graph.version!==this.version){this.version=e.graph.version;let t=[...e.graph.links.values()].filter(e=>e.gate!==null),n=t.map(e=>`${e.id}${e.seg.type}${e.gate.toFixed(2)}${e.seg.toll.fee}${e.seg.toll.tag}`).join();(e.graph!==this.graph||n!==this.key)&&(this.place(t),r=!0),this.graph=e.graph,this.key=n}if(!this.group.visible||!this.list.length)return r;let i=new sd,a=r;return this.list.forEach((e,t)=>{let o=+!!this.opens(e);(e.lift!==o||r)&&(e.lift+=Math.max(-n*2.2,Math.min(n*2.6,o-e.lift)),this.arms.setMatrixAt(t,i.makeRotationZ(e.lift*e.lift*(3-2*e.lift)*1.45).premultiply(e.base)),a=!0)}),a&&(this.arms.instanceMatrix.needsUpdate=!0),r}opens({lane:e,gate:t}){for(let n of e.vehs)if(!(n.s-n.len-1.2>t))return n.s>t||n.s>t-13&&!li[n.kind]||n.paid>2.1;return!1}place(e){for(let e of this.built)e.removeFromParent(),e instanceof bh&&e.geometry.dispose();this.built=[],this.list=[];for(let t of e){let{seg:e}=t,n=e.toll,r=N(M(e),t.gate),i=w[e.type];if(t.fwd){let t=new bb,a=E(e.type)+.5,o=ft(e.type),s=(i.oneWay?o:[...o,...o.map(e=>-e)]).sort((e,t)=>e-t);n.tag?x5(t,a,s):b5(t,a,s);let c=new bh(t.toBuffer(0,0),this.mat),l=new l1(4.2,1.05),u=this.sign(n.fee,n.tag),d=new df;c.castShadow=c.receiveShadow=!0,d.add(c);let f=new bh(new l1(a*2+3,n.tag?8:17).rotateX(-Math.PI/2),this.glow);f.position.y=.2,f.renderOrder=3,d.add(f);for(let e of i.oneWay?[1]:[1,-1]){let t=new bh(l,u),r=i.oneWay||a<5?0:-e*Math.min(a*.5,6);t.position.set(r,n.tag?6.55:6.42,e*(n.tag?.62:3.72)),t.rotation.y=e>0?0:Math.PI,d.add(t)}d.matrixAutoUpdate=!1,d.matrix.copy(v5(r,1)),this.group.add(d),this.built.push(d,c,f)}if(!n.tag)for(let n of t.lanes){if(this.list.length>=u5)break;let i=v5(r,t.fwd?1:-1).multiply(new sd().makeTranslation(ft(e.type)[n.index]-1.45,.98,-.55));this.list.push({lane:n,gate:ln(n),lift:0,base:i})}}this.arms.count=this.list.length}sign(e,t){let n=`${e}${t}`,r=this.signs.get(n);if(r)return r;let i=document.createElement(`canvas`);i.width=512,i.height=128;let a=i.getContext(`2d`);a.fillStyle=`#174a8c`,a.fillRect(0,0,512,128),a.strokeStyle=`#f2f5f7`,a.lineWidth=5,a.strokeRect(8,8,496,112),a.fillStyle=`#f2f5f7`,a.textBaseline=`middle`,a.textAlign=`center`,a.font=`700 66px system-ui, sans-serif`,a.fillText(`${t?`TAG`:`TOLL`}  ₹${e}`,256,68,470);let o=new Tg(i);o.colorSpace=gl,o.anisotropy=4;let s=new nh({map:o,color:0xdfe3e6});return this.signs.set(n,s),s}};function v5(e,t){return new sd().makeBasis(new U(-e.tz*t,0,e.tx*t),new U(0,1,0),new U(-e.tx*t,0,-e.tz*t)).setPosition(e.x,e.y,e.z)}var y5=e=>e.slice(1).flatMap((t,n)=>t-e[n]>=3.3?[{x:(t+e[n])/2,w:Math.min(1.5,t-e[n]-2.95)}]:[]);function b5(e,t,n){let r=Math.min(1.5,t*.13),i=e=>5.95+r*Math.sin(Math.PI*e),a=(e,n,r)=>({x:-t-.5+(2*t+1)*e/18,y:i(e/18)+r,z:n});for(let t=0;t<18;t++){for(let[n,r,i,o]of[[-3.7,-1.2,.12,.42],[-1.2,1.2,.42,.42],[1.2,3.7,.42,.12]])e.quad(a(t,r,o),a(t+1,r,o),a(t+1,n,i),a(t,n,i),m5,J.concrete),e.quad(a(t,n,-.06),a(t+1,n,-.06),a(t+1,r,-.06),a(t,r,-.06),0xc9ced2,J.concrete);for(let n of[1,-1])e.quad(a(t,n*3.7,-.06),a(t+1,n*3.7,-.06),a(t+1,n*3.7,.14),a(t,n*3.7,.14),h5,J.metal);if(t%2)for(let n of[-2,2])e.quad(a(t,n-.12,-.08),a(t+1,n-.12,-.08),a(t+1,n+.12,-.08),a(t,n+.12,-.08),g5,d5)}for(let n of[1,-1])e.rod({x:-t,y:6.02,z:n*3.55},{x:t,y:6.02,z:n*3.55},.07,p5,J.metal);let o=[-t,t,...t>9?[0]:[]];for(let t of o)for(let n of[-2.1,2.1])e.rod({x:t,y:-.1,z:n*.62},{x:t,y:6+(t?.05:r),z:n},.13,p5,J.metal);let s=y5(n),c=s.length?s:[{x:t-.45,w:.8}];for(let{x:t,w:n}of c){let r=Math.max(.34,n);e.box(t,0,0,.2,0,1,7.6,r,0xb9bdc0,J.concrete);for(let n of[1,-1])e.cylinder(t,n*3.8,0,.9,r*.5,r*.43,g5,J.concrete,12),e.cylinder(t,n*3.8,.9,1.02,r*.43,0,g5,J.concrete,12),e.cylinder(t,n*3.8,.34,.6,r*.51,r*.47,2303787,J.concrete,10);e.box(t,0,.2,1.15,0,1,1.9,r*.86,h5,J.metal),e.box(t,0,1.15,2.15,0,1,1.8,r*.78,g5,d5),e.box(t,0,1.15,2.15,0,1,1.86,r*.5,2832964,J.metal),e.box(t,0,2.15,2.3,0,1,2.2,r,m5,J.concrete)}for(let t of n)e.box(t,3.66,5.45,5.85,1,0,.9,.12,1382684,J.metal),e.box(t,3.66,5.6,5.7,1,0,.6,.2,3530890,f5)}function x5(e,t,n){for(let n of[-1,1])e.cylinder(n*t,0,-.1,7.5,.24,.17,p5,J.metal,12),e.cylinder(n*t,0,0,.5,.42,.34,0xb9bdc0,J.concrete,12);let r=Math.max(4,Math.round(t/1.2)),i=(e,n,i)=>({x:-t+2*t*e/r,y:n,z:i});for(let[t,n]of[[6,.42],[6,-.42],[7.1,0]])e.rod(i(0,t,n),i(r,t,n),.075,m5,J.metal);for(let t=0;t<r;t++)for(let n of[.42,-.42])e.rod(i(t,6,n),i(t+.5,7.1,0),.035,m5,J.metal),e.rod(i(t+.5,7.1,0),i(t+1,6,n),.035,m5,J.metal);for(let t of n)e.box(t,0,5.55,5.75,1,0,.8,.5,m5,J.metal),e.box(t,.3,5.36,5.56,1,0,.22,.34,1382684,J.metal),e.box(t,0,5.5,5.55,1,0,.5,.12,3530890,f5)}var X={paint:0,matte:1,glass:2,head:3,tail:4,left:5,right:6,metal:7},S5=1513755,C5=1908256,w5=0x9ba1a6,T5=0xe8d36a,E5=class{tris=[];tri(e,t,n,[r,i]){let a=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],o=[n[0]-e[0],n[1]-e[1],n[2]-e[2]],s=[a[1]*o[2]-a[2]*o[1],a[2]*o[0]-a[0]*o[2],a[0]*o[1]-a[1]*o[0]],c=Math.hypot(...s);c<1e-7||this.tris.push({p:[e,t,n],n:[s[0]/c,s[1]/c,s[2]/c],hex:r,kind:i})}quad(e,t,n,r,i){this.tri(e,t,n,i),this.tri(e,n,r,i)}loft(e,t,n=[S5,X.matte],r=0){let i=e.map(e=>{let[t,...n]=e,i=n.map(([e,n])=>[t,n,r+e]),a=[...n].reverse().filter(([e])=>e>1e-4).map(([e,n])=>[t,n,r-e]);return[...i,...a]}),a=e[0].length-2;for(let e=0;e<i.length-1;e++){let n=i[e],r=i[e+1],o=n.length;for(let i=0;i<o-1;i++){let s=i<a?i:o-2-i;this.quad(r[i],r[i+1],n[i+1],n[i],t(e,s))}}if(n)for(let[e,t]of[[i[0],1],[i[i.length-1],0]])for(let r=1;r<e.length-1;r++)t?this.tri(e[0],e[r],e[r+1],n):this.tri(e[0],e[r+1],e[r],n)}box(e,t,n,r,i,a,o,s=o){let c=(e,t,n)=>[e,t,n];this.quad(c(t,n,i),c(t,r,i),c(t,r,a),c(t,n,a),o),this.quad(c(e,n,a),c(e,r,a),c(e,r,i),c(e,n,i),o),this.quad(c(e,n,a),c(t,n,a),c(t,r,a),c(e,r,a),o),this.quad(c(t,n,i),c(e,n,i),c(e,r,i),c(t,r,i),o),this.quad(c(e,r,a),c(t,r,a),c(t,r,i),c(e,r,i),s)}panel(e,t,n,r,i,a,o){t>0?this.quad([e,n,i],[e,r,i],[e,r,a],[e,n,a],o):this.quad([e,n,a],[e,r,a],[e,r,i],[e,n,i],o)}wheel(e,t,n,r,i=12){let a=(t,r,a)=>[e+Math.cos(t/i*Math.PI*2)*r,n+Math.sin(t/i*Math.PI*2)*r,a],o=t-r/2,s=t+r/2,c=t>=0?s:o;for(let e=0;e<i;e++){this.quad(a(e,n,o),a(e+1,n,o),a(e+1,n,s),a(e,n,s),[C5,X.matte]);for(let r of t===0?[o,s]:[c]){let t=(e,t,n,i,a)=>{r===s?this.quad(e,t,n,i,a):this.quad(i,n,t,e,a)};t(a(e,n*.62,r),a(e,n,r),a(e+1,n,r),a(e+1,n*.62,r),[C5,X.matte]),t(a(e,.001,r),a(e,n*.62,r),a(e+1,n*.62,r),a(e+1,.001,r),[e%2?w5:7304570,X.metal])}}}arch(e,t,n,r){let i=Math.sign(t);for(let a=0;a<10;a++){let o=a/10*Math.PI,s=(a+1)/10*Math.PI,c=[e+Math.cos(o)*n,r+Math.sin(o)*n,t],l=[e+Math.cos(s)*n,r+Math.sin(s)*n,t];i>0?this.tri([e,r,t],c,l,[S5,X.matte]):this.tri([e,r,t],l,c,[S5,X.matte])}}ball(e,t,n,r,i,a,o,s=8){let c=Math.max(3,s>>1),l=(o,l)=>{let u=o/s*Math.PI*2,d=l/c*Math.PI-Math.PI/2;return[e+Math.cos(u)*Math.cos(d)*r,t+Math.sin(d)*i,n+Math.sin(u)*Math.cos(d)*a]};for(let e=0;e<s;e++)for(let t=0;t<c;t++)this.quad(l(e,t),l(e,t+1),l(e+1,t+1),l(e+1,t),o)}limb(e,t,n,r){let i=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],a=Math.hypot(...i)||1,o=Math.abs(i[1]/a)>.9?[1,0,0]:[0,1,0],s=[i[1]*o[2]-i[2]*o[1],i[2]*o[0]-i[0]*o[2],i[0]*o[1]-i[1]*o[0]],c=Math.hypot(...s);s=s.map(e=>e/c*n);let l=[i[1]*s[2]-i[2]*s[1],i[2]*s[0]-i[0]*s[2],i[0]*s[1]-i[1]*s[0]].map(e=>e/a),u=(e,t)=>{let n=t/5*Math.PI*2,r=Math.cos(n),i=Math.sin(n);return[e[0]+s[0]*r+l[0]*i,e[1]+s[1]*r+l[1]*i,e[2]+s[2]*r+l[2]*i]};for(let n=0;n<5;n++)this.quad(u(e,n),u(e,n+1),u(t,n+1),u(t,n),r)}lamps(e,t,n,r,i,a,o=n,s=.12){for(let c of[-1,1]){let[l,u]=c<0?[-i,-r]:[r,i],[d,f]=c<0?[-i-s,-i]:[i,i+s],p=c<0?X.left:X.right;this.panel(e,1,n,n+a,l,u,[0xf4f5f0,X.head]),this.panel(t,-1,o,o+a*1.15,l,u,[0xa3140f,X.tail]),this.panel(e-.02,1,n,n+a,d,f,[0xd9831f,p]),this.panel(t+.02,-1,o,o+a*1.15,d,f,[0xd9831f,p])}}bake(){let e=new Map,t=e=>e.map(e=>Math.round(e*500)).join();for(let n of this.tris)for(let r of n.p){let i=t(r),a=e.get(i);a?a.push(n.n):e.set(i,[n.n])}let n=[],r=[],i=[],a=[],o=[],s=new Map;for(let c of this.tris)for(let l of c.p){let u=[0,0,0];for(let n of e.get(t(l)))n[0]*c.n[0]+n[1]*c.n[1]+n[2]*c.n[2]>.72&&(u[0]+=n[0],u[1]+=n[1],u[2]+=n[2]);let d=Math.hypot(...u)||1,f=u.map(e=>Math.round(e/d*127)),p=`${t(l)}|${f}|${c.hex}|${c.kind}`,m=s.get(p);m===void 0&&(m=n.length/3,s.set(p,m),n.push(...l),r.push(...f,0),i.push(...yb(c.hex).map(e=>e*65535),65535),a.push(c.kind,0,0,0)),o.push(m)}let c=new _m;return c.setAttribute(`position`,new rm(n,3)),c.setAttribute(`normal`,new em(new Int8Array(r),4,!0)),c.setAttribute(`color`,new em(new Uint16Array(i),4,!0)),c.setAttribute(`kind`,new em(new Uint8Array(a),4)),c.setIndex(o),c}},e7=[0xffffff,X.paint],t7=[1844780,X.glass],n7=[S5,X.matte],r7=[2764080,X.matte],i7=(e,t,n,r,i,a,o)=>[e,[t*.93,n],[t,n+.16],[t,r],[t*.955,i],[o+.03,a-.05],[o*.82,a],[0,a+.025]],a7={bike:function(e,t){if(e.loft([[-.75,[.05,.7],[.09,.78],[0,.84]],[-.1,[.13,.55],[.15,.72],[0,.8]],[.1,[.15,.55],[.18,.82],[0,.95]],[.5,[.08,.6],[.1,.84],[0,.9]]],e=>e===0?n7:e7,n7),e.panel(.66,1,.76,.94,-.1,.1,[0xf4f5f0,X.head]),e.panel(-.8,-1,.66,.78,-.1,.1,[0xa3140f,X.tail]),function(e,t,n,r,i,a){e.ball(-.16999999999999998,1.1199999999999999,r,.17,.33,.21,e7,a?8:5),e.ball(-.12,1.56,r,.145,.16,.135,[2303787,X.metal],a?8:5)}(e,-.22,.82,0,.1,t),e.wheel(-.65,0,.31,.11,t?12:6),e.wheel(.66,0,.31,.09,t?12:6),t){e.box(-.25,.2,.3,.6,-.12,.12,[5988453,X.metal]);for(let t of[-1,1])e.panel(.62,1,.8,.88,t<0?-.24:.16,t<0?-.16:.24,[0xd9831f,t<0?X.left:X.right]),e.panel(-.78,-1,.68,.76,t<0?-.22:.14,t<0?-.14:.22,[0xd9831f,t<0?X.left:X.right]),e.limb([.66,.31,t*.07],[.45,.95,t*.09],.022,[w5,X.metal]),e.limb([.42,1,0],[.38,1.02,t*.34],.02,n7),e.limb([-.12,1.3,t*.2],[.14,1.08,t*.3],.05,e7),e.limb([.14,1.08,t*.3],[.38,1.04,t*.3],.042,[9067068,X.matte]),e.limb([-.25,.86,t*.12],[.12,.76,t*.22],.075,[2896962,X.matte]),e.limb([.12,.76,t*.22],[-.02,.36,t*.2],.06,[2896962,X.matte])}},auto:function(e,t){let n=(e,t,n,r)=>[e,[t*.9,n],[t,n+.14],[t,r-.08],[t*.92,r],[0,r+.01]];e.loft([n(-1.36,.58,.34,.86),n(-1.26,.66,.26,.96),n(-.55,.67,.24,.92),n(-.45,.67,.24,.42),n(.45,.63,.24,.42),n(.6,.6,.26,.86),n(.98,.42,.34,.94),n(1.2,.24,.44,.84),n(1.3,.14,.5,.72)].filter((e,n)=>t||![1,7].includes(n)),()=>e7,e7);let r=[0xf0bd1c,X.metal],i=(e,t,n,r)=>[e,[t,n],[t*.97,r-.12],[t*.78,r],[0,r+.03]];e.loft([i(-1.34,.6,.95,1.52),i(-1.2,.66,.95,1.68),i(-.62,.67,.95,1.74),i(-.6,.67,1.46,1.74),i(.3,.64,1.46,1.7),i(.5,.58,1.44,1.6)],(e,n)=>t&&e<2&&n===0?[2369579,X.matte]:r,[2369579,X.matte]),e.quad([.5,1.5,-.55],[.5,1.5,.55],[.76,.9,.5],[.76,.9,-.5],t7),e.quad([.76,.9,-.5],[.76,.9,.5],[.5,1.5,.55],[.5,1.5,-.55],t7),e.panel(1.31,1,.58,.74,-.09,.09,[0xf4f5f0,X.head]);for(let t of[-1,1]){let[n,r]=t<0?[-.55,-.38]:[.38,.55];e.panel(-1.37,-1,.55,.7,n,r,[0xa3140f,X.tail]),e.panel(-1.375,-1,.72,.8,n,r,[0xd9831f,t<0?X.left:X.right])}if(t){for(let t of[-1,1])e.limb([.72,.9,t*.52],[.48,1.52,t*.57],.025,n7),e.limb([-.5,.9,t*.63],[-.55,1.5,t*.64],.03,n7),e.wheel(-.86,t*.58,.24,.13,10);e.wheel(.98,0,.23,.12,10),e.box(-.95,-.45,.42,.66,-.58,.58,[3811878,X.matte]),e.ball(.02,.86,0,.17,.32,.22,[0xa98f63,X.matte]),e.ball(.06,1.27,0,.11,.13,.1,[9067068,X.matte])}},car:function(e,t){let n=[i7(-2.05,.72,.42,.56,.74,.78,.5),i7(-1.97,.83,.28,.62,.92,.96,.6),i7(-1.72,.865,.24,.66,.96,1,.63),i7(-1.2,.875,.22,.66,.95,1.4,.56),i7(-.42,.875,.22,.66,.93,1.475,.58),i7(-.32,.875,.22,.66,.93,1.475,.58),i7(.32,.875,.22,.66,.92,1.43,.56),i7(1.08,.87,.22,.64,.89,.93,.64),i7(1.7,.85,.24,.6,.8,.84,.58),i7(1.96,.8,.3,.55,.7,.73,.5),i7(2.05,.7,.38,.5,.6,.62,.42)],r=t?null:[0,2,3,6,7,8,10];r&&(n=r.map(e=>n[e]));let[i,a,o]=t?[2,6,4]:[1,3,-1];if(e.loft(n,(e,n)=>e<i||e>a?e7:n===3?e===o?n7:t7:n>3&&(e===i||e===a)?t7:n===0&&t?r7:e7,e7),e.lamps(2.03,-2.04,.56,.4,.62,.13,.66,.1),t){e.panel(2.056,1,.4,.53,-.4,.4,n7),e.panel(2.06,1,.42,.5,-.17,.17,[0xe9e7e0,X.matte]),e.panel(-2.06,-1,.5,.6,-.19,.19,[0xe9e7e0,X.matte]);for(let t of[-1,1]){for(let n of[-1.27,1.28])e.arch(n,t*.879,.38,.33),e.wheel(n,t*.79,.315,.2);e.box(.62,.78,.9,1.02,t<0?-1:.86,t<0?-.86:1,e7)}}},van:function(e,t){let n=[i7(-2.4,.86,.36,.7,1,1.82,.7),i7(-2.34,.93,.3,.75,1.08,1.92,.76),i7(-.5,.95,.28,.75,1.08,1.98,.78),i7(-.38,.95,.28,.75,1.08,1.98,.78),i7(1.05,.95,.28,.75,1.06,1.93,.75),i7(1.78,.94,.28,.75,1.02,1.12,.72),i7(2.28,.88,.32,.65,.84,.9,.64),i7(2.4,.78,.4,.56,.7,.73,.54)];t||(n=[0,2,4,5,7].map(e=>n[e]));let r=t?4:2;if(e.loft(n,(e,n)=>n===3&&e<=r?t&&(e===0||e===2)?e7:t7:n>3&&e===r?t7:n===0&&t?r7:e7,e7),e.lamps(2.4,-2.41,.6,.45,.7,.15,.75,.1),t){e.panel(-2.415,-1,1.15,1.68,-.62,.62,t7),e.panel(2.41,1,.42,.55,-.42,.42,n7),e.panel(-2.415,-1,.52,.63,-.2,.2,[T5,X.matte]);for(let t of[-1,1]){for(let n of[-1.5,1.55])e.arch(n,t*.955,.4,.35),e.wheel(n,t*.86,.33,.21);e.box(1.25,1.42,1.02,1.24,t<0?-1.12:.94,t<0?-.94:1.12,n7)}}},bus:function(e,t){let n=(e,t,n,r,i=.42)=>[e,[t*.97,i],[t,.75],[t,1.28],[t*.985,2.35],[t*.95,n-.2],[r,n],[0,n+.04]],r=t?[-4.24,-3.1,-3.02,-1.9,-1.82,-.7,-.62,.5,.58,1.7,1.78,2.9,2.98,4]:[-4.24,3.4,4],i=[n(-4.3,1.1,2.9,.92,.55),...r.map(e=>n(e,1.2,3,1)),n(4.22,1.15,2.92,.95,.5),n(4.3,1.02,2.8,.85,.6)];if(e.loft(i,(e,n)=>n===2?t&&e>=1&&e<r.length&&e%2==0?[0xd8d6cd,X.matte]:e===0?e7:t7:n===1?e7:n===0?t?r7:e7:[0xe6e3da,X.metal],e7),e.panel(4.31,1,1.3,2.3,-.98,.98,t7),e.panel(4.315,1,2.42,2.7,-.7,.7,[0xe08a1e,X.matte]),e.panel(-4.31,-1,1.5,2.3,-.8,.8,t7),e.lamps(4.32,-4.32,.78,.6,.88,.2,.85,.12),t){e.box(-1.6,.9,3,3.22,-.7,.7,[0xcfccc3,X.matte]),e.panel(4.33,1,.6,.7,-.22,.22,[T5,X.matte]);for(let t of[-1,1]){for(let n of[-2.6,2.75])e.arch(n,t*1.207,.56,.48),e.wheel(n,t*1.09,.47,.26,14);e.box(4.1,4.3,1.7,2.15,t<0?-1.42:1.2,t<0?-1.2:1.42,n7)}}},truck:function(e,t){let n=(e,t,n,r,i)=>[e,[t*.96,.62],[t,.8],[t,1.42],[t*.97,n],[i,r],[0,r+.04]];e.loft([n(1.72,1.08,2.2,2.42,.92),n(3.05,1.1,2.18,2.4,.92),n(3.4,1.06,1.5,1.56,.92),n(3.5,.98,1.3,1.34,.86)],(e,t)=>e===0&&t===2||e===1&&t>=2?t7:e7,e7),e.box(1.9,3.1,2.44,2.72,-.95,.95,[0xf0b429,X.metal]),e.box(-3.5,1.55,.95,1.1,-1.13,1.13,r7);let r=[0xb5562b,X.matte],i=[0xe9b53a,X.matte];if(e.box(-3.48,1.5,1.1,2.25,-1.15,1.15,r),e.loft([[-3.46,[1.13,2.25],[1,2.75],[0,3]],[1.48,[1.13,2.25],[1,2.85],[0,3.08]]],()=>[5529674,X.matte],[4871489,X.matte]),e.lamps(3.52,-3.5,.92,.55,.82,.2,.7,.12),t){for(let t=-3.4;t<1.5;t+=.8)for(let n of[-1,1])e.box(t,t+.09,1.1,2.3,n<0?-1.19:1.15,n<0?-1.15:1.19,i);for(let t of[-1,1])e.box(-3.48,1.5,1.62,1.72,t<0?-1.18:1.15,t<0?-1.15:1.18,[3108751,X.matte]);e.panel(3.51,1,.86,1.2,-.42,.42,n7),e.panel(3.53,1,.68,.79,-.2,.2,[T5,X.matte]),e.panel(-3.5,-1,1.35,1.95,-.8,.8,[3112271,X.matte]),e.panel(-3.51,-1,1.5,1.8,-.55,.55,[0xf3d25a,X.matte]);for(let t of[-1,1])e.wheel(2.6,t*.98,.46,.26),e.wheel(-1.55,t*.96,.46,.36),e.wheel(-2.6,t*.96,.46,.36),e.box(2.95,3.1,1.6,2,t<0?-1.34:1.1,t<0?-1.1:1.34,n7)}},tractor:function(e,t){e.loft([[1.55,[.26,.62],[.32,.9],[.3,1.32],[0,1.4]],[2.75,[.24,.62],[.3,.88],[.26,1.2],[0,1.26]],[2.95,[.2,.68],[.25,.86],[.22,1.1],[0,1.14]]],()=>e7,e7),e.box(.55,1.6,.55,.85,-.3,.3,r7),e.ball(.85,1.28,0,.18,.34,.22,[0xe6dfcf,X.matte]),e.ball(.9,1.72,0,.12,.14,.12,[0xd05a2a,X.matte]),e.box(.35,1.5,2.12,2.18,-.72,.72,e7),e.lamps(2.96,-3.1,.85,.05,.2,.14,.8,.08),e.box(-3.08,-.1,.82,1.4,-.98,.98,[3108768,X.matte]),e.loft([[-3.05,[.95,1.4],[.85,1.75],[0,1.95]],[-1.6,[1,1.4],[.95,1.95],[0,2.2]],[-.13,[.95,1.4],[.85,1.75],[0,1.95]]],()=>[0xc9a24d,X.matte],[0xb8923f,X.matte]);for(let n of[-1,1])e.wheel(.75,n*.68,.68,.3,t?16:8),e.wheel(2.5,n*.5,.36,.18,t?10:6),e.wheel(-1.7,n*.82,.42,.24,t?10:6);if(t){for(let t of[-1,1])for(let n of[.4,1.45])e.limb([n,.85,t*.62],[n,2.14,t*.66],.03,r7);e.limb([.4,.6,0],[-.2,.75,0],.05,r7),e.limb([2.1,1.3,.12],[2.1,1.95,.12],.035,r7)}}},o7={car:[0xf2f2ef,0xf2f2ef,0xd5d7d9,0xb4b8bc,5988711,2369323,9314082,2574972,7227957,3233386,0xb8501f],van:[0xf2f2ef,0xe9e7df,0xc9cccf,4157327,0xd9b03a],bus:[0xb3282d,2056099,3112789,0xe07b1f,8073067],truck:[0xd9641c,0xc9342c,2781093,0xe3a51f,3111500],auto:[2059066,2059066,2106407,2059066,2903948],bike:[0xb3262b,2500909,2772870,0xe2e0da,5077592,0xd18b2a,8014470],tractor:[0xc62f22,2056867,3112767]},s7=(e,t)=>{let n=o7[e];return yb(n[Math.floor(t*977)%n.length])},c7=Object.keys(oi),l7=1600,u7=class{group=new df;near=new Map;far=new Map;under;at={x:0,y:0,z:0,ux:1,uz:0,climb:0};frustum=new cg;ball=new sm(new U,7);pv=new sd;drawn=0;constructor(){let e=function(){let e=new b1({vertexColors:!0});return e.onBeforeCompile=e=>{vx(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 kind; attribute vec3 iPaint; attribute vec4 iLight; varying float vKind; varying vec3 vP; varying vec3 vNw; flat varying vec4 vLight; varying vec3 vPaint;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vKind=kind.x; vLight=iLight; vPaint=iPaint; vP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz; vNw=mat3(instanceMatrix)*normal;`).replace(`#include <project_vertex>`,`#include <project_vertex>
{ vec4 mv=mvPosition; mv.xyz*=1.-(smoothstep(500.,3200.,length(mv.xyz))*.0205+.0004); gl_Position=projectionMatrix*mv; }`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vKind; varying vec3 vP; varying vec3 vNw; flat varying vec4 vLight; varying vec3 vPaint;${gx}`).replace(`#include <color_fragment>`,`#include <color_fragment>
if(vKind<.5) diffuseColor.rgb*=vPaint;`).replace(`#include <opaque_fragment>`,`
      { vec3 N=normalize(vNw), E=normalize(cameraPosition-vP), R=reflect(-E,N);
        float glossy=vKind<.5?1.:(vKind>1.5&&vKind<2.5)?1.7:vKind>6.5?.8:vKind<1.5?.0:.5;
        if(glossy>0.){
          vec3 sky=mix(uSkyLow,uSkyTop,1.-exp(-max(R.y,0.)*3.)); sky=mix(sky*.22,sky,smoothstep(-.08,.16,R.y));
          float fr=.045+.75*pow(1.-max(dot(N,E),0.),4.);
          outgoingLight=mix(outgoingLight,sky,clamp(fr*glossy,0.,.85));
          outgoingLight+=uSunCol*pow(max(dot(R,uSunDir),0.),90.)*.9*glossy*(1.-uNight*.7);
        }
        float blink=step(.5,fract(uTime*1.4)); vec3 c=diffuseColor.rgb;
        if(vKind>2.5&&vKind<3.5) outgoingLight=mix(outgoingLight,vec3(1.,.93,.76)*3.2,clamp(uNight*1.4,0.,1.));
        else if(vKind>3.5&&vKind<4.5) outgoingLight=diffuseColor.rgb*.8+vec3(1.,.012,.006)*(vLight.x*.75+uNight*.45);
        else if(vKind>4.5&&vKind<5.5) outgoingLight+=vec3(1.,.42,.02)*vLight.y*blink*2.4;
        else if(vKind>5.5&&vKind<6.5) outgoingLight+=vec3(1.,.42,.02)*vLight.z*blink*2.4;
      }
      #include <opaque_fragment>`)},e}(),t=(t,n)=>{let r=n?260:l7,i=function(e,t){let n=new E5;return a7[e](n,t),n.bake()}(t,n),a=new Float32Array(r*3),o=new Float32Array(r*4),s=new ig(i,e,r);for(let[e,t,n]of[[`iPaint`,a,3],[`iLight`,o,4]]){let r=new Ch(t,n);r.setUsage(Sl),i.setAttribute(e,r)}return s.instanceMatrix.setUsage(Sl),s.frustumCulled=!1,s.receiveShadow=!0,s.count=0,this.group.add(s),{mesh:s,paint:a,light:o,n:0}};for(let e of c7)this.near.set(e,t(e,!0)),this.far.set(e,t(e,!1));let n=new _m,r=(e,t,n)=>[e,0,-n,t,0,-n,t,0,n,e,0,n];n.setAttribute(`position`,new rm([...r(-.62,.62,.86),...r(.45,3.4,1.9)],3)),n.setAttribute(`uv`,new rm([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2)),n.setAttribute(`part`,new rm([0,0,0,0,1,1,1,1],1)),n.setIndex([0,2,1,0,3,2,4,6,5,4,7,6]),this.under=new ig(n,new v1({transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,uniforms:{...px},vertexShader:`attribute float part; varying vec2 vUv; varying float vPart; varying float vFar; void main(){ vUv=uv*2.-1.; vPart=part; vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); vFar=length(mv.xyz); mv.xyz*=1.-.0012-smoothstep(500.,3200.,vFar)*.0202; gl_Position=projectionMatrix*mv; }`,fragmentShader:`varying vec2 vUv; varying float vPart; varying float vFar; uniform float uNight;
      void main(){ if(vPart<.5){ vec2 d=max(abs(vUv)-vec2(.68,.5),0.)/vec2(.32,.5); float a=1.-smoothstep(0.,1.,length(d)); gl_FragColor=vec4(0.,0.,0.,a*.62*(1.-.35*uNight)); }
        else { float x=vUv.x*.5+.5, w=.22+.78*x, a=pow(1.-x,1.4)*smoothstep(0.,.1,x)*(1.-smoothstep(.25,1.,abs(vUv.y)/w))*uNight; gl_FragColor=vec4(vec3(1.,.82,.55)*a*.55,0.); } }`}),l7),this.under.instanceMatrix.setUsage(Sl),this.under.frustumCulled=!1,this.under.renderOrder=2,this.under.count=0,this.group.add(this.under)}update(e,t,n,r,i){if(this.group.visible=r<3600,!this.group.visible)return;n.updateMatrixWorld(),this.frustum.setFromProjectionMatrix(this.pv.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse));for(let e of[this.near,this.far])for(let t of e.values())t.n=0;let a=n.position,o=this.at,s=this.under.instanceMatrix.array,c=1+.55*Math.min(1,Math.max(0,(r-500)/1300)),l=0,u=(n,r)=>{if(e.pose(n,o,t),this.ball.center.set(o.x,o.y,o.z),!this.frustum.intersectsSphere(this.ball))return;let u=Math.hypot(o.x-a.x,o.y-a.y,o.z-a.z),d=this.near.get(n.kind),f=u<i&&d.n<260?d:this.far.get(n.kind),p=f.n++,m=f.mesh.instanceMatrix.array,h=p*16,g=r*(1+(c-1)*1.25),_=r*(1+(c-1)*.45),v=r*(n.kind===`car`?.95+n.look*.14:.98+n.look*.05),{ux:y,uz:b,climb:x}=o;m[h]=y*_,m[h+1]=x*_,m[h+2]=b*_,m[h+3]=0,m[h+4]=-y*x*v,m[h+5]=v,m[h+6]=-b*x*v,m[h+7]=0,m[h+8]=-b*g,m[h+9]=0,m[h+10]=y*g,m[h+11]=0,m[h+12]=o.x,m[h+13]=o.y+.02,m[h+14]=o.z,m[h+15]=1,f.paint.set(s7(n.kind,n.look),p*3);let S=function(e){if(e.exit>0)return-1;if(e.slid<e.slideLen)return e.slideFrom<0?1:-1;let t=e.path[0],n=t.kind===`turn`?t:e.path[1];return!n||n.kind!==`turn`||n.at.j.arms.length<3||t.kind===`lane`&&t.length-e.s>45||Math.abs(n.bearing)<.6?0:n.at.j.ring&&t.kind===`turn`&&t.length-e.s<14?-1:Math.sign(n.bearing)}(n);if(f.light[p*4]=+(n.a<-.7||n.v<.2),f.light[p*4+1]=+(S<0),f.light[p*4+2]=+(S>0),l<l7){let e=l++*16,t=n.len*_,r=n.wid*g*.8;s[e]=y*t,s[e+1]=x*t,s[e+2]=b*t,s[e+3]=0,s[e+4]=0,s[e+5]=1,s[e+6]=0,s[e+7]=0,s[e+8]=-b*r,s[e+9]=0,s[e+10]=y*r,s[e+11]=0,s[e+12]=o.x,s[e+13]=o.y+.05,s[e+14]=o.z,s[e+15]=1}};for(let t of e.vehicles)u(t,1);for(let t of e.leaving)u(t.v,Math.min(1,Math.max(.01,(8-t.v.exit)/1.6)));this.drawn=l;let d=(e,t)=>{e.clearUpdateRanges(),e.addUpdateRange(0,t),e.needsUpdate=!0};for(let e of[this.near,this.far])for(let t of e.values())t.mesh.count=t.n,t.mesh.visible=t.n>0,t.n&&(d(t.mesh.instanceMatrix,t.n*16),d(t.mesh.geometry.getAttribute(`iPaint`),t.n*3),d(t.mesh.geometry.getAttribute(`iLight`),t.n*4));this.under.count=l,l&&d(this.under.instanceMatrix,l*16)}},d7=2048,f7=class{scene=new bf;cam=new rv(-1,1,1,-1,1,2e4);target=null;key=``;constructor(){this.cam.up.set(0,0,-1)}set(e){this.scene.clear(),this.scene.add(e),this.key=``}refresh(){this.key=``}update(e,t,n,r){if(!this.scene.children[0]?.children.length){px.uHoleArea.value.z=0;return}let i=500*1.6**Math.ceil(Math.log(Math.max(1,r*7/500))/Math.log(1.6)),a=i/16,o=Math.round(t/a)*a,s=Math.round(n/a)*a,c=`${i.toFixed(0)},${o.toFixed(1)},${s.toFixed(1)}`;if(c===this.key)return;this.key=c,this.target??=new id(d7,d7,{depthBuffer:!1,samples:4,format:xs,generateMipmaps:!1});let l=this.cam,u=i/2;l.left=l.bottom=-u,l.right=l.top=u,l.position.set(o,1e4,s),l.lookAt(o,0,s),l.updateProjectionMatrix(),l.updateMatrixWorld();let d=e.getRenderTarget(),f=e.getClearColor(new G),p=e.getClearAlpha(),m=e.shadowMap.needsUpdate;e.shadowMap.needsUpdate=!1,e.setRenderTarget(this.target),e.setClearColor(0,1),e.clear(),e.render(this.scene,l),e.setRenderTarget(d),e.setClearColor(f,p),e.shadowMap.needsUpdate=m,px.uHole.value=this.target.texture,px.uHoleArea.value.set(o-u,s-u,1/i)}},p7=[`#6cc35a`,`#3f9fe0`,`#a678e8`,`#e6a22e`,`#d3c43c`,`#ee7f56`],m7=class{game;data=new Uint8Array(1179648);tex=new Sh(this.data,768,768,Cs);net=null;constructor(e){this.game=e,this.tex.minFilter=this.tex.magFilter=wo,this.tex.unpackAlignment=2,px.uZone.value=this.tex,this.show(e.zones)}show(e){ma(e,this.data,2),this.tex.needsUpdate=!0}reach(){this.net!==this.game.net&&(this.net=this.game.net,ha(this.game.net,this.game.structures,this.data,2,1),this.tex.needsUpdate=!0)}dispose(){this.tex.dispose()}},h7=e=>{let t=new G(e);return`vec3(${t.r.toFixed(4)},${t.g.toFixed(4)},${t.b.toFixed(4)})`},g7=`
  uniform sampler2D uZone; uniform float uZoneShow;
  vec3 zoneAt(vec2 w){
    vec2 g=(w+${3072 .toFixed(1)})/8.-.5; ivec2 i=ivec2(floor(g)); vec2 f=g-floor(g);
    if(i.x<0||i.y<0||i.x>766||i.y>766) return vec3(0.,1.,0.);
    vec2 a=texelFetch(uZone,i,0).rg,b=texelFetch(uZone,i+ivec2(1,0),0).rg,c=texelFetch(uZone,i+ivec2(0,1),0).rg,d=texelFetch(uZone,i+ivec2(1,1),0).rg;
    vec4 t=floor(vec4(a.r,b.r,c.r,d.r)*255.+.5), k=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);
    float road=dot(k,vec4(a.g,b.g,c.g,d.g));
    if(t.x==t.y&&t.x==t.z&&t.x==t.w) return vec3(t.x,1.,road);
    // Near an edge, a wider and softer look round turns square cells into smooth curves.
    vec4 s=vec4(0.); ivec2 n=ivec2(floor(g+.5)); vec2 e=g+.5-floor(g+.5), u0=.5*(1.-e)*(1.-e), u2=.5*e*e, u1=1.-u0-u2;
    for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ float h=(x<0?u0.x:x>0?u2.x:u1.x)*(y<0?u0.y:y>0?u2.y:u1.y); s+=h*vec4(equal(vec4(floor(texelFetch(uZone,n+ivec2(x,y),0).r*255.+.5)),t)); }
    float m=max(max(s.x,s.y),max(s.z,s.w)); float id=m==s.x?t.x:m==s.y?t.y:m==s.z?t.z:t.w;
    return vec3(id,m,road);
  }
  vec3 zoneCol(float t){ ${p7.map((e,t)=>t<5?`if(t<${t+1}.5) return ${h7(e)};`:`return ${h7(e)};`).join(` `)} }`,_7=24576,v7=192,y7=28,b7=1536,x7=4500,S7={FAR:``};function C7(e){let t=new b1;return e&&(t.defines={...S7}),t.onBeforeCompile=e=>{vx(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 aux; varying vec3 vAux; varying vec3 vW; varying vec3 vN2;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vAux=aux; vW=(modelMatrix*vec4(position,1.)).xyz; vN2=normal;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vAux; varying vec3 vW; varying vec3 vN2;${gx}${_x}${g7}
      vec3 crop(float h){ if(h<.22) return vec3(.17,.215,.075); if(h<.4) return vec3(.33,.285,.125); if(h<.6) return vec3(.12,.18,.06); if(h<.74) return vec3(.235,.18,.115); if(h<.88) return vec3(.155,.21,.075); return vec3(.27,.28,.115); }`).replace(`#include <color_fragment>`,`
      cutHole(vW.xz);
      vec4 n1=texture2D(uNoise,vW.xz/1900.), n2=texture2D(uNoise,vW.zx/310.);
      #ifdef FAR
      vec4 n3=vec4(.5);
      #else
      vec4 n3=texture2D(uNoise,vW.xz/37.);
      #endif
      float px=length(fwidth(vW.xz));
      float near=1.-smoothstep(.25,1.6,px);
      float slope=1.-normalize(vN2).y;
      vec3 c=mix(vec3(.105,.145,.05),vec3(.175,.195,.08),n1.r);
      c=mix(c,vec3(.25,.225,.115),smoothstep(.5,.78,n2.r)*.55);
      c*=.8+.4*n3.r;
      // Farmland on open, level ground, in plots of uneven size.
      float farm=smoothstep(.45,.5,n1.g+.08*(n2.g-.5))*smoothstep(45.,24.,vW.y)*smoothstep(4.2,5.4,vW.y)*smoothstep(.05,.02,slope)*smoothstep(.16,.02,vAux.y)*smoothstep(.62,.5,vAux.z);
      // Painted farmland is always fields; any other zone is cleared of them.
      vec3 zn=zoneAt(vW.xz); float mine=zn.x>4.5&&zn.x<5.5?1.:0.;
      farm=mine>.5?smoothstep(.5,.6,zn.y)*smoothstep(.3,.1,slope):zn.x>.5?0.:farm;
      if(farm>.01){
        vec4 wp=texture2D(uNoise,vW.xz/2600.); vec2 q=mat2(.94,-.34,.34,.94)*vW.xz+(wp.rg-.5)*150.+(n2.rg-.5)*5.;
        vec2 cs=vec2(260.,190.); vec2 id=floor(q/cs), f=q-id*cs; float k=1.;
        for(int i=0;i<3;i++){ float r=hash1(id+k*7.3), cut=mix(.32,.68,hash1(id.yx+k*3.1)); if(i==2&&r<.4) break;
          if(cs.x>cs.y*(.7+r*.6)){ float m=cs.x*cut; if(f.x<m){ cs.x=m; id+=vec2(.13,.31)*k; } else { f.x-=m; cs.x-=m; id+=vec2(.57,.11)*k; } }
          else { float m=cs.y*cut; if(f.y<m){ cs.y=m; id+=vec2(.29,.41)*k; } else { f.y-=m; cs.y-=m; id+=vec2(.07,.73)*k; } } k+=1.; }
        float hh=hash1(id+.5); vec3 fc=crop(hh)*(.8+.4*n3.r)*(.9+.2*hash1(id*1.7));
        float w=px*.7, fur=.5+.5*sin((hh>.5?q.x:q.y)*2.2); fc*=mix(1.,.84+.26*fur,near*.8);
        float ed=min(min(f.x,cs.x-f.x),min(f.y,cs.y-f.y)); float hedge=(1.-smoothstep(.8,2.6+w,ed+n3.g*1.8))/(1.+px*.25);
        fc=mix(fc,vec3(.07,.1,.035),hedge*.75);
        c=mix(c,fc,farm);
      }
      // Woodland floor, which also stands in for distant trees.
      c=mix(c,vec3(.055,.085,.03)*(.6+.8*n3.r),smoothstep(.49,.6,vAux.z)*.85*(1.-mine)*smoothstep(3.5,6.,vW.y)*(1.-smoothstep(.0,.06,vAux.y)));
      // Town ground: paved plots and worn grass.
      vec3 paved=mix(vec3(.25,.235,.205),vec3(.13,.16,.07),smoothstep(.4,.56,texture2D(uNoise,vW.xz/140.).g))*(.8+.4*n3.g);
      c=mix(c,paved,smoothstep(.02,.4,vAux.y)*.88*smoothstep(3.,4.5,vW.y));
      // Verges.
      c=mix(c,mix(vec3(.23,.195,.13),vec3(.13,.17,.06),n3.r*1.3-.1),smoothstep(.0,.9,vAux.x)*.75);
      // Rock and sand.
      c=mix(c,vec3(.23,.21,.185)*(.7+.6*n3.r),smoothstep(.17,.34,slope+n2.r*.08));
      float beach=1.-smoothstep(2.1,3.6,vW.y+n2.g*1.4);
      vec3 sand=mix(vec3(.56,.46,.31),vec3(.48,.385,.255),n3.g); sand=mix(sand,vec3(.27,.22,.155),1.-smoothstep(.1,.75,vW.y));
      c=mix(c,sand,beach*(1.-smoothstep(.25,.4,slope)));
      // Zones on show: solid where a road can serve them, striped where none can, with a firm edge.
      if(uZoneShow>.01&&zn.x>.5){
        vec3 zc=zoneCol(zn.x); float wide=px*.14, stripe=smoothstep(.5-wide,.5+wide,abs(fract((vW.x+vW.z)/17.)-.5)*2.);
        float in2=smoothstep(.45,.55,zn.z), edge=1.-smoothstep(.60,.60+.05+px*.06,zn.y);
        float a=mix(.16+.3*stripe*(1.-smoothstep(4.,9.,px)),.55,in2); a=max(a,edge*.95);
        c=mix(c,mix(zc,min(zc*1.5,vec3(1.)),edge),a*uZoneShow);
      }
      diffuseColor.rgb=c;`)},t}function w7(e){return new v1({defines:e?{...S7}:{},transparent:!0,depthWrite:!1,fog:!0,uniforms:{...h1.clone(q.fog),...px},vertexShader:`attribute float depth; varying float vDepth; varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vDepth=depth; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,fragmentShader:`varying float vDepth; varying vec3 vW;
      #include <common>
      #include <fog_pars_fragment>
      ${gx}${_x}
      vec2 rip(vec2 p,float s,vec2 v){ vec4 a=texture2D(uNoise,p/s+v*uTime); return a.rg+a.bb*.25; }
      void main(){
        cutHole(vW.xz);
        vec3 V=normalize(cameraPosition-vW); float dist=length(cameraPosition-vW);
        vec2 g=vec2(0.);
        #ifndef FAR
        g=rip(vW.xz,34.,vec2(.011,.006))+rip(vW.zx,21.,vec2(-.009,.012))-1.2;
        #endif
        g+= (rip(vW.xz,190.,vec2(.0016,-.002))-.6)*.8;
        float amp=.17/(1.+dist*.0011);
        vec3 N=normalize(vec3(g.x*amp,1.,g.y*amp));
        float fres=.03+.97*pow(1.-max(dot(N,V),0.),5.);
        vec3 R=reflect(-V,N); R.y=abs(R.y);
        vec3 sky=mix(uSkyLow,uSkyTop,1.-exp(-R.y*4.));
        float day=1.-uNight*.86;
        vec3 shallow=vec3(.12,.36,.34)*day, deep=vec3(.012,.085,.115)*day;
        vec3 body=mix(shallow,deep,1.-exp(-vDepth*.32));
        body*=.85+.3*texture2D(uNoise,vW.xz/900.).r;
        vec3 c=mix(body,sky,fres);
        float sp=max(dot(R,uSunDir),0.); c+=uSunCol*(pow(sp,260.)*1.7+pow(sp,28.)*.1);
        float wave=.5;
        #ifndef FAR
        wave=texture2D(uNoise,vW.xz/26.+vec2(uTime*.012,0.)).r;
        #endif
        float foam=smoothstep(.62,.0,vDepth-wave*.75+.22*sin(uTime*.7+vW.x*.02+vW.z*.03));
        c=mix(c,vec3(.86,.9,.9)*day,foam*.5);
        gl_FragColor=vec4(c,clamp(.32+vDepth*.62,0.,.985));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`})}var T7=class{terrain;view;group=new df;mats=[C7(!1),C7(!0)];wmats=[w7(!1),w7(!0)];far=0;root;frame=0;ready=0;live=new Set;index;busy=!0;constructor(e,t){this.terrain=e,this.view=t,this.root=this.tile(0,0,_7);for(let e of[this.mats[1],this.wmats[1]]){let t=new bh(new _m,e);t.visible=!1,t.receiveShadow=e===this.mats[1],this.group.add(t)}let n=[];for(let e=0;e<y7;e++)for(let t=0;t<y7;t++){let r=e*29+t,i=r+1,a=r+29,o=a+1;t+e&1?n.push(r,a,i,i,a,o):n.push(r,a,o,r,o,i)}let r=[];for(let e=0;e<y7;e++)r.push(e);for(let e=0;e<y7;e++)r.push(e*29+y7);for(let e=y7;e>0;e--)r.push(812+e);for(let e=y7;e>0;e--)r.push(e*29);this.edge=r,r.forEach((e,t)=>{let i=(t+1)%r.length;n.push(e,r[i],841+t,r[i],841+i,841+t)}),this.index=new Uint16Array(n)}edge;tile(e,t,n){return{x:e,z:t,size:n,key:`${e},${t},${n}`,land:null,water:null,dirty:!0,used:0,kids:null,river:n>b7&&this.terrain.riverIn(e,t,n)}}setRoads(e,t){this.view=e;for(let e of this.live){let n=e.size/2;t.some(t=>t.x0<e.x+n&&t.x1>e.x-n&&t.z0<e.z+n&&t.z1>e.z-n)&&(e.dirty=!0)}this.busy=!0}make(e){let t=e.size/y7,n=e.x-e.size/2-t,r=e.z-e.size/2-t,i=new Float32Array(961),a=new Float32Array(961),o=1/0;for(let e=0;e<31;e++)for(let a=0;a<31;a++)o=Math.min(o,i[e*31+a]=this.terrain.heightAt(n+a*t,r+e*t,t>40?t*.95:0));t<=40&&function(e,t,n,r,i,a,o){let s=r+30*a,c=i+30*a,l=new Float32Array(961).fill(1/0);for(let u of o.net.segs.values()){let d=M(u),f=E(u.type),p=f+a*1.45,m=p+22;if(d.minX>s+m||d.maxX<r-m||d.minZ>c+m||d.maxZ<i-m)continue;let h=o.structures.get(u.id),g=o.troughs.get(u.id)??[],_=(e,t)=>{let n=_t(o.net,o.net.nodes.get(e));return n.plain?0:n.arms.find(e=>e.arm.seg===u&&e.arm.atA===t)?.trim??0},v=_(u.a,!0),y=d.length-_(u.b,!1),b=new Map,x=new Map;for(let e=0;e<d.pts.length;e++){let t=d.pts[e],s=d.pts[e-1]??t,c=d.pts[e+1]??t,l=(c.s-s.s)/2,u=(c.y-s.y)/(c.s-s.s||1),f=ve(h,t.s)===`open`;if(!f&&ve(h,t.s)===`tunnel`){let e=h.find(e=>t.s<=e.s1);f=!g.some(t=>Math.abs(t.s0-e.s1)<1||Math.abs(t.s1-e.s0)<1)&&(e.s0>0&&t.s-e.s0<14||e.s1<d.length&&e.s1-t.s<14)}if(ve(h,t.s)===`bridge`){let e=o.terrain.heightAt(t.x,t.z);f=e>.6&&Math.abs(t.y-e)<3.2}let p=v>0&&t.s<v+1||y<d.length&&t.s>y-1,_=p?void 0:g.find(e=>t.s>e.s0+1&&t.s<e.s1-1),S=!f&&ve(h,t.s)===`tunnel`||_&&t.s>_.s0+12&&t.s<_.s1-12,w=!f&&!_&&ve(h,t.s)===`bridge`;if((_||!f)&&!S&&!w)continue;let T=Math.max(0,Math.ceil((t.x-m-r)/a)),E=Math.min(30,Math.floor((t.x+m-r)/a)),D=Math.max(0,Math.ceil((t.z-m-i)/a)),O=Math.min(30,Math.floor((t.z+m-i)/a));for(let e=D;e<=O;e++)for(let o=T;o<=E;o++){let s=Math.hypot(r+o*a-t.x,i+e*a-t.z);if(s>m)continue;let c=e*n+o,d=b.get(c);if(w){let e=x.get(c);e?s<e[0]&&(e[0]=s,e[1]=t.y):x.set(c,[s,t.y]);continue}let f=(r+o*a-t.x)*t.tx+(i+e*a-t.z)*t.tz,h=S?NaN:t.y+u*C(f,-l,l);d?s<d[0]&&(d[0]=s,d[1]=h,d[2]=p?4:0):b.set(c,[s,h,p?4:0])}}for(let[n,[r,i,a]]of b){if(Number.isNaN(i))continue;let o=Math.max(0,r-p-a),s=i-.32;e[n]=C(e[n],s-o*.55,s+o*.8),o===0&&(l[n]=Math.min(l[n],s)),t[n]=Math.max(t[n],1-C((r-f)/9,0,1))}for(let[e,[t,n]]of x)t<p&&t<(b.get(e)?.[0]??1/0)&&(l[e]=Math.min(l[e],n-.5))}for(let u of o.net.nodes.values()){let d=u.ctl?.kind===`roundabout`?_t(o.net,u).ring:null;if(!d||Math.abs(u.y-o.terrain.heightAt(u.x,u.z))>3.2)continue;let f=d.outer+2.5,p=f+a*1.45,m=p+18;if(!(u.x>s+m||u.x<r-m||u.z>c+m||u.z<i-m))for(let o=0;o<n;o++)for(let s=0;s<n;s++){let c=r+s*a-u.x,h=i+o*a-u.z,g=Math.hypot(c,h);if(g>m)continue;let _=o*n+s,v=Math.max(0,g-p),y=d.y(Math.atan2(h,c))-.4;e[_]=C(e[_],y-v*.55,y+v*.8),v===0&&(l[_]=Math.min(l[_],y)),t[_]=Math.max(t[_],1-C((g-f)/9,0,1))}}for(let t=0;t<e.length;t++)e[t]>l[t]&&(e[t]=l[t])}(i,a,31,n,r,t,this.view);let s=841+this.edge.length,c=new Float32Array(s*3),l=new Float32Array(s*3),u=new Float32Array(s*3),d=o<0?new Float32Array(841):null,f=1/0,p=-1/0;for(let n=0;n<29;n++)for(let r=0;r<29;r++){let o=n*29+r,s=(n+1)*31+r+1,m=i[s],h=i[s-1]-i[s+1],g=i[s-31]-i[s+31],_=Math.hypot(h,2*t,g);c[o*3]=(r-y7/2)*t,c[o*3+1]=m,c[o*3+2]=(n-y7/2)*t,l[o*3]=h/_,l[o*3+1]=2*t/_,l[o*3+2]=g/_,u[o*3]=a[s],u[o*3+1]=br(e.x+c[o*3],e.z+c[o*3+2]),u[o*3+2]=Sr(e.x+c[o*3],e.z+c[o*3+2],this.terrain.seed),d&&(d[o]=-m),f=Math.min(f,m),p=Math.max(p,m)}this.edge.forEach((t,n)=>{let r=841+n;for(let e=0;e<3;e++)c[r*3+e]=c[t*3+e],l[r*3+e]=l[t*3+e],u[r*3+e]=u[t*3+e];c[r*3+1]-=e.size*.03+2});let m=new _m;m.setAttribute(`position`,new em(c,3)),m.setAttribute(`normal`,new em(l,3)),m.setAttribute(`aux`,new em(u,3)),m.setIndex(new em(this.index,1)),m.boundingSphere=new sm(new U(0,(f+p)/2,0),Math.hypot(e.size*.71,(p-f)/2+e.size*.03));let h=e.land?.visible??!1;if(this.drop(e),e.land=new bh(m,this.mats[this.far]),e.land.receiveShadow=!0,e.land.position.set(e.x,0,e.z),e.land.visible=h,this.group.add(e.land),d){let t=[];for(let e=0;e<4704;e+=3){let[n,r,i]=[this.index[e],this.index[e+1],this.index[e+2]];(d[n]>0||d[r]>0||d[i]>0)&&t.push(n,r,i)}if(t.length){let n=new _m,r=c.slice(0,2523);for(let e=1;e<r.length;e+=3)r[e]=0;n.setAttribute(`position`,new em(r,3)),n.setAttribute(`depth`,new em(d,1)),n.setIndex(t),e.water=new bh(n,this.wmats[this.far]),e.water.position.copy(e.land.position),e.water.visible=h,this.group.add(e.water)}}e.dirty=!1,this.live.add(e)}drop(e){for(let t of[e.land,e.water])t&&(this.group.remove(t),t.geometry.dispose());e.land=e.water=null,this.live.delete(e)}update(e,t,n){this.frame++;let r=+(e.y>x7);if(r!==this.far){this.far=r;for(let e of this.live)e.land.material=this.mats[r],e.water&&(e.water.material=this.wmats[r])}for(let e of this.live)e.land.visible=!1,e.water&&(e.water.visible=!1);let i=performance.now()+n,a=!1,o=[],s=e=>{e.used=this.frame,e.land.visible=!0,e.water&&(e.water.visible=!0),e.dirty&&o.push({t:e,d:0})},c=n=>{n.used=this.frame;let r=n.size/2,i=Math.max(0,Math.abs(e.x-n.x)-r),a=Math.max(0,Math.abs(e.z-n.z)-r),l=Math.hypot(i,a,Math.max(0,e.y-20));if(n.river||n.size>v7&&l<n.size*t){let e=n.size/4;n.kids??=[this.tile(n.x-e,n.z-e,n.size/2),this.tile(n.x+e,n.z-e,n.size/2),this.tile(n.x-e,n.z+e,n.size/2),this.tile(n.x+e,n.z+e,n.size/2)];let t=n.kids.filter(e=>!e.land);if(!t.length||!n.land){for(let e of n.kids)e.land?c(e):o.push({t:e,d:l/n.size});if(!t.length)return}else for(let e of t)e.used=this.frame,o.push({t:e,d:l/n.size})}n.land&&s(n)};this.root.land||this.make(this.root),c(this.root),o.sort((e,t)=>e.d-t.d);for(let{t:e}of o){if(performance.now()>i){a=!0;break}(e.dirty||!e.land)&&(this.make(e),e.used!==this.frame&&(e.used=this.frame),a=!0)}for(let e of this.live)e!==this.root&&this.frame-e.used>400&&this.drop(e);this.ready=o.length,this.busy=a||this.ready>0}},E7=new G(3130546),e9=new G(0xf2a93b),t9=new G(0xef4b3f),n9=new G(3130546),r9=new G(0xe8f1f2),i9=new G(0xef4b3f),a9=class{terrain;group=new df;ribbon=this.mesh(.62);boxes=this.mesh(.24);edges;drops;pick=this.mesh(.45);border;constructor(e){this.terrain=e;let t=[],n=[],r=[],i=Sn;for(let a=0;a<=400;a++){let o=Math.floor(a/100)%4,s=a%100/100*2-1,[c,l]=[[s*i,-i],[i,s*i],[-s*i,i],[-i,-s*i]][o],u=Math.max(0,e.heightAt(c,l)),d=t.length/3;t.push(c,u-12,l,c,u+10,l,c,u+70,l),n.push(.25,.95,.85,.85,.25,.95,.85,.6,.25,.95,.85,0),a&&r.push(d-3,d,d+1,d-3,d+1,d-2,d-2,d+1,d+2,d-2,d+2,d-1)}let a=new _m;a.setAttribute(`position`,new rm(t,3)),a.setAttribute(`color`,new rm(n,4)),a.setIndex(r),this.border=new bh(a,new nh({vertexColors:!0,transparent:!0,depthWrite:!1,side:2,fog:!1,toneMapped:!1})),this.border.visible=!1,this.border.renderOrder=7,this.group.add(this.border),this.drops=new Cg(new _m,new dg({color:0xffffff,transparent:!0,opacity:.65,depthTest:!1,fog:!1})),this.drops.frustumCulled=!1,this.drops.renderOrder=8,this.edges=new Cg(new _m,new dg({vertexColors:!0,transparent:!0,depthTest:!1,fog:!1,toneMapped:!1})),this.edges.frustumCulled=this.edges.visible=!1,this.edges.renderOrder=8,this.group.add(this.boxes,this.edges,this.drops,this.ribbon,this.pick)}mesh(e){let t=new bh(new _m,new nh({vertexColors:!0,transparent:!0,opacity:e,depthTest:!1,depthWrite:!1,side:2,fog:!1,toneMapped:!1}));return t.frustumCulled=!1,t.renderOrder=9,t.visible=!1,t}fill(e,t){let n=[],r=[],i=[];for(let e of t)e.pts.forEach((t,a)=>{let o=e.col(t.s),s=n.length/3;for(let i of[-e.w,e.w])n.push(t.x-t.tz*i,t.y+.35,t.z+t.tx*i),r.push(o.r,o.g,o.b);a&&i.push(s-2,s-1,s,s-1,s+1,s)});e.geometry.dispose(),e.geometry=new _m,e.geometry.setAttribute(`position`,new rm(n,3)),e.geometry.setAttribute(`color`,new rm(r,3)),e.geometry.setIndex(i),e.visible=i.length>0}plan(e,t=!1){if(this.ribbon.visible=this.drops.visible=e.length>0,this.boxes.visible=this.edges.visible=!1,!e.length)return;let n=e=>{let n=t||e.issues.some(e=>e.level===`block`&&e.s0===void 0);return t=>{if(n)return t9;let r=e.issues.filter(e=>e.s0!==void 0&&t>=e.s0&&t<=e.s1);return r.some(e=>e.level===`block`)?t9:r.length?e9:E7}};this.frames(e.flatMap(e=>e.met)),this.fill(this.ribbon,e.map(e=>({pts:e.path.pts,w:E(e.draft.type),col:n(e)})));let r=[],i=-99;for(let t of e)for(let e of t.path.pts){e.s===0&&(i=-99);let t=Math.max(0,this.terrain.heightAt(e.x,e.z));e.s-i<18||Math.abs(e.y-t)<2||(i=e.s,r.push(e.x,e.y,e.z,e.x,t,e.z))}this.drops.geometry.dispose(),this.drops.geometry=new _m,this.drops.geometry.setAttribute(`position`,new rm(r,3))}frames(e){if(this.boxes.visible=this.edges.visible=e.length>0,!e.length)return;let t=[],n=[],r=[],i=[],a=[];for(let{building:o,how:s}of e){let e=s===`clear`?t9:s===`through`||s===`roof`?E7:r9,c=Math.cos(o.rot),l=Math.sin(o.rot),u=t.length/3,d=o.w/2+.6,f=o.d/2+.6,p=o.y,m=o.y+o.h+1.2,h=[[-d,-f],[d,-f],[d,f],[-d,f]].map(([e,t])=>[o.x+e*c+t*l,o.z-e*l+t*c]);for(let r of[p,m])for(let[i,a]of h)t.push(i,r,a),n.push(e.r,e.g,e.b);for(let t=0;t<4;t++){let n=(t+1)%4;r.push(u+t,u+n,u+4+n,u+t,u+4+n,u+4+t);for(let[r,o]of[[t,n],[t+4,n+4],[t,t+4]])for(let t of[r,o])i.push(...h[t%4].slice(0,1),t>3?m:p,h[t%4][1]),a.push(e.r,e.g,e.b)}r.push(u+4,u+5,u+6,u+4,u+6,u+7)}let o=(e,t,n,r)=>{e.geometry.dispose(),e.geometry=new _m,e.geometry.setAttribute(`position`,new rm(t,3)),e.geometry.setAttribute(`color`,new rm(n,3)),r&&e.geometry.setIndex(r)};o(this.boxes,t,n,r),o(this.edges,i,a)}picked(e,t){this.fill(this.pick,e.map(e=>({pts:M(e).pts,w:E(e.type)+.4,col:()=>t?i9:n9})))}},Z={asphalt:7040109,highway:7763831,lane:8025194,paving:0x9a948a,kerb:0xb4b0a6,verge:6249021,concrete:0xb0aca2,pier:0xa39f95,white:0xf1efe6,yellow:0xe3b341,grass:6713663,rail:0xa9adb0,arch:9387829,pylon:0xd2cdc1,cable:0xdedcd4,dark:1513498,post:4869972,wall:0xaaa596,coping:0xcbc5b6},o9=.25,s9=.16,c9=()=>({solid:new bb,marks:new bb,ghost:new bb,holes:new bb,lamps:[]}),Q=(e,t,n)=>({x:e.x-e.tz*t,y:e.y+n,z:e.z+e.tx*t});function l9(e,t,n){let r=[N(e,t)],i=NaN;for(let a=1;a<e.pts.length;a++){let o=e.pts[a],s=e.pts[a-1];if(o.s<=t+.5)continue;if(o.s>=n-.5)break;let c=r[r.length-1],l=e.pts[a+1]??o,u=(o.y-s.y)/(o.s-s.s),d=(l.y-o.y)/(l.s-o.s||1);Number.isNaN(i)&&(i=u),(c.tx*l.tx+c.tz*l.tz<.9995||Math.abs(d-i)>.004||o.s-c.s>40)&&(r.push(o),i=d)}return r.push(N(e,n)),r}function u9(e,t,n,r,i){n.forEach(([n,a,o,s,c,l],u)=>{let d=i?.strips[u]??[n,a,o,s],f=Math.hypot(o-n,s-a)||1,p=-(s-a)/f,m=(o-n)/f,h=e.count;t.forEach((t,u)=>{let f=i?i.at(t.s):0,h=Q(t,n+(d[0]-n)*f,a+(d[1]-a)*f),g=Q(t,o+(d[2]-o)*f,s+(d[3]-s)*f),_=-t.tz*p,v=t.tx*p,y=r?r(u):1;e.v(h.x,h.y,h.z,_,m,v,c,l,y),e.v(g.x,g.y,g.z,_,m,v,c,l,y)});for(let n=0;n<t.length-1;n++){let t=h+n*2;e.tri(t,t+1,t+2),e.tri(t+1,t+3,t+2)}})}var d9=e=>{let t=ft(e);return t.slice(1).map((e,n)=>-(e+t[n])/2).reverse()};function f9(e,t,n=!1){let r=e.carriage/2,i=r+e.footpath,a=e.barrier?Z.highway:e.id===`lane`?Z.lane:Z.asphalt,o=e.footpath?s9:0,s=[];if(t){let e=i+o9,t=Math.max(1.5,Math.min(2.3,i*.2));s.push([-i*.55,-t,-e,-.55,Z.concrete,J.concrete],[-e,-.55,-e,1.05,Z.concrete,J.concrete],[-e,1.05,-i,1.05,Z.concrete,J.concrete],[-i,1.05,-i,o,Z.concrete,J.concrete]),s.push([i,o,i,1.05,Z.concrete,J.concrete],[i,1.05,e,1.05,Z.concrete,J.concrete],[e,1.05,e,-.55,Z.concrete,J.concrete],[e,-.55,i*.55,-t,Z.concrete,J.concrete],[i*.55,-t,-i*.55,-t,Z.pier,J.concrete])}else if(n||s.push([-i-1.7,-1.35,-i-.35,o-.03,Z.verge,J.grass],[-i-.35,o-.03,-i,o,Z.verge,J.grass]),n||s.push([i,o,i+.35,o-.03,Z.verge,J.grass],[i+.35,o-.03,i+1.7,-1.35,Z.verge,J.grass]),e.barrier)for(let e of[-i+.25,i-.25])s.push([e,.75,e,.42,Z.rail,J.metal],[e,.42,e,.75,Z.rail,J.metal]);return e.footpath&&(s.push([-i,s9,-r-.18,s9,Z.paving,J.paving],[-r-.18,s9,-r,s9,Z.kerb,J.concrete],[-r,s9,-r,0,Z.kerb,J.concrete]),s.push([r,0,r,s9,Z.kerb,J.concrete],[r,s9,r+.18,s9,Z.kerb,J.concrete],[r+.18,s9,i,s9,Z.paving,J.paving])),s.push([-r,0,r,0,a,J.asphalt]),s}function p9(e){let t=e.median/2;return t?e.barrier?[[-.32,0,-.12,.85,Z.concrete,J.concrete],[-.12,.85,.12,.85,Z.concrete,J.concrete],[.12,.85,.32,0,Z.concrete,J.concrete]]:[[-t,0,-t,.2,Z.kerb,J.concrete],[-t,.2,-t+.2,.2,Z.kerb,J.concrete],[-t+.2,.2,t-.2,.2,Z.grass,J.grass],[t-.2,.2,t,.2,Z.kerb,J.concrete],[t,.2,t,0,Z.kerb,J.concrete]]:[]}function m9(e,t,n,r,i,a,o=0,s=0,c=Z.white){let l=[[i-a/2,.03,i+a/2,.03,c,J.paint]];if(!(r-n<1)){if(!o)u9(e,l9(t,n,r),l);else for(let i=n+s/2;i+o<r;i+=o+s)u9(e,[N(t,i),N(t,i+o/2),N(t,i+o)],l)}}function h9(e){let{seg:t,iv:n,trimA:r,trimB:i}=e,a=w[t.type],o=M(t),s=o.length,c=c9(),l=r,u=s-i,d=E(t.type),f=a.carriage/2;for(let t of n){let n=Math.max(l,t.s0),r=Math.min(u,t.s1);if(t.kind===`tunnel`){r>n&&w9(c,e,n,r,t,a,s);continue}if(r-n<.05)continue;let i=t.kind===`open`?e.sunk.filter(e=>e.s0<r&&e.s1>n):[],p=n;for(let t of i){let i=Math.max(n,t.s0),s=Math.min(r,t.s1);i-p>.05&&u9(c.solid,l9(o,p,i),f9(a,!1)),u9(c.solid,l9(o,i,s),f9(a,!1,!0)),C9(c,e,i,s,d),p=s}r-p>.05&&u9(c.solid,l9(o,p,r),f9(a,t.kind===`bridge`));let m=n===l&&e.busyA?n+7:n,h=r===u&&e.busyB?r-7:r;if(a.median&&h-m>4&&u9(c.solid,l9(o,m,h),p9(a)),t.kind===`bridge`&&_9(c,e,t,n,r,d),g9(c.marks,o,n,r,m,h,a,f),a.barrier&&t.kind===`open`)for(let e=n+2;e<r;e+=4)for(let t of[-d+.25,d-.25]){let n=N(o,e),r=Q(n,t,0);c.solid.box(r.x,r.z,r.y-.2,r.y+.72,n.tx,n.tz,.12,.12,Z.post,J.metal)}}for(let[t,r]of[[e.busyA,0],[e.busyB,1]]){if(!t||u-l<14)continue;let e=e=>r?u-e:l+e;if(ve(n,e(1))===`tunnel`)continue;if(a.footpath){let t=N(o,e(1)),n=N(o,e(3.6));for(let e=-f+.6;e<f-.3;e+=1.05){let i=[Q(t,e,.03),Q(t,e+.5,.03),Q(n,e+.5,.03),Q(n,e,.03)];r?c.marks.quad(i[3],i[2],i[1],i[0],Z.white,J.paint):c.marks.quad(i[0],i[1],i[2],i[3],Z.white,J.paint)}}if(a.oneWay&&r===0)continue;let i=a.median/2,[s,d]=a.oneWay?[-f+.2,f-.2]:r?[-f+.2,-i]:[i,f-.2],p=N(o,Math.min(e(4.6),e(5.05))),m=N(o,Math.max(e(4.6),e(5.05)));c.marks.quad(Q(p,s,.03),Q(p,d,.03),Q(m,d,.03),Q(m,s,.03),Z.white,J.paint)}if(a.id!==`lane`&&a.id!==`ramp`){let r=a.lanes>2,i=0;for(let s=l+9;s<u-6;s+=36/(r?1:1.3),i++){if(ve(n,s)===`tunnel`||t.toll&&Math.abs(s-t.toll.at*o.length)<8)continue;let l=N(o,s);for(let o of r?[-1,1]:[i%2?1:-1]){let r=Q(l,o*(a.footpath?f+.6:d+(ve(n,s)===`bridge`?.1:.4)),0);e.space.hit(r.x,r.z,.5,r.y+2,r.y+8.5,t.id,b9)||e.standing.hit(r.x,r.z,.4,r.y+1,r.y+8.5)||c.lamps.push({...r,rx:l.tz*o,rz:-l.tx*o})}}}return c}function g9(e,t,n,r,i,a,o,s){if(o.id!==`lane`){if(o.barrier){let i=s-1.1;if(m9(e,t,n,r,-i,.18),m9(e,t,n,r,i,.18),o.median){m9(e,t,n,r,-1.5,.18,0,0,Z.yellow),m9(e,t,n,r,1.5,.18,0,0,Z.yellow);for(let i of d9(o.id))for(let a of[-i,i])m9(e,t,n,r,a,.16,4,8)}}else if(o.median){for(let n of d9(o.id))for(let r of[-n,n])m9(e,t,i,a,r,.14,3,6);m9(e,t,n,r,-s+.35,.12),m9(e,t,n,r,s-.35,.12)}else m9(e,t,i,a,0,.14,o.oneWay?3:4,o.oneWay?6:4);if(o.oneWay)for(let i=n+22;i<r-10;i+=60)for(let n of o.lanes===1?[0]:[-s/2,s/2]){let r=N(t,i),a=N(t,i+2.4),o=N(t,i+4.4);e.quad(Q(r,n-.12,.03),Q(r,n+.12,.03),Q(a,n+.12,.03),Q(a,n-.12,.03),Z.white,J.paint),e.quad(Q(a,n-.55,.03),Q(a,n+.55,.03),Q(o,n+.02,.03),Q(o,n-.02,.03),Z.white,J.paint)}}}function _9(e,t,n,r,i,a){let{seg:o,terrain:s,space:c}=t,l=M(o),u=e.solid,d=n.s1-n.s0,f=function(e,t,n){let r=0,i=0,a=-1;for(let o=t.s0;o<=t.s1+5;o+=5){let s=N(e,Math.min(o,t.s1)),c=o<=t.s1&&n.heightAt(s.x,s.z)<.4;c&&a<0&&(a=o),!c&&a>=0&&(o-a>i-r&&(r=a,i=o),a=-1)}let o=i-r;return{style:o>130?`cable`:o>45?`arch`:`beam`,a:r,b:i}}(l,n,s),p=o.bridge===`auto`?f.style:o.bridge,m=f.b>f.a?(f.a+f.b)/2:(n.s0+n.s1)/2,h=1/0,g=-1/0;if(p!==`beam`&&d>30){let e=Math.min(d-4,Math.max(p===`arch`?50:130,(f.b-f.a)*(p===`arch`?1.15:1.25))),t=Math.min(n.s1-e/2-2,Math.max(n.s0+e/2+2,m));h=t-e/2,g=t+e/2,p===`arch`?function(e,t,n,r,i,a){let o=r-n,s=o*.19,c=Math.max(10,Math.round(o/7)),l=e=>{let t=e/c;return 4*s*t*(1-t)},u=i+.75;for(let r of[-u,u]){let i=null;for(let a=0;a<=c;a++){let s=N(t,n+o*a/c),u=Q(s,r,l(a)-.3);i&&e.rod(i,u,.62,Z.arch,J.metal),a>0&&a<c&&l(a)>1.6&&e.rod(Q(s,r,-.4),u,.08,Z.cable,J.metal),i=u}}for(let r=1;r<c;r++)if(l(r)>6.8){let i=N(t,n+o*r/c);e.rod(Q(i,-u,l(r)-.3),Q(i,u,l(r)-.3),.3,Z.arch,J.metal)}for(let i of[n,r]){let n=N(t,i),r=Math.min(a.heightAt(n.x,n.z),n.y-2);e.box(n.x,n.z,r-4,n.y-1.4,n.tx,n.tz,3.2,u*2+2.2,Z.pier,J.concrete)}}(u,l,h,g,a,s):function(e,t,n,r,i,a,o){let s=i-r,c=Math.max(18,s*.24),l=a+.9;for(let[u,d]of[[r,-1],[i,1]]){let f=N(t,u),p=Math.min(o.heightAt(f.x,f.z),f.y-2);for(let t of[-1,1]){let n=Q(f,t*(l+1.6),0),r=Q(f,t*(l+.4),0),i=Q(f,t*1.3,c*.72);e.rod({...n,y:p-4},r,1.15,Z.pylon,J.concrete),e.rod(r,i,.95,Z.pylon,J.concrete)}e.box(f.x,f.z,f.y+c*.7,f.y+c,f.tx,f.tz,2,3.4,Z.pylon,J.concrete),e.rod(Q(f,-l-1,-1.6),Q(f,l+1,-1.6),.9,Z.pylon,J.concrete);let m=Math.min(s*.46,d<0?r-n.s0:n.s1-i),h=Math.max(5,Math.round(s/18));for(let n=1;n<=h;n++){let r=n/h,i=Q(f,0,c*(.74+.24*r));for(let[n,o]of[[-d,s*.485],[d,m]]){if(o<12)continue;let s=N(t,u+n*o*r);for(let t of[-a-.12,a+.12])e.rod(i,Q(s,t,.9),.075,Z.cable,J.metal)}}}}(u,l,n,h,g,a,s)}let _=Math.max(1,Math.round(d/32));for(let e=_>1||d>24?0:1;e<=_;e++){let f=n.s0+d*e/_;for(let e of[0,7,-7,13,-13]){let d=f+e;if(d<Math.max(r+1,n.s0+1)||d>Math.min(i-1,n.s1-1)||d>h-6&&d<g+6)continue;let p=N(l,d),m=s.heightAt(p.x,p.z),_=p.y-Math.max(1.5,Math.min(2.3,a*.2));if(_-m<1.2)break;if(!(c.hit(p.x,p.z,a*.5+.6,Math.min(m,p.y-1)-1,p.y-2.6,o.id)||t.standing.hit(p.x,p.z,a*.5+.6,m-1,p.y-2.6))){v9(u,p,m,_,a);break}}}}function v9(e,t,n,r,i){let a=r-n,o=Math.min(1.5,.62+a*.018+i*.03);if(i>5){e.box(t.x,t.z,r-1.1,r+.25,t.tx,t.tz,1.7,i*1.25,Z.pier,J.concrete);for(let a of i>9?[-i*.42,i*.42]:[0]){let i=Q(t,a,0);e.cylinder(i.x,i.z,n-4,r-1,o*1.12,o,Z.pier,J.concrete)}}else e.cylinder(t.x,t.z,n-4,r+.25,o*1.1,o,Z.pier,J.concrete)}function y9(e,t,n,r,i){for(let a=0;a<t.length-1;a++){let o=n(a),s=n(a+1);if(!o||!s)continue;let c=Math.hypot(o[2]-o[0],o[3]-o[1])||1,l=-(o[3]-o[1])/c,u=(o[2]-o[0])/c,d=e.count;for(let[n,c]of[[t[a],o],[t[a+1],s]])for(let t of[0,2]){let a=Q(n,c[t],c[t+1]);e.v(a.x,a.y,a.z,-n.tz*l,u,n.tx*l,r,i)}e.tri(d,d+1,d+2),e.tri(d+1,d+3,d+2)}}var b9=e=>e.y1-e.y0<12,x9=.55,S9=6.2;function C9(e,t,n,r,i){let{seg:a,terrain:o,space:s}=t,c=M(a),l=e.solid,u=Math.max(1,Math.ceil((r-n)/1.5)),d=Array.from({length:u+1},(e,t)=>N(c,n+(r-n)*t/u));u9(e.holes,d,[[-i-x9/2,0,i+x9/2,0,Z.white,J.paint]]);for(let e of[-1,1]){let t=e*i,n=e*(i+x9),r=d.map(t=>{let n=Q(t,e*(i+x9),0),r=Math.max(o.heightAt(n.x,n.z)+.4,t.y+.8),c=s.hit(n.x,n.z,-.7,t.y+2,r+3,a.id,b9);return c?{h:Math.min(r,c.y0+.4)-t.y,rail:!1}:{h:r-t.y,rail:r-t.y>1.5}}),c=e=>r[e].h;y9(l,d,n=>e<0?[t,c(n)-.35,t,.7]:[t,.7,t,c(n)-.35],Z.wall,J.wall),y9(l,d,()=>e<0?[t,.7,t,-.4]:[t,-.4,t,.7],Z.pier,J.concrete);let f=t-e*.12;y9(l,d,t=>e<0?[f,c(t),f,c(t)-.35]:[f,c(t)-.35,f,c(t)],Z.coping,J.concrete),y9(l,d,t=>e<0?[n,c(t),f,c(t)]:[f,c(t),n,c(t)],Z.coping,J.concrete),y9(l,d,t=>e<0?[n,-1,n,c(t)]:[n,c(t),n,-1],Z.wall,J.concrete);let p=e*(i+x9*.45);for(let e of[.55,1.05])y9(l,d,t=>r[t].rail?[p,c(t)+e-.045,p,c(t)+e+.045]:null,Z.rail,J.metal);y9(l,d,e=>r[e].rail?[p-.05,c(e)+1.1,p+.05,c(e)+1.1]:null,Z.rail,J.metal),d.forEach((n,i)=>{if(i%2==0&&r[i].rail){let e=Q(n,p,c(i));l.box(e.x,e.z,e.y-.05,e.y+1.1,n.tx,n.tz,.08,.08,Z.post,J.metal)}if(i%4==2&&c(i)>1.6){let r=Q(n,t-e*.06,0);l.box(r.x,r.z,r.y-.3,r.y+c(i)-.36,n.tx,n.tz,.55,.2,Z.pier,J.concrete)}});for(let[e,t,r]of[[d[0],0,-1],[d[u],u,1]]){let i=Math.min(f,n),a=Math.max(f,n),o=[Q(e,i,-1),Q(e,a,-1),Q(e,a,c(t)),Q(e,i,c(t))];r<0?l.quad(o[0],o[1],o[2],o[3],Z.wall,J.concrete):l.quad(o[3],o[2],o[1],o[0],Z.wall,J.concrete)}}}function w9(e,t,n,r,i,a,o){let s=M(t.seg),c=E(a.id),l=r-n,u=e.solid;u9(e.ghost,l9(s,n,r),[[-c,0,c,0,8376552,J.paint],[-c,0,-c,5,4165552,J.paint],[c,5,c,0,4165552,J.paint]]);let d=Array.from({length:17},(e,t)=>{let n=Math.PI*(1-t/16);return[Math.cos(n)*c,3.6+Math.sin(n)*2.6]}),f=[[-c,0],...d,[c,0]];for(let e of[0,1]){if(e?i.s1>=o-.01:i.s0<=.01)continue;let p=Math.min(38,l*.48),m=e?1:-1,h=e?r:n,g=Array.from({length:11},(t,i)=>N(s,e?r-p+p*i/10:n+p*i/10)),_=t=>{let n=e?t/10:1-t/10;return .03+.75*n*n*n};u9(u,g,f9(a,!1,!0).filter(e=>e[5]!==J.metal),_);let v=[];for(let e=0;e<f.length-1;e++)v.push([f[e+1][0],f[e+1][1],f[e][0],f[e][1],Z.wall,J.concrete]);u9(u,g,v,_);let y=e?g[0]:g[10],b=[Q(y,-c,0),Q(y,c,0),Q(y,c,S9),Q(y,-c,S9)];e?u.quad(b[0],b[1],b[2],b[3],Z.dark,J.concrete,.1):u.quad(b[3],b[2],b[1],b[0],Z.dark,J.concrete,.1);let x=N(s,h),S=c+x9+.6,C=Math.max(...[-S,0,S].map(e=>{let n=Q(x,e,0);return t.terrain.heightAt(n.x,n.z)})),w=Math.max(7.300000000000001,Math.min(C-x.y+.5,12.2)),T=(e,t,n,r,i)=>{m>0?u.quad(r,n,t,e,i,J.concrete):u.quad(e,t,n,r,i,J.concrete)},E=(e,t,n=0)=>{let r=Q(x,e,t);return{x:r.x+x.tx*m*n,y:r.y,z:r.z+x.tz*m*n}};T(E(-S,-1),E(-c,-1),E(-c,w),E(-S,w),Z.wall),T(E(c,-1),E(S,-1),E(S,w),E(c,w),Z.wall);for(let e=0;e<16;e++){let t=d[e],n=d[e+1];T(E(t[0],t[1]),E(n[0],n[1]),E(n[0],w),E(t[0],w),Z.wall)}let D=([e,t])=>{let n=Math.atan2(Math.max(0,t-3.6)*(c/2.6),e);return[e+Math.cos(n)*.5,t+(t>3.6?Math.sin(n)*.55:0)]};for(let e=0;e<f.length-1;e++){let t=f[e],n=f[e+1],r=D(n),i=D(t);T(E(t[0],t[1],.18),E(n[0],n[1],.18),E(r[0],r[1],.18),E(i[0],i[1],.18),Z.coping),T(E(i[0],i[1],.18),E(r[0],r[1],.18),E(r[0],r[1]),E(i[0],i[1]),Z.coping),T(E(t[0],t[1]),E(n[0],n[1]),E(n[0],n[1],.18),E(t[0],t[1],.18),Z.coping)}let O=E(0,0,-.25);u.box(O.x,O.z,x.y+w-.45,x.y+w+.1,x.tx,x.tz,1.2,S*2+.5,Z.coping,J.concrete);for(let e of[.6,1.1])u.rod(E(-S,w+e,-.25),E(S,w+e,-.25),.05,Z.rail,J.metal);for(let e=-S;e<=S+.01;e+=S*2/Math.round(S)){let t=E(e,0,-.25);u.box(t.x,t.z,x.y+w,x.y+w+1.12,x.tx,x.tz,.08,.08,Z.post,J.metal)}}}function T9(e,t,n){let r=M(e.arm.seg);return Q(N(r,e.arm.atA?e.trim:r.length-e.trim),t*(e.arm.atA?1:-1),n)}function E9(e,t,n){let r=c9(),{node:i,arms:a}=e;if(e.plain){let e=a[0];if(a.length===1&&e&&t(e)!==`tunnel`){let n=r.solid,a=w[e.arm.seg.type].footpath,o=Math.atan2(e.arm.dz,e.arm.dx)+Math.PI/2,s=(e,t,n)=>{let r=o+Math.PI*t/12;return{x:i.x+Math.cos(r)*e,y:i.y+n,z:i.z+Math.sin(r)*e}},c=a?s9:0;for(let r=0;r<12;r++){let o={x:i.x,y:i.y,z:i.z},l=s(e.c,r,0),u=s(e.c,r+1,0),d=e.arm.seg.type===`lane`?Z.lane:Z.asphalt;n.tri(n.v(o.x,o.y,o.z,0,1,0,d,J.asphalt),n.v(u.x,u.y,u.z,0,1,0,d,J.asphalt),n.v(l.x,l.y,l.z,0,1,0,d,J.asphalt)),a&&(n.quad(s(e.c,r,0),s(e.c,r+1,0),s(e.c,r+1,s9),s(e.c,r,s9),Z.kerb,J.concrete),n.quad(s(e.c,r,s9),s(e.c,r+1,s9),s(e.w,r+1,s9),s(e.w,r,s9),Z.paving,J.paving));let f=t(e)===`bridge`;if(n.quad(s(e.w,r,c),s(e.w,r+1,c),s(e.w+(f?0:1.6),r+1,-1.5),s(e.w+(f?0:1.6),r,-1.5),f?Z.concrete:Z.verge,f?J.concrete:J.grass),f)for(let t of[0,1])n.quad(s(e.w,r+ +!t,c),s(e.w,r+ +!!t,c),s(e.w,r+ +!!t,1.05),s(e.w,r+ +!t,1.05),Z.concrete,J.concrete)}}return r}if(e.ring)return function(e,t,n,r){let i=t.ring,{node:a,arms:o}=t,s=e.solid,c=e.marks,l=Math.PI*2,u=o.some(e=>e.w>e.c)?2:0,d=(e,t)=>Math.abs((e-t+Math.PI*3)%l-Math.PI),f=(e,t)=>{let n=i.outer+(t?u:0);for(let r of o){let a=t?r.w:r.c,o=Math.atan2(a,r.trim),s=d(e,r.ang);if(s<=o+1e-6)return r.trim/Math.cos(s);let c=Math.min(1,(s-o)/(6.5/i.outer)),l=Math.hypot(a,r.trim);l>n&&(n+=(l-n)*(1-c)**2)}return n},p=[];for(let e=0;e<72;e++)p.push(e/72*l);for(let e of o)for(let t of[e.c,e.w])for(let n of[-1,1])p.push((e.ang+n*Math.atan2(t,e.trim)+l*2)%l);p.sort((e,t)=>e-t);let m=p.filter((e,t)=>t===0||e-p[t-1]>1e-4),h=(e,t,n)=>({x:a.x+Math.cos(e)*t,y:i.y(e)+n,z:a.z+Math.sin(e)*t});for(let e=0;e<m.length;e++){let t=m[e],r=m[(e+1)%m.length]+(e===m.length-1?l:0),c=(t+r)/2,p=f(t,!1),g=f(r,!1),_=f(t,!0),v=f(r,!0),y=o.some(e=>d(c,e.ang)<Math.atan2(e.c,e.trim)),b=o.some(e=>d(c,e.ang)<Math.atan2(e.w,e.trim));s.quad(h(t,i.inner,0),h(r,i.inner,0),h(r,g,0),h(t,p,0),Z.asphalt,J.asphalt);let x=u?s9:0;y||(u&&(s.quad(h(r,g,0),h(t,p,0),h(t,p,x),h(r,g,x),Z.kerb,J.concrete),_-p>v-g?s.quad(h(t,p,x),h(r,g,x),h(r,v,x),h(t,_,x),Z.paving,J.paving):s.quad(h(r,v,x),h(t,_,x),h(t,p,x),h(r,g,x),Z.paving,J.paving)),b||(n?(s.quad(h(t,_,x-1.5),h(r,v,x-1.5),h(r,v,1.05),h(t,_,1.05),Z.concrete,J.concrete),s.quad(h(r,v,x),h(t,_,x),h(t,_,1.05),h(r,v,1.05),Z.concrete,J.concrete)):s.quad(h(t,_,x),h(r,v,x),h(r,v+1.8,-1.5),h(t,_+1.8,-1.5),Z.verge,J.grass)));let S=i.inner,C=S-.25,w=S-1.6,T=S*.42;s.quad(h(t,S,0),h(r,S,0),h(r,S,.2),h(t,S,.2),e%2?Z.white:3816510,J.concrete),s.quad(h(t,C,.2),h(r,C,.2),h(r,S,.2),h(t,S,.2),Z.kerb,J.concrete),s.quad(h(t,w,.24),h(r,w,.24),h(r,C,.2),h(t,C,.2),0xa8705a,J.paving),s.quad(h(t,T,.9),h(r,T,.9),h(r,w,.24),h(t,w,.24),Z.grass,J.grass);let E=s.v(a.x,a.y+1.05,a.z,0,1,0,Z.grass,J.grass),D=h(t,T,.9),O=h(r,T,.9);if(s.tri(E,s.v(O.x,O.y,O.z,0,1,0,Z.grass,J.grass),s.v(D.x,D.y,D.z,0,1,0,Z.grass,J.grass)),n){let e=s.v(a.x,a.y-1.5,a.z,0,-1,0,Z.pier,J.concrete),n=h(t,_,-1.5),i=h(r,v,-1.5);s.tri(e,s.v(n.x,n.y,n.z,0,-1,0,Z.pier,J.concrete),s.v(i.x,i.y,i.z,0,-1,0,Z.pier,J.concrete))}}for(let e=0;e<6;e++){let t=e/6*l+.3,n=i.inner*.56,r=a.x+Math.cos(t)*n,o=a.z+Math.sin(t)*n,c=i.y(t);s.box(r,o,c-.2,c+1.5,-Math.sin(t),Math.cos(t),i.inner*.4,.8,4151850,J.grass)}let g=a.y+.9;s.cylinder(a.x,a.z,g,g+.7,2.1,2,0xc9bda6,J.concrete,16),s.cylinder(a.x,a.z,g+.69,g+.7,2,.02,0xd8cdb8,J.concrete,16),s.cylinder(a.x,a.z,g+.7,g+4.6,.75,.5,0xd8cdb8,J.concrete,12),s.cylinder(a.x,a.z,g+4.6,g+5,.9,.9,0xc9bda6,J.concrete,12),s.cylinder(a.x,a.z,g+5,g+6.1,.9,.02,0xb98a3e,J.metal,12);for(let e of o)if(!(w[e.arm.seg.type].oneWay&&e.arm.atA))for(let t=0;t<5;t++){let n=e.ang+(.6+t*1.15)/i.outer,r=n+.65/i.outer,a=i.outer+.15;c.quad(h(n,a,.03),h(r,a,.03),h(r,a+.3,.03),h(n,a+.3,.03),Z.white,J.paint)}if(n){let e=r.heightAt(a.x,a.z);a.y-e>4&&s.cylinder(a.x,a.z,e-4,a.y-1.4,2.4,2,Z.pier,J.concrete)}}(r,e,a.some(e=>t(e)===`bridge`),n),r;let o=e.through&&[e.through.a,e.through.b].every(e=>t(e)!==`tunnel`)?e.through:null,s=new Map;for(let e of o?.sides??[])s.set(e,{before:[],after:[]});let c=r.solid,l=a.some(e=>t(e)===`bridge`),u=[],d=[];a.forEach((e,t)=>{let n=a[(t+1)%a.length];u.push(T9(e,-e.c,0),T9(e,e.c,0)),d.push(T9(e,-e.w,0),T9(e,e.w,0));let r=e.w>e.c?s9:0,f=n.w>n.c?s9:0,p=eS(T9(e,e.c,0),T9(n,-n.c,0),e,n),m=o!==null&&!s.has(e)&&!s.has(n),h=eS(T9(e,e.w,0),T9(n,-n.w,0),e,n),g=p.length-1,_=(e,t)=>({...e,y:e.y+t}),v=e=>r+(f-r)*e/g;s.has(n)&&(s.get(n).before=p),s.has(e)&&(s.get(e).after=p);for(let e=0;e<g&&!m;e++){let t=p[e],n=p[e+1],r=h[e],a=h[e+1],o=v(e),s=v(e+1);o+s>0&&(c.quad(t,n,_(n,s),_(t,o),Z.kerb,J.concrete),c.quad(_(t,o),_(n,s),_(a,s),_(r,o),Z.paving,J.paving));let u=a.x-r.x,d=a.z-r.z,f=Math.hypot(u,d)||1,m=-d/f,g=u/f,y=(r.x+m-i.x)**2+(r.z+g-i.z)**2>(r.x-i.x)**2+(r.z-i.z)**2?1:-1,b=l?0:1.6,x=e=>({x:e.x+m*b*y,y:e.y-1.5,z:e.z+g*b*y});c.quad(_(r,o),_(a,s),x(a),x(r),l?Z.concrete:Z.verge,l?J.concrete:J.grass),l&&(c.quad(_(r,o),_(a,s),_(a,1.05),_(r,1.05),Z.concrete,J.concrete),c.quad(_(a,s),_(r,o),_(r,1.05),_(a,1.05),Z.concrete,J.concrete))}for(let e of p.slice(1,-1))u.push(e);for(let e of h.slice(1,-1))d.push(e)});let f=(e,t,n,r,a)=>{let o=c.v(i.x,i.y+t,i.z,0,a?-1:1,0,n,r),s=c.count;for(let i of e)c.v(i.x,i.y+t,i.z,0,a?-1:1,0,n,r);for(let t=0;t<e.length;t++){let n=s+t,r=s+(t+1)%e.length;a?c.tri(o,n,r):c.tri(o,r,n)}};if(o?function(e,t,n,r,i){let a=w[n.a.arm.seg.type],o=w[n.b.arm.seg.type],s=e.solid,c=e.marks,l=n.a.trim+n.b.trim,u=Math.max(6,Math.ceil(l/3)),{arms:d}=t,f=e=>{let t=Math.min(1,Math.max(0,e/l));return t*t*(3-2*t)},p=(e,t,n)=>t+(n-t)*f(e),m=e=>p(e,a.carriage/2,o.carriage/2),h=Array.from({length:u+1},(e,t)=>{let r=l*t/u-n.a.trim,i=r<0?n.a:n.b,a=M(i.arm.seg),o=Math.abs(r),s=N(a,i.arm.atA?o:a.length-o),c=r<0===i.arm.atA?-1:1;return{...s,s:r+n.a.trim,tx:s.tx*c,tz:s.tz*c}}),g=d[(d.indexOf(n.a)+1)%d.length],_=n.sides.find(e=>e===g),v=n.sides.find(e=>e!==g),y=e=>e<0?_:v,b=a.carriage/2,x=f9(a,i).map(([e,t,n,r])=>!(i&&t<=-1.5&&r<=-1.5)&&!(Math.max(Math.abs(e),Math.abs(n))>b-.3&&e*n>0&&y(e)));u9(s,h,f9(a,i).filter((e,t)=>x[t]),void 0,{strips:f9(o,i).filter((e,t)=>x[t]),at:f});let S=xt(t)?[]:n.sides.filter(e=>e.arm.seg.type!==`ramp`),C=S.length?Math.max(...S.map(e=>e.c))+5:0,T=(e,t,n)=>{let r=[];for(let i of[...h,null])i&&n(i.s)?r.push(i):(r.length>1&&u9(e,r,t),r=[])},E=e=>Math.abs(e-n.a.trim)>=C;T(s,p9(a),E);let D=a.barrier?1.1:.35,O=e=>m(e)-D,k=(e,t,n=Z.white)=>[[e-t/2,.03,e+t/2,.03,n,J.paint]];if(a.barrier)for(let e of[-1.5,1.5])T(c,k(e,.18,Z.yellow),E);let A=e=>{let t=Math.min(u-1e-6,Math.max(0,e/l*u)),n=Math.floor(t),r=t-n,i=h[n],a=h[n+1],o=(e,t)=>e+(t-e)*r;return{s:e,x:o(i.x,a.x),y:o(i.y,a.y),z:o(i.z,a.z),tx:o(i.tx,a.tx),tz:o(i.tz,a.tz)}},j=(e,t,n,r)=>{let i=Math.max(1,Math.round(l/r)),a=l/i;for(let r=0;r<i;r++){let i=(r+.5)*a-n/2;u9(c,[A(i),A(i+n)],k(e(i),t),void 0,{strips:k(e(i+n),t),at:e=>(e-i)/n})}},P=d9((a.lanes<o.lanes?a:o).id);!a.median&&a.id!==`lane`&&j(()=>0,.14,a.oneWay?3:4,a.oneWay?9:8);for(let e of[-1,1]){if(a.median)for(let t of P)j(()=>e*t,.16,a.barrier?4:3,a.barrier?12:9);if(y(e)?j(t=>e*O(t),.18,1.6,3.4):a.median&&u9(c,h,k(e*O(0),a.barrier?.18:.12),void 0,{strips:k(e*O(l),a.barrier?.18:.12),at:f}),a.barrier&&!y(e)&&!i)for(let t=2;t<l;t+=4){let n=A(t),r=Q(n,e*(m(t)-.25),0);s.box(r.x,r.z,r.y-.2,r.y+.72,n.tx,n.tz,.12,.12,Z.post,J.metal)}}for(let e of n.sides){let{before:t,after:n}=r.get(e),o=e===_,l=t.length-1,d=e=>{let r=t[e],i=n[l-e],a=t[0],s=n[l],c=(1-e/l)**2;return Array.from({length:u+1},(e,t)=>{let n=t/u,l=h[o?t:u-t],d=Q(l,o?-m(l.s):m(l.s),0),f=(e,t,r,i,a)=>e+(t-e)*n+(a-r-(i-r)*n)*c;return{x:f(r.x,i.x,a.x,s.x,d.x),y:f(r.y,i.y,a.y,s.y,d.y),z:f(r.z,i.z,a.z,s.z,d.z)}})},f=s.count;for(let e=0;e<=l;e++)for(let t of d(e))s.v(t.x,t.y,t.z,0,1,0,a.barrier?Z.highway:a.id===`lane`?Z.lane:Z.asphalt,J.asphalt);for(let e=0;e<l;e++)for(let t=0;t<u;t++){let n=f+e*(u+1)+t,r=n+u+1;s.tri(n,n+1,r),s.tri(n+1,r+1,r)}if(e.arm.seg.type===`ramp`)for(let[e,r]of[[t,1],[n,1]]){let a=e.map((t,n)=>{let i=e[Math.max(0,n-1)],a=e[Math.min(e.length-1,n+1)],o=Math.hypot(a.x-i.x,a.z-i.z)||1;return{p:t,nx:-(a.z-i.z)/o*r,nz:(a.x-i.x)/o*r}}),o={x:(t[l].x+n[0].x)/2,z:(t[l].z+n[0].z)/2},u=e===t?a[l]:a[0],d=(o.x-u.p.x)*u.nx+(o.z-u.p.z)*u.nz>0?1:-1,f=(e,t,n)=>{let r=a[e];return{x:r.p.x+r.nx*t*d,y:r.p.y+n,z:r.p.z+r.nz*t*d}};for(let e=0;e<l;e++){let t=[f(e,1.01,.03),f(e+1,1.01,.03),f(e+1,1.19,.03),f(e,1.19,.03)];if(d>0?c.quad(t[3],t[2],t[1],t[0],Z.white,J.paint):c.quad(t[0],t[1],t[2],t[3],Z.white,J.paint),i)continue;let n=f(e,.25,.42),r=f(e+1,.25,.42),a=f(e+1,.25,.75),o=f(e,.25,.75),l=r.x-n.x,u=r.z-n.z,p=Math.hypot(l,u);if(s.quad(n,r,a,o,Z.rail,J.metal),s.quad(r,n,o,a,Z.rail,J.metal),p>.05)for(let e=0;e<Math.max(1,Math.round(p/4));e++){let t=e/Math.max(1,Math.round(p/4));s.box(n.x+l*t,n.z+u*t,n.y-.62,n.y+.3,l/p,u/p,.12,.12,Z.post,J.metal)}}}}}(r,e,o,s,l):f(u,0,a.every(e=>e.arm.seg.type===`lane`)?Z.lane:Z.asphalt,J.asphalt,!1),l){f(d,-1.5,Z.pier,J.concrete,!0);let e=n.heightAt(i.x,i.z);i.y-e>4&&c.cylinder(i.x,i.z,e-4,i.y-1.4,1.7,1.5,Z.pier,J.concrete)}return r}function eS(e,t,n,r){let i=e=>{let t=M(e.arm.seg),n=N(t,e.arm.atA?e.trim:t.length-e.trim),r=e.arm.atA?-1:1;return[n.tx*r,n.tz*r]},[a,o]=i(n),[s,c]=i(r),l=a*c-o*s,u={x:(e.x+t.x)/2,y:(e.y+t.y)/2,z:(e.z+t.z)/2};if(Math.abs(l)>.05){let n=((t.x-e.x)*c-(t.z-e.z)*s)/l,r=((t.x-e.x)*o-(t.z-e.z)*a)/l,i=Math.hypot(t.x-e.x,t.z-e.z)*1.5;n>0&&r>0&&n<i&&r<i&&(u={x:e.x+a*n,y:u.y,z:e.z+o*n})}return Array.from({length:9},(n,r)=>{let i=r/8,a=1-i,o=(e,t,n)=>a*a*e+2*a*i*t+i*i*n;return{x:o(e.x,u.x,t.x),y:o(e.y,u.y,t.y),z:o(e.z,u.z,t.z)}})}var tS=512,nS=e=>`#include <project_vertex>
  { float dd=length(mvPosition.xyz); vec4 mv=mvPosition; mv.xyz*=1.-(smoothstep(500.,3200.,dd)*.02+${e}); gl_Position=projectionMatrix*mv; }`;function rS(e){let t=new b1({vertexColors:!0,side:e?0:2});return t.onBeforeCompile=t=>{vx(t),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float kind; varying float vKind; varying vec3 vW;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vKind=kind; vW=(modelMatrix*vec4(position,1.)).xyz;`).replace(`#include <project_vertex>`,nS(e?`.0009`:`0.`)),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vKind; varying vec3 vW;${gx}`).replace(`#include <color_fragment>`,`#include <color_fragment>
      { vec2 q=vW.xz; vec4 a=texture2D(uNoise,q/23.), b=texture2D(uNoise,q/3.1); float px=length(fwidth(q)), near=1.-smoothstep(.03,.3,px);
        if(vKind<.5) diffuseColor.rgb*=(.84+.3*a.r)*(1.+near*(b.a-.5)*.28)*(1.-.16*smoothstep(.6,.72,texture2D(uNoise,q/61.).g));
        else if(vKind<1.5) diffuseColor.rgb*=.86+.22*texture2D(uNoise,vec2(q.x+q.y,vW.y*2.3)/19.).r;
        else if(vKind<2.5) diffuseColor.rgb*=.8+.25*b.b;
        else if(vKind<3.5) diffuseColor.rgb*=.7+.6*a.g;
        else if(vKind>5.5){ float cs=vW.y/1.1, j=abs(fract(cs)-.5); diffuseColor.rgb*=(.8+.3*texture2D(uNoise,vec2(q.x+q.y,vW.y*.5)/13.).r)*(1.-.22*smoothstep(.45,.49,j)*(1.-smoothstep(.05,.3,fwidth(cs)))); }
        else if(vKind>4.5){ vec2 t=abs(fract(q/1.2)-.5); diffuseColor.rgb*=(.9+.16*a.r)*mix(1.,1.-.16*smoothstep(.44,.49,max(t.x,t.y)),1.-smoothstep(.05,.3,px)); }
      }`)},t}var iS=class e{game;group=new df;ghosts=new df;holes=new df;holeMat=new nh({color:0xffffff,side:2,toneMapped:!1,fog:!1});solidMat=rS(!1);markMat=rS(!0);ghostMat=new nh({vertexColors:!0,transparent:!0,opacity:.4,depthTest:!1,depthWrite:!1,side:2,fog:!1});parts=new Map;chunks=new Map;posts;pools;static MAX=6e3;constructor(t){this.game=t;let n=new bb;n.cylinder(0,0,0,7.6,.1,.06,5001559,4,5),n.rod({x:0,y:7.5,z:0},{x:1.9,y:7.95,z:0},.05,5001559,4),n.box(2.1,0,7.86,8,1,0,.85,.26,0xd8dadc,1);let r=new b1({vertexColors:!0});r.onBeforeCompile=e=>{vx(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float kind; varying float vKind;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vKind=kind;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vKind; uniform float uNight;`).replace(`#include <emissivemap_fragment>`,`if(vKind<2.) totalEmissiveRadiance+=vec3(1.,.72,.38)*uNight*3.;`)},this.posts=new ig(n.toBuffer(0,0),r,e.MAX);let i=new l1(1,1).rotateX(-Math.PI/2);this.pools=new ig(i,new v1({transparent:!0,depthWrite:!1,blending:2,uniforms:{...px},vertexShader:`varying vec2 vUv; void main(){ vUv=uv*2.-1.; vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); mv.xyz*=1.-.0016-smoothstep(500.,3200.,length(mv.xyz))*.021; gl_Position=projectionMatrix*mv; }`,fragmentShader:`varying vec2 vUv; uniform float uNight; void main(){ float r=length(vUv); float a=pow(max(0.,1.-r),1.8)*uNight; gl_FragColor=vec4(vec3(1.,.6,.26)*a*.42,1.); }`}),e.MAX);for(let e of[this.posts,this.pools])e.count=0,e.frustumCulled=!1,this.group.add(e);this.pools.renderOrder=3,this.ghosts.renderOrder=5,this.sync()}crowd(e){let t=``,{standing:n}=this.game;for(let r=0,i=``;r<e.pts.length;r+=4){let a=e.pts[r],o=n.hit(a.x,a.z,14,a.y-200,a.y+9),s=o?`${o.owner}${o.y1.toFixed(0)},`:``;s!==i&&(t+=s),i=s}return t}sync(){let{net:e,structures:t,troughs:n,space:r,standing:i,terrain:a}=this.game,o=new Map,s=new Map,c=new Set;for(let t of e.nodes.values())o.set(t.id,_t(e,t));let l=(e,t,n,r,i)=>{let a=`${Math.floor(t/tS)},${Math.floor(n/tS)}`,o=this.parts.get(e);o&&o.key===r||this.parts.set(e,{key:r,part:i()}),c.add(e);let l=s.get(a);l?l.push(e):s.set(a,[e])};for(let s of e.segs.values()){let c=t.get(s.id),u=o.get(s.a),d=o.get(s.b),f=M(s),p=u.arms.find(e=>e.arm.seg===s&&e.arm.atA).trim,m=d.arms.find(e=>e.arm.seg===s&&!e.arm.atA).trim,h=e=>e.arms.length>2&&!xt(e)&&!(e.through&&w[s.type].barrier),g=h(u),_=h(d),v=n.get(s.id)??[],y=``;if(v.length||c.some(e=>e.kind===`bridge`))for(let n of e.segs.values()){if(n===s)continue;let e=M(n);e.minX<f.maxX+20&&e.maxX>f.minX-20&&e.minZ<f.maxZ+20&&e.maxZ>f.minZ-20&&(y+=`${n.id}${t.get(n.id).map(e=>e.kind[0]+e.s0.toFixed(1)).join(``)},`)}let b=`${s.id}|${s.type}${s.a}${s.toll?`t${s.toll.at.toFixed(3)}`:``}|${s.bridge}|${p.toFixed(2)}|${m.toFixed(2)}|${g}${_}|${c.map(e=>e.kind[0]+e.s0.toFixed(1)).join()}|${y}|${v.map(e=>`${e.s0.toFixed(1)}-${e.s1.toFixed(1)}`).join()}`,x=f.pts[f.pts.length>>1],S=`${b}|${this.crowd(f)}`;l(`s${s.id}`,x.x,x.z,S,()=>h9({seg:s,iv:c,sunk:v,trimA:p,trimB:m,busyA:g,busyB:_,space:r,standing:i,terrain:a}))}for(let n of o.values()){let r=e=>ve(t.get(e.arm.seg.id),e.arm.atA?0:M(e.arm.seg).length);if(n.plain&&ie(e,n.node.id).length!==1)continue;let i=`${n.node.id}|${n.through?`t`:``}${xt(n)?`m`:``}${n.through||n.arms.length>2?n.arms.map(e=>e.trim.toFixed(1)).join():``}|${n.ring?`o${n.ring.r}|${n.arms.map(e=>e.trim.toFixed(2))}`:``}|${n.arms.map(e=>`${e.arm.seg.id}${e.arm.seg.type}${e.arm.atA}${r(e)[0]}`).join()}`;l(`n${n.node.id}`,n.node.x,n.node.z,i,()=>E9(n,r,a))}for(let e of this.parts.keys())c.has(e)||this.parts.delete(e);for(let[e,t]of s){let n=t.map(e=>`${e}:${this.parts.get(e).key}`).join(`;`),r=this.chunks.get(e);if(r?.key===n)continue;r&&this.drop(r);let[i,a]=e.split(`,`).map(Number),o=(i+.5)*tS,s=(a+.5)*tS,c=new bb,l=new bb,u=new bb,d=new bb,f=[];for(let e of t){let t=this.parts.get(e).part;c.append(t.solid),l.append(t.marks),u.append(t.ghost),d.append(t.holes),f.push(...t.lamps)}let p=(e,t,n)=>{if(!e.idx.length)return null;let r=new bh(e.toBuffer(o,s),t);return r.position.set(o,0,s),n.add(r),r};r={key:n,solid:p(c,this.solidMat,this.group),marks:p(l,this.markMat,this.group),ghost:p(u,this.ghostMat,this.ghosts),holes:p(d,this.holeMat,this.holes),lamps:f},r.solid&&(r.solid.castShadow=r.solid.receiveShadow=!0),r.marks&&(r.marks.receiveShadow=!0),r.ghost&&(r.ghost.renderOrder=6),this.chunks.set(e,r)}for(let[e,t]of this.chunks)s.has(e)||(this.drop(t),this.chunks.delete(e));this.lamps()}drop(e){for(let t of[e.solid,e.marks,e.ghost,e.holes])t&&(t.removeFromParent(),t.geometry.dispose())}lamps(){let t=new sd,n=new fu,r=new U(0,1,0),i=new U,a=new U(1,1,1),o=new U(21,1,21),s=0;for(let c of this.chunks.values())for(let l of c.lamps){if(s>=e.MAX)break;n.setFromAxisAngle(r,Math.atan2(-l.rz,l.rx)),this.posts.setMatrixAt(s,t.compose(i.set(l.x,l.y,l.z),n,a)),this.pools.setMatrixAt(s++,t.compose(i.set(l.x+l.rx*2.4,l.y+.1,l.z+l.rz*2.4),n,o))}this.posts.count=this.pools.count=s,this.posts.instanceMatrix.needsUpdate=this.pools.instanceMatrix.needsUpdate=!0}update(e){this.posts.visible=e<900,this.pools.visible=px.uNight.value>.02;for(let t of this.chunks.values())t.marks&&(t.marks.visible=e<1700)}},aS=256;function oS(e){let t=[],n=[],r=[],i=tr(77),a=new U,o=(e,i,o,s,c,l)=>{let u=new c1(1,l).getAttribute(`position`);for(let l=0;l<u.count;l++){a.fromBufferAttribute(u,l);let d=.82+.36*En(a.x*2.6+e*3+9,a.y*2.6+a.z*2.1+9,5);t.push(e+a.x*s*d,i+a.y*s*c*d,o+a.z*s*d),n.push(a.x,a.y*.8+.35,a.z),r.push(.62+.38*Math.max(0,Math.min(1,(a.y+1)/2+(i-5)*.06)))}};if(e){let e=new r_(.16,.3,3.4,5,1,!0).toNonIndexed(),a=e.getAttribute(`position`),s=e.getAttribute(`normal`);for(let e=0;e<a.count;e++)t.push(a.getX(e),a.getY(e)+1.6,a.getZ(e)),n.push(s.getX(e),s.getY(e),s.getZ(e)),r.push(-1);o(0,5.2,0,2.1,.9,1);for(let e=0;e<7;e++){let t=e*.9+i()*.6;o(Math.cos(t)*(1.5+i()*.7),3.7+i()*2.9,Math.sin(t)*(1.5+i()*.7),1+i()*.6,.75,0)}}else o(0,4.6,0,3,1.05,0);let s=new _m;return s.setAttribute(`position`,new rm(t,3)),s.setAttribute(`normal`,new rm(n,3)),s.setAttribute(`shade`,new rm(r,1)),s}var sS=class{game;group=new df;tiles=new Map;nearGeo=oS(!0);farGeo=oS(!1);mat;built=new gr;frame=0;busy=!0;constructor(e){this.game=e;let t=new b1;t.onBeforeCompile=e=>{vx(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float shade; varying float vS; varying vec3 vP; uniform float uTime;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vS=shade; vP=position+instanceMatrix[3].xyz;
        transformed.xz+=step(0.,shade)*sin(uTime*1.3+instanceMatrix[3].x*.3+position.y)*.035*position.y*.4;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying float vS; varying vec3 vP;${gx}`).replace(`#include <color_fragment>`,`#include <color_fragment>
        if(vS<0.) diffuseColor.rgb=vec3(.16,.115,.075); else { float n=texture2D(uNoise,vP.xy*.13+vP.z*.11).b*.6+texture2D(uNoise,vP.zy*.31).a*.4; diffuseColor.rgb*=vS*(.55+.9*n); }`)},this.mat=t,this.settle()}settle(){this.built=new gr;for(let e of this.game.buildings)this.built.add({owner:e.id,x:e.x,z:e.z,r:Math.hypot(e.w,e.d)/2,y0:0,y1:1})}sync(e,t=!1){t&&this.settle();for(let t of this.tiles.values())e.some(e=>e.x0<t.x+aS&&e.x1>t.x&&e.z0<t.z+aS&&e.z1>t.z)&&(t.dirty=!0);this.busy=!0}plant(e,t,n){let{terrain:r,space:i,standing:a,net:o,structures:s,seed:c,zones:l}=this.game,u=tr((e*73856093^t*19349663^c)>>>0),d=[];for(let n=0;n<400;n++){let n=e+u()*aS,a=t+u()*aS,o=u(),s=.85+u()*.75,f=u(),p=Sr(n,a,c),m=br(n,a),h=r.heightAt(n,a);o>(m>.02?.42*(1-m*.5):p>.56?.95:p>.5?.3:h>24?.24:.045)||h<3.8||h>210||Math.abs(r.heightAt(n+4,a)-h)>2.6||o>.02&&fa(l,n,a)===`farm`||i.hit(n,a,2.6,h-1,h+7)||this.built.hit(n,a,1.4,0,1)||d.push([n,h-.2,a,s,f])}for(let n of o.segs.values()){let r=w[n.type];if(r.kind!==`avenue`)continue;let o=M(n),c=s.get(n.id);if(!(o.minX>e+aS||o.maxX<e||o.minZ>t+aS||o.maxZ<t))for(let s=27,l=0;s<o.length-24;s+=12,l++){let u=N(o,s);if(!(ve(c,s)!==`open`||n.toll&&Math.abs(s-n.toll.at*o.length)<9)){for(let r of[-E(n.type)+.9,E(n.type)-.9]){let o=u.x-u.tz*r,s=u.z+u.tx*r;o>=e&&o<e+aS&&s>=t&&s<t+aS&&!i.hit(o,s,.2,u.y+.5,u.y+7,n.id)&&!a.hit(o,s,.8,u.y+.5,u.y+7)&&d.push([o,u.y,s,.72+l*7%5*.03,.4])}if(r.median){let r=u.x,o=u.z;r>=e&&r<e+aS&&o>=t&&o<t+aS&&!i.hit(r,o,.2,u.y+.5,u.y+4,n.id)&&!a.hit(r,o,.8,u.y+.5,u.y+7)&&d.push([r,u.y-.3,o,.4,.8])}}}}n&&this.drop(n);let f=n=>{let r=new ig(n,this.mat,Math.max(1,d.length)),i=new sd,a=new fu,o=new U(0,1,0),s=new G;return d.forEach(([n,c,l,u,d],f)=>{a.setFromAxisAngle(o,d*17),r.setMatrixAt(f,i.compose(new U(n-e,c,l-t),a,new U(u,u*(.9+d*.35),u))),r.setColorAt(f,s.setHSL(.2+d*.075,.46-d*.1,.15+d*.06))}),r.count=d.length,r.position.set(e,0,t),r.computeBoundingSphere(),this.group.add(r),r},p=f(this.nearGeo),m=f(this.farGeo);return p.castShadow=p.receiveShadow=m.castShadow=!0,{x:e,z:t,near:p,far:m,dirty:!1,used:this.frame}}drop(e){for(let t of[e.near,e.far])t.removeFromParent(),t.dispose()}update(e,t,n,r,i){this.frame++,this.busy=!1;let a=performance.now()+i,o=Math.ceil(n/aS);for(let e of this.tiles.values())e.near.visible=e.far.visible=!1;let s=Math.floor((e.x*.4+t.x*.6)/aS),c=Math.floor((e.z*.4+t.z*.6)/aS);for(let i=0;i<=o;i++)for(let o=-i;o<=i;o++)for(let l=-i;l<=i;l++){if(Math.max(Math.abs(o),Math.abs(l))!==i)continue;let u=(s+o)*aS,d=(c+l)*aS,f=`${u},${d}`;if(Math.hypot(u+aS/2-t.x,d+aS/2-t.z)>n+aS)continue;let p=this.tiles.get(f);if((!p||p.dirty)&&(performance.now()<a?this.tiles.set(f,p=this.plant(u,d,p)):this.busy=!0),!p)continue;p.used=this.frame;let m=Math.hypot(u+aS/2-e.x,d+aS/2-e.z,e.y-p.near.boundingSphere.center.y)<r;p.near.visible=m,p.far.visible=!m}for(let[e,t]of this.tiles)this.frame-t.used>600&&(this.drop(t),this.tiles.delete(e))}},cS={low:{ratio:1,shadow:0,detail:1.3,trees:500,near:160,fine:220,cars:70},medium:{ratio:1.5,shadow:1536,detail:1.9,trees:950,near:300,fine:420,cars:130},high:{ratio:2,shadow:2048,detail:2.4,trees:1500,near:480,fine:800,cars:220}},lS=class{canvas;game;renderer;scene=new bf;env;rig;land;roads;buildings;trees;preview;zones;showZones=!1;standing=0;clock=0;quality=`medium`;scale=1;slow=0;fast=0;patience=12;since=99;fps=60;showTunnels=!1;city=null;holes=new f7;vehicles=new u7;signals=new l5;tolls=new _5;flow=new o5;part=1;running=1;watched=null;lastShadow=``;frames=0;constructor(e,t){this.canvas=e,this.game=t,this.renderer=new gb({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.renderer.toneMapping=4,this.renderer.shadowMap.type=1,this.renderer.shadowMap.autoUpdate=!1,this.env=new hx(this.scene,this.renderer),this.rig=new r5(t.terrain),this.scene.add(this.rig.cam,this.vehicles.group,this.signals.mesh,this.tolls.group,this.flow.group),this.load(t),this.setQuality(`medium`)}load(e){this.game=e,this.zones?.dispose(),this.zones=new m7(e),this.city&&(this.scene.remove(this.city),this.city.traverse(e=>{e instanceof bh&&e.geometry.dispose()})),this.city=new df,this.land=new T7(e.terrain,e),this.roads=new iS(e),this.buildings=new t5(e),this.trees=new sS(e),this.preview=new a9(e.terrain),this.city.add(this.land.group,this.roads.group,this.roads.ghosts,this.buildings.group,this.trees.group,this.preview.group),this.scene.add(this.city),this.holes.set(this.roads.holes),this.rig.setTerrain(e.terrain),e.onChange((t,n)=>{this.game===e&&this.sync(t,n)}),this.lastShadow=``}draftZones(e){this.zones.show(e)}sync(e,t){t===`zones`?(this.zones.show(this.game.zones),this.trees.sync(e)):t===`buildings`?(this.buildings.grow(this.rig.cam.position,cS[this.quality].fine),e.length&&this.trees.sync(e,!0)):(this.land.setRoads(this.game,e),this.roads.sync(),this.holes.refresh(),this.buildings.sync(),this.trees.sync(e),this.lastShadow=``)}setQuality(e){this.quality=e,this.scale=1;let t=cS[e],n=this.env.sun;this.renderer.shadowMap.enabled=t.shadow>0,n.castShadow=t.shadow>0,n.shadow.map?.dispose(),n.shadow.map=null,n.shadow.mapSize.set(t.shadow||512,t.shadow||512),this.scene.traverse(e=>{e instanceof bh&&(e.material.needsUpdate=!0)}),this.lastShadow=``,this.resize()}setTime(e,t=!1){this.env.set(e,t),this.lastShadow=``}resize(){let e=this.canvas.clientWidth||innerWidth,t=this.canvas.clientHeight||innerHeight;this.renderer.setPixelRatio(Math.min(devicePixelRatio,cS[this.quality].ratio)*this.scale),this.renderer.setSize(e,t,!1),this.rig.resize(e,t)}get pixelRatio(){return this.renderer.getPixelRatio()}shadows(){let e=this.env.sun,t=e.shadow.camera,n=this.rig.target,r=Math.min(1500,Math.max(90,this.rig.dist*.85)),i=r*2/e.shadow.mapSize.x,a=Math.max(i*4,r*.08),o=Math.round(n.x/a)*a,s=Math.round(n.z/a)*a,c=1.12**Math.ceil(Math.log(r)/Math.log(1.12)),l=`${o.toFixed(1)},${s.toFixed(1)},${c.toFixed(1)}`;if(!(l!==this.lastShadow||this.env.moving||this.land.busy||this.trees.busy||this.buildings.busy)||this.frames%3&&this.lastShadow!==``)return;this.lastShadow=l;let u=Math.max(0,this.game.terrain.heightAt(o,s)),d=c*2+900;e.target.position.set(o,u,s),e.position.set(o,u,s).addScaledVector(this.sunDir(),c+450),e.target.updateMatrixWorld(),e.updateMatrixWorld(),t.left=t.bottom=-c,t.right=t.top=c,t.near=1,t.far=d,t.updateProjectionMatrix(),e.shadow.normalBias=i*1.6,this.renderer.shadowMap.needsUpdate=!0}dir=new U;sunDir(){return this.dir.copy(this.env.sky.material.uniforms.uSunDir.value)}frame(e,t=!0){this.frames++;let n=cS[this.quality],r=this.rig.update(Math.min(e,.1));this.env.update(Math.min(e,.1),this.rig.dist);let i=this.rig.cam.position,a=r?4:9;this.land.update(i,n.detail,a),this.trees.group.visible=this.rig.dist<2600,this.trees.group.visible&&this.trees.update(i,this.rig.target,Math.min(n.trees*1.8,n.trees+this.rig.dist*.4),n.near,a),this.clock+=Math.min(e,.1)*this.running,this.buildings.update(i,n.fine*this.scale,t?a*.6:50,this.game.now+this.part/10,this.clock),(this.buildings.version!==this.standing||this.buildings.rising&&this.running&&this.frames%50==0)&&(this.standing=this.buildings.version,this.lastShadow=``),this.showZones&&this.zones.reach();let o=+!!this.showZones;if(px.uZoneShow.value+=(o-px.uZoneShow.value)*Math.min(1,e*9),this.roads.update(this.rig.dist),this.roads.ghosts.visible=this.showTunnels,!t)return;let s=this.game.traffic,c=this.rig.metresPerPixel;this.vehicles.update(s,1-this.part,this.rig.cam,this.rig.dist,n.cars),this.signals.update(s.graph,this.rig.dist),this.tolls.update(s,this.rig.dist,e*Math.max(1,this.running))&&(this.lastShadow=``),this.flow.update(s,e,this.rig.dist,c,this.running),this.flow.showRoute(s,this.watched,c),n.shadow&&this.shadows(),this.adapt(e),this.holes.update(this.renderer,this.rig.target.x,this.rig.target.z,this.rig.dist),this.renderer.render(this.scene,this.rig.cam),this.frames===40&&this.renderer.compile(this.scene,this.rig.cam)}adapt(e){e<=0||e>.5||(this.fps+=(1/e-this.fps)*.05,this.land.busy||this.trees.busy||this.buildings.busy||(this.since+=e,this.slow=this.fps<(this.scale>.75?50:29)?this.slow+e:0,this.fast=this.fps>52?this.fast+e:0,this.slow>2.5&&this.scale>.55?(this.since<15&&(this.patience=Math.min(200,this.patience*2)),this.scale=Math.max(.55,this.scale-.12),this.slow=0,this.resize()):this.fast>this.patience&&this.scale<1&&(this.scale=Math.min(1,this.scale+.12),this.fast=0,this.since=0,this.resize())))}settle(e=400){for(let t=0;t<e&&(t<3||this.land.busy||this.trees.busy||this.buildings.busy);t++)this.frame(.016,!1);this.lastShadow=``,this.frame(.016)}pose(){return{...this.rig.goal}}};function uS(e,t,n,r=`normal`,i=null,a=null,o,s,c=new Date){return{app:`city-world`,version:3,savedAt:c.toISOString(),mode:s?.on?`challenge`:`sandbox`,activeCity:1,cities:[{id:1,name:n,origin:{x:0,z:0},seed:t,network:{nextId:e.nextId,nodes:[...e.nodes.values()],segs:[...e.segs.values()]},gateways:[],traffic:{level:r},zones:i&&function(e){return[...e.blocks].sort((e,t)=>e[0]-t[0]).map(([e,t])=>{let n=[];for(let e=0;e<t.length;){let r=1;for(;e+r<t.length&&t[e+r]===t[e];)r++;n.push(`${r}${`.hscwfv`[t[e]]}`),e+=r}return[e,n.join(``)]})}(i),growth:a,...o?.total&&{takings:o},...s?.books&&{money:s.books}}]}}var dS={1:e=>({...e,version:2,cities:Array.isArray(e.cities)?e.cities.map(e=>({...e,traffic:{level:`normal`}})):[]}),2:e=>({...e,version:3,cities:Array.isArray(e.cities)?e.cities.map(e=>({...e,zones:null,growth:null})):[]})},fS=class extends Error{},pS=e=>typeof e==`number`&&Number.isFinite(e),mS=e=>typeof e==`object`&&!!e&&pS(e.x)&&pS(e.z),hS=e=>e===void 0||typeof e==`object`&&!!e&&[`auto`,`giveway`,`signals`,`roundabout`,`merge`].includes(e.kind)&&(e.green===void 0||Array.isArray(e.green)&&e.green.length<12&&e.green.every(e=>pS(e)&&e>=5&&e<=120))&&(e.split===void 0||typeof e.split==`boolean`)&&(e.ban===void 0||Array.isArray(e.ban)&&e.ban.every(e=>typeof e==`string`));function gS(e){var t;let n=e;if(typeof n!=`object`||!n||n.app!==`city-world`||!pS(n.version))throw new fS(`This is not a City World save file.`);if(n.version>3)throw new fS(`This save was made by a newer version of the game.`);for(;n.version<3;){let e=dS[n.version];if(!e)throw new fS(`This save is too old to open.`);n=e(n)}let r=n,i=()=>new fS(`This save file is damaged.`),a=Array.isArray(r.cities)?r.cities.find(e=>e?.id===r.activeCity):void 0;if(!a||!pS(a.seed)||!a.network||!Array.isArray(a.network.nodes)||!Array.isArray(a.network.segs)||!a.traffic||!Object.hasOwn(ci,a.traffic.level))throw i();let o=new Map,s=new Map,c=O().nextId;for(let e of a.network.nodes){if(!e||!pS(e.id)||!mS(e)||!pS(e.y)||!hS(e.ctl))throw i();o.set(e.id,e),c=Math.max(c,e.id+1)}for(let e of a.network.segs){if(!e||!pS(e.id)||e.mode!==`road`||!Object.hasOwn(w,e.type)||!o.has(e.a)||!o.has(e.b)||!Array.isArray(e.c)||e.c.length!==4||!e.c.every(mS)||!Array.isArray(e.ys)||e.ys.length<2||!e.ys.every(pS)||![`auto`,`beam`,`arch`,`cable`].includes(e.bridge)||e.toll!==void 0&&!(e.toll&&pS(e.toll.fee)&&e.toll.fee>0&&e.toll.fee<=5e3&&typeof e.toll.tag==`boolean`&&pS(e.toll.at)&&e.toll.at>0&&e.toll.at<1)||e.own!==void 0&&e.own!==!0||e.keep!==void 0&&!(Array.isArray(e.keep)&&e.keep.every(e=>e&&pS(e.id)&&[`through`,`roof`].includes(e.how))))throw i();s.set(e.id,e),c=Math.max(c,e.id+1)}let l=a.zones===null?null:function(e){if(!Array.isArray(e))return null;let t=new Map;for(let n of e){if(!Array.isArray(n)||!Number.isInteger(n[0])||n[0]<0||n[0]>=576||typeof n[1]!=`string`||!/^(\d{1,4}[.hscwfv])+$/.test(n[1]))return null;let e=new Uint8Array(1024),r=0;for(let t of n[1].matchAll(/(\d+)(.)/g)){let n=Number(t[1]);if(r+n>e.length)return null;e.fill(`.hscwfv`.indexOf(t[2]),r,r+n),r+=n}if(r!==e.length)return null;t.set(n[0],e)}return{blocks:t}}(a.zones);if(a.zones!==null&&!l||a.growth!==null&&!function(e){let t=e;return!!t&&no(t.tick,0,1e12)&&no(t.nextId,1e5,1e12)&&Array.isArray(t.razed)&&t.razed.every(e=>no(e,1,1e5))&&Array.isArray(t.built)&&t.built.length<2e4&&new Set(t.built.map(e=>e?.id)).size===t.built.length&&t.built.every(e=>e&&no(e.id,1e5,t.nextId-1)&&Object.hasOwn(wa,e.kind)&&no(e.x,-4e3,4e3)&&no(e.z,-4e3,4e3)&&no(e.y,-50,1e3)&&no(e.rot,-10,10)&&no(e.w,4,80)&&no(e.d,4,80)&&no(e.h,2,400)&&no(e.seed,0,1)&&(e.until===void 0?e.from===void 0:no(e.from,0,t.tick)&&no(e.until,e.from,t.tick+1e3)))}(a.growth))throw i();let u=a.takings;if(u!==void 0&&!(u&&pS(u.total)&&u.total>=0&&Array.isArray(u.roads)&&u.roads.every(e=>Array.isArray(e)&&e.length===3&&e.every(e=>pS(e)&&e>=0)))||a.money!==void 0&&!((t=a.money)&&[t.earned,t.spent,t.month,t.part,t.swift,t.tolled].every(vo)&&yo(t.now)&&(t.last===null||yo(t.last))&&Array.isArray(t.done)&&t.done.every(e=>typeof e==`string`)))throw i();return{save:r,city:a,network:{nodes:o,segs:s,nextId:c},zones:l}}var _S=`city-world`,vS=`saves`,yS=`current`;async function bS(e,t){let n=await new Promise((e,t)=>{let n=indexedDB.open(_S,1);n.onupgradeneeded=()=>n.result.createObjectStore(vS),n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error)});try{return await new Promise((r,i)=>{let a=n.transaction(vS,e),o=t(a.objectStore(vS));a.oncomplete=()=>r(o.result),a.onerror=a.onabort=()=>i(a.error)})}finally{n.close()}}var xS=e=>bS(`readwrite`,t=>t.put(e,yS));async function SS(){let e=await bS(`readonly`,e=>e.get(yS));if(e===void 0)return null;try{return gS(e)}catch(t){throw await bS(`readwrite`,t=>t.put(e,`damaged-${Date.now()}`)),t}}var CS=e=>[wn(e[0]),wn(e[1]),wn(e[2]),wn(e[3])],wS=class{game;rig;changed;type=`street`;shape=`line`;snapping=!0;merge=!1;canMerge=!1;sel=`m`;plan=null;guide=null;ring=null;edge=!1;st=null;stroke=[];constructor(e,t,n){this.game=e,this.rig=t,this.changed=n}setGame(e){this.game=e,this.cancel()}get active(){return this.st!==null}get hasRoad(){return this.plan!==null}get cross(){return this.st?.cross??`join`}get bridge(){return this.st?.bridge??`auto`}get replaceId(){return this.st?.replace}get replacing(){return this.st?.replace!==void 0}get canBend(){return this.st?.free==null}get isBent(){return this.st?.mid!=null}snapAt(e,t,n,r){if(!this.snapping)return null;let i=this.game.without(this.st?.replace),a=n,o=null;for(let n of i.nodes.values()){let i=this.rig.project(n);if(!i.front||r&&y(n,r)<1)continue;let s=Math.hypot(i.x-e,i.y-t);s<a&&(a=s,o={p:n,snap:{kind:`node`,id:n.id}})}if(o)return o;let s=this.pick(e,t,n*.8,i.segs.values());return!s||r&&y(s.p,r)<1?null:{p:s.p,snap:{kind:`seg`,id:s.seg.id}}}pick(e,t,n,r=this.game.net.segs.values()){let i=null,a=1/0,o=this.rig.metresPerPixel;for(let s of r){let r=M(s),c=r.pts,l=Math.max(n,E(s.type)/o),u=null;for(let n=0;n<c.length;n+=n+2<c.length?2:1){let o={...this.rig.project(c[n]),s:c[n].s};if(u&&u.front&&o.front){let n=o.x-u.x,c=o.y-u.y,d=Math.min(1,Math.max(0,((e-u.x)*n+(t-u.y)*c)/(n*n+c*c||1))),f=Math.hypot(u.x+n*d-e,u.y+c*d-t);if(f<l){let e=u.s+(o.s-u.s)*d,t=N(r,e),n=f/l-t.y*.12;n<a&&(a=n,i={seg:s,p:t,s:e})}}u=o}}return i}directions(e){let t=this.game.without(this.st?.replace);if(e.snap?.kind===`node`)return ie(t,e.snap.id).flatMap(e=>[{x:-e.dx,z:-e.dz},{x:-e.dz,z:e.dx},{x:e.dz,z:-e.dx}]);let n=e.snap&&t.segs.get(e.snap.id);if(!n)return[];let r=M(n),i=N(r,ne(r,e.p).s);return[{x:-i.tz,z:i.tx},{x:i.tz,z:-i.tx}]}end(e,t,n,r,i){let a=this.snapAt(e,t,n,i?.p);if(this.guide=null,a)return this.ring=a.p,{p:{x:a.p.x,z:a.p.z},snap:a.snap,h:0};this.ring=null;let o=null;if(r){let n=this.st?.b&&this.plan?this.handle(this.sel)?.y:void 0;n!==void 0&&(o=this.rig.plane(e,t,n))}if(!(o??=this.rig.ground(e,t)))return null;let s=wn({x:o.x,z:o.z});if(this.edge=s.x!==o.x||s.z!==o.z,i&&this.snapping){let e=y(s,i.p),t=.0045,n=null;for(let r of this.directions(i)){let a=1-((s.x-i.p.x)*r.x+(s.z-i.p.z)*r.z)/(e||1);a<t&&(t=a,n=r)}if(n&&e>15){let t=(e,t)=>Math.abs(t)<1e-9?1/0:(Math.sign(t)*Cn-e)/t,r=Math.max(0,Math.min(e,t(i.p.x,n.x),t(i.p.z,n.z)));s={x:i.p.x+n.x*r,z:i.p.z+n.z*r};let a=this.game.terrain,o=e=>Math.max(0,a.heightAt(e.x,e.z))+1;this.guide={from:{...i.p,y:o(i.p)},to:{x:s.x+n.x*60,y:o(s),z:s.z+n.z*60}}}}return{p:s,h:r}}begin(e,t,n){this.st=null;let r=this.end(e,t,n,0);return r?(this.st={a:r,b:null,mid:null,midH:null,free:null,cross:`join`,bridge:`auto`},this.stroke=[r.p],this.sel=`m`,this.changed(),!0):!1}extend(e,t,n){let r=this.st;if(!r)return;let i=this.end(e,t,n,0,r.a);if(i){if(r.b=i,this.shape===`free`){this.stroke.push(i.p);let e=function(e,t){let n=[];for(let r of e)(!n.length||y(n[n.length-1],r)>t*.5)&&n.push(r);let r=e[e.length-1];if(!r||n.length===0||(n[n.length-1]!==r&&(n.length>1?n[n.length-1]=r:n.push(r)),n.length<2))return[];let i=n;for(let e=0;e<3;e++)i=i.map((e,t)=>t===0||t===i.length-1?e:{x:(i[t-1].x+2*e.x+i[t+1].x)/4,z:(i[t-1].z+2*e.z+i[t+1].z)/4});let a=[],o=i.length-1;return _(i,0,o,g(i,0,Math.min(2,o)),g(i,o,Math.max(0,o-2)),t,a),a}(this.stroke,Math.max(3,this.rig.metresPerPixel*7));r.free=e.length?e:null}this.update()}}drag(e,t,n,r){let i=this.st;if(i?.b){if(this.sel=e,e===`m`){if(i.free)return;let e=this.handle(`m`)?.y??0,r=this.rig.plane(t,n,e);if(this.guide=this.ring=null,!r)return;let a={x:(i.a.p.x+i.b.p.x)/2,z:(i.a.p.z+i.b.p.z)/2};i.mid=y(r,a)<Math.max(2,this.rig.metresPerPixel*9)?a:{x:r.x,z:r.z}}else{let a=i[e],o=e===`a`?i.b:i.a,s=this.end(t,n,r,a.h,o);if(!s)return;if(i.mid){let e=(s.p.x-a.p.x)/2,t=(s.p.z-a.p.z)/2;i.mid={x:i.mid.x+e,z:i.mid.z+t}}if(i.free){let t=e===`a`?0:i.free.length-1,n=i.free[t],r=s.p.x-a.p.x,o=s.p.z-a.p.z,c=e=>({x:e.x+r,z:e.z+o});i.free=i.free.map((r,i)=>i===t?e===`a`?[c(n[0]),c(n[1]),n[2],n[3]]:[n[0],n[1],c(n[2]),c(n[3])]:r)}i[e]=s}this.update()}}release(){this.edge=!1,this.guide=this.ring=null,this.changed()}reshape(e){let t=this.game.without(e.id),n=this.game.terrain,r=M(e),i=(e,r)=>t.nodes.has(e)?{p:{x:r.x,z:r.z},snap:{kind:`node`,id:e},h:0}:{p:{x:r.x,z:r.z},h:Math.round((r.y-fe(n,r.x,r.z))*10)/10};this.type=e.type;let a=N(r,r.length/2),o=a.y-fe(n,a.x,a.z);this.st={a:i(e.a,r.pts[0]),b:i(e.b,r.pts[r.pts.length-1]),mid:null,midH:Math.abs(o)>2?Math.round(o*10)/10:null,free:[e.c],cross:`join`,bridge:e.bridge,replace:e.id,meet:e.keep?.some(e=>e.how===`roof`)?`roof`:e.keep?.length?`through`:`clear`},this.sel=`m`,this.update();let s=this.plan,c=s?s.crossings.map(e=>ar(s.path,e.s).y-e.y):[];c.length&&(c.every(e=>e>2.5)||c.every(e=>e<-2.5))&&(this.st.cross=c[0]>0?`over`:`under`,this.update())}curves(){let e=this.st,t=e.a.p,n=e.b.p;if(e.free)return e.free.map(CS);if(e.mid)return[CS(m(t,n,e.mid))];let r=this.game.without(e.replace),i=e=>{if(e.snap?.kind!==`node`)return null;let t=ie(r,e.snap.id);return t.length===1?{x:-t[0].dx,z:-t[0].dz}:null},a=this.snapping?i(e.a):null,o=this.snapping?i(e.b):null,s=a&&h(t,a,n);if(s)return[CS(s)];let c=o&&h(n,o,t);return c?[CS([c[3],c[2],c[1],c[0]])]:[p(t,n)]}update(){let e=this.st;if(!e?.b||y(e.a.p,e.b.p)<.5)this.plan=null;else{let t=e=>({h:e.h,...e.snap?{snap:e.snap}:{}}),n={type:this.type,bridge:e.bridge,curves:this.curves(),start:t(e.a),end:t(e.b),midH:e.midH,cross:e.cross,...e.meet&&{meet:e.meet}};this.plan=this.game.plan(n,e.replace)}this.canMerge=!!this.plan&&this.game.canMerge(this.plan,e?.replace),this.changed()}simplify(){let e=this.st,t=this.handle(`m`);e?.b&&t&&(e.mid={x:t.x,z:t.z},e.free=null,this.update())}straighten(){let e=this.st;e?.b&&(e.free=null,e.mid={x:(e.a.p.x+e.b.p.x)/2,z:(e.a.p.z+e.b.p.z)/2},this.update())}joined(e){return e!==`m`&&!!this.st?.[e]?.snap}height(e=this.sel){let t=this.st,n=this.handle(e);return!t||!n?0:(e===`m`?t.midH!==null:!this.joined(e))?e===`m`?t.midH:t[e].h:n.y-fe(this.game.terrain,n.x,n.z)}get midAuto(){return this.st?.midH==null}setHeight(e,t=this.sel){let n=this.st;n?.b&&Number.isFinite(e)&&(e=Math.round(e*10)/10,t===`m`?n.midH=e:n[t]={p:n[t].p,h:e},this.update())}clearMid(){this.st&&(this.st.midH=null,this.update())}setCross(e){this.st&&(this.st.cross=e,e!==`join`&&(this.st.midH=null),this.update())}setMeet(e){let t=this.st,n=e=>e===void 0||e===`clear`||e===`through`;t&&(n(e)?n(t.meet)||(t.cross=`join`):(t.midH=null,t.cross=e===`under`?`under`:`over`),t.meet=e,this.update())}setBridge(e){this.st&&(this.st.bridge=e,this.update())}setType(e){this.type=e,this.st&&this.update()}handle(e){let t=this.plan?.path;if(!t){let t=this.st?.a;return t&&e===`a`?{x:t.p.x,y:t.snap?.kind===`node`?this.game.net.nodes.get(t.snap.id)?.y??0:fe(this.game.terrain,t.p.x,t.p.z),z:t.p.z}:null}return e===`a`?t.pts[0]:e===`b`?t.pts[t.pts.length-1]:ar(t,t.length/2)}build(){if(!this.plan?.ok)return!1;let e=this.plan,t=this.st?.replace;return this.game.can(this.game.priceOf(e,t))?(this.cancel(),this.game.build(e,t,this.merge)):!1}cancel(){this.st=null,this.edge=!1,this.plan=null,this.guide=this.ring=null,this.stroke=[],this.changed()}},TS=(e,t)=>[e,[e[0]+(t[0]-e[0])/3,e[1]+(t[1]-e[1])/3],[e[0]+(t[0]-e[0])*2/3,e[1]+(t[1]-e[1])*2/3],t],ES=(e,t)=>({...e,pts:e.pts.map(([e,n])=>{for(let r=0;r<t;r++)[e,n]=[-n,e];return[e,n]})}),eC=[{type:`ramp`,pts:[[-210,0],[-130,-48],[-95,-82],[0,-82]]},{type:`ramp`,pts:[[0,-82],[95,-82],[130,-48],[210,0]]},{type:`ramp`,pts:[[210,0],[130,48],[95,82],[0,82]]},{type:`ramp`,pts:[[0,82],[-95,82],[-130,48],[-210,0]]}],tC=37*Math.PI/180,nC=46*Math.cos(tC),rC={type:`ramp`,pts:function(e,t,n,r,i,a){let o=[],s=(i-r)/a,c=4/3*Math.tan(s/4)*n;for(let i=0;i<a;i++){let a=r+s*i,l=a+s,u=[e+Math.cos(a)*n,t+Math.sin(a)*n],d=[e+Math.cos(l)*n,t+Math.sin(l)*n];i||o.push([u[0],u[1]]),o.push([u[0]-Math.sin(a)*c,u[1]+Math.cos(a)*c],[d[0]+Math.sin(l)*c,d[1]-Math.cos(l)*c],[d[0],d[1]])}return o}(nC,-nC,46,Math.PI/2-tC,-Math.PI+tC,4)},iC={type:`ramp`,pts:[[-230,0],[-145,-56],[-56,-145],[0,-230]]},aC=[0,180,90,270],oC=[{id:`tee`,name:`T-junction`,hint:`A side street joins a main one`,arms:{type:`street`,length:70,at:[0,180,90]}},{id:`cross`,name:`Crossroads`,hint:`Four streets, the side ones give way`,arms:{type:`street`,length:70,at:aC},control:{kind:`giveway`}},{id:`signals`,name:`Signals`,hint:`Two avenues with traffic signals`,arms:{type:`avenue`,length:100,at:aC},control:{kind:`signals`}},{id:`ring`,name:`Roundabout`,hint:`Four streets round a garden island`,arms:{type:`street`,length:85,at:aC},control:{kind:`roundabout`}},{id:`bigring`,name:`Big circle`,hint:`Four avenues round a large island`,arms:{type:`avenue`,length:120,at:aC},control:{kind:`roundabout`}},{id:`five`,name:`Five-way`,hint:`Five streets round one circle`,arms:{type:`street`,length:90,at:[0,72,144,216,288]},control:{kind:`roundabout`}},{id:`exit`,name:`Highway exit`,hint:`An avenue over a highway, with four ramps`,roads:[{type:`highway`,pts:TS([-330,0],[330,0]),base:!0},{type:`avenue`,pts:TS([0,-260],[0,260]),cross:`over`},...eC],signals:[[0,-82],[0,82]]},{id:`clover`,name:`Cloverleaf`,hint:`Two highways, every turn without stopping`,roads:[{type:`highway`,pts:TS([-340,0],[340,0]),base:!0},{type:`highway`,pts:TS([0,-340],[0,340]),cross:`over`},...[0,1,2,3].map(e=>ES(iC,e)),...[0,1,2,3].map(e=>ES(rC,e))]}],sC=(e,t)=>Math.abs((e-t+Math.PI*3)%(Math.PI*2)-Math.PI),cC=(e,t,n)=>{let r=n,i=null;for(let n of e.nodes.values()){let e=Math.hypot(n.x-t.x,n.z-t.z);e<r&&(r=e,i=n.id)}return i};function lC(e,t,n,r){let i=null;for(let a of e.segs.values()){if(r&&T(a.type)!==r)continue;let e=M(a);if(t.x<e.minX-n||t.x>e.maxX+n||t.z<e.minZ-n||t.z>e.maxZ+n)continue;let o=ne(e,t);o.d<(i?.d??n)&&(i={id:a.id,...o})}return i}function uC(e,t,n,r,i,a=!0){let o=e,s=r.x,c=r.z,l=i,u=`land`,d=null,f=0,p=[],m=([e,t])=>({x:s+Math.cos(l)*e-Math.sin(l)*t,z:c+Math.sin(l)*e+Math.cos(l)*t}),h=(e,n,r,i,a)=>{let s=ur(o,t,{type:e,bridge:`auto`,curves:n,start:{h:0,...i&&{snap:i}},end:{h:0,...a&&{snap:a}},midH:null,cross:r});return p.push(s),f+=s.cost,s.ok?(o=pr(o,s,!0),!0):(d??=s.issues.find(e=>e.level===`block`).text,!1)},g=(t,n)=>{let r=n,i=null;for(let n of e.nodes.values()){let e=Math.hypot(n.x-t.x,n.z-t.z);e<r&&o.nodes.has(n.id)&&ie(o,n.id).length===1&&(r=e,i=n.id)}return i};if(n.arms){let e=null,t=null,f=[];if(a&&(e=cC(o,r,26))!==null){let t=o.nodes.get(e);s=t.x,c=t.z,u=`junction`,f=ie(o,e).map(e=>Math.atan2(e.dz,e.dx))}else if(a&&(t=lC(o,r,24))){let e=N(M(o.segs.get(t.id)),t.s);s=e.x,c=e.z,u=`road`,f=[Math.atan2(e.tz,e.tx),Math.atan2(-e.tz,-e.tx)]}let m=n.arms.at.map(e=>e*Math.PI/180);if(f.length){let e=1/0,t=f.flatMap(e=>m.map(t=>e-t)),n=e=>f.filter(t=>!m.some(n=>sC(n+e,t)<.45)).length;for(let r of t){let t=sC(r,i)+n(r)*4;t<e&&(e=t,l=r)}}let _=e===null?t?{kind:`seg`,id:t.id}:void 0:{kind:`node`,id:e},v={x:s,z:c};for(let t of m){if(f.some(e=>sC(e,t+l)<.7))continue;let r={x:Math.cos(t+l),z:Math.sin(t+l)},i=n.arms.length,u={x:s+r.x*i,z:c+r.z*i},d=a?g(u,38):null,p=d!==null&&d!==e?o.nodes.get(d):null,m=p??u,y=Math.hypot(m.x-s,m.z-c)/3,b=p?ie(o,p.id)[0]:null;if(!h(n.arms.type,[[v,{x:s+r.x*y,z:c+r.z*y},b?{x:m.x-b.dx*y,z:m.z-b.dz*y}:{x:m.x-r.x*y,z:m.z-r.z*y},{x:m.x,z:m.z}]],`join`,_,p?{kind:`node`,id:p.id}:void 0))continue;let x=cC(o,v,12);x!==null&&(_={kind:`node`,id:x})}let y=cC(o,v,12);if(y!==null&&n.control&&!d){o=de(o,y,n.control);let e=o.nodes.get(y),t=_t(o,e);if(n.control.kind===`roundabout`&&!t.ring){let n=ht(o,e,t.arms);d=`why`in n?n.why:`A roundabout does not fit here.`}}d||p.length||n.control||(d=`These roads already meet here.`)}else{let e=a?lC(o,r,60,`highway`):null;if(e){let t=N(M(o.segs.get(e.id)),e.s),n=Math.atan2(t.tz,t.tx);s=t.x,c=t.z,u=`road`,l=sC(n,i)<Math.PI/2?n:n+Math.PI}for(let t of n.roads){if(e&&t.base)continue;let n=t.pts.map(m),r=n.length-1,i=t.type===`ramp`,s=e=>{if(!i){let t=a?g(n[e],60):null;return t===null?void 0:(n[e]={...o.nodes.get(t)},{kind:`node`,id:t})}let t=cC(o,n[e],14);if(t!==null)return n[e]={...o.nodes.get(t)},{kind:`node`,id:t};let r=lC(o,n[e],30);if(!r){d??=`The highway here is too short or bends too much for this.`;return}let s=N(M(o.segs.get(r.id)),r.s);return n[e]={x:s.x,z:s.z},{kind:`seg`,id:r.id}},c=s(0),l=s(r),u=[];for(let e=0;e<r;e+=3)u.push([n[e],n[e+1],n[e+2],n[e+3]].map(e=>({x:e.x,z:e.z})));h(t.type,u,t.cross??`join`,c,l)}if(!d)for(let e of n.signals??[]){let t=cC(o,m(e),12);t!==null&&(o=de(o,t,{kind:`signals`}))}}return{spec:n,x:s,z:c,rot:l,ok:d===null,why:d,cost:f,roads:p,net:o,on:u}}function $(e,t={},...n){let r=document.createElement(e);for(let[e,n]of Object.entries(t))typeof n==`function`?r.addEventListener(e,n):typeof n==`boolean`?e.startsWith(`aria-`)?r.setAttribute(e,String(n)):r.toggleAttribute(e,n):r.setAttribute(e,n);return r.append(...n.filter(e=>e!=null)),r}var dC=(e,t=22)=>{let n=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);return n.setAttribute(`viewBox`,`0 0 24 24`),n.setAttribute(`width`,String(t)),n.setAttribute(`height`,String(t)),n.setAttribute(`aria-hidden`,`true`),n.innerHTML=`<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${e}</g>`,n},fC={look:`<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>`,road:`<path d="M8 3 4 21M16 3l4 18M12 4v3M12 11v3M12 18v3"/>`,zone:`<path d="M4 20V10l5-4 5 4v10zM14 20V4h6v16zM2 20h20M8 20v-4h2v4M17 8v.01M17 12v.01M17 16v.01"/>`,bin:`<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>`,undo:`<path d="M8 5 4 9l4 4M4 9h9a6 6 0 0 1 0 12h-3"/>`,redo:`<path d="m16 5 4 4-4 4M20 9h-9a6 6 0 0 0 0 12h3"/>`,flow:`<path d="M4 18c5 0 5-12 10-12h6M17 3l3 3-3 3M4 12h3M13 18h7"/>`,pause:`<path d="M8 5v14M16 5v14"/>`,left:`<path d="M4 4v5h5M4.600 9A8 8 0 1 1 4 13"/>`,right:`<path d="M20 4v5h-5M19.400 9A8 8 0 1 0 20 13"/>`,menu:`<path d="M4 7h16M4 12h16M4 17h16"/>`,day:`<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>`,evening:`<path d="M3 18h18M6 14a6 6 0 0 1 12 0M12 4v2M4.5 8 6 9.2M19.5 8 18 9.2M7 21.5h10"/>`,night:`<path d="M19 14.5A8 8 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500Z"/>`},pC=new Intl.NumberFormat(`en-IN`,{style:`currency`,currency:`INR`,notation:`compact`,maximumFractionDigits:1}),mC=e=>pC.format(e),hC=[10,20,30,40,50,60,80,100,150,200,300,500],gC=e=>e>=1e3?`${(e/1e3).toFixed(2)} km`:`${Math.round(e)} m`,_C=[[`clear`,`Clear`],[`through`,`Through`],[`roof`,`On roof`],[`over`,`Over`],[`under`,`Under`]],vC=Object.values(w).filter(e=>e.id===e.kind);function yC(e){let t=E(e.id)*2.1*1.3,n=e.carriage/2*2.1*1.3,r=(e,t,n=`#fff`)=>`<path d="M0 ${15+e}H72" stroke="${n}" stroke-width="1.300" stroke-dasharray="${t}"/>`,i=`<rect y="${15-t/2}" width="72" height="${t}" fill="${e.footpath?`#b9b2a6`:`#7d7358`}"/><rect y="${15-n/2}" width="72" height="${n}" fill="${e.id===`lane`?`#77716a`:`#4b5155`}"/>`;e.id===`street`&&(i+=r(0,`7 5`)),e.id===`oneway`&&(i+=r(0,`5 6`)+`<path d="M46 12l5 3-5 3z" fill="#fff"/>`),e.id===`avenue`&&(i+=`<rect y="13.5" width="72" height="3" fill="#6f9448"/>`+r(-n/4-.5,`5 6`)+r(n/4+.5,`5 6`)),e.id===`highway`&&(i+=r(-1.2,``,`#eebc4a`)+r(1.2,``,`#eebc4a`)+r(-n/4-1,`6 6`)+r(n/4+1,`6 6`)),e.id===`ramp`&&(i+=`<path d="M28 15h12m-4-3 4 3-4 3" fill="none" stroke="#fff" stroke-width="1.500"/>`);let a=$(`span`,{class:`cut`});return a.innerHTML=`<svg width="61.92" height="30" viewBox="0 0 72 30" preserveAspectRatio="xMidYMid slice" style="border-radius:6px" aria-hidden="true">${i}</svg>`,a}var bC={homes:`<path d="M14 27V17l9-7 9 7v10zM40 27V19l7-5 7 5v8z"/><path d="M21 27v-6h4v6" fill="#14282e"/>`,shops:`<path d="M10 27V13h22v14zM38 27V6h18v21z"/><path d="M9 13h24l-2 5H11zM42 11h10M42 16h10M42 21h10" fill="#14282e" stroke="#14282e" stroke-width="1.500"/>`,core:`<path d="M14 27V12h9v15zM27 27V5l6-3 6 3v22zM43 27V9h11v18z"/><path d="M33 7v17M17 16v8M48 13v11" stroke="#14282e" stroke-width="1.800"/>`,works:`<path d="M10 27V16l10-6v6l10-6v6l10-6v17zM45 27V4h5v23z"/>`,farm:`<path d="M10 27V16l8-7 8 7v11zM30 27v-9a4 4 0 0 1 8 0v9z"/><path d="M43 27c0-9 1-12 3-15M50 27c0-9 1-12 3-15M57 27c0-9 1-12 3-15" fill="none" stroke-width="2.500"/>`,village:`<path d="M8 27v-7l6-5 6 5v7zM25 27v-9l7-6 7 6v9zM45 27v-7l6-5 6 5v7z"/>`,none:`<path d="M26 8l18 15M44 8L26 23" stroke="#f0f5f2" stroke-width="3"/>`},xC=e=>{let t=$(`span`,{class:`cut`});return t.innerHTML=`<svg width="62" height="30" viewBox="0 0 66 30" aria-hidden="true"><rect width="66" height="30" rx="6" fill="${e?p7[aa.indexOf(e)]:`#45626a`}"/><g fill="#fff" stroke="#fff" stroke-width=".6" stroke-linejoin="round">${bC[e??`none`]}</g></svg>`,t},SC={homes:`Houses, then flats where work and shops are close`,shops:`Shops, then offices where many people can reach them`,core:`Towers, only where the roads are excellent`,works:`Workshops, then factories. They send out trucks`,farm:`Fields, barns and grain stores. Tractors are slow`,village:`Houses and small shops. Grows into a town when well connected`},CC={house:`House`,shop:`Shop`,flats:`Flats`,office:`Office`,tower:`Tower`,shed:`Workshop`,barn:`Farm`},wC={people:`People`,jobs:`Work`,shops:`Shops`,goods:`Goods`},TC=class{app;root=document.getElementById(`ui`);panel=$(`section`,{class:`panel hit`,"aria-live":`polite`});bar={};rail;val;wheel;ticks=$(`i`);knobs;ring=$(`div`,{class:`ring`});guide;lens=$(`canvas`,{class:`lens`,width:`264`,height:`264`});toastEl=$(`div`,{class:`toast`,role:`status`,hidden:!0});nameEl=$(`b`);infoEl=$(`span`);needle;flatBtn;timeBtn;speeds;flowBtn;gaveUp;purse=$(`button`,{class:`purse`,hidden:!0,click:()=>this.app.showBudget(!this.app.budget)});tags=Array.from({length:8},()=>$(`div`,{class:`tag`,hidden:!0}));pin=$(`div`,{class:`pin`,hidden:!0},$(`i`));live=null;tick=0;fromArm=0;turnsOpen=!1;key=``;toastT=0;turn=0;menu=$(`dialog`,{"aria-label":`Menu`});ask=$(`dialog`,{"aria-label":`Height`});constructor(e){this.app=e;let t=(e,t,n,r)=>this.bar[e]=$(`button`,{click:r,"aria-label":t},dC(n),t),n=$(`nav`,{class:`bar hit`,"aria-label":`Tools`},t(`look`,`Explore`,fC.look,()=>e.setMode(`look`)),t(`road`,`Roads`,fC.road,()=>e.setMode(`road`)),t(`zone`,`Zones`,fC.zone,()=>e.setMode(`zone`)),t(`kill`,`Demolish`,fC.bin,()=>e.setMode(`kill`)),$(`span`,{class:`gap`}),t(`undo`,`Undo`,fC.undo,()=>e.undo()),t(`redo`,`Redo`,fC.redo,()=>e.redo()));this.needle=dC(`<path d="M12 3l4 9H8z" fill="#ff7a68" stroke="none"/><path d="M12 21l4-9H8z" fill="currentColor" stroke="none"/>`,28);let r=$(`button`,{class:`compass`,"aria-label":`Compass. Tap for north, drag to turn and tilt`},this.needle);this.dragCompass(r),this.flatBtn=$(`button`,{"aria-label":`Straight-down view`,click:()=>e.toggleFlat()},`2D`),this.timeBtn=$(`button`,{"aria-label":`Change time of day`,click:()=>e.nextTime()});let i=$(`div`,{class:`top`},$(`button`,{"aria-label":`Menu`,click:()=>this.openMenu()},dC(fC.menu)),r,this.flatBtn,this.timeBtn,this.flowBtn=$(`button`,{"aria-label":`Traffic view`,click:()=>e.toggleOverlay()},dC(fC.flow)));this.speeds=[0,1,2,4].map(t=>$(`button`,{"aria-label":t?`Speed ${t} times`:`Pause`,click:()=>e.setSpeed(t)},t?`${t}×`:dC(fC.pause,18))),this.gaveUp=$(`button`,{class:`gave`,hidden:!0,click:()=>e.showFailure()}),this.wheel=$(`div`,{class:`wheel hit`,role:`slider`,tabindex:`0`,"aria-label":`Height above ground`,"aria-orientation":`vertical`},this.ticks),this.val=$(`button`,{class:`val`,"aria-label":`Type an exact height`,click:()=>this.askHeight()}),this.rail=$(`div`,{class:`rail`},this.wheel,this.val),this.dragWheel(),this.knobs={a:$(`div`,{class:`knob`}),m:$(`div`,{class:`knob mid`}),b:$(`div`,{class:`knob`})},this.guide=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`),this.guide.setAttribute(`class`,`guide`),this.guide.innerHTML=`<line stroke="#35c9b6" stroke-width="2.500" stroke-dasharray="8 6"/>`,this.root.append(this.guide,this.ring,this.knobs.a,this.knobs.b,this.knobs.m,...this.tags,this.pin,$(`div`,{class:`place`},this.nameEl,this.infoEl,this.purse,$(`div`,{class:`speed`,role:`group`,"aria-label":`Game speed`},...this.speeds),this.gaveUp),i,this.rail,$(`div`,{class:`dock`},this.panel,n),this.lens,this.toastEl,this.menu,this.ask),this.lens.hidden=!0,this.menu.addEventListener(`click`,e=>{e.target===this.menu&&this.menu.close()})}toast(e,t=3200){this.toastEl.textContent=e,this.toastEl.hidden=!1,clearTimeout(this.toastT),this.toastT=window.setTimeout(()=>{this.toastEl.hidden=!0},t)}dragCompass(e){let t=0,n=0,r=!1,i=!1;e.addEventListener(`pointerdown`,a=>{i=!0,r=!1,t=a.clientX,n=a.clientY,e.setPointerCapture(a.pointerId)}),e.addEventListener(`pointermove`,e=>{if(!i)return;let a=e.clientX-t,o=e.clientY-n;!r&&Math.hypot(a,o)<6||(r=!0,this.app.view.rig.turn(-a*.01,o*.008),t=e.clientX,n=e.clientY)}),e.addEventListener(`pointerup`,()=>{i=!1}),e.addEventListener(`click`,()=>{r||this.app.north(),r=!1})}dragWheel(){let e=this.wheel,t=this.app.draw,n=0,r=0,i=!1;e.addEventListener(`pointerdown`,a=>{i=!0,n=a.clientY,r=t.height(),e.setPointerCapture(a.pointerId)}),e.addEventListener(`pointermove`,e=>{if(!i)return;let a=n-e.clientY;n=e.clientY,r+=a*(.12+Math.min(1.6,Math.abs(a)*.035)),this.turn+=a,t.setHeight(Math.abs(r)<.6?0:Math.round(r*2)/2)});let a=()=>{i=!1};e.addEventListener(`pointerup`,a),e.addEventListener(`pointercancel`,a),e.addEventListener(`keydown`,e=>{let n={ArrowUp:1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];n&&(e.preventDefault(),t.setHeight(Math.round(t.height())+n))})}askHeight(){let e=this.app.draw,t=$(`input`,{type:`text`,inputmode:`text`,value:String(Math.round(e.height()*10)/10),"aria-label":`Height in metres`}),n=()=>{let n=Number(t.value.replace(`−`,`-`));t.value.trim()&&Number.isFinite(n)?(e.setHeight(n),this.ask.close()):this.toast(`Type a number, such as 12 or -8.`)};this.ask.replaceChildren($(`form`,{class:`stack`,submit:e=>{e.preventDefault(),n()}},$(`h2`,{},`Height above ground, in metres`),$(`p`,{},`Any height works. Use a minus sign to go underground.`),t,$(`div`,{class:`row`},$(`button`,{type:`button`,class:`no`,click:()=>this.ask.close()},`Cancel`),$(`button`,{type:`submit`,class:`go`},`Set height`)))),this.ask.showModal(),t.select()}openMenu(){let e=this.app,t=this.menu,n=()=>t.close(),r=(t,n)=>$(`button`,{"aria-pressed":e.view.quality===t,click:()=>{e.setQuality(t),this.openMenu()}},n),i=$(`input`,{type:`file`,accept:`.json,application/json`,hidden:!0,change:()=>{let t=i.files?.[0];t&&(n(),e.importFile(t))}}),a=!1,o=$(`button`,{class:`chip`,click:()=>{a?(n(),e.newCity()):(a=!0,o.textContent=`Tap again to replace this city`)}},`New city`),s=$(`input`,{type:`text`,value:e.name,maxlength:`30`,"aria-label":`City name`,change:()=>e.rename(s.value)});t.replaceChildren($(`div`,{class:`stack`},$(`div`,{class:`row`},$(`h2`,{},`City World`),$(`button`,{class:`no`,click:n},`Close`)),s,this.choices(`Play`,[[`sandbox`,`Sandbox`],[`challenge`,`Challenge`]],e.game.money.on?`challenge`:`sandbox`,t=>{e.setChallenge(t===`challenge`),this.openMenu()}),$(`div`,{class:`note`},e.game.money.on?`The city has a budget: roads cost money, and trips, taxes and tolls bring it in. Goals pay a prize.`:`Everything is free. Costs are shown only so you know them.`),$(`div`,{class:`row`},$(`span`,{class:`label`},`Picture quality`),$(`div`,{class:`seg`},r(`low`,`Low`),r(`medium`,`Medium`),r(`high`,`High`))),$(`button`,{class:`chip`,"aria-pressed":e.showFps,click:()=>{e.showFps=!e.showFps,n()}},e.showFps?`Hide frame rate`:`Show frame rate`),$(`button`,{class:`chip`,click:()=>{n(),e.exportFile()}},`Save a copy to a file`),$(`button`,{class:`chip`,click:()=>i.click()},`Open a saved file`),i,$(`button`,{class:`chip`,click:()=>{e.clearRoads(),n()}},`Remove all roads (can be undone)`),o,$(`dl`,{class:`help`},...[[`Move`,`One finger in Explore, two while drawing`],[`Zoom, turn`,`Pinch and twist with two fingers`],[`Tilt`,`In Explore, slide two fingers up or down. Or drag the compass`],[`Draw`,`Choose Roads, then drag. Pull the middle handle to curve`],[`Height`,`Tap a handle, then use the wheel or a height button`],[`Edit`,`In Explore, tap a road to change its type, curve, ends or height`],[`Zones`,`Choose Zones, pick a kind, then paint beside a road. Better roads bring bigger buildings`],[`Buildings`,`In Explore, tap one to see what it lacks`],[`Auto-join`,`When on, a new road joins roads and junctions near its ends`]].flatMap(([e,t])=>[$(`dt`,{},e),$(`dd`,{},t)])))),t.open||t.showModal()}choices(e,t,n,r){return $(`div`,{class:`row`},$(`span`,{class:`label`},e),$(`div`,{class:`seg`,role:`group`,"aria-label":e},...t.map(([e,t])=>$(`button`,{"aria-pressed":e===n,click:()=>r(e)},t))))}refresh(){let e=this.app,t=e.draw,n=t.plan,r=e.selected;for(let[t,n]of Object.entries(this.bar))t!==`undo`&&t!==`redo`&&n.setAttribute(`aria-pressed`,String(e.mode===t));this.bar.undo.disabled=!e.game.canUndo&&!t.active,this.bar.redo.disabled=!e.game.canRedo,this.flatBtn.setAttribute(`aria-pressed`,String(e.view.rig.flat)),this.timeBtn.replaceChildren(dC(fC[e.view.env.time])),this.nameEl.textContent=e.name,this.speeds.forEach((t,n)=>t.setAttribute(`aria-pressed`,String(e.speed===[0,1,2,4][n]))),this.flowBtn.setAttribute(`aria-pressed`,String(e.overlay));let i=e.junction===null?null:e.game.net.nodes.get(e.junction),a=n?.issues.find(e=>e.level===`block`)??n?.issues[0],o=JSON.stringify([e.mode,t.type,t.shape,t.snapping,t.merge,t.canMerge,t.active,t.sel,t.cross,t.bridge,t.midAuto,t.isBent,t.canBend,e.shelf,e.piece&&[e.piece.spec.id,e.piece.why,e.piece.on,e.piece.roads.length,Math.round(e.piece.cost/1e5)],n&&[n.length.toFixed(0),n.cost.toFixed(0),n.minRadius.toFixed(0),n.maxSlope.toFixed(3),a?.text,n.crossings.length,n.structure.some(e=>e.kind===`bridge`),e.lost,n.meet,n.choices,n.met.map(e=>e.how)],r.map(e=>[e.id,e.bridge,e.type,e.toll]),i&&[i.id,i.ctl,this.fromArm,this.turnsOpen,e.arms(i.id)?.arms.map(e=>e.arm.seg.id)],e.watched?.id,e.looked,e.looked!==null&&e.game.building(e.looked)?.until,e.zone,e.brush,e.following,e.overlay,e.level,e.budget,e.game.money.on&&[e.game.money.done.size,n&&e.game.can(e.game.priceOf(n,t.replaceId)),e.piece&&e.game.can(e.piece.cost)]]);if(o===this.key)return;this.key=o,this.panel.hidden=!1,this.live=null;let s=e.looked===null?void 0:e.game.building(e.looked);e.mode===`zone`?this.panel.replaceChildren(...this.zoneRows()):e.mode===`road`?this.panel.replaceChildren(...e.shelf?this.shelfRows().filter(e=>e!==null):n?this.draftRows():this.typeRows()):r.length?this.panel.replaceChildren(...this.pickedRows()):e.watched?this.panel.replaceChildren(...this.vehicleRows(e.watched)):s?this.panel.replaceChildren(...this.buildingRows(s)):i&&e.arms(i.id)?this.panel.replaceChildren(...this.junctionRows(i.id)):e.budget&&e.game.money.on?this.panel.replaceChildren(...this.budgetRows()):e.overlay&&e.mode===`look`?this.panel.replaceChildren(...this.trafficRows()):e.mode===`kill`?this.panel.replaceChildren($(`div`,{class:`note`},`Tap the roads you want to demolish.`)):this.panel.hidden=!0,this.live?.()}typeRows(){let e=this.app,t=e.draw,n=$(`div`,{class:`types`,role:`group`,"aria-label":`Road type`},...vC.map(n=>$(`button`,{"aria-pressed":n.id===T(t.type),"aria-label":`${n.name}. ${n.hint}`,click:()=>{n.id!==T(t.type)&&t.setType(n.id),e.ui.refresh()}},yC(n),n.name))),r=this.panel.querySelector(`.types`)?.scrollLeft??0;requestAnimationFrame(()=>{n.scrollLeft=r});let i=this.laneRow([t.type],n=>{t.setType(n),e.ui.refresh()});return[n,...i?[i]:[],this.styleRow(),$(`div`,{class:`note`},t.active?`Now tap or drag to where the road should end.`:`${w[t.type].hint}. Drag on the map to draw.`)]}laneRow(e,t){let n=(e=>Object.values(w).filter(t=>t.kind===T(e)))(e[0]);return n.length<2||e.some(t=>T(t)!==T(e[0]))?null:$(`div`,{class:`row`},$(`span`,{class:`label`},`Lanes`),$(`div`,{class:`seg`,role:`group`,"aria-label":`Lanes`},...n.map(n=>$(`button`,{"aria-pressed":e.every(e=>e===n.id),"aria-label":`${n.lanes} lanes`,click:()=>t(n.id)},String(n.lanes)))))}styleRow(){let e=this.app,t=e.draw,n=(e,t,n)=>$(`button`,{"aria-pressed":e,click:()=>{n(),this.refresh()}},t);return $(`div`,{class:`row`},$(`div`,{class:`seg`,role:`group`,"aria-label":`Drawing style`},n(!e.shelf&&t.shape===`line`,`Line`,()=>{e.setShelf(!1),t.shape=`line`}),n(!e.shelf&&t.shape===`free`,`Freehand`,()=>{e.setShelf(!1),t.shape=`free`}),n(e.shelf,`Intersections`,()=>e.setShelf(!0))),$(`button`,{class:`chip`,"aria-pressed":t.snapping,click:()=>e.setSnapping(!t.snapping)},t.snapping?`Auto-join on`:`Auto-join off`))}shelfRows(){let e=this.app,t=e.piece,n=$(`div`,{class:`types`,role:`group`,"aria-label":`Intersections`},...oC.map(n=>$(`button`,{"aria-pressed":t?.spec===n,"aria-label":`${n.name}. ${n.hint}`,click:()=>e.pickPiece(n)},function(e){let t=e=>e===`highway`?`#eebc4a`:e===`ramp`?`#8fd8cd`:`#dfe5e6`,n=e=>e===`highway`||e===`avenue`?5:e===`ramp`?1.8:3.4,r=``;if(e.arms){for(let i of e.arms.at){let a=i*Math.PI/180;r+=`<path d="M30 17l${Math.cos(a)*22} ${Math.sin(a)*16}" stroke="${t(e.arms.type)}" stroke-width="${n(e.arms.type)}"/>`}if(e.control?.kind===`roundabout`){let t=e.arms.type===`avenue`?8.5:7;r+=`<circle cx="30" cy="17" r="${t}" fill="#6f9448" stroke="#dfe5e6" stroke-width="${n(e.arms.type)-.6}"/>`}e.control?.kind===`signals`&&(r+=`<circle cx="30" cy="17" r="4.500" fill="#14282e"/><circle cx="30" cy="17" r="2.600" fill="#3ddc84"/>`)}else for(let i of[...e.roads].sort((e,t)=>Number(e.type!==`ramp`)-Number(t.type!==`ramp`))){let e=i.pts.map(([e,t])=>`${(30+e*.062*1.25).toFixed(1)} ${(17+t*.062*.9).toFixed(1)}`),a=`M${e[0]}`;for(let t=1;t<e.length;t+=3)a+=`C${e[t]} ${e[t+1]} ${e[t+2]}`;i.cross===`over`&&(r+=`<path d="${a}" stroke="#14282e" stroke-width="${n(i.type)+2}"/>`),r+=`<path d="${a}" stroke="${t(i.type)}" stroke-width="${i.type===`ramp`?1.8:3.6}"/>`}let i=$(`span`,{class:`cut`});return i.innerHTML=`<svg width="60" height="34" viewBox="0 0 60 34" fill="none" aria-hidden="true">${r}</svg>`,i}(n),n.name))),r=this.panel.querySelector(`.types`)?.scrollLeft??0;if(requestAnimationFrame(()=>{n.scrollLeft=r}),!t)return[n,this.styleRow(),$(`div`,{class:`note`},`Choose one, then drag it into place. It fits itself to roads already there.`)];let i=e.lost?` Replaces ${e.lost} building${e.lost>1?`s`:``}.`:``,a=t.why??(t.on===`junction`?t.roads.length?`Adds the missing roads to this junction.`:`Changes this junction to a new kind.`:t.on===`road`?`Joined to the road here.`:`Drag to move. Put it on a road to join it.`)+i;return[n,$(`div`,{class:`note ${t.why?`bad`:``}`},a),this.short(t.cost),$(`div`,{class:`row`},$(`button`,{class:`no`,click:()=>{e.dropPiece(),this.refresh()}},`Cancel`),$(`button`,{class:`no`,"aria-label":`Turn left`,click:()=>e.turnPiece(-1)},dC(fC.left)),$(`button`,{class:`no`,"aria-label":`Turn right`,click:()=>e.turnPiece(1)},dC(fC.right)),$(`button`,{class:`go`,disabled:!t.ok||!e.game.can(t.cost),click:()=>e.buildPiece()},t.cost?`Build, ${mC(t.cost)}`:`Change`))]}draftRows(){let e=this.app,t=e.draw,n=t.plan,r=w[t.type],i=[],a=e.game.money.on?e.game.priceOf(n,t.replaceId):n.cost,o=this.short(a),s=n.issues.find(e=>e.level===`block`)??n.issues[0],c=e=>n.issues.some(t=>t.code===e),l=(e,t,n=``)=>$(`div`,{class:n},$(`b`,{},e),$(`span`,{},t));i.push($(`div`,{class:`stats`},l(gC(n.length),`Length`),l(mC(Math.abs(a)),a<0?`Paid back`:`Cost`,e.game.can(a)?``:`bad`),l(n.minRadius>5e3?`Straight`:`${Math.round(n.minRadius)} m`,`Tightest curve`,c(`radius`)?`bad`:``),l(`${(n.maxSlope*100).toFixed(1)}%`,`Steepest`,c(`steep`)?`warn`:``))),s&&i.push($(`div`,{class:`note ${s.level===`block`?`bad`:`warn`}`},s.text)),o&&n.ok&&i.push(o),n.met.length&&s?.level!==`block`&&i.push($(`div`,{class:`note`},this.meeting(n))),n.choices.length&&i.push(this.choices(`Buildings`,_C.filter(([e])=>n.choices.includes(e)),n.meet,e=>t.setMeet(e))),(n.crossings.length||t.cross!==`join`)&&i.push(this.choices(`Roads crossed`,[[`join`,`Join`],[`over`,`Fly over`],[`under`,`Go under`]],t.cross,e=>t.setCross(e))),t.canMerge&&i.push(this.choices(`Joins as`,[[`cross`,`Junction`],[`merge`,`Merging lane`]],t.merge?`merge`:`cross`,e=>{t.merge=e===`merge`,this.refresh()}));let u=t.sel===`m`?`Middle`:t.sel===`a`?`Start`:`End`,d=t.height();return i.push($(`div`,{class:`row`},$(`span`,{class:`label`},u),$(`div`,{class:`seg`,role:`group`,"aria-label":`${u} height`},...[[`Deep`,-25],[`Tunnel`,-10],[`Ground`,0],[`Flyover`,8],[`High`,16]].map(([e,n])=>$(`button`,{"aria-pressed":t.sel===`m`&&t.midAuto?!1:Math.abs(d-n)<.05,"aria-label":`${e}, ${n} metres`,click:()=>t.setHeight(n)},e))))),innerWidth>700&&n.structure.some(e=>e.kind===`bridge`)&&i.push(this.choices(`Bridge`,[[`auto`,`Auto`],[`beam`,`Beam`],[`arch`,`Arch`],[`cable`,`Cable`]],t.bridge,e=>t.setBridge(e))),i.push($(`div`,{class:`row`},$(`button`,{class:`no`,click:()=>t.cancel()},`Cancel`),t.canBend?t.isBent?$(`button`,{class:`no`,click:()=>t.straighten()},`Straighten`):null:$(`button`,{class:`no`,click:()=>t.simplify()},`One curve`),$(`button`,{class:`go`,disabled:!n.ok||!e.game.can(a),click:()=>e.build()},t.replacing?`Rebuild road`:`Build ${r.name.toLowerCase()}`))),i}meeting(e){let t=t=>e.met.filter(e=>e.how===t).length,n=e=>`${e} building${e>1?`s`:``}`,r=[[`through`,`Goes through`],[`roof`,`Rests on`],[`over`,`Passes over`],[`under`,`Passes under`]].filter(([e])=>t(e)).map(([e,r],i)=>`${i?r.toLowerCase():r} ${n(t(e))}`).join(`, `),i=t(`clear`);return`${r?`${r}. `:``}${i?`Removes ${n(i)}${r&&(e.meet===`through`||e.meet===`roof`)?e.meet===`roof`?` that cannot hold it`:` too small for that`:``}. Undo brings ${i>1?`them`:`it`} back.`:``}`.trim()}tollRows(e){let t=this.app,n=e.toll,r=n?.fee??40,i=[this.choices(`Toll`,[[`none`,`None`],[`booth`,`Booths`],[`tag`,`Tag gate`]],n?n.tag?`tag`:`booth`:`none`,i=>{(i!==`none`||n)&&t.toll(e.id,i===`none`?null:{fee:r,tag:i===`tag`})})];if(!n)return t.game.money.on&&i.push($(`div`,{class:`note`},`Booths cost ${mC(fo.booth)}, a tag gate ${mC(fo.tag)}.`)),i;let a=i=>t.toll(e.id,{fee:hC[Math.min(hC.length-1,Math.max(0,hC.findIndex(e=>e>=r)+i))],tag:n.tag}),o=$(`div`,{class:`note`});return i.push($(`div`,{class:`row phase`},$(`span`,{class:`label`},`A car pays`),$(`button`,{class:`no`,disabled:r<=hC[0],"aria-label":`Lower toll`,click:()=>a(-1)},`−`),$(`output`,{},mC(r)),$(`button`,{class:`no`,disabled:r>=hC[hC.length-1],"aria-label":`Higher toll`,click:()=>a(1)},`+`)),o),this.live=()=>{let n=t.game.traffic.tolls.get(e.id),r=n?.count??0;o.textContent=`${r?`${(r*io).toLocaleString(`en-IN`)} trips paid ${mC(n.rupees*io)} here. All tolls so far: ${mC(t.game.traffic.takings*io)}.`:`Nobody has paid here yet.`} Buses and trucks pay 3 times as much. Bikes, autos and tractors go free.`},i}pickedRows(){let e=this.app,t=e.selected,n=t.length===1?t[0]:null,r=t.reduce((e,t)=>e+M(t).length,0),i=t.reduce((t,n)=>t+(e.game.structures.get(n.id)??[]).reduce((e,t)=>e+(t.s1-t.s0)*w[n.type].cost*D[t.kind],0),0),a=e.game.refund(t.map(e=>e.id)),o=[$(`div`,{class:`row`},$(`h2`,{},n?w[n.type].name:`${t.length} roads`),e.mode===`look`&&ue(e.game.net,t[0].id).length>t.length?$(`button`,{class:`chip`,click:()=>e.wholeRoad()},`Pick whole road`):null,$(`span`,{class:`note`},`${gC(r)}${n?`, ${w[n.type].speed} km/h`:``}`))];if(e.mode===`look`&&t.length){let r=t.every(e=>w[e.type].oneWay),i=$(`div`,{class:`types small`,role:`group`,"aria-label":`Change to`},...vC.map(n=>$(`button`,{"aria-pressed":t.every(e=>T(e.type)===n.id),"aria-label":`Change to ${n.name}`,click:()=>{t.every(e=>T(e.type)===n.id)||e.retype(n.id)}},yC(n),n.name))),a=this.panel.querySelector(`.types`)?.scrollLeft??0;requestAnimationFrame(()=>{i.scrollLeft=a}),o.push(i);let s=this.laneRow(t.map(e=>e.type),t=>e.retype(t));s&&o.push(s);let c=[r?$(`button`,{class:`chip`,click:()=>e.reverse()},`Flip direction`):null];c.some(Boolean)&&o.push($(`div`,{class:`row`},...c)),n&&e.game.structures.get(n.id)?.some(e=>e.kind===`bridge`)&&o.push(this.choices(`Bridge`,[[`auto`,`Auto`],[`beam`,`Beam`],[`arch`,`Arch`],[`cable`,`Cable`]],n.bridge,t=>e.restyle(n.id,t))),n&&o.push(...this.tollRows(n)),o.push($(`div`,{class:`row`},$(`button`,{class:`no`,click:()=>e.select([])},`Close`),$(`button`,{class:`no`,click:()=>e.demolishSelected()},`Demolish`),n?$(`button`,{class:`go`,click:()=>e.reshape(n)},`Move and curve`):null))}else o.push($(`div`,{class:`note`},e.game.money.on?a?`Refund ${mC(a)}`:`Refund nothing. This road came with the city.`:`Refund ${mC(i*ao)}`),$(`div`,{class:`row`},$(`button`,{class:`no`,click:()=>e.select([])},`Cancel`),$(`button`,{class:`kill`,click:()=>e.demolishSelected()},`Demolish`)));return o}short(e){let t=this.app.game;return t.can(e)?null:$(`div`,{class:`note bad`},`The city is ${mC(e-t.balance)} short of this.`)}red=!1;wallet(){let e=this.app.game,t=e.money;if(this.purse.hidden=!t.on,!t.on)return;let n=t.last&&(e=>e.tax+e.trips+e.tolls-e.upkeep)(t.last),r=`${mC(e.balance)}${n===null?``:`  ${n<0?`−`:`+`}${mC(Math.abs(n))} a month`}`;this.purse.textContent!==r&&(this.purse.textContent=r,this.purse.setAttribute(`aria-label`,`Budget: ${r}`));let i=e.balance<0;this.purse.classList.toggle(`low`,i||(n??0)<0),i&&!this.red&&this.toast(`The city is out of money, so nothing new can be built. Ease jams, add tolls, or take down roads you built.`,7e3),this.red=i}budgetRows(){let e=this.app,t=e.game.money,n=e=>{let t=$(`b`,{},`–`);return[t,$(`div`,{},t,$(`span`,{},e))]},r=$(`span`,{class:`note`}),[i,a]=n(`Taxes`),[o,s]=n(`Trips`),[c,l]=n(`Tolls`),[u,d]=n(`Upkeep`),f=$(`div`,{class:`note`}),p=go.filter(e=>!t.done.has(e.id)).slice(0,3).map(e=>{let t=$(`i`);return{g:e,i:t,el:$(`div`,{class:`goal`},$(`div`,{class:`row`},$(`b`,{},e.name),$(`span`,{class:`note`},mC(e.prize))),$(`div`,{class:`note`},e.hint),$(`div`,{class:`want`},t))}});return this.live=()=>{let e=t.last??t.now;if(r.textContent=`Month ${t.month}${t.last?`, figures for last month`:`, figures so far`}`,i.textContent=mC(e.tax),o.textContent=mC(e.trips),c.textContent=mC(e.tolls),u.textContent=`−${mC(e.upkeep)}`,f.textContent=`A month is one minute at 1×. Each vehicle stands for ${io.toLocaleString(`en-IN`)} trips a month, and pays only if it arrives.${t.speed===null?``:` Trips averaged ${Math.round(t.speed)} km/h last month.`}`,t.facts)for(let{g:e,i:n}of p)n.style.width=`${Math.min(1,e.near(t.facts,t))*100}%`},[$(`div`,{class:`row`},$(`h2`,{},`Budget`),r),$(`div`,{class:`stats`},a,s,l,d),f,$(`div`,{class:`row`},$(`h2`,{},`Goals`),$(`span`,{class:`note`},`${t.done.size} of ${go.length} reached`)),...p.map(e=>e.el),$(`div`,{class:`row`},$(`button`,{class:`no`,click:()=>e.showBudget(!1)},`Close`))]}trafficRows(){let e=this.app,t=e=>{let t=$(`b`,{},`–`);return[t,$(`div`,{},t,$(`span`,{},e))]},[n,r]=t(`On the road`),[i,a]=t(`Average`),[o,s]=t(`Standing`),[c,l]=t(`Arrived`);return this.live=()=>{let t=e.game.traffic,r=t.vehicles.length;n.textContent=String(r),o.textContent=String(t.waiting()),c.textContent=String(t.arrived),i.textContent=r?`${Math.round(t.vehicles.reduce((e,t)=>e+t.v,0)/r*3.6)} km/h`:`–`},[$(`div`,{class:`stats`},r,a,s,l),$(`div`,{class:`row`},$(`span`,{class:`label`},`Jammed`),$(`div`,{class:`ramp`,role:`img`,"aria-label":`Red is jammed, yellow is slow, green is free`}),$(`span`,{class:`label`},`Free`)),this.choices(`Traffic`,[[`off`,`None`],[`quiet`,`Quiet`],[`normal`,`Normal`],[`busy`,`Busy`],[`rush`,`Rush`]],e.level,t=>e.setLevel(t))]}zoneRows(){let e=this.app,t=$(`div`,{class:`types zones`,role:`group`,"aria-label":`Zone`},...[...aa,null].map(t=>$(`button`,{"aria-pressed":e.zone===t,"aria-label":t?`${oa[t]}. ${SC[t]}`:`Clear zones`,click:()=>e.setZone(t)},xC(t),t?oa[t]:`Clear`))),n=this.panel.querySelector(`.types`)?.scrollLeft??0;requestAnimationFrame(()=>{t.scrollLeft=n});let r=e=>{let t=$(`i`);return[t,$(`div`,{},$(`span`,{},e),$(`div`,{class:`want`},t))]},[i,a]=r(`Homes`),[o,s]=r(`Work`),[c,l]=r(`Shops`);return this.live=()=>{let t=e.game.growth.access.demand();i.style.width=`${t.homes*100}%`,o.style.width=`${t.work*100}%`,c.style.width=`${t.shops*100}%`},[t,this.choices(`Brush`,[[`small`,`Small`],[`medium`,`Medium`],[`large`,`Large`]],e.brush,t=>e.setBrush(t)),$(`div`,{class:`row wants`},$(`span`,{class:`label`},`City wants`),a,s,l),$(`div`,{class:`note`},e.zone?`${SC[e.zone]}. Paint beside a road.`:`Paint to clear zones. Buildings already there stay.`)]}buildingRows(e){let t=this.app,n=t.game,r=Ti(e),i=fa(n.zones,e.x,e.z),a=$(`span`,{class:`note`}),o=$(`div`,{class:`note`}),s=$(`div`,{class:`stats`}),c=[r.people?`Home to ${r.people} people`:``,r.jobs?`${r.people?`work`:`Work`} for ${r.jobs}`:``].filter(Boolean).join(`, `);return this.live=()=>{a.textContent=e.until===void 0?i?`${oa[i]} zone`:``:`Being built, ${Math.round(Math.min(1,(n.now-e.from)/(e.until-e.from))*100)}%`;let t=n.traffic.places.byBuilding.get(e.id);if(!t){o.textContent=e.until===void 0?`No road reaches this building, so nobody can come or go.`:`Trips begin once it is finished.`,s.replaceChildren();return}let r=i??{house:`homes`,flats:`homes`,shop:`shops`,office:`shops`,tower:`core`,shed:`works`,barn:`farm`}[e.kind],{score:c,lacks:l,reach:u}=n.growth.access.score(t.link,t.s/t.link.lanes[0].length,r);s.replaceChildren(...[`jobs`,`shops`,`people`,`goods`].map(e=>$(`div`,{class:u[e]<.3?`warn`:``},$(`b`,{},(e=>e<.3?`Poor`:e<.5?`Fair`:e<.72?`Good`:`Excellent`)(u[e])),$(`span`,{},wC[e]))));let d=i&&function(e,t){let n=Ca[t].find(t=>wa[t.kind]+ +(t.kind===`shed`&&t.size[0]>25)>Ta(e));return n?{kind:n.kind,from:n.from}:null}(e,i),f={people:`for people to get here`,jobs:`to work`,shops:`to the shops`,goods:`for goods to arrive`}[l];o.textContent=i?d?c<(e=>Ca[e][0].from)(i)?`Too cut off for anything new here. It needs a quicker way ${f}.`:c<d.from?`To grow into ${{house:`a house`,shop:`a shop`,flats:`flats`,office:`an office`,tower:`a tower`,shed:`a factory`,barn:`a farm`}[d.kind]}, it needs a quicker way ${f}.`:`Well connected. It may be rebuilt bigger.`:`This is as big as this zone builds.`:`Not in a zone, so it stays as it is. Paint a zone over it to let it grow.`},[$(`div`,{class:`row`},$(`h2`,{},e.kind===`shed`&&e.w>25?`Factory`:CC[e.kind]),a),$(`div`,{},`${c}${c?`, in `:`In `}${this.area(e)}`),$(`div`,{class:`label`},`How easy it is to drive to`),s,o,$(`div`,{class:`row`},$(`button`,{class:`no`,click:()=>t.look(null)},`Close`))]}area(e){let t=yr.find(t=>Math.hypot(t.x-e.x,t.z-e.z)<t.r*1.6);return t?t.name:Math.hypot(e.x-vr.x,e.z-vr.z)<vr.r*1.3?this.app.name:`the countryside`}place(e){return e?`${{house:`a house`,shop:`a shop`,flats:`flats`,office:`an office`,tower:`a tower`,shed:`a workshop`,barn:`a farm`}[e.kind]} in ${this.area(e)}`:`an old address`}vehicleRows(e){let t=this.app,n=t.game.traffic,r=e=>t.game.building(e),i=$(`span`,{class:`note`}),a=$(`div`,{class:`note`});return this.live=()=>{i.textContent=`${Math.round(e.v*3.6)} km/h`;let t=e.path[0],r=e.path[1],o=r?.kind===`turn`?r.at:null,s=Math.max(1,Math.round((e.route.reduce((e,t)=>e+n.linkTime(t),0)-e.s/10)/60)),c=Math.max(0,Math.round((n.time-e.born)/60));a.textContent=e.still>1.5?e.blocked?`Waiting: the road beyond the junction is full.`:t.kind===`lane`&&t.stop-e.s<6&&o?xn(o,t.link.seg)===`green`?`Giving way at the junction.`:`Waiting at a red light.`:`Waiting in a queue.`:`On the road ${c} min, about ${s} min to go.`},[$(`div`,{class:`row`},$(`h2`,{},oi[e.kind].name),i),$(`div`,{},`From ${this.place(r(e.from))} to ${this.place(r(e.to))}`),a,$(`div`,{class:`row`},$(`button`,{class:`no`,click:()=>t.watch(null)},`Close`),$(`button`,{class:`go`,click:()=>t.follow(!t.following)},t.following?`Stop following`:`Follow`))]}junctionRows(e){let t=this.app,n=t.arms(e),r=n.node.ctl??{kind:`auto`},i=Tt(n),a=[],o=e=>nn(n.arms.findIndex(t=>t.arm.seg.id===e));a.push($(`div`,{class:`row`},$(`h2`,{},`Junction`),$(`span`,{class:`note`},xt(n)?`Merging lanes`:{none:`No control`,giveway:`Side roads give way`,signals:`Traffic signals`,roundabout:`Roundabout`}[i])));let s=e=>t.control({...r,...e});if(a.push(this.choices(`Control`,[[`auto`,`Auto`],[`giveway`,`Give way`],[`signals`,`Signals`],[`roundabout`,`Circle`],[`merge`,`Merge`]],r.kind,r=>{if(r===`roundabout`){let r=ht(t.game.net,n.node,vt(t.game.net,e));if(`why`in r){this.toast(r.why,4500);return}}r===`merge`&&!bt(vt(t.game.net,e))?this.toast(`One road has to run straight on here, with at most one other road on each side.`,4500):s({kind:r})})),a.push($(`div`,{class:`note`},xt(n)?`No crossing. Side roads join and leave the nearest lane, slowing only to find a gap.`:{none:`The road simply carries on.`,giveway:`No lights. The smaller road waits for a gap; the bigger one does not stop.`,signals:`Each side gets a turn. Set how long it stays green.`,roundabout:`Everyone goes round, giving way to vehicles already on the circle.`}[i])),t.game.money.on&&i!==`signals`&&i!==`roundabout`&&a.push($(`div`,{class:`note`},`Signals cost ${mC(uo.signals)}, a circle ${mC(uo.roundabout)}.`)),i===`signals`){let r=Et(n),i=[];r.forEach((e,t)=>{let c=en(n,t),l=$(`i`,{class:`lamp`}),u=e=>s({kind:`signals`,green:r.map((r,i)=>i===t?Math.min(120,Math.max(5,e)):en(n,i))});i.push(l),a.push($(`div`,{class:`row phase`},l,$(`b`,{},e.map(e=>o(e.arm.seg.id)).join(` + `)),$(`span`,{class:`label`},`green for`),$(`button`,{class:`no`,disabled:c<=5,"aria-label":`Less green for ${e.map(e=>o(e.arm.seg.id)).join(` and `)}`,click:()=>u(c-5)},`−`),$(`output`,{},`${c} s`),$(`button`,{class:`no`,disabled:c>=120,"aria-label":`More green for ${e.map(e=>o(e.arm.seg.id)).join(` and `)}`,click:()=>u(c+5)},`+`)))}),this.live=()=>{let n=t.game.traffic.crossAt(e);n&&i.forEach((e,t)=>{e.dataset.on=n.phase===t?n.light:`red`})}}if(this.turnsOpen){let e=n.arms.filter(e=>!(w[e.arm.seg.type].oneWay&&e.arm.atA)),t=n.arms.filter(e=>!(w[e.arm.seg.type].oneWay&&!e.arm.atA)),i=e[Math.min(this.fromArm,e.length-1)],c=r.ban??[];a.push(this.choices(`Coming from`,e.map((e,t)=>[String(t),o(e.arm.seg.id)]),String(e.indexOf(i)),e=>{this.fromArm=Number(e),this.refresh()})),a.push($(`div`,{class:`row`},$(`span`,{class:`label`},`May go to`),$(`div`,{class:`seg`},...t.filter(e=>e!==i&&St(n,i,e)).map(e=>{let t=`${i.arm.seg.id}>${e.arm.seg.id}`,n=c.includes(t);return $(`button`,{"aria-pressed":!n,"aria-label":`${o(i.arm.seg.id)} to ${o(e.arm.seg.id)}`,click:()=>s({ban:n?c.filter(e=>e!==t):[...c,t]})},`${o(e.arm.seg.id)} ${n?`✕`:`✓`}`)}))))}return a.push($(`div`,{class:`row`},$(`button`,{class:`no`,click:()=>t.open(null)},`Close`),$(`button`,{class:`chip`,"aria-pressed":this.turnsOpen,click:()=>{this.turnsOpen=!this.turnsOpen,this.refresh()}},`Turns`),i===`signals`?$(`button`,{class:`chip`,"aria-pressed":!!r.split,click:()=>s({kind:`signals`,split:!r.split,green:[]})},`One road at a time`):null)),a}get clearHeight(){return innerWidth>innerHeight&&innerHeight<520?innerHeight:this.panel.getBoundingClientRect().top}track(){let e=this.app,t=e.draw,n=e.view.rig,r=e.mode===`road`&&t.active;for(let e of[`a`,`m`,`b`]){let i=this.knobs[e],a=r&&(e!==`m`||t.plan)?t.handle(e):null,o=a&&n.project(a);i.hidden=!o?.front,o&&(i.style.transform=`translate(${o.x}px,${o.y}px)`,i.classList.toggle(`on`,t.sel===e&&t.hasRoad),i.textContent=e===`m`?``:e===`a`?`A`:`B`)}let i=r&&t.ring?n.project(t.ring):null;this.ring.hidden=!i,i&&(this.ring.style.transform=`translate(${i.x}px,${i.y}px)`);let a=r?t.guide:null,o=this.guide.firstElementChild;if(this.guide.style.display=a?``:`none`,a){let e=n.project(a.from),t=e.x,r=e.y,i=n.project(a.to);o.setAttribute(`x1`,String(t)),o.setAttribute(`y1`,String(r)),o.setAttribute(`x2`,String(i.x)),o.setAttribute(`y2`,String(i.y))}if(this.rail.hidden=!(r&&t.hasRoad),!this.rail.hidden){let e=t.height(),n=(e=>`${e>.05?`+`:e<-.05?`−`:``}${Math.abs(e)>=100?Math.abs(e).toFixed(0):Math.abs(e).toFixed(1).replace(/\.0$/,``)} m`)(e);this.val.dataset.v!==n&&(this.val.dataset.v=n,this.val.replaceChildren(n,$(`small`,{},`height`)),this.wheel.setAttribute(`aria-valuenow`,e.toFixed(1)),this.wheel.setAttribute(`aria-valuetext`,n)),this.ticks.style.transform=`translateY(${-((this.turn%10+10)%10)}px)`;let r=this.panel.offsetHeight+84;this.rail.style.bottom=innerHeight<520?`8px`:`calc(${r}px + var(--sb))`}let s=e.junction===null?null:e.arms(e.junction);this.tags.forEach((e,t)=>{let r=s?.arms[t],i=r&&Math.max(r.trim+6,26*n.metresPerPixel),a=r&&s&&n.project({x:s.node.x+r.arm.dx*i,y:s.node.y+1,z:s.node.z+r.arm.dz*i});e.hidden=!a?.front,a&&(e.style.transform=`translate(${a.x}px,${a.y}px)`,e.textContent!==nn(t)&&(e.textContent=nn(t)))});let c=e.looked===null?e.watched&&e.game.building(e.watched.to):e.game.building(e.looked),l=c&&n.project({x:c.x,y:c.y+c.h,z:c.z});if(this.pin.hidden=!l?.front,l&&(this.pin.style.transform=`translate(${l.x}px,${l.y}px)`),performance.now()-this.tick>250){this.tick=performance.now(),this.live?.(),this.wallet();let t=e.game.traffic.failed;this.gaveUp.hidden=t===0,t&&(this.gaveUp.textContent=`${t} trip${t>1?`s`:``} given up`)}this.needle.style.transform=`rotate(${n.yaw}rad)`;let u=e.showFps?`${Math.round(e.view.fps)} fps, ${e.view.pixelRatio.toFixed(2)}x`:`${e.game.traffic.vehicles.length} vehicles`;this.infoEl.textContent!==u&&(this.infoEl.textContent=u)}magnify(e){if(this.lens.hidden=!e,!e)return;let t=this.lens.getContext(`2d`),n=this.app.view.canvas,r=n.width/n.clientWidth,i=132/1.9*r;t.clearRect(0,0,264,264),t.save(),t.beginPath(),t.arc(132,132,132,0,7),t.clip(),t.drawImage(n,e.x*r-i/2,e.y*r-i/2,i,i,0,0,264,264),t.strokeStyle=`#fff`,t.lineWidth=3,t.beginPath(),t.moveTo(132,112),t.lineTo(132,124),t.moveTo(132,140),t.lineTo(132,152),t.moveTo(112,132),t.lineTo(124,132),t.moveTo(140,132),t.lineTo(152,132),t.stroke(),t.restore();let a=e.y>190,o=a?Math.min(innerWidth-74,Math.max(74,e.x)):e.x<innerWidth/2?e.x+118:e.x-118,s=a?e.y-112:Math.max(76,e.y);this.lens.style.transform=`translate(${o}px,${s}px)`}},EC={small:20,medium:45,large:95},ew=[`day`,`evening`,`night`],tw=7,nw=`Suryapuram`,rw=class{game;view;draw;ui;mode=`look`;name=nw;showFps=!1;selected=[];junction=null;watched=null;looked=null;zone=`homes`;brush=`medium`;stroke=null;following=!1;speed=1;level=`normal`;overlay=!1;behind=0;lastGoal={x:0,z:0};shelf=!1;piece=null;hand=null;lost=0;held=null;lens=null;saveTimer=0;canSave=!0;constructor(e,t){this.game=new bo(t?.seed??tw,t?.net,t?.zones,t?.growth,t?.takings,t?.mode,t?.money),t&&(this.name=t.name,this.level=t.level??`normal`),this.view=new lS(e,this.game),this.view.rig.instant=matchMedia(`(prefers-reduced-motion: reduce)`).matches,this.draw=new wS(this.game,this.view.rig,()=>this.drafted()),this.ui=new TC(this),this.wire(),this.gestures(e),addEventListener(`resize`,()=>this.view.resize()),addEventListener(`keydown`,e=>this.key(e)),document.addEventListener(`visibilitychange`,()=>{document.hidden&&this.saveNow()}),this.ui.refresh()}wire(){let e=this.game;e.traffic.rate=ci[this.level],e.onGoals=e=>{for(let t of e)this.ui.toast(`Goal reached: ${t.name}. The city gets ${mC(t.prize)}.`,6e3);this.ui.refresh(),this.queueSave()},e.onChange((t,n)=>{this.game===e&&(n===`buildings`?(this.looked!==null&&!e.building(this.looked)&&(this.ui.toast(`This building made way for a bigger one.`),this.look(null)),this.grown||=performance.now(),performance.now()-this.grown>2e4&&this.queueSave()):(this.junction!==null&&!this.arms(this.junction)&&(this.junction=null),this.select(this.selected.map(t=>e.net.segs.get(t.id)).filter(e=>!!e)),this.queueSave()))})}grown=0;atEdge=!1;setMode(e){this.budget=!1,this.dropPiece(),this.draw.cancel(),this.mode=e,this.view.preview.border.visible=e===`road`,this.view.showTunnels=e!==`look`&&e!==`zone`,this.view.showZones=e===`zone`,this.dropStroke(),this.junction=null,this.watch(null),this.select([])}undo(){this.piece?(this.dropPiece(),this.ui.refresh()):this.draw.active?this.draw.cancel():(this.game.undo()||this.ui.toast(`Nothing to undo`),this.ui.refresh())}redo(){this.dropPiece(),this.draw.cancel(),this.game.redo(),this.ui.refresh()}setShelf(e){this.shelf=e,this.dropPiece(),this.draw.cancel(),this.ui.refresh()}pickPiece(e){let t=this.view.rig.goal,n=e.arms?e.arms.length*3.6:1050;t.dist<n&&(t.dist=n),this.hand??={x:t.x,z:t.z,turn:0},this.placePiece(e)}turnPiece(e){this.hand&&this.piece&&(this.hand.turn+=e*(this.piece.on===`land`?Math.PI/12:Math.PI/2),this.placePiece())}placePiece(e=this.piece?.spec){if(!e||!this.hand)return;let t=this.piece=uC(this.game.net,this.game.terrain,e,this.hand,this.hand.turn,this.draw.snapping);this.view.preview.plan(t.roads,!t.ok),this.lost=this.held===null&&t.ok?this.countLost(t.roads):0,this.ui.refresh()}movePiece(e,t){this.hand&&(this.hand.x=Math.max(-6100,Math.min(6100,this.hand.x+e)),this.hand.z=Math.max(-6100,Math.min(6100,this.hand.z+t)),this.placePiece())}dropPiece(){this.piece&&(this.piece=null,this.hand=null,this.lost=0,this.view.preview.plan([]))}buildPiece(){let e=this.piece;e?.ok&&(this.game.can(e.cost)?(this.dropPiece(),this.game.adopt(e.net,e.cost)?(navigator.vibrate?.(12),this.ui.toast(`${e.spec.name} built`),this.ui.refresh()):this.broke()):this.broke())}countLost(e){let t=new gr;for(let n of e){let e=E(n.draft.type);for(let r of n.path.pts){let i=ve(n.structure,r.s);t.add({owner:0,x:r.x,z:r.z,r:e+1,y0:i===`bridge`?r.y-2:i===`tunnel`?r.y-1.5:r.y-60,y1:i===`tunnel`?r.y+6:r.y+5})}}let n=0;for(let e of Er(this.game.buildings,t))this.game.gone.has(e)||n++;return n}build(){this.draw.build()?(navigator.vibrate?.(12),this.ui.refresh()):this.draw.plan?.ok&&this.broke()}budget=!1;showBudget(e){this.setMode(`look`),this.budget=e,this.ui.refresh()}setChallenge(e){this.game.money.on=e,this.budget=e&&this.mode===`look`,this.ui.refresh(),this.saveNow()}broke(){this.ui.toast(`The city cannot pay for this yet. Tap the money at the top to see what it earns.`,5e3)}select(e){this.selected=e,this.looked=null,e.length&&(this.junction=null,this.watch(null)),this.view.preview.picked(e,this.mode===`kill`),this.ui.refresh()}setSpeed(e){this.speed=e,this.view.running=e,this.ui.refresh()}setLevel(e){this.level=e,this.game.traffic.rate=ci[e],this.ui.refresh(),this.queueSave()}toggleOverlay(){this.overlay=!this.overlay,this.view.flow.on=this.overlay,this.ui.refresh()}arms(e){let t=this.game.net.nodes.get(e),n=t&&_t(this.game.net,t);return n&&n.arms.length>2?n:null}open(e){this.watch(null),this.select([]),this.junction=e,this.ui.refresh()}control(e){this.junction!==null&&!this.game.setControl(this.junction,e)&&this.broke(),this.ui.refresh()}watch(e){this.looked=null,this.watched=this.view.watched=e,this.following=!1,this.ui.refresh()}look(e){this.open(null),this.looked=e,this.ui.refresh()}buildingAt(e){let t=this.view.rig.ray(e.x,e.y),n=this.view.rig.ground(e.x,e.y),r=t.origin,i=t.direction,a=n?Math.hypot(n.x-r.x,n.y-r.y,n.z-r.z)+1:1e5,o=null;for(let e of this.game.buildings){if(this.game.gone.has(e.id))continue;let t=Math.cos(e.rot),n=Math.sin(e.rot),s=r.x-e.x,c=r.z-e.z,l=0,u=a;for(let[a,o,d,f]of[[s*t-c*n,i.x*t-i.z*n,-e.w/2,e.w/2],[r.y,i.y,e.y-1,Ee(e)-(e.kind===`tower`?20:2)],[s*n+c*t,i.x*n+i.z*t,-e.d/2,e.d/2]]){if(Math.abs(o)<1e-6){(a<d||a>f)&&(u=-1);continue}let e=(d-a)/o,t=(f-a)/o;l=Math.max(l,Math.min(e,t)),u=Math.min(u,Math.max(e,t))}l<u&&(a=l,o=e)}return o}setZone(e){this.zone=e,this.ui.refresh()}setBrush(e){this.brush=e,this.ui.refresh()}dab(e){let t=this.view.rig.ground(e.x,e.y),n=EC[this.brush];if(!t)return;let r=this.stroke??={zones:this.game.zones,dabs:[]},i=r.dabs.at(-1),a=i?Math.hypot(t.x-i.x,t.z-i.z):0,o=Math.max(1,Math.ceil(a/(n*.4)));if(i&&a<3)return;let s=Array.from({length:o},(e,r)=>{let a=(r+1)/o;return i?{x:i.x+(t.x-i.x)*a,z:i.z+(t.z-i.z)*a,r:n}:{x:t.x,z:t.z,r:n}});r.dabs.push(...s);let c=pa(r.zones,s,this.zone,this.game.terrain);c!==r.zones&&(r.zones=c,this.view.draftZones(c))}dropStroke(){this.stroke&&(this.stroke=null,this.view.draftZones(this.game.zones))}endStroke(){let e=this.stroke;this.stroke=null,e&&(this.game.setZones(e.zones),this.zone&&!e.dabs.some(e=>[...this.game.net.segs.values()].some(t=>{let n=M(t),r=e.r+40;return e.x>n.minX-r&&e.x<n.maxX+r&&e.z>n.minZ-r&&e.z<n.maxZ+r&&ne(n,e).d<r}))&&this.ui.toast(`No road reaches this land yet. It stays striped, and empty, until one does.`,5e3),this.ui.refresh())}follow(e){this.following=e,e&&this.view.rig.goal.dist>260&&(this.view.rig.goal.dist=160),e&&(this.view.rig.goal.pitch=Math.max(1,this.view.rig.goal.pitch)),this.lastGoal={...this.view.rig.goal},this.ui.refresh()}showFailure(){let e=this.game.traffic.failures.at(-1);if(!e)return;let t=this.view.rig.goal;t.x=e.x,t.z=e.z,t.dist=Math.min(t.dist,260),this.ui.toast(e.why===`jam`?`This trip was given up here after standing still too long.`:`This trip was given up here because no road led to where it was going.`,5e3)}spot={x:0,y:0,z:0,ux:1,uz:0,climb:0};vehicleAt(e){let t=this.view.rig;if(t.dist>1100)return null;let n=e.touch?24:14,r=null;for(let i of this.game.traffic.vehicles){let a=t.project(this.game.traffic.pose(i,this.spot)),o=a.front?Math.hypot(a.x-e.x,a.y-e.y):1e9;o<n&&(n=o,r=i)}return r}junctionAt(e){let t=this.view.rig,n=1/0,r=null;for(let i of this.game.net.nodes.values()){let a=t.project(i),o=a.front?Math.hypot(a.x-e.x,a.y-e.y):1e9;if(o>90||o>=n)continue;let s=this.arms(i.id);s&&o<Math.min(80,Math.max(e.touch?20:12,(s.ring?.outer??Math.max(...s.arms.map(e=>e.trim)))/t.metresPerPixel))&&(n=o,r=i.id)}return r}simulate(e){let t=this.game.traffic;this.behind+=Math.min(e,.1)*this.speed;let n=performance.now();for(;this.behind>=ai;)this.game.step(),this.behind-=ai,performance.now()-n>12&&(this.behind=Math.min(this.behind,ai*.99));if(this.view.part=this.behind/ai,this.watched?.gone&&((this.following||this.watched)&&this.ui.toast(this.watched.exit>0?`Arrived`:`That trip has ended`),this.watch(null)),this.watched&&this.following){let e=this.view.rig.goal;if(Math.hypot(e.x-this.lastGoal.x,e.z-this.lastGoal.z)>.5){this.following=!1,this.ui.refresh();return}t.pose(this.watched,this.spot,1-this.view.part),this.lastGoal={x:e.x=this.spot.x,z:e.z=this.spot.z}}}demolishSelected(){let e=this.selected.map(e=>e.id);this.selected=[],this.game.demolish(e),this.select([])}reshape(e){this.setMode(`road`),this.shelf=!1,this.draw.reshape(e)}retype(e){let t=function(e,t,n){let r=w[n],i=new Set(t),a=new Map(e.segs);for(let o of t){let t=e.segs.get(o);if(!t||t.type===n)continue;let s=f(t.c),c=M(t);if(s<r.minRadius)return{why:`This road curves at ${Math.round(s)} m. ${r.name} needs ${r.minRadius} m or wider.`};for(let a of e.segs.values()){if(i.has(a.id)||a.a===t.a||a.a===t.b||a.b===t.a||a.b===t.b)continue;let e=M(a),o=E(n)+E(a.type);if(!(e.minX>c.maxX+o||e.maxX<c.minX-o||e.minZ>c.maxZ+o||e.maxZ<c.minZ-o)&&c.pts.some(t=>{let n=ne(e,t);return n.d<o&&Math.abs(N(e,n.s).y-t.y)<4.8}))return{why:`No room for ${/^[aeiou]/i.test(r.name)?`an`:`a`} ${r.name.toLowerCase()} here. Another road is too close.`}}a.set(o,{...t,type:n})}return{net:{...e,segs:a}}}(this.game.net,this.selected.map(e=>e.id),e);if(`why`in t){this.ui.toast(t.why,5e3);return}let n=this.game.gone.size;if(!this.game.retype(t.net)){this.broke();return}let r=this.game.gone.size-n;r>0&&this.ui.toast(`Replaced ${r} building${r>1?`s`:``}. Undo brings ${r>1?`them`:`it`} back.`)}reverse(){this.game.adopt(function(e,t){let n=new Map(e.segs);for(let e of t){let t=n.get(e);t&&n.set(e,{...t,...t.toll&&{toll:{...t.toll,at:1-t.toll.at}},a:t.b,b:t.a,c:[t.c[3],t.c[2],t.c[1],t.c[0]],ys:[...t.ys].reverse()})}return{...e,segs:n}}(this.game.net,this.selected.map(e=>e.id)))}wholeRoad(){let e=this.game.net;this.select([...new Set(this.selected.flatMap(t=>ue(e,t.id)))].map(t=>e.segs.get(t)))}setSnapping(e){this.draw.snapping=e,this.ui.toast(e?`New roads now join nearby roads and junctions by themselves.`:`New roads now stay exactly where you let go.`),this.piece?this.placePiece():this.ui.refresh()}restyle(e,t){this.game.setBridge(e,t)}toll(e,t){let n=this.game.setToll(e,t);n===`poor`?this.broke():n?t&&this.showGate(e):this.ui.toast(`No room for a toll gate here. It needs about 70 m of open road between junctions.`,5e3)}showGate(e){let t=this.game.net.segs.get(e),n=M(t),r=N(n,t.toll.at*n.length),i=this.view.rig,a=this.ui.clearHeight,o=i.project(r);if(o.front&&o.x>50&&o.x<innerWidth-90&&o.y>110&&o.y<a-40)return;let s=i.ground((innerWidth-40)/2,Math.max(90,a*.6));s&&(i.goal.x+=r.x-s.x,i.goal.z+=r.z-s.z)}clearRoads(){this.setMode(`look`),this.game.clearRoads()}toggleFlat(){this.view.rig.setFlat(!this.view.rig.flat),this.ui.refresh()}north(){let e=this.view.rig.goal;e.yaw=Math.round(e.yaw/(Math.PI*2))*Math.PI*2}nextTime(){this.view.setTime(ew[(ew.indexOf(this.view.env.time)+1)%3],this.view.rig.instant),this.ui.refresh()}setQuality(e){this.view.setQuality(e);try{localStorage.setItem(`quality`,e)}catch{}}rename(e){this.name=e.trim()||nw,this.ui.refresh(),this.queueSave()}drafted(){let e=this.draw.plan;this.piece||this.view.preview.plan(e?[e]:[]),this.draw.edge&&!this.atEdge&&this.ui.toast(`City edge. Roads can run right up to this line.`),this.atEdge=this.draw.edge,this.lost=e?.met.filter(e=>e.how===`clear`).length??0,this.ui.refresh()}gestures(e){let t=e=>e.touch?26:14,n=this.view.rig,r=this.draw,i=e=>{let t=e.touch?34:20,i=null;for(let a of[`m`,`a`,`b`]){let o=r.hasRoad?r.handle(a):null;if(!o)continue;let s=n.project(o),c=Math.hypot(s.x-e.x,s.y-e.y);c<t&&(t=c,i=a)}return i},a=null,o={x:0,z:0};{let s=e,c=n,l={down:e=>{if(a=e,this.mode===`zone`)return!0;if(this.mode!==`road`)return!1;if(this.shelf){let t=this.piece&&n.ground(e.x,e.y);return t?(o=t,this.held=`piece`,!0):!1}return r.hasRoad?(this.held=i(e),this.held!==null):(this.held=`new`,!0)},move:e=>{if(this.mode===`zone`)this.stroke||this.dab(a),this.dab(e);else if(this.held===`piece`){let t=n.ground(e.x,e.y);t&&(this.movePiece(t.x-o.x,t.z-o.z),o=t)}else this.held===`new`?(r.active||r.begin(a.x,a.y,t(e)),r.extend(e.x,e.y,t(e))):this.held&&r.drag(this.held,e.x,e.y,t(e)),this.lens=e.touch?e:null},up:()=>{this.mode===`zone`?this.endStroke():this.held===`piece`?(this.held=null,this.placePiece()):(this.held=null,this.lens=null,r.release(),this.reveal())},abort:()=>{if(this.mode===`zone`){this.dropStroke();return}if(this.held===`piece`){this.held=null,this.placePiece();return}let e=this.held===`new`;this.held=null,this.lens=null,e?r.cancel():r.release()},tap:e=>{let i=this.held;if(this.held=null,this.mode===`zone`){this.dab(e),this.endStroke();return}if(this.mode===`road`){if(this.shelf){if(this.piece&&this.hand){let t=n.ground(e.x,e.y);t&&this.movePiece(t.x-this.hand.x,t.z-this.hand.z)}return}i===`new`?r.active?(r.extend(e.x,e.y,t(e)),r.release(),this.reveal()):r.begin(e.x,e.y,t(e)):i&&i!==`piece`&&(r.sel=i,this.ui.refresh());return}if(this.mode===`look`){let t=this.vehicleAt(e),n=t?null:this.junctionAt(e);if(t){this.open(null),this.watch(t);return}if(n!==null){this.open(n);return}}let a=this.mode===`look`?this.buildingAt(e):null,o=r.pick(e.x,e.y,a?2:e.touch?18:8);a&&(!o||ve(this.game.structures.get(o.seg.id),o.s)!==`bridge`)?this.look(a.id):o?this.mode===`look`?this.select([o.seg]):this.select(this.selected.includes(o.seg)?this.selected.filter(e=>e!==o.seg):[...this.selected,o.seg]):this.open(null)},hover:t=>{e.style.cursor=this.mode===`zone`?`crosshair`:this.mode===`road`?r.hasRoad?i(t)?`grab`:`default`:`crosshair`:`default`},tiltWithTwo:()=>this.mode===`look`};{let e=new Map,t=`none`,n=!1,r={d:0,a:0,x:0,y:0},i=0,a=e=>{let t=s.getBoundingClientRect();return{x:e.clientX-t.left,y:e.clientY-t.top,touch:e.pointerType!==`mouse`}},o=()=>{let[t,n]=[...e.values()];return!t||!n?r:{d:Math.hypot(t.x-n.x,t.y-n.y),a:Math.atan2(n.y-t.y,n.x-t.x),x:(t.x+n.x)/2,y:(t.y+n.y)/2}};s.addEventListener(`pointerdown`,c=>{let u=a(c);try{s.setPointerCapture(c.pointerId)}catch{}e.set(c.pointerId,{x:u.x,y:u.y,sx:u.x,sy:u.y}),e.size===2?(t===`tool`&&l.abort(),t=`two`,r=o(),i=0):e.size>2||(c.button===2||c.button===1?t=c.button===2?`turn`:`pan`:(t=`wait`,n=l.down(u)))}),s.addEventListener(`pointermove`,s=>{let u=a(s),d=e.get(s.pointerId);if(!d){u.touch||l.hover(u);return}let f=u.x-d.x,p=u.y-d.y;if(d.x=u.x,d.y=u.y,t===`wait`&&Math.hypot(u.x-d.sx,u.y-d.sy)>(u.touch?9:4)&&(t=n?`tool`:`pan`),t===`tool`)l.move(u);else if(t===`pan`)c.pan(f,p);else if(t===`turn`)c.turn(-f*.006,p*.005);else if(t===`two`&&e.size===2){let e=o(),t=e.a-r.a;t>Math.PI?t-=2*Math.PI:t<-Math.PI&&(t+=2*Math.PI);let n=e.x-r.x,a=e.y-r.y,s=Math.abs(e.d-r.d)+Math.abs(t)*e.d*.5;i=i*.85+(Math.abs(a)>s*1.6&&Math.abs(a)>Math.abs(n)*1.3?.15:-.05),r.d>10&&e.d>10&&c.zoom(r.d/e.d,e.x,e.y),Math.abs(t)<.5&&c.turn(t,0),l.tiltWithTwo()&&i>.25?c.turn(0,a*.006):c.pan(n,a),r=e}});let u=n=>{if(!e.get(n.pointerId))return;e.delete(n.pointerId);let r=a(n);t===`tool`?n.type===`pointercancel`?l.abort():l.up(r):t===`wait`&&n.type===`pointerup`&&l.tap(r),e.size===0&&(t=`none`)};s.addEventListener(`pointerup`,u),s.addEventListener(`pointercancel`,u),s.addEventListener(`contextmenu`,e=>e.preventDefault()),s.addEventListener(`wheel`,e=>{e.preventDefault();let t=s.getBoundingClientRect();c.zoom(Math.exp(Math.max(-.4,Math.min(.4,e.deltaY*(e.ctrlKey?.01:.0014)))),e.clientX-t.left,e.clientY-t.top)},{passive:!1})}}}reveal(){let e=this.draw,t=this.view.rig;if(!e.hasRoad)return;let n=[`a`,`m`,`b`].map(n=>t.project(e.handle(n))),r=innerWidth-84,i=this.ui.clearHeight-34,a=Math.min(...n.map(e=>e.x)),o=Math.max(...n.map(e=>e.x)),s=Math.min(...n.map(e=>e.y)),c=Math.max(...n.map(e=>e.y));if(a>=24&&o<=r+6&&s>=52&&c<=i)return;let l=Math.max(1,(o-a)/(r-34),(c-s)/Math.max(80,i-72))*(o-a>r-34||c-s>i-72?1.12:1),u=(a+o)/2,d=(s+c)/2;t.pan(Math.min(Math.max(0,34-a),1e4)||(l>1?(34+r)/2-u:Math.min(0,r-o)),l>1?(72+i)/2-d:s<72?72-s:Math.min(0,i-c)),l>1&&(t.goal.dist*=l)}key(e){if(e.target instanceof HTMLInputElement||document.querySelector(`dialog[open]`))return;let t=e.key.toLowerCase();(e.ctrlKey||e.metaKey)&&t===`z`?(e.preventDefault(),e.shiftKey?this.redo():this.undo()):(e.ctrlKey||e.metaKey)&&t===`y`?(e.preventDefault(),this.redo()):t===`escape`?this.piece?(this.dropPiece(),this.ui.refresh()):this.draw.active?this.draw.cancel():this.setMode(`look`):t===`enter`&&this.mode===`road`&&!(e.target instanceof HTMLButtonElement)?this.piece?this.buildPiece():this.build():e.target===document.body&&t.startsWith(`arrow`)&&this.view.rig.pan(t===`arrowleft`?60:t===`arrowright`?-60:0,t===`arrowup`?60:t===`arrowdown`?-60:0)}snapshot(){return uS(this.game.net,this.game.seed,this.name,this.level,this.game.zones,this.game.growth.save(),this.game.traffic.takingsNow,{on:this.game.money.on,books:this.game.books})}queueSave(){clearTimeout(this.saveTimer),this.saveTimer=window.setTimeout(()=>void this.saveNow(),500)}async saveNow(){clearTimeout(this.saveTimer),this.grown=0;try{await xS(this.snapshot()),this.canSave=!0}catch{this.canSave&&this.ui.toast(`This browser is not keeping saves here. Use Menu, then Save a copy to a file.`,7e3),this.canSave=!1}}exportFile(){let e=URL.createObjectURL(new Blob([JSON.stringify(this.snapshot())],{type:`application/json`})),t=document.createElement(`a`);t.href=e,t.download=`${this.name.replace(/[^\p{L}\p{N}]+/gu,`-`).toLowerCase()}-${new Date().toISOString().slice(0,10)}.json`,t.click(),setTimeout(()=>URL.revokeObjectURL(e),1e4)}async importFile(e){try{let t=gS(JSON.parse(await e.text()));this.name=t.city.name||nw,this.level=t.city.traffic.level,this.load(new bo(t.city.seed,t.network,t.zones,t.city.growth,t.city.takings,t.save.mode,t.city.money)),this.ui.toast(`City opened`)}catch(e){this.ui.toast(e instanceof fS?e.message:`This file could not be read. Your city is unchanged.`,6e3)}}newCity(){this.name=nw,this.load(new bo(tw,void 0,void 0,void 0,void 0,this.game.money.on?`challenge`:`sandbox`))}load(e){this.setMode(`look`),this.game=e,this.view.load(e),this.draw.setGame(e),this.wire(),this.ui.refresh(),this.saveNow()}run(){let e=performance.now(),t=n=>{requestAnimationFrame(t),this.simulate((n-e)/1e3),this.view.frame((n-e)/1e3),e=n,this.ui.track(),this.ui.magnify(this.lens)};requestAnimationFrame(t)}};(async function(e){let t=null,n=``;try{let e=await SS();e&&(t={seed:e.city.seed,name:e.city.name,net:e.network,level:e.city.traffic.level,zones:e.zones,growth:e.city.growth,...e.city.takings&&{takings:e.city.takings},mode:e.save.mode,...e.city.money&&{money:e.city.money}})}catch(e){e instanceof fS&&(n=`${e.message} It has been set aside and a new city started.`)}let r=new rw(e,t);try{let e=localStorage.getItem(`quality`);(e===`low`||e===`medium`||e===`high`)&&r.view.setQuality(e)}catch{}return n&&r.ui.toast(n,7e3),r.run(),r})(document.getElementById(`view`)).then(e=>{Object.assign(window,{app:e})},e=>{console.error(e),document.getElementById(`ui`).innerHTML=`<div class="toast">This phone or browser could not start 3D graphics. Try an up-to-date version of Chrome.</div>`}),`serviceWorker`in navigator&&location.protocol.startsWith(`http`)&&addEventListener(`load`,()=>{navigator.serviceWorker.register(`./sw.js`).catch(()=>{})});