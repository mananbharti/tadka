function JUGNU(gl,DATA,opt){
'use strict';
const L10=Math.log10,P10=x=>Math.pow(10,x),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},D=Math.PI/180;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),nrm=a=>mul(a,1/(len(a)||1));
let sd=12345;const rnd=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},gau=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.2832*rnd());
const ball=()=>{for(;;){const p=[rnd()*2-1,rnd()*2-1,rnd()*2-1];if(dot(p,p)<1)return p}};
/* ---------- the journey: one number u = log10(distance in metres), only ever growing ---------- */
const UNI=4.4e26,CELL=8.5e-6,MAP=L10(UNI/CELL),S0=-1.86,S1=S0+MAP,Re=6.371e6,AU=1.496e11,GR=5e20,H0=.46;
const dirAE=(a,e)=>[Math.sin(a*D)*Math.cos(e*D),Math.sin(e*D),Math.cos(a*D)*Math.cos(e*D)],upAE=(a,e)=>[-Math.sin(a*D)*Math.sin(e*D),Math.cos(e*D),-Math.cos(a*D)*Math.sin(e*D)];
const K0=[[S0,160,7],[-1.1,154,8],[-.4,146,10],[.4,132,14],[1.2,108,24],[2,82,42],[3,50,66],[4,22,80],[5.2,4,86],[6.4,0,84],[7.4,0,72],[8.6,3,67],[9.9,6,62],[11,24,50],[12.3,40,38],[14,46,36]];
const vAE=(v,near)=>{const e=Math.asin(clamp(v[1],-1,1))/D;let a=Math.atan2(v[0],v[2])/D;while(a-near>180)a-=360;while(a-near<-180)a+=360;return[a,e]};
// sun: behind the Earth when the night side first fills the frame
const d74=dirAE(0,72),u74=upAE(0,72),r74=cross(u74,d74);
const SUN=nrm(add(mul(d74,-Math.cos(25*D)),add(mul(r74,.80),mul(u74,.60)),Math.sin(25*D)));
const d12=dirAE(40,38),ECL=nrm(add(d12,SUN,-dot(d12,SUN))),EX=SUN,EZ=cross(ECL,EX);
// galaxy: its band stands over the field at the start, and we leave it at an angle
const f0=mul(dirAE(160,0),-1),fw=(da,e)=>{const a=Math.atan2(f0[0],f0[2])/D+da;return dirAE(a,e)};
const v1=fw(8,16),v2=fw(-34,62);let GN=nrm(cross(v1,v2));const GC=nrm(add(v1,GN,-dot(v1,GN))),GB=cross(GN,GC);
if(dot(GN,dirAE(46,36))<0)GN=mul(GN,-1);
{const c=dirAE(46,36),pl=nrm(add(c,GN,-dot(c,GN)));const g=nrm(add(mul(GN,Math.cos(52*D)),pl,Math.sin(52*D)));const g2=nrm(add(mul(GN,Math.cos(47*D)),nrm(add(pl,GB,.35)),Math.sin(47*D)));
 let q=vAE(nrm(add(mul(GN,Math.cos(66*D)),pl,Math.sin(66*D))),46);K0.push([18.6,...q]);q=vAE(g,q[0]);K0.push([20.8,...q]);q=vAE(g2,q[0]);K0.push([22,...q]);
 let e=q[0];while(e<160-360)e+=360;const end=[-200,160,520].sort((a,b)=>Math.abs(a-q[0]-60)-Math.abs(b-q[0]-60))[0];
 K0.push([25,q[0]+(end-q[0])*.3,q[1]*.75+3]);K0.push([27.6,q[0]+(end-q[0])*.68,16]);K0.push([S1-.75,end+5,8]);
 K0.push([S1,end,7]);K0.push([S1+.6,end-6,8]);K0.unshift([S0-.75,165,8])}
function path(u){let i=0;while(i<K0.length-2&&K0[i+1][0]<u)i++;const p1=K0[i],p2=K0[i+1],p0=K0[Math.max(0,i-1)],p3=K0[Math.min(K0.length-1,i+2)],h=p2[0]-p1[0],t=clamp((u-p1[0])/h,0,1),o=[];
 for(const j of[1,2]){const s=(p2[j]-p1[j])/h,a=i?(p1[j]-p0[j])/(p1[0]-p0[0]):s,b=p3!==p2?(p3[j]-p2[j])/(p3[0]-p2[0]):s;const m=(x,y)=>x*y<=0?0:2*x*y/(x+y),m1=m(a,s),m2=m(s,b),t2=t*t,t3=t2*t;o.push((2*t3-3*t2+1)*p1[j]+(t3-2*t2+t)*h*m1+(3*t2-2*t3)*p2[j]+(t3-t2)*h*m2)}return o}
const SP=[[S0,.17],[-1.3,.26],[-.4,.36],[.6,.34],[1.6,.36],[3,.44],[5,.46],[6.4,.36],[7.1,.2],[7.6,.17],[8.2,.3],[8.55,.13],[8.72,.2],[9.2,.8],[10.3,.8],[11.2,.42],[12.3,.38],[13.2,.8],[14.2,.95],[15.6,.7],[17,.95],[18,.7],[19.4,.62],[20.3,.28],[20.8,.16],[21.15,.18],[21.7,.32],[22.4,.44],[24.4,.46],[25.6,.36],[26.3,.22],[27.1,.17],[27.8,.26],[28.4,.36],[29.0,.3],[S1-.3,.24],[S1,.17]];
const speed=u=>{let i=0;while(i<SP.length-2&&SP[i+1][0]<u)i++;const a=SP[i],b=SP[i+1];return a[1]+(b[1]-a[1])*ss(a[0],b[0],u)};
const TT=[0];{const N=4000,h=MAP/N;for(let i=0;i<N;i++)TT.push(TT[i]+h/speed(S0+(i+.5)*h))}const DUR=TT[4000];
const uAt=t=>{t=((t%DUR)+DUR)%DUR;let a=0,b=4000;while(b-a>1){const m=(a+b)>>1;TT[m]<=t?a=m:b=m}return S0+MAP*(a+(t-TT[a])/(TT[b]-TT[a]))/4000};
/* ---------- gl helpers ---------- */
let hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('EXT_float_blend');gl.getExtension('OES_texture_float_linear');
const HD='#version 300 es\nprecision highp float;precision highp int;\n';
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,HD+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(h)+'\n'+s.split('\n').map((l,i)=>i+3+': '+l).slice(0,400).join('\n').slice(0,0));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(p));const c={};p.u=n=>n in c?c[n]:c[n]=gl.getUniformLocation(p,n);return p}
const set=(p,o)=>{for(const k in o){const v=o[k],l=p.u(k);if(l==null)continue;if(typeof v==='number')gl.uniform1f(l,v);else if(v.length===2)gl.uniform2f(l,...v);else if(v.length===3)gl.uniform3f(l,...v);else gl.uniform4f(l,...v)}};
let unitN=0;const bind=(p,n,t)=>{gl.activeTexture(gl.TEXTURE0+unitN);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u(n),unitN++)};
function tex(w,h,data,{r8=false,half=false,mip=false,rep=false}={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);if(r8)gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,data);else if(half)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,rep===true?gl.REPEAT:gl.CLAMP_TO_EDGE);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t}
const fbo=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f};
/* tiling noise: 4 independent smooth value-noise channels, 256 px */
const NO=(()=>{const n=256,o=new Uint8Array(n*n*4);for(let c=0;c<4;c++){const g=new Float32Array(n*n);let amp=1,tot=0;for(const f of[8,16,32,64,128]){const r=new Float32Array(f*f).map(rnd);const s=n/f;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/s,Y=y/s,i=X|0,j=Y|0;let a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(i,j)=>r[(j%f)*f+i%f];g[y*n+x]+=amp*((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b)}tot+=amp;amp*=.55}
 let lo=9,hi=0;for(const v of g){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<n*n;i++)o[i*4+c]=255*(g[i]-lo)/(hi-lo)}return tex(n,n,o,{mip:true,rep:true})})();
