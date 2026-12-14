import * as T from './vendor/three.module.min.js';
import {lowPower} from './render.js';
const PI=Math.PI,TAU=2*PI,cos=Math.cos,sin=Math.sin;
export function exhibits(K){
  const {group,mesh,plane,box,ground,torus,rod,orb,pillar,lantern,cap,fluted,marble,painted,grad,glow,repeat,rug,tile,star,batch,animate}=K;
  const brass=0xdb9a51,edge=0xffde8b,wood=0x402222;
  const grain=painted(384,256,(c,w,h)=>{
    c.fillStyle=grad(c,w,h,['#351619','#834728','#492024','#602923','#3c171a'],true);c.fillRect(0,0,w,h);
    for(let i=0;i<2400;i++){c.fillStyle=i%2?'#1e080629':'#e8a95917';c.fillRect(Math.random()*w,Math.random()*h,Math.random()*3,Math.random()*96)}
  });
  function lathe(p,pts,m,x=0,z=0,edges=32){
    const g=new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),edges);
    const obj=mesh(p,g,new T.MeshBasicMaterial({map:m,side:T.DoubleSide}),x,0,z);
    return obj
  }
  function pedestal(p,r,h){
    lathe(p,[[0,0],[r,0],[r,.13],[r*.92,.18],[r*.9,.255],[r*.74,.31],[r*.74,h-.21],[r*.89,h-.16],[r*.92,h-.1],[r*.89,h],[0,h]],fluted,0,0,8);
    for(const [y,s] of [[.145,.97],[.26,.86],[h-.23,.78],[h-.06,.913],[h,.88]])torus(p,0,y,0,s*r,.032,cap);
    pillar(p,0,h+.017,0,r*.84,.039,marble)
  }
  const waterMap=painted(512,512,(c,w,h)=>{
    c.fillStyle=grad(c,w,h,['#135462','#2c8e8e','#49a5a0','#225969']);c.fillRect(0,0,w,h);
    for(let n=0;n<600;n++){
      c.strokeStyle=n%3?'#cbecd235':'#0b395745';c.lineWidth=1.6;c.beginPath();
      let t=Math.random()*TAU;c.arc(256,256,Math.random()*250,t,t+.08+Math.random()*.28);c.stroke()
    }
  });
  function fountain(p){
    lathe(p,[[0,.01],[1.21,.01],[1.21,.16],[1.14,.18],[1.14,.47],[1.21,.5],[1.21,.6],[1.06,.6],[1.06,.36],[0,.36]],marble,0,0,12);
    pillar(p,0,.29,0,1.124,.19,repeat(tile,9,1));
    for(let h of [.1,.435,.565])torus(p,0,h,0,h===.435?1.14:1.199,.019,cap);
    const pool=pillar(p,0,.49,0,1.059,.034,waterMap);
    lathe(p,[[.31,.49],[.33,.59],[.17,.68],[.12,.99],[.31,1.04],[.53,1.2],[.57,1.285],[.5,1.3],[.42,1.21],[.07,1.16]],fluted);
    pillar(p,0,1.25,0,.5,.029,waterMap);torus(p,0,1.286,0,.551,.033,cap);
    pillar(p,0,1.43,0,.069,.39,cap);orb(p,0,1.646,0,.081,.12,.081,cap);
    pool.userData.dynamic=true;
    const clear=new T.MeshBasicMaterial({color:0x95e2fb,opacity:.49,transparent:true,depthWrite:false});
    const drops=new Float32Array(12*11*3),spark=new T.BufferGeometry();spark.setAttribute('position',new T.BufferAttribute(drops,3));
    const particles=new T.Points(spark,new T.PointsMaterial({color:0xd9ffff,size:.026,transparent:true,opacity:.92}));p.add(particles);
    function jet(j,t,target=new T.Vector3()){ 
      const r=.54+t*.43,y=1.266+.29*t-1.052*t*t,a=j*TAU/12;
      return target.set(r*sin(a),y,r*cos(a))
    }
    const ripples=[],drop=new T.Vector3();
    for(let j=0;j<12;j++){
      const pts=Array.from({length:12},(_,i)=>jet(j,i/11));
      mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),13,.013,4),clear,0,0,0);
      const end=pts.at(-1);ripples.push(torus(p,end.x,.513,end.z,.066,.006,clear));
    }
    animate.push([0,t=>{
      pool.rotation.y=.09*t;
      for(let j=0;j<12;j++){
        ripples[j].scale.setScalar(.65+.37*sin(t*4+j));
        for(let i=0;i<11;i++){
          const q=(i*.1+j*.087+.88*t)%1,v=jet(j,q*q,drop);
          v.y+=.011*cos(t*12+j);v.toArray(drops,(j*11+i)*3)
        }
      }
      spark.attributes.position.needsUpdate=true
    }])
  }
  function armillary(p){
    pedestal(p,.98,.922);
    pillar(p,0,1.023,0,.112,.244,cap);orb(p,0,1.137,0,.133,.137,.133,cap);const rig=group(p,0,2.06,0);
    rig.userData.dynamic=true;
    const globe=painted(512,256,(c,w,h)=>{
      c.fillStyle=grad(c,w,h,['#031021','#214a57','#287071','#123849','#0a2032'],true);c.fillRect(0,0,w,h);
      c.strokeStyle='#d2af65';for(let x=0;x<=512;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,256);c.stroke()}
      for(let y=0;y<=256;y+=32){c.beginPath();c.moveTo(0,y);c.lineTo(512,y);c.stroke()}
      for(let j=0;j<115;j++){c.fillStyle='#fcd775';c.fillRect(Math.random()*512,Math.random()*256,3,3)}
    });
    orb(rig,0,0,0,.52,.52,.52,globe);
    rod(rig,[-.33,-1.03,0],[.33,1.03,0],.031,cap);
    for(let j=0;j<5;j++){
      const band=torus(rig,0,0,0,.72+.078*j,.027,cap);
      band.rotation.set(.06+j*.359,.21*j,j*.6)
    }
    for(let i=0;i<24;i++){
      const t=i*TAU/24;orb(rig,sin(t)*1.03,0,cos(t)*1.03,.039,.039,.039,i%3?brass:edge)
    }
    torus(rig,0,0,0,1.03,.02,edge);orb(rig,.355,1.102,0,.096,.096,.096,cap);batch(rig);
    animate.push([1,t=>{rig.rotation.y=t*.26}]);
  }
  function lamps(p){
    pedestal(p,.97,.52);
    pillar(p,0,.542,0,.76,.036,waterMap);
    const rings=[];
    for(let k=0;k<2;k++){
      const count=k?8:5,R=k?1.62:.84;
      const ring=group(p,0,0,0);rings.push(ring);ring.userData.dynamic=true;
      torus(ring,0,5+k*.77,0,R,.033,cap);
      for(let n=0;n<count;n++){
        const a=TAU*n/count,xx=R*sin(a),zz=R*cos(a),y=2.1+k*.98+.85*(.5+.5*sin(a*2+.25));
        rod(ring,[xx,y+.31,zz],[xx,5+k*.77,zz],.011,cap);
        rod(ring,[xx,5+k*.77,zz],[.12*xx,7.2,.12*zz],.009,cap);
        lantern(ring,xx,y,zz,k?.241:.273,[0x81eeff,0xf78862,0xffd071,0x62e9de][n%4]);
      }
      batch(ring);
    }
    lantern(p,0,1.61,0,.371,0xffd06d);rod(p,[0,1.98,0],[0,7.9,0],.011,cap);
    animate.push([2,t=>{rings[0].rotation.y=.045*sin(t*.5);rings[1].rotation.y=-.05*sin(t*.34)}])
  }
  function garden(p){
    // The branches are tapered and the blossom clusters catch light at their tips.
    lathe(p,[[0,.01],[1.29,.01],[1.31,.22],[1.16,.34],[1.18,.46],[1.27,.49],[1.26,.56],[1.09,.56],[1.02,.36],[.04,.36]],marble,0,0,10);
    pillar(p,0,.468,0,1.1,.084,0x213829);
    torus(p,0,.55,0,1.22,.039,cap);
    const bark=0x533333,blossom=new T.IcosahedronGeometry(1,0);
    let seed=27;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    const colors=[0xe28baf,0xe89bac,0xffd6b1,0x93295d,0xc84476,0x712245].map(value=>{
      const m=new T.MeshBasicMaterial({color:value});
      m.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 leaf;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nleaf=normal;');
        shader.fragmentShader='varying vec3 leaf;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb *= .61+.38*leaf.y+.16*leaf.z;');
      };
      return m
    });
    function branch(a,b,r){
      const v=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(v),m=v.clone().lerp(q,.5);
      const bough=mesh(p,new T.CylinderGeometry(.61*r,r,d.length()+.04,8),grain,m.x,m.y,m.z);
      bough.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
    }
    branch([0,.46,0],[.22,1.82,-.08],.295);
    branch([.22,1.8,-.08],[-.18,2.84,.15],.22);
    branch([-.18,2.8,.15],[.28,4.04,.02],.16);
    for(let i=0;i<14;i++){
      const t=i*2.38,start=i<6?[.22,1.75,-.08]:i<11?[-.18,2.8,.15]:[.28,4.04,.02];
      const R=1.13+rand()*.54-(i>10?.68:0),seg=[R*sin(t),start[1]+.75+rand()*.53,R*cos(t)];
      branch(start,seg,.099);
      for(let j=0;j<6;j++){
        const a=t+(rand()-.5)*2.2,rad=.46+rand()*.88;
        const end=[seg[0]+rad*sin(a),seg[1]+.28+rand(),seg[2]+rad*cos(a)];
        branch(seg,end,.038);
        for(let l=0;l<(lowPower?19:34);l++){
          const dx=rand()-.5,dy=rand()-.5,dz=rand()-.5,s=(.051+rand()*.134)*(lowPower?1.51:1.28);
          const o=mesh(p,blossom,colors[dy>.16?Math.floor(rand()*3):Math.floor(rand()*5)+1],end[0]+dx*1.12,end[1]+dy*.86,end[2]+dz*1.15,s*1.36,s*.85,s*1.17);
          o.rotation.y=rand()*TAU;o.rotation.z=.12+i*.06;
        }
      }
    }
    for(let j=0;j<71;j++){
      const t=j*.69,r=.52+rand()*.49;
      mesh(p,blossom,j%2?0xd12246:0xffb057,r*cos(t),.64+rand()*.17,r*sin(t),.076,.101,.076)
    }
    const geometry=new T.BufferGeometry(),arr=new Float32Array(165*3);
    geometry.setAttribute('position',new T.BufferAttribute(arr,3));
    const petals=new T.Points(geometry,new T.PointsMaterial({size:.046,color:0xffbfbc}));petals.frustumCulled=false;
    p.add(petals);
    animate.push([3,t=>{
      for(let i=0;i<165;i++){
        const h=(i*.805+t*.436)%4.9,a=i*12.6+t*.27,r=.25+(i*.34%2.9);
        arr[i*3]=r*cos(a)+sin(h*2+i)*.13;arr[i*3+1]=4.94-h;arr[i*3+2]=r*sin(a)
      }
      geometry.attributes.position.needsUpdate=true
    }])
  }
  function library(p){
    const manuscript=painted(512,680,(c,w,h)=>{
      c.fillStyle=grad(c,w,h,['#cba468','#ffe9af','#ffe4a1','#bd8f53'],true);c.fillRect(0,0,w,h);
      c.strokeStyle='#aa6c25';c.lineWidth=9;c.strokeRect(18,18,w-36,h-36);c.strokeStyle='#123238';c.lineWidth=3;c.strokeRect(30,30,w-60,h-60);
      c.translate(256,305);for(let i=0;i<12;i++){c.rotate(PI/6);star(c,0,0,142,6);star(c,0,149,53,8)}
      c.fillStyle='#7a2520';star(c,0,0,67);c.fill();c.fillStyle='#804423';c.fillRect(-148,227,296,3);c.fillRect(-106,245,212,4)
    });
    const stand=group(p,0,0,0,PI/2);
    for(let s of [-1,1]){
      for(const z of [-.4,.4]){
        const leg=box(stand,s*.61,.55,z,.107,1.09,.105,grain);
        box(stand,s*.61,.12,z,.16,.106,.15,cap)
      }
      const a=group(stand,0,1.31,0);a.rotation.x=-PI*.355;
      const page=group(a,s*.015,0,0,s*.145);
      box(page,s*.41,0,0,.81,1.02,.102,wood);
      box(page,s*.41,0,.072,.76,.972,.075,0xcaad74);
      plane(page,s*.41,0,.111,.73,.951,manuscript);
      lantern(stand,1.017*s,1.28,.028,.168,0xffc865)
    }
    box(stand,0,1,0,2.38,.131,1.15,grain);box(stand,0,1.069,0,2.39,.022,1.17,cap);
    box(stand,0,.61,0,1.21,.66,.78,grain);box(stand,0,.27,0,1.28,.08,.8,cap)
  }
  function timepiece(p){
    const dial=painted(512,512,(c,w,h)=>{
      const g=c.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#ffedc5');g.addColorStop(.87,'#e8bb74');g.addColorStop(1,'#42210d');
      c.fillStyle=g;c.fillRect(0,0,w,h);c.translate(256,256);c.lineWidth=4;c.strokeStyle='#8d5a2d';
      for(let r of [245,230,151,145]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
      c.fillStyle='#3c200c';c.font='600 49px Corm';c.textAlign='center';c.textBaseline='middle';
      for(let i=0;i<60;i++){
        c.fillRect(-1,-226,3,i%5?8:16);
        if(i%5===0)c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-181);
        c.rotate(TAU/60)
      }
      star(c,0,0,122,12);star(c,0,0,81,12)
    });
    pedestal(p,.96,.59);
    const hands=[];
    for(let s of [0,PI/2,PI,PI*1.5]){
      const side=group(p,0,0,0,s);
      box(side,0,1.77,.617,1.26,2.35,.092,grain);
      for(let x of [-.598,.598]){
        pillar(side,x,1.68,.666,.044,2.19,cap)
      }
      mesh(side,new T.CircleGeometry(.488,64),dial,0,2.134,.677);
      torus(side,0,2.134,.688,.497,.034,cap).rotation.x=0;
      const a=group(side,0,2.134,.712),b=group(side,0,2.134,.721);
      box(a,0,.176,0,.029,.414,.012,0x331b0f);box(b,0,.1,0,.046,.279,.012,0x331b0f);orb(side,0,2.134,.743,.052,.052,.032,cap);
      rod(side,[0,1.58,.702],[0,1.05,.702],.022,cap);orb(side,0,1.044,.717,.122,.122,.048,cap);
      a.userData.dynamic=b.userData.dynamic=true;hands.push([a,b])
    }
    box(p,0,2.94,0,1.48,.125,1.48,cap);
    lathe(p,[[.76,3],[.65,3.18],[.43,3.27],[.11,3.58],[.01,3.6]],grain);
    orb(p,0,3.62,0,.12,.18,.12,cap);
    animate.push([5,t=>{
      const now=new Date();for(const [a,b] of hands){
        a.rotation.z=-TAU*(now.getMinutes()+now.getSeconds()/60)/60;b.rotation.z=-TAU*(now.getHours()+now.getMinutes()/60)/12
      }
    }])
  }
  return ({room,r})=>{
    const p=group(room,0,0,0);
    [fountain,armillary,lamps,garden,library,timepiece][r.i](p);batch(p);
    if(r.i!==2&&r.i!==3){
      for(let n=0;n<8;n++){
        const t=(n+.5)*TAU/8,x=sin(t)*3.69,z=cos(t)*3.69;
        rod(room,[x,4.58,z],[x,7.85,z],.013,cap);
        lantern(room,x,4.42,z,.225,r.i===1?0xffaf58:0xffdc8d)
      }
      if(r.i!==5)K.chandelier(room,0,0)
    }
  }
}

