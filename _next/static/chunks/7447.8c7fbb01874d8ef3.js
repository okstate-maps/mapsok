"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[7447],{49828:(e,t,r)=>{r.r(t),r.d(t,{createEngine:()=>R,placement:()=>w});var o=r(69744),a=r(75068),l=r(2603);let n=["KHR_materials_unlit","KHR_materials_ior","KHR_materials_specular","KHR_mesh_quantization"];async function i(e,t,r){let o=new URL(e,t).href,a=o.startsWith("data:")?await fetch(o):await (0,l.kz)(r,o);if(!a.ok)throw Error(`${o} answered ${a.status}`);return a.arrayBuffer()}let u=new WeakMap,s={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},c={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},f=e=>s[e],d=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);function m(e,t){let r=new Float32Array(16);for(let o=0;o<4;o++)for(let a=0;a<4;a++){let l=0;for(let r=0;r<4;r++)l+=e[4*r+a]*t[4*o+r];r[4*o+a]=l}return r}function v([e,t,r],[o,a,l,n],[i,u,s]){let c=o+o,f=a+a,d=l+l,m=o*c,h=o*f,p=o*d,g=a*f,x=a*d,b=l*d,T=n*c,E=n*f,w=n*d;return new Float32Array([(1-(g+b))*i,(h+w)*i,(p-E)*i,0,(h-w)*u,(1-(m+b))*u,(x+T)*u,0,(p+E)*s,(x-T)*s,(1-(m+g))*s,0,e,t,r,1])}let h=e=>v(e,[0,0,0,1],[1,1,1]),p=e=>v([0,0,0],[0,0,0,1],e),g={POSITION:0,NORMAL:1,TEXCOORD_0:2,COLOR_0:3},x=["uBaseTexture","uMetalRoughTexture","uNormalTexture","uOcclusionTexture","uEmissiveTexture"],b=`#version 300 es
layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aColor;
uniform mat4 uModel;
uniform mat4 uViewProjection;
uniform mat3 uNormalMatrix;
out vec3 vWorld;
out vec3 vNormal;
out vec2 vUv;
out vec4 vColor;
void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorld = world.xyz;
  vNormal = uNormalMatrix * aNormal;
  vUv = aUv;
  vColor = aColor;
  gl_Position = uViewProjection * world;
}`,T=`#version 300 es
precision highp float;
in vec3 vWorld;
in vec3 vNormal;
in vec2 vUv;
in vec4 vColor;
uniform vec3 uCamera;
uniform vec4 uBaseColor;
uniform vec3 uSpecular;
uniform float uMetallic;
uniform float uRoughness;
uniform float uNormalScale;
uniform float uOcclusionStrength;
uniform vec3 uEmissive;
uniform float uAlphaCutoff;
uniform int uFlags;
uniform sampler2D uBaseTexture;
uniform sampler2D uMetalRoughTexture;
uniform sampler2D uNormalTexture;
uniform sampler2D uOcclusionTexture;
uniform sampler2D uEmissiveTexture;
out vec4 outColor;

const float PI = 3.14159265;
const float LAMP = 3.0;
// The room: a sky and a ground for the light all around, and three lights in it.
const vec3 SKY = vec3(0.73);
const vec3 GROUND = vec3(0.58);
const vec3 LIGHTS[3] = vec3[3](
  normalize(vec3(0.3, 0.7, 0.9)),
  normalize(vec3(-0.8, 0.35, 0.5)),
  normalize(vec3(0.2, 0.4, -1.0))
);
const vec3 RADIANCE[3] = vec3[3](vec3(1.2), vec3(0.3), vec3(0.4));

vec3 room(vec3 direction) {
  return mix(GROUND, SKY, direction.y * 0.5 + 0.5);
}

// What a surface reflects of the room: its sky and ground, and its lamps, soft panels a
// glossy surface mirrors and a rough one only glows with.
const vec3 LAMPS[3] = vec3[3](
  normalize(vec3(0.0, 1.0, 0.3)),
  normalize(vec3(-1.0, 0.5, 0.4)),
  normalize(vec3(1.0, 0.35, -0.3))
);
vec3 reflected(vec3 direction, float roughness) {
  vec3 color = room(direction);
  float spread = mix(0.04, 0.9, roughness);
  for (int i = 0; i < 3; i++) {
    float c = dot(direction, LAMPS[i]);
    color += vec3(LAMP) * smoothstep(1.0 - spread, 1.0 - spread * 0.35, c) * (1.0 - 0.85 * roughness);
  }
  return color;
}