const LG=tex(1536,768,DATA.globe,{r8:true,rep:'x'}),LR=tex(1024,1024,DATA.region,{r8:true});
const emptyVAO=gl.createVertexArray();
const FSV='out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0.,1.);}';
const full=()=>{gl.bindVertexArray(emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3)};
const COMMON=`uniform sampler2D NO;const float PI=3.14159265;float h1(float n){return fract(sin(n)*43758.5453);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 nz(vec2 p){return texture(NO,p);}`;
/* ---------- the galaxy: one function, used from the inside (night sky) and the outside ---------- */
const GAL=`uniform vec3 GN,GC,GB;
vec4 galD(vec3 p,vec2 u,out float dust){float r=length(p.xy),th=atan(p.y,p.x);vec4 n=nz(u*1.7),m=nz(u*6.1);
 float w=(n.x-.5)*1.5+(m.y-.5)*.5;float ph=2.*th-2.*log(max(r,.02)/.16)/tan(.27);float arm=pow(.5+.5*cos(ph+w),2.6),arm2=pow(.5+.5*cos(ph+2.2+w*1.4),4.)*.45;
 float edge=smoothstep(1.08,.55,r+(n.y-.5)*.25);float hz=.010+.012*(1.-min(r,1.));float disc=exp(-r*2.9)*exp(-abs(p.z)/hz)*edge;
 float inner=smoothstep(.10,.24,r);vec2 b=vec2(p.x*.86+p.y*.5,-p.x*.5+p.y*.86);float bar=exp(-pow(abs(b.x)/.17,2.6)-pow(abs(b.y)/.052,2.)-pow(abs(p.z)/.035,2.));
 float bul=exp(-dot(p,p*vec3(1.,1.,2.6))/.0030);
 vec4 f=nz(u*17.);float cl=(.2+1.5*n.z*n.z+1.3*m.x*m.x*m.x)*(.45+1.1*f.x);
 vec3 c=vec3(.75,.78,1.)*exp(-r*3.2)*exp(-abs(p.z)*22.)*.62*edge*(.35+1.3*n.x)+vec3(1.,.80,.58)*disc*3.2*(.55+.4*n.w)+vec3(.56,.74,1.)*disc*(arm+arm2)*16.*cl*inner;
 c+=vec3(1.,.30,.42)*disc*arm*inner*28.*pow(m.z,7.)*smoothstep(.45,.75,n.x);
 c+=vec3(1.,.78,.52)*(bar*5.5+bul*13.);
 float dl=pow(.5+.5*cos(ph+.95+w*1.1),5.);dust=(dl*2.6+arm*.7)*exp(-r*1.4)*exp(-abs(p.z)/(hz*.55))*edge*smoothstep(.07,.2,r)*pow((m.w*.7+f.w*.3)*1.25,2.6)*40.;
 return vec4(c,1.);}
vec3 galaxy(vec3 ro,vec3 rd,float N,float jit){vec3 o=vec3(dot(ro,GC),dot(ro,GB),dot(ro,GN)),d=vec3(dot(rd,GC),dot(rd,GB),dot(rd,GN));o.x-=.52;
 float H=.10;float a=(-H-o.z)/d.z,b=(H-o.z)/d.z;if(abs(d.z)<1e-5){a=-9.;b=9.;}float t0=max(min(a,b),0.),t1=max(a,b);
 float B=dot(o,d),C=dot(o,o)-1.25,S=B*B-C;if(S<0.)return vec3(0.);S=sqrt(S);t0=max(t0,-B-S);t1=min(t1,-B+S);if(t1<=t0)return vec3(0.);
 vec3 L=vec3(0.);float T=1.,pt=t0,far=step(.02,t0),pin=smoothstep(.0,.03,abs(o.z)-.012);
 for(float i=0.;i<N;i++){float x=(i+jit)/N;float t=t0+(t1-t0)*mix(x*x,x,far);float dt=(t1-t0)/N*mix(max(2.*x,.02),1.,far);float du;vec4 c=galD(o+d*t,o.xy+d.xy*t-d.xy/(abs(d.z)<.02?.02*sign(d.z+1e-6):d.z)*(o.z+d.z*t)*pin,du);T*=exp(-du*dt);L+=c.rgb*T*dt;}
 float l=max(L.r,max(L.g,L.b));return L*l/(l+.55)*1.25;}
`;
const skyUV=`vec2 skyUV(vec3 d){return vec2(atan(d.x,d.z)/(2.*PI)+.5,asin(clamp(d.y,-1.,1.))/PI+.5);}`;
const pBake=prog(FSV,COMMON+GAL+`in vec2 q;out vec4 o;void main(){float a=(q.x-.5)*2.*PI,e=(q.y-.5)*PI;vec3 d=vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e));o=vec4(galaxy(vec3(0.),d,110.,.5),1.);}`);
/* ---------- sprites ---------- */
const pSp=prog(`layout(location=0)in vec3 P;layout(location=1)in vec4 C;layout(location=2)in vec4 A;uniform float uK,uF,uAsp,uPx,uRes,uAl,uDim,uRef,uMir,uGl,uT,uFl,uBk,uSz,uBase,uCap;uniform vec3 uC,uRt,uUp,uFw,uTint;uniform vec2 uNr;out vec2 q;out vec4 c;flat out vec2 s;out float vb;
void main(){int i=gl_VertexID;q=vec2(i&1,(i>>1)&1)*2.-1.;s=A.yw;vec3 w=P*uK;if(uMir>0.)w.y=-2.*uMir-w.y;vec3 r=w-uC;vec3 v=vec3(dot(r,uRt),dot(r,uUp),dot(r,uFw));float z=max(v.z,1e-6);
 float px=A.x*uK*uSz/z*uF*uRes*.5;float bk=uBk*abs(z-1.)/z*uRes*.5;float m=A.z*uPx;float b=1.;if(px<m){b=pow(max(px/m,1e-6),uDim);px=m;}px=min(px,uCap*uRes);if(bk>0.){float n=sqrt(px*px+bk*bk);b*=max(px*px/(n*n),.03);px=n;}vb=bk>px*.6?1.:0.;
 if(uRef>0.)b*=clamp(uRef/length(r),0.02,2.2);
 b*=smoothstep(uNr.x,uNr.y,v.z);if(uGl>0.){vec3 n=(w-vec3(0.,-uGl,0.))/uGl;b*=smoothstep(.0,.10,dot(n,normalize(-r)));}
 float f=1.;if(A.w>5.5){float ph=fract(uT*(.36+.05*fract(A.y*7.))+A.y);f=smoothstep(0.,.07,ph)*exp(-ph*5.)*1.3;}
 c=vec4(C.rgb*uTint,C.a*uAl*b*f);if(v.z<1e-4||c.a<.0008){gl_Position=vec4(9.,9.,9.,1.);return;}
 vec2 off=q*(px+uPx)/(uRes*.5);const float n=.012,fr=1e6;gl_Position=vec4(v.x*uF/uAsp+off.x/uAsp*z,v.y*uF+off.y*z,(fr+n)/(fr-n)*z-2.*fr*n/(fr-n),z);q*=(px+uPx)/px;}`,
COMMON+`in vec2 q;in vec4 c;in float vb;flat in vec2 s;uniform float uFl,uT;uniform vec3 uLit;out vec4 o;
void main(){float r=length(q),ty=floor(s.y+.5);if(r>1.25)discard;vec3 k=c.rgb;float a=0.;
 if(vb>.5&&ty!=1.&&ty!=2.){a=smoothstep(1.05,.9,r)*(.75+.5*smoothstep(.5,.95,r));}
 else if(ty==0.||ty==6.){a=exp(-r*r*5.5);k+=vec3(.6)*exp(-r*r*18.);}
 else if(ty==3.){float g=max(1.-r,0.);a=g*g*g*(.35+.65*g);}
 else if(ty==1.){float an=s.x*6.283,ti=.25+.75*fract(s.x*17.3);vec2 p=mat2(cos(an),-sin(an),sin(an),cos(an))*q;p.y/=ti;float R=length(p);if(R>1.2)discard;float sp=fract(s.x*31.7);float th=atan(p.y,p.x);float ar=pow(.5+.5*cos(2.*th-log(R+.05)*6.*(sp>.5?1.:-1.)+(nz(p*.3+s.x).x-.5)*3.),2.);float sprl=step(.28,sp);
  float dk=exp(-R*4.2)*smoothstep(1.2,.5,R);a=dk*mix(1.,.35+1.5*ar*smoothstep(.05,.3,R),sprl)+exp(-R*R*60.)*1.6;k=mix(vec3(1.,.82,.62),mix(vec3(1.,.8,.6),k,smoothstep(.05,.45,R)),sprl);}
 else if(ty==2.){float rim=smoothstep(.72,.97,r)*smoothstep(1.02,.97,r);vec2 p=q*1.7+s.x*40.;vec4 n=nz(p*.055),m=nz(p*.12+n.xy*.04);float w=1.-abs(2.*n.x-1.),w2=1.-abs(2.*m.y-1.);float web=pow(w,9.)*1.1+pow(w2,12.)*.5;vec2 nc=q-vec2(.22*cos(s.x*50.),.22*sin(s.x*50.));float nu=smoothstep(.34,.26,length(nc));float bd=smoothstep(1.,.93,r);
  a=rim*.55+bd*(.07+.16*(1.-r*r)+web*.62*(1.-r*.5)*(1.-nu*.7)+nu*.12);k=mix(k,vec3(.95,1.,.55),clamp(web*.7,0.,1.));k=mix(k,vec3(.35,.95,.55),nu*.45);}
 else if(ty==4.){if(r>1.)discard;vec3 N=vec3(q,sqrt(1.-r*r));vec4 n=nz(q*.13+.3),m=nz(q*.45);float mare=smoothstep(.45,.62,n.x);float cr=smoothstep(.6,.9,m.y);k*=mix(1.,.55,mare)*(.8+.4*m.x+.4*cr);k*=.012+1.05*pow(max(dot(N,uLit),0.),.8);a=smoothstep(1.,.985,r);}
 else if(ty==5.){float g=max(1.-r,0.);a=exp(-r*r*2600.)*9.+exp(-r*30.)*.75+pow(g,7.)*.07;k=mix(k,vec3(1.),exp(-r*r*500.));}
 o=vec4(k*c.a*a,0.);}`);
function sprites(list){const n=list.length,f=new Float32Array(n*11);list.forEach((s,i)=>f.set([...s.p,...s.c,s.s,s.r??rnd(),s.m??.7,s.t??0],i*11));const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);[[0,3,0],[1,4,12],[2,4,28]].forEach(([l,s,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,44,o);gl.vertexAttribDivisor(l,1)});return{v,n}}
const starCol=()=>{const t=rnd();return t<.12?[1,.72,.48]:t<.35?[1,.9,.74]:t<.75?[.95,.97,1]:[.68,.8,1]};
const lum=()=>.10+1.5*Math.pow(rnd(),7)+.22*rnd()*rnd();
// real local star shells: the stars seen from the field are the ones we later fly out through
const SH=[16.75,17.4,18.05,18.7,19.35,19.9].map(e=>({U:P10(e),b:sprites(Array.from({length:1700},()=>{let p=mul(nrm(ball()),.10+1.05*Math.pow(rnd(),.66));const h=dot(p,GN);if(e>18.8)p=add(p,GN,-h*(1-.35*P10(18.8-e)*1.5));if(e<17&&len(p)<.09)p=mul(nrm(p),.1);const l=lum();return{p,c:[...starCol(),l],s:.0004,m:.42+.5*l,t:0}}))}));
const galStars=(()=>{const a=[];while(a.length<15000){const r=-Math.log(1-rnd()*.955)/2.9;if(r>1.05||r<.05)continue;let th=rnd()*6.2832;const ph=2*th-2*Math.log(r/.16)/Math.tan(.27);if(rnd()>.1+.9*Math.pow(.5+.5*Math.cos(ph),2.4))continue;const x=r*Math.cos(th)+.52*1,y=r*Math.sin(th),z=gau()*.007;const pk=rnd()<.10;a.push({p:add(add(mul(GC,x),mul(GB,y)),mul(GN,z)),c:pk?[1,.42,.52,.5]:[...(rnd()<.7?[.7,.82,1]:[1,.86,.7]),.12+.5*Math.pow(rnd(),4)],s:pk?.004:.0009,m:.5,t:pk?3:0})}return sprites(a)})();
const galaxies=[22.35,23.15,24,24.75].map((e,k)=>({U:P10(e),e,b:sprites((k?[]:[{p:mul(nrm(add(add(GC,GB,.9),GN,.35)),.95),c:[.72,.84,1,1.3],s:.034,r:.873,m:.8,t:1},{p:mul(nrm(add(add(GC,GB,.55),GN,.75)),.99),c:[.7,.85,1,.9],s:.013,r:.44,m:.7,t:1},{p:mul(nrm(add(GB,GN,-.8)),.075),c:[.8,.88,1,.8],s:.0062,r:.22,m:.7,t:3},{p:mul(nrm(add(add(GB,GN,-.6),GC,-.35)),.09),c:[.8,.88,1,.7],s:.004,r:.62,m:.7,t:3}]).concat(Array.from({length:[34,240,1300,2800][k]},()=>{let p=ball();if(k)p=mul(nrm(p),(k===1?.34:.10)+1.1*Math.pow(rnd(),.8));const big=5e20*(.12+1.2*Math.pow(rnd(),2.2))/P10(e);return{p,c:[.72,.84,1,k?.9+.8*rnd():.4],s:big*(k?5.:.6),m:1.05,t:k?1:3}})))}));
/* the web of galaxies; the same network, much larger, is the firefly's air tubes */
const WEB=(()=>{const N=820,P=[[0,0,0]];while(P.length<N){const p=mul(ball(),1);if(P.every(q=>len(add(p,q,-1))>.09||rnd()<.03))P.push(p)}const E=new Set(),fil=[];P.forEach((p,i)=>{P.map((q,j)=>[len(add(p,q,-1)),j]).sort((a,b)=>a[0]-b[0]).slice(1,4+(i%3===0?1:0)).forEach(([d,j])=>{if(d<.30)E.add(i<j?i*1000+j:j*1000+i)})});const pts=[];
 const wt=P.map(()=>.35+1.3*Math.pow(rnd(),2));wt[0]=.4;const tn=()=>{const t=rnd();return t<.3?[1,.86,.7]:t<.75?[.86,.9,1]:[.66,.78,1]};
 for(const k of E){const a=P[k/1000|0],b=P[k%1000],L=len(add(a,b,-1)),m=add(mul(add(a,b),.5),ball(),L*.2),n=Math.round(L*150);for(let i=0;i<n;i++){let t=rnd();t=t<.5?.5*Math.pow(2*t,1.35):1-.5*Math.pow(2-2*t,1.35);let p=add(add(mul(a,(1-t)*(1-t)),mul(m,2*t*(1-t))),mul(b,t*t));const w=.0035+.011*Math.pow(Math.abs(2*t-1),3);p=add(p,[gau(),gau(),gau()],w);if(len(p)<1)pts.push({p,c:[...tn(),.10+.55*Math.pow(rnd(),4)],s:.0004+.0003*rnd(),m:.6,t:0})}}
 P.forEach((q,j)=>{const n=16*wt[j]|0;for(let i=0;i<n;i++)pts.push({p:add(q,[gau(),gau(),gau()],.011*wt[j]),c:[1,.88,.72,.2+.6*rnd()*rnd()],s:.0006,m:.62,t:0});fil.push({p:q,c:[1,.78,.52,.20*wt[j]],s:.045*wt[j],m:.6,t:3})});
 for(const k of E){const a=P[k/1000|0],b=P[k%1000],L=len(add(a,b,-1));for(let i=0;i<L*34;i++){const t=rnd();fil.push({p:add(add(mul(a,1-t),mul(b,t)),ball(),.012),c:[.42,.50,1,.050],s:.026,m:.6,t:3})}}
 return{p:sprites(pts),f:sprites(fil),n:pts.length}})();
