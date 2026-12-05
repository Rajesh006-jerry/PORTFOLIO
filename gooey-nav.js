(function(){"use strict";var V=Object.assign({particleCount:15,spread:56,animationTime:600,timeVariance:300,gooeyness:.5,wobble:.5,hoverEffect:!0},window.GooeyNavConfig||{}),z=32,ea=4,C=72,_a=`#version 300 es
in vec2 aPosition;
void main(){ gl_Position = vec4(aPosition, 0.0, 1.0); }
`,Aa=`#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uRatio;
uniform vec4 uPills[`+ea+`];
uniform vec4 uHover;
uniform vec4 uDrops[`+z+`];
uniform vec2 uTails[`+z+`];
uniform vec3 uTints[`+z+`];
uniform int uCount;
uniform float uSmooth;
uniform vec3 uPill;
uniform vec4 uHoverColor;
uniform float uShadow;
uniform float uTime;
uniform float uLav;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
out vec4 outColor;
float sdPill(vec2 p, vec4 box){
  vec2 extent = max(box.zw, vec2(0.0));
  float r = min(extent.x, extent.y);
  vec2 q = abs(p - box.xy) - extent + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float sdCapsule(vec2 p, vec2 a, vec2 b, float r){
  vec2 pa = p - a; vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
vec4 blend(vec4 a, vec4 b, float k){
  float h = clamp(0.5 + 0.5 * (b.w - a.w) / k, 0.0, 1.0);
  return vec4(mix(b.rgb, a.rgb, h), mix(b.w, a.w, h) - k * h * (1.0 - h));
}
vec3 gold(float t){
  t = clamp(t, 0.0, 1.0);
  vec3 c = mix(vec3(0.584,0.345,0.067),uC1,uLav);
  c = mix(c, mix(vec3(0.780,0.529,0.055),uC2,uLav), smoothstep(0.00, 0.12, t));
  c = mix(c, mix(vec3(0.878,0.686,0.133),uC2,uLav), smoothstep(0.12, 0.26, t));
  c = mix(c, mix(vec3(1.000,0.867,0.345),uC3,uLav), smoothstep(0.26, 0.40, t));
  c = mix(c, mix(vec3(0.780,0.569,0.059),uC2,uLav), smoothstep(0.40, 0.54, t));
  c = mix(c, mix(vec3(0.710,0.502,0.063),uC1,uLav), smoothstep(0.54, 0.66, t));
  c = mix(c, mix(vec3(0.878,0.686,0.133),uC2,uLav), smoothstep(0.66, 0.80, t));
  c = mix(c, mix(vec3(1.000,0.863,0.345),uC3,uLav), smoothstep(0.80, 0.90, t));
  c = mix(c, mix(vec3(0.702,0.498,0.035),uC1,uLav), smoothstep(0.90, 1.00, t));
  return c;
}
vec4 field(vec2 p){
  vec4 shape = vec4(uPill, 1e5);
  for (int i = 0; i < `+ea+`; i++){
    vec4 pill = uPills[i];
    if (pill.z <= 0.0) continue;
    shape = blend(shape, vec4(uPill, sdPill(p, pill)), uSmooth);
  }
  for (int i = 0; i < `+z+`; i++){
    if (i >= uCount) break;
    vec4 drop = uDrops[i];
    if (drop.z <= 0.0) continue;
    float d = sdCapsule(p, drop.xy, drop.xy - uTails[i], drop.z);
    if (d > shape.w + uSmooth) continue;
    shape = blend(shape, vec4(uTints[i], d), uSmooth);
  }
  return shape;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uRatio - gl_FragCoord.y) / uRatio;
  vec4 shape = field(p);
  float d = shape.w;
  float aa = max(fwidth(d), 0.35);
  float body = clamp(0.5 - d / aa, 0.0, 1.0);
  vec2 grad = vec2(dFdx(d), -dFdy(d));
  vec2 n = length(grad) > 0.0001 ? normalize(grad) : vec2(0.0, 1.0);
  float rim = (1.0 - smoothstep(0.0, 1.6, -d)) * max(0.0, -n.y) * 0.3;
  float u = dot(p, vec2(0.9, 0.45)) / 300.0 - uTime * 0.16;
  float wave = abs(2.0 * fract(u) - 1.0);
  float bump = 0.5 + 0.5 * sin(p.y * 0.12 + uTime * 1.4);
  float tt = clamp(wave + (bump - 0.5) * 0.06, 0.0, 1.0);
  vec3 metal = gold(tt);
  float gq = (fract(u * 0.5 + 0.25) - 0.5) / 0.07;
  float glint = exp(-gq * gq);
  metal += mix(vec3(1.0, 0.93, 0.62),vec3(0.910,0.894,0.953),uLav) * glint * 0.32;
  metal *= 1.12 - 0.26 * smoothstep(0.0, 1.0, p.y / uSize.y);
  vec3 fill = mix(metal, vec3(1.0), rim) * (1.0 - 0.06 * max(0.0, n.y) * (1.0 - smoothstep(0.0, 6.0, -d)));
  float lifted = field(p - vec2(0.0, 3.0)).w;
  float shadow = (1.0 - smoothstep(-3.0, 9.0, lifted)) * uShadow * (1.0 - body);
  float hover = clamp(0.5 - sdPill(p, uHover) / aa, 0.0, 1.0) * uHoverColor.a;
  vec4 color = vec4(0.0, 0.0, 0.0, shadow);
  color = vec4(uHoverColor.rgb * hover, hover) + color * (1.0 - hover);
  color = vec4(fill * body, body) + color * (1.0 - body);
  outColor = color;
}
`,Ra=["uSize","uRatio","uPills","uHover","uDrops","uTails","uTints","uCount","uSmooth","uPill","uHoverColor","uShadow","uTime","uLav","uC1","uC2","uC3"];function oa(e){e=String(e).trim();var i=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e);if(i){var u=i[1].length===3?i[1].replace(/./g,function(p){return p+p}):i[1];return[0,2,4].map(function(p){return parseInt(u.slice(p,p+2),16)/255}).concat(1)}var v=/rgba?\(([^)]+)\)/i.exec(e);if(v){var r=v[1].split(",").map(parseFloat);return[r[0]/255,r[1]/255,r[2]/255,r[3]==null||isNaN(r[3])?1:r[3]]}return[1,1,1,1]}function Z(e){return Math.min(1,Math.max(0,e))}function Sa(e){var i=Z(e);return i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2}function ma(e,i,u,v,r){var p=1-r;return p*p*p*e+3*p*p*r*i+3*p*r*r*u+r*r*r*v}function Ta(e,i,u,v){if(u<=.5||v<=.5)return"";var r=Math.min(u,v)/2;return"M"+(e+r)+","+i+"H"+(e+u-r)+"A"+r+","+r+" 0 0 1 "+(e+u)+","+(i+r)+"V"+(i+v-r)+"A"+r+","+r+" 0 0 1 "+(e+u-r)+","+(i+v)+"H"+(e+r)+"A"+r+","+r+" 0 0 1 "+e+","+(i+v-r)+"V"+(i+r)+"A"+r+","+r+" 0 0 1 "+(e+r)+","+i+"Z"}function ga(e,i,u){var v=e.createShader(i);return e.shaderSource(v,u),e.compileShader(v),v}function Fa(e){var i=e.createProgram();if(e.attachShader(i,ga(e,e.VERTEX_SHADER,_a)),e.attachShader(i,ga(e,e.FRAGMENT_SHADER,Aa)),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))return e.deleteProgram(i),null;var u={};Ra.forEach(function(r){u[r]=e.getUniformLocation(i,r)});var v=e.createBuffer();return e.bindBuffer(e.ARRAY_BUFFER,v),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),{program:i,uniforms:u,buffer:v,position:e.getAttribLocation(i,"aPosition")}}function da(){var e=document.documentElement,i=e.getAttribute("data-theme")==="light",u=getComputedStyle(e).getPropertyValue("--e-accent").trim()||"#e0af22";return{pillRgb:oa(u),hoverRgb:oa(i?"rgba(24,24,27,0.06)":"rgba(255,255,255,0.08)"),shadow:i?.2:.4}}function Ea(){var e=document.querySelector(".navbar-links");if(!e||e.querySelector(".gooey-nav"))return null;var i=Array.prototype.filter.call(e.querySelectorAll("a[href^='#']"),function(w){return!w.classList.contains("navbar-resume")});if(!i.length)return null;var u=document.createElement("nav");u.className="gooey-nav",u.setAttribute("aria-label","Primary"),u.innerHTML='<div class="gooey-nav__stage"><canvas class="gooey-nav__canvas" aria-hidden="true"></canvas><span class="gooey-nav__fallback" aria-hidden="true"></span><ul class="gooey-nav__list"></ul><ul class="gooey-nav__list gooey-nav__list--active" aria-hidden="true"></ul></div>';var v=u.querySelector(".gooey-nav__list:not(.gooey-nav__list--active)"),r=u.querySelector(".gooey-nav__list--active"),p=i.map(function(w,D){var c=document.createElement("li");c.className="gooey-nav__item",c.setAttribute("data-gooey-index",D);var f=document.createElement("a");f.className="gooey-nav__link",f.href=w.getAttribute("href"),f.innerHTML='<span class="gooey-nav__label">'+w.textContent.trim()+"</span>",c.appendChild(f),v.appendChild(c);var A=document.createElement("li");return A.className="gooey-nav__item",A.innerHTML='<span class="gooey-nav__link"><span class="gooey-nav__label">'+w.textContent.trim()+"</span></span>",r.appendChild(A),f});return e.insertBefore(u,i[0]),i.forEach(function(w){w.parentNode.removeChild(w)}),{nav:u,links:p,stage:u.querySelector(".gooey-nav__stage"),canvas:u.querySelector("canvas"),fallback:u.querySelector(".gooey-nav__fallback"),list:v,overlay:r}}var Pa=performance.now();function Ca(e,i){var u=e.stage,v=e.canvas,r=e.list,p=e.overlay,w=e.fallback,D=window.matchMedia("(prefers-reduced-motion: reduce)").matches,c=v.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1}),f=c?Fa(c):null;w.style.display=f?"none":"block",v.style.display=f?"block":"none";var A=da(),N={width:0,height:0},R=[],F=-1,L=new Map,k=[],h={x:0,y:0,w:0,h:0,alpha:0,index:-1},Y=new Float32Array(ea*4),K=new Float32Array(z*4),la=new Float32Array(z*2),ta=new Float32Array(z*3),$=0,va=0,sa=!1;function na(){var a=u.getBoundingClientRect(),l=Math.min(window.devicePixelRatio||1,2);N.width=a.width,N.height=a.height;var s=a.width+C*2,o=a.height+C*2;v.style.left=-C+"px",v.style.top=-C+"px",v.style.width=s+"px",v.style.height=o+"px";var n=Math.max(1,Math.round(s*l)),t=Math.max(1,Math.round(o*l));(v.width!==n||v.height!==t)&&(v.width=n,v.height=t),R=Array.prototype.map.call(r.children,function(g){var d=g.getBoundingClientRect();return{x:d.left-a.left,y:d.top-a.top,w:d.width,h:d.height}})}function ka(a,l,s){function o(T,H){var y=1e5,E;function U(ha){var fa=Z(.5+.5*(ha-y)/s);y=ha+(y-ha)*fa-s*fa*(1-fa)}for(E=0;E<a.length;E++){var _=a[E],j=Math.min(_.hw,_.hh),B=Math.abs(T-_.cx)-_.hw+j,X=Math.abs(H-_.cy)-_.hh+j;U(Math.hypot(Math.max(B,0),Math.max(X,0))+Math.min(Math.max(B,X),0)-j)}for(E=0;E<l.length;E++){var I=l[E],q=T-I.x,ia=H-I.y,O=-I.tx,W=-I.ty,P=O*O+W*W,Q=P>1e-4?Z((q*O+ia*W)/P):0,aa=Math.hypot(q-O*Q,ia-W*Q)-I.r;aa>y+s||U(aa)}return y}for(var n=2,t=[],g=0;g<N.height;g+=1){for(var d=g+.5,S=o(0,d),x=S<0?0:null,m=n;m<=N.width+n;m+=n){var M=o(Math.min(m,N.width),d);if(S<0!=M<0){var b=m-n+n*S/(S-M);M<0?x=b:x!==null&&(t.push("M"+x.toFixed(1)+","+g+"H"+b.toFixed(1)+"V"+(g+1)+"H"+x.toFixed(1)+"Z"),x=null)}S=M}x!==null&&t.push("M"+x.toFixed(1)+","+g+"H"+N.width+"V"+(g+1)+"H"+x.toFixed(1)+"Z")}return t.join("")}function ca(a){return L.has(a)||L.set(a,{mass:0,scale:0,velocity:0,outgoing:0}),L.get(a)}function xa(a,l){var s=R[a];if(!s||l<=.002)return null;var o=s.h*Math.min(1.08,.42+.58*Math.sqrt(Math.max(0,l))),n=Math.max(o,s.w*Math.pow(Math.max(0,l),.75));return{x:s.x+s.w/2-n/2,y:s.y+s.h/2-o/2,w:n,h:o}}function ua(a,l,s,o){var n=R[l];if(n){var t=Math.max(0,V.spread),g=n.x+n.w/2+(Math.random()-.5)*n.w*.45,d=n.y+n.h/2+(Math.random()-.5)*n.h*.2,S=Math.max(.15,V.animationTime/1e3),x=(Math.random()-.5)*(Math.max(0,V.timeVariance)/1e3),m=Math.max(.15,S*(.62+Math.random()*.32)+x*.6),M=Math.random()*Math.PI*2,b=Math.random()*Math.PI*2,T=t*(.7+Math.random()*.6),H=t*(.55+Math.random()*.55),y=Math.min(m/3,.12);a.index=l,a.start=s,a.duration=m,a.path=[a.x,a.y,o?a.x+Math.cos(M)*T*1.6:a.x+a.vx*y,o?a.y+Math.sin(M)*T*1.6:a.y+a.vy*y,g+Math.cos(b)*H*1.5,d+Math.sin(b)*H*1.5,g,d]}}function La(a,l,s){var o=L.get(a),n=R[a];if(!(!o||!n||!R[l])){var t=o.mass-o.outgoing;if(!(t<=.002)){var g=z-k.length,d=Math.min(g,Math.max(1,Math.round(Math.max(1,V.particleCount)*t)));if(!(d<=0))for(var S=Math.max(.15,V.animationTime/1e3)*.16,x=0;x<d;x++){var m=t/d;o.outgoing+=m,k.push({x:n.x+n.w/2+(Math.random()-.5)*n.w*.6,y:n.y+n.h/2+(Math.random()-.5)*n.h*.3,vx:0,vy:0,mass:m,size:.8+Math.random()*.4,given:0,source:a,index:l,leave:s+Math.random()*S*1e3,emerged:0,absorbed:0,state:"waiting",tint:null})}}}}function G(){var a=R[F]&&R[F].h||R[0]&&R[0].h||36,l=a*(.18+.5*Z(V.gooeyness)),s=[],o=[],n;for(L.forEach(function(E,U){var _=xa(U,E.scale);_&&s.push({cx:_.x+_.w/2,cy:_.y+_.h/2,hw:_.w/2,hh:_.h/2})}),n=0;n<k.length;n++){var t=k[n];if(t.state!=="waiting"){var g=.26*a*t.size*Math.min(t.emerged,1-t.absorbed);if(!(g<=.05)){var d=Math.hypot(t.vx,t.vy),S=Math.min(g*1.1,d*.018);o.push({x:t.x,y:t.y,r:g,tx:d>.01?t.vx/d*S:0,ty:d>.01?t.vy/d*S:0,tint:t.tint})}}}if(s.length===1&&!o.length){var x=s[0];p.style.clipPath="path('"+Ta(x.cx-x.hw,x.cy-x.hh,x.hw*2,x.hh*2)+"')"}else p.style.clipPath="path('"+(ka(s,o,l)||"M0,0Z")+"')";if(p.style.visibility="visible",!f||!c){var m=xa(F,1);m&&(w.style.transform="translate("+m.x.toFixed(2)+"px, "+m.y.toFixed(2)+"px)",w.style.width=m.w+"px",w.style.height=m.h+"px"),w.style.opacity=m?"1":"0";return}var M=0;for(n=0;n<s.length&&!(M>=ea);n++)Y[M*4]=s[n].cx+C,Y[M*4+1]=s[n].cy+C,Y[M*4+2]=s[n].hw,Y[M*4+3]=s[n].hh,M++;Y.fill(0,M*4);var b=0;for(n=0;n<o.length&&!(b>=z);n++){var T=o[n];K[b*4]=T.x+C,K[b*4+1]=T.y+C,K[b*4+2]=T.r,K[b*4+3]=0,la[b*2]=T.tx,la[b*2+1]=T.ty;var H=T.tint||A.pillRgb;ta[b*3]=H[0],ta[b*3+1]=H[1],ta[b*3+2]=H[2],b++}var y=f.uniforms;c.viewport(0,0,v.width,v.height),c.clearColor(0,0,0,0),c.clear(c.COLOR_BUFFER_BIT),c.useProgram(f.program),c.bindBuffer(c.ARRAY_BUFFER,f.buffer),c.enableVertexAttribArray(f.position),c.vertexAttribPointer(f.position,2,c.FLOAT,!1,0,0),c.uniform2f(y.uSize,N.width+C*2,N.height+C*2),c.uniform1f(y.uRatio,v.width/Math.max(1,N.width+C*2)),c.uniform4fv(y.uPills,Y),c.uniform4f(y.uHover,h.x+C,h.y+C,h.w/2,h.h/2),c.uniform4fv(y.uDrops,K),c.uniform2fv(y.uTails,la),c.uniform3fv(y.uTints,ta),c.uniform1i(y.uCount,b),c.uniform1f(y.uSmooth,l),c.uniform3f(y.uPill,A.pillRgb[0],A.pillRgb[1],A.pillRgb[2]),c.uniform4f(y.uHoverColor,A.hoverRgb[0],A.hoverRgb[1],A.hoverRgb[2],A.hoverRgb[3]*h.alpha),c.uniform1f(y.uShadow,A.shadow),c.uniform1f(y.uTime,(performance.now()-Pa)/1e3),(function(){var P=window.sitePaletteRgb&&window.sitePaletteRgb();c.uniform1f(y.uLav,P?1:0);P=P||[[.188,.169,.302],[.384,.357,.549],[.663,.631,.82]];c.uniform3f(y.uC1,P[0][0],P[0][1],P[0][2]);c.uniform3f(y.uC2,P[1][0],P[1][1],P[1][2]);c.uniform3f(y.uC3,P[2][0],P[2][1],P[2][2])})(),c.drawArrays(c.TRIANGLE_STRIP,0,4)}function ba(a){$=0;var l=Math.min(.05,(a-va)/1e3||0);va=a;for(var s=.09,o=.12,n=k.length-1;n>=0;n--){var t=k[n];if(t.state==="waiting"){if(a<t.leave)continue;t.state="flying",ua(t,t.index,a,!0)}if(t.state==="flying"){t.emerged=Math.min(1,t.emerged+l/s);var g=L.get(t.source);if(g&&t.given<t.mass){var d=Math.min(t.mass*(l/s),t.mass-t.given);g.mass=Math.max(0,g.mass-d),g.outgoing=Math.max(0,g.outgoing-d),t.given+=d}var S=Z((a-t.start)/1e3/t.duration),x=Sa(S),m=t.path,M=ma(m[0],m[2],m[4],m[6],x),b=ma(m[1],m[3],m[5],m[7],x);l>0&&(t.vx=(M-t.x)/l,t.vy=(b-t.y)/l),t.x=M,t.y=b,S>=1&&(t.state="absorbing")}if(t.state==="absorbing"){var T=Math.min(1-t.absorbed,l/o);t.absorbed+=T,t.vx*=.8,t.vy*=.8;var H=ca(t.index);H.mass=Math.min(1,H.mass+t.mass*T),t.absorbed>=1&&k.splice(n,1)}}var y=D?1:1-.72*Z(V.wobble),E=26,U=Math.max(1,Math.ceil(l/(1/240))),_=l/U,j=[];if(L.forEach(function(P,Q){for(var aa=0;aa<U;aa++)P.velocity+=(E*E*(P.mass-P.scale)-2*y*E*P.velocity)*_,P.scale+=P.velocity*_;Q!==F&&P.mass<=.002&&P.outgoing<=.002&&Math.abs(P.scale)<.004&&j.push(Q)}),j.forEach(function(P){L.delete(P)}),h.index>=0&&R[h.index]){var B=R[h.index],X=1-Math.exp(-l/.06);h.x+=(B.x+B.w/2-h.x)*X,h.y+=(B.y+B.h/2-h.y)*X,h.w+=(B.w-h.w)*X,h.h+=(B.h-h.h)*X}var I=V.hoverEffect&&h.index>=0&&h.index!==F?1:0;h.alpha+=(I-h.alpha)*(1-Math.exp(-l/.08)),G();var q=L.get(F),ia=k.length===0&&L.size===1&&q&&Math.abs(q.mass-q.scale)<8e-4&&Math.abs(q.velocity)<.004,O=R[h.index],W=Math.abs(I-h.alpha)>.003||O&&Math.abs(O.x+O.w/2-h.x)+Math.abs(O.w-h.w)>.1;!ia||W?$=requestAnimationFrame(ba):(q.mass=1,q.scale=1,q.velocity=0,h.alpha=I,G())}var pa=0;function wa(a){sa||(requestAnimationFrame(wa),!(D||document.hidden||!f||$||!v.offsetParent)&&(a-pa<33||(pa=a,G())))}f&&!D&&requestAnimationFrame(wa);function J(){$||sa||(va=performance.now(),$=requestAnimationFrame(ba))}function ra(a){L.clear(),k.length=0,F=a;var l=ca(a);l.mass=1,l.scale=1,l.velocity=0,G()}function Ha(a){if(a!==F){if(!R[a]||!R[a].w||D||F<0){ra(a);return}var l=performance.now();F=a,ca(a);for(var s=0;s<k.length;s++){var o=k[s];o.index=a,o.state==="flying"&&ua(o,a,l,!1),o.state==="absorbing"&&(o.state="flying",o.mass*=1-o.absorbed,o.absorbed=0,ua(o,a,l,!1))}Array.from(L.keys()).forEach(function(n){n!==a&&La(n,a,l)}),J()}}function qa(a){var l=a.target.closest&&a.target.closest("[data-gooey-index]");if(!(!l||!r.contains(l))){var s=Number(l.getAttribute("data-gooey-index")),o=R[s];o&&(h.alpha<.01&&(h.x=o.x+o.w/2,h.y=o.y+o.h/2,h.w=o.w,h.h=o.h),h.index=s,J())}}function za(){h.index=-1,J()}var Ma=new ResizeObserver(function(){na(),k.length?G():ra(F<0?i:F)});return Ma.observe(u),Ma.observe(r),r.addEventListener("pointerover",qa),r.addEventListener("pointerleave",za),na(),ra(i),document.fonts&&document.fonts.ready&&document.fonts.ready.then(function(){sa||(na(),k.length||ra(F))}),new MutationObserver(function(){A=da(),G(),J()}).observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme","data-palette"]}),{go:Ha,current:function(){return F},refresh:function(){na(),G(),J()}}}function ya(){var e=Ea();if(!e)return;var i=e.links,u=Ca(e,0),v=!1,r=0;function p(){for(var f=0;f<i.length;f++)if(i[f].classList.contains("active"))return f;return-1}function w(){var f=p();f>=0&&u.go(f)}function D(){v=!1,w()}i.forEach(function(f,A){f.addEventListener("click",function(){v=!0,clearTimeout(r),r=setTimeout(D,900),u.go(A)})}),window.addEventListener("scroll",function(){v&&(clearTimeout(r),r=setTimeout(D,160))},{passive:!0});var c=new MutationObserver(function(){v||w()});i.forEach(function(f){c.observe(f,{attributes:!0,attributeFilter:["class"]})}),w()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ya):ya()})();
