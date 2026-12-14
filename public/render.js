import * as T from './vendor/three.module.min.js';

export const touch=matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints>0;
export const lowPower=touch || navigator.hardwareConcurrency<=4;
const modes=['auto','eco','high'];
export function currentMode(){
  try{const val=localStorage.getItem('hanedan.grafik');return modes.includes(val)?val:'auto'}catch{return 'auto'}
}

// Group static details by material. Preserve animated objects, interaction targets and custom shaders.
export function pack(root){
  const geometry=new Map(),instancing=new Map(),lights=[];
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();
  const visit=o=>{
    if(o.userData.dynamic||o.isInstancedMesh||o.isPoints)return;
    if(o.isSprite){
      lights.push({o,pos:new T.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inverse)});
      return
    }
    if(o.isMesh&&!o.userData.interactive&&!Array.isArray(o.material)&&o.material.isMeshBasicMaterial&&
       (!o.material.transparent||o.material.blending===T.AdditiveBlending)&&o.geometry.attributes.uv){
      const mat=o.material;
      const byType=o.geometry.attributes.position.count>40;
      const group=byType?instancing:geometry;
      const key=mat.id+(byType?'/'+o.geometry.id:'');
      if(!group.has(key))group.set(key,[]);
      group.get(key).push({o,m:new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)});
    }
    for(const child of o.children)visit(child)
  };
  visit(root);
  for(const list of instancing.values()){
    const {o}=list[0];
    if(list.length<3){
      const key=String(o.material.id);
      if(!geometry.has(key))geometry.set(key,[]);
      geometry.get(key).push(...list);continue
    }
    const merged=new T.InstancedMesh(o.geometry,o.material,list.length);
    list.forEach(({o,m},i)=>{merged.setMatrixAt(i,m);o.removeFromParent()});
    root.add(merged)
  }
  const v=new T.Vector3();
  for(const list of geometry.values()){
    if(list.length<2)continue;
    let n=0,ni=0;
    for(const {o} of list){
      const g=o.geometry;n+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count
    }
    const pos=new Float32Array(n*3),uv=new Float32Array(n*2);
    const idx=n<65535?new Uint16Array(ni):new Uint32Array(ni);
    let a=0,b=0;
    for(const {o,m} of list){
      const {attributes:g,index}=o.geometry,offset=a;
      for(let j=0;j<g.position.count;j++){
        v.fromBufferAttribute(g.position,j).applyMatrix4(m).toArray(pos,a*3);
        uv[2*a]=g.uv.getX(j);uv[2*a+1]=g.uv.getY(j);a++
      }
      for(let j=0;j<(index?index.count:g.position.count);j++)idx[b++]=offset+(index?index.getX(j):j);
      o.removeFromParent();
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(idx,1));
    const merged=new T.Mesh(g,list[0].o.material);
    root.add(merged)
  }
  if(!lights.length)return;
  // One camera-facing quad per flame, drawn in one pass per visible group.
  const g=new T.InstancedBufferGeometry(),base=new T.PlaneGeometry();
  g.index=base.index;g.setAttribute('position',base.attributes.position);g.setAttribute('uv',base.attributes.uv);
  g.instanceCount=lights.length;
  const data=new Float32Array(lights.length*3),xyz=new Float32Array(lights.length*3);
  lights.forEach(({o,pos},i)=>{
    pos.toArray(xyz,3*i);data.set([o.scale.x,o.material.opacity,i*41],3*i);o.removeFromParent();
  });
  g.setAttribute('center',new T.InstancedBufferAttribute(xyz,3));
  g.setAttribute('lamp',new T.InstancedBufferAttribute(data,3));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{map:{value:lights[0].o.material.map},clock:flameTime},
    vertexShader:`attribute vec3 center,lamp;uniform float clock;varying vec2 tex;varying float strength;
      void main(){vec4 c=modelViewMatrix*vec4(center,1.);c.xy+=position.xy*lamp.x;
       tex=uv;strength=lamp.y*(.95+.05*sin(3.*clock+lamp.z));gl_Position=projectionMatrix*c;}`,
    fragmentShader:`uniform sampler2D map;varying vec2 tex;varying float strength;
      void main(){gl_FragColor=texture2D(map,tex);gl_FragColor.a*=strength;
      #include <colorspace_fragment>
      }`});
  const quads=new T.Mesh(g,mat);quads.frustumCulled=false;root.add(quads)
}
export const flameTime={value:0};

// Smooth frame-time samples with a dead band and cooldown so resolution never oscillates per frame.
export function governor(onChange){
  let mode=currentMode(),level=initial(),total=0,count=0,wait=1,fast=0;
  function initial(){return mode==='eco'?0:mode==='high'?3:lowPower?1:2}
  function quality(){
    return {mode,level,ratio:(touch?[.95,1.35,1.6,1.9]:[.8,1.1,1.45,1.7])[level],
      pixels:(touch?[345000,635000,875000,1250000]:[630000,1070000,1600000,2080000])[level],
      reflect:level>=2&&(!touch||mode==='high')}
  }
  function set(next){
    if(!modes.includes(next))return;
    mode=next;level=initial();total=count=fast=0;wait=1;
    try{localStorage.setItem('hanedan.grafik',mode)}catch{}
    onChange()
  }
  function sample(dt){
    if(mode!=='auto'||dt<=0||dt>.45)return;
    if(wait>0){wait-=dt;return}
    total+=dt;count++;
    if(total<1.25||count<8)return;
    const ms=1000*total/count;
    const old=level;
    fast=ms<19?fast+1:0;
    if(ms>30&&level>0)level--;
    else if(fast>=5&&level<(lowPower?1:2))level++;
    total=count=0;
    if(old!==level){wait=3;fast=0;onChange()}
  }
  return {quality,set,sample}
}
