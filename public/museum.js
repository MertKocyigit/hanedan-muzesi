import * as T from './vendor/three.module.min.js';
import {touch,lowPower,governor,pack,flameTime} from './render.js';
import {city} from './city.js';
import {galleries} from './architecture.js';
import {exhibits} from './exhibits.js';
import {halls,portrait,landing,movePlayer,routeToNext} from './plan.js';
import {swingSound} from './ui.js';

const PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos, clamp=T.MathUtils.clamp;
const H=5.25;
function painted(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');
  if(lowPower&&w>=480){c.width=Math.round(w*.625);c.height=Math.round(h*.625);ctx.scale(c.width/w,c.height/h)}
  draw(ctx,w,h);
  const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=lowPower?1:3;
  return m;
}
function grad(ctx,w,h,stops,across=false){
  const g=ctx.createLinearGradient(0,0,across?w:0,across?0:h);
  stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));return g
}
function star(c,x,y,r,n=8){
  c.beginPath();
  for(let i=0;i<2*n;i++){
    const k=i%2?r*.61:r;
    c.lineTo(x+sin(i*PI/n)*k,y+cos(i*PI/n)*k)
  }
  c.closePath();c.stroke()
}
function stone(c,w,h){
  c.fillStyle='#b5a38f';c.fillRect(0,0,w,h);
  const a=w/4;
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const x=i*a,y=j*a;
    c.fillStyle=(i+j)%2?'#35232a22':'#f3d9be14';c.fillRect(x,y,a,a);
    c.strokeStyle='#665044ad';c.lineWidth=2;c.strokeRect(x,y,a,a);
    c.strokeStyle='#e9d5b9a0';c.lineWidth=1;c.strokeRect(x+2,y+2,a-4,a-4);
    c.save();c.translate(x,y);c.rotate(PI/4);
    c.fillStyle='#3f3a38';c.fillRect(-14,-14,28,28);
    c.fillStyle='#c99759';c.fillRect(-9,-9,18,18);c.restore();
  }
  for(let k=0;k<120;k++){
    let x=Math.random()*w,y=Math.random()*h;
    c.beginPath();c.moveTo(x,y);
    for(let t=0;t<55;t++){
      x+=(Math.random()-.28)*12;y+=(Math.random()-.46)*18;c.lineTo(x,y)
    }
    c.strokeStyle=k%2?'#ffc99923':'#41291117';c.lineWidth=1+Math.random()*2;c.stroke()
  }
  for(let k=0;k<300;k++){
    const x=Math.random()*w,y=Math.random()*h,r=Math.random()*100+20;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,k%2?'#ffe3c51b':'#432f2714');g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
}
function ceiling(c,w,h){
  c.fillStyle='#10343a';c.fillRect(0,0,w,h);
  c.strokeStyle='#9e7440';c.lineWidth=1.8;
  for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){
    const x=i*64,y=j*64;
    star(c,x,y,42);star(c,x,y,23);star(c,x,y,14,4);
    c.fillStyle='#734127';c.fill();
  }
  c.translate(256,256);
  for(let r of [241,210,168,140,101,65]){
    c.strokeStyle='#d4ae6c';c.lineWidth=3;
    c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
    c.fillStyle=r%2?'#682622':'#123442';c.fill();
    for(let j=0;j<32;j++){
      c.rotate(TAU/32);star(c,r-16,0,11,4);
    }
  }
  star(c,0,0,46,12);
  for(let i=0;i<4;i++){
    c.rotate(PI/2);c.fillStyle='#67412a';c.fillRect(-256,-256,512,12);
    c.fillStyle='#f4c782';c.fillRect(-256,-253,512,2);
  }
}
function label(text,sub,w=768){
  return painted(w,176,(c,W,H)=>{
    c.fillStyle=grad(c,W,H,['#fff5b8','#ad631f','#85441b','#ffe79e','#845124'],true);
    c.fillRect(0,0,W,H);c.fillStyle='#122025';c.fillRect(7,7,W-14,H-14);
    c.strokeStyle='#af803e';c.lineWidth=2;c.strokeRect(14,14,W-28,H-28);
    for(let x of [45,W-45]){star(c,x,H/2,18);star(c,x,H/2,11)}
    c.textAlign='center';c.fillStyle='#fff1ca';c.font='600 68px Corm,Georgia';
    c.fillText(text,W/2,sub?87:110,W-155);
    if(sub){c.fillStyle='#e8bb74';c.font='700 32px Man,Arial';c.fillText(sub,W/2,137,W-108)}
  })
}
function halo(c,w,h){
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
  for(let [r,a] of [[0,1],[.07,.65],[.23,.25],[.5,.08],[1,0]])g.addColorStop(r,'rgba(255,175,74,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,w,h)
}

// The arch follows the masonry of kapi.png. The opening is real geometry.
function archGeometry(){
  const s=new T.Shape(),r=250/1536;
  s.moveTo(-.5,0);s.lineTo(-r,0);s.lineTo(-r,.435);s.lineTo(-.157,.493);
  s.bezierCurveTo(-.153,.61,-.106,.693,0,.754);
  s.bezierCurveTo(.106,.693,.153,.61,.157,.493);
  s.lineTo(r,.435);s.lineTo(r,0);s.lineTo(.5,0);s.lineTo(.5,1);s.lineTo(-.5,1);s.closePath();
  const g=new T.ShapeGeometry(s,24),a=g.attributes.position;
  for(let i=0;i<a.count;i++)g.attributes.uv.setXY(i,a.getX(i)+.5,a.getY(i));
  g.scale(7.8,H,1);return g
}

export async function createMuseum(container,{people,salons,changed,open,stopMotion,tracking,status}){
  const renderer=new T.WebGLRenderer({antialias:!lowPower,alpha:false,powerPreference:lowPower?'default':'high-performance',stencil:false});
  const canvas=renderer.domElement, scene=new T.Scene(), camera=new T.PerspectiveCamera(68,1,.075,85);
  camera.rotation.order='YXZ';scene.background=new T.Color(0x987987);
  scene.fog=new T.Fog(0x241f35,13,42);
  const outside=new T.Group();scene.add(outside);
  const floors=new T.Group();scene.add(floors);
  const cache=new Map(), solid=new Map(), targets=[],rooms=[],mirrors=[],uploads=[];
  // Decode off the main thread first. Safari otherwise decodes inside the GPU upload and drops frames.
  function image(src){
    return new Promise((resolve,reject)=>{
      const img=new Image();img.decoding='async';
      img.onload=()=>img.decode?img.decode().then(()=>resolve(img),()=>resolve(img)):resolve(img);
      img.onerror=()=>reject(new Error('Görsel yüklenemedi: '+src));
      img.src=globalThis.__art?.[src]||src;
    })
  }
  async function load(src){
    if(!cache.has(src))cache.set(src,image(src).then(img=>{
      const m=new T.Texture(img);m.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;
      m.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),lowPower?2:4);return m
    },e=>{cache.delete(src);throw e}));
    return cache.get(src)
  }
  const [wall,gate,rug,shops,skyline,door]=await Promise.all(['duvar','kapi','hali','carsi','halic','kanatlar'].map(x=>load('art/'+x+'.webp')));
  status('Çarşı ve salonlar hazırlanıyor');
  await new Promise(r=>requestAnimationFrame(r));
  const marble=painted(768,768,stone),tile=painted(512,512,ceiling),bloom=painted(128,128,halo);
  const cap=painted(256,256,(c,w,h)=>{
    c.fillStyle=grad(c,w,h,['#2e170b','#ffc563','#673216','#ffe59c','#b16921','#774319','#fff0a9','#56351e'],true);
    c.fillRect(0,0,w,h);
  });
  const fluted=painted(256,512,(c,w,h)=>{
    c.fillStyle=grad(c,w,h,['#30201b','#956349','#f3d9a8','#8e6041','#564031','#845438','#f2d4ae','#352220'],true);c.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){c.fillStyle='#2a0e0744';c.fillRect(x,0,4,h);c.fillStyle='#fff7b966';c.fillRect(x+4,0,1,h)}
    c.fillStyle=grad(c,w,h,['#1c0804b8','#39201900','#39201900','#210b04a0']);c.fillRect(0,0,w,h);
  });
  const unit=new T.BoxGeometry(),flat=new T.PlaneGeometry(),arch=archGeometry();
  const cyl=new T.CylinderGeometry(1,1,1,lowPower?10:14),ball=new T.SphereGeometry(1,lowPower?9:12,lowPower?6:8);
  function mat(input){
    if(input.isMaterial)return input;
    if(!solid.has(input))solid.set(input,new T.MeshBasicMaterial(input.isTexture?{map:input}:{color:input}));
    return solid.get(input)
  }
  function mesh(parent,g,m,x,y,z,w=1,h=1,d=1){
    const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
  }
  const box=(p,x,y,z,w,h,d,m)=>mesh(p,unit,m,x,y,z,w,h,d);
  const plane=(p,x,y,z,w,h,m,ry=0)=>{const o=mesh(p,flat,m,x,y,z,w,h);o.rotation.y=ry;return o};
  const pillar=(p,x,y,z,r,h,m)=>mesh(p,cyl,m,x,y,z,r,h,r);
  const orb=(p,x,y,z,w,h,d,m)=>mesh(p,ball,m,x,y,z,w,h,d);
  function ground(p,x,y,z,w,h,m){
    const o=plane(p,x,y,z,w,h,m);o.rotation.x=-PI/2;return o
  }
  function glow(p,x,y,z,size,opacity=.56){
    const m=new T.SpriteMaterial({map:bloom,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
    const o=new T.Sprite(m);p.add(o);o.scale.set(size,size,1);o.position.set(x,y,z);return o
  }
  function repeat(m,x,y){
    const t=m.clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);t.needsUpdate=true;return t
  }
  function batch(parent){
    const groups=new Map();
    for(const o of parent.children){
      if(!o.isMesh||o.material.transparent||o.userData.interactive)continue;
      const id=o.geometry.id+'/'+o.material.id;
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(o);
    }
    for(let arr of groups.values())if(arr.length>36){
      const inst=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);
      arr.forEach((o,i)=>{o.updateMatrix();inst.setMatrixAt(i,o.matrix);parent.remove(o)});
      parent.add(inst);
    }
  }
  function column(p,x,z,height=H){
    pillar(p,x,height/2,z,.137,height-.36,fluted);
    for(const y of [0,height])for(const [offset,r,h,m] of [[.075,.235,.15,fluted],[.17,.219,.052,cap],[.238,.19,.086,fluted],[.299,.166,.041,cap],[.365,.152,.038,cap],[.45,.146,.013,cap]]){
      pillar(p,x,y+(y?-offset:offset),z,r,h,m)
    }
  }
  const gold=0xe2a559, dark=0x643513, rim=0xffde88;
  function chandelier(p,x,z){
    const y=5.04;
    pillar(p,x,(9.67+y)/2,z,.016,9.67-y,cap);
    for(let a=0;a<8;a++){
      const t=a*PI/4,X=x+.68*sin(t),Z=z+.68*cos(t);
      const bar=pillar(p,(X+x)/2,y+.39,(Z+z)/2,.012,1.05,cap);
      bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(X-x,-.8,Z-z).normalize());
      pillar(p,X,y+.01,Z,.078,.05,dark);
      orb(p,X,y+.14,Z,.065,.119,.065,0xffefb3);
      pillar(p,X,y+.245,Z,.039,.025,rim);
      orb(p,X,y-.104,Z,.025,.082,.025,rim);
      glow(p,X,y+.14,Z,.67,.68);
    }
    for(const [r,h,metal] of [[.68,.012,cap],[.675,-.028,dark],[.675,-.05,cap],[.42,.012,cap]]){
      const tor=mesh(p,new T.TorusGeometry(r,.015,5,48),metal,x,y+h,z);tor.rotation.x=PI/2;
    }
    for(let d of [0,.4,.76,1.4])orb(p,x,y+d,z,.085,.12,.085,cap);
    orb(p,x,y-.16,z,.15,.21,.15,0xffdb7d);pillar(p,x,y-.373,z,.08,.075,cap);
    glow(p,x,y-.15,z,2.35,.5);
  }
  
  const metal=painted(128,128,(c,w,h)=>{
    c.fillStyle=grad(c,w,h,['#653311','#f0af4e','#fff3ab','#ba691e','#341708','#ac601c','#faf0a0','#80411c']);
    c.fillRect(0,0,w,h);
    for(let i=0;i<128;i+=16){c.fillStyle='#44270a4f';c.fillRect(i,0,3,h)}
  });
  const frameEdge=metal.clone();frameEdge.center.set(.5,.5);frameEdge.rotation=PI/2;frameEdge.needsUpdate=true;
  const frameBar=repeat(metal,8,1),framePost=repeat(frameEdge,1,9);
  let refresh=true;
  async function picture(p,person){
    const i=person.i;
    let tex;
    try{tex=await load('art/w'+(i+1)+'.webp')}
    catch{tex=await load(person.img)}
    if(disposed)return;
    const h=2.17,w=Math.min(1.87,h*tex.image.width/tex.image.height);
    const frame=new T.Group();frame.position.set(0,2.69,.018);
    p.add(frame);
    box(frame,0,-.035,.024,w+.25,h+.27,.04,0x180f08);
    box(frame,0,0,.066,w+.18,h+.18,.074,dark);
    for(let k of [-1,1]){
      box(frame,0,k*(h/2+.042),.12,w+.194,.098,.068,frameBar);
      box(frame,k*(w/2+.045),0,.12,.098,h,.068,framePost);
      box(frame,0,k*(h/2+.009),.157,w+.04,.018,.012,rim);
      box(frame,k*(w/2+.01),0,.157,.016,h,.012,rim);
      for(let m of [-1,1])orb(frame,k*(w/2+.048),m*(h/2+.046),.157,.043,.044,.026,gold)
    }
    const painting=plane(frame,0,0,.134,w,h,tex);
    const plaque=plane(frame,0,-1.485,.104,1.77,.405,label(String(i+1).padStart(2,'0')+'   '+person.name,person.years));
    box(frame,0,-1.485,.061,1.8,.43,.08,0x3a2110);
    painting.userData.id=plaque.userData.id=i;targets.push(painting,plaque);
    painting.userData.interactive=plaque.userData.interactive=true;
    uploads.push(tex,plaque.material.map);
    frame.updateWorldMatrix(true,true);refresh=true;return frame
  }
  const lattice=painted(512,768,(c,w,h)=>{
    const frame=new Path2D('M43 741 V258 Q43 121 256 18 Q469 121 469 258 V741Z');
    c.fillStyle='#25180f';c.fill(frame);
    c.strokeStyle='#c58a3d';c.lineWidth=9;c.stroke(frame);
    c.clip(frame);
    const g=c.createRadialGradient(250,437,0,250,436,373);
    g.addColorStop(0,'#fffacb');g.addColorStop(.68,'#e78727');g.addColorStop(1,'#692c15');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.strokeStyle='#522814';c.lineWidth=4;
    for(let x=0;x<8;x++)for(let y=0;y<=12;y++){
      star(c,x*64,y*64,40);star(c,x*64+32,y*64+32,21,4);
    }
    c.strokeStyle='#643b1c';c.lineWidth=22;c.stroke(frame);
    c.strokeStyle='#e4ad55';c.lineWidth=5;c.stroke(frame);
    c.fillStyle='#43201a';c.fillRect(248,74,16,674);c.fillRect(30,302,480,16);
    c.fillRect(30,580,480,10)
  });
  const windowMat=new T.MeshBasicMaterial({map:lattice,alphaTest:.45});
  // Reflect the architecture from below the marble on a small render target.
  const reflection=new T.WebGLRenderTarget(384,232);
  const mirror=camera.clone(),res=new T.Vector2();
  const polish=new T.ShaderMaterial({
    uniforms:{textureMap:{value:reflection.texture},size:{value:res}},
    vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D textureMap;uniform vec2 size;
    void main(){
      vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
      vec3 color=texture2D(textureMap,uv).rgb*.4;
      color+=(texture2D(textureMap,uv+vec2(.001,.006)).rgb+texture2D(textureMap,uv-vec2(.001,.006)).rgb)*.3;
      gl_FragColor=vec4(color,.245);
      #include <colorspace_fragment>
    }`,transparent:true,depthWrite:false
  });

  function group(p,x,y,z,angle=0){
    const obj=new T.Group();obj.position.set(x,y,z);obj.rotation.y=angle;p.add(obj);return obj
  }
  function rod(p,a,b,r,m){
    const u=new T.Vector3(...a),v=new T.Vector3(...b);
    const o=pillar(p,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,u.distanceTo(v),m);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());
    return o
  }
  const toroids=new Map();
  function torus(p,x,y,z,r,t,m){
    const k=[r,t].join('.');
    if(!toroids.has(k))toroids.set(k,new T.TorusGeometry(r,t,lowPower?4:6,r<.4?16:r<1?32:r<2?48:76));
    const o=mesh(p,toroids.get(k),m,x,y,z);
    o.rotation.x=PI/2;return o
  }
  const panes=new Map();
  function lantern(p,x,y,z,s,color){
    if(!panes.has(color)){
      const t=painted(128,128,(c,w,h)=>{
        c.fillStyle=grad(c,w,h,['#351320','#f0963b','#fff5ba','#ffffef','#ffc973','#ed8435','#602822']);c.fillRect(0,0,w,h);
        c.strokeStyle='#663615';c.lineWidth=1.8;
        for(let j=0;j<=8;j++)for(let n=0;n<=5;n++)star(c,j*16,n*25,10,4)
      });
      panes.set(color,new T.MeshBasicMaterial({map:t,color}))
    }
    orb(p,x,y,z,s,s*1.19,s,panes.get(color));
    for(let q of [-1,1]){
      pillar(p,x,y+q*s,z,s*.653,s*.195,cap);
      pillar(p,x,y+q*s*1.206,z,s*.312,s*.272,cap);
      orb(p,x,y+q*s*1.38,z,s*.162,s*.18,s*.162,cap)
    }
    torus(p,x,y,z,s,.016,cap);glow(p,x,y,z,s*9,.79)
  }
  const frames=[],animate=[];
  const kit={H,mirrors,wall,gate,rug,shops,skyline,door,marble,cap,tile,lattice,windowMat,arch,mesh,box,plane,column,pillar,orb,ground,painted,repeat,glow,label,batch,torus,group,scene,salons,polish,rooms,floors,frames,chandelier,lantern,star,animate,rod,grad,fluted,outside,mat};
  const arrow=galleries(kit,exhibits(kit));
  let disposed=false;
  const street=city(kit);
  status('Portreler yerleştiriliyor');
  await new Promise(r=>requestAnimationFrame(r));
  for(const leaf of street.joints)scene.add(leaf);
  pack(street.roofs);street.roofs.userData.dynamic=true;pack(outside); pack(street.ground);
  for(const r of halls){pack(rooms[r.i]);pack(r.floor)}
  const populated=new Map();
  function populate(k){
    if(k<0||k>=rooms.length)return;
    if(populated.has(k))return populated.get(k);
    const frameset=new T.Group();
    rooms[k].add(frameset);
    const work=Promise.all(people.slice(6*k,6*k+6).map(async person=>{
      const frame=await picture(frames[person.i],person);
      if(frame)frameset.attach(frame)
    })).then(()=>{
      if(!disposed){pack(frameset);refresh=true}
    }).catch(()=>{populated.delete(k);status('Portreler yüklenemedi')});
    populated.set(k,work);return work
  }
  await populate(0);
  const particles=new Float32Array(430*3);
  for(let j=0;j<430;j++){
    particles[j*3]=Math.random()*44-22;particles[j*3+1]=Math.random()*6;particles[j*3+2]=Math.random()*56-28
  }
  const moteG=new T.BufferGeometry();moteG.setAttribute('position',new T.BufferAttribute(particles,3));
  const dust=new T.Points(moteG,new T.PointsMaterial({color:0xffe5ac,size:.052,map:bloom,transparent:true,opacity:.92,depthWrite:false,blending:T.AdditiveBlending}));scene.add(dust);
  container.replaceChildren(canvas);
  const keys=new Set(),ray=new T.Raycaster(),point=new T.Vector2();
  const stick=document.querySelector('#joystick'),knob=stick.firstElementChild;
  let player={x:0,z:29,h:-1},yaw=0,pitch=.11,steps=0,bob=0;
  let lookChanged=false,drag=null,joy=null,ax=0,az=0,playing=false,raf=0,lastTime=0,lastDraw=0,lastHall=-6;
  let film=null,route=null,gateOpen=0,doorGoal=false,elapsed=0;
  const governorState=governor(resize);
  let reflective=false,pausedByOS=false,contextLost=false,resizeFrame=0,bufferKey='',mirrorReady=false;
  const projected=new T.Vector3(),heading=new T.Vector3();
  function resize(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    const {ratio,pixels,reflect}=governorState.quality();
    camera.aspect=w/h;camera.fov=camera.aspect<1?82:68;camera.updateProjectionMatrix();
    mirror.aspect=camera.aspect;mirror.fov=camera.fov;mirror.updateProjectionMatrix();
    const scale=Math.min(devicePixelRatio,ratio,Math.sqrt(pixels/(w*h)));
    // Reassigning the canvas size reallocates and clears it, even with the same numbers.
    // Safari fires resize while its toolbars move, which made the view flicker.
    const key=w+'x'+h+'@'+scale.toFixed(3);
    if(key!==bufferKey){bufferKey=key;renderer.setDrawingBufferSize(w,h,scale);renderer.getDrawingBufferSize(res)}
    if(reflect&&!mirrorReady){mirrorReady=true;warm(true)}
    reflective=reflect;
    mirrors.forEach(o=>o.visible=reflect);
    refresh=true
  }
  // Compile every shader and upload every texture once, with all halls shown and culling off.
  // Otherwise iOS compiles them the first time each hall comes into view, and the walk stalls.
  function warm(mirrorPass=false){
    const revealed=[],culled=[],floorsWere=floors.visible;
    scene.traverse(o=>{
      if(!o.visible){o.visible=true;revealed.push(o)}
      if(o.frustumCulled){o.frustumCulled=false;culled.push(o)}
    });
    try{
      if(mirrorPass){
        floors.visible=false;renderer.setRenderTarget(reflection);renderer.render(scene,mirror)
      }else renderer.render(scene,camera)
    }catch(e){console.warn(e)}
    finally{
      renderer.setRenderTarget(null);floors.visible=floorsWere;
      for(const o of revealed)o.visible=false;
      for(const o of culled)o.frustumCulled=true
    }
  }
  function queueResize(){
    if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize()})
  }
  // Only render a neighbouring room if its arch can be seen.
  function canSee(x,z){
    const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);
    if(d<2.1)return true;
    const span=Math.atan(Math.tan(camera.fov*PI/360)*camera.aspect);
    return (dx*heading.x+dz*heading.z)/d>cos(span+Math.atan2(1.9,d)+.19+Math.abs(pitch)*.65)
  }
  // Follow the doorways in view, up to three halls deep. Aligned arches (II, III, IV) can show
  // a hall two rooms away; hiding it left the evening sky in the far arch.
  const shown=halls.map(()=>false),entrance=halls[0].walls[halls[0].entry];
  function setRooms(k){
    camera.getWorldDirection(projected);heading.set(projected.x,0,projected.z).normalize();
    const gate=gateOpen>0&&canSee(entrance.x,entrance.z);
    shown.fill(false);
    if(k>=0)shown[k]=true;else if(gate)shown[0]=true;
    for(const dir of [-1,1]){
      let m=k>=0?k:dir>0&&gate?0:-1;
      for(let depth=0;depth<3&&m>=0&&m+dir>=0&&m+dir<halls.length;depth++){
        const r=halls[m],w=r.walls[dir>0?r.exit:r.entry];
        if(!canSee(w.x,w.z))break;
        m+=dir;shown[m]=true
      }
    }
    outside.visible=street.ground.visible=k<0||(shown[0]&&gate);
    street.roofs.visible=k<0;
    for(const leaf of street.joints)leaf.visible=k<0||shown[0];
    if(k!==lastHall){
      lastHall=k;scene.fog.near=k<0?16:12;scene.fog.far=k<0?63:39;
      if(k>=0){populate(k);populate(k+1);populate(k-1)}
    }
    rooms.forEach((room,j)=>{room.visible=halls[j].floor.visible=shown[j]});
  }
  function pick(cx,cy){
    if(player.h<0)return -1;
    point.set(2*cx/canvas.clientWidth-1,1-2*cy/canvas.clientHeight);
    ray.setFromCamera(point,camera);
    const hit=ray.intersectObjects(targets,false)[0];
    if(!hit||hit.distance>14||(cx===innerWidth/2&&cy===innerHeight/2&&hit.distance>7.5))return -1;
    const i=hit.object.userData.id;
    return people[i].hall===player.h?i:-1;
  }
  function place(){
    const {x,z,h}=player;
    camera.position.set(x,1.68+bob,z);camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();
    street.sky.position.set(x,0,z);
    setRooms(h);
    const state=film?'film':route?'route':h<0?(z<4?'door':z<11?'square':'street'):'inside';
    changed(h,film||route?-1:pick(innerWidth/2,innerHeight/2),state);
    tracking(player,yaw);
    refresh=true
  }
  function render(){
    if(contextLost||disposed)return;
    if(refresh&&reflective){
      mirror.position.copy(camera.position);mirror.position.y*=-1;mirror.rotation.set(-pitch,yaw,0,'YXZ');
      renderer.setRenderTarget(reflection);floors.visible=false;
      renderer.render(scene,mirror);floors.visible=true;renderer.setRenderTarget(null);
    }
    renderer.render(scene,camera);refresh=false
  }
  const ease=n=>n*n*(3-2*n);
  const turnTo=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
  function doorStep(dt){
    const r=Math.hypot(player.z,player.x);
    const target=player.h<=0 && (r<4.8 || (doorGoal&&r<5.65));
    if(target!==doorGoal){
      doorGoal=target;
      if(!stopMotion&&player.h<=0&&r<6.3)swingSound(target)
    }
    const next=stopMotion?Number(target):clamp(gateOpen+dt*(target?.65:-.63),0,1);
    if(gateOpen!==next){gateOpen=next;street.rotate(ease(gateOpen));setRooms(player.h);refresh=true}
  }
  function cancelTravel(){
    if(film||route){film=null;route=null;bob=0;place()}
  }
  function approach(){
    if(stopMotion){start(0);return}
    if(film&&player.z>5.65){
      player={x:0,z:5.65,h:-1};yaw=0;pitch=.148;
    }else if(film){start(0);return}
    const {x,z}=player;
    const speed=z>9?3.7:2.85;
    film={x,z,yaw,pitch,initial:0,approach:Math.max(Math.abs(x)/3.45,Math.abs(turnTo(yaw,0))*.37,.03,(z-4.72)/speed),finish:0};
    route=null;place()
  }
  function filmStep(dt){
    const f=film;
    if(f.initial<f.approach){
      f.initial+=dt;
      const u=clamp(f.initial/f.approach,0,1),a=ease(Math.min(1,u*1.9));
      player.z=f.z+(Math.min(4.72,f.z)-f.z)*u;
      player.x=f.x*(1-a)+(f.z>13?.66:0)*sin(TAU*u)*sin(PI*u);
      yaw=f.yaw+turnTo(f.yaw,0)*a+(f.z>13?.09:0)*sin(TAU*u)*sin(PI*u);
      pitch=f.pitch+(.178-f.pitch)*a+.043*sin(PI*u);
      bob=.018*sin(f.initial*8)
    }else{
      f.finish+=dt;const u=clamp(f.finish/3.95,0,1),q=ease(u);
      player.x=0;
      player.z=Math.min(f.z,4.72)*(1-q)-1.98*q;
      player.h=player.z>0?-1:0;
      yaw=.20*ease(clamp((u-.65)/.35,0,1));pitch=.178-(.178-.089)*q;
      bob=.013*sin(9*f.finish)*(1-q);
      if(u>=1)film=null
    }
    place()
  }
  function walkNext(){
    if(route){cancelTravel();return}
    if(player.h<0)return approach();
    if(player.h>=5)return;
    if(stopMotion)return start(player.h+1);
    route=routeToNext(player);place()
  }
  function routeStep(dt){
    if(!route.length){cancelTravel();return}
    const dest=route[0],dx=dest.x-player.x,dz=dest.z-player.z,len=Math.hypot(dx,dz);
    const angle=Math.atan2(-dx,-dz),offset=turnTo(yaw,angle);
    yaw+=clamp(offset,-dt*2.55,dt*2.55);pitch+=(.088-pitch)*Math.min(1,dt*5);
    const dist=Math.min(len,dt*4.23*Math.max(.08,cos(offset)));
    if(len>.02){
      player=movePlayer(player,dist*dx/len,dist*dz/len);
      steps+=dist;bob=.016*sin(steps*3);
    }
    if(len<.082)route.shift();
    if(!route.length){route=null;bob=0}
    place()
  }
  function loop(ms){
    if(!playing||contextLost||pausedByOS||disposed)return;
    raf=requestAnimationFrame(loop);
    const delta=Math.max(0,(ms-lastTime)*.001);
    if(delta<.014)return;
    const dt=Math.min(.095,delta);lastTime=ms;elapsed+=delta;
    const has=k=>keys.has(k)?1:0;
    const turn=has('ArrowLeft')-has('ArrowRight');
    let dx=has('KeyD')-has('KeyA')+ax,dz=has('KeyW')+has('ArrowUp')-has('KeyS')-has('ArrowDown')-az;
    if(refresh||film||route||turn||dx||dz)governorState.sample(delta);
    if(film)filmStep(Math.min(.325,delta));
    else if(route)routeStep(dt);
    else if(turn||dx||dz||lookChanged){
      lookChanged=false;
      yaw+=turn*dt*1.87;
      const speed=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?5.7:3.28)/Math.max(1,Math.hypot(dx,dz));
      player=movePlayer(player,speed*(dx*cos(yaw)-dz*sin(yaw)),speed*(-dz*cos(yaw)-dx*sin(yaw)),ease(gateOpen));
      steps+=speed*Math.hypot(dx,dz);
      bob=stopMotion?0:.019*sin(steps*3.05);
      place()
    }
    doorStep(film?Math.min(.325,delta):dt);
    // Portraits that arrive later go to the GPU one per frame, before their hall is in view.
    if(uploads.length)renderer.initTexture(uploads.shift());
    if(!refresh&&(stopMotion||ms-lastDraw<31))return;
    if(!stopMotion){
      flameTime.value=elapsed;
      for(const [k,tick] of animate)if(rooms[k].visible)tick(elapsed);
      arrow.opacity=.76+.21*sin(elapsed*2.9);
      dust.position.y=.15*sin(elapsed*.6);dust.position.x=.2*sin(elapsed*.3)
    }
    lastDraw=ms;render()
  }
  function release(){
    drag=null;keys.clear();joy=null;ax=az=0;knob.style.transform='';
  }
  function pause(state){
    release();playing=!state;cancelAnimationFrame(raf);
    if(playing){lastTime=performance.now();refresh=true;raf=requestAnimationFrame(loop)}
  }
  function start(k){
    resize();film=route=null;bob=0;
    if(k<0){
      player={x:-.74,z:29.1,h:-1};yaw=-.027;pitch=.104;
      gateOpen=0;doorGoal=false;street.rotate(0);
      if(!stopMotion)approach();
    }else{
      const dest=landing(k);player={x:dest.x,z:dest.z,h:k};yaw=dest.yaw;pitch=.098;
      gateOpen=k===0?1:0;doorGoal=k===0;street.rotate(gateOpen)
    }
    place();render();pause(false);preload()
  }
  // Hang the remaining halls' portraits in the background, one hall at a time.
  let preloading=null;
  function preload(){
    preloading??=(async()=>{
      for(let k=0;k<rooms.length&&!disposed;k++)await populate(k)
    })()
  }
  function court(){
    film=route=null;player={x:-.74,z:29.1,h:-1};yaw=-.027;pitch=.104;bob=0;
    doorGoal=false;gateOpen=0;street.rotate(0);place()
  }
  function focus(i){
    const w=portrait(i),distance=camera.aspect<.85?4.25:3.4;
    film=route=null;bob=0;
    player={x:w.x-w.nx*distance,z:w.z-w.nz*distance,h:people[i].hall};
    yaw=w.angle+PI;pitch=.22;place();render()
  }
  function resync(){
    cancelAnimationFrame(raf);release();pausedByOS=document.hidden;
    if(playing&&!pausedByOS&&!contextLost){
      resize();lastTime=performance.now();raf=requestAnimationFrame(loop)
    }
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();contextLost=true;cancelAnimationFrame(raf);release();
    status('Görüntü yeniden başlatılıyor',true)
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    contextLost=false;mirrorReady=false;bufferKey='';warm();resize();place();render();status('');resync()
  });
  document.addEventListener('visibilitychange',resync);
  window.addEventListener('pagehide',()=>{pausedByOS=true;cancelAnimationFrame(raf);release()});
  window.addEventListener('pageshow',resync);
  window.addEventListener('resize',queueResize);
  window.visualViewport?.addEventListener('resize',queueResize);
  window.addEventListener('blur',release);
  window.addEventListener('keydown',e=>{
    if(!playing||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code))return;
    e.preventDefault();cancelTravel();keys.add(e.code)
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  canvas.addEventListener('pointerdown',e=>{
    if(!playing||drag||e.button!==0)return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,delta:0}
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    drag.delta+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
    if(drag.delta>4){
      cancelTravel();yaw-=dx*(touch?.0059:.0052);pitch=clamp(pitch-dy*.004,-1.16,1.38);lookChanged=true;
    }
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const click=drag.delta<6;drag=null;
    if(click){
      if(film||route)return cancelTravel();
      const i=pick(e.clientX,e.clientY);
      if(i>=0)open(i);
      else if(player.h<0&&cos(yaw)>.7)approach()
    }
  });
  for(const ev of ['lostpointercapture','pointercancel'])canvas.addEventListener(ev,e=>{if(e.pointerId===drag?.id)drag=null});
  function joystick(e){
    const r=stick.getBoundingClientRect(),u=e.clientX-r.left-r.width/2,v=e.clientY-r.top-r.height/2;
    const d=Math.hypot(u,v),a=Math.max(34,d);ax=d<5?0:u/a;az=d<5?0:v/a;knob.style.transform='translate('+ax*33+'px,'+az*33+'px)';
  }
  stick.onpointerdown=e=>{if(joy!==null)return;cancelTravel();joy=e.pointerId;stick.setPointerCapture(joy);joystick(e)};
  stick.onpointermove=e=>{if(e.pointerId===joy)joystick(e)};
  stick.onpointercancel=stick.onlostpointercapture=stick.onpointerup=e=>{if(e.pointerId===joy){joy=null;ax=az=0;knob.style.transform=''}};
  status('Kandiller yakılıyor');
  await new Promise(r=>requestAnimationFrame(r));
  if(renderer.extensions.has('KHR_parallel_shader_compile'))await renderer.compileAsync(scene,camera).catch(()=>{});
  warm();
  return {start,pause,focus,court,approach,walkNext,cancelTravel,quality:governorState.set}
}