/* cells of the lantern */
const CELLS=(()=>{const a=[],R=15,g=[];for(let i=0;i<60000&&a.length<1500;i++){const p=mul(ball(),R),l=len(p);if(l<1.95)continue;if(g.some(q=>{const d=add(p,q,-1);return dot(d,d)<3.6}))continue;g.push(p);const t=rnd();a.push({p,c:[.62+.2*t,1,.22+.12*t,.30+.35*rnd()],s:.95+.12*rnd(),m:.6,t:2})}return sprites(a)})();
const ONE=sprites([{p:[0,0,0],c:[.70,1,.28,1],s:1.04,r:.13,m:.6,t:2}]);
const ROS=sprites(Array.from({length:2600},()=>{const p=ball();return{p:[p[0]*1.25,p[1]*.52,p[2]*.95],c:[.66,1,.24,.05+.10*rnd()],s:.05+.05*rnd(),m:.6,t:3}}));
const RO2=sprites((()=>{const a=[],g=[];for(let i=0;i<40000&&a.length<(opt.low?700:1100);i++){const b=ball(),p=[b[0]*1.3,b[1]*.62,b[2]*1.0];if(len(p)<.12||g.some(q=>{const d=add(p,q,-1);return dot(d,d)<.0105}))continue;g.push(p);a.push({p,c:[.60+.2*rnd(),1,.20+.1*rnd(),.4+.5*rnd()],s:.066+.02*rnd(),m:.6,t:2})}return a})());
const GL1=t=>sprites([{p:[0,0,0],c:[1,1,1,1],s:1,r:.5,m:1.1,t}]),SOFT=GL1(3),DOT=GL1(0),SUNS=sprites([{p:[0,0,0],c:[1,.93,.80,1],s:1,r:.5,m:1.5,t:5}]),MOON=sprites([{p:[0,0,0],c:[.93,.92,.88,1],s:1,r:.5,m:.9,t:4}]);
/* cities: 15,570 real places, brightness from population */
const LAT0=30.55,LON0=75.95;const toLocal=(la,lo)=>{const a=la*D,b=(lo-LON0)*D,s0=Math.sin(LAT0*D),c0=Math.cos(LAT0*D),X=Math.cos(a)*Math.sin(b),q=Math.cos(a)*Math.cos(b),Z=Math.sin(a);const n=-s0*q+c0*Z;const up=c0*q+s0*Z;return[X,up,-n]};
const NEARC=[];const CITY=(()=>{const B=DATA.cities,dv=new DataView(B.buffer,B.byteOffset,B.length),a=[],reg=[];for(let i=0;i<B.length;i+=5){const la=dv.getInt16(i,true)/32767*90,lo=dv.getInt16(i+2,true)/32767*180,pop=P10(3+B[i+4]/60);const n=toLocal(la,lo);const h=1-n[1];if(h<2e-7)continue;const p=[n[0]*6.371,(n[1]-1)*6.371,n[2]*6.371];const s=.00042*Math.pow(pop,.36)*.17,w=rnd();const c=w<.7?[1,.70,.36]:w<.9?[1,.84,.6]:[.85,.92,1];const l=clamp(.10+.16*(L10(pop)-3.2),.08,.95);a.push({p,c:[...c,l],s,m:.5+.22*Math.max(0,L10(pop)-4.5),t:0});if(pop>3e5)a.push({p,c:[1,.58,.26,.10*(L10(pop)-5)],s:s*6,m:.8,t:3});
  NEARC.push([p,pop,h]);if(h<3.2e-3&&h>1e-7)for(let k=0;k<Math.min(h<4e-5?260:90,h<4e-5?pop/140:4+pop/2600);k++){const r=Math.sqrt(pop)*.0000052*(.3+Math.abs(gau())),t=rnd()*6.283;reg.push({p:add(p,[Math.cos(t)*r,0,Math.sin(t)*r]),c:[1,rnd()<.7?.68:.88,rnd()<.7?.34:.7,.35+.5*rnd()],s:.0000045,m:.6,t:0})}}
 const nc=NEARC.filter(c=>c[2]<9e-4);nc.forEach(([p,pop],i)=>{nc.map((c,j)=>[len(add(p,c[0],-1))/Math.pow(c[1],.12),j]).sort((a,b)=>a[0]-b[0]).slice(1,3).forEach(([_,j])=>{const q=nc[j][0],L=len(add(p,q,-1)),n=Math.min(34,L/.0011|0),bend=mul(ball(),L*.10);for(let k=1;k<n;k++){if(rnd()<.35)continue;const t=k/n+.3*(rnd()-.5)/n,m=add(add(mul(p,1-t),mul(q,t)),bend,4*t*(1-t));const f=6.371/len(add(m,[0,6.371,0]));const w=mul(add(m,[0,6.371,0]),f);reg.push({p:[w[0],w[1]-6.371,w[2]],c:[1,.64,.32,.35+.4*rnd()],s:.000007,m:.55,t:0})}})});
 return{far:sprites(a),near:reg.length?sprites(reg):null,n:a.length}})();
/* villages near the field, unit = metre */
const VILL=(()=>{const a=[];for(let v=0;v<(opt.low?520:760);v++){const r=900+30000*Math.pow(rnd(),.62)*(rnd()<.45?1:1+2.2*rnd()),t=rnd()*6.283;let x=Math.cos(t)*r,z=Math.sin(t)*r;if(v%5<3){const c=.92,q=-.39,a=x*c-z*q,b=x*q+z*c,g=v%2?3100:4300,A=v%2?Math.round(a/g)*g+gau()*110+520:a,B=v%2?b:Math.round(b/g)*g+gau()*110+700;x=A*c+B*q;z=-A*q+B*c;if(Math.hypot(x,z)<800)x+=1500}const n=16+60*rnd()*rnd()|0,R=70+230*rnd();a.push({p:[x,3,z],c:[1,.60,.26,.055+.05*rnd()],s:R*3.2,m:.6,t:3});for(let i=0;i<n;i++){const q=rnd()*6.283,k=R*Math.sqrt(rnd()),w=rnd();a.push({p:[x+Math.cos(q)*k,2.5+3*rnd()-H0,z+Math.sin(q)*k],c:w<.72?[1,.66,.30,.75]:[.86,.94,1,.65],s:.9+.8*rnd(),m:.65,t:0})}}
 for(let i=0;i<46;i++){const s=i%2?1:-1;a.push({p:[336+ (i>>1)*0+7*s, 5, (i-23)*48],c:[1,.62,.28,.5],s:.7,m:.6,t:0})}return sprites(a)})();
