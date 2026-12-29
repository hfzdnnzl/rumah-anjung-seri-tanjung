// Upper-storey finishes and furniture, coordinated to Revision C plan A-01.
// Coordinates in metres: +X east, +Z rear. +3.70 m is structural floor level.
export const upperShots = {
  primary: { position: [-5.18, 5.45, 3.94], target: [-4.10, 4.54, 1.54], fov: 63, title: 'Primary bedroom', description: 'A low timber bed with woven cane, moss and muted ochre, beside two shuttered windows.' },
  'bedroom-2': { position: [1.48, 5.22, 3.39], target: [3.97, 4.62, 1.37], fov: 62, title: 'Bedroom 2', description: 'A compact double with a rust-toned textile, simple joinery and two-sided lighting.' },
  'bedroom-3': { position: [-5.09, 5.43, 5.48], target: [-3.96, 4.51, 7.30], fov: 69, title: 'Bedroom 3', description: 'A powder-blue double room with a north-facing window and standard-depth storage.' },
  'bedroom-4': { position: [3.31, 5.18, 5.45], target: [4.17, 4.67, 7.50], fov: 64, title: 'Bedroom 4', description: 'A single bedroom that keeps a clear route from the door past the side of the bed.' },
  study: { position: [-0.32, 5.19, 5.48], target: [-1.44, 4.77, 7.81], fov: 64, title: 'Separate upstairs study', description: 'A window-sited desk with integrated power planning, a pinboard, and shallow bookshelves.' },
  'bath-upper': { position: [0.96, 5.35, 5.47], target: [1.36, 4.59, 7.26], fov: 71, title: 'Upstairs shared bathroom', description: 'A tiled wet zone with a screened shower, a privacy window, a wall-hung vanity and an accessible service run.' },
  hall: { position: [0.81, 5.29, 0.42], target: [0.40, 4.99, 5.48], fov: 63, title: 'Upper stair and hall', description: 'A lime-toned stair landing links the four bedrooms and separate study without adding a second living room.' },
};

