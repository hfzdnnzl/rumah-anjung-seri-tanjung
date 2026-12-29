// Revision C interior fit-out; dimensions in metres, north +Z, raised floor +0.60.
export const lowerShots = {
  living: {position:[2.28,2.23,-.77],target:[3.75,1.65,1.76],fov:63,title:'Open serambi living',description:'Rattan, oiled timber and sage outdoor upholstery define a room without enclosing a bay.'},
  dining: {position:[-2.94,2.23,-.76],target:[-4.25,1.68,1.56],fov:62,title:'Dining in the open',description:'A six-place solid timber table stands along the open west gallery, near the lockable kitchen.'},
  kitchen: {position:[-1.22,2.15,4.65],target:[-2.88,1.72,7.30],fov:62,title:'Enclosed working kitchen',description:'Warm timber fronts, stone-look counter, vented induction range, sink and full-height refrigeration.'},
  guest: {position:[1.64,2.22,4.53],target:[2.91,1.67,7.34],fov:60,title:'Ground-floor guest bedroom',description:'A quiet, compact double room with linen, oiled timber and a woven floral accent.'},
  'bath-lower': {position:[-.37,2.22,6.18],target:[.45,1.67,7.45],fov:65,title:'Guest bathroom',description:'A tiled wet zone, glass shower screen, compact toilet and easy-clean vanity.'},
};