const BULB=[-13,2.35-H0,36];
const HOME=sprites([{p:BULB,c:[1,.70,.34,1.6],s:.10,m:1,t:0},{p:BULB,c:[1,.55,.22,.42],s:3.2,m:1,t:3}]);
const FLIES=sprites(Array.from({length:90},(_,i)=>{const r=.35+ (i<30?2.6:17)*Math.sqrt(rnd()),t=rnd()*6.283;return{p:[Math.cos(t)*r,-.12+.75*rnd(),Math.sin(t)*r],c:[.68,1,.22,1.1],s:.004,m:.75,t:6}}));
/* ---------- meshes ---------- */
const MV=[];function M(){const o={p:[],i:[]};return o}
// vertex: pos3 nor3 col3 mat(gloss, emit, kind)  -> 12 floats
function surf(o,nu,nv,fn){const b=o.p.length/12,g=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)g.push(fn(i/nu,j/nv));for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const G=(a,c)=>g[clamp(a,0,nu)*(nv+1)+clamp(c,0,nv)];const a=G(i+1,j),c=G(i-1,j);let d=G(i,j+1),e=G(i,j-1);if(o.wrap){d=G(i,j===nv?1:j+1);e=G(i,j===0?nv-1:j-1)}let n=cross(add(a.p,c.p,-1),add(d.p,e.p,-1));if(len(n)<1e-9)n=a.n0||[0,1,0];n=mul(nrm(n),o.flip?-1:1);const q=G(i,j);o.p.push(...q.p,...n,...q.c,...(q.m||[.3,0,0]))}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j,c=a+nv+1;o.i.push(a,c,a+1,a+1,c,c+1)}}
const cr=(P,t)=>{const n=P.length-1,x=clamp(t,0,1)*n,i=Math.min(n-1,x|0),f=x-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)];return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))};
function tube(o,P,rad,col,mat,nu=14,nv=8){o.wrap=true;surf(o,nu,nv,(u,v)=>{const c=cr(P,u),e=nrm(add(cr(P,Math.min(1,u+.02)),cr(P,Math.max(0,u-.02)),-1));let s=nrm(cross(e,Math.abs(e[1])<.9?[0,1,0]:[1,0,0])),t=cross(e,s);const r=rad(u),a=v*6.2832;return{p:add(add(c,s,Math.cos(a)*r),t,Math.sin(a)*r),c:typeof col==='function'?col(u,v):col,m:mat}});o.wrap=false}
function ell(o,c,r,col,mat,nu=14,nv=18){o.wrap=true;surf(o,nu,nv,(u,v)=>{const e=(u-.5)*Math.PI*.999,a=v*6.2832;return{p:[c[0]+r[0]*Math.sin(e),c[1]+r[1]*Math.cos(e)*Math.sin(a),c[2]+r[2]*Math.cos(e)*Math.cos(a)],c:typeof col==='function'?col(u,v):col,m:mat}});o.wrap=false}
const FLY=M(),WING=M(),LEAF=M();
{const o=FLY,A=[[-2.95,.12,.10,.10,-.62],[-2.6,.66,.42,.46,-.52],[-1.8,1.12,.66,.80,-.34],[-.7,1.36,.80,.98,-.16],[.5,1.46,.86,1.0,-.04],[1.8,1.46,.86,.94,.04],[3,1.42,.86,.84,.08],[4,1.30,.84,.78,.08],[5,1.05,.7,.62,.05],[5.8,.6,.4,.4,0]];
 // abdomen and thorax; three pale lantern plates under the tail
 o.wrap=true;surf(o,88,40,(u,v)=>{const r=cr(A,u),x=r[0],a=v*6.2832,sn=Math.sin(a),cs=Math.cos(a);const sg=(x+2.75)/.92,f=sg-Math.floor(sg),ab=x<3.3;const rg=ab?1-.10*Math.pow(1-f,4)-.03*f:1;const h=sn>0?r[2]:r[3];const n=Math.floor(sg);const lan=ab&&n<=3&&sn<.5;const edge=Math.pow(1-f,4)+Math.pow(f,14);
  const c=lan?[.80,.86,.46].map(z=>z*(1-.35*edge)):sn<-.2?[.34,.20,.11].map(z=>z*(.7+.5*edge)):[.12,.075,.05].map(z=>z*(1+.8*edge));return{p:[x,r[4]+Math.sign(sn)*Math.pow(Math.abs(sn),.86)*h*rg,cs*r[1]*rg],c,m:[lan?.35:.5,lan?(1-.72*edge)*(n===3?.6:1)*(1-.6*ss(.1,.5,sn)):0,lan?1:0]}});
 // shield over the head
 surf(o,22,40,(u,v)=>{const a=v*6.2832,sn=Math.sin(a),cs=Math.cos(a);const x=4.35+u*3.0,w=1.62*Math.pow(Math.max(0,1-Math.pow(u,2.6)),.5)*(.88+.12*Math.sin(u*3));const up=.62*Math.sqrt(Math.max(0,1-Math.pow(u,2.4)))+.05;const z=cs*w,k=z/1.62;const dk=ss(.62,.30,Math.hypot((x-5.5)/1.5,k*1.35));const rim=ss(.8,1,Math.abs(cs));const y=.20+(sn>0?up*Math.pow(sn,.8):.10*sn)-.16*k*k-.16*u;return{p:[x,y,z],c:[.95-.72*dk,.50-.40*dk,.26-.20*dk].map(q=>q*(1-.25*rim)*.8),m:[.55,0,3]}});o.wrap=false;
 ell(o,[6.35,-.32,0],[.72,.42,.62],[.07,.05,.04],[.6,0,0]);{const q=(x,y,z,n,l,c)=>{const b=add([x,y,z],n,-.03),t=add(add(b,n,l*.62),[-l*.75,0,0]),w=mul(nrm(cross(n,[1,0,.01])),.0075),k=o.p.length/12;for(const p of[add(b,w),add(b,w,-1),t])o.p.push(...p,...n,...c,.4,0,0);o.i.push(k,k+1,k+2,k+2,k+1,k)};for(let i=0;i<1500;i++){const u=.12+.80*rnd(),a=rnd()*6.283,R1=cr(A,u),sn=Math.sin(a),cs=Math.cos(a),h=sn>0?R1[2]:R1[3];if(R1[0]<.75&&sn<.5&&rnd()<.8)continue;q(R1[0],R1[4]+Math.sign(sn)*Math.pow(Math.abs(sn),.86)*h,cs*R1[1],nrm([0,sn*1.1,cs]),.13+.20*rnd(),[.42,.30,.16])}for(let i=0;i<700;i++){const u=rnd(),a=rnd()*3.1416,x=4.4+u*2.7,w=1.60*Math.pow(1-Math.pow(u,2.6),.5)*(.88+.12*Math.sin(u*3)),z=Math.cos(a)*w,kk=z/1.62;q(x,.20+(.62*Math.sqrt(1-Math.pow(u,2.4))+.05)*Math.pow(Math.sin(a),.8)-.16*kk*kk-.16*u,z,nrm([.15,Math.sin(a)+.2,Math.cos(a)]),.10+.13*rnd(),[.62,.44,.22])}}
 for(const s of[1,-1]){ell(o,[6.62,-.30,.50*s],[.40,.40,.36],[.012,.012,.016],[1.6,0,4],18,22);
  tube(o,[[7.0,-.18,.2*s],[7.7,.25,.55*s],[8.6,.72,1.05*s],[9.7,.86,1.75*s],[10.7,.55,2.4*s]],u=>.085*(1-.45*u)*(.72+.45*Math.abs(Math.sin(u*Math.PI*11))),[.10,.07,.05],[.5,0,0],66,7);
  tube(o,[[7.05,-.5,.18*s],[7.35,-.75,.25*s],[7.5,-1.05,.2*s]],u=>.05,[.2,.12,.07],[.4,0,0],6,6);
  [[5.0,6.9,8.0],[4.0,3.9,4.2],[3.0,1.3,.2]].forEach(([x,kx,fx],i)=>{const kn=[(x+kx)/2+.1*(i-1),-.35-.1*i,(1.75+.15*i)*s],ft=[fx,-2.24-(i===0?.05:0)-(i===2?.02:0),(1.35+.1*i)*s];tube(o,[[x,-.55,.62*s],[(x*2+kn[0])/3,-.55,1.2*s],kn],u=>.15*(1-.3*u),[.42,.22,.10],[.5,0,0],8,8);tube(o,[kn,[(kn[0]+ft[0])/2,-1.35,(1.68+.1*i)*s],ft],u=>.085*(1-.4*u),[.20,.11,.06],[.5,0,0],10,7);tube(o,[ft,[ft[0]+.35*Math.sign(ft[0]-x+.01),-2.28,ft[2]+.08*s],[ft[0]+.7*Math.sign(ft[0]-x+.01),-2.24,ft[2]+.16*s]],u=>.045*(.7+.5*Math.abs(Math.sin(u*12))),[.12,.07,.04],[.4,0,0],12,6)});
  // wing cases, lifted
  const sh=(W,L,B,hinge,pit,spl,roll,fn)=>surf(W,34,16,(u,v)=>{const q=v*2-1,w=B*Math.pow(Math.max(0,1-Math.pow(Math.abs((u-.44)/.565),3.2)),.55);const lx=-L*u,lz=(q*w+w*.55)*s,ly=fn.y(u,q);const cr1=Math.cos(roll),sr=Math.sin(roll);let y=ly*cr1+lz*s*sr,z=(lz*s*cr1-ly*sr)*s;let x=lx*Math.cos(pit)-0,Y=y+(-lx)*Math.sin(pit);let X=x*Math.cos(spl),Z=z+(-x)*Math.sin(spl)*s;return{p:[hinge[0]+X,hinge[1]+Y,hinge[2]*s+Z],c:fn.c(u,q),m:fn.m}});
  o.flip=s<0;sh(o,7.0,1.12,[4.45,.72,.24],.66,.50,1.0,{y:(u,q)=>.16-.42*q*q-.2*u*u,c:(u,q)=>{const e=ss(.72,.93,Math.abs(q));const st=.85+.15*Math.cos(q*16);return[.115+.62*e,.062+.36*e,.042+.13*e].map(z=>z*st)},m:[.75,0,5]});o.flip=false;
  sh(WING,8.6,2.0,[4.2,.62,.3],.52,.80,.95,{y:(u,q)=>.05*Math.sin(u*9)+.06*Math.sin(q*7),c:(u,q)=>[u,q*.5+.5,1],m:[1,0,2]})}
 const P=[[-.115,-.47,.03],[-.085,-.22,.016],[-.045,-.055,.005],[-.016,-.0085,.0006],[-.004,-.00345,0],[.004,-.0024,0],[.012,-.0030,0],[.026,-.0095,-.001],[.055,-.05,-.008],[.075,-.12,-.018]].map(p=>mul(p,1000));
 surf(LEAF,120,10,(u,v)=>{const c=cr(P,u),e=nrm(add(cr(P,Math.min(1,u+.01)),cr(P,Math.max(0,u-.01)),-1));const sd=nrm(cross(e,[0,1,.0001])),up=cross(sd,e),q=v*2-1,w=4.1*Math.pow(Math.max(0,1-u),.34)*(.45+.55*ss(0,.25,u));return{p:add(add(c,sd,q*w),up,w*.30*q*q-.05+.05*Math.cos(q*40)),c:[.17+.12*Math.exp(-q*q*60),.40+.16*Math.exp(-q*q*60),.12],m:[.45,0,6]}});
 [[-6.5,1.6],[-9.2,-1.2],[9.6,-1.6],[11.8,1.0],[14.5,-.5],[-12,.8],[8.1,2.3],[17,1.2],[-4.4,-2.3]].forEach(([x,z],i)=>{let t=.3;for(let k=0;k<40;k++){const c=cr(P,.2+k*.015);if(c[0]<=x)t=.2+k*.015}const c=cr(P,t),r=.34+.42*((i*37%10)/10);ell(LEAF,[x,c[1]+r*.55+.25*Math.abs(z)*.3,z],[r,r*.82,r],[.5,.7,.6],[2,0,7],12,16)})}
const TREE=M();{for(let i=0;i<190;i++){const h=rnd(),a=rnd()*6.283,r=(.10+.9*Math.sqrt(rnd()))*Math.sin(Math.PI*Math.pow(h,.62))*.155+.01;const c=[Math.cos(a)*r,.10+.9*h,Math.sin(a)*r],s=.030+.03*rnd(),t=nrm(ball()),b=nrm(cross(t,ball())),n=nrm(add([c[0]*3,.4,c[2]*3],ball(),.6)),k=TREE.p.length/12;for(const[x,y]of[[-1,-1],[1,-1],[-1,1],[1,1]])TREE.p.push(...add(add(c,t,x*s),b,y*s),...n,.050,.095,.045,.05,0,8);TREE.i.push(k,k+1,k+2,k+2,k+1,k+3)}tube(TREE,[[0,0,0],[0,.4,0],[0,.8,0]],u=>.011*(1-.7*u),[.06,.05,.045],[0,0,8],3,5)}
const HUT=M();{const bx=(x0,x1,y0,y1,z0,z1,c)=>{for(const[n,f]of[[[1,0,0],(a,b)=>[x1,a?y1:y0,b?z1:z0]],[[-1,0,0],(a,b)=>[x0,a?y1:y0,b?z1:z0]],[[0,1,0],(a,b)=>[a?x1:x0,y1,b?z1:z0]],[[0,0,1],(a,b)=>[a?x1:x0,b?y1:y0,z1]],[[0,0,-1],(a,b)=>[a?x1:x0,b?y1:y0,z0]]]){const k=HUT.p.length/12;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])HUT.p.push(...f(a,b),...n,...c,.05,0,9);HUT.i.push(k,k+1,k+2,k+2,k+1,k+3)}};
 const X=-14.5,Z=38;bx(X-2,X+2,0,2.7,Z-1.5,Z+1.5,[.36,.17,.11]);bx(X-2.3,X+2.3,2.7,2.9,Z-1.8,Z+1.8,[.30,.28,.26]);bx(X-.45,X+.45,0,1.9,Z-1.53,Z-1.5,[.05,.05,.06]);bx(X+2,X+5,0,.9,Z-1,Z+1,[.30,.27,.24]);bx(X+2.2,X+4.8,.7,.91,Z-.8,Z+.8,[.03,.05,.06]);bx(X-6,X+7,-.05,.18,Z-3,Z+3,[.16,.125,.09]);for(let i=0;i<4;i++)bx(X-4.2+(i&1)*1.6,X-4.1+(i&1)*1.6,.18,.62,Z-1.7+(i>>1)*.8,Z-1.6+(i>>1)*.8,[.2,.12,.07]);bx(X-4.25,X-2.45,.60,.66,Z-1.75,Z-.75,[.42,.36,.27])}
function mesh(o,inst,comps){const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.p),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,3,24],[3,3,36]].forEach(([l,s,f])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,48,f)});const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(o.i),gl.STATIC_DRAW);let ni=1;if(inst){ni=inst.length/8;const c=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(inst),gl.STATIC_DRAW);[4,5].forEach((l,k)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,k*16);gl.vertexAttribDivisor(l,1)})}return{v,n:o.i.length,ni,inst:!!inst}}
// rice: a tuft of curved blades
const TUFT=M();for(let b=0;b<(opt.low?5:6);b++){const a=b*1.05+.3*Math.sin(b*7),ln=.75+.4*((b*37%10)/10),lean=.25+.5*((b*53%10)/10);const N=opt.low?3:5;const k=TUFT.p.length/12;for(let i=0;i<=N;i++){const t=i/N,r=lean*t*t*.75+.03,y=ln*(t-.28*lean*t*t*t),w=.013*Math.pow(1-t,.6)*(.5+t)*1.6+.0008;for(const s of[-1,1])TUFT.p.push(Math.cos(a)*r-Math.sin(a)*w*s,y,Math.sin(a)*r+Math.cos(a)*w*s,Math.cos(a)*.35,.9,Math.sin(a)*.35,.14,.34,.12,.35,t,10);if(i<N){const q=k+i*2;TUFT.i.push(q,q+1,q+2,q+2,q+1,q+3)}}}
const inst=[];{const cam=[];for(let u=-1.75;u<-.1;u+=.05){const[a,e]=path(u);cam.push(mul(dirAE(a,e),P10(u)))}const put=(x,z,h)=>{for(const c of cam)if(Math.hypot(x-c[0],z-c[2])<.05+.09*Math.hypot(c[0],c[2]))return;if(Math.hypot(x+.06,z)<.05)return;if(x>-21&&x<-7&&z>34&&z<42)return;inst.push(x,-H0,z,h,rnd()*6.283,rnd(),rnd(),0)};
 for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){const x=i*.2+gau()*.015,z=j*.17+gau()*.015;for(let k=0;k<2;k++)put(x+gau()*.02,z+gau()*.02,.34+.09*rnd())}
 for(let i=-56;i<=56;i++)for(let j=-66;j<=66;j++){const x=i*.2,z=j*.17;if(Math.abs(i)<=15&&Math.abs(j)<=15)continue;const q=Math.hypot(x,z);if(q<11.2&&rnd()<1.15-q/11.5)put(x+gau()*.02,z+gau()*.02,.34+.10*rnd())}
 for(let i=0;i<(opt.low?11000:17000);i++){const r=3+44*Math.pow(rnd(),.85),t=rnd()*6.283;put(Math.round(Math.cos(t)*r/.2)*.2,Math.sin(t)*r,.36+.1*rnd())}}
