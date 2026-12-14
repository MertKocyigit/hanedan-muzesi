import * as T from './vendor/three.module.min.js';
import {halls,lamps} from './plan.js';
const PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos;
function stones(c,w,h){
  const size=w/16;
  c.fillStyle='#28202a';c.fillRect(0,0,w,h);
  for(let n=0;n<32;n++){
    for(let j=-1;j<=16;j++){
      let x=(j+(n%2)*.5)*size,y=n*size*.5;
      const v=48+Math.random()*28;
      c.beginPath();c.roundRect(x+1,y+1,size-2,size/2-2,4+Math.random()*4);
      c.fillStyle='rgb('+v+','+(v*.94)+','+(v*1.03)+')';c.fill();
      c.lineWidth=1.6;c.strokeStyle='#110d1a93';c.stroke();
      c.fillStyle='#c2a49659';c.fillRect(x+7,y+2,size-16,1.6)
    }
  }
  for(let j=0;j<14000;j++){c.fillStyle=j%2?'#110e1f24':'#ada8bf1c';c.fillRect(Math.random()*w,Math.random()*h,Math.random()*6,1.8)}
}
export function city(K){
  const {outside:p,scene,group,box,plane,pillar,orb,torus,mesh,cap,marble,windowMat,gate,wall,rug,tile,fluted,arch,mat,ground,repeat,painted,grad,column,batch,glow,rod,label,lantern,shops,skyline,door,polish,floors}=K;
  const pedestrian=group(floors,0,0,0);
  const night=painted(768,768,(c,w,h)=>{
    c.fillStyle=grad(c,w,h,['#061428','#101c48','#192e70','#183c91']);c.fillRect(0,0,w,h);
    for(let i=0;i<420;i++){
      c.fillStyle='#fff6d98f';c.fillRect(Math.random()*w,Math.random()*h,1.8,1.8)
    }
  });
  const domeSky=new T.Group();scene.add(domeSky);
  const sphere=new T.SphereGeometry(69,64,32);
  const tex=repeat(skyline,2,1);tex.wrapT=T.ClampToEdgeWrapping;
  const panorama=new T.MeshBasicMaterial({map:tex,side:T.BackSide,fog:false});
  const uv=sphere.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+.022,(uv.getY(i)-.5)*2.33+.186);
  mesh(domeSky,sphere,panorama,0,0,0);
  const skyCap=mesh(domeSky,new T.SphereGeometry(68,48,15,0,TAU,0,.485),new T.MeshBasicMaterial({map:night,side:T.BackSide,fog:false}),0,0,0);
  const path=painted(1024,1024,stones);
  ground(pedestrian,0,0,19,23,38.01,repeat(path,3.5,6));
  K.mirrors.push(ground(pedestrian,0,.006,19,18.3,37.99,polish));
  const lit=painted(256,256,(c,w,h)=>{
    const g=c.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0,'#ffa8409a');g.addColorStop(.42,'#f580322e');g.addColorStop(1,'#d4662200');c.fillStyle=g;c.fillRect(0,0,w,h)
  });
  const warm=new T.MeshBasicMaterial({map:lit,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const tiles=painted(512,128,(c,w,h)=>{
    c.fillStyle='#412b32';c.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=32){
      c.fillStyle=(x/32)%2?'#752438':'#a53b37';c.fillRect(x,0,32,h);
      c.fillStyle='#e3944e';c.fillRect(x,108,32,3);c.fillRect(x,122,32,5)
    }
  });
  const bronze=0x6a3923,timber=0x352025;
  const shade=painted(128,128,(c,w,h)=>{
    c.fillStyle=grad(c,w,h,['#3d2020','#7e5436','#3a2422','#261719','#684333','#36221f']);c.fillRect(0,0,w,h)
  });
  const metalRoof=painted(512,256,(c,w,h)=>{
    c.fillStyle=grad(c,w,h,['#203549','#487976','#729490','#3c7780','#213449','#162334'],true);c.fillRect(0,0,w,h);
    for(let j=0;j<32;j++){
      c.fillStyle='#0d253da1';c.fillRect(j*16,0,2,h);c.fillStyle='#b0e4e28f';c.fillRect(j*16+2,0,1,h);
    }
    for(let y=20;y<h;y+=29){c.fillStyle='#13323267';c.fillRect(0,y,512,1)}
  });
  function slice(source,x,y,w,h){
    const tex=source.clone();tex.repeat.set(w,h);tex.offset.set(x,y);tex.needsUpdate=true;
    return tex
  }
  const upper=[],stall=[],bay=[];
  for(let a=0;a<3;a++){
    upper.push(slice(shops,a/3,.481,1/3,.519));
    stall.push(slice(shops,a/3,0,1/3,.482));
    bay.push(slice(shops,(a+.325)/3,.522,.35/3,.393))
  }
  // The street is lined with individual buildings, deep projecting windows, canopies and lamps.
  const street=group(p,0,0,0);
  function house(x,z,rotation,n,width=5.4){
    const local=group(street,x,0,z,rotation),t=n%3,haut=[3.6,4.1,3.3,3.77,4.25][n%5],h=haut+3.25;
    box(local,0,h/2,-2.56,width,h,5,shade);
    for(const side of [-1,1]){
      plane(local,side*(width/2+.01),h/2,-2.565,5.07,h,side===1?upper[(t+1)%3]:upper[t],side*PI/2);
      plane(local,side*(width/2+.018),1.59,-2.58,5.07,3.22,stall[t],side*PI/2)
    }
    plane(local,0,1.632,.01,width+.017,3.265,stall[t]);
    plane(local,0,3.246+haut/2,.012,width+.017,haut+.02,upper[t]);
    box(local,0,h-.01,-1.98,width+.18,.21,5.36,shade);
    box(local,0,h+.113,-2,width+.26,.066,5.4,bronze);
    box(local,0,3.245+haut*.472,.219,width*.365,haut*.78,.49,shade);
    plane(local,0,3.245+haut*.472,.473,width*.362,haut*.78,bay[t]);
    for(let s of [-1,1]){
      box(local,s*(width/2-.04),1.55,.07,.088,3.14,.12,shade);
      rod(local,[s*width*.151,3.19,.025],[s*width*.151,3.72,.46],.056,bronze);
      box(local,s*width*.142,.1,.21,width*.259,.21,.43,shade)
    }
    const awning=box(local,-.12*width,3.025,.518,width*.755,.058,1.31,t%2?0x91402a:0x71192a);awning.rotation.x=.24;
    plane(local,-.12*width,2.734,1.162,width*.756,.3,tiles);
    box(local,-.12*width,2.88,1.157,width*.78,.045,.063,cap);
    for(let i of [-1,1]){
      const u=(-.12+i*.36)*width;
      rod(local,[u,2.24,0],[u,2.85,1.13],.029,bronze);
      lantern(local,u,2.46,.96,.189,i<0?0xffb34b:0xffe493);
    }
    if(t===0)plane(local,.04,3.9,.53,1.065,2.15,rug);
    if(t===1){
      for(let i=0;i<6;i++){
        const xx=-2+i*.53;
        pillar(local,xx,.24,.46,.238,.46,shade);
        torus(local,xx,.47,.46,.235,.023,cap);
        mesh(local,new T.ConeGeometry(.215,.18+.07*(i%3),10),[0xd38128,0xbc5035,0xe1b647,0xb94932,0xbca575,0x875642][i],xx,.54,.46)
      }
    }
    glow(local,0,haut*.5+3.2,.6,3.5,.24);
    ground(local,0,.022,1.1,width*1.08,4.32,warm);
    batch(local)
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)house(s*4.93,12.2+i*5.4,-s*PI/2,(s===1?2:0)+i);
    house(s*7.48,9.53,0,s>0?0:2,5.13);
    plane(p,s*4.893,3.41,7,5.09,6.91,s>0?upper[2]:upper[0],-s*PI/2);
    plane(p,s*4.876,1.63,7,5.09,3.26,stall[s>0?1:2],-s*PI/2);
    plane(p,s*4.88,4.88,7,5.09,3.27,upper[s>0?1:2],-s*PI/2);
    house(s*9.91,6.97,-s*PI/2,s>0?4:6,5.08);
    house(s*9.91,2.13,-s*PI/2,s>0?1:5,4.66);
    box(p,s*4.414,.066,23.16,.97,.14,27.3,marble);
    box(p,s*3.961,.134,23.16,.1,.068,27.3,fluted);
    for(let i=0;i<13;i++){
      const x=s*3.92,z=10.3+i*2.1;
      pillar(p,x,.355,z,.103,.47,fluted);orb(p,x,.602,z,.107,.104,.107,cap);
    }
  }
  for(let a=0;a<4;a++){
    const Z=12.1+6.45*a;
    for(let j=0;j<22;j++){
      function node(i){const x=(i-11)*.424;return [x,4.29+.068*x*x+.2*(a%2),Z]}
      rod(p,node(j),node(j+1),.014,timber);
      if(j%4===1){
        const [xx,yy,zz]=node(j);
        const size=j===9||j===13?.24:.19;
        rod(p,[xx,yy,zz],[xx,yy-.21,zz],.012,bronze);
        lantern(p,xx,yy-.18-size,zz,size,[0xffb444,0x71d1cb,0xf06b33,0xffca62][(j+a*2)%4]);
        rod(p,[xx,yy-.2-size*2.2,zz],[xx,yy-.36-size*2.2,zz],.016,0x892332)
      }
    }
  }
  // Inlaid pair of leaves, cut to the real arch profile. Hinges stay on the jambs.
  const joints=[];
  for(const side of [-1,1]){
    const joint=group(p,side*1.245,0,-.011);joints.push(joint);
    joint.userData.dynamic=true;
    const curve=new T.Shape();curve.moveTo(0,0);curve.lineTo(1.246,0);curve.lineTo(1.246,2.42);
    curve.bezierCurveTo(1.23,3.14,.89,3.57,0,3.978);curve.lineTo(0,0);
    const geometry=new T.ExtrudeGeometry(curve,{depth:.104,bevelEnabled:false,curveSegments:22});
    const a=geometry.attributes.position,uv=geometry.attributes.uv;
    for(let i=0;i<a.count;i++)uv.setXY(i,.5+side*a.getX(i)/2.492,a.getY(i)/3.98);
    const leaf=new T.Mesh(geometry,[new T.MeshBasicMaterial({map:door,side:T.DoubleSide}),mat(cap)]);
    leaf.scale.x=side;leaf.position.set(-1.245*side,0,-.052);
    joint.add(leaf);
    for(const s of [1,-1]){
      orb(joint,-side*.616,1.5,s*.074,.064,.055,.039,cap);
      const ring=torus(joint,-side*.616,1.405,s*.108,.114,.017,cap);
      ring.rotation.x=0;
    }
  }
  const portal=halls[0].walls[0],ag=arch.clone(),v=ag.attributes.position;
  for(let j=0;j<v.count;j++){
    if(Math.abs(v.getX(j))>2)v.setX(j,Math.sign(v.getX(j))*portal.width/2);
  }
  mesh(p,ag,gate,0,0,.075);
  plane(p,0,4.66,.102,3.38,.736,label('Hanedan','Osmanlı Padişahları Müzesi'));
  const roofs=group(p,0,0,0);
  const bowl=new T.SphereGeometry(1,40,12,0,TAU,0,PI/2);
  mesh(roofs,bowl,metalRoof,0,6.774,-6.6,6.02,4.22,6.02);
  torus(roofs,0,6.82,-6.6,6.04,.093,cap);
  pillar(roofs,0,11.2,-6.6,.05,.71,cap);
  orb(roofs,0,11.14,-6.6,.18,.17,.18,cap);
  mesh(roofs,new T.TorusGeometry(.222,.036,7,36,1.55*PI),cap,0,11.75,-6.6).rotation.z=.73*PI;
  // A low masonry parapet conceals the upper gallery from the street.
  for(let i=-8;i<=8;i++){
    plane(roofs,i*.81,5.931,-.032,.818,1.626,tile);
    plane(roofs,i*.81,5.911,.007,.566,1.26,windowMat);
  }
  box(roofs,0,6.72,-.23,13.87,.11,.641,cap);
  box(roofs,0,5.35,-.17,13.87,.17,.471,fluted);
  for(const s of [-1,0,1]){
    const x=s*6.55,y=s?4.55:5.37,r=s?2.08:2.9;
    if(s){
      plane(roofs,x,2.246,.018,6.805,4.5,wall);
      for(const a of [-1,0,1]){
        plane(roofs,x+a*1.74,2.14,.066,1.55,2.88,windowMat);
        glow(roofs,x+a*1.74,2.04,.094,2.2,.44);
      }
      for(let i=0;i<=4;i++)column(roofs,x+(i-2)*1.59,.31,4.56);
      glow(roofs,s*2.36,1.32,.15,2,.76)
    }
    const panel=s?6.84:6.54;
    box(roofs,x,y,.28,panel,.225,.76,fluted);
    box(roofs,x,y+.15,.33,panel+.08,.09,.76,cap);
    for(let j=0;j<23;j++)box(roofs,x+(j-11)*panel/23,y-.086,.63,.1,.16,.167,cap);
    pillar(roofs,x,y+.54,-1.04,r,.82,fluted);
    for(let n=-6;n<=6;n++){
      const th=n*.234;
      plane(roofs,x+(r+.028)*sin(th),y+.55,-1.04+(r+.028)*cos(th),.392,.64,windowMat,th)
    }
    pillar(roofs,x,y+.96,-1.04,r+.08,.11,cap);
    mesh(roofs,bowl,metalRoof,x,y+.98,-1.04,r,r*.85,r);
    const top=y+.98+.85*r;
    pillar(roofs,x,top+.22,-1.04,.037,.55,cap);
    orb(roofs,x,top+.16,-1.04,.092,.14,.092,cap);
    mesh(roofs,new T.TorusGeometry(.162,.029,8,32,1.55*PI),cap,x,top+.6,-1.04).rotation.z=.73*PI;
  }
  batch(roofs);
  // Plane trees, stone planters, warm lanterns and tulips in the square.
  const foliage=painted(256,256,(c,w,h)=>{
    c.fillStyle=grad(c,w,h,['#274435','#122226','#49563a','#122e26'],true);c.fillRect(0,0,w,h);
    for(let i=0;i<3000;i++){
      c.fillStyle=i%2?'#89986033':'#00060659';c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*5,3+Math.random()*8)
    }
  });
  const leafShape=new T.IcosahedronGeometry(1,0);
  for(let s of [-1,1]){
    for(const lamp of lamps){
      const z=lamp.z,x=s*lamp.x;
      box(p,x,.309,z,.44,.62,.44,marble);
      box(p,x,.65,z,.52,.082,.52,cap);
      pillar(p,x,.76,z,.104,.19,cap);
      lantern(p,x,1.13,z,.237,0xffd36c);
      ground(p,x,.021,z,4.1,4.1,warm);
    }
    for(const x of [4.01,7.89]){
      const z=x===4.01?2.16:7.06;
      pillar(p,s*x,1.25,z,.165,2.52,shade);
      orb(p,s*x,2.94,z,.52,2.14,.52,foliage);
      for(let n=0;n<52;n++){
        const t=n*2.4,f=n/52,rr=.36*(1-f*f);
        mesh(p,leafShape,foliage,s*x+cos(t)*rr,1.19+f*4.4,z+sin(t)*rr,.31-.23*f,.57-.19*f,.31-.22*f)
      }
    }
    for(let j=0;j<2;j++){
      const cx=s*(j===0?5.98:6.52),cz=j?7.41:2.03;
      box(p,cx,.168,cz,4.39,.34,1.42,fluted);box(p,cx,.355,cz,4.51,.1,1.53,marble);box(p,cx,.423,cz,4.33,.06,1.38,0x213128);
      for(let n=0;n<86;n++){
        const x=cx+(Math.random()-.5)*4.18,z=cz+(Math.random()-.5)*1.22,y=.65+Math.random()*.25;
        mesh(p,leafShape,n%2?0x354528:0x263720,x,.5,z,.1,y-.42,.1);
        mesh(p,leafShape,[0x92213c,0xe2483b,0xe5983b,0xc32b30][n%4],x,y,z,.063,.09,.062)
      }
    }
  }
  box(p,0,.44,35.37,10,.87,.27,shade);box(p,0,.9,35.37,10,.065,.37,cap);
  batch(p);
  return {roofs,sky:domeSky,ground:pedestrian,joints,rotate(q){
    joints[0].rotation.y=q*PI*.512;joints[1].rotation.y=-q*PI*.512
  }};
}