export function buildUpperInterior(THREE) {
  const G = new THREE.Group(); G.name = 'Revision C furnished upper storey';
  const F = 3.70, C = 6.38;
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
  function door(a,b,z,ins,hinge='left'){
    for(const x of [a,b]) box(x,F+1.066,z,.052,2.126,.155,oak);
    box((a+b)/2,F+2.125,z,b-a+.100,.080,.159,oak);
    for(const d of [-1,1])for(const x of [a,b])box(x,F+1.067,z+d*.08,.071,2.196,.024,pale);
    const x=hinge==='left'?a+.034:b-.034,dir=hinge==='left'?1:-1,theta=Math.PI*.405;
    const dx=dir*Math.cos(theta),dz=ins*Math.sin(theta),w=b-a-.065;
    const s=Math.atan2(-dz,dx);
    const p=(u,v)=>[x+dx*u+dz*v,z+dz*u-dx*v];
    const [px,pz]=p(w/2,0);box(px,F+1.045,pz,w,2.050,.043,oak,s);
    for(const face of [-1,1])for(const y of [.40,1.55]){const [qx,qz]=p(w*.5,face*.025);box(qx,F+y,qz,w-.128,y<.5?.56:.72,.012,cane,s);}
    for(const face of [-1,1]){const [qx,qz]=p(w-.095,face*.044); const [ex,ez]=p(w-.175,face*.053);orb(qx,F+1.014,qz,.024,.024,.024,brass);tube([qx,F+1.014,qz],[ex,F+1.017,ez],.013,brass);}
  }
  const southDoors=[[-3.30,-2.44], [2.10,2.96]], northDoors=[[-3.39,-2.55],[-1.70,-.87],[.25,1.10],[2.37,3.21]];
  // Stair opening edge and bedroom partitions share one partition on the west side.
  wall('z',-2.22,.08,4.18);wall('z',1.12,.08,4.18);
  wall('x',4.18,-5.42,-2.22,[southDoors[0]]);wall('x',4.18,1.12,5.42,[southDoors[1]]);
  wall('x',5.23,-5.42,5.42,northDoors);
  wall('z',-2.22,5.23,8.32);wall('z',0,5.23,8.32);wall('z',2.16,5.23,8.32);
  door(...southDoors[0],4.18,-1,'right');door(...southDoors[1],4.18,-1,'left');
  door(...northDoors[0],5.23,1,'right');door(...northDoors[1],5.23,1,'left');door(...northDoors[2],5.23,1,'left');door(...northDoors[3],5.23,1,'left');

  function liner(axis,k,a,b,windows,m=plaster){
    let last=a;
    for(const [lo,hi,y0,y1] of windows){solidWall(axis,k,last,lo,F+.011,C,m,.022);solidWall(axis,k,lo,hi,F+.011,y0,m,.022);solidWall(axis,k,lo,hi,y1,C,m,.022);last=hi;}
    solidWall(axis,k,last,b,F+.011,C,m,.022);
    solidWall(axis,k+(k<0?.014:-.014),a,b,F+.011,F+.097,oak,.027);
  }
  // Selective warm-white linings balance the timber retained at the bedroom headwalls.
  liner('z',-5.365,.075,8.325,[[1.37,2.98,4.58,6.06],[6.15,7.63,4.58,6.06]]);
  liner('z',5.365,.075,8.325,[[1.37,2.98,4.58,6.06],[6.15,7.63,4.58,6.06]]);
  liner('x',8.275,-2.22,2.16,[[-1.96,-.65,4.58,6.06],[.65,1.39,5.22,6.06]],eggshell);
  liner('x',.103,-2.17,1.06,[[-.45,.88,4.58,6.06]],eggshell);

  // A restrained repeated bed family with room-specific textile accents; no bespoke platform build-out.
  function bed(x,z,w,d,orientation,accent,secondary){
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
    box(x,F+.735,head,w+.118,.942,.065,oak);
    box(x,F+.855,head-N*.041,w-.018,.622,.021,cane);
    for(const dx of [-1,1])box(x+dx*(w/2+.041),F+.62,head,.045,1.18,.080,trim);
    box(x,F+1.217,head,w+.132,.057,.089,pale);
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
  planter(-5.04,F,3.56,.30);
  // Room 2 — double, south-east.
  rug(3.65,2.18,2.10,1.58,'#b07d5a','#e3c7a1','#ead0ab');
  bed(3.76,1.49,1.60,2.10,'south',rust,linen);night(4.84,.786,.35,.38);night(2.67,.667,.36,.38);
  cupboard(5.032,3.28,1.21,.51,-Math.PI/2);fan(3.77,2.49,1.02);
  const books=['#9d5b49','#6b7b71','#cfb694','#665347','#99825e'].map(c=>mat(c));
  // Room 3 — north-west double.
  rug(-4.22,6.23,2.08,1.48,'#7d8d83','#e1d4ba','#ded3b7');
  bed(-4.295,6.645,1.47,1.95,'north',blue,bone);night(-5.02,7.907,.344,.33);
  cupboard(-2.76,7.355,1.29,.56,-Math.PI/2);fan(-4.24,6.84,.89);
  // Room 4 — north-east single with usable floor area retained.
  rug(4.00,6.27,1.38,1.28,'#aca378','#eee0bb','#e6d4a4');
  bed(4.195,7.090,1.03,2.00,'north',indigo,ochre);night(5.015,7.889,.32,.33);
  cupboard(2.55,7.35,1.351,.47,Math.PI/2);fan(3.85,6.90,.86);

  // Study: upper shelving is on an internal wall, leaving the north shutter unobstructed.
  const feet=[[-1.89,8.122],[-.38,8.122],[-1.89,7.75],[-.38,7.75]];
  for(const [x,z] of feet)box(x,F+.371,z,.045,.742,.045,oak);
  soft(-1.125,F+.750,7.985,1.72,.060,.51,.018,pale);
  box(-1.73,F+.680,7.985,.339,.120,.475,oak);
  box(-1.73,F+.674,7.738,.301,.084,.020,pale);
  box(-1.73,F+.679,7.708,.090,.017,.025,brass);
  stools(-1.15,7.434,.412,.407,.461,lightMoss);
  soft(-1.15,F+.744,7.235,.401,.361,.065,.028,cane);
  for(const x of [-1.32,-.98])tube([x,F+.448,7.25],[x,F+.790,7.24],.018,oak);
  box(-.807,F+.797,7.979,.330,.026,.240,black);
  const screen=box(-.807,F+.916,8.076,.330,.227,.023,black);screen.rotation.x=.15;
  const ui=mat('#c5d1bc',{emissive:'#9bbab5',emissiveIntensity:.26,roughness:.44});
  const panel=box(-.807,F+.918,8.061,.303,.198,.007,ui);panel.rotation.x=.15;
  box(-.807,F+.799,7.977,.291,.006,.171,dark);
  const key=mat('#565a53');
  for(let i=0;i<9;i++)for(let j=0;j<4;j++)box(-.923+i*.029,F+.805,7.933+j*.028,.020,.004,.018,key,0,G,false);
  lamp(-1.738,F+.783,8.056,.255);planter(-.405,F+.779,8.057,.158);
  box(-2.08,F+.879,6.53,.237,1.759,1.19,oak);
  box(-1.935,F+.893,6.53,.023,1.716,1.12,trim);
  for(let shelf=0;shelf<5;shelf++){
    const y=F+.13+shelf*.348;
    box(-1.929,y,6.52,.273,.029,1.15,pale);
    for(let i=0;i<10;i++){
      if((i+shelf)%7===0)continue;
      const h=.135+((i*37+shelf*13)%7)*.018,d=.051+((i*11+shelf)%5)*.007,z=6.03+i*.103;
      box(-1.903,y+h/2+.016,z,.159,h,d,books[(i+shelf)%books.length]);
      box(-1.820,y+.062,z,.008,.006,d*.64,brass,0,G,false);
    }
  }
  box(-.072,F+1.595,6.76,.037,.469,.721,pale);
  box(-.045,F+1.595,6.76,.013,.430,.679,cane);
  for(const [y,z,c] of [[1.67,6.56,bone],[1.48,6.81,linen],[1.60,6.92,bone]])box(-.033,F+y,z,.010,.134,.116,c);
  fan(-1.06,6.82,.77);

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
  flush(.60,1.19);flush(.52,3.63);flush(-.11,4.67);flush(-3.83,4.72);flush(3.65,4.69);
  box(1.043,F+1.586,2.62,.047,.445,.402,oak);box(1.013,F+1.586,2.62,.021,.407,.363,cane);

  return G;
}
