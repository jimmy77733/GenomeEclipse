import{G as pt,S as He,A as Ue,C as ke,V as N,a as mt,I as $t,T as kt,b as qe,D as It,M as _e,c as Bs,d as Vs,e as _t,f as Ze,B as nt,g as fe,L as Zt,h as js,R as Ks,i as Gs,j as qs,k as Mt,P as Ys,O as Qs,F as Xt,U as Et,l as We,W as gt,H as vt,N as zs,m as Ts,n as Jt,o as Zs,p as Xs,q as Js,r as ei,s as ti,t as si,u as ii,v as ni}from"./three-CZByCO-p.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function t(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(s){if(s.ep)return;s.ep=!0;const o=t(s);fetch(s.href,o)}})();const ne={maxDuration:2.8,tentacleSegments:12,pushRadius:2.1,pushStrength:.5,rippleAmp:.08,arriveRippleAmp:.12,longPressMs:420,gripReach:.6,peristalsisPeriod:.45,squeeze:.85,stretch:1.25,junctionPause:.1,junctionSlow:.3,minSpeed:1.5,maxSpeed:4,planDuration:.12,gripDuration:.18,arriveDuration:.28};function ct(n){return n*n*(3-2*n)}function ze(n,e,t){return n+(e-n)*t}function Ls(n,e,t){return Math.hypot(n,e,t)}function et(n){const e=Math.max(1e-4,Ls(n.x,n.y,n.z));return{x:n.x/e,y:n.y/e,z:n.z/e}}function oi(n){const e=et(n),t=Math.abs(e.y)>.88?{x:1,y:0,z:0}:{x:0,y:1,z:0},i=et({x:e.y*t.z-e.z*t.y,y:e.z*t.x-e.x*t.z,z:e.x*t.y-e.y*t.x}),s=et({x:i.y*e.z-i.z*e.y,y:i.z*e.x-i.x*e.z,z:i.x*e.y-i.y*e.x});return{side:i,up:s}}function Ht(n,e,t,i){const s=[];for(let o=0;o<=i;o+=1){const r=o/i,a=1-r;s.push({x:a*a*n.x+2*a*r*e.x+r*r*t.x,y:a*a*n.y+2*a*r*e.y+r*r*t.y,z:a*a*n.z+2*a*r*e.z+r*r*t.z})}return s}function Qe(n,e){const t=Math.max(0,Math.min(n.totalDist,e)),i=n.cumDist,s=n.points;if(t<=0||s.length<2){const h=s[0]??{x:0,y:0,z:0},f=s[1]??h,b=et({x:f.x-h.x,y:f.y-h.y,z:f.z-h.z});return{pos:{...h},dir:b,index:0}}if(t>=n.totalDist){const h=s[s.length-1],f=s[s.length-2],b=et({x:h.x-f.x,y:h.y-f.y,z:h.z-f.z});return{pos:{...h},dir:b,index:s.length-1}}let o=0;for(;o<i.length-1&&i[o+1]<t;)o+=1;const r=i[o],a=i[o+1],l=a>r?(t-r)/(a-r):0,d=s[o],c=s[o+1],u={x:ze(d.x,c.x,l),y:ze(d.y,c.y,l),z:ze(d.z,c.z,l)},p=et({x:c.x-d.x,y:c.y-d.y,z:c.z-d.z});return{pos:u,dir:p,index:o}}function ai(n=2){const e={x:0,y:0,z:0,dir:{x:0,y:0,z:1},along:1,across:1,planScan:0,ripples:[],flash:[],tentacles:[]};let t="idle",i=0,s=0,o=null,r=0,a=ne.minSpeed,l=!1,d=!1,c=0,u="left",p=0,h=null,f={x:0,y:0,z:0};function b(m){const g=Math.max(1,m.points.length-1),C=m.junctions.length;let y=ne.planDuration+ne.gripDuration+ne.arriveDuration+C*ne.junctionPause,I=Math.max(.15,ne.maxDuration-y);if(m.totalDist/ne.maxSpeed>I){const H=Math.max(.2,(ne.maxDuration-m.totalDist/ne.maxSpeed)/Math.max(.01,y));y*=H,I=Math.max(.15,ne.maxDuration-y)}const $=m.totalDist/I;if(m.totalDist/ne.maxSpeed<=I){const H=.8+.22*g;a=Math.min(ne.maxSpeed,Math.max(ne.minSpeed,m.totalDist/H))}else a=Math.max(ne.minSpeed,$)}function w(m,g=ne.gripReach){if(!o)return;p=r;const C=Qe(o,r+g),y=u==="left"?1:-1;h={x:C.pos.x+m.side.x*.08*y,y:C.pos.y+m.side.y*.08*y,z:C.pos.z+m.side.z*.08*y},f={x:e.x-m.side.x*.08*y,y:e.y-m.side.y*.08*y,z:e.z-m.side.z*.08*y},e.flash.push({...h})}return{get phase(){return t},get progress(){return t==="idle"?0:t==="arrive"?1:!o||o.totalDist<=.001?0:Math.min(1,Math.max(0,r/o.totalDist))},pose(){return e},setReduced(m){d=m},setDetailOpen(m){},setGrabs(){},travelTo(m){if(l=!1,s=0,!m||m.points.length<2||m.totalDist<.001){m&&m.points[0]&&(e.x=m.points[0].x,e.y=m.points[0].y,e.z=m.points[0].z),t="arrive",i=0;return}if(o=m,r=0,c=0,u="left",h=null,b(m),i=0,d){t="glide",a=Math.max(ne.minSpeed,m.totalDist/.6);return}m.totalDist<.8?t="glide":t="plan"},start(m){const g={x:e.x,y:e.y,z:e.z},C=Ls(m.x-g.x,m.y-g.y,m.z-g.z),y={points:[g,{...m}],cumDist:[0,C],totalDist:C,junctions:[]};this.travelTo(y)},dragTo(m){l=!0,t="idle",o=null,s=0,e.x=m.x,e.y=m.y,e.z=m.z,e.along=1,e.across=1,e.tentacles=[],e.flash=[],e.routePoints=void 0},release(){l=!1},resetToHub(){l=!1,t="idle",o=null,r=0,i=0,s=0,e.x=0,e.y=0,e.z=0,e.dir={x:0,y:0,z:1},e.along=1,e.across=1,e.tentacles=[],e.flash=[],e.routePoints=void 0},update(m,g){if(e.ripples=[],e.flash=[],e.tentacles=[],l)return!1;if(t==="idle"||!o)return e.routePoints=void 0,!1;i+=m,s+=m,s>=2.45&&t!=="arrive"&&(r=o.totalDist,t="arrive",i=0);const C=g?Math.max(.15,40*g):ne.gripReach,y=e.dir,I=oi(y),$=d?4:ne.tentacleSegments;let H=!1;if(e.routePoints=o.points,e.routeProgress=Math.min(1,Math.max(0,r/Math.max(.001,o.totalDist))),e.speed=a,e.currentDist=r,e.activeRoute=o,t==="plan"){const O=Math.min(1,i/ne.planDuration);e.planScan=O,e.along=ze(1,.92,ct(O)),e.across=ze(1,1.06,ct(O)),i>=ne.planDuration&&(t="grip",i=0)}else if(t==="grip"){const O=ct(Math.min(1,i/ne.gripDuration));if(e.along=ze(.92,1.04,O),e.across=ze(1.06,.96,O),!d){w(I,C);const U=C*O,K=Qe(o,r+U),L={x:K.pos.x-e.x+I.side.x*.08,y:K.pos.y-e.y+I.side.y*.08,z:K.pos.z-e.z+I.side.z*.08},A=Ht({x:0,y:0,z:0},{x:L.x*.5+I.up.x*.1,y:L.y*.5+I.up.y*.1,z:L.z*.5+I.up.z*.1},L,$);e.tentacles=[A,[]],e.flash=[K.pos]}i>=ne.gripDuration&&(t="glide",i=0,e.ripples.push({x:e.x,y:e.y,z:e.z,amp:ne.rippleAmp}))}else if(t==="glide"){r+=a*m;const O=Qe(o,r);if(e.x=O.pos.x,e.y=O.pos.y,e.z=O.pos.z,e.dir=O.dir,!d&&c<o.junctions.length){const U=o.junctions[c];r>=U.dist&&(c+=1,t="junction",i=0,e.ripples.push({x:U.node.x,y:U.node.y,z:U.node.z,amp:.12}),e.flash.push({x:e.x,y:e.y,z:e.z}))}if(d)e.along=1,e.across=1;else{const U=ne.peristalsisPeriod,K=i%U/U;if(K<.5){const T=Math.sin(K*Math.PI*2);e.along=ze(1,ne.stretch,T),e.across=ze(1,ne.squeeze,T)}else{const T=Math.sin((K-.5)*Math.PI*2);e.along=ze(ne.stretch,1,T),e.across=ze(ne.squeeze,1,T)}const L=C,A=L*.7;if(!h||r-p>=A){h&&(f={...h}),u=u==="left"?"right":"left",p=r;const T=Math.min(o.totalDist,r+L),V=Qe(o,T),Y=u==="left"?1:-1;h={x:V.pos.x+I.side.x*.08*Y,y:V.pos.y+I.side.y*.08*Y,z:V.pos.z+I.side.z*.08*Y},e.flash.push({...h})}const x={x:h.x-e.x,y:h.y-e.y,z:h.z-e.z},M={x:x.x*.5+I.up.x*.08,y:x.y*.5+I.up.y*.08,z:x.z*.5+I.up.z*.08},v=Ht({x:0,y:0,z:0},M,x,$),S=Math.min(1,Math.max(0,(r-p)/A)),z=u==="left"?-1:1,R=Math.min(o.totalDist,r+L*1.05),D=Qe(o,R),F={x:D.pos.x+I.side.x*.08*z,y:D.pos.y+I.side.y*.08*z,z:D.pos.z+I.side.z*.08*z},E=Math.sin(S*Math.PI)*.12,_={x:ze(f.x,F.x,S)+I.up.x*E,y:ze(f.y,F.y,S)+I.up.y*E,z:ze(f.z,F.z,S)+I.up.z*E},k={x:_.x-e.x,y:_.y-e.y,z:_.z-e.z},W={x:k.x*.5+I.up.x*(.06+E*.5),y:k.y*.5+I.up.y*(.06+E*.5),z:k.z*.5+I.up.z*(.06+E*.5)},q=Ht({x:0,y:0,z:0},W,k,$);u==="left"?e.tentacles=[v,q]:e.tentacles=[q,v]}if(r>=o.totalDist){const U=o.points[o.points.length-1];e.x=U.x,e.y=U.y,e.z=U.z,t="arrive",i=0}}else if(t==="junction"){r+=a*ne.junctionSlow*m;const O=Qe(o,r);e.x=O.pos.x,e.y=O.pos.y,e.z=O.pos.z,e.dir.x=ze(e.dir.x,O.dir.x,.2),e.dir.y=ze(e.dir.y,O.dir.y,.2),e.dir.z=ze(e.dir.z,O.dir.z,.2),e.dir=et(e.dir),i>=ne.junctionPause&&(t="glide",i=0)}else if(t==="arrive"){const O=Math.min(1,i/ne.arriveDuration);e.along=ze(ne.stretch,1,ct(O)),e.across=ze(ne.squeeze,1,ct(O));const U=Math.max(.06,Math.min(ne.arriveDuration,2.78-s));i>=U&&(t="idle",o=null,e.along=1,e.across=1,e.ripples.push({x:e.x,y:e.y,z:e.z,amp:ne.arriveRippleAmp}),e.flash.push({x:e.x,y:e.y,z:e.z}),H=!0)}return H}}}function es(n="#2ac8e8",e="#9ff4ff"){return new He({uniforms:{uTime:{value:0},uBaseColor:{value:new ke(n)},uGlowColor:{value:new ke(e)},uGloss:{value:65},uWetIntensity:{value:1}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vWorldPos;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = -mv.xyz;
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      precision highp float;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vWorldPos;

      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uGlowColor;
      uniform float uGloss;
      uniform float uWetIntensity;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vView);
        float NdotV = max(0.0, dot(N, V));

        // Wrap diffuse (0.4) SSS approximation
        vec3 L = normalize(vec3(0.5, 0.8, 0.3));
        float wrap = 0.4;
        float diff = max(0.0, (dot(N, L) + wrap) / (1.0 + wrap));

        // Fresnel rim glow
        float fresnel = pow(1.0 - NdotV, 3.0) * 1.35;

        // Blinn-Phong specular with animated flow shimmer
        vec3 H = normalize(L + V);
        float NdotH = max(0.0, dot(N, H));
        float spec = pow(NdotH, uGloss);
        float flow = sin(vWorldPos.y * 14.0 + vWorldPos.x * 10.0 + uTime * 4.0) * 0.5 + 0.5;
        spec *= (0.7 + 0.6 * flow * uWetIntensity);

        vec3 col = uBaseColor * (0.28 + 0.72 * diff) + uGlowColor * fresnel + vec3(0.9, 0.98, 1.0) * spec * 0.85;
        float alpha = 0.65 + fresnel * 0.35;
        gl_FragColor = vec4(col, alpha);
      }
    `,transparent:!0,depthWrite:!1})}function ri(n=!1){const e=new pt;e.name="spider-rig";const t=n?6:8,i=t/2,s=es("#1fa8d6","#9ff4ff"),o=new He({uniforms:{uColor:{value:new ke("#7ce8ff")},uOpacity:{value:.6}},vertexShader:`
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      precision highp float;
      varying vec3 vNormal;
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        gl_FragColor = vec4(uColor, uOpacity);
      }
    `,transparent:!0,depthWrite:!1,blending:Ue}),r=n?10:14,a=n?5:6,l=[],d=[],c=[new N,new N(0,.1,0),new N(0,.2,0),new N(0,.3,0)],u=new mt(.016,6,5),p=es("#42d9ff","#c2f8ff"),h=new $t(u,p,t*2);h.frustumCulled=!1,e.add(h);for(let M=0;M<t;M++){const v=M<i,z=(v?M:M-i)/Math.max(1,i-1)*2-1,R=(v?Math.PI*.5:-Math.PI*.5)+z*(Math.PI*.25),D=Math.PI*.1*(1-Math.abs(z)),F=.14,E=new N(Math.sin(R)*Math.cos(D)*F,Math.sin(D)*F-.02,Math.cos(R)*Math.cos(D)*F),_=v?M%2===0:(M-i)%2===1;l.push({index:M,side:v?"left":"right",group:_?"A":"B",rootOffset:E,rootWorld:new N,kneeWorld:new N,ankleWorld:new N,tipWorld:new N,stanceWorld:new N,targetWorld:new N,phase:"stance",phaseProgress:1,lastLiftDuration:0});const k=new kt(new qe(c),r,.02,a,!1);k.attributes.position.usage=It;const W=new _e(k,s);W.frustumCulled=!1,e.add(W),d.push(W)}const f=n?4:8,b=Array.from({length:f},()=>({active:!1,legIndex:-1,particles:Array.from({length:8},()=>new N),prevParticles:Array.from({length:8},()=>new N),fixedStart:new N,lifeTime:0,maxLife:.35})),w=Array.from({length:f},()=>{const M=new kt(new qe(c),8,.008,4,!1);M.attributes.position.usage=It;const v=new _e(M,o);return v.visible=!1,v.frustumCulled=!1,e.add(v),v}),m=n?10:24,g=Array.from({length:m},()=>({active:!1,pos:new N,vel:new N,scale:.015,life:0,maxLife:.8})),C=new mt(.012,6,5),y=new $t(C,p,m);y.frustumCulled=!1,e.add(y);const I=new Bs,$=new N,H=new N,O=new N;function U(M,v){const S=g.find(z=>!z.active);S&&(S.active=!0,S.pos.copy(M),S.vel.copy(v),S.scale=.016,S.life=0,S.maxLife=.65)}function K(M,v,S,z,R,D,F,E,_){const k=D+F+E;if(M.distanceTo(v)>=k*.99){$.subVectors(v,M).normalize(),S.copy(M).addScaledVector($,D),z.copy(S).addScaledVector($,F),R.copy(z).addScaledVector($,E);return}S.lengthSq()<.001&&(S.copy(M).addScaledVector(_,D),z.copy(S).add(new N(0,-F,0)),R.copy(v));for(let q=0;q<3;q++)R.copy(v),$.subVectors(z,R).normalize(),z.copy(R).addScaledVector($,E),$.subVectors(S,z).normalize(),S.copy(z).addScaledVector($,F),S.addScaledVector(_,.03*k),$.subVectors(S,M).normalize(),S.copy(M).addScaledVector($,D),$.subVectors(z,S).normalize(),z.copy(S).addScaledVector($,F),$.subVectors(R,z).normalize(),R.copy(z).addScaledVector($,E)}function L(M,v,S,z,R){const D=new qe(v),F=D.computeFrenetFrames(z,!1),E=M.geometry.attributes.position,_=new N;let k=0;for(let W=0;W<=z;W++){const q=W/z;D.getPointAt(q,_);const T=F.normals[W],V=F.binormals[W],Y=S*(1-.65*q);for(let Q=0;Q<=R;Q++){const te=Q/R*Math.PI*2,ae=Math.sin(te),ie=-Math.cos(te),re=ie*T.x+ae*V.x,le=ie*T.y+ae*V.y,Te=ie*T.z+ae*V.z;E.setXYZ(k,_.x+Y*re,_.y+Y*le,_.z+Y*Te),k+=1}}E.needsUpdate=!0}let A=0,x="A";return{group:e,legCount:t,update({bodyPos:M,bodyDir:v,speed:S,dt:z,worldPerPx:R,reducedMotion:D,degrade:F,pathSampler:E,currentPathDist:_,onPlant:k}){s.uniforms.uTime.value+=z;const q=Math.max(.25,Math.min(1.4,(n?56:64)*R)),T=3.5*R,V=.35*q,Y=.4*q,Q=.25*q,te=Math.min(1.4*q,Math.max(.6*q,S*.45)),ae=Math.max(.28,Math.min(.6,te/Math.max(.2,S)));A+=z;const ie=S>=1.5&&!D,re=A%ae/ae;ie&&(x=re<.5?"A":"B");const le=v.clone().normalize(),Te=new N(0,1,0),me=new N().crossVectors(le,Te).normalize(),Se=new N().crossVectors(me,le).normalize(),xe=D?0:.06*q*Math.abs(Math.sin(Math.PI*2*re)),ge=D?0:(x==="A"?1:-1)*.07,Ne=Math.min(.1,S*.025);for(let Z=0;Z<l.length;Z++){const j=l[Z];j.rootWorld.copy(M).addScaledVector(me,j.rootOffset.x).addScaledVector(Se,j.rootOffset.y+xe).addScaledVector(le,j.rootOffset.z);const ve=j.side==="left"?1:-1,we=new N().addScaledVector(me,ve*.8).addScaledVector(Se,.6).normalize(),$e=ie?j.group===x:Math.floor(re*t)===Z,Ae=_+te*.65,he=E(Ae),Ie=.65*q*(j.side==="left"?1:-1);if(H.copy(he.pos).addScaledVector(me,Ie),j.phase==="stance"){j.stanceWorld.lengthSq()<.001&&(j.stanceWorld.copy(H),j.tipWorld.copy(H)),j.tipWorld.copy(j.stanceWorld);const Re=j.rootWorld.distanceTo(j.stanceWorld);if($e&&(Re>.6*te||Re>.95*q)&&(j.phase="lift",j.phaseProgress=0,j.targetWorld.copy(H),F<3&&!D)){const P=b.find(G=>!G.active);if(P){P.active=!0,P.legIndex=Z,P.lifeTime=0,P.fixedStart.copy(j.stanceWorld);for(let G=0;G<P.particles.length;G++){const ee=G/7;P.particles[G].lerpVectors(j.stanceWorld,j.tipWorld,ee),P.prevParticles[G].copy(P.particles[G])}}}}else if(j.phase==="lift"||j.phase==="swing"){j.phaseProgress+=z/(ae*.5);const Re=Math.min(1,j.phaseProgress),P=D?.02*q:.25*q*Math.sin(Math.PI*Re);j.tipWorld.lerpVectors(j.stanceWorld,j.targetWorld,Re),j.tipWorld.addScaledVector(Se,P),Re>=1&&(j.phase="stance",j.stanceWorld.copy(j.targetWorld),j.tipWorld.copy(j.targetWorld),k&&k(j.stanceWorld))}K(j.rootWorld,j.tipWorld,j.kneeWorld,j.ankleWorld,j.tipWorld,V,Y,Q,we),I.makeTranslation(j.kneeWorld.x,j.kneeWorld.y,j.kneeWorld.z),h.setMatrixAt(Z*2,I),I.makeTranslation(j.ankleWorld.x,j.ankleWorld.y,j.ankleWorld.z),h.setMatrixAt(Z*2+1,I);const Be=[j.rootWorld,j.kneeWorld,j.ankleWorld,j.tipWorld];L(d[Z],Be,T,r,a)}h.instanceMatrix.needsUpdate=!0;const De=new N(0,-.4,0);b.forEach((Z,j)=>{const ve=w[j];if(!Z.active){ve.visible=!1;return}Z.lifeTime+=z;const we=l[Z.legIndex];if(!we||Z.lifeTime>Z.maxLife){Z.active=!1,ve.visible=!1,Z.particles[3]&&U(Z.particles[3],new N(0,-.05,0));return}if(Z.particles[0].copy(Z.fixedStart),Z.particles[7].copy(we.tipWorld),Z.fixedStart.distanceTo(we.tipWorld)>.9*q){Z.active=!1,ve.visible=!1,U(Z.particles[4]||we.tipWorld,new N(0,-.06,0));return}ve.visible=!0;for(let Ae=1;Ae<7;Ae++){const he=Z.particles[Ae],Ie=Z.prevParticles[Ae];$.copy(he),he.x+=(he.x-Ie.x)*.92+De.x*z*z,he.y+=(he.y-Ie.y)*.92+De.y*z*z,he.z+=(he.z-Ie.z)*.92+De.z*z*z,Ie.copy($)}const $e=Z.fixedStart.distanceTo(we.tipWorld)/7;for(let Ae=0;Ae<4;Ae++)for(let he=0;he<7;he++){const Ie=Z.particles[he],Be=Z.particles[he+1];$.subVectors(Be,Ie);const Re=$.length();if(Re>1e-4){const P=(Re-$e)/Re;he>0&&Ie.addScaledVector($,P*.45),he+1<7&&Be.addScaledVector($,-P*.45)}}L(ve,Z.particles,.007,8,4)});let Le=0;return g.forEach((Z,j)=>{if(!Z.active){I.makeScale(0,0,0),y.setMatrixAt(j,I);return}if(Z.life+=z,Z.life>=Z.maxLife){Z.active=!1,I.makeScale(0,0,0),y.setMatrixAt(j,I);return}Le++,Z.vel.y-=.6*z,Z.pos.addScaledVector(Z.vel,z);const ve=Z.scale*(1-Z.life/Z.maxLife);I.makeTranslation(Z.pos.x,Z.pos.y,Z.pos.z),I.scale(O.set(ve,ve*1.5,ve)),y.setMatrixAt(j,I)}),y.instanceMatrix.needsUpdate=!0,y.visible=Le>0,{bob:xe,roll:ge,pitch:Ne}},dispose(){e.traverse(M=>{(M instanceof _e||M instanceof $t)&&M.geometry.dispose()}),s.dispose(),p.dispose(),o.dispose()}}}const li=`
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vWorldPos;

uniform float uTime;
uniform float uMotion;
uniform float uAlong;
uniform float uAcross;
uniform float uJitter;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vec3 pos = position;

  // Two-layer membrane breathing & ripple (Spec B)
  // Low-frequency: 0.6Hz (omega ~= 3.77), amp 0.04
  float lowFreq = sin(uTime * 3.77 + pos.y * 6.0 + pos.x * 4.0) * 0.04 * uMotion;
  // High-frequency ripple: 0.01 amp, increased during anticipate/crawl
  float highFreq = sin(uTime * 18.0 + pos.z * 14.0 + pos.y * 10.0) * (0.01 + uJitter * 0.035) * uMotion;
  pos *= (1.0 + lowFreq + highFreq);

  // Crawl deformation: along and across scaling
  pos.y *= uAlong;
  pos.x *= uAcross;
  pos.z *= uAcross;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = -mv.xyz;
  vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;
  gl_Position = projectionMatrix * mv;
}
`,ci=`
precision highp float;

varying vec3 vNormal;
varying vec3 vView;
varying vec3 vWorldPos;

uniform float uTime;
uniform float uPulse;

void main() {
  vec3 n = normalize(vNormal);
  vec3 view = normalize(vView);
  float ndotv = max(0.0, dot(n, view));

  // Fresnel edge glow (Spec D 4.3: pow(1 - dot(N,V), 3.0) * 1.25, #9FF4FF)
  float fresnel = pow(1.0 - ndotv, 3.0) * 1.25;

  // Subsurface scattering & wrap diffuse (0.4)
  vec3 L = normalize(vec3(0.5, 0.8, 0.3));
  float wrap = 0.4;
  float diff = max(0.0, (dot(n, L) + wrap) / (1.0 + wrap));

  vec3 innerWarm = vec3(0.95, 0.42, 0.65);
  vec3 cyanEdge = vec3(0.62, 0.95, 1.0);
  vec3 col = mix(innerWarm, cyanEdge, fresnel) * (0.45 + 0.55 * diff);

  // Blinn-Phong wet specular with animated flow shimmer
  vec3 H = normalize(L + view);
  float ndoth = max(0.0, dot(n, H));
  float spec = pow(ndoth, 80.0);
  float flowNoise = sin(vWorldPos.y * 14.0 + vWorldPos.x * 10.0 + uTime * 3.5) * 0.5 + 0.5;
  spec *= (0.7 + 0.6 * flowNoise);
  col += vec3(0.95, 0.98, 1.0) * spec * 0.9;

  // Action potential flash arriving at soma
  col += vec3(0.65, 0.85, 1.0) * uPulse * 0.7;

  // Backside slightly darker (DoubleSide)
  if (!gl_FrontFacing) {
    col *= 0.58;
  }

  float alpha = 0.42 + fresnel * 0.48 + uPulse * 0.2;
  gl_FragColor = vec4(col, alpha);
}
`,ts=`
attribute float aAlong;

varying vec3 vNormal;
varying vec3 vView;
varying float vAlong;

uniform float uTime;
uniform float uMotion;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vAlong = aAlong;
  vec3 pos = position;

  // Dynamic organic sway based on aAlong
  float sway = sin(uTime * 0.7 + aAlong * 3.5) * aAlong * 0.05 * uMotion;
  pos.x += sway;
  pos.z += cos(uTime * 0.65 + aAlong * 3.0) * aAlong * 0.04 * uMotion;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`,ss=`
precision highp float;

varying vec3 vNormal;
varying vec3 vView;
varying float vAlong;

uniform float uTime;
uniform float uMotion;
uniform float uIsAxon;

