// Upper-storey finishes and furniture, coordinated to Revision D.
// Coordinates in metres: +X east, +Z rear. +3.70 m is structural floor level.
import {upperDoors,upperRooms,upperOpenings,upperFFL as upperY} from '../../layout.mjs';

export const upperShots = {
  primary: { position: [-3.38, 5.45, 4.83], target: [-4.03, 4.52, 1.92], fov: 65, title: 'Enlarged primary bedroom', description: 'A cane-headboard timber bed, a dressing zone and a direct door to the private ensuite.' },
  'bedroom-2': { position: [1.48, 5.22, 3.39], target: [3.97, 4.62, 1.37], fov: 62, title: 'Bedroom 2', description: 'A compact double with a rust-toned textile, simple joinery and two-sided lighting.' },
  'bedroom-3': { position: [-.37, 5.40, 5.46], target: [-1.95, 4.54, 7.36], fov: 65, title: 'Bedroom 3', description: 'A powder-blue compact double with a wide north-facing window and standard-depth storage.' },
  'bedroom-4': { position: [3.31, 5.18, 5.45], target: [4.17, 4.67, 7.50], fov: 64, title: 'Bedroom 4', description: 'A single bedroom that keeps a clear route from the door past the side of the bed.' },
  ensuite: { position: [-5.14, 5.35, 6.02], target: [-4.02, 4.67, 7.18], fov: 68, title: 'Private primary ensuite', description: 'The primary bedroom opens directly to a private bathroom with a screened shower, WC and timber vanity.' },
  'bath-upper': { position: [0.96, 5.35, 5.47], target: [1.36, 4.59, 7.26], fov: 71, title: 'Upstairs shared bathroom', description: 'A separate bathroom opens off the hall for bedrooms 2–4, with a screened shower, WC and vanity.' },
  hall: { position: [0.81, 5.29, 0.42], target: [0.40, 4.99, 5.48], fov: 63, title: 'Upper stair and hall', description: 'The stair landing leads to four bedrooms, a shared bathroom and the covered front balcony.' },
  balcony: { position: [1.17, 5.29, -.32], target: [-1.02, 4.50, -1.53], fov: 74, title: 'Covered upper balcony', description: 'A shallow timber balcony opens off the landing, with a sheltered deck and traditional vertical balusters.' },
};

