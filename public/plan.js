// Coordinates are metres. Side 0 points towards the city. Each following side turns 45°.
const cut=3.44, A=6.6, B=8.65, C=8.1, D=7.55;
const spec=[
  [0,-A,A,A,0,2,[7,6,5,4,3,1],1.54],
  [A+B,-A,B,A,6,4,[7,0,1,2,3,5],1.41],
  [A+B,-2*A-D,B,D,0,6,[1,2,3,4,5,7],1.25],
  [0,-2*A-D,A,D,2,6,[3,4,5,1,0,7],1.59],
  [-A-C,-2*A-D,C,D,2,0,[3,4,5,6,7,1],1.62],
  [-A-C,-A,C,A,4,null,[5,6,7,3,2,1],1.32]
];
export const halls=spec.map(([x,z,rx,rz,entry,exit,frames,radius],i)=>{
  const a=rx-cut,b=rz-cut;
  const points=[[-a,rz],[a,rz],[rx,b],[rx,-b],[a,-rz],[-a,-rz],[-rx,-b],[-rx,b]];
  const walls=points.map(([u,v],side)=>{
    let [p,q]=points[(side+1)%8],angle=side*Math.PI/4;
    let nx=Math.sin(angle),nz=Math.cos(angle),mx=(u+p)/2,mz=(v+q)/2;
    let door=side===entry?i-1:side===exit?i+1:null;
    return {side,x:x+mx,z:z+mz,mx,mz,nx,nz,angle,door,
      width:Math.hypot(u-p,v-q),distance:nx*mx+nz*mz,
      frame:frames.includes(side)?6*i+frames.indexOf(side):-1};
  });
  return {i,x,z,rx,rz,entry,exit,frames,radius,points,walls};
});
export const portrait=i=>{
  const room=halls[Math.floor(i/6)];
  return room.walls[room.frames[i%6]]
};
export function landing(h){
  const r=halls[h],w=r.walls[r.entry];
  return {x:w.x-1.18*w.nx,z:w.z-1.18*w.nz,yaw:w.angle}
}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const bounded=(n,a,b)=>Math.min(b,Math.max(a,n));
export function inside(p,r,pad=0){
  return r.walls.every(w=>(p.x-w.x)*w.nx+(p.z-w.z)*w.nz<=-pad+.0001)
}
// Each pair of lamps shares these coordinates with the city renderer.
export const lamps=[{x:2.28,z:1.52},{x:3.18,z:5.03},{x:3.18,z:8.54}];
// Move a circle inside a convex gallery. Doorways are the only shared boundaries.
function step(p,dx,dz,openness){
  let {x,z,h}=p;x+=dx;z+=dz;
  if(h<0){
    z=Math.min(34,z);
    const lane=z>9.65?3.52:z>4.2?3.84:3.21;
    x=bounded(x,-lane,lane);
    for(const lamp of lamps){
      const side=x<0?-1:1,u=x-side*lamp.x,v=z-lamp.z;
      const distance=Math.hypot(u,v);
      if(distance<.57){
        x=side*lamp.x+.57*(distance?u/distance:-side);
        z=lamp.z+.57*(distance?v/distance:0);
      }
    }
    if((Math.abs(x)> .94 || openness<.78)&&z<.46)z=.46;
    if(z<0)h=0;
    return {x,z,h}
  }
  const r=halls[h];
  for(const wall of r.walls){
    const {nx,nz,door}=wall;
    const diff=(x-wall.x)*nx+(z-wall.z)*nz;
    if(diff<-.46)continue;
    const side=(x-wall.x)*nz-(z-wall.z)*nx;
    if(door!==null && Math.abs(side)<.94 && (door!==-1||openness>.78)){
      if(diff>0)return {x,z,h:door};
    }else if(door!==null && (p.x-wall.x)*nx+(p.z-wall.z)*nz>-.46 && Math.abs(side)<1.25 && (door!==-1||openness>.78)){
      x-=dx;z-=dz;
    }else{
      x-=(diff+.46)*nx;z-=(diff+.46)*nz
    }
  }
  const length=Math.hypot(x-r.x,z-r.z);
  if(length<r.radius){x=r.x+(x-r.x)*r.radius/length;z=r.z+(z-r.z)*r.radius/length}
  return {x,z,h}
}
export function movePlayer(p,dx,dz,openness=1){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));
  for(let i=0;i<steps;i++)p=step(p,dx/steps,dz/steps,openness);
  return p
}
// A short tangent detour keeps the guided walk clear of the central exhibit.
export function routeToNext(p){
  const room=halls[p.h];
  if(!room||room.exit===null)return [];
  const w=room.walls[room.exit];
  const path=[],u=p.x-room.x,v=p.z-room.z;
  const forward=u*w.nx+v*w.nz,right=u*w.nz-v*w.nx;
  const R=room.radius+.88;
  const sign=right<0?-1:1;
  const corner=(f,s)=>({x:room.x+f*w.nx+s*w.nz,z:room.z+f*w.nz-s*w.nx});
  if(forward<R){
    if(forward<0&&Math.abs(right)<R)path.push(corner(-R,sign*R));
    if(forward<0||Math.abs(right)>R)path.push(corner(R,sign*R));
    else if(Math.abs(right)>0.4)path.push(corner(R,sign*R))
  }
  path.push(corner(w.distance-1.52,0),corner(w.distance+1.23,0));
  return path
}