// A normal map's normal, in the frame its texture coordinates make (no tangents read).
vec3 mapped(vec3 n) {
  vec3 tangentNormal = texture(uNormalTexture, vUv).xyz * 2.0 - 1.0;
  tangentNormal.xy *= vec2(uNormalScale, -uNormalScale);
  vec3 dp1 = dFdx(vWorld);
  vec3 dp2 = dFdy(vWorld);
  vec2 duv1 = dFdx(vUv);
  vec2 duv2 = dFdy(vUv);
  vec3 dp2perp = cross(dp2, n);
  vec3 dp1perp = cross(n, dp1);
  vec3 t = dp2perp * duv1.x + dp1perp * duv2.x;
  vec3 b = dp2perp * duv1.y + dp1perp * duv2.y;
  float scale = inversesqrt(max(dot(t, t), dot(b, b)) + 1e-12);
  return normalize(mat3(t * scale, b * scale, n) * tangentNormal);
}

vec3 neutral(vec3 color) {
  const float start = 0.8 - 0.04;
  const float desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < start) return color;
  float d = 1.0 - start;
  float newPeak = 1.0 - d * d / (peak + d - start);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
  return mix(color, vec3(newPeak), g);
}

vec3 srgb(vec3 linear) {
  return mix(
    linear * 12.92,
    1.055 * pow(linear, vec3(1.0 / 2.4)) - 0.055,
    step(0.0031308, linear)
  );
}