void main() {
  vec3 n = normalize(vNormal);
  float fres = pow(1.0 - max(0.0, dot(n, normalize(vView))), 1.8);

  // Action potential wave traveling along aAlong (every 2.0s)
  float wave = fract(uTime * 0.5 - (uIsAxon > 0.5 ? vAlong : (1.0 - vAlong)));
  float ap = smoothstep(0.08, 0.0, abs(wave - 0.5)) * uMotion;

  // Saltatory jump boost along axon nodes
  if (uIsAxon > 0.5) {
    float nodeBand = smoothstep(0.12, 0.0, abs(sin(vAlong * 24.0)));
    ap *= (1.0 + nodeBand * 1.5);
  }

  vec3 baseCol = vec3(0.2, 0.6, 0.85);
  vec3 glowCol = vec3(0.8, 1.0, 1.0);
  vec3 col = mix(baseCol, glowCol, fres * 0.6 + ap * 0.9);

  float alpha = 0.38 + fres * 0.42 + ap * 0.55;
  gl_FragColor = vec4(col, alpha);
}
`;function Ut(n,e,t,i=6){const s=new qe(n),o=Math.max(6,n.length*2),r=s.computeFrenetFrames(o,!1),a=o+1,l=a*i,d=new Float32Array(l*3),c=new Float32Array(l*3),u=new Float32Array(l),p=[];for(let f=0;f<a;f+=1){const b=f/o,w=s.getPointAt(b),m=e*(1-b)+t*b,g=r.normals[f]||new N(0,1,0),C=r.binormals[f]||new N(1,0,0);for(let y=0;y<i;y+=1){const I=y/i*Math.PI*2,$=Math.sin(I),H=Math.cos(I),O=g.x*H+C.x*$,U=g.y*H+C.y*$,K=g.z*H+C.z*$,L=f*i+y;d[L*3]=w.x+O*m,d[L*3+1]=w.y+U*m,d[L*3+2]=w.z+K*m,c[L*3]=O,c[L*3+1]=U,c[L*3+2]=K,u[L]=b}}for(let f=0;f<o;f+=1)for(let b=0;b<i;b+=1){const w=f*i+b,m=f*i+(b+1)%i,g=(f+1)*i+b,C=(f+1)*i+(b+1)%i;p.push(w,g,m,m,g,C)}const h=new nt;return h.setAttribute("position",new fe(d,3)),h.setAttribute("normal",new fe(c,3)),h.setAttribute("aAlong",new fe(u,1)),h.setIndex(p),h}function di(n,e,t=!1,i={}){const s=new pt,o=new pt;s.add(o);const r=t?3:5,a=new Vs(.22,r),l=new He({uniforms:{uTime:{value:0},uMotion:{value:1},uAlong:{value:1},uAcross:{value:1},uJitter:{value:0},uPulse:{value:0}},vertexShader:li,fragmentShader:ci,transparent:!0,depthWrite:!1,side:_t,blending:Ue}),d=new _e(a,l);d.renderOrder=2,o.add(d);const c=new mt(.09,t?12:16,t?8:12),u=new Ze({color:new ke("#5842c2"),transparent:!0,opacity:.75,depthWrite:!1,blending:Ue}),p=new _e(c,u);p.position.set(.02,.02,.01),p.renderOrder=1,o.add(p);let h=null;if(!t){const k=new mt(.03,10,8),W=new Ze({color:new ke("#fff6bb"),transparent:!0,opacity:.95,depthWrite:!1,blending:Ue});h=new _e(k,W),h.position.set(.035,.03,.015),h.renderOrder=1,o.add(h)}const f=new He({uniforms:{uTime:{value:0},uMotion:{value:1},uIsAxon:{value:0}},vertexShader:ts,fragmentShader:ss,transparent:!0,depthWrite:!1,side:_t,blending:Ue}),b=new He({uniforms:{uTime:{value:0},uMotion:{value:1},uIsAxon:{value:1}},vertexShader:ts,fragmentShader:ss,transparent:!0,depthWrite:!1,side:_t,blending:Ue}),w=new pt;o.add(w);const m=t?4:7,g=[];for(let k=0;k<m;k+=1){const W=k/m*Math.PI*2,q=(k%3-1)*.35,T=.42+k%2*.12,V=new N(Math.cos(W)*.2,q*.2,Math.sin(W)*.2),Y=new N(Math.cos(W)*(.2+T*.5),q+.05,Math.sin(W)*(.2+T*.5)),Q=new N(Math.cos(W)*(.2+T),q+.1,Math.sin(W)*(.2+T)),te=Ut([V,Y,Q],.035,.016,5),ae=new _e(te,f);w.add(ae),g.push(ae),[-.32,.32].forEach(ie=>{const re=W+ie,le=.28,Te=Q.clone(),me=new N(Q.x+Math.cos(re)*le*.5,Q.y+.05,Q.z+Math.sin(re)*le*.5),Se=new N(Q.x+Math.cos(re)*le,Q.y+.08,Q.z+Math.sin(re)*le),xe=Ut([Te,me,Se],.015,.004,5),de=new _e(xe,f);w.add(de),g.push(de)})}const C=new pt;o.add(C);const y=1.15,I=[],$=8;for(let k=0;k<=$;k+=1){const W=k/$;I.push(new N(Math.sin(W*1.5)*.12,-.2-W*y,Math.cos(W*1.2)*.08))}const H=Ut(I,.024,.012,6),O=new _e(H,b);C.add(O);const U=t?4:7,K=[],L=new Ze({color:new ke("#75e2ff"),transparent:!0,opacity:.38,depthWrite:!1,blending:Ue});for(let k=0;k<U;k+=1){const W=(k+.5)/U,q=new qe(I).getPointAt(W),T=new kt(new qe([new N(q.x,q.y+.045,q.z),new N(q.x,q.y-.045,q.z)]),4,.026,6,!1),V=new _e(T,L);C.add(V),K.push(V)}const A=[],x=new mt(.02,8,6),M=new Ze({color:new ke("#bdf8ff"),transparent:!0,opacity:.88,depthWrite:!1,blending:Ue}),v=I[I.length-1]||new N,S=t?3:5;for(let k=0;k<S;k+=1){const W=new _e(x,M),q=k/S*Math.PI*2;W.position.set(v.x+Math.cos(q)*.04,v.y-.03-k%2*.02,v.z+Math.sin(q)*.04),C.add(W),A.push(W)}const z=ri(t);s.add(z.group);const R=4,D=8,F=[new N,new N(0,.05,0),new N(0,.1,0)],E=Array.from({length:R},()=>{const k=new kt(new qe(F),D,.012,4,!1);k.attributes.position.usage=It;const W=new _e(k,f);return W.frustumCulled=!1,o.add(W),W});let _=!1;return{object:s,setDetailOpen(k){_=k},apply(k,W,q,T=1,V=.012){const Y=new N(k.x,k.y,k.z),Q=new N(k.dir.x,k.dir.y,k.dir.z),te=k.currentDist??0,ae=k.speed??(q>.05?1.8:0),ie=xe=>{if(k.activeRoute){const de=Qe(k.activeRoute,xe);return{pos:new N(de.pos.x,de.pos.y,de.pos.z),dir:new N(de.dir.x,de.dir.y,de.dir.z)}}return{pos:Y.clone().addScaledVector(Q,xe-te),dir:Q.clone()}},{bob:re,roll:le,pitch:Te}=z.update({bodyPos:Y,bodyDir:Q,speed:ae,dt:.016,worldPerPx:V,reducedMotion:q<.1,degrade:0,pathSampler:ie,currentPathDist:te,onPlant:i.onPlant});if(_){const xe=t?.5:.7,de=t?-.15:-.25;s.position.set(k.x,k.y+re,k.z+de),s.scale.setScalar(T*xe);const ge=t?.45:.65;w.scale.set(ge,ge,ge),C.scale.set(ge+.1,ge+.1,ge+.1)}else s.position.set(k.x,k.y+re,k.z),s.scale.setScalar(T),w.scale.set(1,1,1),C.scale.set(1,1,1);const me=s.scale.x;z.group.scale.setScalar(1/me),z.group.position.set(-s.position.x/me,-s.position.y/me,-s.position.z/me),o.lookAt(k.x+k.dir.x,k.y+k.dir.y,k.z+k.dir.z),o.rotateX(Math.PI/2+Te),o.rotateZ(le),l.uniforms.uTime.value=W,l.uniforms.uMotion.value=q,l.uniforms.uAlong.value=k.along,l.uniforms.uAcross.value=k.across,l.uniforms.uJitter.value=k.along<.9?1:0,l.uniforms.uPulse.value=k.flash.length>0?1:0,f.uniforms.uTime.value=W,f.uniforms.uMotion.value=q,b.uniforms.uTime.value=W,b.uniforms.uMotion.value=q;const Se=.7+.3*Math.sin(W*3.5);A.forEach(xe=>{xe.scale.setScalar(Se)}),E.forEach((xe,de)=>{const ge=de/R*Math.PI*.8-Math.PI*.4,Ne=Math.sin(W*3.5+de*1.5)*.02,De=[new N(Math.sin(ge)*.18,.18,Math.cos(ge)*.18),new N(Math.sin(ge)*.24+Ne,.24,Math.cos(ge)*.24),new N(Math.sin(ge)*.28+Ne*1.5,.28,Math.cos(ge)*.28)],Le=new qe(De),Z=Le.computeFrenetFrames(D,!1),j=xe.geometry.attributes.position,ve=new N,we=new N,$e=Math.max(.003,.75*V/Math.max(.001,T));let Ae=0;for(let he=0;he<=D;he++){Le.getPointAt(he/D,ve);const Ie=Z.normals[he],Be=Z.binormals[he];for(let Re=0;Re<=4;Re++){const P=Re/4*Math.PI*2;we.x=-Math.cos(P)*Ie.x+Math.sin(P)*Be.x,we.y=-Math.cos(P)*Ie.y+Math.sin(P)*Be.y,we.z=-Math.cos(P)*Ie.z+Math.sin(P)*Be.z,we.normalize(),j.setXYZ(Ae,ve.x+$e*we.x,ve.y+$e*we.y,ve.z+$e*we.z),Ae++}}j.needsUpdate=!0})},dispose(){z.dispose(),a.dispose(),l.dispose(),c.dispose(),u.dispose(),h?.geometry.dispose(),h?.material?.dispose(),f.dispose(),b.dispose(),L.dispose(),x.dispose(),M.dispose(),g.forEach(k=>k.geometry.dispose()),H.dispose(),K.forEach(k=>k.geometry.dispose()),E.forEach(k=>k.geometry.dispose())}}}const ui={tech:"#ff4fd8",mfg:"#3dfff2",build:"#f0c84a",logi:"#7cff6b",health:"#4cc9ff",fin:"#c084fc",law:"#ff7a45",edu:"#ffe14a",creative:"#ff4d8d",biz:"#5b8cff",retail:"#ff5d5d",agri:"#9dff57",energy:"#ffb020",sci:"#67f7ff",care:"#ff9ad5",security:"#b388ff",sport:"#ff6ec7",telecom:"#49f2c8"},fi={x:0,y:0,z:0},hi={health:[1.3,9.33,.83],care:[-3.69,9.2,-.84],edu:[-.19,7.81,-2.99],creative:[-1.88,6.6,2.09],sport:[-7.05,7.55,1.45],biz:[9.08,5.21,-.01],retail:[7.35,1.24,2.88],fin:[5.61,6.4,-3.7],law:[4.61,6.49,1.4],security:[1.19,4.84,4.96],tech:[-1.03,-6.56,-6.49],sci:[-3.51,-6.26,-1.83],telecom:[-5.33,-5.95,-5.81],mfg:[3.12,-6.64,-.81],build:[-.74,-9.42,1.46],energy:[-.09,-8.81,-2.84],logi:[5.14,-3.4,3.65],agri:[2.37,-7.07,3.5]};function pi(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function Xe(n){const e=n.replace("#","");return[parseInt(e.slice(0,2),16)/255,parseInt(e.slice(2,4),16)/255,parseInt(e.slice(4,6),16)/255]}function mi(n){const e=pi(20261010),t=[],i=[],s=[],o=Math.PI*(3-Math.sqrt(5));for(const r of n.industries){const a=hi[r.id]??[0,8,0],l={x:a[0],y:a[1],z:a[2]},d=ui[r.id]??"#8cf",c=r.mids.reduce((h,f)=>h+f.leaves.length,0);t.push({id:r.id,name:r.name,shortName:r.shortName,...l,color:d,leafCount:c});const u=Math.max(.001,Math.hypot(l.x,l.y,l.z)),p={x:l.x/u,y:l.y/u,z:l.z/u};r.mids.forEach((h,f)=>{const b=f*o,w=1.35+e()*.85,m={x:l.x+Math.cos(b)*w+p.x*.45,y:l.y+Math.sin(b)*w*.85+p.y*.45,z:l.z+(e()-.5)*1.5+p.z*.45};i.push({id:h.id,industryId:r.id,name:h.name,shortName:h.shortName,color:d,...m}),h.leaves.forEach((g,C)=>{const y=C*o+e()*.4,I=.22+.78*Math.sqrt((C+.5)/Math.max(1,h.leaves.length));s.push({id:g.id,midId:h.id,industryId:r.id,level:g.level,color:d,x:m.x+Math.cos(y)*I*(.9+e()*.4)+p.x*.15,y:m.y+Math.sin(y)*I*(.75+e()*.3)+p.y*.15,z:m.z+(e()-.5)*I+p.z*.15})})})}return{hub:fi,clusters:t,mids:i,nodes:s}}const Ps=[["health","care"],["health","edu"],["care","edu"],["edu","creative"],["creative","sport"],["fin","law"],["fin","biz"],["biz","retail"],["law","security"],["tech","sci"],["tech","telecom"],["sci","telecom"],["mfg","build"],["mfg","energy"],["energy","build"]],gi=Ps;function St(n,e,t,i=16){const s=[],o=[0];let r=0;for(let a=0;a<=i;a+=1){const l=a/i,d=1-l,c=d*d,u=2*d*l,p=l*l,h={x:c*n.x+u*e.x+p*t.x,y:c*n.y+u*e.y+p*t.y,z:c*n.z+u*e.z+p*t.z};if(s.push(h),a>0){const f=s[a-1],b=Math.hypot(h.x-f.x,h.y-f.y,h.z-f.z);r+=b,o.push(r)}}return{points:s,cumDist:o,length:r}}function vi(n){const e=new Map,t=new Map,i=[],s=[.35,.9,1];e.set("c_hub",{id:"c_hub",type:"cluster",entityId:"hub",x:0,y:0,z:0,color:s,neighborEdges:[]});for(const l of n.clusters){const d=Xe(l.color);e.set(`c_${l.id}`,{id:`c_${l.id}`,type:"cluster",entityId:l.id,x:l.x,y:l.y,z:l.z,color:d,neighborEdges:[]})}const o=e.get("c_hub");for(const l of n.clusters){const d=e.get(`c_${l.id}`);if(!d)continue;const c=(o.x+d.x)*.5,u=(o.y+d.y)*.5,p=(o.z+d.z)*.5,h={x:c,y:u+.25,z:p},f=St(o,h,d,16),b=`trunk_hub_${l.id}`,w={id:b,type:"trunk",from:o.id,to:d.id,points:f.points,cumDist:f.cumDist,length:f.length,fromColor:o.color,toColor:d.color};t.set(b,w),i.push(w),o.neighborEdges.push(b),d.neighborEdges.push(b)}for(const l of n.mids){const d=Xe(l.color);e.set(`m_${l.id}`,{id:`m_${l.id}`,type:"mid",entityId:l.id,x:l.x,y:l.y,z:l.z,color:d,neighborEdges:[]})}for(const l of n.nodes){const d=Xe(l.color);e.set(`l_${l.id}`,{id:`l_${l.id}`,type:"leaf",entityId:l.id,x:l.x,y:l.y,z:l.z,color:d,neighborEdges:[]})}for(const[l,d]of Ps){const c=e.get(`c_${l}`),u=e.get(`c_${d}`);if(!c||!u)continue;const p=(c.x+u.x)/2,h=(c.y+u.y)/2,f=(c.z+u.z)/2,b=Math.hypot(u.x-c.x,u.y-c.y,u.z-c.z),w=Math.max(.01,Math.hypot(p,h,f)),m=b*.12,g={x:p+p/w*m,y:h+h/w*m,z:f+f/w*m},C=St(c,g,u,16),y=`trunk_${l}_${d}`,I={id:y,type:"trunk",from:c.id,to:u.id,points:C.points,cumDist:C.cumDist,length:C.length,fromColor:c.color,toColor:u.color};t.set(y,I),i.push(I),c.neighborEdges.push(y),u.neighborEdges.push(y)}for(const l of n.mids){const d=e.get(`c_${l.industryId}`),c=e.get(`m_${l.id}`);if(!d||!c)continue;const u=(d.x+c.x)/2,p=(d.y+c.y)/2,h=(d.z+c.z)/2,f={x:u,y:p,z:h+.1},b=St(d,f,c,12),w=`cm_${l.industryId}_${l.id}`,m={id:w,type:"cluster-mid",from:d.id,to:c.id,points:b.points,cumDist:b.cumDist,length:b.length,fromColor:d.color,toColor:c.color};t.set(w,m),d.neighborEdges.push(w),c.neighborEdges.push(w)}for(const l of n.nodes){const d=e.get(`m_${l.midId}`),c=e.get(`l_${l.id}`);if(!d||!c)continue;const u=(d.x+c.x)/2,p=(d.y+c.y)/2,h=(d.z+c.z)/2,b=St(d,{x:u,y:p,z:h},c,8),w=`ml_${l.midId}_${l.id}`,m={id:w,type:"mid-leaf",from:d.id,to:c.id,points:b.points,cumDist:b.cumDist,length:b.length,fromColor:d.color,toColor:c.color};t.set(w,m),d.neighborEdges.push(w),c.neighborEdges.push(w)}return{nodes:e,edges:t,trunks:i,findClosestPointOnGraph:(l,d,c,u=80)=>{let p=u,h=null;for(const[f,b]of t)for(let w=0;w<b.points.length-1;w+=1){const m=b.points[w],g=b.points[w+1],C=l(m),y=l(g);if(!C.visible&&!y.visible)continue;const I=y.x-C.x,$=y.y-C.y,H=I*I+$*$,O=H>.001?Math.max(0,Math.min(1,((d-C.x)*I+(c-C.y)*$)/H)):0,U=C.x+O*I,K=C.y+O*$,L=Math.hypot(U-d,K-c);if(L<p){p=L;const A=(w+O)/(b.points.length-1);h={edgeId:f,t:A,point:{x:m.x+O*(g.x-m.x),y:m.y+O*(g.y-m.y),z:m.z+O*(g.z-m.z)},dist:L}}}if(!h){let f=1/0;for(const[b,w]of t)for(let m=0;m<w.points.length-1;m+=1){const g=w.points[m],C=w.points[m+1],y=l(g),I=l(C);if(!y.visible&&!I.visible)continue;const $=I.x-y.x,H=I.y-y.y,O=$*$+H*H,U=O>.001?Math.max(0,Math.min(1,((d-y.x)*$+(c-y.y)*H)/O)):0,K=y.x+U*$,L=y.y+U*H,A=Math.hypot(K-d,L-c);if(A<f){f=A;const x=(m+U)/(w.points.length-1);h={edgeId:b,t:x,point:{x:g.x+U*(C.x-g.x),y:g.y+U*(C.y-g.y),z:g.z+U*(C.z-g.z)},dist:A}}}}return h},findShortestPath:(l,d)=>{let c=l.nodeId;const u=l.edgeId?t.get(l.edgeId):void 0,p=l.t??0;let h=d.nodeId;const f=d.edgeId?t.get(d.edgeId):void 0,b=d.t??0;if(!c&&!u){let A=1/0;for(const[x,M]of e){const v=Math.hypot(M.x-l.pos.x,M.y-l.pos.y,M.z-l.pos.z);v<A&&(A=v,c=x)}}if(!h&&!f){let A=1/0;for(const[x,M]of e){const v=Math.hypot(M.x-d.pos.x,M.y-d.pos.y,M.z-d.pos.z);v<A&&(A=v,h=x)}}if(u&&f&&u.id===f.id){const A=u,x=[],M=A.points.length-1,v=Math.min(M,Math.max(0,p*M)),S=Math.min(M,Math.max(0,b*M)),z=v<=S?1:-1;x.push({...l.pos});for(let F=Math.round(v);z>0?F<=S:F>=S;F+=z){const E=A.points[F];E&&x.push({...E})}x.push({...d.pos});const R=[0];let D=0;for(let F=1;F<x.length;F+=1){const E=x[F-1],_=x[F];D+=Math.hypot(_.x-E.x,_.y-E.y,_.z-E.z),R.push(D)}return{points:x,cumDist:R,totalDist:D,junctions:[],targetId:h}}const w=new Map,m=new Map,g=new Set;for(const[A]of e)w.set(A,1/0);if(c)w.set(c,0);else if(u){const A=p*u.length,x=(1-p)*u.length;w.set(u.from,A),w.set(u.to,x)}const C=new Set;for(h?C.add(h):f&&(C.add(f.from),C.add(f.to));g.size<e.size;){let A=null,x=1/0;for(const[v,S]of w)!g.has(v)&&S<x&&(x=S,A=v);if(!A||x===1/0)break;if(g.add(A),C.has(A)){let v=!0;for(const S of C)if(!g.has(S)){v=!1;break}if(v)break}const M=e.get(A);if(M)for(const v of M.neighborEdges){const S=t.get(v);if(!S)continue;const z=S.from===A?S.to:S.from;if(g.has(z))continue;const R=x+S.length;R<(w.get(z)??1/0)&&(w.set(z,R),m.set(z,{node:A,edge:S}))}}let y=null,I=1/0;for(const A of C){const x=w.get(A)??1/0,M=f?A===f.from?b*f.length:(1-b)*f.length:0;x+M<I&&(I=x+M,y=A)}if(!y||(w.get(y)??1/0)===1/0)return null;const $=[];let H=y;for(;H;){const A=m.get(H);if(!A)break;const x=A.edge.from===A.node;$.unshift({edge:A.edge,forward:x}),H=A.node}const O=[],U=[];if(u&&H){const A=H===u.from,x=u.points.length-1,M=Math.round(p*x);if(A)for(let v=M;v>=0;v-=1)O.push({...u.points[v]});else for(let v=M;v<=x;v+=1)O.push({...u.points[v]})}else{const A=e.get(H);A&&O.push({x:A.x,y:A.y,z:A.z})}for(const{edge:A,forward:x}of $){const M=x?A.points:[...A.points].reverse();for(let v=1;v<M.length;v+=1)O.push({...M[v]})}if(f&&y){const A=y===f.from,x=f.points.length-1,M=Math.round(b*x);if(A)for(let v=1;v<=M;v+=1)O.push({...f.points[v]});else for(let v=x-1;v>=M;v-=1)O.push({...f.points[v]});O.push({...d.pos})}const K=[0];let L=0;for(let A=1;A<O.length;A+=1){const x=O[A-1],M=O[A];L+=Math.hypot(M.x-x.x,M.y-x.y,M.z-x.z),K.push(L);for(const[,v]of e)(v.type==="cluster"||v.type==="mid")&&Math.hypot(M.x-v.x,M.y-v.y,M.z-v.z)<.05&&U.push({dist:L,node:v})}return{points:O,cumDist:K,totalDist:L,junctions:U,targetId:h}}}}function ks(n){return typeof n=="number"&&Number.isFinite(n)&&n>0?n:1}function st(n){const e=n.length;let t=0,i=0,s=0,o=e>0;for(const l of n){if(l.level===null||l.level===void 0){o=!1;continue}const d=ks(l.weight);s+=1,t+=d,i+=d*(l.level/4),l.level<3&&(o=!1)}const r=e===0?0:s/e;return{eclipse:t===0?null:i/t*100,coverage:r,fullyEclipsed:o&&s===e,rated:s,total:e}}function yi(n){const e=[];if(n.forEach(s=>{s.history.forEach((o,r)=>{e.push({date:o.date,id:s.id,to:o.to,order:r})})}),e.length===0)return[];e.sort((s,o)=>s.date.localeCompare(o.date)||s.order-o.order);const t=new Map;for(const s of n)t.set(s.id,null);const i=[];for(const s of e){t.set(s.id,s.to);const o=n.map(a=>({level:t.get(a.id)??null,weight:a.weight})),r=st(o).eclipse;r!==null&&i.push({date:s.date,eclipse:r})}return i}function xi(n){const e=[0,0,0,0,0];for(const t of n)t.level===null||t.level<0||t.level>4||(e[t.level]+=1);return e}const bi=864e5,wi=548;function Mi(n){const[e,t,i]=n.split("-").map(Number);return Date.UTC(e,(t||1)-1,i||1)}function Si(n,e,t=new Date){if(n===null||n<2)return!1;const i=Date.UTC(t.getFullYear(),t.getMonth(),t.getDate());return e.some(s=>(i-Mi(s.date))/bi>wi)}const is={en:"","zh-TW":""};function Ci(n){if(!n)return"";const e=new Date(n);return Number.isNaN(e.getTime())?"":new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"}).format(e)}async function zi(){const n=await fetch("./taxonomy.json");if(!n.ok)throw new Error(`Failed to load taxonomy.json: ${n.status}`);const e=await n.json(),t=await fetch("./data/index.json").catch(()=>null),i=t?.ok?await t.json():null,s=await Promise.all(e.industries.map(async c=>{try{const u=await fetch(`./data/industries/${c.id}.json`);return u.ok?await u.json():null}catch{return null}})),o=new Map;for(const c of s)c&&o.set(c.industry,c);const r=[],a=e.industries.map(c=>{const u=o.get(c.id),p=c.children.map(f=>{const b=f.children.map(m=>{const g=u?.nodes[m.id],C={id:m.id,name:m.name,industryId:c.id,midId:f.id,industryName:c.name,midName:f.name,level:g?g.level:null,weight:ks(g?.weight),description:g?.description??is,rationale:g?.rationale??is,evidence:g?.evidence??[],history:g?.history??[],lastReviewed:g?.lastReviewed??null};return r.push(C),C}),w=f.shortEn&&f.shortZh?{en:f.shortEn,"zh-TW":f.shortZh}:void 0;return{id:f.id,name:f.name,shortName:w,leaves:b}}),h=c.shortEn&&c.shortZh?{en:c.shortEn,"zh-TW":c.shortZh}:void 0;return{id:c.id,name:c.name,shortName:h,updated:u?.updated??"",mids:p}}),l=a.reduce((c,u)=>u.updated>c?u.updated:c,"");return{updated:Ci(i?.generatedAt)||l,leaves:r,industries:a}}function Is(){return typeof window>"u"?!1:window.location.search.includes("demo=levels")}function Ti(n){let e=2166136261;for(let t=0;t<n.length;t++)e=Math.imul(e^n.charCodeAt(t),16777619);return e>>>0}function Li(n){for(const e of n){const i=Ti(e.id)%100;let s=null;i<18?s=null:i<34?s=0:i<54?s=1:i<74?s=2:i<88?s=3:s=4,e.level=s}}var Wt={};const J=n=>typeof n=="string",dt=()=>{let n,e;const t=new Promise((i,s)=>{n=i,e=s});return t.resolve=n,t.reject=e,t},ns=n=>n==null?"":""+n,Pi=(n,e,t)=>{n.forEach(i=>{e[i]&&(t[i]=e[i])})},ki=/###/g,os=n=>n&&n.indexOf("###")>-1?n.replace(ki,"."):n,as=n=>!n||J(n),yt=(n,e,t)=>{const i=J(e)?e.split("."):e;let s=0;for(;s<i.length-1;){if(as(n))return{};const o=os(i[s]);!n[o]&&t&&(n[o]=new t),Object.prototype.hasOwnProperty.call(n,o)?n=n[o]:n={},++s}return as(n)?{}:{obj:n,k:os(i[s])}},rs=(n,e,t)=>{const{obj:i,k:s}=yt(n,e,Object);if(i!==void 0||e.length===1){i[s]=t;return}let o=e[e.length-1],r=e.slice(0,e.length-1),a=yt(n,r,Object);for(;a.obj===void 0&&r.length;)o=`${r[r.length-1]}.${o}`,r=r.slice(0,r.length-1),a=yt(n,r,Object),a?.obj&&typeof a.obj[`${a.k}.${o}`]<"u"&&(a.obj=void 0);a.obj[`${a.k}.${o}`]=t},Ii=(n,e,t,i)=>{const{obj:s,k:o}=yt(n,e,Object);s[o]=s[o]||[],s[o].push(t)},Dt=(n,e)=>{const{obj:t,k:i}=yt(n,e);if(t&&Object.prototype.hasOwnProperty.call(t,i))return t[i]},Ei=(n,e,t)=>{const i=Dt(n,t);return i!==void 0?i:Dt(e,t)},Es=(n,e,t)=>{for(const i in e)i!=="__proto__"&&i!=="constructor"&&(i in n?J(n[i])||n[i]instanceof String||J(e[i])||e[i]instanceof String?t&&(n[i]=e[i]):Es(n[i],e[i],t):n[i]=e[i]);return n},Ye=n=>n.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g,"\\$&");var Di={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","/":"&#x2F;"};const Ai=n=>J(n)?n.replace(/[&<>"'\/]/g,e=>Di[e]):n;class Ri{constructor(e){this.capacity=e,this.regExpMap=new Map,this.regExpQueue=[]}getRegExp(e){const t=this.regExpMap.get(e);if(t!==void 0)return t;const i=new RegExp(e);return this.regExpQueue.length===this.capacity&&this.regExpMap.delete(this.regExpQueue.shift()),this.regExpMap.set(e,i),this.regExpQueue.push(e),i}}const Fi=[" ",",","?","!",";"],Oi=new Ri(20),Ni=(n,e,t)=>{e=e||"",t=t||"";const i=Fi.filter(r=>e.indexOf(r)<0&&t.indexOf(r)<0);if(i.length===0)return!0;const s=Oi.getRegExp(`(${i.map(r=>r==="?"?"\\?":r).join("|")})`);let o=!s.test(n);if(!o){const r=n.indexOf(t);r>0&&!s.test(n.substring(0,r))&&(o=!0)}return o},Gt=(n,e,t=".")=>{if(!n)return;if(n[e])return Object.prototype.hasOwnProperty.call(n,e)?n[e]:void 0;const i=e.split(t);let s=n;for(let o=0;o<i.length;){if(!s||typeof s!="object")return;let r,a="";for(let l=o;l<i.length;++l)if(l!==o&&(a+=t),a+=i[l],r=s[a],r!==void 0){if(["string","number","boolean"].indexOf(typeof r)>-1&&l<i.length-1)continue;o+=l-o+1;break}s=r}return s},wt=n=>n?.replace(/_/g,"-"),$i={type:"logger",log(n){this.output("log",n)},warn(n){this.output("warn",n)},error(n){this.output("error",n)},output(n,e){console?.[n]?.apply?.(console,e)}};class At{constructor(e,t={}){this.init(e,t)}init(e,t={}){this.prefix=t.prefix||"i18next:",this.logger=e||$i,this.options=t,this.debug=t.debug}log(...e){return this.forward(e,"log","",!0)}warn(...e){return this.forward(e,"warn","",!0)}error(...e){return this.forward(e,"error","")}deprecate(...e){return this.forward(e,"warn","WARNING DEPRECATED: ",!0)}forward(e,t,i,s){return s&&!this.debug?null:(J(e[0])&&(e[0]=`${i}${this.prefix} ${e[0]}`),this.logger[t](e))}create(e){return new At(this.logger,{prefix:`${this.prefix}:${e}:`,...this.options})}clone(e){return e=e||this.options,e.prefix=e.prefix||this.prefix,new At(this.logger,e)}}var Ke=new At;class Ft{constructor(){this.observers={}}on(e,t){return e.split(" ").forEach(i=>{this.observers[i]||(this.observers[i]=new Map);const s=this.observers[i].get(t)||0;this.observers[i].set(t,s+1)}),this}off(e,t){if(this.observers[e]){if(!t){delete this.observers[e];return}this.observers[e].delete(t)}}emit(e,...t){this.observers[e]&&Array.from(this.observers[e].entries()).forEach(([s,o])=>{for(let r=0;r<o;r++)s(...t)}),this.observers["*"]&&Array.from(this.observers["*"].entries()).forEach(([s,o])=>{for(let r=0;r<o;r++)s.apply(s,[e,...t])})}}class ls extends Ft{constructor(e,t={ns:["translation"],defaultNS:"translation"}){super(),this.data=e||{},this.options=t,this.options.keySeparator===void 0&&(this.options.keySeparator="."),this.options.ignoreJSONStructure===void 0&&(this.options.ignoreJSONStructure=!0)}addNamespaces(e){this.options.ns.indexOf(e)<0&&this.options.ns.push(e)}removeNamespaces(e){const t=this.options.ns.indexOf(e);t>-1&&this.options.ns.splice(t,1)}getResource(e,t,i,s={}){const o=s.keySeparator!==void 0?s.keySeparator:this.options.keySeparator,r=s.ignoreJSONStructure!==void 0?s.ignoreJSONStructure:this.options.ignoreJSONStructure;let a;e.indexOf(".")>-1?a=e.split("."):(a=[e,t],i&&(Array.isArray(i)?a.push(...i):J(i)&&o?a.push(...i.split(o)):a.push(i)));const l=Dt(this.data,a);return!l&&!t&&!i&&e.indexOf(".")>-1&&(e=a[0],t=a[1],i=a.slice(2).join(".")),l||!r||!J(i)?l:Gt(this.data?.[e]?.[t],i,o)}addResource(e,t,i,s,o={silent:!1}){const r=o.keySeparator!==void 0?o.keySeparator:this.options.keySeparator;let a=[e,t];i&&(a=a.concat(r?i.split(r):i)),e.indexOf(".")>-1&&(a=e.split("."),s=t,t=a[1]),this.addNamespaces(t),rs(this.data,a,s),o.silent||this.emit("added",e,t,i,s)}addResources(e,t,i,s={silent:!1}){for(const o in i)(J(i[o])||Array.isArray(i[o]))&&this.addResource(e,t,o,i[o],{silent:!0});s.silent||this.emit("added",e,t,i)}addResourceBundle(e,t,i,s,o,r={silent:!1,skipCopy:!1}){let a=[e,t];e.indexOf(".")>-1&&(a=e.split("."),s=i,i=t,t=a[1]),this.addNamespaces(t);let l=Dt(this.data,a)||{};r.skipCopy||(i=JSON.parse(JSON.stringify(i))),s?Es(l,i,o):l={...l,...i},rs(this.data,a,l),r.silent||this.emit("added",e,t,i)}removeResourceBundle(e,t){this.hasResourceBundle(e,t)&&delete this.data[e][t],this.removeNamespaces(t),this.emit("removed",e,t)}hasResourceBundle(e,t){return this.getResource(e,t)!==void 0}getResourceBundle(e,t){return t||(t=this.options.defaultNS),this.getResource(e,t)}getDataByLanguage(e){return this.data[e]}hasLanguageSomeTranslations(e){const t=this.getDataByLanguage(e);return!!(t&&Object.keys(t)||[]).find(s=>t[s]&&Object.keys(t[s]).length>0)}toJSON(){return this.data}}var Ds={processors:{},addPostProcessor(n){this.processors[n.name]=n},handle(n,e,t,i,s){return n.forEach(o=>{e=this.processors[o]?.process(e,t,i,s)??e}),e}};const As=Symbol("i18next/PATH_KEY");function _i(){const n=[],e=Object.create(null);let t;return e.get=(i,s)=>(t?.revoke?.(),s===As?n:(n.push(s),t=Proxy.revocable(i,e),t.proxy)),Proxy.revocable(Object.create(null),e).proxy}function it(n,e){const{[As]:t}=n(_i()),i=e?.keySeparator??".",s=e?.nsSeparator??":";if(t.length>1&&s){const o=e?.ns,r=Array.isArray(o)?o:null;if(r&&r.length>1&&r.slice(1).includes(t[0]))return`${t[0]}${s}${t.slice(1).join(i)}`}return t.join(i)}const cs={},Bt=n=>!J(n)&&typeof n!="boolean"&&typeof n!="number";class Rt extends Ft{constructor(e,t={}){super(),Pi(["resourceStore","languageUtils","pluralResolver","interpolator","backendConnector","i18nFormat","utils"],e,this),this.options=t,this.options.keySeparator===void 0&&(this.options.keySeparator="."),this.logger=Ke.create("translator")}changeLanguage(e){e&&(this.language=e)}exists(e,t={interpolation:{}}){const i={...t};if(e==null)return!1;const s=this.resolve(e,i);if(s?.res===void 0)return!1;const o=Bt(s.res);return!(i.returnObjects===!1&&o)}extractFromKey(e,t){let i=t.nsSeparator!==void 0?t.nsSeparator:this.options.nsSeparator;i===void 0&&(i=":");const s=t.keySeparator!==void 0?t.keySeparator:this.options.keySeparator;let o=t.ns||this.options.defaultNS||[];const r=i&&e.indexOf(i)>-1,a=!this.options.userDefinedKeySeparator&&!t.keySeparator&&!this.options.userDefinedNsSeparator&&!t.nsSeparator&&!Ni(e,i,s);if(r&&!a){const l=e.match(this.interpolator.nestingRegexp);if(l&&l.length>0)return{key:e,namespaces:J(o)?[o]:o};const d=e.split(i);(i!==s||i===s&&this.options.ns.indexOf(d[0])>-1)&&(o=d.shift()),e=d.join(s)}return{key:e,namespaces:J(o)?[o]:o}}translate(e,t,i){let s=typeof t=="object"?{...t}:t;if(typeof s!="object"&&this.options.overloadTranslationOptionHandler&&(s=this.options.overloadTranslationOptionHandler(arguments)),typeof s=="object"&&(s={...s}),s||(s={}),e==null)return"";typeof e=="function"&&(e=it(e,{...this.options,...s})),Array.isArray(e)||(e=[String(e)]),e=e.map(x=>typeof x=="function"?it(x,{...this.options,...s}):String(x));const o=s.returnDetails!==void 0?s.returnDetails:this.options.returnDetails,r=s.keySeparator!==void 0?s.keySeparator:this.options.keySeparator,{key:a,namespaces:l}=this.extractFromKey(e[e.length-1],s),d=l[l.length-1];let c=s.nsSeparator!==void 0?s.nsSeparator:this.options.nsSeparator;c===void 0&&(c=":");const u=s.lng||this.language,p=s.appendNamespaceToCIMode||this.options.appendNamespaceToCIMode;if(u?.toLowerCase()==="cimode")return p?o?{res:`${d}${c}${a}`,usedKey:a,exactUsedKey:a,usedLng:u,usedNS:d,usedParams:this.getUsedParamsDetails(s)}:`${d}${c}${a}`:o?{res:a,usedKey:a,exactUsedKey:a,usedLng:u,usedNS:d,usedParams:this.getUsedParamsDetails(s)}:a;const h=this.resolve(e,s);let f=h?.res;const b=h?.usedKey||a,w=h?.exactUsedKey||a,m=["[object Number]","[object Function]","[object RegExp]"],g=s.joinArrays!==void 0?s.joinArrays:this.options.joinArrays,C=!this.i18nFormat||this.i18nFormat.handleAsObject,y=s.count!==void 0&&!J(s.count),I=Rt.hasDefaultValue(s),$=y?this.pluralResolver.getSuffix(u,s.count,s):"",H=s.ordinal&&y?this.pluralResolver.getSuffix(u,s.count,{ordinal:!1}):"",O=y&&!s.ordinal&&s.count===0,U=O&&s[`defaultValue${this.options.pluralSeparator}zero`]||s[`defaultValue${$}`]||s[`defaultValue${H}`]||s.defaultValue;let K=f;C&&!f&&I&&(K=U);const L=Bt(K),A=Object.prototype.toString.apply(K);if(C&&K&&L&&m.indexOf(A)<0&&!(J(g)&&Array.isArray(K))){if(!s.returnObjects&&!this.options.returnObjects){this.options.returnedObjectHandler||this.logger.warn("accessing an object - but returnObjects options is not enabled!");const x=this.options.returnedObjectHandler?this.options.returnedObjectHandler(b,K,{...s,ns:l}):`key '${a} (${this.language})' returned an object instead of string.`;return o?(h.res=x,h.usedParams=this.getUsedParamsDetails(s),h):x}if(r){const x=Array.isArray(K),M=x?[]:{},v=x?w:b;for(const S in K)if(Object.prototype.hasOwnProperty.call(K,S)){const z=`${v}${r}${S}`;I&&!f?M[S]=this.translate(z,{...s,defaultValue:Bt(U)?U[S]:void 0,joinArrays:!1,ns:l}):M[S]=this.translate(z,{...s,joinArrays:!1,ns:l}),M[S]===z&&(M[S]=K[S])}f=M}}else if(C&&J(g)&&Array.isArray(f))f=f.join(g),f&&(f=this.extendTranslation(f,e,s,i));else{let x=!1,M=!1;!this.isValidLookup(f)&&I&&(x=!0,f=U),this.isValidLookup(f)||(M=!0,f=a);const S=(s.missingKeyNoValueFallbackToKey||this.options.missingKeyNoValueFallbackToKey)&&M?void 0:f,z=I&&U!==f&&this.options.updateMissing;if(M||x||z){if(this.logger.log(z?"updateKey":"missingKey",u,d,a,z?U:f),r){const E=this.resolve(a,{...s,keySeparator:!1});E&&E.res&&this.logger.warn("Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.")}let R=[];const D=this.languageUtils.getFallbackCodes(this.options.fallbackLng,s.lng||this.language);if(this.options.saveMissingTo==="fallback"&&D&&D[0])for(let E=0;E<D.length;E++)R.push(D[E]);else this.options.saveMissingTo==="all"?R=this.languageUtils.toResolveHierarchy(s.lng||this.language):R.push(s.lng||this.language);const F=(E,_,k)=>{const W=I&&k!==f?k:S;this.options.missingKeyHandler?this.options.missingKeyHandler(E,d,_,W,z,s):this.backendConnector?.saveMissing&&this.backendConnector.saveMissing(E,d,_,W,z,s),this.emit("missingKey",E,d,_,f)};this.options.saveMissing&&(this.options.saveMissingPlurals&&y?R.forEach(E=>{const _=this.pluralResolver.getSuffixes(E,s);O&&s[`defaultValue${this.options.pluralSeparator}zero`]&&_.indexOf(`${this.options.pluralSeparator}zero`)<0&&_.push(`${this.options.pluralSeparator}zero`),_.forEach(k=>{F([E],a+k,s[`defaultValue${k}`]||U)})}):F(R,a,U))}f=this.extendTranslation(f,e,s,h,i),M&&f===a&&this.options.appendNamespaceToMissingKey&&(f=`${d}${c}${a}`),(M||x)&&this.options.parseMissingKeyHandler&&(f=this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey?`${d}${c}${a}`:a,x?f:void 0,s))}return o?(h.res=f,h.usedParams=this.getUsedParamsDetails(s),h):f}extendTranslation(e,t,i,s,o){if(this.i18nFormat?.parse)e=this.i18nFormat.parse(e,{...this.options.interpolation.defaultVariables,...i},i.lng||this.language||s.usedLng,s.usedNS,s.usedKey,{resolved:s});else if(!i.skipInterpolation){i.interpolation&&this.interpolator.init({...i,interpolation:{...this.options.interpolation,...i.interpolation}});const l=J(e)&&(i?.interpolation?.skipOnVariables!==void 0?i.interpolation.skipOnVariables:this.options.interpolation.skipOnVariables);let d;if(l){const u=e.match(this.interpolator.nestingRegexp);d=u&&u.length}let c=i.replace&&!J(i.replace)?i.replace:i;if(this.options.interpolation.defaultVariables&&(c={...this.options.interpolation.defaultVariables,...c}),e=this.interpolator.interpolate(e,c,i.lng||this.language||s.usedLng,i),l){const u=e.match(this.interpolator.nestingRegexp),p=u&&u.length;d<p&&(i.nest=!1)}!i.lng&&s&&s.res&&(i.lng=this.language||s.usedLng),i.nest!==!1&&(e=this.interpolator.nest(e,(...u)=>o?.[0]===u[0]&&!i.context?(this.logger.warn(`It seems you are nesting recursively key: ${u[0]} in key: ${t[0]}`),null):this.translate(...u,t),i)),i.interpolation&&this.interpolator.reset()}const r=i.postProcess||this.options.postProcess,a=J(r)?[r]:r;return e!=null&&a?.length&&i.applyPostProcessor!==!1&&(e=Ds.handle(a,e,t,this.options&&this.options.postProcessPassResolved?{i18nResolved:{...s,usedParams:this.getUsedParamsDetails(i)},...i}:i,this)),e}resolve(e,t={}){let i,s,o,r,a;return J(e)&&(e=[e]),Array.isArray(e)&&(e=e.map(l=>typeof l=="function"?it(l,{...this.options,...t}):l)),e.forEach(l=>{if(this.isValidLookup(i))return;const d=this.extractFromKey(l,t),c=d.key;s=c;let u=d.namespaces;this.options.fallbackNS&&(u=u.concat(this.options.fallbackNS));const p=t.count!==void 0&&!J(t.count),h=p&&!t.ordinal&&t.count===0,f=t.context!==void 0&&(J(t.context)||typeof t.context=="number")&&t.context!=="",b=t.lngs?t.lngs:this.languageUtils.toResolveHierarchy(t.lng||this.language,t.fallbackLng);u.forEach(w=>{this.isValidLookup(i)||(a=w,!cs[`${b[0]}-${w}`]&&this.utils?.hasLoadedNamespace&&!this.utils?.hasLoadedNamespace(a)&&(cs[`${b[0]}-${w}`]=!0,this.logger.warn(`key "${s}" for languages "${b.join(", ")}" won't get resolved as namespace "${a}" was not yet loaded`,"This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!")),b.forEach(m=>{if(this.isValidLookup(i))return;r=m;const g=[c];if(this.i18nFormat?.addLookupKeys)this.i18nFormat.addLookupKeys(g,c,m,w,t);else{let y;p&&(y=this.pluralResolver.getSuffix(m,t.count,t));const I=`${this.options.pluralSeparator}zero`,$=`${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;if(p&&(t.ordinal&&y.indexOf($)===0&&g.push(c+y.replace($,this.options.pluralSeparator)),g.push(c+y),h&&g.push(c+I)),f){const H=`${c}${this.options.contextSeparator||"_"}${t.context}`;g.push(H),p&&(t.ordinal&&y.indexOf($)===0&&g.push(H+y.replace($,this.options.pluralSeparator)),g.push(H+y),h&&g.push(H+I))}}let C;for(;C=g.pop();)this.isValidLookup(i)||(o=C,i=this.getResource(m,w,C,t))}))})}),{res:i,usedKey:s,exactUsedKey:o,usedLng:r,usedNS:a}}isValidLookup(e){return e!==void 0&&!(!this.options.returnNull&&e===null)&&!(!this.options.returnEmptyString&&e==="")}getResource(e,t,i,s={}){return this.i18nFormat?.getResource?this.i18nFormat.getResource(e,t,i,s):this.resourceStore.getResource(e,t,i,s)}getUsedParamsDetails(e={}){const t=["defaultValue","ordinal","context","replace","lng","lngs","fallbackLng","ns","keySeparator","nsSeparator","returnObjects","returnDetails","joinArrays","postProcess","interpolation"],i=e.replace&&!J(e.replace);let s=i?e.replace:e;if(i&&typeof e.count<"u"&&(s.count=e.count),this.options.interpolation.defaultVariables&&(s={...this.options.interpolation.defaultVariables,...s}),!i){s={...s};for(const o of t)delete s[o]}return s}static hasDefaultValue(e){const t="defaultValue";for(const i in e)if(Object.prototype.hasOwnProperty.call(e,i)&&t===i.substring(0,t.length)&&e[i]!==void 0)return!0;return!1}}class ds{constructor(e){this.options=e,this.supportedLngs=this.options.supportedLngs||!1,this.logger=Ke.create("languageUtils")}getScriptPartFromCode(e){if(e=wt(e),!e||e.indexOf("-")<0)return null;const t=e.split("-");return t.length===2||(t.pop(),t[t.length-1].toLowerCase()==="x")?null:this.formatLanguageCode(t.join("-"))}getLanguagePartFromCode(e){if(e=wt(e),!e||e.indexOf("-")<0)return e;const t=e.split("-");return this.formatLanguageCode(t[0])}formatLanguageCode(e){if(J(e)&&e.indexOf("-")>-1){let t;try{t=Intl.getCanonicalLocales(e)[0]}catch{}return t&&this.options.lowerCaseLng&&(t=t.toLowerCase()),t||(this.options.lowerCaseLng?e.toLowerCase():e)}return this.options.cleanCode||this.options.lowerCaseLng?e.toLowerCase():e}isSupportedCode(e){return(this.options.load==="languageOnly"||this.options.nonExplicitSupportedLngs)&&(e=this.getLanguagePartFromCode(e)),!this.supportedLngs||!this.supportedLngs.length||this.supportedLngs.indexOf(e)>-1}getBestMatchFromCodes(e){if(!e)return null;let t;return e.forEach(i=>{if(t)return;const s=this.formatLanguageCode(i);(!this.options.supportedLngs||this.isSupportedCode(s))&&(t=s)}),!t&&this.options.supportedLngs&&e.forEach(i=>{if(t)return;const s=this.getScriptPartFromCode(i);if(this.isSupportedCode(s))return t=s;const o=this.getLanguagePartFromCode(i);if(this.isSupportedCode(o))return t=o;t=this.options.supportedLngs.find(r=>{if(r===o)return r;if(!(r.indexOf("-")<0&&o.indexOf("-")<0)&&(r.indexOf("-")>0&&o.indexOf("-")<0&&r.substring(0,r.indexOf("-"))===o||r.indexOf(o)===0&&o.length>1))return r})}),t||(t=this.getFallbackCodes(this.options.fallbackLng)[0]),t}getFallbackCodes(e,t){if(!e)return[];if(typeof e=="function"&&(e=e(t)),J(e)&&(e=[e]),Array.isArray(e))return e;if(!t)return e.default||[];let i=e[t];return i||(i=e[this.getScriptPartFromCode(t)]),i||(i=e[this.formatLanguageCode(t)]),i||(i=e[this.getLanguagePartFromCode(t)]),i||(i=e.default),i||[]}toResolveHierarchy(e,t){const i=this.getFallbackCodes((t===!1?[]:t)||this.options.fallbackLng||[],e),s=[],o=r=>{r&&(this.isSupportedCode(r)?s.push(r):this.logger.warn(`rejecting language code not found in supportedLngs: ${r}`))};return J(e)&&(e.indexOf("-")>-1||e.indexOf("_")>-1)?(this.options.load!=="languageOnly"&&o(this.formatLanguageCode(e)),this.options.load!=="languageOnly"&&this.options.load!=="currentOnly"&&o(this.getScriptPartFromCode(e)),this.options.load!=="currentOnly"&&o(this.getLanguagePartFromCode(e))):J(e)&&o(this.formatLanguageCode(e)),i.forEach(r=>{s.indexOf(r)<0&&o(this.formatLanguageCode(r))}),s}}const us={zero:0,one:1,two:2,few:3,many:4,other:5},fs={select:n=>n===1?"one":"other",resolvedOptions:()=>({pluralCategories:["one","other"]})};class Hi{constructor(e,t={}){this.languageUtils=e,this.options=t,this.logger=Ke.create("pluralResolver"),this.pluralRulesCache={}}clearCache(){this.pluralRulesCache={}}getRule(e,t={}){const i=wt(e==="dev"?"en":e),s=t.ordinal?"ordinal":"cardinal",o=JSON.stringify({cleanedCode:i,type:s});if(o in this.pluralRulesCache)return this.pluralRulesCache[o];let r;try{r=new Intl.PluralRules(i,{type:s})}catch{if(typeof Intl>"u")return this.logger.error("No Intl support, please use an Intl polyfill!"),fs;if(!e.match(/-|_/))return fs;const l=this.languageUtils.getLanguagePartFromCode(e);r=this.getRule(l,t)}return this.pluralRulesCache[o]=r,r}needsPlural(e,t={}){let i=this.getRule(e,t);return i||(i=this.getRule("dev",t)),i?.resolvedOptions().pluralCategories.length>1}getPluralFormsOfKey(e,t,i={}){return this.getSuffixes(e,i).map(s=>`${t}${s}`)}getSuffixes(e,t={}){let i=this.getRule(e,t);return i||(i=this.getRule("dev",t)),i?i.resolvedOptions().pluralCategories.sort((s,o)=>us[s]-us[o]).map(s=>`${this.options.prepend}${t.ordinal?`ordinal${this.options.prepend}`:""}${s}`):[]}getSuffix(e,t,i={}){const s=this.getRule(e,i);return s?`${this.options.prepend}${i.ordinal?`ordinal${this.options.prepend}`:""}${s.select(t)}`:(this.logger.warn(`no plural rule found for: ${e}`),this.getSuffix("dev",t,i))}}const hs=(n,e,t,i=".",s=!0)=>{let o=Ei(n,e,t);return!o&&s&&J(t)&&(o=Gt(n,t,i),o===void 0&&(o=Gt(e,t,i))),o},Vt=n=>n.replace(/\$/g,"$$$$");class ps{constructor(e={}){this.logger=Ke.create("interpolator"),this.options=e,this.format=e?.interpolation?.format||(t=>t),this.init(e)}init(e={}){e.interpolation||(e.interpolation={escapeValue:!0});const{escape:t,escapeValue:i,useRawValueToEscape:s,prefix:o,prefixEscaped:r,suffix:a,suffixEscaped:l,formatSeparator:d,unescapeSuffix:c,unescapePrefix:u,nestingPrefix:p,nestingPrefixEscaped:h,nestingSuffix:f,nestingSuffixEscaped:b,nestingOptionsSeparator:w,maxReplaces:m,alwaysFormat:g}=e.interpolation;this.escape=t!==void 0?t:Ai,this.escapeValue=i!==void 0?i:!0,this.useRawValueToEscape=s!==void 0?s:!1,this.prefix=o?Ye(o):r||"{{",this.suffix=a?Ye(a):l||"}}",this.formatSeparator=d||",",this.unescapePrefix=c?"":u||"-",this.unescapeSuffix=this.unescapePrefix?"":c||"",this.nestingPrefix=p?Ye(p):h||Ye("$t("),this.nestingSuffix=f?Ye(f):b||Ye(")"),this.nestingOptionsSeparator=w||",",this.maxReplaces=m||1e3,this.alwaysFormat=g!==void 0?g:!1,this.resetRegExp()}reset(){this.options&&this.init(this.options)}resetRegExp(){const e=(t,i)=>t?.source===i?(t.lastIndex=0,t):new RegExp(i,"g");this.regexp=e(this.regexp,`${this.prefix}(.+?)${this.suffix}`),this.regexpUnescape=e(this.regexpUnescape,`${this.prefix}${this.unescapePrefix}(.+?)${this.unescapeSuffix}${this.suffix}`),this.nestingRegexp=e(this.nestingRegexp,`${this.nestingPrefix}((?:[^()"']+|"[^"]*"|'[^']*'|\\((?:[^()]|"[^"]*"|'[^']*')*\\))*?)${this.nestingSuffix}`)}interpolate(e,t,i,s){let o,r,a;const l=this.options&&this.options.interpolation&&this.options.interpolation.defaultVariables||{},d=h=>{if(h.indexOf(this.formatSeparator)<0){const m=hs(t,l,h,this.options.keySeparator,this.options.ignoreJSONStructure);return this.alwaysFormat?this.format(m,void 0,i,{...s,...t,interpolationkey:h}):m}const f=h.split(this.formatSeparator),b=f.shift().trim(),w=f.join(this.formatSeparator).trim();return this.format(hs(t,l,b,this.options.keySeparator,this.options.ignoreJSONStructure),w,i,{...s,...t,interpolationkey:b})};this.resetRegExp();const c=s?.missingInterpolationHandler||this.options.missingInterpolationHandler,u=s?.interpolation?.skipOnVariables!==void 0?s.interpolation.skipOnVariables:this.options.interpolation.skipOnVariables;return[{regex:this.regexpUnescape,safeValue:h=>Vt(h)},{regex:this.regexp,safeValue:h=>this.escapeValue?Vt(this.escape(h)):Vt(h)}].forEach(h=>{for(a=0;o=h.regex.exec(e);){const f=o[1].trim();if(r=d(f),r===void 0)if(typeof c=="function"){const w=c(e,o,s);r=J(w)?w:""}else if(s&&Object.prototype.hasOwnProperty.call(s,f))r="";else if(u){r=o[0];continue}else this.logger.warn(`missed to pass in variable ${f} for interpolating ${e}`),r="";else!J(r)&&!this.useRawValueToEscape&&(r=ns(r));const b=h.safeValue(r);if(e=e.replace(o[0],b),u?(h.regex.lastIndex+=r.length,h.regex.lastIndex-=o[0].length):h.regex.lastIndex=0,a++,a>=this.maxReplaces)break}}),e}nest(e,t,i={}){let s,o,r;const a=(l,d)=>{const c=this.nestingOptionsSeparator;if(l.indexOf(c)<0)return l;const u=l.split(new RegExp(`${Ye(c)}[ ]*{`));let p=`{${u[1]}`;l=u[0],p=this.interpolate(p,r);const h=p.match(/'/g),f=p.match(/"/g);((h?.length??0)%2===0&&!f||(f?.length??0)%2!==0)&&(p=p.replace(/'/g,'"'));try{r=JSON.parse(p),d&&(r={...d,...r})}catch(b){return this.logger.warn(`failed parsing options string in nesting for key ${l}`,b),`${l}${c}${p}`}return r.defaultValue&&r.defaultValue.indexOf(this.prefix)>-1&&delete r.defaultValue,l};for(;s=this.nestingRegexp.exec(e);){let l=[];r={...i},r=r.replace&&!J(r.replace)?r.replace:r,r.applyPostProcessor=!1,delete r.defaultValue;const d=/{.*}/.test(s[1])?s[1].lastIndexOf("}")+1:s[1].indexOf(this.formatSeparator);if(d!==-1&&(l=s[1].slice(d).split(this.formatSeparator).map(c=>c.trim()).filter(Boolean),s[1]=s[1].slice(0,d)),o=t(a.call(this,s[1].trim(),r),r),o&&s[0]===e&&!J(o))return o;J(o)||(o=ns(o)),o||(this.logger.warn(`missed to resolve ${s[1]} for nesting ${e}`),o=""),l.length&&(o=l.reduce((c,u)=>this.format(c,u,i.lng,{...i,interpolationkey:s[1].trim()}),o.trim())),e=e.replace(s[0],o),this.regexp.lastIndex=0}return e}}const Ui=n=>{let e=n.toLowerCase().trim();const t={};if(n.indexOf("(")>-1){const i=n.split("(");e=i[0].toLowerCase().trim();const s=i[1].substring(0,i[1].length-1);e==="currency"&&s.indexOf(":")<0?t.currency||(t.currency=s.trim()):e==="relativetime"&&s.indexOf(":")<0?t.range||(t.range=s.trim()):s.split(";").forEach(r=>{if(r){const[a,...l]=r.split(":"),d=l.join(":").trim().replace(/^'+|'+$/g,""),c=a.trim();t[c]||(t[c]=d),d==="false"&&(t[c]=!1),d==="true"&&(t[c]=!0),isNaN(d)||(t[c]=parseInt(d,10))}})}return{formatName:e,formatOptions:t}},ms=n=>{const e={};return(t,i,s)=>{let o=s;s&&s.interpolationkey&&s.formatParams&&s.formatParams[s.interpolationkey]&&s[s.interpolationkey]&&(o={...o,[s.interpolationkey]:void 0});const r=i+JSON.stringify(o);let a=e[r];return a||(a=n(wt(i),s),e[r]=a),a(t)}},Wi=n=>(e,t,i)=>n(wt(t),i)(e);class Bi{constructor(e={}){this.logger=Ke.create("formatter"),this.options=e,this.init(e)}init(e,t={interpolation:{}}){this.formatSeparator=t.interpolation.formatSeparator||",";const i=t.cacheInBuiltFormats?ms:Wi;this.formats={number:i((s,o)=>{const r=new Intl.NumberFormat(s,{...o});return a=>r.format(a)}),currency:i((s,o)=>{const r=new Intl.NumberFormat(s,{...o,style:"currency"});return a=>r.format(a)}),datetime:i((s,o)=>{const r=new Intl.DateTimeFormat(s,{...o});return a=>r.format(a)}),relativetime:i((s,o)=>{const r=new Intl.RelativeTimeFormat(s,{...o});return a=>r.format(a,o.range||"day")}),list:i((s,o)=>{const r=new Intl.ListFormat(s,{...o});return a=>r.format(a)})}}add(e,t){this.formats[e.toLowerCase().trim()]=t}addCached(e,t){this.formats[e.toLowerCase().trim()]=ms(t)}format(e,t,i,s={}){const o=t.split(this.formatSeparator);if(o.length>1&&o[0].indexOf("(")>1&&o[0].indexOf(")")<0&&o.find(a=>a.indexOf(")")>-1)){const a=o.findIndex(l=>l.indexOf(")")>-1);o[0]=[o[0],...o.splice(1,a)].join(this.formatSeparator)}return o.reduce((a,l)=>{const{formatName:d,formatOptions:c}=Ui(l);if(this.formats[d]){let u=a;try{const p=s?.formatParams?.[s.interpolationkey]||{},h=p.locale||p.lng||s.locale||s.lng||i;u=this.formats[d](a,h,{...c,...s,...p})}catch(p){this.logger.warn(p)}return u}else this.logger.warn(`there was no format function for ${d}`);return a},e)}}const Vi=(n,e)=>{n.pending[e]!==void 0&&(delete n.pending[e],n.pendingCount--)};class ji extends Ft{constructor(e,t,i,s={}){super(),this.backend=e,this.store=t,this.services=i,this.languageUtils=i.languageUtils,this.options=s,this.logger=Ke.create("backendConnector"),this.waitingReads=[],this.maxParallelReads=s.maxParallelReads||10,this.readingCalls=0,this.maxRetries=s.maxRetries>=0?s.maxRetries:5,this.retryTimeout=s.retryTimeout>=1?s.retryTimeout:350,this.state={},this.queue=[],this.backend?.init?.(i,s.backend,s)}queueLoad(e,t,i,s){const o={},r={},a={},l={};return e.forEach(d=>{let c=!0;t.forEach(u=>{const p=`${d}|${u}`;!i.reload&&this.store.hasResourceBundle(d,u)?this.state[p]=2:this.state[p]<0||(this.state[p]===1?r[p]===void 0&&(r[p]=!0):(this.state[p]=1,c=!1,r[p]===void 0&&(r[p]=!0),o[p]===void 0&&(o[p]=!0),l[u]===void 0&&(l[u]=!0)))}),c||(a[d]=!0)}),(Object.keys(o).length||Object.keys(r).length)&&this.queue.push({pending:r,pendingCount:Object.keys(r).length,loaded:{},errors:[],callback:s}),{toLoad:Object.keys(o),pending:Object.keys(r),toLoadLanguages:Object.keys(a),toLoadNamespaces:Object.keys(l)}}loaded(e,t,i){const s=e.split("|"),o=s[0],r=s[1];t&&this.emit("failedLoading",o,r,t),!t&&i&&this.store.addResourceBundle(o,r,i,void 0,void 0,{skipCopy:!0}),this.state[e]=t?-1:2,t&&i&&(this.state[e]=0);const a={};this.queue.forEach(l=>{Ii(l.loaded,[o],r),Vi(l,e),t&&l.errors.push(t),l.pendingCount===0&&!l.done&&(Object.keys(l.loaded).forEach(d=>{a[d]||(a[d]={});const c=l.loaded[d];c.length&&c.forEach(u=>{a[d][u]===void 0&&(a[d][u]=!0)})}),l.done=!0,l.errors.length?l.callback(l.errors):l.callback())}),this.emit("loaded",a),this.queue=this.queue.filter(l=>!l.done)}read(e,t,i,s=0,o=this.retryTimeout,r){if(!e.length)return r(null,{});if(this.readingCalls>=this.maxParallelReads){this.waitingReads.push({lng:e,ns:t,fcName:i,tried:s,wait:o,callback:r});return}this.readingCalls++;const a=(d,c)=>{if(this.readingCalls--,this.waitingReads.length>0){const u=this.waitingReads.shift();this.read(u.lng,u.ns,u.fcName,u.tried,u.wait,u.callback)}if(d&&c&&s<this.maxRetries){setTimeout(()=>{this.read.call(this,e,t,i,s+1,o*2,r)},o);return}r(d,c)},l=this.backend[i].bind(this.backend);if(l.length===2){try{const d=l(e,t);d&&typeof d.then=="function"?d.then(c=>a(null,c)).catch(a):a(null,d)}catch(d){a(d)}return}return l(e,t,a)}prepareLoading(e,t,i={},s){if(!this.backend)return this.logger.warn("No backend was added via i18next.use. Will not load resources."),s&&s();J(e)&&(e=this.languageUtils.toResolveHierarchy(e)),J(t)&&(t=[t]);const o=this.queueLoad(e,t,i,s);if(!o.toLoad.length)return o.pending.length||s(),null;o.toLoad.forEach(r=>{this.loadOne(r)})}load(e,t,i){this.prepareLoading(e,t,{},i)}reload(e,t,i){this.prepareLoading(e,t,{reload:!0},i)}loadOne(e,t=""){const i=e.split("|"),s=i[0],o=i[1];this.read(s,o,"read",void 0,void 0,(r,a)=>{r&&this.logger.warn(`${t}loading namespace ${o} for language ${s} failed`,r),!r&&a&&this.logger.log(`${t}loaded namespace ${o} for language ${s}`,a),this.loaded(e,r,a)})}saveMissing(e,t,i,s,o,r={},a=()=>{}){if(this.services?.utils?.hasLoadedNamespace&&!this.services?.utils?.hasLoadedNamespace(t)){this.logger.warn(`did not save key "${i}" as the namespace "${t}" was not yet loaded`,"This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!");return}if(!(i==null||i==="")){if(this.backend?.create){const l={...r,isUpdate:o},d=this.backend.create.bind(this.backend);if(d.length<6)try{let c;d.length===5?c=d(e,t,i,s,l):c=d(e,t,i,s),c&&typeof c.then=="function"?c.then(u=>a(null,u)).catch(a):a(null,c)}catch(c){a(c)}else d(e,t,i,s,a,l)}!e||!e[0]||this.store.addResource(e[0],t,i,s)}}}const jt=()=>({debug:!1,initAsync:!0,ns:["translation"],defaultNS:["translation"],fallbackLng:["dev"],fallbackNS:!1,supportedLngs:!1,nonExplicitSupportedLngs:!1,load:"all",preload:!1,simplifyPluralSuffix:!0,keySeparator:".",nsSeparator:":",pluralSeparator:"_",contextSeparator:"_",partialBundledLanguages:!1,saveMissing:!1,updateMissing:!1,saveMissingTo:"fallback",saveMissingPlurals:!0,missingKeyHandler:!1,missingInterpolationHandler:!1,postProcess:!1,postProcessPassResolved:!1,returnNull:!1,returnEmptyString:!0,returnObjects:!1,joinArrays:!1,returnedObjectHandler:!1,parseMissingKeyHandler:!1,appendNamespaceToMissingKey:!1,appendNamespaceToCIMode:!1,overloadTranslationOptionHandler:n=>{let e={};if(typeof n[1]=="object"&&(e=n[1]),J(n[1])&&(e.defaultValue=n[1]),J(n[2])&&(e.tDescription=n[2]),typeof n[2]=="object"||typeof n[3]=="object"){const t=n[3]||n[2];Object.keys(t).forEach(i=>{e[i]=t[i]})}return e},interpolation:{escapeValue:!0,format:n=>n,prefix:"{{",suffix:"}}",formatSeparator:",",unescapePrefix:"-",nestingPrefix:"$t(",nestingSuffix:")",nestingOptionsSeparator:",",maxReplaces:1e3,skipOnVariables:!0},cacheInBuiltFormats:!0}),gs=n=>(J(n.ns)&&(n.ns=[n.ns]),J(n.fallbackLng)&&(n.fallbackLng=[n.fallbackLng]),J(n.fallbackNS)&&(n.fallbackNS=[n.fallbackNS]),n.supportedLngs?.indexOf?.("cimode")<0&&(n.supportedLngs=n.supportedLngs.concat(["cimode"])),typeof n.initImmediate=="boolean"&&(n.initAsync=n.initImmediate),n),Ct=()=>{},Ki=n=>{Object.getOwnPropertyNames(Object.getPrototypeOf(n)).forEach(t=>{typeof n[t]=="function"&&(n[t]=n[t].bind(n))})},Rs="__i18next_supportNoticeShown",Gi=()=>!!(typeof globalThis<"u"&&globalThis[Rs]||typeof process<"u"&&Wt&&Wt.I18NEXT_NO_SUPPORT_NOTICE||typeof process<"u"&&Wt),qi=()=>{typeof globalThis<"u"&&(globalThis[Rs]=!0)},Yi=n=>!!(n?.modules?.backend?.name?.indexOf("Locize")>0||n?.modules?.backend?.constructor?.name?.indexOf("Locize")>0||n?.options?.backend?.backends&&n.options.backend.backends.some(e=>e?.name?.indexOf("Locize")>0||e?.constructor?.name?.indexOf("Locize")>0)||n?.options?.backend?.projectId||n?.options?.backend?.backendOptions&&n.options.backend.backendOptions.some(e=>e?.projectId));class xt extends Ft{constructor(e={},t){if(super(),this.options=gs(e),this.services={},this.logger=Ke,this.modules={external:[]},Ki(this),t&&!this.isInitialized&&!e.isClone){if(!this.options.initAsync)return this.init(e,t),this;setTimeout(()=>{this.init(e,t)},0)}}init(e={},t){this.isInitializing=!0,typeof e=="function"&&(t=e,e={}),e.defaultNS==null&&e.ns&&(J(e.ns)?e.defaultNS=e.ns:e.ns.indexOf("translation")<0&&(e.defaultNS=e.ns[0]));const i=jt();this.options={...i,...this.options,...gs(e)},this.options.interpolation={...i.interpolation,...this.options.interpolation},e.keySeparator!==void 0&&(this.options.userDefinedKeySeparator=e.keySeparator),e.nsSeparator!==void 0&&(this.options.userDefinedNsSeparator=e.nsSeparator),typeof this.options.overloadTranslationOptionHandler!="function"&&(this.options.overloadTranslationOptionHandler=i.overloadTranslationOptionHandler),this.options.showSupportNotice!==!1&&!Yi(this)&&!Gi()&&(typeof console<"u"&&typeof console.info<"u"&&console.info("🌐 i18next is made possible by our own product, Locize — consider powering your project with managed localization (AI, CDN, integrations): https://locize.com 💙"),qi());const s=d=>d?typeof d=="function"?new d:d:null;if(!this.options.isClone){this.modules.logger?Ke.init(s(this.modules.logger),this.options):Ke.init(null,this.options);let d;this.modules.formatter?d=this.modules.formatter:d=Bi;const c=new ds(this.options);this.store=new ls(this.options.resources,this.options);const u=this.services;u.logger=Ke,u.resourceStore=this.store,u.languageUtils=c,u.pluralResolver=new Hi(c,{prepend:this.options.pluralSeparator,simplifyPluralSuffix:this.options.simplifyPluralSuffix}),this.options.interpolation.format&&this.options.interpolation.format!==i.interpolation.format&&this.logger.deprecate("init: you are still using the legacy format function, please use the new approach: https://www.i18next.com/translation-function/formatting"),d&&(!this.options.interpolation.format||this.options.interpolation.format===i.interpolation.format)&&(u.formatter=s(d),u.formatter.init&&u.formatter.init(u,this.options),this.options.interpolation.format=u.formatter.format.bind(u.formatter)),u.interpolator=new ps(this.options),u.utils={hasLoadedNamespace:this.hasLoadedNamespace.bind(this)},u.backendConnector=new ji(s(this.modules.backend),u.resourceStore,u,this.options),u.backendConnector.on("*",(h,...f)=>{this.emit(h,...f)}),this.modules.languageDetector&&(u.languageDetector=s(this.modules.languageDetector),u.languageDetector.init&&u.languageDetector.init(u,this.options.detection,this.options)),this.modules.i18nFormat&&(u.i18nFormat=s(this.modules.i18nFormat),u.i18nFormat.init&&u.i18nFormat.init(this)),this.translator=new Rt(this.services,this.options),this.translator.on("*",(h,...f)=>{this.emit(h,...f)}),this.modules.external.forEach(h=>{h.init&&h.init(this)})}if(this.format=this.options.interpolation.format,t||(t=Ct),this.options.fallbackLng&&!this.services.languageDetector&&!this.options.lng){const d=this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);d.length>0&&d[0]!=="dev"&&(this.options.lng=d[0])}!this.services.languageDetector&&!this.options.lng&&this.logger.warn("init: no languageDetector is used and no lng is defined"),["getResource","hasResourceBundle","getResourceBundle","getDataByLanguage"].forEach(d=>{this[d]=(...c)=>this.store[d](...c)}),["addResource","addResources","addResourceBundle","removeResourceBundle"].forEach(d=>{this[d]=(...c)=>(this.store[d](...c),this)});const a=dt(),l=()=>{const d=(c,u)=>{this.isInitializing=!1,this.isInitialized&&!this.initializedStoreOnce&&this.logger.warn("init: i18next is already initialized. You should call init just once!"),this.isInitialized=!0,this.options.isClone||this.logger.log("initialized",this.options),this.emit("initialized",this.options),a.resolve(u),t(c,u)};if(this.languages&&!this.isInitialized)return d(null,this.t.bind(this));this.changeLanguage(this.options.lng,d)};return this.options.resources||!this.options.initAsync?l():setTimeout(l,0),a}loadResources(e,t=Ct){let i=t;const s=J(e)?e:this.language;if(typeof e=="function"&&(i=e),!this.options.resources||this.options.partialBundledLanguages){if(s?.toLowerCase()==="cimode"&&(!this.options.preload||this.options.preload.length===0))return i();const o=[],r=a=>{if(!a||a==="cimode")return;this.services.languageUtils.toResolveHierarchy(a).forEach(d=>{d!=="cimode"&&o.indexOf(d)<0&&o.push(d)})};s?r(s):this.services.languageUtils.getFallbackCodes(this.options.fallbackLng).forEach(l=>r(l)),this.options.preload?.forEach?.(a=>r(a)),this.services.backendConnector.load(o,this.options.ns,a=>{!a&&!this.resolvedLanguage&&this.language&&this.setResolvedLanguage(this.language),i(a)})}else i(null)}reloadResources(e,t,i){const s=dt();return typeof e=="function"&&(i=e,e=void 0),typeof t=="function"&&(i=t,t=void 0),e||(e=this.languages),t||(t=this.options.ns),i||(i=Ct),this.services.backendConnector.reload(e,t,o=>{s.resolve(),i(o)}),s}use(e){if(!e)throw new Error("You are passing an undefined module! Please check the object you are passing to i18next.use()");if(!e.type)throw new Error("You are passing a wrong module! Please check the object you are passing to i18next.use()");return e.type==="backend"&&(this.modules.backend=e),(e.type==="logger"||e.log&&e.warn&&e.error)&&(this.modules.logger=e),e.type==="languageDetector"&&(this.modules.languageDetector=e),e.type==="i18nFormat"&&(this.modules.i18nFormat=e),e.type==="postProcessor"&&Ds.addPostProcessor(e),e.type==="formatter"&&(this.modules.formatter=e),e.type==="3rdParty"&&this.modules.external.push(e),this}setResolvedLanguage(e){if(!(!e||!this.languages)&&!(["cimode","dev"].indexOf(e)>-1)){for(let t=0;t<this.languages.length;t++){const i=this.languages[t];if(!(["cimode","dev"].indexOf(i)>-1)&&this.store.hasLanguageSomeTranslations(i)){this.resolvedLanguage=i;break}}!this.resolvedLanguage&&this.languages.indexOf(e)<0&&this.store.hasLanguageSomeTranslations(e)&&(this.resolvedLanguage=e,this.languages.unshift(e))}}changeLanguage(e,t){this.isLanguageChangingTo=e;const i=dt();this.emit("languageChanging",e);const s=a=>{this.language=a,this.languages=this.services.languageUtils.toResolveHierarchy(a),this.resolvedLanguage=void 0,this.setResolvedLanguage(a)},o=(a,l)=>{l?this.isLanguageChangingTo===e&&(s(l),this.translator.changeLanguage(l),this.isLanguageChangingTo=void 0,this.emit("languageChanged",l),this.logger.log("languageChanged",l)):this.isLanguageChangingTo=void 0,i.resolve((...d)=>this.t(...d)),t&&t(a,(...d)=>this.t(...d))},r=a=>{!e&&!a&&this.services.languageDetector&&(a=[]);const l=J(a)?a:a&&a[0],d=this.store.hasLanguageSomeTranslations(l)?l:this.services.languageUtils.getBestMatchFromCodes(J(a)?[a]:a);d&&(this.language||s(d),this.translator.language||this.translator.changeLanguage(d),this.services.languageDetector?.cacheUserLanguage?.(d)),this.loadResources(d,c=>{o(c,d)})};return!e&&this.services.languageDetector&&!this.services.languageDetector.async?r(this.services.languageDetector.detect()):!e&&this.services.languageDetector&&this.services.languageDetector.async?this.services.languageDetector.detect.length===0?this.services.languageDetector.detect().then(r):this.services.languageDetector.detect(r):r(e),i}getFixedT(e,t,i){const s=(o,r,...a)=>{let l;typeof r!="object"?l=this.options.overloadTranslationOptionHandler([o,r].concat(a)):l={...r},l.lng=l.lng||s.lng,l.lngs=l.lngs||s.lngs,l.ns=l.ns||s.ns,l.keyPrefix!==""&&(l.keyPrefix=l.keyPrefix||i||s.keyPrefix);const d={...this.options,...l};typeof l.keyPrefix=="function"&&(l.keyPrefix=it(l.keyPrefix,d));const c=this.options.keySeparator||".";let u;return l.keyPrefix&&Array.isArray(o)?u=o.map(p=>(typeof p=="function"&&(p=it(p,d)),`${l.keyPrefix}${c}${p}`)):(typeof o=="function"&&(o=it(o,d)),u=l.keyPrefix?`${l.keyPrefix}${c}${o}`:o),this.t(u,l)};return J(e)?s.lng=e:s.lngs=e,s.ns=t,s.keyPrefix=i,s}t(...e){return this.translator?.translate(...e)}exists(...e){return this.translator?.exists(...e)}setDefaultNamespace(e){this.options.defaultNS=e}hasLoadedNamespace(e,t={}){if(!this.isInitialized)return this.logger.warn("hasLoadedNamespace: i18next was not initialized",this.languages),!1;if(!this.languages||!this.languages.length)return this.logger.warn("hasLoadedNamespace: i18n.languages were undefined or empty",this.languages),!1;const i=t.lng||this.resolvedLanguage||this.languages[0],s=this.options?this.options.fallbackLng:!1,o=this.languages[this.languages.length-1];if(i.toLowerCase()==="cimode")return!0;const r=(a,l)=>{const d=this.services.backendConnector.state[`${a}|${l}`];return d===-1||d===0||d===2};if(t.precheck){const a=t.precheck(this,r);if(a!==void 0)return a}return!!(this.hasResourceBundle(i,e)||!this.services.backendConnector.backend||this.options.resources&&!this.options.partialBundledLanguages||r(i,e)&&(!s||r(o,e)))}loadNamespaces(e,t){const i=dt();return this.options.ns?(J(e)&&(e=[e]),e.forEach(s=>{this.options.ns.indexOf(s)<0&&this.options.ns.push(s)}),this.loadResources(s=>{i.resolve(),t&&t(s)}),i):(t&&t(),Promise.resolve())}loadLanguages(e,t){const i=dt();J(e)&&(e=[e]);const s=this.options.preload||[],o=e.filter(r=>s.indexOf(r)<0&&this.services.languageUtils.isSupportedCode(r));return o.length?(this.options.preload=s.concat(o),this.loadResources(r=>{i.resolve(),t&&t(r)}),i):(t&&t(),Promise.resolve())}dir(e){if(e||(e=this.resolvedLanguage||(this.languages?.length>0?this.languages[0]:this.language)),!e)return"rtl";try{const s=new Intl.Locale(e);if(s&&s.getTextInfo){const o=s.getTextInfo();if(o&&o.direction)return o.direction}}catch{}const t=["ar","shu","sqr","ssh","xaa","yhd","yud","aao","abh","abv","acm","acq","acw","acx","acy","adf","ads","aeb","aec","afb","ajp","apc","apd","arb","arq","ars","ary","arz","auz","avl","ayh","ayl","ayn","ayp","bbz","pga","he","iw","ps","pbt","pbu","pst","prp","prd","ug","ur","ydd","yds","yih","ji","yi","hbo","men","xmn","fa","jpr","peo","pes","prs","dv","sam","ckb"],i=this.services?.languageUtils||new ds(jt());return e.toLowerCase().indexOf("-latn")>1?"ltr":t.indexOf(i.getLanguagePartFromCode(e))>-1||e.toLowerCase().indexOf("-arab")>1?"rtl":"ltr"}static createInstance(e={},t){const i=new xt(e,t);return i.createInstance=xt.createInstance,i}cloneInstance(e={},t=Ct){const i=e.forkResourceStore;i&&delete e.forkResourceStore;const s={...this.options,...e,isClone:!0},o=new xt(s);if((e.debug!==void 0||e.prefix!==void 0)&&(o.logger=o.logger.clone(e)),["store","services","language"].forEach(a=>{o[a]=this[a]}),o.services={...this.services},o.services.utils={hasLoadedNamespace:o.hasLoadedNamespace.bind(o)},i){const a=Object.keys(this.store.data).reduce((l,d)=>(l[d]={...this.store.data[d]},l[d]=Object.keys(l[d]).reduce((c,u)=>(c[u]={...l[d][u]},c),l[d]),l),{});o.store=new ls(a,s),o.services.resourceStore=o.store}if(e.interpolation){const l={...jt().interpolation,...this.options.interpolation,...e.interpolation},d={...s,interpolation:l};o.services.interpolator=new ps(d)}return o.translator=new Rt(o.services,s),o.translator.on("*",(a,...l)=>{o.emit(a,...l)}),o.init(s,t),o.translator.options=s,o.translator.backendConnector.services.utils={hasLoadedNamespace:o.hasLoadedNamespace.bind(o)},o}toJSON(){return{options:this.options,store:this.store,language:this.language,languages:this.languages,resolvedLanguage:this.resolvedLanguage}}}const Me=xt.createInstance();Me.createInstance;Me.dir;Me.init;Me.loadResources;Me.reloadResources;Me.use;Me.changeLanguage;Me.getFixedT;Me.t;Me.exists;Me.setDefaultNamespace;Me.hasLoadedNamespace;Me.loadNamespaces;Me.loadLanguages;const Qi={intro:{tagline:"Crawl the industries. Watch what the cloud has already swallowed.",enter:"Enter"},chrome:{logo:"Genome Eclipse",search:"Search a role",overview:"Overview",reset:"Reset view",help:"Tutorial & Help",empty:"No matching role",legend:"Legend"},legend:{unrated:"Unrated",unratedHint:"Dim grey speck. Not counted in the eclipse rate.",human:"0 Human",assisted:"1 Assisted",collaborative:"2 Collaborative",replaceable:"3 Replaceable",replaced:"4 Replaced",ratedHint:"0–2 use the colour of their industry cloud.",eclipseHint:"3–4 glitch: jitter, colour shift, scan lines."},hud:{eclipse:"Eclipse",coverage:"Coverage",updated:"Updated",expand:"Open readout",collapse:"Close readout",path:"Path",mids:"Groups",distribution:"Levels",history:"History",ring:"This cloud",activity:"Changes",emptyHistory:"No change history yet.",emptyActivity:"No evidence or changes yet.",noEclipse:"—",unrated:"Unrated",fully:"Fully eclipsed",review:"Needs review"},card:{evidence:"Evidence",history:"History",emptyEvidence:"No evidence linked.",emptyHistory:"No changes recorded.",contribution:"This role",cluster:"Industry eclipse",close:"Close",pending:"Not yet approved",approved:"Approved by",back:"Back",unratedFrom:"Unrated",rationale:"Rationale",nextInMid:"Next in category"},nav:{all:"All"},level:{unrated:"Unrated",0:"Human",1:"Assisted",2:"Collaborative",3:"Replaceable",4:"Replaced"}},Zi={intro:{tagline:"在產業雲之間爬行，看哪些工作已被吞進霓虹。",enter:"進入"},chrome:{logo:"Genome Eclipse",search:"搜尋職務",overview:"總覽",reset:"重置視角",help:"新手教學",empty:"沒有相符的職務",legend:"圖例"},legend:{unrated:"未評",unratedHint:"暗灰微粒，不計入吞噬率。",human:"0 人類",assisted:"1 輔助",collaborative:"2 協作",replaceable:"3 可取代",replaced:"4 已取代",ratedHint:"0–2 級使用所屬產業雲的顏色。",eclipseHint:"3–4 級為吞噬樣式：抖動、色偏、掃描線。"},hud:{eclipse:"吞噬率",coverage:"覆蓋率",updated:"更新",expand:"展開讀數",collapse:"收合讀數",path:"路徑",mids:"中項",distribution:"等級",history:"歷史",ring:"本簇",activity:"變更",emptyHistory:"還沒有變更歷史。",emptyActivity:"還沒有證據或變更。",noEclipse:"—",unrated:"未評",fully:"完全吞噬",review:"待複查"},card:{evidence:"證據",history:"變更歷史",emptyEvidence:"尚未連結證據。",emptyHistory:"尚未記錄變更。",contribution:"此職務",cluster:"產業吞噬率",close:"關閉",pending:"尚未核准",approved:"核准",back:"返回",unratedFrom:"未評",rationale:"判定理由",nextInMid:"下一個同中項"},nav:{all:"全部"},level:{unrated:"未評",0:"人類",1:"輔助",2:"協作",3:"可取代",4:"已取代"}};Me.init({lng:"en",fallbackLng:"en",initImmediate:!1,resources:{en:{translation:Qi},"zh-TW":{translation:Zi}},interpolation:{escapeValue:!1}});function oe(n){return Me.t(n)}function at(n){return Me.on("languageChanged",n),()=>Me.off("languageChanged",n)}function Xi(n){Me.changeLanguage(n)}function Je(){return Me.language.startsWith("zh")?"zh-TW":"en"}function pe(n){const e=Je();return n[e]||n.en||n["zh-TW"]||""}function bt(n){return oe(n===null?"level.unrated":`level.${n}`)}function vs(n=0,e={}){const t=e.stiffness??320,i=e.damping??28,s=e.mass??1,o=e.precision??.001;let r=n,a=n,l=0;return{setTarget(d){a=d},update(d){const c=Math.min(.064,d),p=(-t*(r-a)-i*l)/s;return l+=p*c,r+=l*c,Math.abs(r-a)<o&&Math.abs(l)<o&&(r=a,l=0),r},get(){return r},isSettled(){return r===a&&Math.abs(l)<o}}}function Ji(n,e=6){if(window.matchMedia("(max-width: 800px)").matches)return()=>{};const t=vs(0,{stiffness:280,damping:24}),i=vs(0,{stiffness:280,damping:24});let s=0;const o=d=>{const c=n.getBoundingClientRect();if(c.width<=0||c.height<=0)return;const u=(d.clientX-c.left)/c.width-.5,p=(d.clientY-c.top)/c.height-.5;n.style.setProperty("--mx",`${((u+.5)*100).toFixed(1)}%`),n.style.setProperty("--my",`${((p+.5)*100).toFixed(1)}%`),i.setTarget(u*e),t.setTarget(-p*e)},r=()=>{t.setTarget(0),i.setTarget(0)};let a=performance.now();const l=()=>{const d=performance.now(),c=Math.max(.001,(d-a)/1e3);a=d;const u=t.update(c),p=i.update(c);!t.isSettled()||!i.isSettled()||u!==0||p!==0?n.style.transform=`perspective(600px) rotateX(${u.toFixed(2)}deg) rotateY(${p.toFixed(2)}deg)`:n.style.transform="",s=requestAnimationFrame(l)};return n.addEventListener("mousemove",o,{passive:!0}),n.addEventListener("mouseleave",r,{passive:!0}),s=requestAnimationFrame(l),()=>{cancelAnimationFrame(s),n.removeEventListener("mousemove",o),n.removeEventListener("mouseleave",r),n.style.transform=""}}function Fs(n){return n===null?oe("hud.noEclipse"):`${n.toFixed(1)}%`}const ut=["#3EE0FF","#6FF2C4","#FFD84A","#FF7A3D","#FF2E9A"],en="#5A6470";function tn(n,e){n.innerHTML=e.map(t=>{const i=t.value!==null?`${t.value.toFixed(0)}%`:oe("hud.unrated"),s=t.value!==null?Math.max(0,Math.min(100,t.value)):0;return`
        <div class="hud-bar-row">
          <span class="hud-bar-label" title="${t.label}">${t.label}</span>
          <div class="hud-bar-track">
            <div class="hud-bar-fill" style="width: ${s}%;"></div>
          </div>
          <span class="hud-bar-val">${i}</span>
        </div>
      `}).join("")}function sn(n,e,t){const i=[{label:oe("legend.unrated"),count:t,color:en},{label:oe("legend.human"),count:e[0]??0,color:ut[0]},{label:oe("legend.assisted"),count:e[1]??0,color:ut[1]},{label:oe("legend.collaborative"),count:e[2]??0,color:ut[2]},{label:oe("legend.replaceable"),count:e[3]??0,color:ut[3]},{label:oe("legend.replaced"),count:e[4]??0,color:ut[4]}],s=Math.max(1,...i.map(o=>o.count));n.innerHTML=i.map(o=>{const r=o.count/s*100;return`
        <div class="hud-bar-row">
          <span class="hud-dist-dot" style="background: ${o.color}"></span>
          <span class="hud-bar-label" title="${o.label}">${o.label}</span>
          <div class="hud-bar-track">
            <div class="hud-bar-fill" style="width: ${r}%; background: ${o.color};"></div>
          </div>
          <span class="hud-bar-val">${o.count}</span>
        </div>
      `}).join("")}function nn(n,e,t){const i=2*Math.PI*38,s=2*Math.PI*28,o=i*Math.max(0,Math.min(1,t)),r=s*Math.max(0,Math.min(1,(e??0)/100)),a=e===null?oe("hud.unrated"):Fs(e);n.innerHTML=`
    <div class="hud-ring-wrap">
      <svg viewBox="0 0 100 100" class="hud-ring-svg">
        <circle cx="50" cy="50" r="38" stroke="rgba(255,255,255,0.08)" stroke-width="5" fill="none" />
        <circle cx="50" cy="50" r="38" stroke="#4fe3ff" stroke-width="5" fill="none"
          stroke-dasharray="${o.toFixed(1)} ${i.toFixed(1)}"
          transform="rotate(-90 50 50)" stroke-linecap="round" />
        <circle cx="50" cy="50" r="28" stroke="rgba(255,255,255,0.08)" stroke-width="5" fill="none" />
        <circle cx="50" cy="50" r="28" stroke="#ff2e9a" stroke-width="5" fill="none"
          stroke-dasharray="${r.toFixed(1)} ${s.toFixed(1)}"
          transform="rotate(-90 50 50)" stroke-linecap="round" />
      </svg>
      <div class="hud-ring-center">
        <span class="hud-ring-val">${a}</span>
        <span class="hud-ring-sub">${oe("hud.coverage")} ${(t*100).toFixed(0)}%</span>
      </div>
    </div>
  `}function on(n,e){if(e.length===0){n.innerHTML=`<p class="empty">${oe("hud.unrated")}</p>`;return}const t=220,i=80,s=e.map((d,c)=>{const u=e.length===1?t/2:c/(e.length-1)*(t-24)+12,p=i-14-Math.max(0,Math.min(100,d.eclipse))/100*(i-28);return`${u.toFixed(1)},${p.toFixed(1)}`}),o=s.join(" "),r=s[0]?.split(",")[0]??"12",a=s[s.length-1]?.split(",")[0]??"208",l=`${r},${i-8} ${o} ${a},${i-8}`;n.innerHTML=`
    <svg viewBox="0 0 ${t} ${i}" class="hud-history-svg" preserveAspectRatio="none">
      <line x1="8" y1="${i*.25}" x2="${t-8}" y2="${i*.25}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3" />
      <line x1="8" y1="${i*.5}" x2="${t-8}" y2="${i*.5}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3" />
      <line x1="8" y1="${i*.75}" x2="${t-8}" y2="${i*.75}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3" />
      <polygon points="${l}" fill="rgba(79, 227, 255, 0.12)" />
      <polyline points="${o}" fill="none" stroke="#4fe3ff" stroke-width="2" vector-effect="non-scaling-stroke" />
      ${e.map((d,c)=>`<circle cx="${s[c]?.split(",")[0]}" cy="${s[c]?.split(",")[1]}" r="3" fill="#4fe3ff" />`).join("")}
    </svg>
  `}function an(n,e,t={}){n.className="hud";const i=Is();n.innerHTML=`
    <div class="hud-backdrop" hidden></div>
    <button type="button" class="hud-pill" data-action="toggle" data-testid="hud-pill" aria-expanded="false">
      <span class="hud-pill-segment">
        <span class="hud-pill-label" data-i18n="hud.eclipse">全球吞噬</span>
        <strong data-field="eclipse"></strong>
        <span class="hud-blocks" data-field="blocks" aria-hidden="true"></span>
      </span>
      <span class="hud-pill-divider">·</span>
      <span class="hud-pill-segment">
        <span class="hud-pill-label" data-i18n="hud.coverage">已評</span>
        <strong data-field="coverage"></strong>
      </span>
      <span class="hud-pill-divider hud-divider-updated">·</span>
      <span class="hud-pill-segment hud-segment-updated">
        <span class="hud-pill-label" data-i18n="hud.updated">更新</span>
        <strong data-field="updated"></strong>
      </span>
      <span class="hud-pill-arrow">▾</span>
    </button>
    <div class="hud-panel" hidden data-testid="hud-panel">
      <section class="hud-card" data-testid="hud-card-path">
        <h4 data-i18n="hud.path">路徑與焦點</h4>
        <p class="hud-path-text" data-field="path"></p>
      </section>
      <section class="hud-card" data-testid="hud-card-mids">
        <h4 data-i18n="hud.mids">中項吞噬長條</h4>
        <div class="hud-mids-list" data-field="mids-list"></div>
      </section>
      <section class="hud-card" data-testid="hud-card-distribution">
        <h4 data-i18n="hud.distribution">等級分布</h4>
        <div class="hud-dist-list" data-field="dist-list"></div>
      </section>
      <section class="hud-card" data-testid="hud-card-history">
        <h4 data-i18n="hud.history">歷史趨勢</h4>
        <div class="hud-history-wrap" data-field="history-wrap"></div>
        <p class="empty" data-field="history-empty" hidden></p>
      </section>
      <section class="hud-card" data-testid="hud-card-ring">
        <h4 data-i18n="hud.ring">本簇進度</h4>
        <div class="hud-ring-wrap" data-field="ring-wrap"></div>
        <p data-field="fully" hidden></p>
      </section>
      <section class="hud-card" data-testid="hud-card-activity">
        <h4 data-i18n="hud.activity">最新變更</h4>
        <ul class="hud-activity-list" data-field="activity"></ul>
        <p class="empty" data-field="activity-empty" hidden></p>
      </section>
    </div>
  `;const s=n.querySelector(".hud-pill"),o=n.querySelector(".hud-panel"),r=n.querySelector(".hud-backdrop");let a=!1,l="";const d=()=>{n.querySelectorAll("[data-i18n]").forEach(p=>{const h=p.dataset.i18n;h&&(p.textContent=oe(h))})},c=()=>{a=!a,o.hidden=!a,r.hidden=!a,s.setAttribute("aria-expanded",String(a)),s.classList.toggle("active",a),a&&(l=""),u()};s.addEventListener("click",c),r.addEventListener("click",()=>{a&&c()});function u(){d();const p=e(),h=p.dataset.industries.find(D=>D.id===p.industryId),f=st(p.dataset.leaves),b=D=>n.querySelector(`[data-field="${D}"]`),w=i?f.eclipse??28.5:f.eclipse;b("eclipse").textContent=Fs(w),b("coverage").textContent=`${(f.coverage*100).toFixed(1)}%`,b("updated").textContent=i?"示範":p.dataset.updated||oe("hud.noEclipse");const g=Math.round((w??0)/100*5);if(b("blocks").innerHTML=Array.from({length:5},(D,F)=>`<i class="hud-pip${F<g?" is-filled":""}"></i>`).join(""),!a)return;h||(b("path").textContent=oe("nav.all"));const C=p.leafId?p.dataset.leaves.find(D=>D.id===p.leafId):void 0,y=h?C?`${pe(C.industryName)} › ${pe(C.midName)} › ${pe(C.name)}`:pe(h.name):oe("nav.all"),I=`${Je()}|${h?.id??"all"}|${C?.id??""}|${p.dataset.updated}|${y}`;if(b("path").textContent=y,I===l)return;l=I;const $=h?h.mids.flatMap(D=>D.leaves):p.dataset.leaves,H=st($),O=h?h.mids.map(D=>({label:pe(D.name),value:st(D.leaves).eclipse})):p.dataset.industries.map(D=>({label:pe(D.name),value:st(D.mids.flatMap(F=>F.leaves)).eclipse})),U=b("mids-list");U&&tn(U,O);const K=b("dist-list"),L=$.filter(D=>D.level===null).length;K&&sn(K,xi($),L);const A=yi($),x=b("history-wrap");x&&on(x,A);const M=b("ring-wrap");M&&nn(M,H.eclipse,H.coverage);const v=b("fully");v&&(v.hidden=!H.fullyEclipsed,v.textContent=oe("hud.fully"));const S=b("activity"),z=b("activity-empty"),R=rn($).slice(0,5);if(S.innerHTML="",R.length===0)z.hidden=!1,z.textContent=oe("hud.emptyActivity");else{z.hidden=!0;for(const D of R){const F=document.createElement("li");F.className="activity-item";const E=document.createElement("button");E.type="button",E.textContent=D.text,E.addEventListener("click",()=>{t.onSelectLeaf&&D.leaf&&t.onSelectLeaf(D.leaf)}),F.append(E),S.append(F)}}}return n.querySelectorAll(".hud-card").forEach(p=>{Ji(p,4.5)}),at(()=>{l="",u()}),u(),{refresh:u,collapse(){a&&c()}}}function rn(n){const e=[];for(const t of n){for(const i of t.history){const s=i.from===null?oe("card.unratedFrom"):bt(i.from),o=i.to===null?oe("card.unratedFrom"):bt(i.to);e.push({date:i.date??"",text:`${i.date??""}  ${pe(t.name)}  ${s} → ${o}`,leaf:t})}for(const i of t.evidence){const s=i.date??i.accessed??"";e.push({date:s,text:`${s}  ${pe(t.name)}  ${i.title}`,leaf:t})}}return e.sort((t,i)=>(i.date||"").localeCompare(t.date||"")),e}const Oe={x:0,y:0,z:0,radius:24,theta:.35,phi:1.134};function ln(){const n=new N(Oe.x,Oe.y,Oe.z),e=new N(Oe.x,Oe.y,Oe.z),t=new N,i=new N,s=new N;let o=Oe.radius,r=Oe.radius,a=Oe.radius,l=Oe.theta,d=Oe.phi,c=0,u=0,p=0,h=!1,f=!1;const b=()=>{d=Math.min(Math.PI-.08,Math.max(.08,d)),o=Math.min(96,Math.max(3.2,o)),n.x=Math.min(16,Math.max(-16,n.x)),n.y=Math.min(16,Math.max(-16,n.y)),n.z=Math.min(16,Math.max(-16,n.z))};return{target:n,get radius(){return o},set radius(w){o=w},get theta(){return l},set theta(w){l=w},get phi(){return d},set phi(w){d=w},get isFlying(){return h},cancelFly(){h=!1},flyTo(w,m,g,C){e.set(w,m,g),r=C,h=!0,f=!1,c=0,u=0,p=0},flyRadius(w){r=w,h=!0,f=!0},orbit(w,m){h=!1,l+=w,d+=m,b()},pan(w,m,g){h=!1,i.setFromMatrixColumn(g.matrix,0),s.setFromMatrixColumn(g.matrix,1);const C=o*.00115;n.addScaledVector(i,-w*C),n.addScaledVector(s,m*C),b()},zoomBy(w){h=!1,o*=w,b()},zoomToPoint(w,m){h=!1,o*=m;const g=(1-m)*.9;n.x+=(w.x-n.x)*g,n.y+=(w.y-n.y)*g,n.z+=(w.z-n.z)*g,b()},setHomeRadius(w){a=w},kickOrbit(w,m){c+=w,u+=m},kickZoom(w){p+=w},reset(){this.flyTo(Oe.x,Oe.y,Oe.z,a),l=Oe.theta,d=Oe.phi},step(w,m=!1){const g=Math.exp(-w*4.2);if(l+=c,d+=u,o+=p,c*=g,u*=g,p*=Math.exp(-w*5),Math.abs(c)<2e-5&&(c=0),Math.abs(u)<2e-5&&(u=0),Math.abs(p)<4e-4&&(p=0),m&&!h&&Math.abs(c)<1e-4&&(l+=.02*w),h){const C=1-Math.exp(-w*3.4);f||n.lerp(e,C),o+=(r-o)*C,(f||n.distanceToSquared(e)<.01)&&Math.abs(o-r)<.08&&(h=!1)}b()},apply(w){t.set(o*Math.sin(d)*Math.sin(l),o*Math.cos(d),o*Math.sin(d)*Math.cos(l)),w.position.copy(n).add(t),w.lookAt(n),w.updateMatrixWorld()}}}const zt=new N;function cn(n,e){return!(n.right<e.left||n.left>e.right||n.bottom<e.top||n.top>e.bottom)}function ys(n,e,t){const i=Math.max(0,Math.min(1,(t-n)/(e-n)));return i*i*(3-2*i)}function dn(n,e){n.className="labels";const t=new Map(e.leaves.map(c=>[c.id,c])),i=[];let s=0;const o=c=>{const u=c.target;return u instanceof HTMLButtonElement?u:null};let r=null,a=0,l=0;n.addEventListener("click",c=>{const u=o(c);if(!u||u.hidden)return;const p=u.dataset.kind,h=u.dataset.id;(p==="industry"||p==="mid"||p==="leaf")&&h&&(c.stopPropagation(),e.onPick({kind:p,id:h}))}),n.addEventListener("pointerdown",c=>{const u=o(c);u&&(r=u,a=c.clientX,l=c.clientY,window.clearTimeout(s),s=window.setTimeout(()=>u.classList.add("show-full"),420))});const d=()=>{window.clearTimeout(s),n.querySelectorAll(".show-full").forEach(c=>c.classList.remove("show-full"))};return n.addEventListener("pointerup",c=>{d();const u=o(c);if(u&&u===r&&Math.hypot(c.clientX-a,c.clientY-l)<8){const h=u.dataset.kind,f=u.dataset.id;(h==="industry"||h==="mid"||h==="leaf")&&f&&(c.stopPropagation(),e.onPick({kind:h,id:f}))}r=null}),n.addEventListener("pointercancel",()=>{d(),r=null}),n.addEventListener("wheel",c=>{c.preventDefault(),e.onWheel?.(c)},{passive:!1}),{update(c){const u=c.radius,p=ys(18,12,u),h=ys(7,4.5,u),f=[],b=Math.max(.15,1-p*.55);for(const g of e.clusters){const C=g.id===c.focusIndustryId,y=C?Math.min(1,b*1.25):b;f.push({kind:"industry",id:g.id,name:g.name,shortName:g.shortName,x:g.x,y:g.y,z:g.z,opacity:y,priority:100+g.leafCount+(C?50:0)})}if(p>.05&&c.focusIndustryId){const g=p*Math.max(.2,1-h*.45),C=e.mids.filter(y=>y.industryId===c.focusIndustryId);for(const y of C){const I=y.id===c.focusMidId,$=I?Math.min(1,g*1.3):g;f.push({kind:"mid",id:y.id,name:y.name,shortName:y.shortName,x:y.x,y:y.y,z:y.z,opacity:$,priority:250+(I?60:0)})}}if(h>.05){const g=c.focusMidId?e.nodes.filter(C=>C.midId===c.focusMidId):e.nodes.filter(C=>C.industryId===c.focusIndustryId);for(const C of g){const y=t.get(C.id);if(!y)continue;const I=y.level??0;f.push({kind:"leaf",id:C.id,name:y.name,x:C.x,y:C.y,z:C.z,opacity:h,priority:400+I*30})}}f.sort((g,C)=>C.priority-g.priority);const w=[],m=[];for(const g of f){if(g.opacity<.04||(zt.set(g.x,g.y,g.z).project(c.camera),zt.z>1))continue;const C=(zt.x*.5+.5)*c.width,y=(-zt.y*.5+.5)*c.height,I=pe(g.name),$=g.shortName?pe(g.shortName):null,H=c.mobile&&$?$:I,O=c.mobile?Math.min(130,16+H.length*6.5):Math.min(176,18+H.length*7.2),U=c.mobile?20:22;let K=C,L=y;const A=g.kind==="industry",x=c.mobile?280:400,M=c.mobile?112:118,v=c.mobile?120:340,S=c.mobile?60:70,z=c.height-(c.mobile?76:78);K-O/2<x&&L-U/2<M&&(L=M+U/2+8),K+O/2>c.width-v&&L-U/2<S&&(L=S+U/2+8),(c.mobile?L+U/2>z:L+U/2>z&&(K-O/2<160||K+O/2>c.width/2-240&&K-O/2<c.width/2+240))&&(L=z-U/2-8),K=Math.max(O/2+8,Math.min(c.width-O/2-8,K)),L=Math.max(U/2+8,Math.min(c.height-U/2-8,L));const D=new DOMRect(K-O/2,L-U/2,O,U),F=D.left<x&&D.top<M,E=D.right>c.width-v&&D.top<S,_=c.mobile?D.bottom>z:D.bottom>z&&(D.left<160||D.right>c.width/2-240&&D.left<c.width/2+240);if(!(!A&&(F||E||_))){if(w.some(k=>cn(D,k))){if(!A)continue;L+=U+4}w.push(new DOMRect(K-O/2,L-U/2,O,U)),m.push({item:g,x:K,y:L,text:H})}}for(;i.length<m.length;){const g=document.createElement("button");g.type="button",g.className="cloud-label",n.append(g),i.push(g)}m.forEach((g,C)=>{const y=i[C];if(!y)return;const I=pe(g.item.name);y.hidden=!1,y.dataset.kind=g.item.kind,y.dataset.id=g.item.id,y.style.left=`${g.x.toFixed(1)}px`,y.style.top=`${g.y.toFixed(1)}px`,y.style.opacity=g.item.opacity.toFixed(2),y.style.pointerEvents=g.item.opacity>.2?"auto":"none",c.mobile?y.classList.add("mobile-label"):y.classList.remove("mobile-label"),(y.dataset.lang!==c.language||y.dataset.full!==I||y.textContent!==g.text)&&(y.dataset.lang=c.language,y.dataset.full=I,y.textContent=g.text,y.title=I)});for(let g=m.length;g<i.length;g+=1){const C=i[g];C&&(C.style.opacity="0",C.style.pointerEvents="none",C.hidden=!0)}}}}function un(n){const e=new nt;e.setAttribute("position",new fe(new Float32Array(6),3));const t=new Zt(e,new js({color:new ke("#bff7ff"),dashSize:.28,gapSize:.16,transparent:!0,opacity:.85}));t.frustumCulled=!1,t.visible=!1,t.computeLineDistances(),n.add(t);const i=512,s=new Float32Array(i*3),o=new nt;o.setAttribute("position",new fe(s,3));const r=new Zt(o,new Ze({color:new ke("#7ce8ff"),transparent:!0,opacity:.95,blending:Ue,depthWrite:!1}));r.frustumCulled=!1,r.visible=!1,n.add(r);const a=new _e(new Ks(.38,.5,48),new Ze({color:new ke("#e9fbff"),transparent:!0,opacity:.9,blending:Ue,depthWrite:!1,side:2}));return a.visible=!1,a.frustumCulled=!1,n.add(a),{setPath(l,d){if(!l||!d){t.visible=!1;return}const c=e.getAttribute("position");c.setXYZ(0,l.x,l.y,l.z),c.setXYZ(1,d.x,d.y,d.z),c.needsUpdate=!0,t.computeLineDistances(),t.visible=!0},setRoute(l){if(!l||l.length<2){r.visible=!1;return}const d=Math.min(l.length,i),c=o.getAttribute("position");for(let u=0;u<d;u+=1){const p=l[u];c.setXYZ(u,p.x,p.y,p.z)}c.needsUpdate=!0,o.setDrawRange(0,d),r.visible=!0},setReticle(l,d,c,u,p){const h=a.material;if(!l||c<=.01){a.visible=!1;return}a.visible=!0,a.position.set(l.x,l.y,l.z),a.lookAt(u.position);const f=Math.max(.2,u.position.distanceTo(a.position)),b=u.fov*Math.PI/180,m=(d==="pulse"?24:18)*2*Math.tan(b/2)*f/Math.max(1,p),g=d==="pulse"?1+.08*Math.sin(performance.now()*.008):1;a.scale.setScalar(m*g),h.opacity=c},dispose(){e.dispose(),t.material.dispose(),o.dispose(),r.material.dispose(),a.geometry.dispose(),a.material.dispose(),n.remove(t,r,a)}}}function xs(n,e,t){const i=Math.max(0,Math.min(1,(t-n)/(e-n)));return i*i*(3-2*i)}function ft(n){let e=0;for(let t=0;t<n.length;t+=1)e=Math.imul(31,e)+n.charCodeAt(t)|0;return Math.abs(e%1e4)/1e4}const fn=`
attribute float aT;
attribute float aLevel;
attribute float aClusterIndex;
attribute float aNodeId;
attribute float aMidId;
attribute float aLeafLevel;
attribute vec3 aColor;
attribute float aSeed;
attribute float aWet;

uniform float uTime;
uniform float uMotion;

varying float vT;
varying float vLevel;
varying float vClusterIndex;
varying float vNodeId;
varying float vMidId;
varying float vLeafLevel;
varying vec3 vColor;
varying float vSeed;
varying float vWet;
varying float vDistToCam;

void main() {
  vec3 pos = position;
  if (aLeafLevel >= 2.5 && uMotion > 0.1) {
    float tick = floor(uTime * 18.0);
    float j = sin(tick + aSeed * 37.0 + aT * 10.0);
    pos += vec3(j * 0.02, cos(tick * 1.3) * 0.015, 0.0);
  }
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vDistToCam = -mv.z;
  gl_Position = projectionMatrix * mv;

  vT = aT;
  vLevel = aLevel;
  vClusterIndex = aClusterIndex;
  vNodeId = aNodeId;
  vMidId = aMidId;
  vLeafLevel = aLeafLevel;
  vColor = aColor;
  vSeed = aSeed;
  vWet = aWet;
}
`,hn=`
precision highp float;

uniform float uTime;
uniform float uMotion;
uniform float uGrowInd;
uniform float uGrowLeaf;
uniform float uFocusCluster;
uniform float uSelectedNode;
uniform float uSelectedMid;

varying float vT;
varying float vLevel;
varying float vClusterIndex;
varying float vNodeId;
varying float vMidId;
varying float vLeafLevel;
varying vec3 vColor;
varying float vSeed;
varying float vWet;
varying float vDistToCam;

void main() {
  if (vDistToCam > 120.0) discard;
  float distAlpha = smoothstep(120.0, 85.0, vDistToCam);

  // Level 0: Inter-cluster Highway Trunks (always visible, two-end color gradient)
  if (vLevel < 0.5) {
    float trunkPulse = 0.0;
    if (uMotion > 0.1) {
      float wave = fract(vT * 1.5 - uTime * 0.22 + vSeed);
      trunkPulse = smoothstep(0.08, 0.0, abs(wave - 0.5)) * 0.45;
    }
    vec3 trunkCol = vColor * (0.35 + trunkPulse);
    float trunkAlpha = (0.32 + trunkPulse * 0.4) * distAlpha;
    if (vWet > 0.01) {
      trunkCol += vec3(0.65, 0.95, 1.0) * vWet * 0.9;
      trunkAlpha = max(trunkAlpha, vWet * 0.85);
    }
    gl_FragColor = vec4(trunkCol, trunkAlpha);
    return;
  }

  // Growth LOD
  if (vLevel < 1.5) {
    // Level 1: Cluster center -> Mid is the main radial web (always visible!)
  } else if (vLevel < 2.5) {
    if (vT > uGrowLeaf || uGrowLeaf < 0.01) discard;
  } else {
    if (uGrowLeaf < 0.22) discard;
  }

  // Dim non-focus clusters
  float focusFactor = 1.0;
  if (uFocusCluster >= 0.0 && abs(vClusterIndex - uFocusCluster) > 0.5) {
    focusFactor = 0.25;
  }

  // Highlight selected path (cluster -> mid -> leaf)
  bool isSelectedPath = false;
  if (uSelectedNode >= 0.0) {
    if (vLevel > 1.5 && vLevel < 2.5 && abs(vNodeId - uSelectedNode) < 0.5) {
      isSelectedPath = true;
    } else if (vLevel < 1.5 && abs(vMidId - uSelectedMid) < 0.5) {
      isSelectedPath = true;
    }
  }

  // Signal pulse
  float pulse = 0.0;
  if (uMotion > 0.1) {
    float wave = fract(vT - uTime * 0.35 + vSeed);
    pulse = smoothstep(0.045, 0.0, abs(wave - 0.5));
  }

  // Base color blending towards white at node endpoints
  vec3 col = mix(vColor, vec3(1.0, 1.0, 1.0), vT * 0.45);

  // Magenta pulse & tint for level 3 and 4 nodes
  if (vLeafLevel >= 2.5) {
    vec3 magenta = vec3(1.0, 0.12, 0.75);
    col = mix(col, magenta, 0.45 + pulse * 0.55);
  } else {
    col += vec3(0.65, 0.85, 1.0) * pulse * 1.5;
  }

  float alpha = mix(0.14, 0.32, vT) * focusFactor;
  alpha += pulse * 0.65;

  // Level 1 radial lines: soft brightness x1.3, not thickened
  if (vLevel < 1.5) {
    col *= mix(1.3, 1.05, uGrowLeaf);
    alpha = max(alpha * 0.75, mix(0.36, 0.22, uGrowLeaf));
  }

  if (isSelectedPath) {
    col *= 3.0;
    alpha = max(alpha, 0.92);
  }

  if (vWet > 0.01) {
    col += vec3(0.65, 0.95, 1.0) * vWet * 0.95;
    alpha = max(alpha, vWet * 0.85);
  }

  alpha *= distAlpha;
  gl_FragColor = vec4(col, alpha);
}
`;function pn(n,e,t){const i=e?6:12,s=new Map;n.clusters.forEach((x,M)=>s.set(x.id,M));const o=new Map;n.mids.forEach((x,M)=>o.set(x.id,M));const r=new Map;n.clusters.forEach(x=>{const M=new ke(x.color);r.set(x.id,[M.r,M.g,M.b])});const a=[],l=[],d=[],c=[],u=[],p=[],h=[],f=[],b=[],w=(x,M,v,S,z,R,D,F,E,_,k,W)=>{a.push(x.x,x.y,x.z,v.x,v.y,v.z),l.push(M,S),d.push(z,z),c.push(R,R),u.push(D,D),p.push(F,F),h.push(E,E),f.push(_[0],_[1],_[2],k[0],k[1],k[2]),b.push(W,W)},m=(x,M,v,S,z,R,D,F,E=F,_,k)=>{const W=new N().subVectors(M,x),q=W.length();if(q<.001)return;let T;if(k)T=k;else{const Q=Math.abs(W.y)>.8*q?new N(1,0,0):new N(0,1,0),te=new N().crossVectors(W,Q).normalize();te.applyAxisAngle(W.clone().normalize(),_*Math.PI*2),T=new N().addVectors(x,M).multiplyScalar(.5).addScaledVector(te,.15*q)}let V=x.clone(),Y=0;for(let Q=1;Q<=i;Q+=1){const te=Q/i,ae=1-te,ie=new N().copy(x).multiplyScalar(ae*ae).addScaledVector(T,2*ae*te).addScaledVector(M,te*te),re=[F[0]+(E[0]-F[0])*Y,F[1]+(E[1]-F[1])*Y,F[2]+(E[2]-F[2])*Y],le=[F[0]+(E[0]-F[0])*te,F[1]+(E[1]-F[1])*te,F[2]+(E[2]-F[2])*te];w(V,Y,ie,te,v,S,z,R,D,re,le,_),V=ie,Y=te}},g=new N(0,0,0),C=[.35,.9,1];for(const x of n.clusters){const M=new N(x.x,x.y,x.z),v=r.get(x.id)??[.5,.8,1],S=new N(x.x*.5,x.y*.5+.25,x.z*.5),z=ft(`trunk_hub_${x.id}`);m(g,M,0,-1,-1,-1,0,C,v,z,S)}for(const[x,M]of gi){const v=n.clusters.find(Q=>Q.id===x),S=n.clusters.find(Q=>Q.id===M);if(!v||!S)continue;const z=new N(v.x,v.y,v.z),R=new N(S.x,S.y,S.z),D=r.get(x)??[.5,.8,1],F=r.get(M)??[.5,.8,1],E=(z.x+R.x)/2,_=(z.y+R.y)/2,k=(z.z+R.z)/2,W=z.distanceTo(R),q=Math.max(.01,Math.hypot(E,_,k)),T=W*.12,V=new N(E+E/q*T,_+_/q*T,k+k/q*T),Y=ft(`trunk_${x}_${M}`);m(z,R,0,-1,-1,-1,0,D,F,Y,V)}for(const x of n.mids){const M=n.clusters.find(E=>E.id===x.industryId);if(!M)continue;const v=new N(M.x,M.y,M.z),S=new N(x.x,x.y,x.z),z=s.get(M.id)??0,R=o.get(x.id)??0,D=r.get(M.id)??[.5,.8,1],F=ft(M.id+x.id);m(v,S,1,z,-1,R,0,D,D,F)}n.nodes.forEach((x,M)=>{const v=n.mids.find(k=>k.id===x.midId);if(!v)return;const S=new N(v.x,v.y,v.z),z=new N(x.x,x.y,x.z),R=s.get(x.industryId)??0,D=o.get(v.id)??0,F=r.get(x.industryId)??[.5,.8,1],E=ft(v.id+x.id),_=x.level??0;m(S,z,2,R,M,D,_,F,F,E)}),n.nodes.forEach((x,M)=>{const v=s.get(x.industryId)??0,S=r.get(x.industryId)??[.5,.8,1],z=new N(x.x,x.y,x.z),R=t?.get(x.industryId);if(R&&R.length>0){const D=[];for(const E of R){const _=Math.hypot(x.x-E.x,x.y-E.y,x.z-E.z);_>.05&&_<=1.5&&D.push({pos:new N(E.x,E.y,E.z),dist:_})}D.sort((E,_)=>E.dist-_.dist),D.slice(0,2).forEach((E,_)=>{const k=ft(x.id+"-neb-"+_);w(z,0,E.pos,1,3,v,M,-1,x.level??0,S,S,k)})}});const y=new nt;y.setAttribute("position",new fe(new Float32Array(a),3)),y.setAttribute("aT",new fe(new Float32Array(l),1)),y.setAttribute("aLevel",new fe(new Float32Array(d),1)),y.setAttribute("aClusterIndex",new fe(new Float32Array(c),1)),y.setAttribute("aNodeId",new fe(new Float32Array(u),1)),y.setAttribute("aMidId",new fe(new Float32Array(p),1)),y.setAttribute("aLeafLevel",new fe(new Float32Array(h),1)),y.setAttribute("aColor",new fe(new Float32Array(f),3)),y.setAttribute("aSeed",new fe(new Float32Array(b),1));const I=a.length/3,$=new Float32Array(I),H=new fe($,1);H.usage=It,y.setAttribute("aWet",H);const O=new Set,U=(x,M,v,S=.35)=>{const z=S*S;for(let R=0;R<I;R++){const D=a[R*3],F=a[R*3+1],E=a[R*3+2],_=D-x,k=F-M,W=E-v;_*_+k*k+W*W<=z&&($[R]=1,O.add(R))}H.needsUpdate=!0},K=x=>{if(O.size===0)return;const M=Math.exp(-x/3),v=[];for(const S of O){const z=$[S]*M;z<.02?($[S]=0,v.push(S)):$[S]=z}for(const S of v)O.delete(S);H.needsUpdate=!0},L=new He({vertexShader:fn,fragmentShader:hn,transparent:!0,depthWrite:!1,blending:Ue,uniforms:{uTime:{value:0},uMotion:{value:1},uGrowInd:{value:0},uGrowLeaf:{value:0},uFocusCluster:{value:-1},uSelectedNode:{value:-1},uSelectedMid:{value:-1}}}),A=new Gs(y,L);return A.frustumCulled=!1,{lines:A,material:L,applyWetAt:U,decayWet:K,update({time:x,radius:M,focusClusterIndex:v,selectedNodeIndex:S,selectedMidIndex:z,motion:R}){L.uniforms.uTime.value=x,L.uniforms.uMotion.value=R,L.uniforms.uGrowInd.value=xs(18,12,M),L.uniforms.uGrowLeaf.value=xs(7.5,4.5,M),L.uniforms.uFocusCluster.value=v,L.uniforms.uSelectedNode.value=S,L.uniforms.uSelectedMid.value=z},dispose(){y.dispose(),L.dispose()}}}const mn=`
attribute vec3 aColor;
attribute vec3 aEdge;
attribute float aSize;
attribute float aLevel;
attribute float aKind;
attribute float aPhase;
attribute float aKeep;
attribute float aRadial;
attribute float aId;
attribute float aEclipse;
attribute vec3 aCenter;
attribute vec3 aScatter;

uniform float uTime;
uniform float uGather;
uniform float uPixelRatio;
uniform float uDustKeep;
uniform vec3 uFocusPos;
uniform float uCloseFactor;
uniform float uMotion;
uniform float uPushRadius;
uniform float uPushStrength;
uniform float uOverview;
uniform float uSelectedId;
uniform float uPointScale;
uniform float uBright;
uniform float uHeatmapMode;
uniform vec3 uCreature;
uniform vec3 uTrail[8];
uniform float uTrailW[8];
uniform vec4 uRipple[4];
uniform float uRippleAmp[4];
uniform vec4 uFlash[3];

varying vec3 vColor;
varying float vLevel;
varying float vKind;
varying float vPhase;
varying float vRadial;
varying float vSelected;
varying float vFlash;
varying float vEclipse;
varying float vHeatmap;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 0.0)), hash13(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0.0, 0.0, 1.0)), hash13(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash13(i + vec3(0.0, 1.0, 1.0)), hash13(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z
  );
}