export function buildUpperInterior(THREE) {
  const G = new THREE.Group(); G.name = 'Revision D furnished upper storey';
  const F = upperY, C = 6.38;
  const mat = (c, o={}) => new THREE.MeshStandardMaterial({color:c, roughness:.83, ...o});
  const oak=mat('#84532e'), trim=mat('#62422d'), pale=mat('#bc9469'), dark=mat('#3c3026');
  const plaster=mat('#eadcc1'), eggshell=mat('#f3e9d5'), bone=mat('#f7ebd3'), linen=mat('#e4cab0');
  const moss=mat('#657057'), lightMoss=mat('#a2aa88'), ochre=mat('#ae7943'), rust=mat('#9a533c'), blue=mat('#6d8583'), indigo=mat('#496164');
  const brass=mat('#b28b58',{metalness:.48,roughness:.36}), black=mat('#373a34',{metalness:.27,roughness:.38});
  const ivory=mat('#f2efe1',{roughness:.26}), stone=mat('#ccc4ad',{roughness:.56});
  const grout=mat('#b5ad97'), tile=Array.from({length:5},(_,i)=>mat(['#d1cfc1','#d8d2bf','#d2d1c0','#d0c8b4','#d8d6c7'][i],{roughness:.78}));
  const sage=Array.from({length:7},(_,i)=>mat(['#889388','#9aa495','#a1a99a','#909b8f','#9aa090','#a5ad9c','#8f9e92'][i],{roughness:.51}));
  const bulb=mat('#fff0cc',{emissive:'#ffe0a4',emissiveIntensity:.62,roughness:.68});
  const glass=new THREE.MeshPhysicalMaterial({color:'#d4e5df',transparent:true,opacity:.14,roughness:.14,metalness:.04,depthWrite:false,side:THREE.DoubleSide});
  const mirror=mat('#819791',{metalness:.71,roughness:.19});
  const boxGeo=new THREE.BoxGeometry(1,1,1);
  const lowSphere=new THREE.SphereGeometry(1,18,12), normalSphere=new THREE.SphereGeometry(1,22,16);
  const rounded=new Map();
  function shift(obj,x,y,z,m, parent=G, cast=true) { obj.position.set(x,y,z);obj.castShadow=cast;obj.receiveShadow=true;parent.add(obj);return obj; }
  function box(x,y,z,w,h,d,m,ry=0,parent=G,cast=true) { const o=new THREE.Mesh(boxGeo,m);o.scale.set(w,h,d);o.rotation.y=ry;return shift(o,x,y,z,m,parent,cast); }
  function soft(x,y,z,w,h,d,r,m,ry=0) {
    const key=[w,h,d,r].toString(); let g=rounded.get(key);
    if(!g){
      const radius=Math.min(r,w/2-.001,h/2-.001,d/2-.001);
      g=new THREE.BoxGeometry(w,h,d,8,7,8);
      const a=g.attributes.position,v=new THREE.Vector3(),inner=new THREE.Vector3(),dir=new THREE.Vector3();
      const lo=new THREE.Vector3(-w/2+radius,-h/2+radius,-d/2+radius),hi=new THREE.Vector3(w/2-radius,h/2-radius,d/2-radius);
      for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);inner.copy(v).clamp(lo,hi);dir.subVectors(v,inner).normalize();v.copy(inner).addScaledVector(dir,radius);a.setXYZ(i,v.x,v.y,v.z);}
      g.computeVertexNormals();rounded.set(key,g);
    }
    const o=new THREE.Mesh(g,m);o.rotation.y=ry;return shift(o,x,y,z,m);
  }
  function orb(x,y,z,sx,sy,sz,m,g=lowSphere){const o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);return shift(o,x,y,z,m);}
  function cylinder(x,y,z,r1,r2,h,m,segments=22){return shift(new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),m),x,y,z,m);}
  function tube(a,b,r,m,r2=r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const o=cylinder((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,r2,r,v.length(),m,12);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
  function flatRect(x,y,z,w,d,m){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;return shift(o,x,y,z,m,G,false);}
  const canvas=typeof document!=='undefined'?()=>document.createElement('canvas'):null;
  function texture(w,h,draw){if(!canvas)return null;const c=canvas();c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
  const weave=texture(128,128,(ctx,w,h)=>{
    ctx.fillStyle='#cfab73';ctx.fillRect(0,0,w,h);
    for(let j=0;j<h;j+=8)for(let i=0;i<w;i+=8){ctx.fillStyle=((i+j)/8)%2?'#765d3f':'#a48557';ctx.fillRect(i+2,j+2,4,4);ctx.strokeStyle='#ead0a1';ctx.beginPath();ctx.moveTo(i+1,j+7);ctx.lineTo(i+7,j+1);ctx.stroke();}
  });
  const cane=weave?mat('#fff1d5',{map:weave}):pale;
  function rug(x,z,w,d,base,edge,motif){
    const tex=texture(320,440,(ctx,T,U)=>{
      ctx.fillStyle=base;ctx.fillRect(0,0,T,U);
      for(let y=1;y<U;y+=4){ctx.fillStyle=y%3?'#0000000d':'#ffffff14';ctx.fillRect(0,y,T,1);}
      ctx.strokeStyle=edge;ctx.lineWidth=3;ctx.strokeRect(13,13,T-26,U-26);ctx.strokeRect(22,22,T-44,U-44);
      function diamond(a,b,r,s){ctx.beginPath();ctx.moveTo(a-r,b);ctx.lineTo(a,b-s);ctx.lineTo(a+r,b);ctx.lineTo(a,b+s);ctx.closePath();ctx.stroke();}
      ctx.lineWidth=1.5;ctx.strokeStyle=motif;
      for(let y=50,j=0;y<U-30;y+=42,j++)for(let xx=(j%2?64:50);xx<T-38;xx+=32){diamond(xx,y,11,14);diamond(xx,y,5,7);}
    });
    const m=tex?mat('#ffffff',{map:tex}):moss;
    box(x,F+.020,z,w,.020,d,mat(base),0,G,false);flatRect(x,F+.031,z,w-.004,d-.004,m);
  }
  function planter(x,y,z,s=.23){
    cylinder(x,y+s*.40,z,s*.44,s*.29,s*.81,stone,14);
    for(let i=0;i<8;i++){
      const a=i*2.39997, k=s*(.28+(i%3)*.12), top=y+s*(1.22+i%4*.24), xx=x+Math.cos(a)*k,zz=z+Math.sin(a)*k;
      tube([x,y+s*.44,z],[xx,top,zz],s*.022,moss);
      const leaf=orb(xx,top-.035,zz,s*.18,s*.38,s*.064,i%2?moss:lightMoss);leaf.rotation.set(.42*Math.sin(a),a,.45*Math.cos(a));
    }
  }
  function lamp(x,y,z,s=.27){
    cylinder(x,y+.023,z,s*.27,s*.32,.046,brass);cylinder(x,y+s*.46,z,s*.071,s*.083,s*.83,black);
    cylinder(x,y+s*1.03,z,s*.33,s*.57,s*.48,bulb);cylinder(x,y+s*.78,z,s*.57,s*.57,.010,brass);
  }
  function stools(x,z,w,d,h,seating=linen){
    for(const i of [-1,1])for(const j of [-1,1])box(x+i*w*.37,F+h/2,z+j*d*.36,.036,h,.039,oak);
    soft(x,F+h,z,w,.067,d,.030,seating);
  }
  function fan(x,z,scale=1){
    const y=C-.244;
    cylinder(x,C-.035,z,.122,.122,.075,dark);
    cylinder(x,y+.101,z,.027,.027,.144,black);cylinder(x,y,z,.124,.144,.102,oak);
    cylinder(x,y-.069,z,.071,.090,.047,bulb);
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3+.3,r=.344*scale;
      soft(x+Math.sin(a)*r,y-.015,z+Math.cos(a)*r,.126*scale,.021,.54*scale,.009,pale,a);
    }
  }
  function flush(x,z){cylinder(x,C-.027,z,.153,.153,.051,oak);cylinder(x,C-.059,z,.139,.139,.017,bulb);}

  // Concealed structure, finish deck and thin internal partitions, with authentic door clearances.
  const ceiling=new THREE.Group();ceiling.name='UPPER_CEILING';ceiling.userData.cutaway=true;G.add(ceiling);
  const soffit=new THREE.Mesh(new THREE.PlaneGeometry(10.82,8.23),eggshell);
  soffit.rotation.x=Math.PI/2;shift(soffit,0,C,4.2,eggshell,ceiling,false);
  const floorColors=['#af8458','#ba9168','#b18a62','#a98055','#b79067','#bc966b','#ad855d','#b58a62','#a9845f'].map(c=>mat(c));
  for(let i=0;i<78;i++){
    const x=-5.42+i*.139+.0695;if(x>5.42)break;
    const insideAperture=x> -2.22 && x<-.02;
    const ranges=insideAperture?[[.08,1.137],[4.183,8.32]]:[[.08,8.32]];
    for(const [a,b] of ranges)for(let z=a;z<b-.001;){
      const step=1.06+((i*41+Math.round(z*101))%31)*.041;
      const e=Math.min(b,z+step);box(x,F+.004,(z+e)/2,.136,.008,e-z-.002,floorColors[(i+Math.round(z*13))%floorColors.length],0,G,false);z=e;
    }
  }
  function solidWall(axis,k,a,b,lo,hi,m=plaster,th=.104){
    if(b-a<.001||hi-lo<.001)return;
    if(axis==='x')box((a+b)/2,(lo+hi)/2,k,b-a,hi-lo,th,m);else box(k,(lo+hi)/2,(a+b)/2,th,hi-lo,b-a,m);
  }
  function wall(axis,k,a,b,doors=[],m=plaster){
    let last=a;
    for(const [lo,hi] of doors){solidWall(axis,k,last,lo,F,C,m);solidWall(axis,k,lo,hi,F+2.125,C,m);last=hi;}
    solidWall(axis,k,last,b,F,C,m);
    let lastTrim=a;
    for(const [lo,hi] of [...doors,[b,b]]){
      for(const f of [-1,1])solidWall(axis,k+f*.055,lastTrim,lo,F+.012,F+.115,oak,.018);
      lastTrim=hi;
    }
  }
  function door(a,b,k,ins,hinge='left',axis='x'){
    const X=axis==='x';
    const swap=(u,v)=>X?[u,v]:[v,u];
    const trimBox=(u,y,v,w,h,d,m)=>{const [x,z]=swap(u,v);box(x,y,z,X?w:d,h,X?d:w,m);};
    for(const u of [a,b])trimBox(u,F+1.066,k,.052,2.126,.155,oak);
    trimBox((a+b)/2,F+2.125,k,b-a+.100,.080,.159,oak);
    for(const d of [-1,1])for(const u of [a,b])trimBox(u,F+1.067,k+d*.08,.071,2.196,.024,pale);
    const u0=hinge==='left'?a+.034:b-.034,dir=hinge==='left'?1:-1,theta=Math.PI*.451;
    const du=dir*Math.cos(theta),dv=ins*Math.sin(theta),w=b-a-.065;
    const [dx,dz]=swap(du,dv),s=Math.atan2(-dz,dx);
    const p=(u,v)=>swap(u0+du*u+dv*v,k+dv*u-du*v);
    const [px,pz]=p(w/2,0);box(px,F+1.045,pz,w,2.050,.043,oak,s);
    for(const face of [-1,1])for(const y of [.40,1.55]){const [qx,qz]=p(w*.5,face*.025);box(qx,F+y,qz,w-.128,y<.5?.56:.72,.012,cane,s);}
    for(const face of [-1,1]){const [qx,qz]=p(w-.095,face*.044); const [ex,ez]=p(w-.175,face*.053);orb(qx,F+1.014,qz,.024,.024,.024,brass);tube([qx,F+1.014,qz],[ex,F+1.017,ez],.013,brass);}
  }
  const {primary,ensuite,br2,br3,shared,br4}=upperDoors;
  // The hall wraps around the north end of the stair. Its west end opens to the primary suite only.
  wall('z',upperRooms.primary[1],.08,upperRooms.primary[3],[primary]);
  wall('z',upperRooms.br2[0],.08,upperRooms.br2[3]);
  wall('x',upperRooms.br2[3],upperRooms.br2[0],5.42,[br2]);
  wall('x',upperRooms.ensuite[2],-5.42,5.42,[ensuite,br3,shared,br4]);
  for(const x of [upperRooms.ensuite[1],upperRooms.shared[0],upperRooms.br4[0]])wall('z',x,5.23,8.32);
  door(...primary,-2.22,-1,'left','z');door(...br2,4.18,-1,'left');
  door(...ensuite,5.23,1,'left');door(...br3,5.23,1,'right');door(...shared,5.23,1,'left');door(...br4,5.23,1,'left');

  function liner(axis,k,a,b,windows,m=plaster){
    let last=a;
    for(const [lo,hi,y0,y1] of windows){solidWall(axis,k,last,lo,F+.011,C,m,.022);solidWall(axis,k,lo,hi,F+.011,y0,m,.022);solidWall(axis,k,lo,hi,y1,C,m,.022);last=hi;}
    solidWall(axis,k,last,b,F+.011,C,m,.022);
    let base=a;
    for(const [lo,hi,y0] of windows.filter(([,,y0])=>y0<F+.097)){
      solidWall(axis,k+(k<0?.014:-.014),base,lo,F+.011,F+.097,oak,.027);base=hi;
    }
    solidWall(axis,k+(k<0?.014:-.014),base,b,F+.011,F+.097,oak,.027);
  }
  // Selective warm-white linings balance the timber retained at the bedroom headwalls.
  const aperture=([lo,hi,kind])=>[lo-.027,hi+.027,kind==='door'?F:kind==='vent'?5.22:4.58,kind==='door'?5.90:6.06];
  liner('z',-5.365,.075,8.325,upperOpenings.W.map(aperture));
  liner('z',5.365,.075,8.325,upperOpenings.E.map(aperture));
  liner('x',8.275,-5.42,2.16,upperOpenings.N.slice(0,3).map(aperture),eggshell);
  liner('x',.103,-2.17,1.06,upperOpenings.S.slice(1,2).map(aperture),eggshell);

  // A restrained repeated bed family with room-specific textile accents; no bespoke platform build-out.
  function bed(x,z,w,d,orientation,accent,secondary,profile=1.2){
    const N=orientation==='north'?1:-1, head=z+N*d*.52;
    const y=F+.30;
    const base=soft(x,y,z,w+.07,.24,d+.055,.027,oak);
    for(const dx of [-1,1])for(const dz of [-1,1])box(x+dx*w*.40,F+.13,z+dz*d*.41,.073,.25,.078,trim);
    soft(x,F+.487,z,w-.015,.180,d-.025,.062,bone);
    const throwDir=z-N*d*.14;soft(x,F+.595,throwDir,w+.006,.057,d*.70,.024,accent);
    for(const side of [-1,1])soft(x+side*w*.486,F+.501,throwDir,.058,.200,d*.67,.028,accent);
    const foot=z-N*d*.36;soft(x,F+.635,foot,w+.031,.032,.27,.013,secondary);
    for(const ix of [-1,1])if(w>1.19)soft(x+ix*w*.246,F+.650,z+N*d*.317,w*.431,.135,.320,.059,bone,ix*.045);
    if(w<=1.19)soft(x,F+.650,z+N*d*.317,w*.74,.135,.320,.059,bone,.035);
    if(w>1.45)for(const ix of [-1,1])soft(x+ix*.217,F+.677,z+N*d*.177,.308,.142,.252,.044,secondary,ix*.10);
    box(x,F+(.27+profile)/2,head,w+.118,profile-.27,.065,oak);
    box(x,F+(.53+profile)/2,head-N*.041,w-.018,profile-.58,.021,cane);
    for(const dx of [-1,1])box(x+dx*(w/2+.041),F+(.04+profile)/2,head,.045,profile-.04,.080,trim);
    box(x,F+profile+.005,head,w+.132,.052,.089,pale);
    return base;
  }
  function night(x,z,w=.38,d=.40){
    for(const dx of [-1,1])for(const dz of [-1,1])box(x+dx*w*.39,F+.188,z+dz*d*.39,.044,.377,.047,oak);
    box(x,F+.363,z,w,.283,d,oak);box(x,F+.377,z+d*.508,w-.034,.192,.022,pale);
    box(x,F+.386,z+d*.560,.084,.015,.034,brass);box(x,F+.519,z,w+.042,.048,d+.036,pale);
    lamp(x,F+.543,z,.255);
  }
  function cupboard(x,z,w,d,angle=0,h=2.08){
    box(x,F+h/2+.035,z,w,h,d,oak,angle);
    const X=(dx,dz)=>[x+Math.cos(angle)*dx+Math.sin(angle)*dz,z-Math.sin(angle)*dx+Math.cos(angle)*dz];
    for(const k of [-1,1]){
      const [a,b]=X(k*w*.243,d*.506);box(a,F+h/2+.038,b,w*.477,h-.075,.024,pale,angle);
      const [c,e]=X(k*w*.243,d*.526);box(c,F+h*.61,e,w*.399,h*.58,.012,cane,angle);
      const [j,l]=X(k*.046,d*.551);box(j,F+1.048,l,.017,.144,.032,brass,angle);
    }
  }
  // Room 1 — primary, south-west.
  rug(-4.22,2.54,2.18,1.65,'#727861','#cfb287','#c6ad82');
  bed(-4.275,1.960,1.57,2.02,'south',moss,ochre);
  night(-5.06,.750,.36,.36);night(-3.34,.780,.34,.37);
  cupboard(-2.79,.971,1.42,.561,-Math.PI/2);fan(-4.24,2.115,1.05);
  stools(-4.22,3.22,1.09,.42,.42,ochre);
  cupboard(-5.04,4.29,1.03,.54,Math.PI/2);planter(-5.06,F,3.55,.30);
  // Room 2 — double, south-east.
  rug(3.65,2.18,2.10,1.58,'#b07d5a','#e3c7a1','#ead0ab');
  bed(3.76,1.49,1.60,2.10,'south',rust,linen);night(4.84,.786,.35,.38);night(2.67,.667,.36,.38);
  cupboard(5.032,3.28,1.21,.51,-Math.PI/2);fan(3.77,2.49,1.02);
  // Room 3 — north-west double.
  rug(-2.05,6.43,1.78,1.49,'#7d8d83','#e1d4ba','#ded3b7');
  bed(-2.12,7.18,1.39,1.94,'north',blue,bone,.82);night(-1.13,7.86,.32,.33);
  cupboard(-.33,7.20,1.24,.53,-Math.PI/2);fan(-1.66,6.77,.89);
  // Room 4 — north-east single with usable floor area retained.
  rug(4.00,6.27,1.38,1.28,'#aca378','#eee0bb','#e6d4a4');
  bed(4.195,7.090,1.03,2.00,'north',indigo,ochre);night(5.015,7.889,.32,.33);
  cupboard(2.55,7.35,1.351,.47,Math.PI/2);fan(3.85,6.90,.86);

  // Private ensuite: vanity remains clear of the inward leaf; WC and screened shower share the far end.
  const E0=-5.355,E1=-3.307, EZ0=5.288,EZ1=8.255;
  const clay=['#917467','#9b7c6b','#a68b7a','#a08270','#a78979'].map(c=>mat(c,{roughness:.65}));
  box((E0+E1)/2,F+.017,(EZ0+EZ1)/2,E1-E0,.034,EZ1-EZ0,grout,0,G,false);
  for(let j=0;j<10;j++)for(let i=0;i<7;i++){
    const dx=(E1-E0)/7,dz=(EZ1-EZ0)/10;
    box(E0+(i+.5)*dx,F+.034,EZ0+(j+.5)*dz,dx-.004,.006,dz-.004,tile[(j*11+i)%tile.length],0,G,false);
  }
  for(let j=0;j<11;j++)for(let i=0;i<10;i++){
    const x=E0+.102+i*.204,y=F+.14+j*.19;
    if(!(x> -4.81&&x< -3.82&&y>5.14&&y<6.14))box(x,y,8.261,.198,.185,.018,clay[(i+2*j)%5],0,G,false);
  }
  for(let j=0;j<11;j++)for(let i=0;i<7;i++){
    const z=6.90+i*.202,y=F+.14+j*.19;
    if(!(z>6.39&&z<7.62&&y>5.14&&y<6.14))box(-5.349,y,z,.016,.185,.196,clay[(i+2*j)%5],0,G,false);
  }
  box(-4.856,F+.055,7.650,.975,.038,1.184,stone,0,G,false);
  box(-4.873,F+.076,7.362,.715,.010,.037,black,0,G,false);
  for(let i=0;i<11;i++)box(-5.191+i*.063,F+.082,7.362,.011,.004,.025,brass,0,G,false);
  box(-4.356,F+1.055,7.877,.016,1.962,.760,glass,0,G,false);
  box(-4.356,F+1.055,8.248,.027,1.962,.027,brass);
  box(-4.356,F+2.045,7.870,.029,.021,.788,brass);
  tube([-5.317,F+.99,7.83],[-5.317,F+2.016,7.83],.014,brass);
  tube([-5.317,F+2.016,7.83],[-5.02,F+2.016,7.83],.014,brass);
  cylinder(-5.02,F+1.998,7.83,.101,.101,.019,brass);
  const privateMixer=cylinder(-5.322,F+1.019,7.83,.062,.062,.040,brass);privateMixer.rotation.z=Math.PI/2;
  soft(-3.785,F+.250,7.760,.385,.386,.445,.096,ivory);soft(-3.785,F+.424,7.752,.395,.076,.450,.034,ivory);
  soft(-3.785,F+.513,8.068,.414,.549,.207,.050,ivory);box(-3.785,F+.80,8.071,.110,.013,.046,brass);
  const privateBowl=mat('#a1a29a',{roughness:.24});orb(-3.785,F+.466,7.730,.142,.011,.165,privateBowl);
  soft(-3.588,F+.569,6.307,.472,.439,.786,.026,oak);box(-3.831,F+.566,6.307,.023,.364,.738,pale);
  for(const y of [.475,.640])box(-3.849,F+y,6.307,.024,.022,.141,brass);
  soft(-3.576,F+.817,6.307,.545,.053,.816,.022,stone);
  soft(-3.607,F+.874,6.307,.351,.066,.476,.035,ivory);orb(-3.62,F+.911,6.306,.118,.012,.163,privateBowl);
  tube([-3.365,F+.847,6.307],[-3.365,F+1.023,6.307],.013,brass);
  tube([-3.365,F+1.023,6.307],[-3.527,F+1.023,6.307],.013,brass);
  box(-3.318,F+1.510,6.306,.033,.729,.716,oak);box(-3.337,F+1.510,6.306,.011,.676,.664,mirror);
  box(-3.345,F+1.905,6.306,.048,.034,.736,bulb);planter(-3.55,F+.848,6.597,.10);
  tube([-3.355,F+1.151,6.843],[-3.355,F+1.151,7.174],.015,brass);
  soft(-3.39,F+.992,7.014,.063,.358,.251,.024,linen);
  flush(-4.31,6.43);flush(-4.86,7.63);

  // Upstairs wet room: matte slip-resistant finish, behind a screen to keep the vanity dry.
  const Ax=.063, Bx=2.097, Az=5.285, Bz=8.299;
  box((Ax+Bx)/2,F+.017,(Az+Bz)/2,Bx-Ax,.034,Bz-Az,grout,0,G,false);
  for(let j=0;j<10;j++)for(let i=0;i<7;i++){
    const dx=(Bx-Ax)/7,dz=(Bz-Az)/10;
    box(Ax+(i+.5)*dx,F+.034,Az+(j+.5)*dz,dx-.004,.006,dz-.004,tile[(j*11+i)%tile.length],0,G,false);
  }
  for(let row=0;row<13;row++)for(let col=0;col<9;col++){
    const y=F+.047+(row+.5)*.164,x=.068+(col+.5)*.228;
    if(x>.62&&x<1.435&&y>5.193&&y<6.09)continue;
    box(x,y,8.255,.223,.159,.014,sage[(col*3+row)%sage.length],0,G,false);
  }
  for(let row=0;row<12;row++)for(let col=0;col<5;col++){
    box(.069,F+.046+(row+.5)*.174,7.341+(col+.5)*.196,.018,.169,.191,sage[(col*3+row)%sage.length],0,G,false);
  }
  // Shower basin and fixed half-screen; open entry at the centre of the room.
  box(.620,F+.059,7.805,1.055,.047,.896,stone,0,G,false);
  box(.583,F+.084,7.485,.615,.007,.042,black,0,G,false);
  for(let i=0;i<10;i++)box(.321+i*.058,F+.089,7.485,.009,.003,.025,brass,0,G,false);
  box(.753,F+1.049,7.353,.770,1.968,.014,glass,0,G,false);
  box(.363,F+1.049,7.353,.026,1.968,.035,brass);
  box(.754,F+2.045,7.353,.805,.025,.033,brass);
  tube([.086,F+.854,7.825],[.086,F+2.022,7.825],.015,brass);
  tube([.086,F+2.022,7.825],[.338,F+2.022,7.825],.014,brass);
  cylinder(.338,F+2.006,7.825,.103,.103,.019,brass);
  const mixer=cylinder(.091,F+1.049,7.826,.061,.061,.035,brass);mixer.rotation.z=Math.PI*.5;
  // WC and floating timber vanity along the east service wall.
  soft(1.755,F+.242,7.758,.385,.396,.426,.105,ivory);
  soft(1.755,F+.421,7.749,.392,.079,.444,.032,ivory);
  soft(1.755,F+.517,8.066,.421,.558,.192,.049,ivory);
  box(1.755,F+.800,8.061,.162,.017,.057,brass);
  const bowlInner=mat('#a5ad9a',{roughness:.23});orb(1.755,F+.465,7.746,.137,.015,.164,bowlInner,normalSphere);
  soft(1.848,F+.551,5.980,.467,.460,.716,.027,oak);
  box(1.601,F+.557,5.980,.028,.419,.666,pale);box(1.580,F+.567,5.980,.027,.021,.132,brass);
  soft(1.837,F+.813,5.980,.507,.056,.762,.020,stone);
  soft(1.836,F+.855,5.980,.335,.063,.480,.028,ivory);orb(1.795,F+.891,5.985,.115,.012,.155,bowlInner);
  tube([2.004,F+.827,5.981],[2.004,F+1.003,5.981],.014,brass);tube([2.004,F+1.003,5.981],[1.886,F+1.003,5.981],.014,brass);
  box(2.083,F+1.496,5.995,.035,.693,.647,oak);box(2.060,F+1.496,5.995,.013,.647,.603,mirror);
  box(2.044,F+1.867,5.995,.048,.037,.678,bulb);
  tube([2.066,F+1.10,6.552],[2.066,F+1.10,6.948],.017,brass);
  soft(2.030,F+.984,6.751,.072,.407,.264,.027,linen);
  planter(1.922,F+.856,6.195,.10);flush(1.16,6.81);flush(.52,7.91);

  // Level guards around the open stairwell, continuing but not blocking the east upper flight.
  function guard(a,b){
    const [x0,z0]=a,[x1,z1]=b,L=Math.hypot(x1-x0,z1-z0),N=Math.ceil(L/.094);
    for(let i=0;i<=N;i++){
      const t=i/N,p=i===0||i===N||i===Math.round(N/2);
      box(x0+(x1-x0)*t,F+.50,z0+(z1-z0)*t,p?.071:.025,1,p?.071:.025,p?oak:pale);
    }
    tube([x0,F+1.012,z0],[x1,F+1.012,z1],.037,oak);
  }
  guard([.012,1.14],[.012,4.205]);guard([.012,4.205],[-2.172,4.205]);
  guard([-2.172,1.117],[-1.134,1.117]);

  // Hall runner follows the east bypass, leaving the stair void and bedroom door swings clear.
  rug(.519,1.91,.688,2.34,'#b5a07a','#ead7ad','#e4c89a');
  flush(.60,1.19);flush(.52,3.63);flush(-.11,4.67);flush(-1.62,4.71);flush(-3.83,4.72);flush(3.65,4.69);
  box(1.043,F+1.586,2.62,.047,.445,.402,oak);box(1.013,F+1.586,2.62,.021,.407,.363,cane);

  return G;
}