const ti=[];{const T=(x,z,h)=>ti.push(x,-H0,z,h,rnd()*6.283,rnd(),rnd(),0);for(let k=0;k<46;k++){T(-150.9+gau(),k*13-260+gau()*2,15+7*rnd())}for(let k=0;k<34;k++)T(k*14-330,100.6+gau()*.6,13+8*rnd());for(let k=0;k<60;k++)T(323+gau(),k*15-450,14+8*rnd());for(let k=0;k<70;k++){const r=170+900*rnd(),t=rnd()*6.283;T(Math.round(Math.cos(t)*r/60.35-.5)*60.35+30.2,Math.sin(t)*r,8+12*rnd())}T(-21,43,9);T(-19,40.5,6.5);T(-7.5,42,7.5)}
const mFly=mesh(FLY),mWing=mesh(WING),mLeaf=mesh(LEAF),mHut=mesh(HUT),mTuft=mesh(TUFT,inst),mTree=mesh(TREE,ti);
const pM=prog(`layout(location=0)in vec3 P;layout(location=1)in vec3 N;layout(location=2)in vec3 C;layout(location=3)in vec3 A;layout(location=4)in vec4 I;layout(location=5)in vec4 J;uniform float uInst,uK,uF,uAsp,uT,uKm,uGrow,uFlut;uniform vec3 uC,uRt,uUp,uFw,uOff;out vec3 n,c,w,a,lp;out float rz;
void main(){vec3 p=P;n=N;lp=P;c=C;float cs=1.,sn=0.;if(uInst>.5){float h=I.w*uGrow;cs=cos(J.x);sn=sin(J.x);if(A.z>9.5){float wv=sin(uT*1.1+I.x*1.7+I.z*1.3)*.5+sin(uT*2.3+I.x*.6-I.z*2.)*.25;p.x+=wv*.07*A.y*A.y;}if(A.z>7.5&&A.z<8.5){float wd=.75+1.9*J.y*J.y;p.xz*=wd;p.y=mix(p.y,pow(p.y,.8),J.z);}p=vec3(cs*p.x-sn*p.z,p.y,sn*p.x+cs*p.z)*h+I.xyz;n=vec3(cs*n.x-sn*n.z,n.y,sn*n.x+cs*n.z);c*=.7+.6*J.y;}
 else{if(uFlut>0.){float s=sign(p.z);p.y+=sin(uT*38.)*.10*(4.2-p.x)*.35;}p=p*uKm+uOff;}
 w=p;a=A;vec3 r=p*uK-uC;vec3 v=vec3(dot(r,uRt),dot(r,uUp),dot(r,uFw));rz=v.z;const float ne=.012,fr=1e6;gl_Position=vec4(v.x*uF/uAsp,v.y*uF,(fr+ne)/(fr-ne)*v.z-2.*fr*ne/(fr-ne),v.z);}`,
COMMON+`in vec3 n,c,w,a,lp;in float rz;uniform sampler2D SK;uniform float uK,uT,uFl,uD,uFade,uAmb,uCell;uniform vec3 uC,uMoon,uBulb;uniform float uAp;out vec4 o;float coc(){return clamp((abs(rz-1.)/rz-.32)*1.15,0.,1.)*clamp(uAp*12.,0.,1.);}${skyUV}
void main(){vec3 N=normalize(n),V=normalize(uC/uK-w);if(!gl_FrontFacing&&a.z>1.5)N=-N;if(dot(N,V)<0.)N=normalize(N-1.02*dot(N,V)*V);float k=floor(a.z+.5);
 if(uFade<1.&&h2(gl_FragCoord.xy)>uFade)discard;
 vec3 al=c;float gls=a.x;vec3 e=vec3(0.);float r=length(w);vec3 L=-w/max(r,1e-5);const vec3 GR=vec3(.60,1.,.16);
 float at=uFl/(1.+pow(r/.0075,2.));float wrap=max(dot(N,L)*.75+.25,0.);
 vec3 R=reflect(-V,N);vec3 sk=textureLod(SK,skyUV(R),2.).rgb;float up=N.y*.5+.5;float fr=pow(1.-max(dot(N,V),0.),4.);
 vec3 amb=mix(vec3(.010,.014,.020),vec3(.045,.064,.105),up)*uAmb;vec3 moon=vec3(.30,.38,.55)*max(dot(N,uMoon),0.)*.42*uAmb;
 float back=pow(max(dot(-V,uMoon)*.5+.5,0.),2.)*fr;
 if(k==1.){vec2 vq=vec2(lp.x,lp.y*1.25+lp.z*.55)*8.5,vi=floor(vq);float v1=9.,v2=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){vec2 g=vi+vec2(a,b);vec2 c1=g+.5+.42*vec2(sin(h2(g)*40.),cos(h2(g+7.)*40.));float dd=length(vq-c1);if(dd<v1){v2=v1;v1=dd;}else v2=min(v2,dd);}float ros=mix(1.,.38+.95*smoothstep(.02,.22,v2-v1)*(1.15-.55*v1),smoothstep(.0085,.0035,uD));vec2 q=lp.xz*1.9;float cel=nz(q*.21).x*.3+nz(q*.9).y*.3+pow(nz(q*3.1).z,2.)*.75;e=mix(vec3(.26,.60,.04),vec3(.80,1.,.26),a.y*cel*1.2)*a.y*(.14+uFl*2.7)*mix(.42,1.,smoothstep(.0014,.0075,uD))*(.45+1.1*cel)*ros;al*=.6;}
 if(k==0.||k==3.||k==5.){vec3 g=lp*vec3(1.,1.,1.);vec4 z1=nz(g.xz*.55+g.y*.31),z2=nz(g.xz*1.7+g.y*.9);al*=.62+.50*z1.x+.35*z2.y;N=normalize(N+(vec3(z2.x,z2.y,z2.z)-.5)*(k==5.?.22:.34));if(k==5.){float pit=smoothstep(.62,.80,nz(g.xz*2.6+g.y).w);al*=1.-.45*pit;}gls*=.55+.7*z2.w;R=reflect(-V,N);sk=textureLod(SK,skyUV(R),3.).rgb;}
 if(k==2.){vec2 q=c.xy;float vn=0.;for(float i=0.;i<6.;i++){float y=.08+i*.17+(q.x-.1)*(i-2.5)*.035*sin(q.x*2.);vn=max(vn,smoothstep(.016,.003,abs(q.y-y)));}vn=max(vn,smoothstep(.012,.002,abs(fract(q.x*5.+q.y*.6)-.5)*.2)*step(.35,q.x)*.6);float ed=smoothstep(.06,.0,min(q.y,1.-q.y));
   vec3 ir=.5+.5*cos(6.283*(q.x*1.3+dot(N,V)*1.2+vec3(0.,.33,.67)));vec3 cl=ir*vec3(.10,.13,.17)*(.18+fr*1.2)+GR*at*.30+vec3(.10,.09,.06)*vn*(.5+at*4.)+sk*fr*.45+moon*.12;float A=.05+.40*vn+.22*ed+fr*.16;o=vec4(cl,A*uFade);return;}
 if(k==4.){vec2 f=lp.zy*9.;gls=2.2;}
 if(k==6.){vec2 bs=(lp.xz-vec2(3.3,0.))/vec2(5.6,1.9);al*=1.-.62*exp(-dot(bs,bs)*1.3);for(int i=0;i<3;i++){vec2 ft=vec2(i==0?8.3:i==1?4.5:.0,1.38+.1*float(i));al*=1.-.55*exp(-pow(length((vec2(lp.x,abs(lp.z))-ft)/vec2(.75,.30)),2.));}float v=abs(fract(length(lp.xz)*.0+lp.z*2.6)-.5);al*=.86+.22*v;e+=al*GR*at*1.1*max(-dot(N,L)*.5+.6,0.);}
 if(k==10.){al*=.35+.9*a.y;e+=al*GR*at*.6;}
 vec3 H=normalize(V+uMoon);vec3 hl=normalize(V+L);float sp=pow(max(dot(N,H),0.),70.)*gls*.55,s2=pow(max(dot(N,hl),0.),36.)*gls*at*1.4;
 vec3 col=al*(amb*2.2+moon*2.4)+al*GR*at*wrap*3.4+e+(sk*1.4+vec3(.02,.03,.05)*uAmb)*fr*gls*1.3+vec3(.55,.68,.95)*sp*uAmb*.55+GR*s2+vec3(.35,.46,.75)*back*.10*gls;
 if(k==7.){float ed=pow(1.-max(dot(N,V),0.),2.2);col=sk*(.35+ed*2.)+GR*at*(.25+1.2*pow(max(dot(-N,L),0.),2.)+ed*.5)+vec3(.9,.97,1.)*pow(max(dot(N,H),0.),160.)*1.6+GR*pow(max(dot(N,hl),0.),200.)*uFl*2.+vec3(.02,.05,.03);}
 if(k>=8.){vec3 b=uBulb-w;float bd=length(b);col+=al*vec3(1.,.60,.26)*max(dot(N,b/bd)*.7+.3,0.)*5./(1.+bd*bd*.35);if(k==9.){vec2 bq=vec2(w.x+w.z,w.y)*vec2(4.2,12.);float m=smoothstep(.06,.12,abs(fract(bq.y)-.5)*.9);col*=.75+.35*nz(w.xy*.4+w.z*.3).x;}}
 float ds=length(w-uC/uK);if(k>=8.){float fg=1.-exp(-ds/1700.);col=mix(col,vec3(.013,.019,.032)*uAmb,fg);}
 if(uD<2.5&&k==10.)col*=mix(1.,.30+.7*exp(-ds*1.1),smoothstep(1.2,.15,uD));o=vec4(col,coc());}`);
