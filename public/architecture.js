import * as T from './vendor/three.module.min.js';
import {halls} from './plan.js';
const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos;
// The floor, ceiling and collision polygons all come from the same survey.
function slab(r,hole=0){
  const shape=new T.Shape(r.points.map(([x,z])=>new T.Vector2(x,-z)));
  if(hole){const ring=new T.Path();ring.absarc(0,0,hole,0,TAU,false);shape.holes.push(ring)}
  const g=new T.ShapeGeometry(shape,52),a=g.attributes.position;
  for(let i=0;i<a.count;i++)g.attributes.uv.setXY(i,a.getX(i)/(2*r.rx)+.5,a.getY(i)/(2*r.rz)+.5);
  g.rotateX(-PI/2);return g
}
function rosette(c,w,h){
  c.translate(w/2,h/2);c.fillStyle='#0a2229';c.fillRect(-w/2,-h/2,w,h);
  function band(r,fill,edge='#d7a35b'){
    c.lineWidth=3;c.strokeStyle=edge;c.fillStyle=fill;
    c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.stroke()
  }
  for(const [rad,num,base,alt] of [[505,48,'#563326','#c19751'],[477,32,'#10353b','#0a212c'],[356,32,'#511d26','#8b392d'],[288,24,'#133938','#18283d'],[163,16,'#672623','#112d36'],[78,12,'#6c3b21','#efcc81']]){
    band(rad,base);
    c.lineWidth=2;c.strokeStyle='#e7bd78';
    for(let j=0;j<num;j++){
      c.rotate(TAU/num);
      c.beginPath();c.moveTo(0,0);
      c.quadraticCurveTo(-rad*3.3/num,-rad*.76,0,-rad*.98);
      c.quadraticCurveTo(rad*3.3/num,-rad*.76,0,0);c.fillStyle=alt;c.fill();c.stroke();
      c.beginPath();c.arc(0,-rad*.89,rad*.29/num,0,TAU);c.fillStyle='#edc88e';c.fill();
      c.rotate(PI/num);
      c.beginPath();c.moveTo(0,-rad*.61);c.lineTo(rad*.39/num,-rad*.82);
      c.lineTo(0,-rad*.94);c.lineTo(-rad*.39/num,-rad*.82);c.closePath();c.stroke();
      c.rotate(-PI/num);
    }
  }
  band(32,'#ab6426')
}
function casework(c,w,h){
  c.fillStyle='#261410';c.fillRect(0,0,w,h);
  for(let y=4;y<h;y+=128){
    let x=8;
    while(x<w-12){
      let d=9+Math.random()*20,H=67+Math.random()*47;
      let g=c.createLinearGradient(x,0,x+d,0);
      g.addColorStop(0,'#1c100c');g.addColorStop(.3,['#753423','#a36c31','#4e543d','#82333a','#3c484b','#50332a'][Math.floor(Math.random()*6)]);g.addColorStop(1,'#1c1111');
      c.fillStyle=g;c.fillRect(x,y+116-H,d,H);
      c.fillStyle='#eca85eaa';for(const t of [8,12,H*.38,H-9])c.fillRect(x+1,y+116-t,d-2,2);
      x+=d
    }
    c.fillStyle='#663418';c.fillRect(0,y+116,w,12);c.fillStyle='#d5a363';c.fillRect(0,y+116,w,2)
  }
}
export function galleries(K,props){
  const {H,wall,gate,rug,marble,cap,tile,lattice,windowMat,arch,mesh,box,plane,column,pillar,orb,ground,painted,repeat,glow,label,batch,torus,group,scene,salons,polish,rooms,floors,frames}=K;
  const emblem=painted(1024,1024,rosette);
  const bookcase=painted(512,1024,casework);
  const arrow=painted(384,320,(c,w,h)=>{
    c.strokeStyle='#fff0ae';c.lineWidth=12;c.lineJoin='round';c.shadowColor='#ffe78e';c.shadowBlur=14;
    for(let y of [68,165]){c.beginPath();c.moveTo(70,y+80);c.lineTo(192,y);c.lineTo(314,y+80);c.stroke()}
  });
  const arrowMat=new T.MeshBasicMaterial({map:arrow,transparent:true,opacity:.85,depthWrite:false});
  const tints=[0xfff5ed,0xffe1da,0xc9d9ff,0xffe2ca,0xf7d5ab,0xe2f2ff];
  const silk=['','1.39,0.24,0.24','0.40,0.48,1.62','0.45,1.13,0.45','1.18,0.59,0.28','0.48,0.74,1.16'];
  const rim=[0xb27839,0xd39550,0xd8bd87,0xb98753,0x9f6d3c,0xcaa86e];
  const ao=painted(512,512,(c,w,h)=>{
    const g=c.createRadialGradient(256,256,30,256,256,285);
    for(let [n,co] of [[0,'#30211a'],[.31,'#bfa071'],[.52,'#f1cca0'],[.77,'#9e765b'],[1,'#392422']])g.addColorStop(n,co);
    c.fillStyle=g;c.fillRect(0,0,w,h)
  });
  const soffit=new T.MeshBasicMaterial({map:repeat(tile,4,4),color:0xb4856a,side:T.DoubleSide});
  const moonRoof=painted(1024,1024,(c,w,h)=>{
    const g=c.createRadialGradient(512,512,15,512,512,512);g.addColorStop(0,'#14244a');g.addColorStop(.58,'#231e4a');g.addColorStop(1,'#071837');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<1250;i++){
      const x=Math.random()*w,y=Math.random()*h;
      c.fillStyle=i%3?'#defbff':'#ecc671';c.fillRect(x,y,Math.random()*4,2);
      if(i%30===0){c.fillRect(x-4,y,11,1);c.fillRect(x+1,y-4,1,10)}
    }
    c.beginPath();c.arc(512,512,59,0,TAU);c.shadowColor='#78d4f9';c.shadowBlur=39;c.fillStyle='#ffffdf';c.fill();c.shadowBlur=0;
    c.fillStyle='#122149';c.beginPath();c.arc(534,500,54,0,TAU);c.fill()
  })
  const roofColors=[0xffefdc,0xffd7b5,0xffffff,0xfcdfd4,0xe9bd88,0xcde8ff];
  const carpetColors=[0xffffff,0xffe9cf,0xe6cbf8,0xffedc1,0xeac591,0xffebd6];
  const gateFace=new T.MeshBasicMaterial({map:gate,color:0xf3cfb6});
  function archway(parent,w,sign){
    const archGeo=arch.clone(),v=archGeo.attributes.position;
    for(let j=0;j<v.count;j++){
      const x=v.getX(j);v.setX(j,Math.abs(x)>2?Math.sign(x)*(w.width/2+.006):x)
    }
    mesh(parent,archGeo,gateFace,0,0,.017);
    plane(parent,0,4.62,.049,3.32,.76,label(...sign));
    for(let s of [-1,1]){
      glow(parent,s*(w.width*.37),1.32,.18,1.8,.62);
      box(parent,s*1.29,1.11,0,.085,2.23,.15,cap)
    }
  }
  for(const r of halls){
    const k=r.i;
    const room=group(scene,r.x,0,r.z),foot=group(floors,r.x,0,r.z);
    rooms.push(room);r.floor=foot;
    const tint=new T.MeshBasicMaterial({map:wall,color:tints[k]});
    const runnerMat=new T.MeshBasicMaterial({map:rug,color:carpetColors[k]});
    if(k){
      tint.customProgramCacheKey=()=>'silk';
      tint.onBeforeCompile=shader=>{
        shader.uniforms.silkHue={value:new T.Vector3(...silk[k].split(',').map(Number))};
        shader.fragmentShader='uniform vec3 silkHue;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          vec3 col=diffuseColor.rgb;
          float silk=smoothstep(0.,.014,col.g-col.r)*smoothstep(0.,.01,col.b-col.r);
          diffuseColor.rgb=mix(col,silkHue*col.g,silk);
        `)
      }
    }
    const floor=slab(r);
    const stone=new T.MeshBasicMaterial({map:repeat(marble,4,4),aoMap:ao,aoMapIntensity:.68,color:k===2?0xacb1c8:0xd6c6b4});
    mesh(foot,floor,stone,0,0,0);K.mirrors.push(mesh(foot,floor,polish,0,.004,0));
    for(let j=0;j<8;j++){
      const w=r.walls[j],p=group(room,w.mx,0,w.mz,w.angle+PI),width=w.width;
      const door=w.door;
      if(door!==null){
        const info=salons[door];
        archway(p,w,info?[info[3]+'. '+info[0],info[1]]:['İstanbul','Çarşıya çıkış']);
        const strip=ground(foot,w.mx-1.53*w.nx,.022,w.mz-1.53*w.nz,2.21,3.03,rug);
        strip.rotation.order='YXZ';strip.rotation.y=w.angle;
        if(door>k){
          const a=ground(foot,w.mx-1.43*w.nx,.031,w.mz-1.43*w.nz,1.28,1.03,arrowMat);
          a.rotation.order='YXZ';a.rotation.y=w.angle+PI;
        }
      }else if(w.frame>=0){
        const panel=Math.min(width,4.88);
        plane(p,0,H/2,0,panel+.01,H,tint);
        for(let side of [-1,1]){
          glow(p,side*panel*.43,3.27,.12,1.35,.49);
          if(width>panel+.05){
            const a=(width-panel)/2,ctr=side*(panel+a)/2;
            plane(p,ctr,H/2,0,a+.02,H,k===4?bookcase:tile);
            if(a>1.32){
              if(k!==4){
                plane(p,ctr,2.56,.06,a*.89,3.22,windowMat);
                glow(p,ctr,2.8,.17,2.4,.38);
              }
              column(p,side*panel/2,.085)
            }
          }
        }
        frames[w.frame]=p
      }else{
        // A belvedere overlooking the water at the end of the route.
        plane(p,0,4.73,0,width,1.04,tile);
        plane(p,0,4.69,.06,3.38,.78,label('Saltanatın Sonu','1 Kasım 1922'));
        for(let side of [-1,1])column(p,side*(width/2-.3),.16);
        box(p,0,.17,0,width,.34,.28,marble);
        box(p,0,.98,0,width,.12,.25,cap);
        for(let u=-width/2+.15;u<width/2;u+=.26)pillar(p,u,.6,0,.053,.77,cap);
      }
      // Glazed transoms and carved cornices above the main wall.
      plane(p,0,H+.68,0,width+.01,1.39,k===4?bookcase:tile);
      // Cornices and runners stop at the wall plane. Halls share walls, and anything
      // passing through showed up as a flickering strip in the neighbouring hall.
      for(const y of [H-.025,H+.11,H+1.31,H+1.42]){
        box(p,0,y,.081,width+.04,.075,.16,cap);
      }
      const panes=k===4?0:Math.ceil(width/1.36);
      for(let n=0;n<panes;n++){
        const u=width*((n+.5)/panes-.5);
        plane(p,u,H+.678,.05,.7,1.03,windowMat);
        if(n%2===0)glow(p,u,H+.59,.14,1.02,.31)
      }
      if(w.frame>=0){
        const runner=ground(foot,w.mx-1.1*w.nx,.012,w.mz-1.1*w.nz,2.17,1.42,runnerMat);
        runner.rotation.order='YXZ';runner.rotation.y=w.angle+PI/2
      }
      batch(p);
      const [xx,zz]=r.points[j];column(room,xx*.982,zz*.982,H+1.45);
    }
    const R=Math.min(r.rx,r.rz)-.71,top=H+1.45;
    // Inlaid brass arcs mark the walking route around the central exhibit.
    for(let rad of [R-.89,R-.95,2.47,2.53]){
      torus(foot,0,.012,0,rad,.013,rim[k])
    }
    const medallion=mesh(foot,new T.CircleGeometry(2.45,80),new T.MeshBasicMaterial({map:emblem,color:carpetColors[k]}),0,.014,0);
    medallion.rotation.x=-PI/2;
    for(let n=0;n<32;n++){
      const t=TAU*n/32;
      box(foot,(R-.92)*sin(t),.018,(R-.92)*cos(t),.14,.017,.14,0xf1c17d).rotation.y=t+PI/4;
    }
    mesh(room,slab(r,R),soffit,0,top,0);
    for(const [rad,y,sz] of [[R,top,.11],[R+.24,top-.04,.047],[R-.09,top+.15,.04]]){
      torus(room,0,y,0,rad,sz,cap);
    }
    if(k!==3){
      const g=new T.SphereGeometry(R,48,15,0,TAU,0,PI/2),v=g.attributes.position;
      for(let i=0;i<v.count;i++)g.attributes.uv.setXY(i,.5+v.getX(i)/(2*R),.5+v.getZ(i)/(2*R));
      mesh(room,g,new T.MeshBasicMaterial({side:T.BackSide,map:k===2?moonRoof:emblem,color:roofColors[k]}),0,top,0,1,k===4?.41:.7,1);
    }
    props({room,foot,r,bookcase,emblem});
    batch(room);batch(foot);
  }
  return arrowMat
}