vec3 curlNoise(vec3 p) {
  float e = 0.18;
  float x = vnoise(p + vec3(0.0, e, 0.0)) - vnoise(p - vec3(0.0, e, 0.0));
  float y = vnoise(p + vec3(0.0, 0.0, e)) - vnoise(p - vec3(0.0, 0.0, e));
  float z = vnoise(p + vec3(e, 0.0, 0.0)) - vnoise(p - vec3(e, 0.0, 0.0));
  return vec3(x, y, z);
}

vec3 getLevelColor(float lvl) {
  if (lvl < -0.5) return vec3(0.353, 0.392, 0.439); // #5A6470 unrated
  if (lvl < 0.5) return vec3(0.243, 0.878, 1.0);    // #3EE0FF Level 0 Cyan
  if (lvl < 1.5) return vec3(0.435, 0.949, 0.769);  // #6FF2C4 Level 1 Mint
  if (lvl < 2.5) return vec3(1.0, 0.847, 0.290);    // #FFD84A Level 2 Yellow
  if (lvl < 3.5) return vec3(1.0, 0.478, 0.239);    // #FF7A3D Level 3 Orange
  return vec3(1.0, 0.180, 0.604);                   // #FF2E9A Level 4 Magenta
}

void main() {
  bool isFocusCluster = length(aCenter - uFocusPos) < 4.2;
  // Exempt focus cluster from dustKeep degradation culling when zooming in close
  if (aKeep > uDustKeep && !(isFocusCluster && uCloseFactor > 0.15)) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vColor = aColor;
    vLevel = aLevel;
    vKind = aKind;
    vPhase = aPhase;
    vRadial = aRadial;
    vSelected = 0.0;
    vFlash = 0.0;
    vEclipse = 0.0;
    vHeatmap = 0.0;
    return;
  }

  float gather = smoothstep(0.0, 1.0, uGather);
  vec3 p = mix(aScatter, position, gather);
  vec3 fromCenter = p - aCenter;
  float ridge = abs(vnoise(position * 1.15 + aPhase) * 2.0 - 1.0);
  float feather = ridge * ridge;
  p += normalize(fromCenter + 0.001) * feather * aRadial * (aKind > 0.5 && aKind < 1.5 ? 2.4 : 0.15);
  p += curlNoise(position * 0.23 + vec3(0.0, uTime * 0.05, 0.0)) * uMotion * (0.35 + aRadial * 0.8);

  vec3 push = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    vec3 d = p - uTrail[i];
    float dist = length(d);
    float influence = smoothstep(uPushRadius, 0.0, dist) * uTrailW[i];
    push += d / (dist + 0.0001) * influence * uPushStrength;
  }
  p += push;

  // Ripples: capped at ~2.5 units with smoothstep, amplitude <= 0.12
  for (int i = 0; i < 4; i++) {
    float age = uTime - uRipple[i].w;
    if (age > 0.0 && age < 2.4 && uRippleAmp[i] > 0.001) {
      vec3 d = p - uRipple[i].xyz;
      float r = length(d);
      float ring = age * 3.1;
      float wave = sin((r - ring) * 6.0) * exp(-abs(r - ring) * 0.85) * exp(-age * 1.2);
      float amp = min(0.12, uRippleAmp[i]);
      float falloff = smoothstep(2.5, 0.0, r);
      p += d / (r + 0.0001) * wave * amp * falloff;
    }
  }

  // Level-dependent glitch jitter (higher level -> stronger jitter)
  if (aKind > 1.5) {
    if (aLevel > 2.5) {
      float severity = aLevel > 3.5 ? 1.0 : 0.45;
      float tick = floor(uTime * (aLevel > 3.5 ? 24.0 : 12.0));
      float h = hash13(vec3(aPhase, tick, aId + 3.0));
      p.x += (h - 0.5) * 0.45 * severity;
      p.y += (fract(h * 13.0) - 0.5) * 0.18 * severity;
    } else if (aLevel > 1.5) {
      p += 0.03 * sin(uTime * 3.0 + aPhase);
    }
  } else {
    float tear = aEclipse;
    if (tear > 0.04) {
      float tick = floor(uTime * 14.0);
      float h = hash13(vec3(aPhase, tick, aId + 3.0));
      p.x += (h - 0.5) * 0.35 * tear;
      p.y += (fract(h * 13.0) - 0.5) * 0.12 * tear;
    }
  }

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float selected = aId >= 0.0 && abs(aId - uSelectedId) < 0.5 ? 1.0 : 0.0;
  float depth = max(0.35, -mv.z);
  float focusBoost = (isFocusCluster && uCloseFactor > 0.05) ? mix(1.0, 1.25, uCloseFactor) : 1.0;
  
  // Higher level -> +8% size per level; unrated nodes capped
  float levelSizeBoost = 1.0;
  if (aKind > 1.5) {
    levelSizeBoost = aLevel >= 0.0 ? (1.0 + aLevel * 0.08) : 0.72;
  }
  float size = aSize * levelSizeBoost * (selected > 0.5 ? 1.45 : 1.0) * uPointScale * focusBoost;
  float maxPointSize = (aKind > 1.5 && aLevel < -0.5) ? 10.0 : 18.0;
  gl_PointSize = clamp(size * uPixelRatio * (10.0 / depth), 1.1, maxPointSize);

  float flash = 0.0;
  for (int i = 0; i < 3; i++) {
    flash = max(flash, smoothstep(0.7, 0.0, distance(p, uFlash[i].xyz)) * uFlash[i].w);
  }
  float radial = clamp(aRadial, 0.0, 1.0);
  vec3 coreCol = mix(vec3(1.0), aColor, 0.34);
  vec3 graded = radial < 0.42
    ? mix(coreCol, aColor * 1.25, radial / 0.42)
    : mix(aColor * 1.25, aEdge, (radial - 0.42) / 0.58);

  // If leaf node, apply level color ramp
  if (aKind > 1.5) {
    graded = getLevelColor(aLevel);
  }

  vColor = graded * uBright * (isFocusCluster && uCloseFactor > 0.05 ? mix(1.0, 1.28, uCloseFactor) : 1.0);
  vLevel = aLevel;
  vKind = aKind;
  vPhase = aPhase;
  vRadial = aRadial;
  vSelected = selected;
  vFlash = flash;
  vEclipse = aEclipse;
  vHeatmap = uHeatmapMode;
}
`,gn=`
precision highp float;