/* ---------- sky, ground, planet: one fullscreen pass ---------- */
const pG=prog(FSV,COMMON+skyUV+GAL+`in vec2 q;out vec4 o;uniform sampler2D SK,ST,LG,LR;uniform vec3 uRt,uUp,uFw,uSun,uMoon,uC;uniform float uF,uAsp,uD,uT,uR,uH,uU,uGalA,uGalK,uPix,uPl,uFl,uStr;uniform vec3 uGO;uniform float uEx,uFy;
vec3 mw(vec3 d,vec3 c,float k){float lm=max(c.r,max(c.g,c.b));c/=1.+k*lm*3.2;float b=dot(d,GN);vec2 l=vec2(atan(dot(d,GB),dot(d,GC))/6.2831853*8.,b*1.27);vec4 n=nz(l*.25),m=nz(l+n.xy*.09),f=nz(l*3.+m.zw*.10);float g=.30+1.55*n.x*m.x*(.35+1.3*f.x);float du=smoothstep(.36,.66,m.y*.50+n.w*.34+f.y*.20)*exp(-b*b*60.);return c*mix(1.,g*(1.-.88*du)*2.35,k);}
vec3 sky(vec3 d){return mw(d,texture(SK,skyUV(d)).rgb,1.);}
float land(vec2 ll,float w){vec2 r=vec2((ll.x-60.)/40.,(42.-ll.y)/40.);float g=texture(LG,vec2(ll.x/360.+.5,.5-ll.y/180.)).r;float e=smoothstep(.0,.03,min(min(r.x,1.-r.x),min(r.y,1.-r.y)));float a=texture(LR,r).r;return mix((g-.5)*10.*.234,(a-.5)*12.*.039,e);}
vec3 field(vec2 p,float w,float gz,vec3 rd,float dist,out float mir){// p metres from the firefly, w = metres per pixel
 vec2 S=vec2(60.35,67.06);vec2 g=p/S+.5,id=floor(g),f=(g-id)*S,e=min(f,S-f);float h=h2(id+7.3),h3=h2(id*1.7+3.1);if(id==vec2(0.)){h=.1;h3=.5;}
 float rice=step(h,.74);vec3 gA=mix(vec3(.030,.062,.030),vec3(.040,.085,.034),h3),gB=h>.92?vec3(.062,.050,.036):vec3(.024,.050,.022);vec3 c=mix(gB,gA,rice);
 float tx=nz(p*.021).x*.5+nz(p*.13).y*.5;c*=.62+.76*tx;
 float cov=1.-exp(-.27/max(gz,.02));float rows=.5+.5*cos(p.x*31.4159);rows=mix(rows,.5,smoothstep(.02,.09,w));
 float wet=rice*(1.-clamp(cov*1.02,0.,1.))*mix(1.,.55+.9*(1.-rows),.6);mir=wet*(.55+.45*step(h3,.7));
 float bw=max(w*.75,.45);float bund=1.-smoothstep(bw,bw+max(w,.35),min(e.x,e.y));bund*=min(1.,1.1/(w*.55+.6));c=mix(c,vec3(.070,.066,.044),bund*.8);mir*=1.-bund;
 vec2 gr=(p-vec2(332.,97.6))/(S*5.*vec2(1.,1.));gr=abs(fract(gr+.5)-.5)*S*5.;float rw=max(2.1,w*.7);float road=1.-smoothstep(rw,rw+max(w,.8),min(gr.x,gr.y));road*=min(1.,5./(w+2.));c=mix(c,vec3(.105,.088,.066),road);mir*=1.-road;
 float cx=p.x+.32*p.y+850.+60.*sin(p.y*.0011);float cw=max(14.,w);float can=1.-smoothstep(cw,cw+max(w,2.),abs(cx));can*=min(1.,30./(w+8.));c=mix(c,vec3(.012,.02,.03),can);mir=mix(mir,1.,can);float bank=(1.-smoothstep(0.,max(w,5.),abs(abs(cx)-cw-6.)))*min(1.,10./(w+6.));c=mix(c,vec3(.02,.042,.02),bank*.8);
 float al=dot(p,vec2(.83,.56)),ac=dot(p,vec2(-.56,.83))+7600.+1500.*sin(al*.00031+1.)+520.*sin(al*.00093)+140.*sin(al*.0031);float rv=1.-smoothstep(260.+120.*sin(al*.0011),340.+120.*sin(al*.0011)+w,abs(ac));float sb=smoothstep(.52,.62,nz(p*vec2(.00023,.00023)+.2).x)*rv*.8;c=mix(c,vec3(.010,.018,.028),rv);c=mix(c,vec3(.075,.068,.055),sb);mir=mix(mir,1.,rv)*(1.-sb);
 return c;}
void main(){vec2 s=(q*2.-1.)*vec2(uAsp,1.)/uF;vec3 d=normalize(uFw+uRt*s.x+uUp*s.y);float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec3 col=vec3(0.);float hit=0.;
 if(uPl>0.){vec3 oC=vec3(uC.x,uH,uC.z);float b=dot(d,oC)+d.y*uR,c=dot(oC,oC)+2.*uH*uR;float S=b*b-c;
  if(b<0.&&S>0.){hit=1.;float t=c/(-b+sqrt(S));vec3 p=oC+d*t;vec3 n=normalize(vec3(p.x,p.y+uR,p.z)/uR);float cz=max(dot(n,-d),0.);float D=uD;vec2 m=p.xz*D;float w=t*D*uPix/max(cz,.03);
   float mir=0.;vec3 g=vec3(0.);float dz=t*D;
   // latitude, longitude from local offsets
   vec3 k=p/uR;float s0=${Math.sin(LAT0*D).toFixed(7)},c0=${Math.cos(LAT0*D).toFixed(7)};float up=1.+k.y,no=-k.z;float la=asin(clamp(s0*up+c0*no,-1.,1.))*57.29578,lo=${LON0.toFixed(2)}+atan(k.x,c0*up-s0*no)*57.29578;lo=mod(lo+180.,360.)-180.;
   float ld=uU>4.6?land(vec2(lo,la),w):1.;vec2 km=vec2(lo-${LON0.toFixed(2)},la-${LAT0.toFixed(2)})*111.;
   float fA=1.-smoothstep(3.9,5.1,log(w*2000.)/2.302585-.3);if(fA>0.)g=field(m,w,cz,d,dz,mir);
   vec4 a=nz(km*.0021),b4=nz(km*.013),c4=nz(km*.09);float alt=exp(-pow((km.y-60.-(-km.x*.62)+(a.y-.5)*190.)/95.-.9,2.)*1.4)*smoothstep(-900.,-300.,km.x)*smoothstep(1900.,900.,km.x)*step(-40.,km.y+km.x*.62);
   float dry=smoothstep(.35,.7,a.x+.35*smoothstep(27.,20.,la)*0.+.45*smoothstep(-100.,-500.,km.x));vec3 far=mix(vec3(.036,.066,.034),vec3(.105,.085,.058),dry*.8)*(.55+.9*mix(b4.y,c4.x,.45));far=mix(far,vec3(.125,.13,.14)*(.22+.9*pow(1.-abs(2.*nz(km*.047+a.xy*.3).z-1.),3.)*b4.z+.35*c4.w),clamp(alt*1.1,0.,.75));
   g=mix(far,g,fA);mir*=fA;
   float sea=smoothstep(.06,-.06,ld);g=mix(g,vec3(.008,.018,.034),sea);g+=vec3(.018,.034,.04)*exp(-pow(ld*6.,2.))*step(4.6,uU)*(1.-fA);
   vec3 moonc=vec3(.42,.54,.80);float mu=dot(n,uMoon);float dk=mix(.50,1.10,smoothstep(.9,2.2,uU));dk=mix(dk,.44,smoothstep(3.6,5.4,uU));col=g*(vec3(.10,.13,.20)+moonc*max(mu,0.)*1.15)*dk;
   if(mir>0.){float rp=min(1.,.6/(w*8.+.6));vec2 rn=(nz(m*.9+uT*vec2(.010,.014)).xy-.5+(nz(m*.13-uT*.006).zw-.5)*.6)*.055*(.3+.7*rp)*smoothstep(0.,.1,cz);vec3 r=normalize(vec3(d.x+rn.x,abs(d.y)+.004,d.z+rn.y));float F=.10+.90*pow(1.-cz,4.);vec3 sr=sky(r)*1.05+texture(ST,skyUV(r)).rgb*rp+vec3(.007,.012,.024)*(1.+2.*pow(1.-r.y,6.));float mg=max(dot(r,uMoon),0.);vec3 mgl=vec3(.80,.89,1.)*(pow(mg,1400.)*2.2+pow(mg,120.)*.30+pow(mg,14.)*.050)*smoothstep(.6,2.2,uU);col=mix(col,sr*min(F*3.4,1.)+mgl,mir*.94);if(uU<1.6){vec3 fl=normalize(vec3(0.,uFy,0.)-p);col+=vec3(.55,1.,.16)*(pow(max(dot(r,fl),0.),90.)*1.6+pow(max(dot(r,fl),0.),9.)*.10)*uFl*mir*(1.-smoothstep(.6,1.6,uU));}}
   // one firefly lights the leaves and water under it
   float fr=length(vec3(m.x,${H0},m.y));if(uU<1.5)col+=vec3(.55,1.,.15)*g*uFl*3.5/(1.+fr*fr*9.);
   float bd=length(vec3(m-vec2(${BULB[0].toFixed(1)},${BULB[2].toFixed(1)}),2.3));if(uU<3.6)col+=vec3(1.,.55,.22)*(g*9.+.006)/(1.+bd*bd*.30);
   float haze=1.-exp(-dz*exp(-uH*D*.00016)/16000.*(1.-smoothstep(4.,5.2,uU)));col=mix(col,vec3(.007,.011,.021),haze*.9);
   if(uU>4.3){float cv=smoothstep(4.3,6.2,uU);vec2 ge=vec2(lo-76.,la)*.0062;vec4 w1=nz(ge*vec2(.45,.8)+.31);vec2 q1=ge*vec2(1.,1.35)+w1.xy*.34;vec4 cl=nz(q1),c2=nz(mat2(.8,.6,-.6,.8)*ge*5.3+w1.zw*.5),c3=nz(ge*21.+c2.xy*.12);float cc=smoothstep(.44,.95,cl.x*.55+w1.w*.30+(c2.y-.5)*.34+(c3.z-.5)*.20+.05)*cv;float th=cc*(.45+.55*c3.w);float ms=dot(n,uSun);
     col=mix(col,vec3(.060,.078,.115)*(.25+max(mu,0.)),th*.85);
     float day=smoothstep(-.02,.30,ms);vec3 alb=mix(g*5.,vec3(.95),th);col+=alb*day*1.5;vec3 tw=vec3(1.,.40,.16)*exp(-pow((ms-.015)/.055,2.))*.62+vec3(.9,.30,.34)*exp(-pow((ms+.055)/.05,2.))*.14;col+=tw*(.18+1.1*th+.4*(1.-cz));
     float rim=pow(1.-cz,3.4);col+=(vec3(.05,.12,.26)*.55+vec3(.35,.62,1.)*smoothstep(-.20,.25,ms)*1.7+vec3(1.,.42,.18)*exp(-pow((ms+.02)/.10,2.))*1.1)*rim*cv;
     if(uU>6.4){float sp=pow(max(dot(reflect(d,n),uMoon),0.),40.)*sea*(1.-th);col+=vec3(.20,.24,.30)*sp*.5;}}
   if(uU>4.3)col*=1.+0.*ld;
  }
  if(hit<.5){float alt=0.;// air
   vec3 cen=vec3(0.,-uR,0.)-oC;float tc=dot(cen,d);vec3 pp=cen-d*tc;float a=(length(pp)-uR)/uR;vec3 nl=normalize(-pp);float ms=dot(nl,uSun);
   float low=1.-smoothstep(4.2,5.6,uU);col+=low*(vec3(.0045,.0080,.0165)+vec3(.012,.018,.032)*exp(-max(d.y,0.)*7.)+vec3(.018,.012,.007)*exp(-max(d.y,0.)*18.)*(.4+.9*nz(vec2(atan(d.x,d.z)*.12,.3)).x));
   if(uU>4.6&&tc>0.){float cv=smoothstep(4.6,6.3,uU);float H=.0105;float g=exp(-a/H);float g2=exp(-pow((a-.016)/.0035,2.));col+=cv*(g*(vec3(.05,.12,.27)*.55+vec3(.35,.62,1.)*smoothstep(-.25,.2,ms)*2.4+vec3(1.,.44,.18)*exp(-pow((ms+.03)/.12,2.))*2.0)+g2*vec3(.05,.13,.06)*.5);}
  }}
 if(hit<.5){vec3 g=vec3(0.);if(uGalK<.5)g=sky(d);else g=mw(d,galaxy(uGO,d,uStr,jit),1.-smoothstep(19.3,20.5,uU));col+=g*uGalA;}
 o=vec4(col*uEx,1.);}`);
