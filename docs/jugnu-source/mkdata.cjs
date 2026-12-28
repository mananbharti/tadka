const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas');
// cities
const b=fs.readFileSync('data/all-the-cities/cities.pbf');let p=0;const vi=()=>{let r=0,m=1,c;do{c=b[p++];r+=(c&127)*m;m*=128}while(c&128);return r},sv=()=>{const v=vi();return v%2?-(v+1)/2:v/2};
let la=0,lo=0,C=[];
while(p<b.length){const n=vi(),e=p+n;let pop=0,lat,lon,name='';while(p<e){const k=vi(),f=k>>3,w=k&7;if(w===0){const st=p;const v=vi();if(f===9)pop=v;if(f===10){p=st;lo+=sv();lon=lo/1e5}if(f===11){p=st;la+=sv();lat=la/1e5}}else if(w===2){const L=vi();if(f===2)name=b.toString('utf8',p,p+L);p+=L}else if(w===5)p+=4;else if(w===1)p+=8}C.push([lat,lon,pop,name])}
console.log(C.length,C.find(c=>c[3]==='Ludhiana'),C.find(c=>c[3]==='Paris'),C.find(c=>c[3]==='Tokyo'));
const L0=[30.55,75.95];const dist=c=>Math.hypot(c[0]-L0[0],(c[1]-L0[1])*.86);
const near=C.filter(c=>dist(c)<6&&c[2]>=1000),reg=C.filter(c=>dist(c)>=6&&dist(c)<18&&c[2]>=15000),far=C.filter(c=>dist(c)>=18&&c[2]>=30000);
const A=[...near,...reg,...far];console.log(near.length,reg.length,far.length);
const o=Buffer.alloc(A.length*5);A.forEach((c,i)=>{o.writeInt16LE(Math.round(c[0]/90*32767),i*5);o.writeInt16LE(Math.round(c[1]/180*32767),i*5+2);o[i*5+4]=Math.round(Math.min(255,Math.max(0,Math.log10(Math.max(c[2],1000))-3)*60))});
fs.writeFileSync('cities.b64',o.toString('base64'));
// land
const T=JSON.parse(fs.readFileSync('data/world-atlas/land-50m.json'));const T1=JSON.parse(fs.readFileSync('data/world-atlas/land-10m.json'));
function polys(T){const {scale:s,translate:t}=T.transform;const arcs=T.arcs.map(a=>{let x=0,y=0;return a.map(q=>{x+=q[0];y+=q[1];return[x*s[0]+t[0],y*s[1]+t[1]]})});const ring=r=>r.flatMap((i,k)=>{const a=i<0?[...arcs[~i]].reverse():arcs[i];return k?a.slice(1):a});const out=[];for(const g of T.objects.land.geometries)for(const P of(g.type==='Polygon'?[g.arcs]:g.arcs))out.push(P.map(ring));return out}
function sdf(PP,x0,x1,y0,y1,W,H,range,file){const S=3,c=createCanvas(W*S,H*S),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W*S,H*S);x.fillStyle='#fff';for(const P of PP){x.beginPath();for(const r of P){r.forEach((q,i)=>{const X=(q[0]-x0)/(x1-x0)*W*S,Y=(y1-q[1])/(y1-y0)*H*S;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath()}x.fill('evenodd')}
 const d=x.getImageData(0,0,W*S,H*S).data,w=W*S,h=H*S,INF=1e9;const mk=v=>{const f=new Float32Array(w*h);for(let i=0;i<w*h;i++)f[i]=(d[i*4]>127)===v?0:INF;const D=1.414;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i;let m=f[k];if(i)m=Math.min(m,f[k-1]+1);if(j){m=Math.min(m,f[k-w]+1);if(i)m=Math.min(m,f[k-w-1]+D);if(i<w-1)m=Math.min(m,f[k-w+1]+D)}f[k]=m}for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--){const k=j*w+i;let m=f[k];if(i<w-1)m=Math.min(m,f[k+1]+1);if(j<h-1){m=Math.min(m,f[k+w]+1);if(i<w-1)m=Math.min(m,f[k+w+1]+D);if(i)m=Math.min(m,f[k+w-1]+D)}f[k]=m}return f};
 const a=mk(true),z=mk(false);const o=createCanvas(W,H),ox=o.getContext('2d'),im=ox.createImageData(W,H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(j*S+1)*w+i*S+1;let v=(z[k]-a[k])/S/range;v=Math.max(-1,Math.min(1,v));const g=Math.round(Math.round((v*.5+.5)*32)/32*255);im.data.set([g,g,g,255],(j*W+i)*4)}ox.putImageData(im,0,0);
 return Buffer.from(im.data.filter((_,i)=>i%4===0))}
const zlib=require('zlib');
const G=sdf(polys(T),-180,180,-90,90,1536,768,5),R=sdf(polys(T1),60,100,2,42,1024,1024,6);
// pack: 2 per byte (4 bit) then deflate
const pack=q=>{const o=Buffer.alloc(q.length/2);for(let i=0;i<o.length;i++)o[i]=(Math.round(q[i*2]/17)<<4)|Math.round(q[i*2+1]/17);return zlib.deflateRawSync(o,{level:9})};
const g=pack(G),r=pack(R);fs.writeFileSync('globe.b64',g.toString('base64'));fs.writeFileSync('region.b64',r.toString('base64'));console.log(g.length,r.length,o.length)
