import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { people, questions, salons } from './public/tarih.js';
import { archive, files } from './public/sources.js';
import { server } from './server.js';

test('36 hükümdar, altı salon ve 108 olay',()=>{
  assert.equal(salons.length,6);
  assert.equal(people.length,36);
  assert.equal(new Set(people.map(p=>p.name)).size,36);
  people.forEach(({events,hall,years,story},i)=>{
    assert.equal(hall,Math.floor(i/6));
    assert.ok(years && story);
    assert.equal(events.length,3);
    events.forEach(pair=>assert.ok(pair.length===2&&pair.every(Boolean)));
  });
});
test('40 görsel dosyasının kaynağı ve biçimi',async()=>{
  assert.equal(files.length,36);
  assert.equal(Object.keys(archive).length,4);
  const art=[...people.map((p,i)=>({img:p.img,url:files[i]})),...Object.values(archive)];
  assert.equal(new Set(art.map(x=>x.img)).size,40);
  for(const {img,url} of art){
    assert.ok(url.startsWith('https://commons.wikimedia.org/wiki/File:'));
    const data=await readFile(new URL('./public/'+img,import.meta.url));
    assert.equal(data.toString('ascii',8,12),'WEBP');
  }
});
test('Her salonda üçer farklı seçenekli iki soru',()=>{
  assert.equal(questions.length,salons.length);
  questions.forEach((pair,hall)=>{
    assert.equal(pair.length,2);
    for(const [q,...answers] of pair){
      assert.ok(q.endsWith('?'));
      assert.equal(new Set(answers).size,3);
      answers.forEach(i=>assert.equal(people[i].hall,hall));
    }
  });
});
test('Sunucu oyunu yerel adreste sunar ve proje dizinini açmaz',async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try{
    const url='http://127.0.0.1:'+server.address().port;
    const index=await fetch(url);
    assert.match(await index.text(),/Müzeye Gir/);
    for(const path of ['/manifest.webmanifest','/art/onizleme.jpg','/art/sehir.webp','/art/carsi.webp','/art/halic.webp','/art/kanatlar.webp','/render.js','/city.js','/plan.js','/architecture.js','/exhibits.js','/museum.js','/art/kapi.webp','/art/duvar.webp','/art/hali.webp','/vendor/three.module.min.js','/vendor/three.core.min.js','/app.js','/style.css']){
      const res=await fetch(url+path,{method:'HEAD'});
      assert.equal(res.status,200);assert.ok(+res.headers.get('content-length')>0);
    }
    for(const path of ['/server.js','/..%2Fserver.js','/..%5Cserver.js','/yok.png','/package.json']){
      const res=await fetch(url+path);assert.equal(res.status,404)
    }
  }finally{server.close()}
});

import { halls, landing, lamps, inside, movePlayer, portrait, routeToNext, dist } from './public/plan.js';

test('Girişte kapı kapanınca geçiş durur, açıkken iki yönde de yürünebilir',()=>{
  const p={x:0,z:3,h:-1};
  const closed=movePlayer(p,0,-4,0);
  assert.equal(closed.h,-1);
  assert.ok(closed.z>.4);
  const entered=movePlayer(closed,0,-2,1);
  assert.equal(entered.h,0);
  assert.equal(movePlayer(entered,0,3,0).h,0);
  assert.equal(movePlayer(entered,0,3,1).h,-1);
  assert.equal(movePlayer({...p,x:1.6},0,-5,1).h,-1);
});
test('Meydan fenerleri ve salonların merkez eserleri oyuncuyu durdurur',()=>{
  for(const {x,z} of lamps){
    for(const sign of [-1,1]){
      const p=movePlayer({x:0,z,h:-1},x*sign,0);
      assert.ok(Math.abs(p.x)<x-.5);
    }
  }
  for(const r of halls){
    const p={...landing(r.i),h:r.i};
    assert.ok(inside(p,r,.4));
    const q=movePlayer(p,r.x-p.x,r.z-p.z);
    assert.ok(dist(q,r)>=r.radius-.001);
  }
});
test('Altı salonun 36 portresi benzersizdir, her kemer karşı taraftan erişilir',()=>{
  const turns=new Set();
  const frames=halls.flatMap(r=>r.walls.filter(w=>w.frame>=0));
  assert.equal(frames.length,36);
  for(let i=0;i<36;i++)assert.equal(portrait(i).frame,i);
  for(const r of halls){
    if(r.exit===null)continue;
    const a=r.walls[r.exit],next=halls[r.i+1],b=next.walls[next.entry];
    assert.ok(dist(a,b)<.001);
    assert.equal(a.door,next.i);assert.equal(b.door,r.i);
    assert.equal(movePlayer({...landing(next.i),h:next.i},2*b.nx,2*b.nz).h,r.i);
    turns.add(a.side);
  }
  assert.equal(turns.size,4);
});
test('Rehberli rota tüm salonları dolaşır, her portrenin önünden de başlatılabilir',()=>{
  for(let h=0;h<6;h++){
    const r=halls[h];
    const starts=[landing(h),...r.frames.map(side=>{
      const w=r.walls[side];return {x:w.x-3.4*w.nx,z:w.z-3.4*w.nz};
    })];
    for(const start of starts){
      let p={...start,h};
      const path=routeToNext(p);
      if(h===5){assert.deepEqual(path,[]);continue}
      for(const goal of path){
        for(let i=0;i<220&&dist(p,goal)>.055;i++){
          const d=dist(p,goal);
          p=movePlayer(p,.1*(goal.x-p.x)/d,.1*(goal.z-p.z)/d);
          assert.ok(dist(p,halls[p.h])>=halls[p.h].radius-.001);
        }
        assert.ok(dist(p,goal)<=.055);
      }
      assert.equal(p.h,h+1);
    }
  }
});

test('Telefon ve masaüstü için hafif dokular ve 36 ayrı çerçeve görseli',async()=>{
  const images=['sehir','duvar','hali','kapi','halic','carsi','kanatlar'];
  let bytes=0;
  for(const name of images.concat(people.map((_,i)=>'w'+(i+1)))){
    const b=await readFile(new URL('./public/art/'+name+'.webp',import.meta.url));
    assert.equal(b.toString('ascii',8,12),'WEBP');
    if(images.includes(name))bytes+=b.length;
  }
  assert.ok(bytes<3000000);
});
test('iPhone bağlantısı, paylaşım adresi, tanıtım görseli ve uygulama simgesi',async()=>{
  const url='https://mertkocyigit.github.io/hanedan-muzesi/';
  const src=path=>readFile(new URL('./public/'+path,import.meta.url),'utf8');
  assert.ok((await src('index.html')).includes('property="og:url" content="'+url+'"'));
  // The share button names this site unless a published copy gives its own link on <html data-url>.
  assert.ok((await src('app.js')).includes("const publicUrl=document.documentElement.dataset.url||'"+url+"'"));
  const manifest=JSON.parse(await src('manifest.webmanifest'));
  assert.equal(manifest.start_url,'./');
  for(const f of [manifest.icons[0].src,'art/onizleme.jpg','render.js']){
    assert.ok((await readFile(new URL('./public/'+f,import.meta.url))).length>0);
  }
});