const pLine=prog(`layout(location=0)in vec3 P;uniform float uK,uF,uAsp;uniform vec3 uC,uRt,uUp,uFw;out float vz;void main(){vec3 r=P*uK-uC;vec3 v=vec3(dot(r,uRt),dot(r,uUp),dot(r,uFw));vz=v.z;gl_Position=vec4(v.x*uF/uAsp,v.y*uF,v.z*.99999-.01,v.z);}`,`in float vz;uniform vec3 uCol;out vec4 o;void main(){o=vec4(uCol*smoothstep(.02,.3,vz),0.);}`);
const PLN=[[.387,.6,[.8,.74,.68],.5],[.723,2.3,[1,.93,.76],.9],[1,0,[.45,.7,1],.9],[1.524,4.1,[1,.52,.32],.75],[5.2,1.15,[1,.85,.68],1.1],[9.54,3.6,[1,.88,.62],1],[19.2,5.3,[.62,.92,1],.8],[30.1,2.2,[.42,.6,1],.8]];
const ORB=PLN.map(([a])=>{const f=[];for(let i=0;i<=360;i++){const t=i/360*6.283185;f.push(...add(add(mul(EX,1),EX,a*Math.cos(t)),EZ,a*Math.sin(t)))}const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(f),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);return v});
const PLAN=sprites(PLN.map(([a,t,c,l],i)=>i===2?{p:[0,0,0],c:[0,0,0,0],s:.001}:{p:add(add(EX,EX,a*Math.cos(t)),EZ,a*Math.sin(t)),c:[...c,l],s:.0012,m:2.6+1.3*(i>3),t:0}).concat([{p:add(add(EX,EX,9.54*Math.cos(3.6)),EZ,9.54*Math.sin(3.6)),c:[1,.85,.6,.5],s:.05,m:1,t:3}]));
const OORT=sprites(Array.from({length:2600},()=>{const p=mul(nrm(ball()),.30+.70*Math.pow(rnd(),.45));return{p,c:[.62,.80,1,0.30+.8*Math.pow(rnd(),3)],s:.0006,m:.62,t:0}}).concat(Array.from({length:240},()=>({p:mul(nrm(ball()),.45+.5*rnd()),c:[.30,.46,.85,.010],s:.26,m:.6,t:3}))));
const BELT=sprites(Array.from({length:1400},()=>{const a=2.2+1.1*rnd(),t=rnd()*6.283;return{p:add(add(add(EX,EX,a*Math.cos(t)),EZ,a*Math.sin(t)),ECL,gau()*.05),c:[.8,.74,.66,.10+.16*rnd()],s:.0006,m:.45,t:0}}));
/* ---------- targets ---------- */
let W=0,H=0,ms=null,rt=null,rf=null,bl=[];const SMP=opt.samples??4;
function resize(w,h){if(w===W&&h===H)return;W=w;H=h;for(const x of bl)gl.deleteTexture(x.t),gl.deleteFramebuffer(x.f);if(rt){gl.deleteTexture(rt);gl.deleteFramebuffer(rf);gl.deleteFramebuffer(ms.f);gl.deleteRenderbuffer(ms.c);gl.deleteRenderbuffer(ms.d)}
 rt=tex(W,H,null,{half:hdr});rf=fbo(rt);const f=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);const n=Math.min(SMP,gl.getParameter(gl.MAX_SAMPLES)||0);gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,hdr?gl.RGBA16F:gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);ms={f,c,d};if(hdr&&(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE||(gl.bindFramebuffer(gl.FRAMEBUFFER,rf),gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE))){hdr=false;W=0;bl=[];return resize(w,h)}
 bl=[];let a=W>>1,b=H>>1;for(let i=0;i<6&&Math.min(a,b)>6;i++){const t=tex(a,b,null,{half:hdr});bl.push({t,f:fbo(t),w:a,h:b});a>>=1;b>>=1}}
