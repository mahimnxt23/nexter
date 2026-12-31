import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
// A living sea for rooms that look into water: light patterns, surface seen from below, a sandbar shark and small fish. All of it runs from one clock
export const LEVEL = 5.4; // height of the water above the channel floor, in metres
const SUN = new THREE.Vector3(.3, -1, -.2).normalize();
export const U = { t: { value: 0 }, cau: { value: null }, sunD: { value: SUN }, eye: { value: new THREE.Vector3() }, sa: { value: [new THREE.Vector3(), new THREE.Vector3()] }, sb: { value: [new THREE.Vector3(), new THREE.Vector3()] }, far: { value: 0 }, grit: { value: null }, night: { value: 0 }, lit: { value: 1 }, indoor: { value: 0 } };

export const NOISE = `
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 TURN=mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60);
float f3(vec3 p){p=TURN*p;float a=n3(p)*.55;p=TURN*p*2.07+3.1;a+=n3(p)*.29;p=TURN*p*2.07+4.6;return a+n3(p)*.16;}`;
// ---------- The loop
// The channel is a closed loop round the house: two pairs of straight sides joined by round corners. d runs along its middle from the tunnel (0), side is metres to the right (away from the house)
export const LOOP = { ax: 7, az: 5, r: 9, half: 4.5 }; const { ax: AX, az: AZ, r: CR } = LOOP, Q1 = Math.PI / 2 * CR, HALF = 2 * AX + 2 * AZ + 2 * Q1; export const ROUND = HALF * 2;
export function ring(d, side = 0, p = new THREE.Vector3(), t = new THREE.Vector3()) {
  d = ((d + AX) % ROUND + ROUND) % ROUND; const f = d >= HALF ? -1 : 1; d %= HALF; let a, x, z, u, w;
  if (d < 2 * AX) { x = d - AX; z = AZ + CR; u = 1; w = 0; } else if ((d -= 2 * AX) < Q1) { a = d / CR; u = Math.cos(a); w = -Math.sin(a); x = AX - CR * w; z = AZ + CR * u; } else if ((d -= Q1) < 2 * AZ) { x = AX + CR; z = AZ - d; u = 0; w = -1; } else { a = (d - 2 * AZ) / CR; u = -Math.sin(a); w = -Math.cos(a); x = AX - CR * w; z = -AZ + CR * u; }
  t.set(f * u, 0, f * w); p.set(f * x - t.z * side, 0, f * z + t.x * side - AZ - CR); return p;
}
const RING = `void ring(float d,float side,out vec3 p,out vec3 t){const float X=${AX.toFixed(1)},Z=${AZ.toFixed(1)},R=${CR.toFixed(1)},Q=${Q1.toFixed(5)},F=${HALF.toFixed(5)};d=mod(d+X,F*2.);float f=d>=F?-1.:1.;d=mod(d,F);vec2 q,u;if(d<2.*X){q=vec2(d-X,Z+R);u=vec2(1.,0.);}else if(d<2.*X+Q){float a=(d-2.*X)/R;u=vec2(cos(a),-sin(a));q=vec2(X-R*u.y,Z+R*u.x);}else if(d<2.*X+Q+2.*Z){q=vec2(X+R,Z-(d-2.*X-Q));u=vec2(0.,-1.);}else{float a=(d-2.*X-Q-2.*Z)/R;u=vec2(-sin(a),-cos(a));q=vec2(X-R*u.y,-Z+R*u.x);}u*=f;q*=f;t=vec3(u.x,0.,u.y);p=vec3(q.x-u.y*side,0.,q.y+u.x*side-Z-R);}`;

// Lamps stand in both walls of the channel, LAMPS on each side
const LAMPS = 14, ALONG = `float alongOf(vec2 p){const float X=${AX.toFixed(1)},Z=${AZ.toFixed(1)},R=${CR.toFixed(1)},Q=${Q1.toFixed(5)};vec2 q=p+vec2(0.,Z+R),a=abs(q);if(a.x<=X)return q.y>0.?q.x:2.*X+2.*Q+2.*Z-q.x;if(a.y<=Z)return q.x>0.?X+Q+(Z-q.y):-X-Q-(Z-q.y);vec2 e=vec2(a.x-X,a.y-Z);float g=atan(e.x,e.y)*R;if(q.y>0.)return q.x>0.?X+g:-X-g;float m=X+2.*Q+2.*Z-g;return q.x>0.?m:-m;}`;
export const WATER = `
uniform float t,far,night,lit,indoor;uniform sampler2D cau,grit;uniform vec3 sunD,eye,sa[2],sb[2];const float H=${LEVEL.toFixed(2)};
${RING}
${ALONG}
vec3 haze(vec3 d){float u=d.y;vec3 c=mix(vec3(.004,.050,.068),vec3(.010,.140,.175),smoothstep(-.8,.05,u));c=mix(c,vec3(.045,.36,.42),pow(max(u,0.),1.3));return mix(c,vec3(.002,.030,.045)*(1.+.8*max(-u,0.)),night);}
float caus(vec3 p){vec2 q=(p-sunD*((H-p.y)/-sunD.y)).xz;return texture2D(cau,q/3.4).r;}
float shade1(vec3 p,vec3 A,vec3 B){vec3 a=A+sunD*((p.y-A.y)/sunD.y),b=B+sunD*((p.y-B.y)/sunD.y);vec2 ab=b.xz-a.xz,ap=p.xz-a.xz;float k=clamp(dot(ap,ab)/dot(ab,ab),0.,1.),d=length(ap-ab*k),w=.19*sin(3.14159*min(1.,.12+k*.9))+.02,dep=max(0.,mix(A.y,B.y,k)-p.y);return 1.-.62*smoothstep(w+.05+.05*dep,w*.4-.03*dep,d)*step(.05,dep);}
float shade(vec3 p){return shade1(p,sa[0],sb[0])*shade1(p,sa[1],sb[1]);}
vec3 lamps(vec3 p,vec3 n){if(night<.01||lit<.5)return vec3(0.);float k=${(ROUND/LAMPS).toFixed(4)},i=floor(alongOf(p.xz)/k+.5)*k;vec3 s=vec3(0.),q,u;for(float j=-1.;j<=1.;j+=2.){ring(i,j*4.25,q,u);q.y=2.5;vec3 L=q-p;float r=length(L),w=1.-min(1.,r/7.);s+=vec3(.42,.92,1.)*exp(-r*vec3(.32,.08,.06))*w*w*(.35+.65*max(dot(n,L/r),0.))*5.5/(1.+r*r*.8);}return s*night;}
vec3 lightAt(vec3 p,vec3 n,float self){float dep=max(0.,H-p.y);vec3 att=exp(-dep*vec3(.24,.05,.045));float s=max(dot(n,-sunD),0.),sh=self>.5?1.:shade(p);
 vec3 sun=vec3(1.,.97,.88)*att*s*(.30+2.3*caus(p))*sh;vec3 amb=mix(vec3(.03,.13,.14),vec3(.24,.62,.64),pow(max(n.y*.5+.5,0.),1.4))*mix(.75,1.,sh);return (sun*1.75+amb*.78*exp(-dep*.06))*mix(1.,.025,night)+lamps(p,n)+night*self*vec3(.10,.24,.27)*(.35+.65*max(dot(n,normalize(eye-p)),0.));}
float dryOf(vec3 d){return indoor>.5?(-4.5-eye.z)/max(d.z,.02):0.;} // metres of dry room before the water starts, seen from the lounge
vec3 through(vec3 c,vec3 p){vec3 d=p-eye;float l=length(d);d/=max(l,1e-4);l=max(0.,l-dryOf(d));return c*exp(-l*vec3(.17,.060,.052))+haze(d)*(1.-exp(-l*vec3(.11,.075,.072)));}
`;