void main() {
  vec4 base = uBaseColor * texture(uBaseTexture, vUv) * vColor;
  if ((uFlags & 8) != 0 && base.a < uAlphaCutoff) discard;
  if ((uFlags & 4) != 0) {
    outColor = vec4(srgb(base.rgb) * base.a, base.a);
    return;
  }
  // No normals given: the face's own, as glTF asks.
  vec3 n = (uFlags & 1) != 0
    ? normalize(vNormal)
    : normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (!gl_FrontFacing) n = -n;
  if ((uFlags & 2) != 0) n = mapped(n);
  vec3 v = normalize(uCamera - vWorld);
  vec4 metalRough = texture(uMetalRoughTexture, vUv);
  float roughness = clamp(uRoughness * metalRough.g, 0.045, 1.0);
  float metallic = clamp(uMetallic * metalRough.b, 0.0, 1.0);
  vec3 diffuse = base.rgb * (1.0 - metallic);
  vec3 f0 = mix(uSpecular, base.rgb, metallic);
  float a = roughness * roughness;
  float nv = clamp(dot(n, v), 1e-4, 1.0);
  vec3 color = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    vec3 l = LIGHTS[i];
    float nl = clamp(dot(n, l), 0.0, 1.0);
    if (nl <= 0.0) continue;
    vec3 h = normalize(l + v);
    float nh = clamp(dot(n, h), 0.0, 1.0);
    float vh = clamp(dot(v, h), 0.0, 1.0);
    float a2 = a * a;
    float dd = nh * nh * (a2 - 1.0) + 1.0;
    float distribution = a2 / (PI * dd * dd);
    float viewed = nl * sqrt(nv * nv * (1.0 - a2) + a2);
    float lit = nv * sqrt(nl * nl * (1.0 - a2) + a2);
    float visibility = 0.5 / (viewed + lit + 1e-5);
    vec3 fresnel = f0 + (1.0 - f0) * pow(1.0 - vh, 5.0);
    vec3 specular = fresnel * distribution * visibility;
    color += ((1.0 - fresnel) * diffuse + PI * specular) * RADIANCE[i] * nl;
  }
  // The room's light all around: diffuse, and what a rough or smooth surface reflects of it.
  vec4 c0 = vec4(-1.0, -0.0275, -0.572, 0.022);
  vec4 c1 = vec4(1.0, 0.0425, 1.04, -0.04);
  vec4 r = roughness * c0 + c1;
  float a004 = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
  vec2 ab = vec2(-1.04, 1.04) * a004 + r.zw;
  float occlusion = mix(1.0, texture(uOcclusionTexture, vUv).r, uOcclusionStrength);
  color += (diffuse * room(n) + (f0 * ab.x + ab.y) * reflected(reflect(-v, n), roughness)) * occlusion;
  color += uEmissive * texture(uEmissiveTexture, vUv).rgb;
  outColor = vec4(srgb(neutral(color)) * base.a, base.a);
}`,E=new Set([9984,9985,9986,9987]);function w({position:e,transforms:t}){let r=d();for(let{type:e,x:o,y:a,z:l}of t){let t="scale"===e?p([o,a,l]):"translate"===e?h([o,a,l]):function([e,t,r]){let o=(e,t)=>{let r=t*Math.PI/180,o=Math.cos(r),a=Math.sin(r),l=d(),[n,i]=0===e?[1,2]:1===e?[2,0]:[0,1];return l[4*n+n]=o,l[4*n+i]=a,l[4*i+n]=-a,l[4*i+i]=o,l};return m(o(2,r),m(o(1,t),o(0,e)))}([o,a,l]);r=m(t,r)}return m(h(e),r)}function R(e,{onLost:t}){let r,s,d,h,p,A,y,_=document.createElement("canvas");_.className="clover-canvas-surface",_.setAttribute("aria-hidden","true"),_.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";let M=_.getContext("webgl2",{antialias:!0,alpha:!0});if(!M)throw Error("This browser cannot draw 3D: it offers no WebGL2.");let N=e=>{e.preventDefault(),t()};_.addEventListener("webglcontextlost",N),e.prepend(_);let S=(r=function(e){let t=e.createProgram();for(let[r,o]of[[e.VERTEX_SHADER,b],[e.FRAGMENT_SHADER,T]]){let a=e.createShader(r);e.shaderSource(a,o),e.compileShader(a),e.attachShader(t,a),e.deleteShader(a)}if(e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw Error(`The 3D view's shaders would not build: ${e.getProgramInfoLog(t)}`);return t}(M),s=Object.fromEntries(["uModel","uViewProjection","uNormalMatrix","uCamera","uBaseColor","uSpecular","uMetallic","uRoughness","uNormalScale","uOcclusionStrength","uEmissive","uAlphaCutoff","uFlags",...x].map(e=>[e,M.getUniformLocation(r,e)])),M.useProgram(r),x.forEach((e,t)=>M.uniform1i(s[e],t)),d=[],h=[],p=[],A={min:[1/0,1/0,1/0],max:[-1/0,-1/0,-1/0]},y=M.createTexture(),M.bindTexture(M.TEXTURE_2D,y),M.texImage2D(M.TEXTURE_2D,0,M.RGBA8,1,1,0,M.RGBA,M.UNSIGNED_BYTE,new Uint8Array([255,255,255,255])),M.texParameteri(M.TEXTURE_2D,M.TEXTURE_MIN_FILTER,M.NEAREST),h.push(y),M.vertexAttrib4f(g.COLOR_0,1,1,1,1),{add:function(e,t){var r;let{json:o}=e,a=new Map,l=new Map,n=new Map,i=(t,r)=>{let l=`${t}|${r}`,n=a.get(l);if(!n){let i=o.bufferViews[t];n=M.createBuffer(),M.bindBuffer(r,n),M.bufferData(r,new Uint8Array(e.buffers[i.buffer],i.byteOffset??0,i.byteLength),M.STATIC_DRAW),a.set(l,n),d.push(n)}return n},u=(t,r)=>{var a,n;let i=t?null==(a=o.textures)?void 0:a[t.index]:void 0,u=(null==i?void 0:i.source)!==void 0?e.images[i.source]:null;if(!t||!u)return null;let s=`${t.index}|${r}`,c=l.get(s);if(!c){c=M.createTexture(),M.bindTexture(M.TEXTURE_2D,c),M.pixelStorei(M.UNPACK_COLORSPACE_CONVERSION_WEBGL,M.NONE),M.texImage2D(M.TEXTURE_2D,0,r?M.SRGB8_ALPHA8:M.RGBA8,M.RGBA,M.UNSIGNED_BYTE,u);let e=(null==i?void 0:i.sampler)!==void 0?null==(n=o.samplers)?void 0:n[i.sampler]:void 0,t=(null==e?void 0:e.minFilter)??M.LINEAR_MIPMAP_LINEAR;M.texParameteri(M.TEXTURE_2D,M.TEXTURE_MIN_FILTER,t),M.texParameteri(M.TEXTURE_2D,M.TEXTURE_MAG_FILTER,(null==e?void 0:e.magFilter)??9729),M.texParameteri(M.TEXTURE_2D,M.TEXTURE_WRAP_S,(null==e?void 0:e.wrapS)??10497),M.texParameteri(M.TEXTURE_2D,M.TEXTURE_WRAP_T,(null==e?void 0:e.wrapT)??10497),E.has(t)&&M.generateMipmap(M.TEXTURE_2D),l.set(s,c),h.push(c)}return c},s=e=>{var t,r,a,l,i,s;let c=e??-1,f=n.get(c);if(f)return f;let d=void 0!==e?(null==(t=o.materials)?void 0:t[e])??{}:{},m=d.pbrMetallicRoughness??{},v=u(d.normalTexture,!1),h=Number((null==(a=null==(r=d.extensions)?void 0:r.KHR_materials_ior)?void 0:a.ior)??1.5),p=null==(l=d.extensions)?void 0:l.KHR_materials_specular,g=((h-1)/(h+1))**2;return f={base:m.baseColorFactor??[1,1,1,1],specular:((null==p?void 0:p.specularColorFactor)??[1,1,1]).map(e=>Math.min(g*e,1)*((null==p?void 0:p.specularFactor)??1)),metallic:m.metallicFactor??1,roughness:m.roughnessFactor??1,normalScale:(null==(i=d.normalTexture)?void 0:i.scale)??1,occlusion:d.occlusionTexture?d.occlusionTexture.strength??1:0,emissive:d.emissiveFactor??[0,0,0],cutoff:d.alphaCutoff??.5,flags:2*!!v|4*(null==(s=d.extensions)?!!void 0:!!s.KHR_materials_unlit)|8*("MASK"===d.alphaMode),doubleSided:!!d.doubleSided,blend:"BLEND"===d.alphaMode,textures:[u(m.baseColorTexture,!0),u(m.metallicRoughnessTexture,!1),v,u(d.occlusionTexture,!1),u(d.emissiveTexture,!0)]},n.set(c,f),f},x=(r,a)=>{var l,n,u,d,h;let b=null==(l=o.nodes)?void 0:l[r];if(!b)return;let T=m(a,b.matrix?new Float32Array(b.matrix):v(b.translation??[0,0,0],b.rotation??[0,0,0,1],b.scale??[1,1,1])),E=void 0!==b.mesh?null==(n=o.meshes)?void 0:n[b.mesh]:void 0;for(let r of(null==E?void 0:E.primitives)??[]){let a=r.attributes.POSITION;if(void 0===a)continue;let l=M.createVertexArray();M.bindVertexArray(l);let n=0;for(let[e,t]of Object.entries(g)){let a=r.attributes[e],l=void 0!==a?null==(u=o.accessors)?void 0:u[a]:void 0;if(!l||void 0===l.bufferView||l.sparse)continue;let s=o.bufferViews[l.bufferView];M.bindBuffer(M.ARRAY_BUFFER,i(l.bufferView,M.ARRAY_BUFFER)),M.enableVertexAttribArray(t),M.vertexAttribPointer(t,f(l.type),l.componentType,!!l.normalized,s.byteStride??0,l.byteOffset??0),"NORMAL"===e&&(n|=1)}let v=void 0!==r.indices?null==(d=o.accessors)?void 0:d[r.indices]:void 0;(null==v?void 0:v.bufferView)!==void 0&&M.bindBuffer(M.ELEMENT_ARRAY_BUFFER,i(v.bufferView,M.ELEMENT_ARRAY_BUFFER)),M.bindVertexArray(null);let x=m(t,T),b=s(r.material);p.push({vao:l,mode:r.mode??M.TRIANGLES,count:v?v.count:o.accessors[a].count,...(null==v?void 0:v.bufferView)!==void 0?{index:{type:v.componentType,offset:v.byteOffset??0}}:{},model:x,normal:function(e){let[t,r,o,,a,l,n,,i,u,s]=e,c=l*s-n*u,f=n*i-a*s,d=a*u-l*i,m=t*c+r*f+o*d||1;return new Float32Array([c/m,f/m,d/m,(o*u-r*s)/m,(t*s-o*i)/m,(r*i-t*u)/m,(r*n-o*l)/m,(o*a-t*n)/m,(t*l-r*a)/m])}(x),mirrored:0>(h=x)[0]*(h[5]*h[10]-h[6]*h[9])-h[4]*(h[1]*h[10]-h[2]*h[9])+h[8]*(h[1]*h[6]-h[2]*h[5]),material:{...b,flags:b.flags|n}}),function(e,t,r,o){let a,l=t.json.accessors[r];if(function(e){for(let t=0;t<3;t++){let r=0;for(let o=0;o<3;o++)Math.abs(e[4*t+o])>1e-6&&r++;if(r>1)return!1}return!0}(o)&&l.min&&l.max&&!l.normalized){let[e,t]=[l.min,l.max];a=Array.from({length:8},(r,o)=>[1&o?t[0]:e[0],2&o?t[1]:e[1],4&o?t[2]:e[2]]).flat()}else a=function(e,t){let r=e.json.accessors[t],o=f(r.type),a=new Float32Array(r.count*o);if(void 0===r.bufferView)return a;let l=e.json.bufferViews[r.bufferView],n=c[r.componentType],i=l.byteStride||n*o,u=new DataView(e.buffers[l.buffer],(l.byteOffset??0)+(r.byteOffset??0)),s={5120:e=>u.getInt8(e),5121:e=>u.getUint8(e),5122:e=>u.getInt16(e,!0),5123:e=>u.getUint16(e,!0),5125:e=>u.getUint32(e,!0),5126:e=>u.getFloat32(e,!0)}[r.componentType]??(()=>0),d=r.normalized?({5120:127,5121:255,5122:32767,5123:65535})[r.componentType]:void 0;for(let e=0;e<r.count;e++)for(let t=0;t<o;t++){let r=s(e*i+t*n);a[e*o+t]=d?Math.max(r/d,-1):r}return a}(t,r);for(let t=0;t+2<a.length;t+=3){let r=a[t],l=a[t+1],n=a[t+2];for(let t=0;t<3;t++){let a=o[t]*r+o[4+t]*l+o[8+t]*n+o[12+t];a<e.min[t]&&(e.min[t]=a),a>e.max[t]&&(e.max[t]=a)}}}(A,e,a,x)}for(let e of b.children??[])x(e,T)},b=null==(r=o.scenes)?void 0:r[o.scene??0],T=(null==b?void 0:b.nodes)??(o.nodes??[]).map((e,t)=>t).filter(e=>!o.nodes.some(t=>{var r;return null==(r=t.children)?void 0:r.includes(e)})),w=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);T.forEach(e=>x(e,w)),p.sort((e,t)=>Number(e.material.blend)-Number(t.material.blend))},bounds:()=>p.length?A:null,draw:function(e,t,o,a){for(let l of(M.viewport(0,0,o,a),M.clearColor(0,0,0,0),M.clear(M.COLOR_BUFFER_BIT|M.DEPTH_BUFFER_BIT),M.enable(M.DEPTH_TEST),M.useProgram(r),M.uniformMatrix4fv(s.uViewProjection,!1,e),M.uniform3fv(s.uCamera,t),p)){let{material:e}=l;e.doubleSided?M.disable(M.CULL_FACE):M.enable(M.CULL_FACE),M.frontFace(l.mirrored?M.CW:M.CCW),e.blend?(M.enable(M.BLEND),M.blendFunc(M.ONE,M.ONE_MINUS_SRC_ALPHA),M.depthMask(!1)):(M.disable(M.BLEND),M.depthMask(!0)),e.textures.forEach((e,t)=>{M.activeTexture(M.TEXTURE0+t),M.bindTexture(M.TEXTURE_2D,e??y)}),M.uniformMatrix4fv(s.uModel,!1,l.model),M.uniformMatrix3fv(s.uNormalMatrix,!1,l.normal),M.uniform4fv(s.uBaseColor,e.base),M.uniform3fv(s.uSpecular,e.specular),M.uniform1f(s.uMetallic,e.metallic),M.uniform1f(s.uRoughness,e.roughness),M.uniform1f(s.uNormalScale,e.normalScale),M.uniform1f(s.uOcclusionStrength,e.occlusion),M.uniform3fv(s.uEmissive,e.emissive),M.uniform1f(s.uAlphaCutoff,e.cutoff),M.uniform1i(s.uFlags,e.flags),M.bindVertexArray(l.vao),l.index?M.drawElements(l.mode,l.count,l.index.type,l.index.offset):M.drawArrays(l.mode,0,l.count)}M.bindVertexArray(null),M.depthMask(!0)},dispose(){p.forEach(e=>M.deleteVertexArray(e.vao)),d.forEach(e=>M.deleteBuffer(e)),h.forEach(e=>M.deleteTexture(e)),M.deleteProgram(r),p.length=0}}),U={center:[0,0,0],radius:1},C=!1,F=()=>{let t=Math.min(globalThis.devicePixelRatio||1,2),r=Math.round(e.clientWidth*t),o=Math.round(e.clientHeight*t);r&&o&&(_.width=r,_.height=o)};return F(),{async load(e,t){let r=e.filter(o.HA);if(!r.length){let t=[...new Set(e.map(e=>e.format??e.src))];throw Error(e.length?`Clover draws glTF models (${o.ZO.join(", ")}), not ${t.join(", ")}.`:"The Scene paints no model.")}let a=M.getParameter(M.MAX_TEXTURE_SIZE),s=await Promise.all(r.map(e=>{var r;let o,s,c,f;return r=e.src,o=(null==t?void 0:t.fetch)??globalThis.fetch,s=u.get(o)??new Map,u.set(o,s),c=`${(0,l.lq)(t)} ${a??""} ${r}`,(f=s.get(c))||(f=(async function(e,t,r){let o=await i(e,location.href,t),{json:a,bin:l}=0x46546c67===new DataView(o).getUint32(0,!0)?function(e){let t,r,o=new DataView(e);if(0x46546c67!==o.getUint32(0,!0))throw Error("This is not a GLB.");if(2!==o.getUint32(4,!0))throw Error("Only glTF 2.0 is drawn.");let a=Math.min(o.getUint32(8,!0),e.byteLength);for(let l=12;l+8<=a;){let a=o.getUint32(l,!0),n=o.getUint32(l+4,!0),i=l+8;0x4e4f534a===n?t=JSON.parse(new TextDecoder().decode(new Uint8Array(e,i,a))):5130562===n&&(r=e.slice(i,i+a)),l=i+a}if(!t)throw Error("The GLB has no JSON chunk.");return{json:t,bin:r}}(o):{json:JSON.parse(new TextDecoder().decode(o))},u=(a.extensionsRequired??[]).filter(e=>!n.includes(e));if(u.length)throw Error(`Clover's renderer cannot draw this model: it requires ${u.join(", ")}.`);let s=await Promise.all((a.buffers??[]).map((r,o)=>{if(void 0!==r.uri)return i(r.uri,e,t);if(0===o&&l)return l;throw Error("A buffer of the model has no data.")})),c=await Promise.all((a.images??[]).map(async o=>{try{let l;if(void 0!==o.bufferView){let e=a.bufferViews[o.bufferView];l=new Blob([new Uint8Array(s[e.buffer],e.byteOffset??0,e.byteLength)],{type:o.mimeType})}else{if(void 0===o.uri)return null;l=new Blob([await i(o.uri,e,t)],{type:o.mimeType})}let n={premultiplyAlpha:"none",colorSpaceConversion:"none"};return await async function(e,t,r){let o=Math.max(e.width,e.height);if(!t||o<=t)return e;let a=t/o,l=await createImageBitmap(e,{...r,resizeWidth:Math.max(1,Math.floor(e.width*a)),resizeHeight:Math.max(1,Math.floor(e.height*a)),resizeQuality:"high"});return e.close(),l}(await createImageBitmap(l,n),r,n)}catch{return null}}));return{json:a,buffers:s,images:c}})(r,t,a).finally(()=>s.delete(c)),s.set(c,f)),f}));if(C)return U;s.forEach((e,t)=>S.add(e,w(r[t])));let c=S.bounds();return c&&(U={center:c.min.map((e,t)=>(e+c.max[t])/2),radius:Math.hypot(...c.max.map((e,t)=>e-c.min[t]))/2||1}),U},draw(e){var t,r,o;let l,n,i,u,s,c,f,d;if(C||!_.width||!_.height)return;let v=(0,a.fr)(e,U.center),h=Math.max(U.radius/1e3,e.distance-2*U.radius),p=e.distance+4*U.radius,g=(t=a.tT*Math.PI/180,r=_.width/_.height,l=1/Math.tan(t/2),n=1/(h-p),new Float32Array([l/r,0,0,0,0,l,0,0,0,0,(p+h)*n,-1,0,0,2*p*h*n,0]));S.draw(m(g,(o=U.center,i=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},u=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],s=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],c=i([v[0]-o[0],v[1]-o[1],v[2]-o[2]]),f=i(u([0,1,0],c)),d=u(c,f),new Float32Array([f[0],d[0],c[0],0,f[1],d[1],c[1],0,f[2],d[2],c[2],0,-s(f,v),-s(d,v),-s(c,v),1]))),v,_.width,_.height)},resize:F,dispose(){var e;C||(C=!0,_.removeEventListener("webglcontextlost",N),S.dispose(),null==(e=M.getExtension("WEBGL_lose_context"))||e.loseContext(),_.remove())}}}}}]);