varying vec3 vColor;
varying float vLevel;
varying float vKind;
varying float vPhase;
varying float vRadial;
varying float vSelected;
varying float vFlash;
varying float vEclipse;
varying float vHeatmap;

uniform float uTime;
uniform float uOverview;
uniform float uSelectedId;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv);
  if (dist > 0.5) discard;

  // Unrated node (null, vLevel < -0.5) drawn as hollow grey circle
  if (vKind > 1.5 && vLevel < -0.5) {
    if (dist > 0.48 || dist < 0.28) discard;
    vec3 unratedCol = vec3(0.353, 0.392, 0.439); // #5A6470
    gl_FragColor = vec4(unratedCol * 0.85, 0.75);
    return;
  }

  float soft = vKind < 1.5 ? 0.02 : 0.12;
  float alpha = smoothstep(0.5, soft, dist);
  vec3 col = vColor;

  if (vKind < 0.5) {
    alpha *= 0.28;
    col *= 0.55;
  } else if (vKind < 1.5) {
    alpha *= 0.55 + 0.4 * (1.0 - vRadial);
    alpha *= smoothstep(0.5, 0.05, dist);
  }

  // Heatmap mode: Erosion View
  if (vHeatmap > 0.5) {
    if (vKind < 1.5) {
      if (vEclipse > 0.05) {
        // High erosion areas glow with magenta/orange
        col = mix(col, vec3(1.0, 0.25, 0.65), min(1.0, vEclipse * 1.5));
        alpha = min(1.0, alpha * 1.4);
      } else {
        // Unrated / low eclipse areas become subtle dark grey dust
        col = mix(col, vec3(0.18, 0.20, 0.24), 0.75);
        alpha *= 0.45;
      }
    }
  }

  // Glitch rendering for level 3 & 4
  float tear = max(vLevel > 2.5 ? (vLevel > 3.5 ? 1.0 : 0.55) : 0.0, vEclipse);
  if (tear > 0.03) {
    float scan = step(0.55, fract(uv.y * (7.0 + tear * 16.0) + uTime * (1.2 + tear * 2.4)));
    float flick = step(0.72, fract(sin(uTime * 18.0 + vPhase) * 43758.5));
    col.r = min(1.7, col.r + 0.9 * tear);
    col.g *= 1.0 - 0.62 * tear;
    col.b = min(1.6, col.b + 0.55 * tear + scan * 0.45);
    col = mix(col, vec3(1.2, 0.08, 0.65), flick * tear);
    alpha *= mix(1.0, 0.35 + scan * 0.65, tear);
  }

  if (uSelectedId >= 0.0 && vKind > 1.5 && vSelected < 0.5) {
    col *= 0.32;
    alpha *= 0.55;
  }
  if (vSelected > 0.5) {
    float pulse = 0.28 + 0.07 * sin(uTime * 5.0);
    float ring = smoothstep(0.03, 0.0, abs(dist - pulse));
    float core = smoothstep(0.16, 0.0, dist);
    col = mix(col, vec3(0.85), 0.35) + vec3(0.55) * ring + vec3(0.35) * core;
    alpha = max(alpha, ring * 0.8);
  }

  col += vec3(0.85, 1.0, 1.0) * vFlash;
  // Tone mapping to prevent overexposure burnout when particles stack
  col = col / (col + vec3(1.0));
  col *= (1.05 + uOverview * 0.85) * alpha;
  gl_FragColor = vec4(col, alpha);
}
`,vn={uniforms:{tDiffuse:{value:null},uTime:{value:0},uGrain:{value:1},uAberration:{value:.0032}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uAberration;
    varying vec2 vUv;
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    void main() {
      vec2 dir = vUv - 0.5;
      float dist = length(dir);
      vec2 off = normalize(dir + 0.0001) * pow(dist, 1.4) * uAberration;
      float r = texture2D(tDiffuse, vUv + off).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - off).b;
      float a = texture2D(tDiffuse, vUv).a;
      vec3 col = vec3(r, g, b);
      // Vignette 0.35 at outer edges
      float vig = smoothstep(0.72, 0.22, dist * 1.25);
      col *= mix(0.35, 1.0, vig);
      float grain = (hash(vUv * vec2(1920.0, 1080.0) + uTime * 13.0) - 0.5) * 0.08 * uGrain;
      col += grain;
      gl_FragColor = vec4(col, a);
    }
  `},Tt=8,Kt=4;function tt(n,e){const t=(n[0]+n[1]+n[2])/3;return n.map(i=>Math.min(1,Math.max(0,t+(i-t)*(1+e))))}function ht(n,e){const[t,i,s]=n,o=Math.max(t,i,s),r=Math.min(t,i,s),a=o-r;let l=0;a>1e-4&&(o===t?l=(i-s)/a%6:o===i?l=(s-t)/a+2:l=(t-i)/a+4,l*=60,l<0&&(l+=360));const d=(o+r)/2,c=a===0?0:a/(1-Math.abs(2*d-1));l=(l+e+360)%360;const u=(1-Math.abs(2*d-1))*c,p=u*(1-Math.abs(l/60%2-1)),h=d-u/2;let f=[0,0,0];return l<60?f=[u,p,0]:l<120?f=[p,u,0]:l<180?f=[0,u,p]:l<240?f=[0,p,u]:l<300?f=[p,0,u]:f=[u,0,p],[f[0]+h,f[1]+h,f[2]+h]}function yn(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function xn(n,e){const t=n.nodes.length,i=Math.max(0,e-t),s=Math.floor(i*.88),o=i-s,r=t+s+o,a=new Float32Array(r*3),l=new Float32Array(r*3),d=new Float32Array(r*3),c=new Float32Array(r),u=new Float32Array(r),p=new Float32Array(r),h=new Float32Array(r),f=new Float32Array(r),b=new Float32Array(r),w=new Float32Array(r),m=new Float32Array(r),g=new Float32Array(r*3),C=new Float32Array(r*3),y=yn(20261011),I=[],$=(T,V,Y,Q,te,ae,ie,re,le,Te,me,Se,xe,de,ge)=>{a[T*3]=V,a[T*3+1]=Y,a[T*3+2]=Q,l[T*3]=te[0],l[T*3+1]=te[1],l[T*3+2]=te[2],d[T*3]=ae[0],d[T*3+1]=ae[1],d[T*3+2]=ae[2],c[T]=ie,u[T]=re,p[T]=le,h[T]=Te,f[T]=y()*Math.PI*2,b[T]=Te>1.5?0:y(),w[T]=me,m[T]=Se,g[T*3]=xe,g[T*3+1]=de,g[T*3+2]=ge;const Ne=48+y()*36,De=y()*Math.PI*2,Le=Math.acos(2*y()-1);C[T*3]=Math.sin(Le)*Math.cos(De)*Ne,C[T*3+1]=Math.cos(Le)*Ne*.55,C[T*3+2]=Math.sin(Le)*Math.sin(De)*Ne},H=new Map,O=new Map;for(const T of n.nodes){const V=O.get(T.industryId)??[];V.push({level:T.level,weight:1}),O.set(T.industryId,V)}for(const[T,V]of O){const Y=V.filter(Q=>Q.level!==null).length;H.set(T,Y/Math.max(1,V.length))}const U=new Map;for(const T of n.mids){let V=0;for(const Y of T.id)V=V*33+Y.charCodeAt(0)>>>0;U.set(T.id,V%31-15)}n.nodes.forEach((T,V)=>{const Y=n.clusters.find(ie=>ie.id===T.industryId),Q=tt(ht(Xe(T.color),U.get(T.midId)??0),.35),te=tt(ht(Q,36),-.15),ae=T.level!==null&&T.level>=3?(T.level-2)/2:0;$(V,T.x,T.y,T.z,Q,te,ae,T.level===null?8:14,T.level??-1,2,.12,V,Y?.x??T.x,Y?.y??T.y,Y?.z??T.z)});const K=new Map;for(const T of n.clusters)K.set(T.id,[]);const L=new Map;n.clusters.forEach(T=>{const V=Math.atan2(T.y,T.x);L.set(T.id,V)});const A=new Map;for(const T of n.clusters)A.set(T.id,n.nodes.filter(V=>V.industryId===T.id));const x=Math.floor(s/Math.max(1,n.clusters.length));let M=0;for(const T of n.clusters){const V=A.get(T.id)??[],Y=L.get(T.id)??0,Q=K.get(T.id),te=5;for(let ae=0;ae<x&&M<s;ae+=1){const ie=y()<.65;let re,le,Te,me;if(ie){const De=y()**3;me=De*.25;const Le=De*.65,Z=y()*Math.PI*2,j=Math.acos(2*y()-1);re=T.x+Math.sin(j)*Math.cos(Z)*Le,le=T.y+Math.sin(j)*Math.sin(Z)*Le*.88,Te=T.z+Math.cos(j)*Le*.68}else{const De=Math.floor(y()*te);me=.25+y()*.75;const Le=me*3.6,Z=(me-.25)*.75,j=Y+De/te*Math.PI*2+Z,ve=(y()+y()+y()-1.5)*.55*(.5+me*.5),we=(y()+y()-1)*.48;re=T.x+Math.cos(j)*Le-Math.sin(j)*ve,le=T.y+Math.sin(j)*Le+Math.cos(j)*ve,Te=T.z+we}Q.push({x:re,y:le,z:Te});const Se=V[ae%Math.max(1,V.length)]??n.nodes[0],xe=tt(ht(Xe(Se.color),U.get(Se.midId)??0),.45),de=tt(ht(xe,ie?28:48),-.2),ge=H.get(T.id)??0,Ne=Se.level!==null&&Se.level>=3?(Se.level-2)/2*ge:0;$(t+M,re,le,Te,xe,de,Ne,ie?3.4+(1-me)*5.2:2+y()*2.5,-1,1,me,-1,T.x,T.y,T.z),M%40===0&&I.push({x:re,y:le,z:Te}),M+=1}}for(let T=0;T<o;T+=1){const V=n.clusters[T%n.clusters.length],Y=2+y()*5,Q=V.x+(y()-.5)*Y,te=V.y+(y()-.5)*Y,ae=V.z+(y()-.5)*Y;$(t+M+T,Q,te,ae,tt(Xe(V.color),.2),tt(ht(Xe(V.color),28),-.25),0,1.6+y()*2.2,-1,0,.8,-1,V.x,V.y,V.z)}const v=new nt,S=new fe(a,3);S.setUsage(qs),v.setAttribute("position",S),v.setAttribute("aColor",new fe(l,3)),v.setAttribute("aEdge",new fe(d,3)),v.setAttribute("aSize",new fe(u,1)),v.setAttribute("aLevel",new fe(p,1)),v.setAttribute("aKind",new fe(h,1)),v.setAttribute("aPhase",new fe(f,1)),v.setAttribute("aKeep",new fe(b,1)),v.setAttribute("aRadial",new fe(w,1)),v.setAttribute("aId",new fe(m,1)),v.setAttribute("aEclipse",new fe(c,1)),v.setAttribute("aCenter",new fe(g,3)),v.setAttribute("aScatter",new fe(C,3)),v.setDrawRange(0,r);const z=Array.from({length:Tt},()=>new N(0,-999,0)),R=new Float32Array(Tt),D=Array.from({length:Kt},()=>new Mt(0,-999,0,-10)),F=new Float32Array(Kt),E=[new Mt(0,-999,0,0),new Mt(0,-999,0,0),new Mt(0,-999,0,0)],_=new He({uniforms:{uTime:{value:0},uGather:{value:1},uPixelRatio:{value:1},uDustKeep:{value:1},uFocusPos:{value:new N(0,0,0)},uCloseFactor:{value:0},uMotion:{value:1},uPushRadius:{value:2.1},uPushStrength:{value:1.35},uOverview:{value:0},uSelectedId:{value:-2},uPointScale:{value:1},uBright:{value:1.2},uCreature:{value:new N},uTrail:{value:z},uTrailW:{value:R},uRipple:{value:D},uRippleAmp:{value:F},uFlash:{value:E},uHeatmapMode:{value:0}},vertexShader:mn,fragmentShader:gn,transparent:!0,depthWrite:!1,blending:Ue}),k=new Ys(v,_);k.frustumCulled=!1;const W=Array.from({length:Tt},()=>({x:0,y:-999,z:0,t:-10}));let q=0;return{points:k,material:_,nodeCount:t,grab:I,nebulaByCluster:K,setHeatmap(T){_.uniforms.uHeatmapMode.value=T?1:0},setDrawKeep(T){_.uniforms.uDustKeep.value=Math.min(1,Math.max(.15,T)),v.setDrawRange(0,r)},setFocus(T,V,Y,Q){_.uniforms.uFocusPos.value.set(T,V,Y),_.uniforms.uCloseFactor.value=Q},pushRipple(T,V,Y,Q,te){D[q].set(T,V,Y,te),F[q]=Q,q=(q+1)%Kt},setCreature(T,V,Y,Q){_.uniforms.uCreature.value.set(T,V,Y),_.uniforms.uTime.value=Q;for(let ie=Tt-1;ie>0;ie-=1){const re=W[ie-1],le=W[ie];!re||!le||(le.x=re.x,le.y=re.y,le.z=re.z,le.t=re.t)}const ae=W[0];ae&&(ae.x=T,ae.y=V,ae.z=Y,ae.t=Q),W.forEach((ie,re)=>{const le=Q-ie.t;R[re]=le>0&&le<1.35?1-le/1.35:0,z[re]?.set(ie.x,ie.y,ie.z)})},setSelected(T){_.uniforms.uSelectedId.value=T},setGather(T){_.uniforms.uGather.value=T},setOverview(T){_.uniforms.uOverview.value=T},setMotion(T){_.uniforms.uMotion.value=T},setFlash(T){E.forEach((V,Y)=>{const Q=T[Y];Q?V.set(Q.x,Q.y,Q.z,1):V.set(0,-999,0,0)})},dispose(){v.dispose(),_.dispose()}}}const bs={mobile:15e3,desktop:6e4};function ws(n=window.innerWidth){const t=window.matchMedia("(pointer: coarse)").matches||n<800,i=window.matchMedia("(prefers-reduced-motion: reduce)").matches;return t?{mobile:!0,reducedMotion:i,pixelRatio:1,particleCap:bs.mobile,dustKeep:1,bloomScale:.25,bloomStrength:.36,bloomRadius:.16,bloomThreshold:1.05,tentacles:3,depthOfField:!1}:{mobile:!1,reducedMotion:i,pixelRatio:Math.min(window.devicePixelRatio||1,1.5),particleCap:bs.desktop,dustKeep:1,bloomScale:.5,bloomStrength:.45,bloomRadius:.18,bloomThreshold:.98,tentacles:5,depthOfField:!i}}const Pt={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class rt{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const bn=new Qs(-1,1,1,-1,0,1);class wn extends nt{constructor(){super(),this.setAttribute("position",new Xt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Xt([0,2,0,0,2,0],2))}}const Mn=new wn;class qt{constructor(e){this._mesh=new _e(Mn,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,bn)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class Os extends rt{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof He?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Et.clone(e.uniforms),this.material=new He({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new qt(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class Ms extends rt{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){const s=e.getContext(),o=e.state;o.buffers.color.setMask(!1),o.buffers.depth.setMask(!1),o.buffers.color.setLocked(!0),o.buffers.depth.setLocked(!0);let r,a;this.inverse?(r=0,a=1):(r=1,a=0),o.buffers.stencil.setTest(!0),o.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),o.buffers.stencil.setFunc(s.ALWAYS,r,4294967295),o.buffers.stencil.setClear(a),o.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),o.buffers.color.setLocked(!1),o.buffers.depth.setLocked(!1),o.buffers.color.setMask(!0),o.buffers.depth.setMask(!0),o.buffers.stencil.setLocked(!1),o.buffers.stencil.setFunc(s.EQUAL,1,4294967295),o.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),o.buffers.stencil.setLocked(!0)}}class Sn extends rt{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class Cn{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const i=e.getSize(new We);this._width=i.width,this._height=i.height,t=new gt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:vt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Os(Pt),this.copyPass.material.blending=zs,this.clock=new Ts}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const t=this.renderer.getRenderTarget();let i=!1;for(let s=0,o=this.passes.length;s<o;s++){const r=this.passes[s];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),r.needsSwap){if(i){const a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Ms!==void 0&&(r instanceof Ms?i=!0:r instanceof Sn&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new We);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const i=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(i,s),this.renderTarget2.setSize(i,s);for(let o=0;o<this.passes.length;o++)this.passes[o].setSize(i,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class zn extends rt{constructor(e,t,i=null,s=null,o=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=s,this.clearAlpha=o,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new ke}render(e,t,i){const s=e.autoClear;e.autoClear=!1;let o,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(o=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(o),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=s}}const Tn={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ke(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class ot extends rt{constructor(e,t=1,i,s){super(),this.strength=t,this.radius=i,this.threshold=s,this.resolution=e!==void 0?new We(e.x,e.y):new We(256,256),this.clearColor=new ke(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new gt(o,r,{type:vt}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let c=0;c<this.nMips;c++){const u=new gt(o,r,{type:vt});u.texture.name="UnrealBloomPass.h"+c,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);const p=new gt(o,r,{type:vt});p.texture.name="UnrealBloomPass.v"+c,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),o=Math.round(o/2),r=Math.round(r/2)}const a=Tn;this.highPassUniforms=Et.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new He({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];o=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let c=0;c<this.nMips;c++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[c])),this.separableBlurMaterials[c].uniforms.invSize.value=new We(1/o,1/r),o=Math.round(o/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const d=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=d,this.bloomTintColors=[new N(1,1,1),new N(1,1,1),new N(1,1,1),new N(1,1,1),new N(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Et.clone(Pt.uniforms),this.blendMaterial=new He({uniforms:this.copyUniforms,vertexShader:Pt.vertexShader,fragmentShader:Pt.fragmentShader,blending:Ue,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new ke,this._oldClearAlpha=1,this._basic=new Ze,this._fsQuad=new qt(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(i,s);for(let o=0;o<this.nMips;o++)this.renderTargetsHorizontal[o].setSize(i,s),this.renderTargetsVertical[o].setSize(i,s),this.separableBlurMaterials[o].uniforms.invSize.value=new We(1/i,1/s),i=Math.round(i/2),s=Math.round(s/2)}render(e,t,i,s,o){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),o&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=ot.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=ot.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,o&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=r}_getSeparableBlurMaterial(e){const t=[];for(let i=0;i<e;i++)t.push(.39894*Math.exp(-.5*i*i/(e*e))/e);return new He({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new We(.5,.5)},direction:{value:new We(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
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
				}`})}_getCompositeMaterial(e){return new He({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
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
				}`})}}ot.BlurDirectionX=new We(1,0);ot.BlurDirectionY=new We(0,1);const Lt={defines:{DEPTH_PACKING:1,PERSPECTIVE_CAMERA:1},uniforms:{tColor:{value:null},tDepth:{value:null},focus:{value:1},aspect:{value:1},aperture:{value:.025},maxblur:{value:.01},nearClip:{value:1},farClip:{value:1e3}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#include <common>

		varying vec2 vUv;

		uniform sampler2D tColor;
		uniform sampler2D tDepth;

		uniform float maxblur; // max blur amount
		uniform float aperture; // aperture - bigger values for shallower depth of field

		uniform float nearClip;
		uniform float farClip;

		uniform float focus;
		uniform float aspect;

		#include <packing>

		float getDepth( const in vec2 screenPosition ) {
			#if DEPTH_PACKING == 1
			return unpackRGBAToDepth( texture2D( tDepth, screenPosition ) );
			#else
			return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		float getViewZ( const in float depth ) {
			#if PERSPECTIVE_CAMERA == 1
			return perspectiveDepthToViewZ( depth, nearClip, farClip );
			#else
			return orthographicDepthToViewZ( depth, nearClip, farClip );
			#endif
		}


		void main() {

			vec2 aspectcorrect = vec2( 1.0, aspect );

			float viewZ = getViewZ( getDepth( vUv ) );

			float factor = ( focus + viewZ ); // viewZ is <= 0, so this is a difference equation

			vec2 dofblur = vec2 ( clamp( factor * aperture, -maxblur, maxblur ) );

			vec2 dofblur9 = dofblur * 0.9;
			vec2 dofblur7 = dofblur * 0.7;
			vec2 dofblur4 = dofblur * 0.4;

			vec4 col = vec4( 0.0 );

			col += texture2D( tColor, vUv.xy );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15, -0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.15,  0.37 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.37,  0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.37, -0.15 ) * aspectcorrect ) * dofblur9 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.15, -0.37 ) * aspectcorrect ) * dofblur9 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.40,  0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur7 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur7 );

			col += texture2D( tColor, vUv.xy + ( vec2(  0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,  -0.4  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29,  0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.4,   0.0  ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2( -0.29, -0.29 ) * aspectcorrect ) * dofblur4 );
			col += texture2D( tColor, vUv.xy + ( vec2(  0.0,   0.4  ) * aspectcorrect ) * dofblur4 );

			gl_FragColor = col / 41.0;
			gl_FragColor.a = 1.0;

		}`};class Ln extends rt{constructor(e,t,i){super(),this.scene=e,this.camera=t;const s=i.focus!==void 0?i.focus:1,o=i.aperture!==void 0?i.aperture:.025,r=i.maxblur!==void 0?i.maxblur:1;this._renderTargetDepth=new gt(1,1,{minFilter:Jt,magFilter:Jt,type:vt}),this._renderTargetDepth.texture.name="BokehPass.depth",this._materialDepth=new Zs,this._materialDepth.depthPacking=Xs,this._materialDepth.blending=zs;const a=Et.clone(Lt.uniforms);a.tDepth.value=this._renderTargetDepth.texture,a.focus.value=s,a.aspect.value=t.aspect,a.aperture.value=o,a.maxblur.value=r,a.nearClip.value=t.near,a.farClip.value=t.far,this.materialBokeh=new He({defines:Object.assign({},Lt.defines),uniforms:a,vertexShader:Lt.vertexShader,fragmentShader:Lt.fragmentShader}),this.uniforms=a,this._fsQuad=new qt(this.materialBokeh),this._oldClearColor=new ke}render(e,t,i){this.scene.overrideMaterial=this._materialDepth,e.getClearColor(this._oldClearColor);const s=e.getClearAlpha(),o=e.autoClear;e.autoClear=!1,e.setClearColor(16777215),e.setClearAlpha(1),e.setRenderTarget(this._renderTargetDepth),e.clear(),e.render(this.scene,this.camera),this.uniforms.tColor.value=i.texture,this.uniforms.nearClip.value=this.camera.near,this.uniforms.farClip.value=this.camera.far,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),e.clear(),this._fsQuad.render(e)),this.scene.overrideMaterial=null,e.setClearColor(this._oldClearColor),e.setClearAlpha(s),e.autoClear=o}setSize(e,t){this.materialBokeh.uniforms.aspect.value=e/t,this._renderTargetDepth.setSize(e,t)}dispose(){this._renderTargetDepth.dispose(),this._materialDepth.dispose(),this.materialBokeh.dispose(),this._fsQuad.dispose()}}function Pn(n,e){const t=new Js({antialias:!1,alpha:!1,powerPreference:"high-performance"});t.setClearColor(new ke("#02030a"),1),t.outputColorSpace=ei,t.toneMapping=0,n.append(t.domElement);const i=new ti;i.background=new ke("#02030a");const s=new si(48,1,.1,240),o=new Cn(t);o.addPass(new zn(i,s));const r=new Ln(i,s,{focus:28,aperture:18e-5,maxblur:.008});r.enabled=e.depthOfField,o.addPass(r);const a=new ot(new We(1,1),e.bloomStrength,e.bloomRadius,e.bloomThreshold);o.addPass(a);const l=new Os(vn);o.addPass(l);const d=c=>{const u=n.clientWidth||window.innerWidth,p=n.clientHeight||window.innerHeight;t.setPixelRatio(c.pixelRatio),t.setSize(u,p,!1),s.aspect=u/Math.max(1,p),s.updateProjectionMatrix(),o.setPixelRatio(c.pixelRatio),o.setSize(u,p);const h=Math.max(1,Math.floor(u*c.bloomScale)),f=Math.max(1,Math.floor(p*c.bloomScale));a.resolution.set(h,f),a.setSize(h,f),a.strength=c.bloomStrength,a.radius=c.bloomRadius,a.threshold=c.bloomThreshold};return d(e),{renderer:t,scene:i,camera:s,composer:o,bloom:a,bokeh:r,grade:l,resize:d,setPost({bloom:c,depth:u,grain:p}){a.enabled=c,r.enabled=u;const h=l.uniforms;h.uGrain.value=p},dispose(){o.dispose(),t.dispose(),t.domElement.remove()}}}function kn(n,e={onOpen:()=>{},onClose:()=>{}}){n.className="card-layer",n.innerHTML=`
    <button type="button" class="card-peek" hidden aria-label="Quick preview">
      <div class="peek-header">
        <span class="level-dot" data-field="peek-dot"></span>
        <strong data-field="name"></strong>
        <span class="level-pill" data-field="level"></span>
      </div>
      <p data-field="blurb"></p>
    </button>

    <aside class="card-drawer" data-testid="card-drawer" hidden aria-label="Job detail panel">
      <div class="sheet-handle" aria-hidden="true"><span></span></div>
      <header class="drawer-header">
        <div class="header-titles">
          <div class="title-row">
            <span class="level-dot" data-field="detail-dot"></span>
            <strong data-field="detail-name"></strong>
          </div>
          <div class="badge-row">
            <span class="level-badge" data-field="detail-level"></span>
            <span class="percent-bar-pill">
              <span class="percent-bar"><span class="percent-fill" data-field="percent-fill"></span></span>
              <span data-field="contribution"></span>
            </span>
            <span class="review-badge" data-field="review" hidden></span>
          </div>
          <div class="breadcrumb-trail" data-field="detail-path"></div>
        </div>
        <button type="button" class="close-btn" data-testid="card-close" data-action="close" aria-label="Close panel">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </header>

      <div class="drawer-content">
        <section class="section-rationale">
          <h4 data-i18n="card.rationale">判定理由</h4>
          <p data-field="detail-blurb"></p>
        </section>

        <section class="section-metrics">
          <dl>
            <div><dt data-i18n="card.cluster"></dt><dd data-field="cluster"></dd></div>
          </dl>
        </section>

        <section class="section-evidence">
          <div class="section-title">
            <h4 data-i18n="card.evidence"></h4>
            <span class="count-badge" data-field="evidence-count">0</span>
          </div>
          <ul class="evidence-list" data-field="evidence"></ul>
          <p class="empty" data-field="evidence-empty" hidden></p>
        </section>

        <section class="section-history">
          <h4 data-i18n="card.history"></h4>
          <ul class="history-list" data-field="history"></ul>
          <p class="empty" data-field="history-empty" hidden></p>
        </section>
      </div>

      <footer class="drawer-footer">
        <button type="button" class="next-sibling-btn" data-testid="card-next-sibling" data-action="next-sibling">
          <span data-i18n="card.nextInMid">下一個同中項</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </footer>
    </aside>
  `;const t=n.querySelector(".card-peek"),i=n.querySelector(".card-drawer");let s=null,o=[],r=!1;const a=b=>n.querySelector(`[data-field="${b}"]`);function l(){n.querySelectorAll("[data-i18n]").forEach(b=>{b.dataset.i18n&&(b.textContent=oe(b.dataset.i18n))})}function d(b){if(b===null)return"var(--unrated, #5A6470)";const w=["var(--eclipse-0, #3EE0FF)","var(--eclipse-1, #6FF2C4)","var(--eclipse-2, #FFD84A)","var(--eclipse-3, #FF7A3D)","var(--eclipse-4, #FF2E9A)"];return w[Math.min(4,Math.max(0,b))]||w[0]}function c(){if(l(),!s)return;const b=pe(s.name),w=bt(s.level),m=pe(s.description)||pe(s.rationale),g=d(s.level);a("name").textContent=b,a("level").textContent=w,a("blurb").textContent=m;const C=a("peek-dot");C.style.background=g,s.level===null?C.classList.add("unrated"):C.classList.remove("unrated"),a("detail-name").textContent=b,a("detail-level").textContent=w;const y=a("detail-dot");y.style.background=g,s.level===null?y.classList.add("unrated"):y.classList.remove("unrated"),a("detail-blurb").textContent=pe(s.rationale)||m,a("detail-path").textContent=`${pe(s.industryName)} › ${pe(s.midName)}`;const I=s.level===null?null:s.level/4*100;a("contribution").textContent=I===null?oe("hud.noEclipse"):`${I.toFixed(0)}%`;const $=a("percent-fill");$.style.width=I===null?"0%":`${I}%`,$.style.background=g;const H=st(o);a("cluster").textContent=H.eclipse===null?oe("hud.noEclipse"):`${H.eclipse.toFixed(1)}%`;const O=a("review"),U=Si(s.level,s.evidence);O.hidden=!U,O.textContent=oe("hud.review");const K=a("evidence"),L=a("evidence-empty"),A=a("evidence-count");if(A.textContent=String(s.evidence.length),K.innerHTML="",s.evidence.length===0)L.hidden=!1,L.textContent=oe("card.emptyEvidence");else{L.hidden=!0;for(const v of s.evidence){const S=document.createElement("li");S.className="evidence-item";const z=document.createElement("span");z.className=`tier-badge tier-${(v.tier||"C").toLowerCase()}`,z.textContent=v.tier||"C",S.append(z);const R=document.createElement("div");R.className="evidence-body";const D=document.createElement("a");D.href=v.url,D.target="_blank",D.rel="noreferrer",D.textContent=v.title,R.append(D);const F=document.createElement("span");F.className="evidence-meta",F.textContent=`${v.publisher} · ${v.date}`,R.append(F),S.append(R),K.append(S)}}const x=a("history"),M=a("history-empty");if(x.innerHTML="",s.history.length===0)M.hidden=!1,M.textContent=oe("card.emptyHistory");else{M.hidden=!0;for(const v of s.history){const S=document.createElement("li");S.className="history-item";const z=v.from===null?oe("card.unratedFrom"):bt(v.from),R=v.to===null?oe("card.unratedFrom"):bt(v.to),D=document.createElement("span");D.className="history-change",D.textContent=`${v.date}  ${z} → ${R}`,S.append(D);const F=document.createElement("span");F.className="history-status";const E=v.approvedBy??v.approved_by,_=v.approvedAt??v.approved_at;if(E||v.action==="approved"){const k=_?` · ${_.includes("T")?_.split("T")[0]:_}`:"";F.className+=" approved",F.textContent=`✓ ${oe("card.approved")} ${E??""}${k}`}else F.className+=" pending",F.textContent=`● ${oe("card.pending")}`;S.append(F),x.append(S)}}}const u=b=>{b.hidden=!1,requestAnimationFrame(()=>b.classList.add("shown"))},p=b=>{b.classList.remove("shown"),window.setTimeout(()=>{b.classList.contains("shown")||(b.hidden=!0)},200)};function h(){p(t),u(i),r=!0,e.onOpen()}function f(){p(i),p(t),r&&(r=!1,e.onClose())}return t.addEventListener("click",h),n.querySelector('[data-action="close"]')?.addEventListener("click",f),n.querySelector('[data-action="next-sibling"]')?.addEventListener("click",()=>{if(!s||o.length<=1)return;const w=(o.findIndex(g=>g.id===s.id)+1)%o.length,m=o[w];m&&(s=m,c(),e.onSelectLeaf&&e.onSelectLeaf(m,!0))}),at(c),{show(b,w,m,g){s=b,o=w,c(),r||(u(t),this.place(m,g))},openDetailDirectly(b,w){s=b,o=w,c(),h()},place(b,w){window.innerWidth<=800?(t.style.left="16px",t.style.right="16px",t.style.top="auto",t.style.bottom="80px"):(t.style.left=`${Math.min(window.innerWidth-240,Math.max(16,b+16))}px`,t.style.top=`${Math.min(window.innerHeight-120,Math.max(72,w-12))}px`,t.style.right="auto",t.style.bottom="auto")},hide(){f()},isOpen(){return r||t.classList.contains("shown")},isDetailShown(){return r},getCurrentLeaf(){return s}}}function In(n,e){n.className="chrome",n.innerHTML=`
    <header class="top-bar">
      <div class="brand" data-testid="brand" data-action="logo" role="button" tabindex="0" aria-label="Genome Eclipse Overview">
        <span class="logo-mark">◎</span>
        <strong class="logo-text">GENOME ECLIPSE</strong>
        ${e.isDemo?'<span class="demo-pill" title="示範模式：隨機範例等級・非真實資料">DEMO 範例等級・非真實資料</span>':""}
      </div>

      <div class="search-box" data-testid="search-box">
        <div class="search-input-wrap">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="search" data-testid="search-input" data-i18n-placeholder="chrome.search" autocomplete="off" aria-label="Search jobs" />
          <kbd class="search-shortcut" aria-hidden="true">/</kbd>
        </div>
        <ul class="search-results" hidden role="listbox"></ul>
      </div>

      <div class="top-actions desktop-actions">
        <button type="button" class="icon-btn" data-testid="btn-overview" data-action="overview" title="總覽 / Overview" aria-label="Overview">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
        </button>
        <button type="button" class="icon-btn" data-testid="btn-reset" data-action="reset" title="重設相機 / Reset Camera" aria-label="Reset Camera">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
        </button>
        <button type="button" class="icon-btn" data-testid="btn-lang" data-action="toggle-lang" title="切換語言 / Switch Language" aria-label="Language">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
          <span class="lang-text">${Je()==="zh-TW"?"繁":"EN"}</span>
        </button>
        <button type="button" class="icon-btn" data-testid="btn-help" data-action="help" title="新手教學 / Tutorial" aria-label="Help">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
        </button>
      </div>

      <div class="mobile-menu-wrap">
        <button type="button" class="icon-btn mobile-more-btn" data-testid="btn-mobile-more" data-action="mobile-more" aria-label="More actions">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
        </button>
        <div class="mobile-dropdown" hidden>
          <button type="button" data-action="overview"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg> <span data-i18n="chrome.overview">總覽</span></button>
          <button type="button" data-action="reset"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg> <span data-i18n="chrome.reset">重設</span></button>
          <button type="button" data-action="toggle-lang"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle></svg> <span>${Je()==="zh-TW"?"Switch to English":"切換為繁體中文"}</span></button>
          <button type="button" data-action="help"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path></svg> <span data-i18n="chrome.help">新手導覽</span></button>
        </div>
      </div>
    </header>

    <div class="breadcrumbs-row">
      <nav class="crumbs-pill" data-testid="breadcrumbs" aria-label="Breadcrumbs"></nav>
    </div>
  `;const t=n.querySelector("input"),i=n.querySelector(".search-results"),s=n.querySelector(".crumbs-pill"),o=n.querySelector(".mobile-dropdown");let r=-1;function a(){n.querySelectorAll("[data-i18n]").forEach(p=>{p.dataset.i18n&&(p.textContent=oe(p.dataset.i18n))}),t.placeholder=oe("chrome.search");const u=n.querySelector(".lang-text");u&&(u.textContent=Je()==="zh-TW"?"繁":"EN")}function l(){i.hidden=!0,i.innerHTML="",r=-1}function d(u){if(u===null)return"var(--unrated, #5A6470)";const p=["var(--eclipse-0, #3EE0FF)","var(--eclipse-1, #6FF2C4)","var(--eclipse-2, #FFD84A)","var(--eclipse-3, #FF7A3D)","var(--eclipse-4, #FF2E9A)"];return p[Math.min(4,Math.max(0,u))]||p[0]}t.addEventListener("input",()=>{const u=t.value.trim().toLowerCase();if(i.innerHTML="",r=-1,u.length<1){l();return}const p=e.leaves.filter(h=>h.name.en.toLowerCase().includes(u)||h.name["zh-TW"].toLowerCase().includes(u)||h.id.includes(u)).slice(0,8);if(p.length===0){const h=document.createElement("li");h.className="empty-result",h.textContent=oe("chrome.empty"),i.append(h),i.hidden=!1;return}p.forEach(h=>{const f=document.createElement("li");f.role="option";const b=document.createElement("button");b.type="button",b.innerHTML=`
        <span class="search-item-dot" style="background:${d(h.level)}"></span>
        <div class="search-item-text">
          <strong class="search-item-name">${pe(h.name)}</strong>
          <small class="search-item-sub">${pe(h.industryName)} › ${pe(h.midName)}</small>
        </div>
      `,b.addEventListener("click",()=>{t.value="",l(),e.onSearch(h)}),f.append(b),i.append(f)}),i.hidden=!1}),t.addEventListener("keydown",u=>{if(u.key==="Escape")l(),t.blur();else if(u.key==="ArrowDown"||u.key==="ArrowUp"){const p=i.querySelectorAll("li button");if(p.length===0)return;u.preventDefault(),u.key==="ArrowDown"?r=(r+1)%p.length:r=(r-1+p.length)%p.length,p.forEach((h,f)=>{h.classList.toggle("active",f===r),f===r&&h.scrollIntoView({block:"nearest"})})}else if(u.key==="Enter"){const p=i.querySelectorAll("li button");r>=0&&p[r]&&(u.preventDefault(),p[r].click())}}),window.addEventListener("keydown",u=>{u.key==="/"&&document.activeElement!==t&&!(document.activeElement instanceof HTMLInputElement)&&(u.preventDefault(),t.focus())}),n.querySelector('[data-action="logo"]')?.addEventListener("click",e.onOverview),n.querySelectorAll('[data-action="overview"]').forEach(u=>{u.addEventListener("click",()=>{o.hidden=!0,e.onOverview()})}),n.querySelectorAll('[data-action="reset"]').forEach(u=>{u.addEventListener("click",()=>{o.hidden=!0,e.onReset()})}),n.querySelectorAll('[data-action="help"]').forEach(u=>{u.addEventListener("click",()=>{o.hidden=!0,e.onHelp&&e.onHelp()})});const c=()=>{const u=Je()==="zh-TW"?"en":"zh-TW";Xi(u),document.documentElement.lang=u==="zh-TW"?"zh-Hant":"en",a()};return n.querySelectorAll('[data-action="toggle-lang"]').forEach(u=>{u.addEventListener("click",()=>{o.hidden=!0,c()})}),n.querySelector('[data-action="mobile-more"]')?.addEventListener("click",()=>{o.hidden=!o.hidden}),window.addEventListener("pointerdown",u=>{n.contains(u.target)||(l(),o.hidden=!0)}),s.addEventListener("click",u=>{const p=u.target;if(!(p instanceof HTMLElement))return;const h=p.dataset.kind,f=p.dataset.id;h&&f&&e.onCrumb(h,f)}),at(a),a(),{setCrumbs(u){const p=window.innerWidth<=800;let h=u,f=!1;p&&u.length>2&&(h=u.slice(-2),f=!0);const b=f?`<button type="button" class="crumb-btn" data-kind="${u[0]?.kind||"world"}" data-id="${u[0]?.id||"all"}">…</button>`:"";s.innerHTML=b+h.map((w,m)=>{const g=m===h.length-1;return`${m>0||f?'<span class="crumb-sep" aria-hidden="true">›</span>':""}<button type="button" class="crumb-btn ${g?"crumb-last":""}" data-kind="${w.kind}" data-id="${w.id}">${w.label}</button>`}).join("")}}}function En(n){const e=new Map,t=new ii,i=new We,s=new ni,o=new N,r=new N;let a="none",l=0,d=!1,c=0,u=0,p=0,h=0,f=0;const b=new N,w=window.matchMedia("(pointer: coarse)").matches,m=(L,A)=>{b.copy(n.neuronAt()).project(n.camera);const x=b,M=(x.x*.5+.5)*n.canvas.clientWidth,v=(-x.y*.5+.5)*n.canvas.clientHeight;return Math.hypot(M-L,v-A)<(w?48:30)},g=(L,A)=>{i.set(L/n.canvas.clientWidth*2-1,-(A/n.canvas.clientHeight)*2+1),t.setFromCamera(i,n.camera),n.camera.getWorldDirection(r),s.setFromNormalAndCoplanarPoint(r,n.neuronAt()),t.ray.intersectPlane(s,o)&&n.onNeuronDrag(o)},C=(L,A,x)=>{const M=n.canvas.getBoundingClientRect(),v=L-M.left,S=A-M.top;i.set(v/Math.max(1,n.canvas.clientWidth)*2-1,-(S/Math.max(1,n.canvas.clientHeight))*2+1),t.setFromCamera(i,n.camera);let z=null;if(n.clusters&&n.clusters.length>0){const R=t.ray;let D=3.2;for(const F of n.clusters){b.set(F.x-R.origin.x,F.y-R.origin.y,F.z-R.origin.z);const E=b.dot(R.direction);if(E>0){const _=Math.hypot(b.x-R.direction.x*E,b.y-R.direction.y*E,b.z-R.direction.z*E);_<D&&(D=_,z=F)}}}z?(o.set(z.x,z.y,z.z),n.rig.zoomToPoint(o,x)):(n.camera.getWorldDirection(r),r.negate(),s.setFromNormalAndCoplanarPoint(r,n.rig.target),t.ray.intersectPlane(s,o)?n.rig.zoomToPoint(o,x):n.rig.zoomBy(x))};let y=0;const I=L=>{if(n.isBlocked?.()||L.button>1&&!w)return;if(e.set(L.pointerId,{x:L.clientX,y:L.clientY}),n.rig.cancelFly(),d=!1,y=performance.now(),c=L.clientX,u=L.clientY,window.clearTimeout(l),e.size>=2){a="pinch";const[S,z]=[...e.values()];S&&z&&(p=Math.hypot(S.x-z.x,S.y-z.y),h=(S.x+z.x)/2,f=(S.y+z.y)/2);return}const A=n.canvas.getBoundingClientRect(),x=L.clientX-A.left,M=L.clientY-A.top;if(L.button===2||L.shiftKey){a="pan";return}if(m(x,M)){a="none",l=window.setTimeout(()=>{a="neuron",d=!0},ne.longPressMs);return}a="orbit"},$=L=>{const A=e.get(L.pointerId);if(!A)return;e.set(L.pointerId,{x:L.clientX,y:L.clientY});const M=w||L.pointerType==="touch"?14:10;if(Math.hypot(L.clientX-c,L.clientY-u)>M&&a!=="neuron"&&(d=!0,a==="none"&&(window.clearTimeout(l),a="orbit")),a==="pinch"&&e.size>=2){const[z,R]=[...e.values()];if(!z||!R)return;const D=Math.hypot(z.x-R.x,z.y-R.y),F=(z.x+R.x)/2,E=(z.y+R.y)/2;if(p>0){const _=p/Math.max(1,D);C(F,E,_)}n.onUserGesture?.(),n.rig.pan(F-h,E-f,n.camera),p=D,h=F,f=E;return}const v=L.clientX-A.x,S=L.clientY-A.y;if(a==="orbit")n.onUserGesture?.(),n.rig.orbit(v*.005,S*.004),n.rig.kickOrbit(v*4e-4,S*3e-4);else if(a==="pan")n.onUserGesture?.(),n.rig.pan(v,S,n.camera);else if(a==="neuron"){const z=n.canvas.getBoundingClientRect();g(L.clientX-z.left,L.clientY-z.top)}},H=L=>{e.delete(L.pointerId),window.clearTimeout(l);const A=performance.now()-y,x=(!d||A<250)&&e.size===0&&L.button===0;if(!n.isBlocked?.()){if(a==="neuron")n.onNeuronDragEnd(),a="none";else if(x){const M=n.canvas.getBoundingClientRect(),v=L.clientX-M.left,S=L.clientY-M.top;n.onClick(v,S)}e.size===0?a="none":e.size<2&&a!=="none"&&(a="orbit")}},O=()=>{e.clear(),window.clearTimeout(l),a==="neuron"&&n.onNeuronDragEnd(),a="none"},U=L=>{if(L.preventDefault(),n.isBlocked?.())return;n.onUserGesture?.();const A=Math.exp(L.deltaY*6e-4);C(L.clientX,L.clientY,A)},K=L=>L.preventDefault();return n.canvas.addEventListener("pointerdown",I),window.addEventListener("pointermove",$),window.addEventListener("pointerup",H),window.addEventListener("pointercancel",O),window.addEventListener("blur",O),n.canvas.addEventListener("wheel",U,{passive:!1}),n.canvas.addEventListener("contextmenu",K),{handleWheel:U,dispose(){window.clearTimeout(l),n.canvas.removeEventListener("pointerdown",I),window.removeEventListener("pointermove",$),window.removeEventListener("pointerup",H),window.removeEventListener("pointercancel",O),window.removeEventListener("blur",O),n.canvas.removeEventListener("wheel",U),n.canvas.removeEventListener("contextmenu",K)}}}const Ns="genome-eclipse-entered";function Dn(){try{return localStorage.getItem(Ns)==="1"}catch{return!1}}function An(n,e){n.className="intro",n.innerHTML=`
    <div class="intro-copy" hidden>
      <p data-i18n="intro.tagline"></p>
      <button type="button" data-i18n="intro.enter"></button>
    </div>
  `;const t=n.querySelector(".intro-copy"),i=()=>{n.querySelectorAll("[data-i18n]").forEach(s=>{s.dataset.i18n&&(s.textContent=oe(s.dataset.i18n))})};return at(i),i(),n.querySelector("button")?.addEventListener("click",()=>{try{localStorage.setItem(Ns,"1")}catch{}n.hidden=!0,e()}),{showCopy(){t.hidden=!1},hide(){n.hidden=!0}}}function Rn(n,e={}){n.className="legend",n.innerHTML=`
    <button type="button" class="legend-btn" data-testid="legend-btn" aria-label="Toggle Legend" title="圖例 / Legend">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
        <polyline points="2 17 12 22 22 17"></polyline>
        <polyline points="2 12 12 17 22 12"></polyline>
      </svg>
    </button>
    <div class="legend-card" data-testid="legend-card" hidden>
      <header class="legend-header">
        <strong data-i18n="legend.title">吞噬等級</strong>
        <button type="button" class="legend-close" aria-label="Close legend">✕</button>
      </header>
      <ul class="legend-list">
        <li>
          <span class="legend-dot unrated"></span>
          <div>
            <strong data-i18n="legend.unrated">未評</strong>
            <small data-i18n="legend.unratedHint">灰色微粒・未計入</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-0"></span>
          <div>
            <strong data-i18n="legend.human">0 人類</strong>
            <small data-i18n="legend.humanHint">青色・平穩呼吸</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-1"></span>
          <div>
            <strong data-i18n="legend.assisted">1 輔助</strong>
            <small data-i18n="legend.assistedHint">青綠・偶爾單次閃爍</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-2"></span>
          <div>
            <strong data-i18n="legend.collaborative">2 協作</strong>
            <small data-i18n="legend.collaborativeHint">黃色・慢速脈動</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-3"></span>
          <div>
            <strong data-i18n="legend.replaceable">3 可取代</strong>
            <small data-i18n="legend.replaceableHint">橘色・故障抖動＋掃描線</small>
          </div>
        </li>
        <li>
          <span class="legend-dot level-4"></span>
          <div>
            <strong data-i18n="legend.replaced">4 已取代</strong>
            <small data-i18n="legend.replacedHint">洋紅・強撕裂＋色差</small>
          </div>
        </li>
      </ul>
      <div class="legend-footer">
        <button type="button" class="heatmap-toggle" data-action="toggle-heatmap">
          <span class="heatmap-icon">◐</span>
          <span class="heatmap-label" data-i18n="legend.heatmap">吞噬檢視</span>
        </button>
      </div>
    </div>
  `;const t=n.querySelector(".legend-btn"),i=n.querySelector(".legend-card"),s=n.querySelector(".legend-close"),o=n.querySelector(".heatmap-toggle");let r=!1;t.addEventListener("click",()=>{i.hidden=!i.hidden}),s.addEventListener("click",()=>{i.hidden=!0}),o.addEventListener("click",()=>{r=!r,o.classList.toggle("active",r),e.onToggleHeatmap&&e.onToggleHeatmap(r)});const a=()=>{n.querySelectorAll("[data-i18n]").forEach(l=>{l.dataset.i18n&&(l.textContent=oe(l.dataset.i18n))})};return at(a),a(),{collapse(){i.hidden=!0},isHeatmapActive(){return r}}}const Ss="genome_eclipse_onboarded_v1";function Fn(n,e={}){const t=()=>{try{return localStorage.getItem(Ss)==="true"}catch{return!1}},i=()=>{try{localStorage.setItem(Ss,"true")}catch{}};n.className="onboarding-layer",n.innerHTML=`
    <div class="onboarding-overlay" hidden>
      <div class="onboarding-card" data-testid="onboarding-card">
        <header class="onboarding-header">
          <span class="onboarding-step-indicator" data-field="step-indicator">1 / 3</span>
          <button type="button" class="onboarding-skip" data-testid="onboarding-skip" data-action="skip" data-i18n="onboarding.skip">跳過</button>
        </header>

        <div class="onboarding-body">
          <div class="onboarding-icon" data-field="icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <h3 class="onboarding-title" data-field="title"></h3>
          <p class="onboarding-desc" data-field="desc"></p>
        </div>

        <footer class="onboarding-footer">
          <div class="onboarding-dots">
            <span class="dot active"></span>
            <span class="dot"></span>
            <span class="dot"></span>
          </div>
          <button type="button" class="onboarding-next-btn" data-testid="onboarding-next" data-action="next">
            <span data-field="next-label" data-i18n="onboarding.next">下一步</span>
          </button>
        </footer>
      </div>
    </div>
  `;const s=n.querySelector(".onboarding-overlay"),o=n.querySelector('[data-field="title"]'),r=n.querySelector('[data-field="desc"]'),a=n.querySelector('[data-field="step-indicator"]'),l=n.querySelector('[data-action="next"]'),d=n.querySelector('[data-field="next-label"]'),c=n.querySelector('[data-action="skip"]'),u=n.querySelectorAll(".onboarding-dots .dot"),p=n.querySelector('[data-field="icon"]');let h=0;const f=[{titleZh:"點擊導航與爬行",titleEn:"Click to Crawl",descZh:"點擊任何星雲節點或連線，神經元會沿著神經網絡爬過去，觸手交替抓取前行。",descEn:"Click any node or network path. The neuron crawls along connections with alternating tentacle grips.",svg:'<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 2v20M2 12h20"></path><circle cx="12" cy="12" r="4"></circle></svg>'},{titleZh:"連續語意縮放",titleEn:"Semantic Zooming",descZh:"使用滾輪或雙指連續縮放。越靠近細節越多，大項、中項與細項自然生長過渡。",descEn:"Use scroll wheel or pinch to zoom. Dive deeper to reveal industry clusters, mid categories, and specific roles.",svg:'<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>'},{titleZh:"吞噬程度光譜",titleEn:"AI Eclipse Levels",descZh:"節點顏色越偏洋紅＝被 AI 吞噬程度越高（0 青色 → 4 洋紅）。灰圈代表尚未評估。",descEn:"Color shifting toward magenta signifies higher AI eclipse levels (0 Cyan → 4 Magenta). Grey rings are unrated.",svg:'<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>'}];function b(){const C=oe("chrome.overview")==="總覽",y=f[h];o.textContent=C?y.titleZh:y.titleEn,r.textContent=C?y.descZh:y.descEn,a.textContent=`${h+1} / ${f.length}`,p.innerHTML=y.svg,u.forEach((I,$)=>{I.classList.toggle("active",$===h)}),h===f.length-1?d.textContent=C?"開始探索":"Get Started":d.textContent=C?"下一步":"Next"}function w(C){C?.stopPropagation(),C?.preventDefault(),h<f.length-1?(h+=1,b()):m(C)}function m(C){C?.stopPropagation(),C?.preventDefault(),s.hidden=!0,i(),e.onComplete&&e.onComplete()}const g=C=>C.stopPropagation();return s.addEventListener("pointerdown",g),s.addEventListener("pointerup",g),s.addEventListener("click",g),l.addEventListener("click",w),c.addEventListener("click",m),at(b),{startIfNeeded(){t()||this.open()},isOpen(){return!s.hidden},open(){h=0,b(),s.hidden=!1}}}async function On(n){const e=await zi(),t=Is();t&&Li(e.leaves);const i=mi(e);let s=ws(n.clientWidth||window.innerWidth);const o=Dn();n.innerHTML=`
    <div class="stage-host"></div>
    <div class="labels"></div>
    <div class="edge-arrow" hidden></div>
    <div class="chrome-host"></div>
    <div class="legend-host"></div>
    <div class="hud-host"></div>
    <div class="card-host"></div>
    <div class="onboarding-host"></div>
    <div class="intro-host"></div>
  `;const r=n.querySelector(".stage-host"),a=Pn(r,s),l=ln();function d(P,G){const ee=P/Math.max(1,G);if(ee<1)return Math.max(26,Math.min(32,13.5/Math.max(.2,.4452*Math.sqrt(ee))));const ce=15/Math.max(.01,.4452*ee);return Math.max(20,Math.min(26,ce))}const c=r.clientWidth||window.innerWidth,u=r.clientHeight||window.innerHeight,p=d(c,u);l.setHomeRadius(p),s.mobile&&(l.radius=p);const h=vi(i),f=xn(i,s.particleCap),b=pn(i,s.mobile,f.nebulaByCluster),w=di(s.tentacles,ne.tentacleSegments,s.mobile,{onPlant(P){E<3&&b.applyWetAt(P.x,P.y,P.z,.4)}}),m=ai(s.tentacles),g=un(a.scene);a.scene.add(f.points,b.lines,w.object),f.material.uniforms.uPixelRatio.value=s.pixelRatio,f.material.uniforms.uPointScale.value=s.mobile?Math.max(1,(window.devicePixelRatio||1)*.7):1,f.material.uniforms.uBright.value=s.mobile?1.5:1.12,f.material.uniforms.uPushRadius.value=ne.pushRadius,f.material.uniforms.uPushStrength.value=ne.pushStrength,f.setMotion(s.reducedMotion?0:1),m.setReduced(s.reducedMotion),m.dragTo({x:0,y:0,z:0}),m.release();const C=new Map(e.leaves.map(P=>[P.id,P])),y=new Map(i.nodes.map(P=>[P.id,P])),I=new N,$=new N,H=new N,O=new N,U=new N,K=new N;let L=null,A=null,x="none",M=0,v="",S=null,z=!1,R=o||s.reducedMotion?1:0,D=0,F=0,E=0,_=1;const k=[];let W=0,q=!0;const T=new Ts,V=kn(n.querySelector(".card-host"),{onOpen(){Y.collapse(),Q.collapse(),w.setDetailOpen(!0)},onClose(){w.setDetailOpen(!1)},onSelectLeaf(P,G){de({kind:"leaf",id:P.id},G)}}),Y=an(n.querySelector(".hud-host"),()=>({dataset:e,industryId:v,leafId:L}),{onSelectLeaf(P){de({kind:"leaf",id:P.id})}}),Q=Rn(n.querySelector(".legend-host"),{onToggleHeatmap(P){f.setHeatmap(P)}}),te=Fn(n.querySelector(".onboarding-host"),{onComplete(){m.resetToHub(),xe(),S=null,z=!0,window.setTimeout(()=>{z=!1},350)}});te.startIfNeeded();const ae=En({canvas:a.renderer.domElement,camera:a.camera,rig:l,clusters:i.clusters,isBlocked:()=>te.isOpen()||z,onUserGesture:()=>{S=null},neuronAt:()=>{const P=m.pose();return I.set(P.x,P.y,P.z),I},onNeuronDrag(P){A=null,x="none",g.setPath(null,null),m.dragTo({x:P.x,y:P.y,z:P.z})},onNeuronDragEnd(){const P=a.renderer.domElement.clientWidth,G=a.renderer.domElement.clientHeight,ee=se=>(H.set(se.x,se.y,se.z).project(a.camera),{x:(H.x*.5+.5)*P,y:(-H.y*.5+.5)*G,visible:H.z<1}),ce=m.pose(),B=ee(ce),X=h.findClosestPointOnGraph(ee,B.x,B.y,1/0);m.release(),X&&de({kind:"point",edgeId:X.edgeId,t:X.t,pos:X.point})},onClick(P,G){Le(P,G)}}),ie=n.querySelector(".edge-arrow"),re=n.querySelector(".labels"),le=dn(re,{clusters:i.clusters,mids:i.mids,nodes:i.nodes,leaves:e.leaves,onPick(P){P.kind==="industry"?ge(P.id):P.kind==="mid"?Ne(P.id):P.kind==="leaf"&&De(P.id)},onWheel:ae.handleWheel}),Te=In(n.querySelector(".chrome-host"),{leaves:e.leaves,isDemo:t,onSearch(P){de({kind:"leaf",id:P.id})},onOverview(){S=null;const P=r.clientWidth||window.innerWidth,G=r.clientHeight||window.innerHeight;l.flyTo(0,0,0,d(P,G))},onReset(){S=null,l.reset()},onCrumb(P,G){if(P==="industry")ge(G);else if(P==="mid")Ne(G);else if(P==="world"){S=null;const ee=r.clientWidth||window.innerWidth,ce=r.clientHeight||window.innerHeight;l.flyTo(0,0,0,d(ee,ce))}},onHelp(){te.open()}}),me=An(n.querySelector(".intro-host"),()=>{R=1,$e()});function Se(){if(S){const X=i.clusters.find(ye=>ye.id===S.industryId)||i.clusters[0],se=S.midId&&i.mids.find(ye=>ye.id===S.midId)||null;return{layer:se?"mid":l.radius<14?"industry":"world",focusCluster:X,focusMid:se,industryId:X.id,midId:se?.id??null}}O.copy(a.camera.position),a.camera.getWorldDirection(U);let P=i.clusters[0],G=1/0;for(const X of i.clusters){K.set(X.x-O.x,X.y-O.y,X.z-O.z);const se=K.dot(U);if(se<=0)continue;const ue=K.clone().addScaledVector(U,-se).length();ue<G&&(G=ue,P=X)}const ee=l.radius;let ce="world";ee<7?ce="mid":ee<14&&(ce="industry");let B=null;if(ce==="mid"){const X=i.mids.filter(ue=>ue.industryId===P.id);let se=1/0;for(const ue of X){K.set(ue.x-O.x,ue.y-O.y,ue.z-O.z);const ye=K.dot(U);if(ye<=0)continue;const Ee=K.clone().addScaledVector(U,-ye).length();Ee<se&&(se=Ee,B=ue)}}return{layer:ce,focusCluster:P,focusMid:B,industryId:P.id,midId:B?.id??null}}function xe(){L=null,A=null,x="none",f.setSelected(-1),g.setPath(null,null),w.setDetailOpen(!1),V.hide(),ie.hidden=!0,Y.refresh()}function de(P,G=!1){G||(V.hide(),w.setDetailOpen(!1)),l.cancelFly();const ee=m.pose(),ce={x:ee.x,y:ee.y,z:ee.z};if(P.kind==="leaf"){const B=y.get(P.id),X=C.get(P.id);if(!B||!X)return;S={industryId:B.industryId,midId:B.midId},L=P.id,A=X,x="live",M=0,f.setSelected(i.nodes.findIndex(ue=>ue.id===P.id)),v=B.industryId,Y.refresh();const se=h.findShortestPath({pos:ce},{nodeId:`l_${P.id}`,pos:{x:B.x,y:B.y,z:B.z}});se&&m.travelTo(se),l.flyTo(B.x,B.y,B.z,4.3)}else if(P.kind==="mid"){const B=i.mids.find(se=>se.id===P.id);if(!B)return;S={industryId:B.industryId,midId:B.id},L=null,A=null,x="none",f.setSelected(-1),v=B.industryId,Y.refresh();const X=h.findShortestPath({pos:ce},{nodeId:`m_${P.id}`,pos:{x:B.x,y:B.y,z:B.z}});X&&m.travelTo(X),l.flyTo(B.x,B.y,B.z,5.2)}else if(P.kind==="industry"){const B=i.clusters.find(se=>se.id===P.id);if(!B)return;S={industryId:B.id,midId:null},L=null,A=null,x="none",f.setSelected(-1),v=B.id,Y.refresh(),l.flyTo(B.x,B.y,B.z,10.2);const X=h.findShortestPath({pos:ce},{nodeId:`c_${B.id}`,pos:{x:B.x,y:B.y,z:B.z}});X&&m.travelTo(X)}else if(P.kind==="point"){S=null;const B=h.findShortestPath({pos:ce},{edgeId:P.edgeId,t:P.t,pos:P.pos});B&&m.travelTo(B)}}function ge(P){de({kind:"industry",id:P})}function Ne(P){de({kind:"mid",id:P})}function De(P){de({kind:"leaf",id:P})}function Le(P,G){const ee=a.renderer.domElement.clientWidth,ce=a.renderer.domElement.clientHeight,B=s.mobile?40:24,X=l.radius,se=Math.min(1,Math.max(0,(7-X)/2.5)),ue=Math.min(1,Math.max(0,(18-X)/6)),ye=Se(),Ee=[];for(const be of i.clusters)Ee.push({kind:"industry",id:be.id,x:be.x,y:be.y,z:be.z});if(ue>.05&&ye.industryId)for(const be of i.mids)be.industryId===ye.industryId&&Ee.push({kind:"mid",id:be.id,x:be.x,y:be.y,z:be.z});if(se>.05&&ye.industryId)for(const be of i.nodes)be.industryId===ye.industryId&&Ee.push({kind:"leaf",id:be.id,x:be.x,y:be.y,z:be.z});const Ce=Z(Ee,P,G,ee,ce,B);if(Ce){Ce.kind==="leaf"?De(Ce.id):Ce.kind==="mid"?Ne(Ce.id):Ce.kind==="industry"&&ge(Ce.id);return}const Ge=be=>(H.set(be.x,be.y,be.z).project(a.camera),{x:(H.x*.5+.5)*ee,y:(-H.y*.5+.5)*ce,visible:H.z<1}),lt=h.findClosestPointOnGraph(Ge,P,G,1/0);lt&&de({kind:"point",edgeId:lt.edgeId,t:lt.t,pos:lt.point})}function Z(P,G,ee,ce,B,X){let se=null,ue=X;for(const ye of P){if(H.set(ye.x,ye.y,ye.z).project(a.camera),H.z<-1||H.z>1)continue;const Ee=(H.x*.5+.5)*ce,Ce=(-H.y*.5+.5)*B,Ge=Math.hypot(Ee-G,Ce-ee);Ge<ue&&(ue=Ge,se=ye)}return se}function j(){const P=Se();P.layer==="mid"&&P.industryId?de({kind:"industry",id:P.industryId}):P.layer!=="world"&&l.reset()}const ve=P=>{if(P.key==="Escape")V.isOpen()?V.hide():L?xe():j();else if(L&&(P.key==="ArrowRight"||P.key==="ArrowDown")){const G=C.get(L);if(G){const ee=e.leaves.filter(X=>X.midId===G.midId),ce=ee.findIndex(X=>X.id===G.id),B=ee[(ce+1)%ee.length];B&&de({kind:"leaf",id:B.id})}}else if(L&&(P.key==="ArrowLeft"||P.key==="ArrowUp")){const G=C.get(L);if(G){const ee=e.leaves.filter(X=>X.midId===G.midId),ce=ee.findIndex(X=>X.id===G.id),B=ee[(ce-1+ee.length)%ee.length];B&&de({kind:"leaf",id:B.id})}}else if(L&&P.key==="Enter"){const G=C.get(L);if(G){const ee=e.leaves.filter(ce=>ce.midId===G.midId);V.openDetailDirectly(G,ee)}}};window.addEventListener("keydown",ve);const we=()=>{const P=ws(n.clientWidth||window.innerWidth);s={...P,particleCap:s.particleCap},_=Math.min(1,P.particleCap/s.particleCap),a.resize(s),f.material.uniforms.uPixelRatio.value=s.pixelRatio,f.material.uniforms.uPointScale.value=s.mobile?Math.max(1,(window.devicePixelRatio||1)*.7):1,f.material.uniforms.uBright.value=s.mobile?1.5:1.12;const G=n.clientWidth||window.innerWidth,ee=n.clientHeight||window.innerHeight,ce=d(G,ee);l.setHomeRadius(ce),$e()};window.addEventListener("resize",we);function $e(){a.setPost({bloom:E<2,depth:E<1&&s.depthOfField&&!s.reducedMotion,grain:s.reducedMotion?0:1}),f.setDrawKeep(_*(E>=3?.42:1)),f.setMotion(s.reducedMotion?0:1)}$e();const Ae=window.matchMedia("(prefers-reduced-motion: reduce)"),he=()=>{s={...s,reducedMotion:Ae.matches},m.setReduced(s.reducedMotion),s.reducedMotion&&(R=1),$e()};Ae.addEventListener("change",he);let Ie=0;const Be=P=>{if(!q)return;Ie=requestAnimationFrame(Be);const G=Math.min(.08,T.getDelta()),ee=P*.001;R<1&&(R=Math.min(1,R+G*.42),R>=1&&me.showCopy()),D=Math.max(0,D-G*.4);const ce=l.radius>16;l.step(G,ce&&!s.reducedMotion&&m.phase==="idle");const B=Se(),X=L?y.get(L):void 0,se=m.pose();I.set(se.x,se.y,se.z);const ue=Math.max(1,a.renderer.domElement.clientHeight),ye=Math.max(.2,a.camera.position.distanceTo(I)),Ee=a.camera.fov*Math.PI/180,Ce=2*Math.tan(Ee/2)*ye/ue,Ge=m.update(G,Ce);if(m.phase!=="idle"){const Ve=I.clone().sub(l.target).multiplyScalar(16).sub($.clone().multiplyScalar(8));$.addScaledVector(Ve,G),l.target.addScaledVector($,G)}else $.multiplyScalar(Math.exp(-G*6));l.apply(a.camera);const $s=(s.mobile?28:32)*Ce/.44;w.apply(se,ee,s.reducedMotion?0:1,$s,Ce);const _s=Math.max(0,Math.min(1,(14-l.radius)/(14-5.5)));f.setFocus(B.focusCluster.x,B.focusCluster.y,B.focusCluster.z,_s);const Hs=i.clusters.findIndex(Pe=>Pe.id===B.industryId),Us=L?i.nodes.findIndex(Pe=>Pe.id===L):-1,Ws=X?i.mids.findIndex(Pe=>Pe.id===X.midId):-1;b.update({time:ee,radius:l.radius,focusClusterIndex:Hs,selectedNodeIndex:Us,selectedMidIndex:Ws,motion:s.reducedMotion?0:1}),b.decayWet(G),f.setCreature(se.x,se.y,se.z,ee),f.setGather(R),f.setOverview(D),f.setFlash(se.flash);for(const Pe of se.ripples)f.pushRipple(Pe.x,Pe.y,Pe.z,Pe.amp,ee);if(g.setRoute(se.routePoints??null),x==="live"&&X)g.setReticle(X,"pulse",1,a.camera,ue);else if(x==="shrink"&&X){M+=G;const Pe=Math.min(1,M/.35);if(g.setReticle(X,"select",1,a.camera,ue),Pe>=1&&A){const je=A;A=null,x="hold",w.setDetailOpen(!0),H.set(X.x,X.y,X.z).project(a.camera);const Fe=a.renderer.domElement.clientWidth;V.show(je,e.leaves.filter(Ve=>Ve.midId===je.midId),(H.x*.5+.5)*Fe,(-H.y*.5+.5)*ue)}}else if(x==="hold"&&X)g.setReticle(X,"select",.9,a.camera,ue);else if(se.routePoints&&se.routePoints.length>0){const Pe=se.routePoints[se.routePoints.length-1];g.setReticle(Pe,"pulse",.75,a.camera,ue)}else g.setReticle(null,"select",0,a.camera,ue);if(Ge&&x==="live"&&(x="shrink",M=0),X?Re(X):ie.hidden=!0,F+=G,F>=.1){F=0;const Pe=B.layer==="world"?"":B.industryId??"";Pe!==v&&!L&&(v=Pe,Y.refresh()),le.update({camera:a.camera,width:a.renderer.domElement.clientWidth,height:a.renderer.domElement.clientHeight,radius:l.radius,focusIndustryId:B.industryId,focusMidId:B.midId,language:Je(),mobile:s.mobile});const je=[{kind:"world",id:"all",label:oe("nav.all")}];if(L){const Fe=C.get(L);if(Fe){const Ve=i.clusters.find(Nt=>Nt.id===Fe.industryId);Ve&&je.push({kind:"industry",id:Ve.id,label:pe(Ve.name)});const Ot=i.mids.find(Nt=>Nt.id===Fe.midId);Ot&&je.push({kind:"mid",id:Ot.id,label:pe(Ot.name)}),je.push({kind:"leaf",id:Fe.id,label:pe(Fe.name)})}}else{if(B.layer!=="world"&&B.industryId){const Fe=i.clusters.find(Ve=>Ve.id===B.industryId);Fe&&je.push({kind:"industry",id:Fe.id,label:pe(Fe.name)})}if(B.layer==="mid"&&B.midId){const Fe=i.mids.find(Ve=>Ve.id===B.midId);Fe&&je.push({kind:"mid",id:Fe.id,label:pe(Fe.name)})}}Te.setCrumbs(je)}const Yt=a.bokeh.uniforms;for(Yt.focus&&(Yt.focus.value=l.radius),a.grade.uniforms.uTime.value=ee,document.hidden||a.composer.render(),k.push(G),W+=G;W>1.5&&k.length>1;)W-=k.shift()??0;const Qt=W/Math.max(1,k.length);W>=1.2&&Qt>.034&&E<3?(E+=1,k.length=0,W=0,$e()):W>=1.2&&Qt<.018&&E>0&&(E-=1,k.length=0,W=0,$e()),window.__ge={fps:Math.round(1/Math.max(G,1e-4)),dustKeep:_*(E>=3?.42:1),bloom:E<2,mobile:s.mobile,leaves:e.leaves.length,degraded:E===0?"full":E===1?"dof-off":E===2?"bloom-off":"particles-cut",gather:R,particles:s.particleCap,degrade:E,depth:E<1&&s.depthOfField}};Ie=requestAnimationFrame(Be);function Re(P){const G=a.renderer.domElement.clientWidth,ee=a.renderer.domElement.clientHeight;H.set(P.x,P.y,P.z).project(a.camera);const ce=(H.x*.5+.5)*G,B=(-H.y*.5+.5)*ee,X=H.z>1;if(!X&&ce>24&&ce<G-24&&B>24&&B<ee-24){ie.hidden=!0;return}const ue=G/2,ye=ee/2;let Ee=ce-ue,Ce=B-ye;X&&(Ee=-Ee,Ce=-Ce);const Ge=Math.max(Math.abs(Ee)/(ue-28),Math.abs(Ce)/(ye-28),.001);ie.hidden=!1,ie.style.left=`${ue+Ee/Ge}px`,ie.style.top=`${ye+Ce/Ge}px`,ie.style.transform=`translate(-50%, -50%) rotate(${Math.atan2(Ce,Ee)}rad)`}return()=>{q=!1,cancelAnimationFrame(Ie),ae.dispose(),g.dispose(),b.dispose(),f.dispose(),w.dispose(),a.dispose(),window.removeEventListener("keydown",ve),window.removeEventListener("resize",we),Ae.removeEventListener("change",he),delete window.__ge}}const Cs=document.querySelector("#app");Cs instanceof HTMLElement&&On(Cs).then(n=>{});