// Things under water as they look from the air: lit through the surface, tinted by the water on the way down and up again, and a little closer than they are
export const ABOVE = `
#ifdef ABOVE
uniform float rvR;uniform vec3 rvC,sunT,sunC,skyC;
vec3 over(vec3 c,vec3 N,vec3 p,float self){vec3 at=p+vec3(0.,-6.,14.),V=normalize(cameraPosition-at);if(distance(at,rvC)>rvR)discard;float dep=max(0.,H-p.y),path=dep/max(V.y*.55+.45,.3);const vec3 A=vec3(.21,.036,.028);
 vec3 L=normalize(mix(sunT,vec3(0.,1.,0.),step(.001,dep)*.55));vec3 l=(sunC*max(dot(N,L),0.)*mix(1.,.42+1.5*caus(p),step(.05,dep))*(self>.5?1.:shade(p))+skyC*(.55+.45*N.y))*exp(-dep*A)+lamps(p,N)*.9;
 return c*l*exp(-path*A)+(vec3(.008,.25,.34)*(sunC*max(sunT.y,0.)*.30+skyC*.75)+vec3(.02,.30,.36)*night*.16)*(1.-exp(-path*vec3(.115,.070,.062)));}
#endif
`;
// ---------- Light patterns: a tile of wandering bright lines, drawn once per frame and used by everything under water
export function caustics() {
  const rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, format: THREE.RedFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false });
  const m = new THREE.ShaderMaterial({ uniforms: { t: U.t }, depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
uniform float t;varying vec2 v;const vec3 W[20]=vec3[20](vec3(2.,0.,4.13),vec3(0.,-2.,1.84),vec3(-1.,-2.,0.6),vec3(0.,3.,2.48),vec3(-3.,2.,4.23),vec3(-3.,-2.,0.97),vec3(2.,4.,1.68),vec3(-3.,-4.,2.23),vec3(5.,1.,5.76),vec3(-3.,5.,0.55),vec3(-5.,2.,5.93),vec3(-4.,-5.,1.45),vec3(-6.,2.,1.69),vec3(6.,3.,3.18),vec3(-7.,-2.,5.09),vec3(-3.,7.,1.49),vec3(-4.,-8.,4.03),vec3(5.,7.,4.91),vec3(9.,-3.,5.19),vec3(1.,10.,5.73));
// The surface is a sum of ripples that repeats at the edges. Where they bend the light together, the floor is bright
void wave(vec2 p,out vec2 g,out vec3 h){g=vec2(0.);h=vec3(0.);for(int i=0;i<20;i++){vec2 k=W[i].xy*6.2831853;float q=length(W[i].xy),a=.0300/pow(q,2.05),f=dot(k,p)+W[i].z+t*1.15*sqrt(q)*(i%2==0?1.:-1.),s=sin(f)*a,c=cos(f)*a;g+=k*c;h-=vec3(k.x*k.x,k.y*k.y,k.x*k.y)*s;}}
void main(){vec2 g,p=v;vec3 h;const float D=.115;for(int i=0;i<3;i++){wave(p,g,h);p=v-D*g;}wave(p,g,h);float d=(1.+D*h.x)*(1.+D*h.y)-D*D*h.z*h.z;gl_FragColor=vec4(min(.30/(abs(d)+.10),2.4),0.,0.,1.);}` });
  const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), c = new THREE.Camera(); q.frustumCulled = false; s.add(q); U.cau.value = rt.texture;
  return Object.assign((r) => { r.setRenderTarget(rt); r.render(s, c); r.setRenderTarget(null); }, { ready: (r) => { const old = r.getRenderTarget(); r.setRenderTarget(rt); const p = r.compileAsync(s, c); r.setRenderTarget(old); return p; } });
}

// The mouth: how far a point of the underside belongs to the lower jaw. The narrow band where this rises stretches into the inside of the mouth when it opens
const JAW = 'float mline(float z){return .056+.041*pow(z/.041,2.);}float jaw(vec3 b){float s=-b.x,z=abs(b.z);return smoothstep(-.0032,.0032,s-mline(z))*smoothstep(.047,.040,z)*smoothstep(.150,.110,s)*smoothstep(.002,-.008,b.y);}';
// ---------- The shark. Lengths are parts of its total length; x runs from the nose (0) back to the tail (-1)
const curve = (pts) => { const n = pts.length, m = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return p.map((_, k) => (b[k] - a[k]) / (b[0] - a[0] || 1)); });
  return (s) => { let i = 0; while (i < n - 2 && s > pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1], w = b[0] - a[0], u = Math.min(1, Math.max(0, (s - a[0]) / w)), u2 = u * u, u3 = u2 * u; return a.map((_, k) => (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * w * m[i][k] + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * w * m[i + 1][k]); }; };
// station: [along, top, bottom, half width]
const SHARK = [[0, .002, -.002, .003], [.004, .0095, -.008, .018], [.014, .0175, -.0135, .0315], [.035, .028, -.019, .0435], [.07, .0395, -.027, .0535], [.11, .051, -.037, .0605], [.16, .064, -.050, .066], [.22, .076, -.063, .070], [.29, .0855, -.074, .071], [.35, .0875, -.079, .0685], [.43, .0805, -.076, .0605], [.51, .0665, -.0655, .049], [.59, .050, -.050, .0365], [.66, .0365, -.035, .0265], [.72, .0275, -.0235, .020], [.76, .0240, -.0180, .0168], [.80, .0385, .003, .0095], [.84, .0655, .036, .0055], [.87, .0840, .067, .0025], [.90, .1040, .096, .0006]];
const FINS = [
  { k: 1, th: .10, le: [[.258, -.024], [.292, .035], [.338, .100], [.378, .142], [.402, .1515]], te: [[.402, -.024], [.424, .008], [.404, .034], [.396, .090], [.408, .1495]], o: [.078, 0], a: 90 },
  { k: 2, th: .11, le: [[.203, -.03], [.234, .06], [.280, .140], [.326, .192], [.352, .204]], te: [[.296, -.03], [.306, .018], [.298, .070], [.324, .150], [.357, .2025]], o: [-.044, .053], a: -26, two: 1 },
  { k: 1, th: .11, le: [[.622, -.014], [.638, .012], [.654, .025], [.663, .029]], te: [[.664, -.014], [.681, .004], [.670, .015], [.667, .028]], o: [.0385, 0], a: 90 },
  { k: 2, th: .11, le: [[.628, -.014], [.645, .012], [.662, .027], [.672, .032]], te: [[.668, -.014], [.685, .004], [.675, .016], [.676, .031]], o: [-.0365, 0], a: -90 },
  { k: 2, th: .12, le: [[.488, -.02], [.505, .02], [.525, .042], [.534, .047]], te: [[.540, -.02], [.553, .010], [.541, .030], [.538, .046]], o: [-.046, .022], a: -38, two: 1 },
  { k: 3, th: .085, le: [[.742, .008], [.800, .050], [.865, .1035], [.925, .1485], [.975, .181], [.991, .189]], te: [[.800, -.012], [.848, .030], [.885, .078], [.934, .120], [.966, .154], [.994, .187]], o: [0, 0], a: 90 },
  { k: 3, th: .085, le: [[.742, -.004], [.785, -.034], [.825, -.067], [.855, -.089], [.866, -.094]], te: [[.812, .022], [.842, .022], [.842, -.010], [.856, -.055], [.870, -.0925]], o: [0, 0], a: 90 }];
export const SPINE = 20;
export function sharkMesh(L = 2.15, look = {}, from) { // from: the shark that this one is a view of, seen from the air
  if (from) { const u = from.material.uniforms, m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, defines: { ABOVE: 1 }, uniforms: { ...u, ...look }, vertexShader: from.material.vertexShader, fragmentShader: from.material.fragmentShader }), o = new THREE.Mesh(from.geometry, m); o.frustumCulled = false; return o; }
  const P = [], K = [], I = [], at = curve(SHARK); const parts = [], loop = (rows, cols, base) => { const from = I.length; for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols; j++) { const a = base + i * cols + j, b = base + i * cols + (j + 1) % cols; I.push(a, b, a + cols, b, b + cols, a + cols); } parts.push([from, I.length]); };
  { const R = 270, C = 96; for (let i = 0; i < R; i++) { const s = .90 * Math.pow(i / (R - 1), 1.6), [, top, bot, w] = at(s), mid = (top + bot) / 2 * (s < .66 ? .4 : Math.min(1, .4 + (s - .66) * 6)); for (let j = 0; j < C; j++) { const a = j / C * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), e = q > 0 ? .96 : .86 + .1 * Math.min(1, s / .4); P.push(-s, mid + (q > 0 ? top - mid : mid - bot) * Math.sign(q) * Math.pow(Math.abs(q), e), w * Math.sign(c) * Math.pow(Math.abs(c), .97)); K.push(0, 0); } } loop(R, C, 0); }
  for (const f of FINS) for (const side of f.two ? [1, -1] : [1]) {
    const R = 30, N = 11, C = N * 2, base = P.length / 3, le = f.le.map((p, i) => [i / (f.le.length - 1), ...p]), te = f.te.map((p, i) => [i / (f.te.length - 1), ...p]), A = curve(le), B = curve(te), a = f.a * Math.PI / 180, D = [Math.sin(a), Math.cos(a) * side], M = [Math.cos(a), -Math.sin(a) * side];
    for (let i = 0; i < R; i++) { const u = i / (R - 1), [, s0, h0] = A(u), [, s1, h1] = B(u), chord = Math.hypot(s1 - s0, h1 - h0), th = f.th * chord * (1 - .35 * u) * (1 + (f.k === 3 ? .5 : 1.5) * Math.exp(-u / .09)) * .5;
      for (let j = 0; j < C; j++) { const up = j < N, c = up ? j / N : (C - j) / N, z = (up ? 1 : -1) * th * 2.6 * Math.sqrt(c) * (1 - c), s = s0 + (s1 - s0) * c, h = h0 + (h1 - h0) * c; P.push(-s, f.o[0] + D[0] * h + M[0] * z, f.o[1] * side + D[1] * h + M[1] * z); K.push(f.k, Math.max(u * u, c * c * c * .8)); } }
    loop(R, C, base);
  }
  for (const side of [1, -1]) { const g = new THREE.SphereGeometry(.0064, 18, 12), p = g.attributes.position, base = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) - .079, p.getY(i) + .0075, p.getZ(i) * .55 + .0523 * side); K.push(5, 0); } for (const i of g.index.array) I.push(base + i); }
  for (const [from, to] of parts) { let v = 0; for (let i = from; i < to; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; v += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) + P[a + 1] * (P[b + 2] * P[c] - P[b] * P[c + 2]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); } if (v < 0) for (let i = from; i < to; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; } // every part faces outwards
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(K, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, L: { value: L }, spine: { value: Array.from({ length: SPINE }, () => new THREE.Vector3()) }, beat: { value: 0 }, amp: { value: 1 }, bite: { value: 0 }, roll: { value: 0 }, tint: { value: new THREE.Color(look.tint || '#ffffff') }, seed: { value: look.seed || 0 } }, vertexShader: `
uniform float L,beat,amp,bite,roll;uniform vec3 spine[${SPINE}];attribute vec2 kind;varying vec3 b,w,n,nb;varying vec2 k;const float H=${LEVEL.toFixed(2)};${JAW}
vec3 way(float s,out vec3 T){float x=clamp(s,0.,1.)*float(${SPINE - 1});int i=min(int(x),${SPINE - 2});float u=x-float(i);vec3 a=spine[max(i-1,0)],c=spine[i],d=spine[i+1],e=spine[min(i+2,${SPINE - 1})];if(i==0)a=2.*c-d;vec3 m=(d-a)*.5,q=(e-c)*.5;float v=u*u,z=v*u;T=-normalize((6.*v-6.*u)*c+(3.*v-4.*u+1.)*m+(6.*u-6.*v)*d+(3.*v-2.*u)*q);return(2.*z-3.*v+1.)*c+(z-2.*v+u)*m+(3.*v-2.*z)*d+(z-v)*q;}
void main(){b=position;nb=normal;k=kind;vec3 q=position;
 {float h=jaw(b)*step(kind.x,.5)*bite*.62;vec2 r=vec2(b.x+.118,b.y+.030);r=mat2(cos(h),-sin(h),sin(h),cos(h))*r;q.xy=mix(q.xy,r-vec2(.118,.030),step(1e-4,h));float up=bite*.17*smoothstep(.13,.03,-b.x);q.y+=up*(.13+b.x);}
 float s=-q.x;vec3 T,c=way(s,T),R=normalize(cross(T,vec3(0.,1.,0.))),Q=cross(R,T);{float a=roll*smoothstep(1.,.2,s),x=cos(a),y=sin(a);vec3 r=R*x-Q*y;Q=Q*x+R*y;R=r;}
 float A=amp*L*(.012-.028*s+.112*s*s),dA=amp*L*(-.028+.224*s),f=6.6,ph=f*s-beat,y=A*sin(ph),sl=(dA*sin(ph)+A*f*cos(ph))/L;
 vec2 nr=normalize(vec2(1.,sl));vec3 fw=T*nr.x-R*nr.y,rt=R*nr.x+T*nr.y; // the body leans into each beat of the tail
 w=c+R*y+Q*q.y*L+rt*q.z*L;n=normalize(fw*normal.x+Q*normal.y+rt*normal.z);vec3 o=w;
#ifdef ABOVE
o.y=H-(H-w.y)*.74;o+=vec3(0.,-6.,14.);
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}`,
    fragmentShader: NOISE + WATER + ABOVE + `
uniform float bite,seed;uniform vec3 tint;varying vec3 b,w,n,nb;varying vec2 k;${JAW}
void main(){float s=-b.x,z=abs(b.z);vec3 V=normalize(eye-w),N=normalize(n);vec3 q=vec3(b.x,b.y,z);
 float blot=f3(q*vec3(26.,40.,40.)+seed),fine=f3(b*vec3(300.,420.,420.)),scar=smoothstep(.79,.83,n3(q*vec3(18.,150.,60.)+4.+seed))*.35;
 vec3 back=mix(vec3(.150,.150,.140),vec3(.225,.220,.200),blot)*tint,belly=vec3(.74,.75,.72)*(.93+.1*blot);
 float line=mix(-.004,-.020,smoothstep(.05,.30,s));line=mix(line,-.006,smoothstep(.5,.75,s));line+=.010*(blot-.5)+.010*sin(s*21.+.6)*smoothstep(.3,.45,s)*smoothstep(.75,.6,s);
 float up=smoothstep(line-.009,line+.017,b.y);vec3 c=mix(belly,back,up);c=mix(c,back*.78,smoothstep(.028,.075,b.y)*.7);
 float open=0.,ink=0.;
 if(k.x<.5){
  float gx=(s-.158)/.0118,gi=floor(gx+.5),gd=gx-gi-(b.y+.004)*3.5*-1.;gi=floor(gx-(b.y+.004)*-3.5+.5);gd=gx-(b.y+.004)*-3.5-gi;float len=.0205-.0018*abs(gi-1.5);
  float g=step(-.5,gi)*step(gi,4.5)*smoothstep(len,len-.007,abs(b.y+.002))*step(.03,z);ink=max(ink,g*smoothstep(.15,.03,abs(gd+.12*sin((b.y+.002)*90.)))*.8);c*=1.+.16*g*smoothstep(.12,.3,gd)*smoothstep(.5,.3,gd);
  if(b.y<.004){float mx=mline(z),mm=smoothstep(.0030,.0010,abs(s-mx))*smoothstep(.0445,.040,z);ink=max(ink,mm);c*=1.-.18*smoothstep(.012,.0,abs(s-mx-.004))*smoothstep(.046,.036,z);
   float nn=length((vec2(s,z)-vec2(.029,.0245))*vec2(1.,.55));ink=max(ink,smoothstep(.0036,.0018,nn));}
  float por=smoothstep(.80,.86,n3(b*vec3(330.,330.,330.)))*smoothstep(.09,.03,s);c*=1.-.35*por;
  float e=length((vec2(s,b.y)-vec2(.079,.0075))*vec2(1.,1.15));c*=1.-.35*smoothstep(.0135,.0085,e)*step(.03,z);
  c*=1.-.10*smoothstep(.0012,.0004,abs(b.y-.020-.012*smoothstep(.2,.4,s)+.012*smoothstep(.45,.75,s)))*step(.2,s);
 }else if(k.x<1.5)c=mix(back*.95,back*.62,smoothstep(.45,1.,k.y));
 else if(k.x<2.5){float top=smoothstep(-.25,.25,nb.y);c=mix(mix(belly,back*.9,smoothstep(.62,1.,k.y)*.75),mix(back,back*.7,smoothstep(.5,1.,k.y)),top);}
 else if(k.x<3.5)c=mix(mix(belly*.8,back,smoothstep(-.03,.03,b.y-.02)),back*.6,smoothstep(.55,1.,k.y));
 else{vec3 r=reflect(-V,N);float pu=length((b-vec3(-.079,.0075,sign(b.z)*.0523)).xy);c=mix(vec3(.004),vec3(.10,.10,.075),smoothstep(.0034,.0040,pu)*smoothstep(.0062,.0054,pu));c+=smoothstep(.95,.985,dot(r,-sunD))*.8;}
 c*=(.95+.1*fine);c+=scar*.10*up;c=mix(c,vec3(.018,.02,.022),ink*.88);
 float wet=0.;if(k.x<.5&&b.y<.002&&z<.0445){float g=(s-mline(z))/.0034,o=smoothstep(.06,.3,bite);if(abs(g)<1.&&o>0.){wet=o;float tz=abs(fract(b.z*150.+.25)-.5)*2.;vec3 m=mix(vec3(.30,.09,.08),vec3(.015,.004,.005),smoothstep(1.,.35,abs(g)));float th=max(step(tz,1.-(g+1.)/.42)*step(g,-.55),step(tz,1.-(1.-g)/.30)*step(.68,g));m=mix(m,vec3(.80,.80,.74),th);c=mix(c,m,o);}}
 vec3 bump=vec3(n3(b*300.),n3(b*300.+9.),n3(b*300.+19.))-.5;N=normalize(N+bump*.10);
 
#ifdef ABOVE
gl_FragColor=vec4(over(c*.42,N,w,1.),1.);return;
#endif
 vec3 l=lightAt(w,N,1.);l*=mix(vec3(.62,.70,.72),vec3(1.22),smoothstep(-.5,.75,N.y));float cav=1.-.3*smoothstep(.05,.0,abs(s-.25))*smoothstep(-.02,-.05,b.y);vec3 o=c*l*cav;
 float fr=pow(1.-max(dot(N,V),0.),4.);o+=haze(reflect(-V,N))*fr*.35;vec3 h=normalize(V-sunD);o+=pow(max(dot(N,h),0.),26.)*.10*(.3+1.6*caus(w))*exp(-(H-w.y)*.1);
 if(k.x>.5&&k.x<4.)o+=c*vec3(.25,.6,.6)*.35*pow(max(dot(-N,-sunD),0.),1.)*smoothstep(.2,.9,k.y);
 gl_FragColor=vec4(through(o,w),1.);}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}
// ---------- Small fish: one body shape, many swimmers that part when the shark comes close
export function fishMesh(n, size, o = {}) {
  const P = [], K = [], I = [], at = curve([[0, .004, .003], [.05, .045, .022], [.15, .095, .042], [.32, .13, .052], [.5, .115, .042], [.68, .065, .022], [.8, .032, .010], [.86, .034, .005]]), R = 16, C = 12, deep = o.deep || 1;
  for (let i = 0; i < R; i++) { const s = .86 * Math.pow(i / (R - 1), 1.15), [, h, w] = at(s); for (let j = 0; j < C; j++) { const a = j / C * 6.28318; P.push(-s, Math.sin(a) * h * deep, Math.cos(a) * w); K.push(0); } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < C; j++) { const a = i * C + j, b = i * C + (j + 1) % C; I.push(a, b, a + C, b, b + C, a + C); }
  const tri = (...v) => { const b = P.length / 3; for (const [x, y] of v) { P.push(-x, y, 0); K.push(1); } for (let i = 1; i < v.length - 1; i++) I.push(b, b + i, b + i + 1); };
  tri([.82, .02], [.93, .10], [1, .145], [.92, .012]); tri([.82, -.02], [.92, -.012], [1, -.145], [.93, -.10]); tri([.26, .115 * deep], [.36, .175 * deep], [.62, .115 * deep], [.64, .07 * deep]); tri([.52, -.1 * deep], [.57, -.14 * deep], [.70, -.075 * deep], [.70, -.05 * deep]);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('fin', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeVertexNormals(); let q = o.seed || 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647, S = []; for (let i = 0; i < n; i++) S.push(r(), r(), r(), r()); g.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(S), 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, size: { value: size }, tone: { value: new THREE.Vector4(o.spread || 1, o.pace || 1, o.phase || 0, o.band || 0) }, home: { value: o.home || 0 }, pin: { value: new THREE.Vector4() }, aim: { value: new THREE.Vector3(1, 0, 0) } }, vertexShader: `
uniform float t,size,home;uniform vec3 sa[2],sb[2],aim;uniform vec4 tone,pin;attribute vec4 seed;attribute float fin;varying vec3 b,w,n;varying float f,id;${RING}
vec3 spot(float T){T=T*tone.y+tone.z;vec3 o=(seed.xyz+seed.yzx-1.)*vec3(2.1,.75,.9)*tone.x;float l=T*.115+(seed.w-.5)*.16*tone.x;vec3 c=vec3(6.2*sin(l),1.9+.5*sin(l*2.3+1.),1.5*sin(l*1.7+.6));o+=.16*vec3(sin(T*.9+seed.x*40.),sin(T*.7+seed.y*40.),sin(T*.8+seed.z*40.));vec3 g=c+o,p,u;g.y=max(g.y,.35);if(home==0.){float k=exp(-g.x*g.x/14.);g.y=mix(g.y,2.95+.32*(g.y-1.),k);}ring(home+g.x,clamp(g.z,-4.,4.),p,u);p.y=min(g.y,4.9);
 for(int i=0;i<2;i++){vec3 m=mix(sa[i],sb[i],.35),d=p-m;float q=length(d*vec3(.85,1.,.85));p+=normalize(d+vec3(0.,.01,0.))*vec3(.6,.8,.6)*1.1*smoothstep(1.7,.35,q);}return p;}
void main(){vec3 c=spot(t),a=spot(t+.12),T=a-c+vec3(1e-4,0.,0.);T.y*=.4;T=normalize(T);if(pin.w>0.){c=pin.xyz;T=aim;}float slim=pin.w>0.?pin.w:1.;vec3 R=normalize(cross(T,vec3(0.,1.,0.))),Q=cross(R,T);float L=size*(.75+.5*seed.w),s=-position.x,y=L*(.02+.10*s*s)*sin(5.5*s-t*(9.+4.*seed.x)-seed.y*40.);b=position;f=fin;id=seed.x;w=c+(T*position.x+Q*position.y*slim+R*position.z*slim)*L+R*y;n=normalize(T*normal.x+Q*normal.y+R*normal.z);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: NOISE + WATER + `
uniform vec4 tone;varying vec3 b,w,n;varying float f,id;
void main(){vec3 V=normalize(eye-w),N=normalize(n);if(dot(N,V)<0.)N=-N;float s=-b.x;vec3 c=mix(vec3(.62,.66,.66),vec3(.10,.15,.15),smoothstep(.0,.075,b.y));c*=.85+.3*n3(b*vec3(90.,140.,1.));
 if(tone.w>.5){c*=1.-.45*smoothstep(.25,.6,sin(s*52.))*smoothstep(-.09,.04,b.y);c=mix(c,vec3(.02),smoothstep(.030,.018,abs(s-.80))*(1.-f));}
 if(f>.5)c=vec3(.26,.30,.28);float e=length(vec2(s-.085,b.y-.012));if(f<.5)c=mix(c,vec3(.72),smoothstep(.024,.020,e)),c=mix(c,vec3(.01),smoothstep(.015,.012,e));
 vec3 r=reflect(-V,N),l=lightAt(w,N,0.);vec3 o=c*l*.8+(1.-f)*haze(r)*(.55+.8*smoothstep(.05,-.05,b.y))*.9;o+=(1.-f)*pow(max(dot(r,-sunD),0.),14.)*1.1*(.2+1.6*caus(w));gl_FragColor=vec4(through(o,w),1.);}` });
  const M = new THREE.Mesh(g, m); M.frustumCulled = false; return M;
}

// ---------- The channel itself: sandy floor, concrete sides, the surface from below, stones and sea grass
export async function channel(half = 4.5, rest = () => null) {
  const o = new THREE.Group(), mat = (fs, vs, extra = {}) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, ...extra }, vertexShader: vs || 'varying vec3 w,n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: NOISE + WATER + 'varying vec3 w,n;' + fs });
  const add = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.updateMatrixWorld(); o.add(q); return q; }, W = 64, far = -AZ - CR;
  add(new THREE.PlaneGeometry(W, W).rotateX(-Math.PI / 2), mat(`
float off(vec2 p){vec2 q=abs(p-vec2(0.,${far.toFixed(1)}))-vec2(${AX.toFixed(1)},${AZ.toFixed(1)});return ${half.toFixed(1)}-abs(length(max(q,0.))+min(max(q.x,q.y),0.)-${CR.toFixed(1)});}
float dune(vec2 p){float a=n3(vec3(p*.7,1.))*2.2;return .5+.5*sin(p.x*8.5+a*4.+p.y*1.6)+.8*n3(vec3(p*1.6,4.));}
void main(){vec2 p=w.xz;float e=.03,h=dune(p);vec3 N=normalize(vec3((h-dune(p+vec2(e,0.)))*.55,1.,(h-dune(p+vec2(0.,e)))*.55));float g=dot(texture2D(grit,p/.55).rgb,vec3(.45))+.25*(n3(vec3(p*60.,2.))-.5),b=f3(vec3(p*.9,8.));
 vec3 c=mix(vec3(.50,.44,.33),vec3(.70,.64,.50),b)*(.45+.75*g)*(.84+.16*h);c*=1.-.22*smoothstep(.55,.85,f3(vec3(p*19.,5.)));
 float edge=smoothstep(.9,.0,off(p));c*=1.-.35*edge;float foot=smoothstep(1.72,1.68,abs(p.x)+.05*b)*step(-5.,p.y);if(foot>0.){vec3 s=vec3(.42,.43,.40)*(.8+.35*f3(vec3(p*5.,3.)));c=mix(c,s*(1.-.4*smoothstep(.45,.7,b)),foot);N=mix(N,vec3(0.,1.,0.),foot);}
 float un=smoothstep(2.6,1.0,abs(p.x))*step(-5.,p.y);vec3 l=lightAt(w,N,0.);gl_FragColor=vec4(through(c*l*(1.-.22*un),w),1.);}`), 0, 0, far);
  const wall = mat(`
varying vec2 run;void main(){vec3 N=normalize(n);vec2 p=vec2(run.x,w.y);float m=f3(vec3(p*vec2(1.1,.8),run.y)),f=n3(vec3(p*38.,run.y)),d=n3(vec3(p.x*3.5,p.y*.35,2.+run.y));vec3 T=texture2D(grit,p/2.6).rgb,T2=texture2D(grit,p.yx/.83+.3).rgb;float lum=dot(T,vec3(.4))*dot(T2,vec3(.33))*2.6;vec3 c=mix(vec3(.25,.26,.24),vec3(.42,.42,.38),m)*(.55+.75*lum)*(.80+.28*d);
 float jx=abs(fract(p.x/3.+.5)-.5)*3.,jy=abs(p.y-2.7);c*=1.-.6*smoothstep(.022,.008,min(jx,jy));vec2 k=vec2(abs(abs(fract(p.x/3.)-.5)*3.-.75),abs(abs(p.y-2.7)-1.35));c*=1.-.6*smoothstep(.030,.020,length(k));
 float al=smoothstep(.44,.80,.25*lum+.8*f3(vec3(p*vec2(2.2,1.4),9.+run.y))+.35*smoothstep(1.3,.0,p.y)+.30*smoothstep(4.3,5.3,p.y));c=mix(c,vec3(.10,.125,.065)*(.4+1.3*lum),al*.58);
 vec3 l=lightAt(w,normalize(N+vec3(0.,.55,0.)+.12*(f-.5)),0.);l*=mix(.7,1.,smoothstep(0.,.7,p.y));vec3 o=c*l;float inner=step(run.y,0.);if(inner>.5&&indoor>.5)discard;
 if(lit>.5){float k=${(ROUND/LAMPS).toFixed(4)},a=alongOf(w.xz);a=(fract(a/k+.5)-.5)*k;float q=length(vec2(a,w.y-2.5));o=mix(o,mix(vec3(.10,.11,.11),vec3(2.2,3.6,3.8),night),smoothstep(.13,.11,q));o=mix(o,vec3(.03)*l,smoothstep(.02,.012,abs(q-.13)));}
 if(inner>.5&&abs(w.z+4.5)<.05&&N.z>.5){vec2 q=vec2(abs(w.x)-4.35,w.y-1.45),e=abs(q)-vec2(2.45,1.10);float m=max(e.x,e.y);if(m<.09){vec3 r=normalize(w-eye),z=w+r*min((r.x>0.?7.2-w.x:-7.2-w.x)/(abs(r.x)<1e-3?1e-3:r.x),6.7/max(-r.z,.02));float back=step(-11.1,-z.z)*step(-z.z,11.3);vec3 in1=mix(vec3(.10,.085,.07),vec3(.30,.20,.12)*(.75+.25*sin(z.x*84.)),back)*(1.1+.9*exp(-1.4*abs(z.y-2.7)))*step(.02,z.y);in1+=vec3(1.,.72,.42)*.9*smoothstep(.10,.0,abs(z.y-2.62))*back;if(z.y<.05)in1=vec3(.12,.09,.065);float fr=pow(1.-max(dot(-r,N),0.),4.);vec3 g=mix(in1*mix(vec3(.75),vec3(2.1,1.35,.85),night),haze(reflect(r,N))*.6,.06+.7*fr);float bar=min(abs(abs(q.x)-.82),1.)-.03;g=mix(g,vec3(.02,.022,.022)*l,max(smoothstep(-.005,.005,m),smoothstep(.005,-.005,bar)));o=g;}}
 gl_FragColor=vec4(through(o,w),1.);}`, 'attribute vec2 along;varying vec2 run;varying vec3 w,n;void main(){w=position;n=normal;run=along;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}');
  for (const s of [1, -1]) { const N = 420, P = [], G = [], A = [], I = [], p = new THREE.Vector3(), u = new THREE.Vector3(), q = new THREE.Vector3(); let len = 0; for (let i = 0; i <= N; i++) { ring(i / N * ROUND, s * half, p, u); if (i) len += p.distanceTo(q); q.copy(p); for (const y of [0, 6.2]) { P.push(p.x, y, p.z); G.push(s * u.z, 0, -s * u.x); A.push(len, s > 0 ? 4.5 : -4.5); } if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } } const k = Math.round(len / 3) * 3 / len; for (let i = 0; i < A.length; i += 2) A[i] *= k; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(G, 3)); g.setAttribute('along', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I); add(g, wall); }
  add(new THREE.PlaneGeometry(W, W).rotateX(Math.PI / 2), mat(`
vec2 slope(vec2 p){vec2 g=vec2(0.);float a=.05,f=1.1;vec2 d=vec2(.8,.6);for(int i=0;i<6;i++){float ph=dot(p,d)*f+t*sqrt(9.8*f)*.42+float(i)*1.7+.7*sin(dot(p,d.yx)*f*.4);g+=d*cos(ph)*a*f*.62;f*=1.72;a*=.56;d=mat2(-.61,.79,-.79,-.61)*d;}return g;}
vec3 air(vec3 r){vec3 c=mix(vec3(.62,.80,.92),vec3(.20,.44,.78),smoothstep(0.,.9,r.y))*1.15;c+=vec3(1.,.95,.85)*(pow(max(dot(r,normalize(vec3(-.42,1.,.28))),0.),900.)*22.+pow(max(dot(r,normalize(vec3(-.42,1.,.28))),0.),24.)*.5);
 vec3 hb=vec3(9.,LEVEL_+7.,${(-far - half - .8).toFixed(1)}),ro=w-vec3(0.,0.,${far.toFixed(1)}),iv=1./(r+vec3(1e-5)),k0=(-hb-ro)*iv,k1=(hb-ro)*iv,mi=min(k0,k1),ma=max(k0,k1);float kn=max(mi.x,max(mi.y,mi.z)),kf=min(ma.x,min(ma.y,ma.z));if(kn>0.&&kf>kn){vec3 q=ro+r*kn;float along=mi.x>mi.z?q.z:q.x;q.x=along;float y=q.y-LEVEL_;vec3 v=vec3(.86,.85,.80);float gl=step(.7,y)*step(y,3.)+step(4.,y)*step(y,6.2);gl*=step(.12,abs(fract(along/3.6)-.5)*2.);c*=mix(1.,.03,night);if(night>.01)c+=vec3(1.,.55,.24)*gl*night*.9;else c=mix(v*(y>3.?.80:.66),mix(vec3(.07,.10,.11),vec3(.22,.34,.42),clamp(y*.13+.25*sin(q.x*.6),0.,1.)),gl*.94);}else c*=mix(1.,.03,night);return c;}
void main(){float l=length(w-eye);vec2 g=slope(w.xz)*mix(1.,.35,smoothstep(4.,26.,l));vec3 D=normalize(w-eye),N=normalize(vec3(g.x,1.,g.y));vec3 r=refract(D,-N,1.333);vec3 m=reflect(D,-N);m.y=-abs(m.y);
 float dn=w.y/max(-m.y,.02);vec3 fl=w+m*min(dn,12.);vec3 mir=mix(haze(m)*1.25,vec3(.55,.52,.40)*vec3(.34,.86,.84)*(.75+.35*n3(vec3(fl.xz*.8,3.))),exp(-min(dn,30.)*.17));
 vec3 c=mir;if(dot(r,r)>0.){float ci=max(dot(D,N),0.),F=.02+.98*pow(1.-ci,5.);float win=smoothstep(.655,.70,ci);F=mix(1.,F,win);c=mix(air(r),mir,F);}gl_FragColor=vec4(through(c,w),1.);}`.replaceAll('LEVEL_', LEVEL.toFixed(2))), 0, LEVEL, far);
  let s = 11; const r = (a = 0, b = 1) => { s = s * 16807 % 2147483647; return a + (b - a) * s / 2147483647; };
  const rock = mat('void main(){vec3 N=normalize(n);float m=f3(w*2.3),f=n3(w*26.);vec3 A=abs(N);A/=A.x+A.y+A.z;vec3 T=(texture2D(grit,w.yz/.6)*A.x+texture2D(grit,w.xz/.6)*A.y+texture2D(grit,w.xy/.6)*A.z).rgb;vec3 c=mix(vec3(.20,.19,.165),vec3(.44,.41,.34),m)*(.35+1.1*dot(T,vec3(.4)));float al=smoothstep(.45,.7,f3(w*4.+5.)+.25*N.y);c=mix(c,mix(vec3(.11,.15,.06),vec3(.30,.16,.17),step(.62,n3(w*3.+2.))),al*.7);gl_FragColor=vec4(through(c*lightAt(w,normalize(N+.25*(vec3(f,n3(w*30.),n3(w*28.+4.))-.5)),0.)*smoothstep(-.12,.25,w.y+.05),w),1.);}', 'varying vec3 w,n;void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;mat3 m=mat3(instanceMatrix);n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));gl_Position=projectionMatrix*viewMatrix*p;}');
  const hs = (x, y, z) => { const q = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return (q - Math.floor(q)) * 2 - 1; }, mx = THREE.MathUtils.lerp, vn = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (q) => q * q * (3 - 2 * q), a = f(x - X), b = f(y - Y), c = f(z - Z), g = (i, j) => mx(hs(X, Y + i, Z + j), hs(X + 1, Y + i, Z + j), a); return mx(mx(g(0, 0), g(1, 0), b), mx(g(0, 1), g(1, 1), b), c); };
  const v = new THREE.Vector3(), lump = (k) => { let g = new THREE.IcosahedronGeometry(1, 18); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); let d = .62, q = .55, e = 1.25; for (let j = 0; j < 5; j++) { d += q * Math.abs(vn(v.x * e + k, v.y * e + j * 5, v.z * e - k)); q *= .52; e *= 2.1; } p.setXYZ(i, v.x * d, v.y * d * .62, v.z * d); } g.computeVertexNormals(); return g; }, lumps = [], places = []; for (const k of [1, 4, 9, 15]) { await rest(); lumps.push(lump(k)); } await rest();
  const sets = lumps.map(() => []), pt = new THREE.Vector3(), tn = new THREE.Vector3(), D = new THREE.Object3D(); for (let i = 0; i < 96; i++) { const d = r(0, ROUND), side = (i % 2 ? 1 : -1) * r(2.7, 4.1); ring(d, side, pt, tn); if (Math.abs(pt.x) < 2.5 && pt.z > -5) continue; const k = r(.18, .80) * (i % 5 ? .7 : 1.15); D.position.set(pt.x, k * .22, pt.z); D.rotation.y = r(0, 6); D.scale.set(k * r(.9, 1.4), k, k); D.updateMatrix(); sets[i % 4].push(D.matrix.clone()); places.push([pt.x, pt.z, k]); }
  sets.forEach((l, i) => { const q = new THREE.InstancedMesh(lumps[i], rock, l.length); l.forEach((m, j) => q.setMatrixAt(j, m)); q.frustumCulled = false; o.add(q); });
  const inside = (x, z) => { const a = Math.abs(x) - AX, b = Math.abs(z - far) - AZ; return half - Math.abs(Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - CR); };
  { const blade = new THREE.PlaneGeometry(1, 1, 1, 9).translate(0, .5, 0), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', blade.attributes.position); g.setIndex(blade.index); const A = []; for (const [x, z] of [...places.map(p => [p[0] + r(-.5, .5), p[1] + r(-.3, .3)]), [3.1, -2.2], [-3.4, 1.9], [4.4, 3.2]]) { if (r() < .35) continue; const m = Math.floor(r(60, 130)), w = r(.25, .6); for (let i = 0; i < m; i++) { const a = r(0, 6.28), d = w * Math.sqrt(r()), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d * .7; if ((Math.abs(X) > 1.9 || Z < -5) && inside(X, Z) > .06) A.push(X, Z, r(.28, .85), r(0, 6.28)); } } g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = A.length / 4;
    const q = add(g, mat('varying float y,q;void main(){vec3 N=normalize(n);if(dot(N,eye-w)<0.)N=-N;vec3 c=mix(vec3(.06,.10,.03),vec3(.22,.31,.09),y)*(.7+.5*q);c=mix(c,vec3(.34,.27,.14),smoothstep(.75,1.,y)*step(.6,q)*.7);vec3 l=lightAt(w,normalize(N*.5+vec3(0.,1.,0.)),0.);gl_FragColor=vec4(through(c*l*mix(.35,1.1,y),w),1.);}', 'uniform float t;attribute vec4 at;varying vec3 w,n;varying float y,q;void main(){y=position.y;q=fract(at.w*7.3);float h=at.z,c=cos(at.w),s=sin(at.w);vec2 sw=vec2(sin(t*.8+at.x*.7+at.w*.4),cos(t*.6+at.y*.9))*.22+vec2(c,s)*.18;float k=y*y*h;vec3 p=vec3(at.x,0.,at.y)+vec3(c,0.,s)*position.x*.020*(1.-.6*y*y)+vec3(sw.x*k,y*h*(1.-.12*y),sw.y*k);w=p;n=normalize(vec3(-s,.25,c));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}')); q.frustumCulled = false; }
  return o;
}

// ---------- What is left of a caught fish: a few scales that glitter, spread and sink
export function scales(n = 46) {
  const A = []; let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) A.push(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1, r()); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('go', new THREE.Float32BufferAttribute(A, 4));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, at: { value: new THREE.Vector4(0, -9, 0, -99) }, tall: { value: 900 } }, vertexShader: 'uniform float t,tall;uniform vec4 at;attribute vec4 go;varying vec3 w;varying float a;void main(){float l=t-at.w,k=1.-exp(-l*2.2);w=at.xyz+go.xyz*k*vec3(.34,.26,.34)-vec3(0.,.05*l*(.5+go.w),0.)+.03*sin(vec3(l*2.+go.w*9.,l*1.4,l*1.7+go.w*5.));a=smoothstep(0.,.08,l)*smoothstep(5.,2.,l)*(.25+.75*pow(abs(sin(l*(3.+4.*go.w)+go.w*40.)),3.));vec4 p=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*p;gl_PointSize=l>5.||l<0.?0.:max(1.2,tall*(.006+.008*go.w)/-p.z);}', fragmentShader: NOISE + WATER + 'varying vec3 w;varying float a;void main(){float q=length(gl_PointCoord-.5);gl_FragColor=vec4(through(vec3(.75,.85,.84),w),a*smoothstep(.5,.25,q));}' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return o;
}