const pDn=prog(FSV,`in vec2 q;out vec4 o;uniform sampler2D A;uniform vec2 e;uniform float uFirst;void main(){vec3 c=vec3(0.);c+=texture(A,q+e*vec2(-1.,-1.)).rgb;c+=texture(A,q+e*vec2(1.,-1.)).rgb;c+=texture(A,q+e*vec2(-1.,1.)).rgb;c+=texture(A,q+e*vec2(1.,1.)).rgb;c*=.25;if(uFirst>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.22,1.1,l);c=min(c,vec3(9.));}o=vec4(c,1.);}`);
const pUp=prog(FSV,`in vec2 q;out vec4 o;uniform sampler2D A;uniform vec2 e;uniform float k;void main(){vec3 c=texture(A,q).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;c+=texture(A,q+e*vec2(cos(a),sin(a))).rgb*2.;c+=texture(A,q+e*vec2(cos(a+.785),sin(a+.785))).rgb;}o=vec4(c/16.*k,1.);}`);
const pTo=prog(FSV,`in vec2 q;out vec4 o;uniform sampler2D A,B;uniform float uB,uE,uT,uAsp,uDf;uniform vec2 uPxl;uniform vec3 uV;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec4 c0=texture(A,q);vec3 c=c0.rgb;if(uDf>0.){float R=c0.a*uDf;vec3 a=c;float w=1.;float j=h(gl_FragCoord.xy)*6.283;for(int i=1;i<44;i++){float f=float(i),r=sqrt(f/44.),an=f*2.39996+j;vec4 t=texture(A,q+vec2(cos(an),sin(an))*r*uDf*uPxl);float A1=min(t.a,c0.a*1.3+.03);float k=smoothstep(r-.30*A1-.015,r+.05,A1);vec3 z=t.rgb*(1.+1.5*smoothstep(.3,1.5,max(t.r,t.g)));a+=z*k;w+=k*(1.+1.5*smoothstep(.3,1.5,max(t.r,t.g)));}c=a/w;}c+=texture(B,q).rgb*uB+uV;c*=uE;vec2 v=(q-.5)*vec2(min(uAsp,1.2),1.);c*=1.-.62*smoothstep(.25,.95,length(v)*1.25);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)/200.;o=vec4(c,1.);}`);
/* bake the night sky once */
const SKW=opt.sky??1536,SK=tex(SKW,SKW/2,null,{half:hdr,rep:'x'});{const f=fbo(SK);gl.viewport(0,0,SKW,SKW/2);gl.useProgram(pBake);unitN=0;bind(pBake,'NO',NO);set(pBake,{GN,GC,GB});full();gl.deleteFramebuffer(f)}
const ST=(()=>{const w=2048,h=1024,o=new Uint8Array(w*h*4);for(let i=0;i<5200;i++){const p=nrm(ball()),x=((Math.atan2(p[0],p[2])/6.28319+.5)*w)|0,y=((Math.asin(p[1])/Math.PI+.5)*h)|0,l=Math.min(1,lum()*1.4),c=starCol(),k=(y*w+x)*4;for(let j=0;j<3;j++)o[k+j]=Math.max(o[k+j],255*c[j]*l)}return tex(w,h,o,{mip:true,rep:'x'})})();
const flash=t=>{const p=((t+2.48)/2.75)%1;return Math.min(1,p/.07)*Math.exp(-Math.max(0,p-.07)*3.1)*(p<.07?p/.07:1)};
const MOONP=(()=>{const [a,e]=path(8.6),d=dirAE(a,e),u=upAE(a,e),r=cross(u,d);return mul(nrm(add(add(d,r,-.021),u,.012)),3.84e8)})(),MDIR=nrm(MOONP);
function draw(u,t){while(u<S0)u+=MAP;while(u>=S1)u-=MAP;
 const mic=u>24,um=mic?u-MAP:u,dm=P10(um),d=P10(u),fl=mic?Math.max(flash(t),.78*ss(-3.7,-3.2,um)*(1-ss(-2.35,-1.98,um))):flash(t);const[az,el]=path(u);const sway=.35;const dir=dirAE(az+sway*Math.sin(t*.31),el+sway*.5*Math.sin(t*.23)),up=upAE(az+sway*Math.sin(t*.31),el+sway*.5*Math.sin(t*.23)),rt_=cross(up,dir),fw_=mul(dir,-1);
 const asp=W/H,F=2.05*Math.min(1,Math.max(asp*.98,.40)),px=Math.max(1,Math.min(W,H)/520);
 const cam={uRt:rt_,uUp:up,uFw:fw_,uF:F,uAsp:asp};
 // where the lens points: body of the firefly, centre of the Earth, centre of the Galaxy
 const body=mul([.0036,.0007,0],ss(-3.0,-1.95,um)*(1-ss(-.8,.3,um)));
 const TgE=[0,-Re*ss(6.35,7.55,u)*(1-ss(9,10,u)),0],TgG=mul(GC,.52*GR*ss(19.6,20.75,u)),TgS=mul(SUN,AU*ss(10.3,12.2,u));
 const Tm=u<24?add(add(TgE,TgS),TgG):[0,0,0],C=add(dir,Tm,1/d),Cm=add(dir,body,1/dm);
 gl.bindFramebuffer(gl.FRAMEBUFFER,ms.f);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearColor(0,0,0,1);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const ap=.085*(mic?ss(-2.45,-2.0,um):1)*(1-ss(-1.0,.35,um)),amb=(um<3.4?.34+.5*ss(.4,2.4,um):.84);
 const near=um<9.9;const Dg=mic?dm:d,Cg=mic?Cm:C,Ug=um<9.9?um:u;const inBody=1-ss(-2.8,-2.5,um);
 const live=u>18.4&&u<23.4;
 if(near||u<23.4){unitN=0;gl.useProgram(pG);bind(pG,'NO',NO);bind(pG,'SK',SK);bind(pG,'ST',ST);bind(pG,'LG',LG);bind(pG,'LR',LR);
  const planet=near&&(mic?inBody<1:true)?1:0;const ga=mic?(1-inBody):live?1-ss(22.9,23.4,u)*.6:1;
  set(pG,{...cam,uSun:SUN,uMoon:MDIR,uC:Cg,uD:Dg,uT:t,uR:Re/Dg,uH:Cg[1]+H0/Dg,uU:Ug,uGalA:ga*.95,uGalK:live&&!mic?1:0,uPix:1/(F*H*.5),uPl:planet,uFl:fl,uEx:1,uFy:H0/Dg,uStr:(opt.steps??30)*(u>19.3&&u<21.2?1.5:1),uGO:mul(C,d/GR),GN,GC,GB});
  if(!mic||inBody<1)full()}
 /* meshes */
 const meshOn=um<3.4&&(!mic||um>-2.94);
 if(meshOn){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.useProgram(pM);unitN=0;bind(pM,'NO',NO);bind(pM,'SK',SK);const fd=mic?ss(-2.935,-2.87,um):1;const o0={...cam,uC:Cm,uK:1/dm,uT:t,uFl:fl,uMoon:MDIR,uBulb:BULB,uAmb:amb,uD:dm,uFade:fd,uGrow:1,uFlut:0,uAp:ap,uKm:.001,uOff:[.0013,0,0]};set(pM,o0);
  const dr=(m,o)=>{set(pM,{uInst:m.inst?1:0,...o});gl.bindVertexArray(m.v);m.inst?gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,m.ni):gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};
  if(um<1.2){dr(mFly,{});dr(mLeaf,{})}
  if(um<1.8)dr(mTuft,{uGrow:1-ss(1.0,1.75,um)});
  dr(mTree,{uGrow:1-ss(2.9,3.4,um)*.999});dr(mHut,{uKm:1,uOff:[0,-H0,0]});set(pM,{uKm:.001,uOff:[.0013,0,0]});
  if(um<.6){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);dr(mWing,{uFlut:1});gl.depthMask(true)}}
 /* light */
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.useProgram(pSp);unitN=0;bind(pSp,'NO',NO);
 const B0={...cam,uPx:px,uRes:H,uT:t,uFl:fl,uAl:1,uDim:0,uRef:0,uMir:0,uGl:0,uBk:0,uSz:1,uCap:3,uTint:[1,1,1],uNr:[.015,.2],uLit:[0,0,1],uC:C};
 const sp=(b,k,o)=>{if(!b)return;set(pSp,{...B0,uK:k,...o});gl.bindVertexArray(b.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,b.n)};
 const horizon=near&&!live;// stars must hide behind the ground: test against depth is not enough, so the planet masks them
 const cC=mic?Cm:C,skA=mic?(1-inBody):1;
 if(skA>0&&(u<21.5||mic)){const uu=mic?um:u;set(pSp,{});
  // planet mask: draw stars only where no ground is; done with a stencil-like depth pass
  if(uu<9.9)mask(Dg,Cg,cam);gl.useProgram(pSp);gl.enable(gl.DEPTH_TEST);
  for(const s of SH){const e=L10(s.U);const a=(1-ss(e-.1,e+1.05,uu))*skA;if(a<=0)continue;const k=s.U/(mic?dm:d);sp(s.b,Math.min(k,1e5*1),{uC:k>1e5?[0,0,0]:cC,uAl:a*1.05,uCap:.011,uRef:Math.min(k,1e5)*.62,uNr:[.0,.06],uBk:ap*.42})}}
 if(!mic){
  if(u<17)gl.enable(gl.DEPTH_TEST);
  // Sun
  if(u>6.2&&u<20.3){const s=add(mul(SUN,AU/d),C,-1);const dd=len(s),sn=mul(s,1/dd);let vis=1;if(u<9.9){const ce=add([0,-Re/d,0],C,-1),cd=len(ce),ang=Math.acos(clamp(dot(sn,mul(ce,1/cd)),-1,1)),ar=Math.asin(Math.min(1,Re/d/cd));vis=ss(ar-.012,ar+.018,ang)}
   const big=Math.max(.62*(1-ss(11.0,13.6,u))+.05,.0056);gl.disable(gl.DEPTH_TEST);sp(SUNS,dd*big*1.25,{uC:[-0,-0,-0].map((_,i)=>-s[i]),uAl:vis*(1-ss(17.2,18.6,u))*(u<9?.55:.8),uCap:3,uNr:[0,.02]});if(u<17)gl.enable(gl.DEPTH_TEST)}
  if(u>7.2&&u<10.6){const m=add(mul(MOONP,1/d),C,-1);const lv=nrm([dot(SUN,rt_),dot(SUN,up),-dot(SUN,fw_)]);gl.disable(gl.DEPTH_TEST);const mz=dot(m,fw_);gl.blendFunc(gl.ONE,gl.ONE);sp(MOON,1.737e6/d,{uC:mul(m,-1),uLit:nrm(add(lv,[-.5,.35,.75],1.25)),uAl:.95,uNr:[.0005,.002],uCap:4})}
  if(u>8.4&&u<11.4)sp(DOT,Re/d,{uC:C,uTint:[.42,.66,1],uAl:ss(8.6,9.6,u)*1.1});
  if(u>10.2&&u<14.2){const a=ss(10.4,11.3,u)*(1-ss(13.2,14.1,u));gl.disable(gl.DEPTH_TEST);gl.useProgram(pLine);set(pLine,{...cam,uC:C,uK:AU/d});ORB.forEach((v,i)=>{const k=ss(-1.3,-.4,L10(PLN[i][0]*AU/d));set(pLine,{uCol:mul(i===2?[.35,.62,.95]:[.34,.42,.60],.42*a*k)});gl.bindVertexArray(v);gl.drawArrays(gl.LINE_STRIP,0,361)});gl.useProgram(pSp);sp(PLAN,AU/d,{uAl:a});sp(BELT,AU/d,{uAl:a*(1-ss(12.6,13.3,u))})}
  if(u>13.6&&u<18)sp(OORT,9e15/d,{uAl:ss(13.6,14.9,u)*(1-ss(17.1,18,u)),uDim:.12,uNr:[.05,.5]});
  // people
  gl.disable(gl.DEPTH_TEST);if(u>3.4&&u<9.4){const a=ss(3.6,6.2,u)*(1-ss(7.7,8.5,u));sp(CITY.far,1e6/d,{uAl:a*1.3,uGl:Re/d,uDim:.35})}
  if(u<6.7&&CITY.near)sp(CITY.near,1e6/d,{uAl:ss(2.8,4,u)*(1-ss(6.0,6.7,u))*(1.25-.75*ss(5.2,6.2,u)),uGl:Re/d,uDim:.25});
  if(live){gl.disable(gl.DEPTH_TEST);sp(galStars,GR/d,{uAl:ss(19.2,20.6,u)*(1-ss(22.2,23,u))*.75,uDim:.15});if(u>22.7)sp(SOFT,GR*.5/d,{uAl:ss(22.7,23.4,u)*.7*(1-ss(24.6,25.4,u)),uTint:[.8,.87,1],uC:C})}
 }
 if(near){// lights of the field, with their reflections in the water
  const nk=1/(mic?dm:d),c=mic?Cm:C,A=mic?1-inBody:1,bk=.055*(1-ss(-1.1,.1,um));gl.enable(gl.DEPTH_TEST);
  if(um>2.6)gl.disable(gl.DEPTH_TEST);if(um<5.2){const a=A*(1-ss(4.4,5.2,um));sp(VILL,nk,{uC:c,uAl:a*(.05+.70*ss(.9,2.3,um)+.6*ss(2.4,3.2,um)),uBk:bk,uDim:um<3?.45:.2});sp(HOME,nk,{uC:c,uAl:a,uBk:bk,uDim:.3})}
  if(um<1.9){const a=A*(1-ss(1.2,1.9,um));sp(FLIES,nk,{uC:c,uAl:a*1.5,uBk:bk,uDim:.4});gl.disable(gl.DEPTH_TEST);sp(HOME,nk,{uC:c,uAl:a*.22,uMir:H0*nk,uBk:bk,uDim:.3});gl.enable(gl.DEPTH_TEST)}}
 gl.disable(gl.DEPTH_TEST);
 for(const g of galaxies)if(u>20.6&&u<g.e+1.8){sp(g.b,g.U/d,{uC:u>24?dir:C,uAl:ss(20.6,21.8,u)*(1-ss(g.e+.35,g.e+1.35,u))*(g.e<22.5?.9:.8),uDim:.22,uNr:[.02,.3]})}
 const gr=ss(26.35,27.25,u);// starlight white turns firefly green
 const tint=[1-.36*gr,1+.05*gr,1-.72*gr],GRN=[.62,1,.20],pulse=1+gr*(.9*fl-.25);
 if(u>23.4&&mic||u>23.4&&u<=24){const c=dir,k=UNI/d;const a=ss(23.4,25.3,u)*(1-ss(27.9,28.6,u));if(a>0){sp(WEB.f,k,{uC:c,uAl:a*.95*pulse*(1+.3*gr),uTint:[tint[0],tint[1],tint[2]*1.0],uDim:.8,uNr:[.12,.7]});sp(WEB.p,k,{uC:c,uAl:a*.95*pulse,uTint:tint,uDim:.32,uNr:[.02,.22],uRef:u<26.2?k*.55*(1+0):0})}
  if(u>26.6){const ck=CELL/dm,cA=1-ss(-3.05,-2.75,um);const oA=ss(26.72,27.0,u)*(1-ss(-4.3,-3.6,um));sp(ONE,ck,{uC:c,uSz:1/Math.sqrt(1-Math.min(.72,ck*ck)),uAl:oA*(.20+.32*fl),uNr:[.3,1]});
   sp(CELLS,ck,{uC:c,uAl:ss(26.9,27.5,u)*(1-ss(-3.7,-3.1,um))*(.055+.17*fl)*(1-.72*ss(-4.7,-3.9,um)),uDim:.9,uNr:[.55,1.02]});
   if(um>-4.6)sp(WEB.p,CELL*17/dm,{uC:c,uAl:ss(-4.75,-4.1,um)*(1-ss(-3.5,-3.05,um))*.30*(.5+fl),uTint:[.5,1,.35],uDim:.4,uNr:[.05,.4]});
   if(um>-4.4)sp(RO2,.00078/dm,{uC:c,uAl:ss(-4.3,-3.55,um)*(1-ss(-2.94,-2.8,um))*(.07+.20*fl)*(1-.45*ss(-3.4,-2.9,um)),uDim:.9,uNr:[.45,.95]});if(um>-4.4)sp(ROS,.00078/dm,{uC:c,uAl:ss(-4.4,-3.6,um)*(1-ss(-2.95,-2.55,um))*(.05+.22*fl),uDim:.6,uNr:[.3,.9]})}}
 if(mic&&um>-5&&um<-2.7){const a=ss(-4.9,-4.2,um)*(1-ss(-2.95,-2.8,um));sp(DOT,1e-6,{uC:Cm,uTint:[.9,1,.6],uPx:px*(3.2-1.2*ss(-4.4,-3,um)),uAl:a*(.5+.8*fl)});sp(SOFT,1e-6,{uC:Cm,uTint:GRN,uPx:px*26,uAl:a*(.12+.35*fl)})}
 // the lantern's own glow, and the one green blink that never leaves the centre
 if(um<2.2&&(!mic||um>-3.0)){const a=mic?ss(-2.95,-2.4,um):1;sp(SOFT,.0085/dm,{uC:add(Cm,[0,-.0006/dm,0],-1),uTint:GRN,uAl:a*fl*(um<-.8?.42:.75),uNr:[0,.1]});sp(SOFT,.045/dm,{uC:Cm,uTint:GRN,uAl:a*fl*.05,uNr:[0,.1]})}
 if(u>-.4&&u<26.7){const c=u>24?dir:C,a=ss(-.4,.8,u)*(1-ss(26.2,26.7,u));sp(DOT,1e-6,{uC:c,uTint:GRN,uPx:px*(1.7+.9*fl),uAl:a*(.32+1.05*fl)});sp(SOFT,1e-6,{uC:c,uTint:GRN,uPx:px*8,uAl:a*(.08+fl*.5)})}
 /* finish: bloom and tone */
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,rf);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 let src=rt,sw=W,sh=H;gl.useProgram(pDn);bl.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);unitN=0;bind(pDn,'A',src);set(pDn,{e:[.5/sw*1.6,.5/sh*1.6],uFirst:i?0:1});full();src=b.t;sw=b.w;sh=b.h});
 gl.useProgram(pUp);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=bl.length-1;i>0;i--){const b=bl[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);unitN=0;bind(pUp,'A',bl[i].t);set(pUp,{e:[1/bl[i].w,1/bl[i].h],k:.85});full()}gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(pTo);unitN=0;bind(pTo,'A',rt);bind(pTo,'B',bl[0].t);
 const veil=mic?ss(-3.5,-2.95,um)*.55*(1-ss(-2.9,-2.6,um))+1.7*Math.exp(-Math.pow((um+2.90)/.065,2)):0;const ex=.95;
 set(pTo,{uDf:ap>.001?H*.030:0,uPxl:[1/W,1/H],uB:.24,uE:ex,uT:t,uAsp:asp,uV:mul([.30,.52,.07],veil*(.10+.42*fl))});full();
 return{u,um,mic,d,dm,fl}}
/* writes depth where the ground is, so stars set behind it */
const pMask=prog(FSV,`in vec2 q;uniform vec3 uRt,uUp,uFw,uC;uniform float uF,uAsp,uR,uH;out vec4 o;void main(){vec2 s=(q*2.-1.)*vec2(uAsp,1.)/uF;vec3 d=normalize(uFw+uRt*s.x+uUp*s.y);vec3 oC=vec3(uC.x,uH,uC.z);float b=dot(d,oC)+d.y*uR,c=dot(oC,oC)+2.*uH*uR,S=b*b-c;if(!(b<0.&&S>0.))discard;float z=c/(-b+sqrt(S))*dot(d,uFw);const float n=.012,f=1e6;float k=((f+n)/(f-n)*z-2.*f*n/(f-n))/z;gl_FragDepth=clamp(k*.5+.5,0.,.9999999);o=vec4(0.);}`);
function mask(Dg,Cg,cam){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.colorMask(false,false,false,false);gl.disable(gl.BLEND);gl.useProgram(pMask);set(pMask,{...cam,uC:Cg,uR:Re/Dg,uH:Cg[1]+H0/Dg});full();gl.colorMask(true,true,true,true);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);unitN=0;gl.useProgram(pSp);bind(pSp,'NO',NO)}
return{draw,resize,uAt,speed,DUR,S0,S1,MAP,TT,get hdr(){return hdr},flash,counts:{city:CITY.n,web:WEB.n,rice:inst.length/8}}}