export function buildLowerInterior(T) {
  const group=new T.Group(); group.name='Furnished lower level · Revision C';
  const F=.60, PI=Math.PI, g0=new T.BoxGeometry(), V=(x,y,z)=>new T.Vector3(x,y,z);
  const clamp=(n)=>Math.max(0,Math.min(n,255));
  let seed=239723;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tex=(w,h,fn)=>{
    const a=new Uint8Array(w*h*4);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const c=fn(i,j), k=(j*w+i)*4;
      for(let b=0;b<3;b++)a[k+b]=clamp(c[b]); a[k+3]=255;
    }
    const t=new T.DataTexture(a,w,h,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t;
  };
  const noisy=(col,d)=>col.map(c=>c+d);
  const fabricTex=(col)=>tex(128,128,(x,y)=>noisy(col,((x+y)%2?3:-3)+(y%4===0?5:-2)+(x%5===0?5:-2)+(rand()-.5)*12));
  const woodTex=(rgb)=>tex(128,256,(x,y)=>{
    const v=(x+.7*Math.sin(y*.07)+1.3*Math.sin(y*.022));
    return noisy(rgb,Math.sin(v*1.37)*4+Math.sin(v*.22)*6+Math.sin(v*.82+y*.032)*5+(rand()-.5)*12);
  });
  const mat=(color,option={})=>new T.MeshStandardMaterial({color,roughness:.76,...option});
  const warm=mat('#fff',{map:woodTex([166,113,75])});
  const dark=mat('#fff',{map:woodTex([105,68,46])});
  const honey=mat('#c19464');
  const cane=mat('#fff',{map:fabricTex([184,144,95])});
  const linen=mat('#fff',{map:fabricTex([220,208,179])});
  const sage=mat('#fff',{map:fabricTex([119,137,121])});
  const olive=mat('#fff',{map:fabricTex([88,109,91])});
  const clay=mat('#fff',{map:fabricTex([169,105,80])});
  const white=mat('#e7e4d6',{roughness:.94});
  const trim=mat('#b2a28a');
  const lightWood=mat('#fff',{map:woodTex([182,138,94])});
  const charcoal=mat('#242823',{roughness:.72});
  const glassCook=mat('#191e1d',{roughness:.2,metalness:.21});
  const brass=mat('#9a7b4c',{roughness:.37,metalness:.68});
  const metal=mat('#aaa9a2',{roughness:.3,metalness:.79});
  const porcelain=mat('#f0ede3',{roughness:.32});
  const stone=mat('#fff',{map:tex(128,128,(x,y)=>{
    const grain=4*Math.sin(x*.11+3*Math.cos(y*.035))+3*Math.sin(y*.25+x*.2)+(rand()-.5)*12;
    return noisy([199,191,173],grain);
  }),roughness:.44});
  const sageFront=mat('#647464',{roughness:.64});
  const plantCols=['#537952','#426548','#657b50','#315945','#758f58'];
  const greens=plantCols.map(c=>mat(c,{side:T.DoubleSide,roughness:.82}));
  const potSoil=mat('#5e4b37');
  const glass=new T.MeshPhysicalMaterial({color:'#c5dfd6',roughness:.11,metalness:.04,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false});
  const mirror=mat('#929a91',{metalness:.88,roughness:.11});
  const emit=mat('#f4d8a9',{emissive:'#ffc98b',emissiveIntensity:.26});

  const meshes=new Map();
  const makeMesh=(geo,m,x,y,z,sx=1,sy=1,sz=1,rot=0)=>{
    const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.rotation.y=rot;
    mesh.castShadow=m!==glass&&m!==emit;mesh.receiveShadow=m!==glass;group.add(mesh);return mesh;
  };
  const box=(x,y,z,w,h,d,m,rot=0)=>makeMesh(g0,m,x,y,z,w,h,d,rot);
  function round(x,y,z,w,h,d,r,m,rot=0){
    // Soft corners with recesses not dependent on imported geometry examples.
    const id=[w,h,d,r].join('/'); let geo=meshes.get(id);
    if(!geo){
      r=Math.min(r,w*.23,h*.23,d*.23);
      const a=w/2-r,b=h/2-r,shape=new T.Shape();
      shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();
      geo=new T.ExtrudeGeometry(shape,{depth:d-r*2,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3,steps:1,curveSegments:3});
      geo.translate(0,0,-d/2+r);
      const arr=geo.attributes.uv;
      for(let i=0;i<arr.count;i++)arr.setXY(i,arr.getX(i)/(.73+Math.max(w,d)),arr.getY(i)/(.73+Math.max(h,d)));
      geo.computeVertexNormals();meshes.set(id,geo);
    }
    return makeMesh(geo,m,x,y,z,1,1,1,rot);
  }
  const diskGeo=new T.CylinderGeometry(1,1,1,32);
  const taperedGeo=new T.CylinderGeometry(1,.72,1,30);
  const sphereGeo=new T.SphereGeometry(1,24,12);
  const cyl=(x,y,z,r,h,m,r2=1)=>makeMesh(diskGeo,m,x,y,z,r,h,r*r2);
  const sph=(x,y,z,w,h,d,m,rot=0)=>makeMesh(sphereGeo,m,x,y,z,w,h,d,rot);
  const rod=(a,b,w,m,rect=false)=>{
    const aa=V(...a), bb=V(...b), p=aa.clone().lerp(bb,.5), l=aa.distanceTo(bb);
    const o=makeMesh(rect?g0:diskGeo,m,p.x,p.y,p.z,w,l,w);
    o.quaternion.setFromUnitVectors(V(0,1,0),bb.sub(aa).normalize());return o;
  };
  const torus=(x,y,z,r,t,m,axis='y')=>{
    const o=makeMesh(new T.TorusGeometry(r,t,10,36),m,x,y,z);
    if(axis==='y')o.rotation.x=PI/2;else if(axis==='x')o.rotation.y=PI/2;return o;
  };
  const at=(x,z,a,u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];

  function plant(x,z,s=1,y=F){
    makeMesh(taperedGeo,clay,x,y+.15*s,z,.145*s,.30*s,.145*s);
    torus(x,y+.284*s,z,.134*s,.012*s,clay);
    cyl(x,y+.28*s,z,.131*s,.015*s,potSoil);
    for(let i=0;i<9;i++){
      const a=i*2.4, r=(.10+i*.016)*s, h=(.48+rand()*.37)*s;
      const [px,pz]=[x+Math.cos(a)*r,z+Math.sin(a)*r];
      rod([x,y+.275*s,z],[px,y+h,pz],.006*s,greens[0]);
      const out=.18*s, p0=V(px,y+h-.02*s,pz),p1=V(px+Math.cos(a)*out*.45,y+h+.045*s,pz+Math.sin(a)*out*.45),p2=V(px+Math.cos(a)*out,y+h-.08*s,pz+Math.sin(a)*out);
      const left=p1.clone().add(V(-Math.sin(a)*.076*s,-.014*s,Math.cos(a)*.076*s));
      const right=p1.clone().add(V(Math.sin(a)*.076*s,-.014*s,-Math.cos(a)*.076*s));
      const gg=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([p0,p1,p2,left,right].flatMap(p=>p.toArray()),3));
      gg.setIndex([0,1,3,1,2,3,0,4,1,1,4,2]);gg.computeVertexNormals();makeMesh(gg,greens[i%5],0,0,0);
    }
  }

  function sofa(x,z,w,rot=0,chair=false){
    const p=(u,y,v,ww,h,d,m,r=0)=>{const [px,pz]=at(x,z,rot,u,v);return r?round(px,F+y,pz,ww,h,d,r,m,rot):box(px,F+y,pz,ww,h,d,m,rot);};
    const dep=chair?.73:.80;
    for(const a of [-1,1])for(const b of [-1,1])p(a*(w*.5-.072),.19,b*(dep*.5-.062),.060,.38,.063,dark,.011);
    p(0,.356,0,w,.092,dep,dark,.018);p(0,.596,dep*.45,w-.08,.474,.038,cane,.011);
    for(const a of [-1,1]){p(a*(w*.5-.05),.564,0,.072,.053,dep-.05,warm,.011);p(a*(w*.5-.06),.507,dep*.43,.050,.384,.060,warm,.008);}
    const n=chair?1:3, bay=(w-.17)/n;
    for(let i=0;i<n;i++){
      p(-w/2+.085+(i+.5)*bay,.439,-.031,bay-.024,.126,dep-.16,linen,.029);
      p(-w/2+.085+(i+.5)*bay,.642,dep*.28,bay-.037,.255,.139,linen,.042);
    }
    if(!chair){
      const a=p(-w*.29,.650,dep*.14,.35,.312,.125,olive,.048);a.rotateZ(-.15);
      const b=p(w*.30,.661,dep*.13,.36,.333,.121,clay,.048);b.rotateZ(.15);
    }
  }
  const textile=tex(192,192,(x,y)=>{
    const u=x%48-24,v=y%48-24, edge=Math.min(x,y,191-x,191-y),d=Math.abs(u)+Math.abs(v);
    const c=edge<5||edge>10&&edge<12?[125,90,62]:d<12&&d>8?[153,117,80]:[178,150,108];
    return noisy(c,(x+y)%2?4:-5);
  });
  const rug=mat('#fff',{map:textile,roughness:.96});
  box(3.51,F+.010,1.61,3.42,.021,2.92,rug);
  for(let i=0;i<31;i++)for(const zz of [.138,3.08])box(1.84+i*.111,F+.009,zz,.045,.016,.059,cane);
  sofa(4.82,1.81,2.56,PI/2);sofa(2.29,2.60,.78,-PI/2+.31,true);
  round(3.16,F+.388,1.67,1.26,.067,.655,.018,warm,.06);
  for(const [x,z] of [[2.67,1.45],[3.65,1.45],[3.65,1.87],[2.67,1.87]])rod([x,F+.021,z],[x+(3.16-x)*.11,F+.382,z+(1.67-z)*.15],.036,dark,true);
  cyl(3.29,F+.431,1.60,.148,.040,dark,1.05);
  sph(3.23,F+.504,1.59,.065,.085,.065,clay);torus(3.23,F+.559,1.59,.025,.009,clay);
  cyl(3.47,F+.469,1.63,.049,.061,porcelain);torus(3.47,F+.500,1.63,.043,.005,porcelain);
  for(const [x,z] of [[5.36,3.76],[5.82,-.89],[.84,-1.43],[-5.94,3.37],[-6.02,-.62]])plant(x,z,x>5?1.23:.95);

  function diningChair(x,z,a){
    const b=(u,h,v,w,l,d,m,r=.012)=>{const [px,pz]=at(x,z,a,u,v);return round(px,F+h,pz,w,l,d,r,m,a);};
    for(const i of [-1,1])for(const j of [-1,1])b(i*.182,.217,j*.150,.047,.431,.045,dark,.008);
    b(0,.422,0,.455,.075,.393,warm);b(0,.479,-.007,.409,.064,.352,linen,.016);
    for(const i of [-1,1])b(i*.193,.672,.159,.053,.56,.062,dark,.008);
    b(0,.777,.154,.364,.238,.024,cane,.010);b(0,.900,.161,.442,.043,.059,warm,.012);
  }
  const tx=-4.285,tz=1.54;
  round(tx,F+.743,tz,2.53,.066,.879,.025,warm);
  for(const dx of [-1.06,1.06])for(const dz of [-.322,.322])round(tx+dx,F+.356,tz+dz,.090,.686,.086,.012,dark);
  for(const dz of [-.330,.330])box(tx,F+.666,tz+dz,2.27,.108,.052,dark);
  for(const dx of [-.85,0,.85]){
    diningChair(tx+dx,.77,PI);diningChair(tx+dx,2.30,0);
    for(const dz of [-.255,.255]){
      box(tx+dx,F+.781,tz+dz,.354,.013,.236,cane);
      cyl(tx+dx,F+.802,tz+dz,.103,.017,porcelain);torus(tx+dx,F+.813,tz+dz,.078,.007,porcelain);
      box(tx+dx+.138,F+.805,tz+dz,.012,.013,.133,brass);
    }
  }
  box(tx,F+.781,tz,2.36,.014,.211,sage);
  sph(tx,F+.862,tz,.116,.102,.108,clay);cyl(tx,F+.946,tz,.043,.053,clay);
  for(const [i,dx] of [-.10,-.037,.03,.095].entries()){
    rod([tx,F+.951,tz],[tx+dx,F+1.155+i*.045,tz+(i%2)*.09],.006,greens[i]);
    sph(tx+dx,F+1.159+i*.045,tz+(i%2)*.09,.065,.032,.024,greens[i],i*.63);
  }
  function lantern(x,z,y,diam){
    rod([x,y+.14,z],[x,3.48,z],.011,dark);
    const shadeGeo=new T.CylinderGeometry(diam*.34,diam*.60,.231,30,1,true);
    const shade=makeMesh(shadeGeo,cane,x,y,z);shade.material.side=T.DoubleSide;
    for(let k=0;k<32;k++){
      const a=k*PI/16;rod([x+Math.cos(a)*diam*.34,y+.115,z+Math.sin(a)*diam*.34],[x+Math.cos(a)*diam*.60,y-.115,z+Math.sin(a)*diam*.60],.006,dark);
    }
    torus(x,y+.115,z,diam*.343,.014,dark);torus(x,y-.115,z,diam*.603,.016,dark);
    sph(x,y-.038,z,.071,.078,.071,emit);
  }
  lantern(tx,1.49,2.85,.58);lantern(3.42,1.66,2.91,.55);

  // Interior wall linings inside the structural shell, with the existing window and door apertures retained.
  const plaster=mat('#e3ddc9',{roughness:.94});
  const inward=(axis,f,a,b,low,high,m)=>{
    if(b-a<=.009||high-low<=.009)return;
    if(axis==='x')box((a+b)/2,(low+high)/2,f,b-a,high-low,.039,m);
    else box(f,(low+high)/2,(a+b)/2,.039,high-low,b-a,m);
  };
  function skin(axis,f,a,b,opens,m=plaster,low=F,high=3.413){
    const edges=[a,b,...opens.flatMap(o=>o.slice(0,2))].sort((u,v)=>u-v);
    for(let i=0;i+1<edges.length;i++){
      const [l,r]=[edges[i],edges[i+1]],o=opens.find(([p,q])=>(l+r)/2>p&&(l+r)/2<q);
      if(o){inward(axis,f,l,r,low,Math.min(high,o[2]),m);inward(axis,f,l,r,Math.max(low,o[3]),high,m);}
      else inward(axis,f,l,r,low,high,m);
    }
  }
  const northOpen=[[-3.66,-2.12,1.64,2.90],[.28,1.02,2.10,2.90],[2.22,3.74,1.46,2.90]];
  skin('x',8.283,-4.19,4.19,northOpen);
  skin('x',4.315,-4.19,4.19,[[-3.85,-2.91,.60,2.83],[.18,1.08,.60,2.83],[2.65,3.55,.60,2.83]]);
  skin('z',-4.184,4.30,8.30,[[6.10,7.60,1.64,2.90]]);
  skin('z',4.184,4.30,8.30,[[6.05,7.55,1.46,2.90]]);
  for(const x of [-.95,1.40]){
    box(x,2.01,6.30,.116,2.82,4.00,plaster);
    for(const d of [-1,1])box(x+d*.062,F+.054,6.30,.016,.110,3.99,trim);
  }
  skin('x',5.86,-.93,1.37,[[.22,1.07,.60,2.76]],plaster);
  for(const x of [.211,1.081])box(x,1.688,5.86,.061,2.177,.116,dark);
  box(.646,2.773,5.86,.927,.068,.118,dark);
  // Bath door is shown slightly ajar on the utility side, rather than blocking the view and door passage.
  const doorA=-1.05, hinged=.236;
  for(let i=0;i<6;i++){
    const [x,z]=at(hinged,5.87,doorA,(i+.5)*.134,0);box(x,1.674,z,.132,2.100,.036,warm,doorA);
  }
  const [knobX,knobZ]=at(hinged,5.87,doorA,.739,-.028);
  cyl(knobX,1.598,knobZ,.024,.031,brass);

  // Waterproof porcelain tiles without covering the circulation deck. Tile edges are modeled at joints.
  function tileMat(base,dim,edge=2){
    const t=tex(128,128,(x,y)=>{
      if(x<edge||y<edge)return noisy([183,179,161],(rand()-.5)*7);
      return noisy(base,(rand()-.5)*8+(Math.sin(x*.17)+Math.sin(y*.15))*1.6);
    });
    t.repeat.set(...dim);return mat('#fff',{map:t,roughness:.64});
  }
  function plane(pos,w,h,m,rx=0,ry=0){
    const o=makeMesh(new T.PlaneGeometry(w,h),m,...pos);o.rotation.set(rx,ry,0);
    o.castShadow=false;return o;
  }
  plane([.225,F+.009,7.077],2.217,2.419,tileMat([149,160,145],[7.5,8.05]),-PI/2);
  plane([-2.60,F+.009,6.30],3.13,3.96,tileMat([202,194,172],[6.25,8.0]),-PI/2);
  plane([.226,F+.010,5.085],2.212,1.477,tileMat([188,186,162],[5.85,4]),-PI/2);
  const tiledBack=tileMat([213,220,205],[8,9]);
  // Low tiled wall in dry area; full-height tiles at the shower return and across the shower back.
  plane([-.889,1.640,7.43],1.67,2.08,tileMat([212,219,204],[6,8]),0,PI/2);
  plane([-.889,1.171,6.23],.72,1.14,tiledBack,0,PI/2);
  plane([1.338,1.173,7.084],2.408,1.146,tileMat([208,216,201],[8,4.5]),0,-PI/2);
  plane([.226,1.225,8.258],2.22,1.25,tileMat([211,218,202],[8,5]),0,PI);
  plane([-.304,2.16,8.258],1.16,.62,tileMat([211,218,202],[4,2.22]),0,PI);

  const applianceSide=mat('#626763',{metalness:.42,roughness:.42});
  const applianceFront=mat('#b4b7ae',{metalness:.59,roughness:.34});
  const blackRubber=mat('#333532',{roughness:.94});
  function fridge(x,z){
    round(x,F+1.006,z,.672,1.98,.657,.022,applianceSide);
    round(x,F+1.296,z-.332,.638,1.34,.057,.014,applianceFront);
    round(x,F+.292,z-.332,.636,.595,.059,.014,applianceFront);
    rod([x+.235,F+.775,z-.369],[x+.235,F+1.201,z-.369],.014,metal);
    rod([x+.167,F+.500,z-.371],[x-.166,F+.500,z-.371],.011,metal);
    round(x-.190,F+1.54,z-.369,.113,.141,.010,.003,glassCook);
    box(x-.189,F+1.572,z-.376,.051,.011,.005,emit);
  }
  function face(x,y,z,w,h,m,rot=0,knob='wide'){
    round(x,y,z,w,h,.028,.005,m,rot);
    const p=(a,b)=>at(x,z,rot,a,b);
    if(knob==='wide'){
      const [x1,z1]=p(-w*.18,-.045),[x2,z2]=p(w*.18,-.045);
      rod([x1,y+h*.27,z1],[x2,y+h*.27,z2],.010,brass);
      for(const [a,b] of [[x1,z1],[x2,z2]]){const [xx,zz]=at(a,b,rot,0,.032);rod([a,y+h*.27,b],[xx,y+h*.27,zz],.011,brass);}
    }
  }
  function base(x,z,w,d,rot=0,mode='drawer'){
    const part=(u,h,v,ww,hh,dd,m)=>{const [px,pz]=at(x,z,rot,u,v);return box(px,F+h,pz,ww,hh,dd,m,rot);};
    part(0,.055,.016,w-.046,.110,d-.070,dark);part(0,.457,.019,w-.007,.744,d-.040,warm);
    if(mode==='drawer')for(const [h,l] of [[.696,.186],[.474,.244],[.226,.237]]){
      const [px,pz]=at(x,z,rot,0,-d*.5+.004);face(px,F+h,pz,w-.019,l,sageFront,rot);
    }
    if(mode==='doors')for(const u of [-w/4,w/4]){
      const [px,pz]=at(x,z,rot,u,-d*.5+.004);face(px,F+.462,pz,w*.5-.014,.707,warm,rot);
    }
    if(mode==='single'){
      const [px,pz]=at(x,z,rot,0,-d*.5+.004);face(px,F+.462,pz,w-.018,.707,sageFront,rot);
    }
    if(mode==='oven'){
      const [px,pz]=at(x,z,rot,0,-d*.5-.010);
      round(px,F+.468,pz,w-.024,.698,.038,.010,applianceSide,rot);
      const [frontX,frontZ]=at(px,pz,rot,0,-.025);
      round(frontX,F+.421,frontZ,w-.102,.383,.020,.010,glassCook,rot);
      const [a,b]=at(frontX,frontZ,rot,-w*.31,-.028),[c,e]=at(frontX,frontZ,rot,w*.31,-.028);
      rod([a,F+.641,b],[c,F+.641,e],.012,metal);
      for(const off of [-.175,.175]){const [w1,w2]=at(frontX,frontZ,rot,off,-.014);round(w1,F+.733,w2,.055,.055,.025,.014,charcoal,rot);}
      round(frontX,F+.736,frontZ,.104,.031,.018,.003,glassCook,rot);
    }
  }

  // North counter and sink: four narrower components leave a physical recess for the basin.
  for(const [x,w,m] of [[-3.795,.57,'drawer'],[-3.215,.59,'single'],[-2.576,.69,'doors'],[-1.982,.494,'drawer']])base(x,7.905,w,.657,0,m);
  const Wtop=(x0,x1,z0,z1)=>round((x0+x1)/2,F+.865,(z0+z1)/2,x1-x0,.059,z1-z0,.009,stone);
  Wtop(-4.103,-3.108,7.550,8.245);Wtop(-2.464,-1.721,7.550,8.245);
  Wtop(-3.115,-2.458,7.550,7.666);Wtop(-3.115,-2.458,8.114,8.245);
  round(-2.786,F+.883,7.89,.663,.036,.472,.009,metal);
  round(-2.786,F+.903,7.89,.576,.025,.381,.005,applianceSide);
  // Distinct inner well and drain sit inside raised steel lip.
  round(-2.786,F+.911,7.89,.506,.015,.324,.007,applianceSide);
  cyl(-2.797,F+.922,7.902,.041,.012,metal);torus(-2.797,F+.928,7.902,.025,.005,charcoal);
  rod([-2.790,F+.892,8.157],[-2.790,F+1.167,8.157],.014,brass);
  const tap=makeMesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(-2.79,F+1.155,8.157),V(-2.79,F+1.218,8.11),V(-2.79,F+1.213,8.034),V(-2.79,F+1.141,7.979)]),23,.013,9,false),brass,0,0,0);
  rod([-2.730,F+.899,8.162],[-2.730,F+.970,8.162],.012,brass);
  fridge(-1.37,7.94);

  // West cooking run: move hob south of the operable window so the hood is on the solid pier.
  for(const [z,w,m] of [[5.38,.565,'drawer'],[5.968,.598,'oven'],[6.573,.605,'drawer'],[7.209,.656,'doors']])base(-3.797,z,w,.601,-PI/2,m);
  round(-3.790,F+.866,6.307,.660,.061,2.451,.009,stone);
  round(-3.790,F+.907,5.970,.542,.018,.533,.008,glassCook);
  for(const x of [-3.922,-3.665])for(const z of [5.843,6.101])torus(x,F+.917,z,.082,.005,applianceSide);
  for(const z of [5.826,5.904,5.983,6.057]) box(-3.56,F+.917,z,.012,.005,.015,porcelain);
  round(-4.095,F+1.982,5.97,.137,.695,.352,.012,applianceFront);
  round(-3.911,F+1.618,5.970,.51,.080,.676,.017,applianceFront);
  box(-3.864,F+1.571,5.970,.229,.015,.434,applianceSide);
  for(const x of [-3.96,-3.77])box(x,F+1.581,5.970,.025,.008,.289,emit);
  // Narrow tiled splash under the west window and around the cooktop.
  plane([-4.157,F+1.115,6.785],2.85,.434,tileMat([190,200,177],[8,2.6]),0,PI/2);
  plane([-4.157,F+1.397,5.572],1.016,.345,tileMat([190,200,177],[3,2]),0,PI/2);
  plane([-2.93,F+1.002,8.256],2.37,.216,tileMat([191,201,177],[7,1.13]),0,PI);
  round(-3.77,F+1.493,5.01,.61,.049,.308,.009,warm);
  round(-3.77,F+1.812,5.01,.61,.049,.308,.009,warm);
  for(const [x,y,r,h,m] of [[-3.92,F+1.582,.059,.132,clay],[-3.73,F+1.571,.061,.107,porcelain],[-3.91,F+1.910,.065,.153,sage],[-3.68,F+1.896,.038,.123,porcelain]])cyl(x,y,5.04,r,h,m);
  round(-3.835,F+.909,6.75,.278,.029,.371,.009,dark,Math.PI*.12);
  const citrus=mat('#bd8d4a');
  for(const [x,z] of [[-3.81,6.78],[-3.88,6.72],[-3.757,6.712]])sph(x,F+.956,z,.040,.044,.043,citrus);
  plant(-3.96,8.02,.52,F+.89);
  cyl(-2.0,F+.971,8.006,.085,.140,clay);torus(-2.0,F+1.047,8.006,.072,.011,clay);
  for(const i of [-1,0,1])rod([-2.0,F+.979,8.006],[-2.0+i*.048,F+1.179+Math.abs(i)*.02,8.006+i*.014],.011,warm);

  // Utility niche: overhead storage and a correctly oriented front-load washer.
  round(-.555,F+.448,4.745,.601,.895,.622,.016,porcelain);
  const washerDoor=makeMesh(diskGeo,applianceFront,-.555,F+.395,4.426,.204,.052,.204);washerDoor.rotation.x=PI/2;
  const washerGlass=makeMesh(diskGeo,glassCook,-.555,F+.395,4.395,.157,.015,.157);washerGlass.rotation.x=PI/2;
  torus(-.555,F+.395,4.382,.158,.012,blackRubber,'z');
  round(-.570,F+.777,4.415,.262,.055,.014,.005,applianceSide);
  for(const z of [4.65,5.059])round(-.679,F+1.658,z,.393,.051,.380,.009,warm);
  const wovenBasket=makeMesh(taperedGeo,cane,-.652,F+1.797,4.65,.147,.214,.14);
  torus(wovenBasket.position.x,F+1.906,4.65,.133,.011,dark);

  // Bedroom 05: keep the bed north-facing, wardrobe near the partition and a clear front entry.
  const bx=2.874,bz=7.055;
  box(bx,F+.130,bz,1.56,.207,2.019,dark);round(bx,F+.266,bz,1.605,.121,2.052,.022,warm);
  round(bx,F+.386,bz,1.523,.191,2.006,.032,linen);
  round(bx,F+.460,bz-.236,1.548,.101,1.523,.021,linen);
  round(bx,F+.469,bz-.548,1.567,.118,.730,.027,sage);
  for(const x of [bx-.395,bx+.395]){
    round(x,F+.517,bz+.712,.634,.165,.378,.055,white);
    round(x,F+.561,bz+.472,.390,.158,.281,.046,x<bx?olive:clay,.06);
  }
  round(bx,F+.773,bz+1.007,1.547,.917,.080,.017,dark);
  round(bx,F+.812,bz+.956,1.403,.612,.042,.014,cane);
  for(const x of [bx-.734,bx+.734])box(x,F+.823,bz+.987,.056,.936,.094,warm);
  const ged=tex(160,128,(x,y)=>{
    const X=x%40-20,Y=y%32-16, d=Math.abs(X)+1.2*Math.abs(Y),border=Math.min(y,127-y);
    return noisy(border<8&&border%4<2?[125,76,58]:d<11||d>14&&d<16?[169,107,72]:[208,168,119],(rand()-.5)*9);
  });
  const throwMat=mat('#fff',{map:ged});
  round(bx,F+.529,bz-.508,1.510,.032,.448,.008,throwMat);
  for(const z of [6.325,6.684])box(bx,F+.535,z,1.493,.012,.013,clay);
  const nx=3.914,nz=7.785;
  round(nx,F+.431,nz,.378,.051,.409,.013,warm);
  for(const dx of [-.145,.145])for(const dz of [-.145,.145])box(nx+dx,F+.200,nz+dz,.047,.402,.048,dark);
  sph(nx,F+.531,nz,.085,.091,.076,clay);rod([nx,F+.568,nz],[nx,F+.705,nz],.010,brass);
  const lampshade=makeMesh(new T.CylinderGeometry(.083,.136,.163,28,1,true),linen,nx,F+.741,nz);lampshade.material.side=T.DoubleSide;
  sph(nx,F+.685,nz,.039,.043,.039,emit);
  round(1.685,F+1.120,7.645,.443,2.225,1.021,.014,warm);
  for(const z of [7.40,7.90]){
    round(1.918,F+1.10,z,.032,2.103,.463,.013,warm);
    rod([1.951,F+.974,z+(z<7.65?.135:-.135)],[1.951,F+1.232,z+(z<7.65?.135:-.135)],.011,brass);
  }
  // Woven panel on the side wall, below the height of the exposed ceiling joists.
  const artM=mat('#fff',{map:tex(160,144,(x,y)=>{
    const k=Math.abs((x+18)%36-18)+Math.abs((y+18)%36-18);
    return noisy((k>7&&k<10)||k>14&&k<15?[168,112,76]:[209,189,151],(rand()-.5)*10);
  })});
  round(4.148,2.306,5.195,.065,.789,.683,.011,dark);
  plane([4.113,2.306,5.195],.617,.723,artM,0,-PI/2);
  box(2.939,F+.022,5.377,1.610,.022,.648,rug);
  for(const [x,z] of [[1.795,5.35],[3.88,4.849]])plant(x,z,.66);

  // Shared guest bathroom: compact vanity, shielded wet area, toilet and sturdy matte hardware.
  function vanity(x,z){
    round(x,F+.410,z,.393,.640,.631,.022,sageFront);
    round(x,F+.749,z,.426,.058,.663,.014,stone);
    const front=x-.210;
    for(const y of [F+.461,F+.265]){
      round(front,y,z,.030,.166,.607,.009,warm);rod([front-.034,y+.027,z-.133],[front-.034,y+.027,z+.133],.012,brass);
    }
    sph(x-.065,F+.797,z,.155,.046,.180,porcelain);
    sph(x-.065,F+.831,z,.112,.014,.128,applianceSide);
    box(x-.071,F+.834,z,.092,.011,.093,porcelain);
    rod([x+.139,F+.784,z],[x+.139,F+.922,z],.013,brass);
    rod([x+.139,F+.922,z],[x+.035,F+.922,z],.011,brass);
    rod([x+.035,F+.922,z],[x+.035,F+.886,z],.011,brass);
    round(1.312,F+1.321,z,.042,.682,.594,.012,dark);
    plane([1.287,F+1.321,z],.547,.625,mirror,0,-PI/2);
    box(1.303,F+1.700,z,.046,.022,.534,emit);
  }
  vanity(1.112,6.32);
  const toX=1.002,toZ=7.840;
  round(toX,F+.563,8.153,.351,.412,.190,.033,porcelain);
  sph(toX,F+.213,toZ,.175,.211,.264,porcelain);
  sph(toX,F+.345,toZ-.066,.199,.063,.286,porcelain);
  sph(toX,F+.366,toZ-.066,.143,.025,.203,applianceSide);
  const seatRing=torus(toX,F+.384,toZ-.068,.157,.020,porcelain);seatRing.scale.y=1.23;
  cyl(toX+.099,F+.778,8.111,.024,.016,metal);
  // Frameless shower return, shower drain and compact linear chrome rail.
  const shX=-.34, shZ=7.745;
  round(shX,F+.030,shZ,1.034,.034,1.013,.006,stone);
  for(let i=0;i<6;i++)box(shX-.214+i*.081,F+.049,8.102,.057,.008,.041,applianceSide);
  const showerScreen=box(.191,F+1.081,7.787,.011,2.153,.936,glass);showerScreen.renderOrder=2;
  rod([.191,F+.050,8.248],[.191,F+2.154,8.248],.018,brass,true);
  rod([.191,F+.053,7.340],[.191,F+.053,8.241],.012,brass,true);
  rod([.191,F+1.985,7.373],[.018,F+1.985,7.373],.016,brass,true);
  round(-.874,F+1.422,7.788,.021,.211,.171,.008,stone);
  rod([-.863,F+1.150,7.77],[-.863,F+2.059,7.77],.014,metal);
  rod([-.863,F+1.998,7.77],[-.581,F+1.998,7.77],.014,metal);
  cyl(-.579,F+1.983,7.77,.091,.023,metal);
  torus(-.579,F+1.968,7.77,.081,.006,charcoal);
  rod([-.876,F+1.099,7.802],[-.829,F+1.099,7.802],.038,brass);
  rod([-.850,F+1.096,7.80],[-.850,F+1.180,7.80],.010,metal);
  box(.736,F+.014,7.063,.743,.015,.411,cane);
  rod([1.312,F+1.072,6.902],[1.312,F+1.072,7.351],.012,brass);
  round(1.293,F+.941,7.14,.035,.318,.337,.006,linen);
  for(const y of [F+.804,F+.839])box(1.272,y,7.141,.007,.011,.320,sage);

  // Discreet fittings for the three closed zones. Lighting is handled at scene level.
  for(const [x,z] of [[-2.29,5.7],[2.76,5.5],[.2,6.52],[.20,4.89]]){
    cyl(x,3.402,z,.102,.035,white);cyl(x,3.383,z,.077,.012,emit);
  }
  return group;
}
