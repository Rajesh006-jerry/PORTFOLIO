(function(){"use strict";if(!window.GlowCursor){var w={intensity:1.3,trailWidth:3,linger:1.4,glow:1.2,hotspot:.8,followSpeed:.6,grain:0,clickBurst:!0,quality:"medium",maxDevicePixelRatio:1,enabled:!0,zIndex:9998},pe={dark:{color:"#e6b93c",secondaryColor:"",theme:"dark",blend:"screen"},light:{color:"#e6b93c",secondaryColor:"",theme:"light",blend:"normal"}},D=`#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 outColor;
`,be=`${D}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uA;
uniform vec2 uB;
uniform float uRadius;
uniform float uWide;
uniform vec3 uValue;
uniform float uMode;
uniform float uStrength;
float erf(float x) {
  float x2 = x * x;
  float a = 0.147;
  return sign(x) * sqrt(1.0 - exp(-x2 * (1.2732395 + a * x2) / (1.0 + a * x2)));
}
float sweep(float along, float length, float across, float radius) {
  return exp(-across * across / (radius * radius)) * 0.5 * (erf(along / radius) - erf((along - length) / radius));
}
void main() {
  vec2 p = vec2(vUv.x * uAspect, vUv.y);
  vec2 a = vec2(uA.x * uAspect, uA.y);
  vec2 ab = vec2(uB.x * uAspect, uB.y) - a;
  float len = length(ab);
  vec2 dir = len > 1e-6 ? ab / len : vec2(1.0, 0.0);
  vec2 ap = p - a;
  vec3 base = texture(uTarget, vUv).xyz;
  if (uMode > 1.5) {
    float along = dot(ap, dir);
    float across = dot(ap, vec2(-dir.y, dir.x));
    if (uMode > 2.5) {
      outColor = vec4(mix(base, uValue, sweep(along, len, across, uRadius) * uStrength), 1.0);
      return;
    }
    vec3 add = vec3(uValue.xy * sweep(along, len, across, uRadius), uValue.z * sweep(along, len, across, uWide));
    outColor = vec4(base + add, 1.0);
    return;
  }
  float h = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-9), 0.0, 1.0);
  vec2 d = ap - ab * h;
  float r2 = dot(d, d);
  float falloff = exp(-r2 / (uRadius * uRadius));
  float wide = exp(-r2 / (uWide * uWide));
  vec3 result = uMode > 0.5 ? mix(base, uValue, falloff * uStrength) : base + vec3(uValue.xy * falloff, uValue.z * wide);
  outColor = vec4(result, 1.0);
}`,Te=`${D}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uVelocityTexel;
uniform float uDt;
uniform vec4 uDecay;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uVelocityTexel;
  outColor = texture(uSource, coord) * uDecay;
}`,we=`${D}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform sampler2D uForward;
uniform sampler2D uBack;
uniform vec2 uVelocityTexel;
uniform vec2 uSourceTexel;
uniform float uDt;
uniform vec4 uDecay;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uVelocityTexel;
  vec4 forward = texture(uForward, vUv);
  vec4 corrected = forward + 0.5 * (texture(uSource, vUv) - texture(uBack, vUv));
  vec2 base = (floor(coord / uSourceTexel - 0.5) + 0.5) * uSourceTexel;
  vec4 a = texture(uSource, base);
  vec4 b = texture(uSource, base + vec2(uSourceTexel.x, 0.0));
  vec4 c = texture(uSource, base + vec2(0.0, uSourceTexel.y));
  vec4 d = texture(uSource, base + uSourceTexel);
  vec4 low = min(min(a, b), min(c, d));
  vec4 high = max(max(a, b), max(c, d));
  outColor = clamp(corrected, low, high) * uDecay;
}`,Re=`${D}
uniform sampler2D uVelocity;
void main() {
  float left = texture(uVelocity, vL).x;
  float right = texture(uVelocity, vR).x;
  float top = texture(uVelocity, vT).y;
  float bottom = texture(uVelocity, vB).y;
  vec2 center = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) left = -center.x;
  if (vR.x > 1.0) right = -center.x;
  if (vT.y > 1.0) top = -center.y;
  if (vB.y < 0.0) bottom = -center.y;
  outColor = vec4(0.5 * (right - left + top - bottom), 0.0, 0.0, 1.0);
}`,Ee=`${D}
uniform sampler2D uSource;
uniform float uValue;
void main() {
  outColor = texture(uSource, vUv) * uValue;
}`,Se=`${D}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float left = texture(uPressure, vL).x;
  float right = texture(uPressure, vR).x;
  float top = texture(uPressure, vT).x;
  float bottom = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  outColor = vec4((left + right + bottom + top - divergence) * 0.25, 0.0, 0.0, 1.0);
}`,De=`${D}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float left = texture(uPressure, vL).x;
  float right = texture(uPressure, vR).x;
  float top = texture(uPressure, vT).x;
  float bottom = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(right - left, top - bottom);
  outColor = vec4(velocity, 0.0, 1.0);
}`,Z=`
uniform vec3 uColor;
uniform vec3 uSecondary;
uniform float uIntensity;
uniform float uHotspot;
vec3 shade(vec3 dye) {
  float energy = max(dye.x, 0.0);
  float heat = clamp(dye.y, 0.0, energy);
  float gas = max(dye.z, 0.0);
  float fresh = heat / max(energy, 0.0001);
  vec3 tint = mix(uSecondary, uColor, fresh);
  return (tint * energy + uSecondary * gas + vec3(heat * heat * 0.3 * uHotspot)) * uIntensity;
}
`,Ae=`${D}${Z}
uniform sampler2D uDye;
uniform vec2 uDyeTexel;
void main() {
  vec2 o = uDyeTexel * 0.5;
  vec3 light = shade(texture(uDye, vUv + vec2(-o.x, -o.y)).xyz);
  light += shade(texture(uDye, vUv + vec2(o.x, -o.y)).xyz);
  light += shade(texture(uDye, vUv + vec2(-o.x, o.y)).xyz);
  light += shade(texture(uDye, vUv + vec2(o.x, o.y)).xyz);
  outColor = vec4(light * 0.25, 1.0);
}`,Fe=`${D}
uniform sampler2D uSource;
uniform vec2 uSourceTexel;
void main() {
  vec2 o = uSourceTexel;
  vec3 color = texture(uSource, vUv).rgb * 4.0;
  color += texture(uSource, vUv + vec2(-o.x, -o.y)).rgb;
  color += texture(uSource, vUv + vec2(o.x, -o.y)).rgb;
  color += texture(uSource, vUv + vec2(-o.x, o.y)).rgb;
  color += texture(uSource, vUv + vec2(o.x, o.y)).rgb;
  outColor = vec4(color / 8.0, 1.0);
}`,Me=`${D}
uniform sampler2D uSource;
uniform vec2 uSourceTexel;
void main() {
  vec2 o = uSourceTexel;
  vec3 color = texture(uSource, vUv + vec2(-o.x * 2.0, 0.0)).rgb;
  color += texture(uSource, vUv + vec2(o.x * 2.0, 0.0)).rgb;
  color += texture(uSource, vUv + vec2(0.0, -o.y * 2.0)).rgb;
  color += texture(uSource, vUv + vec2(0.0, o.y * 2.0)).rgb;
  color += texture(uSource, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
  color += texture(uSource, vUv + vec2(o.x, -o.y)).rgb * 2.0;
  color += texture(uSource, vUv + vec2(-o.x, o.y)).rgb * 2.0;
  color += texture(uSource, vUv + vec2(o.x, o.y)).rgb * 2.0;
  outColor = vec4(color / 12.0, 1.0);
}`,Be=`${D}${Z}
uniform sampler2D uDye;
uniform sampler2D uBloom;
uniform float uGlow;
uniform float uGrain;
uniform float uTime;
uniform float uLight;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
void main() {
  vec3 dye = texture(uDye, vUv).xyz;
  vec3 light = shade(dye);
  vec3 bloom = texture(uBloom, vUv).rgb * uGlow;
  float edge = smoothstep(0.0, 0.02, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
  float grain = 1.0 + (hash(gl_FragCoord.xy + fract(uTime * 13.7) * 97.0) - 0.5) * uGrain * 2.0;
  if (uLight > 0.5) {
    float energy = max(dye.x, 0.0);
    float heat = clamp(dye.y, 0.0, energy);
    float gas = max(dye.z, 0.0);
    float fresh = heat / max(energy, 0.0001);
    vec3 tint = mix(uSecondary, uColor, fresh);
    float halo = dot(bloom, vec3(0.2126, 0.7152, 0.0722));
    float density = 1.0 - exp(-((energy * 1.1 + gas * 0.8) * uIntensity + halo * 0.25));
    vec3 ink = tint;
    ink = mix(ink, vec3(1.0), clamp(heat * heat * 0.05 * uHotspot, 0.0, 0.45));
    density = clamp(density * grain, 0.0, 1.0) * edge;
    outColor = vec4(ink * density, density);
  } else {
    vec3 color = 1.0 - exp(-(light + bloom) * grain);
    color *= edge;
    outColor = vec4(color, max(color.r, max(color.g, color.b)));
  }
}`,U={low:{sim:96,dye:384},medium:{sim:128,dye:576},high:{sim:160,dye:768}};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",te):te()}function $(y,s,e){return Math.min(e,Math.max(s,y))}function ee(y,s,e){var C=y.createShader(s);return C?(y.shaderSource(C,e),y.compileShader(C),y.getShaderParameter(C,y.COMPILE_STATUS)?C:(y.deleteShader(C),null)):null}function te(){if(window.matchMedia&&window.matchMedia("(hover: hover) and (pointer: fine)").matches){var y=document.createElement("div");y.className="glow-cursor",y.setAttribute("aria-hidden","true"),y.style.cssText="position:fixed;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:"+w.zIndex+";";var s=document.createElement("canvas");s.className="glow-cursor__canvas",s.style.cssText="position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none;user-select:none;",y.appendChild(s);var e=s.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(e&&e.getExtension("EXT_color_buffer_float")){var C=ee(e,e.VERTEX_SHADER,`#version 300 es
in vec2 aPosition;
uniform vec2 uTexel;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(uTexel.x, 0.0);
  vR = vUv + vec2(uTexel.x, 0.0);
  vT = vUv + vec2(0.0, uTexel.y);
  vB = vUv - vec2(0.0, uTexel.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`);if(C){var T={splat:A(be),advect:A(Te),maccormack:A(we),divergence:A(Re),scale:A(Ee),pressure:A(Se),gradient:A(De),prefilter:A(Ae),down:A(Fe),up:A(Me),display:A(Be)};for(var Ce in T)if(!T[Ce])return;document.body.appendChild(y);var W=e.createVertexArray(),re=e.createBuffer();e.bindVertexArray(W),e.bindBuffer(e.ARRAY_BUFFER,re),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);var q=document.createElement("canvas");q.width=1,q.height=1;var V=q.getContext("2d",{willReadFrequently:!0}),k=!!window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,f={};Y();var o={width:1,height:1,ratio:1,colorKey:"",color:[.37,.55,1],secondary:[.25,.3,1],pointer:{x:0,y:0,inside:!1},emitter:{x:0,y:0,vx:0,vy:0,px:0,py:0,travelled:0},ready:!1,bursts:[],active:-1/0,time:0,allocated:"",targets:null},N=0,I=0,H=!0,K=!0,oe=new ResizeObserver(function(){X(),_()});oe.observe(y);var ne=new IntersectionObserver(function(t){(K=t.some(function(i){return i.isIntersecting}))&&(I=0,_())});ne.observe(y);var ie=new MutationObserver(function(){Y(),_()});ie.observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme","data-palette"]}),window.addEventListener("pointermove",se,{passive:!0}),window.addEventListener("pointerdown",xe,{passive:!0}),document.documentElement.addEventListener("pointerleave",he),document.addEventListener("visibilitychange",ye),X(),fe(),(window.siteLoaderReady||Promise.resolve()).then(function(){window.GlowCursor&&window.GlowCursor.update({})}),window.GlowCursor={update:function(t){for(var i in t)i in w&&(w[i]=t[i]);Y(),t&&t.zIndex!==void 0&&(y.style.zIndex=w.zIndex),X(),_()},destroy:function(){for(var t in H=!1,cancelAnimationFrame(N),oe.disconnect(),ne.disconnect(),ie.disconnect(),window.removeEventListener("pointermove",se),window.removeEventListener("pointerdown",xe),document.documentElement.removeEventListener("pointerleave",he),document.removeEventListener("visibilitychange",ye),ue(),T)e.deleteProgram(T[t].program);e.deleteShader(C),e.deleteBuffer(re),e.deleteVertexArray(W),y.remove(),delete window.GlowCursor}}}}}function A(t){var i=ee(e,e.FRAGMENT_SHADER,t),l=e.createProgram();if(!i||!l)return null;if(e.attachShader(l,C),e.attachShader(l,i),e.bindAttribLocation(l,0,"aPosition"),e.linkProgram(l),e.deleteShader(i),!e.getProgramParameter(l,e.LINK_STATUS))return e.deleteProgram(l),null;for(var c={},h=e.getProgramParameter(l,e.ACTIVE_UNIFORMS),v=0;v<h;v++){var m=e.getActiveUniform(l,v);m&&(c[m.name]=e.getUniformLocation(l,m.name))}return{program:l,uniforms:c}}function Y(){var gd=!!document.getElementById("heroLoadBar")||!document.documentElement.getAttribute("data-palette"),t=!gd&&document.documentElement.getAttribute("data-theme")==="light"?"light":"dark",i=pe[t],cc=gd?"#e6b93c":({lavender:"#A9A1D1",sage:"#86A394",ocean:"#5B9BD5"}[document.documentElement.getAttribute("data-palette")]||"#e6b93c");f={color:cc,secondaryColor:cc,theme:i.theme,intensity:Math.max(0,w.intensity),trailWidth:$(w.trailWidth,.5,40),linger:$(w.linger,.1,10),glow:Math.max(0,w.glow),hotspot:Math.max(0,w.hotspot),followSpeed:$(w.followSpeed,0,1),grain:Math.max(0,w.grain),clickBurst:w.clickBurst,quality:U[w.quality]?w.quality:"high",maxDevicePixelRatio:w.maxDevicePixelRatio,enabled:w.enabled},s.style.mixBlendMode=i.blend}function ae(t,i){if(!V||!t)return i;var l=/^[0-9a-f]{3,8}$/i.test(t)?"#"+t:t;V.clearRect(0,0,1,1),V.fillStyle="#000000",V.fillStyle=l,V.fillRect(0,0,1,1);var c=V.getImageData(0,0,1,1).data;return[c[0]/255,c[1]/255,c[2]/255]}function g(t,i,l,c,h){var v=e.createTexture();e.bindTexture(e.TEXTURE_2D,v),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,h),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,h),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,l,t,i,0,c,e.HALF_FLOAT,null);var m=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,m),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,v,0),e.viewport(0,0,t,i),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),{texture:v,fbo:m,width:t,height:i,texel:[1/t,1/i]}}function j(t,i,l,c,h){var v=g(t,i,l,c,h),m=g(t,i,l,c,h);return{get read(){return v},get write(){return m},swap:function(){var a=v;v=m,m=a},targets:function(){return[v,m]}}}function Pe(t){e.deleteTexture(t.texture),e.deleteFramebuffer(t.fbo)}function ue(){var t=o.targets;t&&([].concat(t.velocity.targets(),t.dye.targets(),t.pressure.targets(),[t.divergence,t.forward,t.back],t.bloom).forEach(Pe),o.targets=null)}function le(){var t=[f.quality,o.width,o.height,s.width,s.height].join("|");if(t!==o.allocated||!o.targets){ue(),o.allocated=t;for(var i=U[f.quality],l=o.width/o.height,c=R(i.sim),h=R(i.dye),v=h[0],m=h[1],a=Math.min(1,s.width/v,s.height/m),n=[],r=(v=Math.max(2,Math.round(v*a)))>>1,u=(m=Math.max(2,Math.round(m*a)))>>1,d=0;d<5;d++)n.push(g(Math.max(1,r),Math.max(1,u),e.RGBA16F,e.RGBA,e.LINEAR)),r>>=1,u>>=1;o.targets={velocity:j(c[0],c[1],e.RG16F,e.RG,e.LINEAR),dye:j(v,m,e.RGBA16F,e.RGBA,e.LINEAR),forward:g(v,m,e.RGBA16F,e.RGBA,e.LINEAR),back:g(v,m,e.RGBA16F,e.RGBA,e.LINEAR),pressure:j(c[0],c[1],e.R16F,e.RED,e.NEAREST),divergence:g(c[0],c[1],e.R16F,e.RED,e.NEAREST),bloom:n}}function R(p){return l>=1?[Math.round(p*l),p]:[p,Math.round(p/l)]}}function X(){var t=Math.max(1,y.clientWidth),i=Math.max(1,y.clientHeight),l=Math.min(window.devicePixelRatio||1,Math.max(.5,f.maxDevicePixelRatio||2)),c=Math.max(1,Math.round(t*l)),h=Math.max(1,Math.round(i*l));s.width===c&&s.height===h||(s.width=c,s.height=h),o.width=t,o.height=i,o.ratio=l,le()}function E(t){t?(e.bindFramebuffer(e.FRAMEBUFFER,t.fbo),e.viewport(0,0,t.width,t.height)):(e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,s.width,s.height)),e.drawArrays(e.TRIANGLES,0,3)}function S(t,i){return e.useProgram(t.program),t.uniforms.uTexel&&e.uniform2f(t.uniforms.uTexel,i[0],i[1]),t.uniforms}function x(t,i){return e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,i.texture),t}function O(t,i,l,c,h,v,m,a,n,r){r===void 0&&(r=v);var u=S(T.splat,t.read.texel);e.uniform1i(u.uTarget,x(0,t.read)),e.uniform1f(u.uAspect,o.width/o.height),e.uniform2f(u.uA,i/o.width,1-l/o.height),e.uniform2f(u.uB,c/o.width,1-h/o.height),e.uniform1f(u.uRadius,v/o.height),e.uniform1f(u.uWide,r/o.height),e.uniform3f(u.uValue,m[0],m[1],m[2]),e.uniform1f(u.uMode,a),e.uniform1f(u.uStrength,n),E(t.write),t.swap()}function ce(t,i){var l=o.targets.velocity;return[t*l.read.width/o.width,-i*l.read.height/o.height]}function de(){return Math.max(.5*f.trailWidth,o.height/o.targets.dye.read.height*.9)}function _e(t,i,l){for(var c=o.targets.velocity,h=o.targets.dye,v=de(),m=Math.random()*Math.PI*2,a=0;a<6;a++){var n=m+a/6*Math.PI*2+.5*(Math.random()-.5),r=Math.cos(n),u=Math.sin(n),d=20+14*Math.random(),R=t+3*r,p=i+3*u,F=t+r*d,b=i+u*d;if(!k){var M=ce(760*Math.cos(n+.6),760*Math.sin(n+.6));O(c,R,p,F,b,18,[M[0],M[1],0],1,.9)}O(h,R,p,F,b,1.1*v,[2.4,2.4,.3],0,1,5*v+6)}O(h,t,i,t+.01,i,2.2*v,[1.8,1.8,.4],0,1,7*v+10),o.active=l}function ve(t){e.uniform3f(t.uColor,o.color[0],o.color[1],o.color[2]),e.uniform3f(t.uSecondary,o.secondary[0],o.secondary[1],o.secondary[2]),e.uniform1f(t.uIntensity,f.intensity),e.uniform1f(t.uHotspot,f.hotspot)}function fe(){e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,s.width,s.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT)}function me(t){if(N=0,H&&K&&!document.hidden){var i=I?Math.min(.03333333333333333,(t-I)/1e3):.016666666666666666;I=t,o.time+=i;var l=Math.min(window.devicePixelRatio||1,Math.max(.5,f.maxDevicePixelRatio||2));for(Math.abs(l-o.ratio)>.01&&X(),le(),(function(){var a,n,r,u,d,R,p,F=f.color+"|"+f.secondaryColor;if(F!==o.colorKey)if(o.colorKey=F,o.color=ae(f.color,[.37,.55,1]),f.secondaryColor)o.secondary=ae(f.secondaryColor,o.color);else{var b=(n=(a=o.color)[0],r=a[1],u=a[2],p=0,(R=(d=Math.max(n,r,u))-Math.min(n,r,u))>0&&(p=d===n?(r-u)/R%6:d===r?(u-n)/R+2:(n-r)/R+4),[(60*p+360)%360,d>0?R/d:0,d]);o.secondary=(function(M,L,z){var P=(M%360+360)%360/60,B=z*L,G=B*(1-Math.abs(P%2-1)),J=z-B,Q=P<1?[B,G,0]:P<2?[G,B,0]:P<3?[0,B,G]:P<4?[0,G,B]:P<5?[G,0,B]:[B,0,G];return[Q[0]+J,Q[1]+J,Q[2]+J]})(b[0]+8,Math.min(1,1.1*b[1]+.05),b[2])}})(),e.bindVertexArray(W),e.disable(e.BLEND),o.ready&&(function(a,n){var r=o.emitter,u=o.pointer,d=o.targets.velocity,R=o.targets.dye;if(r.px=r.x,r.py=r.y,k||f.followSpeed>=1)r.x=u.x,r.y=u.y;else for(var p=10+50*f.followSpeed,F=Math.max(1,Math.ceil(a/.004)),b=a/F,M=0;M<F;M++)r.vx+=(p*p*(u.x-r.x)-2*p*r.vx)*b,r.vy+=(p*p*(u.y-r.y)-2*p*r.vy)*b,r.x+=r.vx*b,r.y+=r.vy*b;var L=r.x-r.px,z=r.y-r.py;if(!(Math.hypot(L,z)<.05)&&f.enabled){var P=de();if(!k){var B=ce(L/Math.max(a,.001),z/Math.max(a,.001));O(d,r.px,r.py,r.x,r.y,4*P+18,[B[0],B[1],0],3,.75*.6)}O(R,r.px,r.py,r.x,r.y,P,[5.6,5.6,.7],2,1,5*P+6),o.active=n}})(i,t);o.bursts.length;){var c=o.bursts.shift();_e(c[0],c[1],t)}(function(a){var n,r=o.targets.velocity,u=o.targets.dye,d=o.targets.pressure,R=o.targets.divergence;if(!k){n=S(T.divergence,r.read.texel),e.uniform1i(n.uVelocity,x(0,r.read)),E(R),n=S(T.scale,d.read.texel),e.uniform1i(n.uSource,x(0,d.read)),e.uniform1f(n.uValue,.8),E(d.write),d.swap(),n=S(T.pressure,d.read.texel),e.uniform1i(n.uDivergence,x(1,R));for(var p=0;p<12;p++)e.uniform1i(n.uPressure,x(0,d.read)),E(d.write),d.swap();n=S(T.gradient,r.read.texel),e.uniform1i(n.uPressure,x(0,d.read)),e.uniform1i(n.uVelocity,x(1,r.read)),E(r.write),r.swap(),n=S(T.advect,r.read.texel),e.uniform2f(n.uVelocityTexel,r.read.texel[0],r.read.texel[1]),e.uniform1i(n.uVelocity,x(0,r.read)),e.uniform1i(n.uSource,x(0,r.read)),e.uniform1f(n.uDt,a);var F=Math.exp(1.2*-a);e.uniform4f(n.uDecay,F,F,1,1),E(r.write),r.swap()}var b=[Math.exp(4.6*-a/(.8*f.linger)),Math.exp(4.6*-a/(.2*f.linger)),Math.exp(4.6*-a/(1.2*f.linger)),1],M=o.targets.forward,L=o.targets.back;if(k)return n=S(T.advect,u.read.texel),e.uniform2f(n.uVelocityTexel,r.read.texel[0],r.read.texel[1]),e.uniform1i(n.uVelocity,x(0,r.read)),e.uniform1i(n.uSource,x(1,u.read)),e.uniform1f(n.uDt,0),e.uniform4f(n.uDecay,b[0],b[1],b[2],b[3]),E(u.write),void u.swap();n=S(T.advect,u.read.texel),e.uniform2f(n.uVelocityTexel,r.read.texel[0],r.read.texel[1]),e.uniform1i(n.uVelocity,x(0,r.read)),e.uniform1i(n.uSource,x(1,u.read)),e.uniform1f(n.uDt,a),e.uniform4f(n.uDecay,1,1,1,1),E(M),e.uniform1i(n.uSource,x(1,M)),e.uniform1f(n.uDt,-a),E(L),n=S(T.maccormack,u.read.texel),e.uniform2f(n.uVelocityTexel,r.read.texel[0],r.read.texel[1]),e.uniform2f(n.uSourceTexel,u.read.texel[0],u.read.texel[1]),e.uniform1i(n.uVelocity,x(0,r.read)),e.uniform1i(n.uSource,x(1,u.read)),e.uniform1i(n.uForward,x(2,M)),e.uniform1i(n.uBack,x(3,L)),e.uniform1f(n.uDt,a),e.uniform4f(n.uDecay,b[0],b[1],b[2],b[3]),E(u.write),u.swap()})(i),(function(){var a,n=o.targets.dye,r=o.targets.bloom;if(f.glow>0){a=S(T.prefilter,r[0].texel),e.uniform1i(a.uDye,x(0,n.read)),e.uniform2f(a.uDyeTexel,n.read.texel[0],n.read.texel[1]),ve(a),E(r[0]),a=S(T.down,r[0].texel);for(var u=1;u<r.length;u++)e.uniform1i(a.uSource,x(0,r[u-1])),e.uniform2f(a.uSourceTexel,r[u-1].texel[0],r[u-1].texel[1]),E(r[u]);e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),a=S(T.up,r[0].texel);for(var d=r.length-1;d>0;d--)e.uniform1i(a.uSource,x(0,r[d])),e.uniform2f(a.uSourceTexel,r[d].texel[0],r[d].texel[1]),E(r[d-1]);e.disable(e.BLEND)}a=S(T.display,[1/s.width,1/s.height]),e.uniform1i(a.uDye,x(0,n.read)),e.uniform1i(a.uBloom,x(1,r[0])),ve(a),e.uniform1f(a.uGlow,f.glow>0?1.4*f.glow/5:0),e.uniform1f(a.uGrain,f.grain),e.uniform1f(a.uTime,o.time),e.uniform1f(a.uLight,f.theme==="light"?1:0),E(null)})();var h,v=t-o.active>1200*f.linger+900,m=Math.hypot(o.emitter.vx,o.emitter.vy)<1;if(v&&m)return(h=o.targets)&&(e.clearColor(0,0,0,0),[].concat(h.velocity.targets(),h.dye.targets(),h.pressure.targets()).forEach(function(a){e.bindFramebuffer(e.FRAMEBUFFER,a.fbo),e.clear(e.COLOR_BUFFER_BIT)})),fe(),y.style.visibility="hidden",void(I=0);N=requestAnimationFrame(me)}}function _(){y.style.visibility="visible";!N&&H&&K&&!document.hidden&&(N=requestAnimationFrame(me))}function se(t){var i=y.getBoundingClientRect(),l=t.clientX-i.left,c=t.clientY-i.top;l>=0&&c>=0&&l<=i.width&&c<=i.height?(o.ready||(o.emitter.x=l,o.emitter.y=c,o.emitter.px=l,o.emitter.py=c,o.emitter.vx=0,o.emitter.vy=0,o.ready=!0),o.pointer.x=l,o.pointer.y=c,o.pointer.inside=!0,_()):o.pointer.inside&&(o.pointer.inside=!1,o.ready=!1,_())}function xe(t){if(f.clickBurst&&f.enabled){var i=y.getBoundingClientRect(),l=t.clientX-i.left,c=t.clientY-i.top;l<0||c<0||l>i.width||c>i.height||(o.bursts.push([l,c]),_())}}function he(){o.pointer.inside=!1,o.ready=!1,_()}function ye(){I=0,_()}}})();
