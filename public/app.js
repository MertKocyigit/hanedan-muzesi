import {currentMode,touch} from './render.js';
import {halls} from './plan.js';
import {drawTicket} from './hatira.js';
import {people,salons,questions} from './tarih.js';
import {files,archive} from './sources.js';
import {ico,emblem,sound,chime} from './ui.js';
import {createMuseum} from './museum.js';

const $=s=>document.querySelector(s), modal=$('#modal'), num=n=>String(n).padStart(2,'0');
const stopMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const key='hanedan.v1';
const captions=['Abdullah Frères · 1876 öncesi','Şehzade Murad · yaklaşık 1869','Şehzade Abdülhamid · 1867','Carl Pietzner · 1915','Bain News Service · 1918'];
let alternate=false;
for(const [idx,photo] of Object.entries(archive)){
  const p=people[idx];
  p.painting=p.img;
  p.img=globalThis.__art?.[photo.img]||photo.img;
}
let record={};
try{record=JSON.parse(localStorage.getItem(key))||{}}catch{}
const visited=new Set(record.visited||[]),won=new Set(record.won||[]);
let active=false, world, entering=false, hall=0, tab=0, current=0, aim=-1, selected=0, panel='', audio=false, soundChoice=record.sound, last=record.last??-1;
let notifyTimer,arrivalTimer,stage=0,answers=[],zoom=false;
const seen=h=>people.slice(6*h,6*h+6).filter(p=>visited.has(p.i)).length;
const first=h=>people.find(p=>p.hall===h&&!visited.has(p.i))?.i??6*h;
function save(){
  try{localStorage.setItem(key,JSON.stringify({visited:[...visited],won:[...won],sound:soundChoice,last}))}catch{}
  $('#score').textContent=won.size+' / 6';
  $('#hudSeals span').textContent=won.size+' / 6 mühür';
}
function notify(msg){
  clearTimeout(notifyTimer);$('#notice').textContent=msg;
  notifyTimer=setTimeout(()=>$('#notice').textContent='',3300);
}
function music(on,explicit=false){
  if(on||audio)audio=sound(on);
  if(explicit){soundChoice=audio;save()}
  $('#audio').innerHTML=ico(audio?'volume':'mute');
  $('#audio').title=audio?'Sesi kapat':'Sesi aç';
  $('#audio').setAttribute('aria-label',$('#audio').title);
}
let travel='',cityTitle='Fenerli Çarşı';

const plan=$('#plan');
const X=x=>60+x*2.23,Z=z=>77+z*2.23;
plan.innerHTML='<svg viewBox="0 0 120 83" aria-hidden="true">'+halls.map(r=>{
  const points=r.points.map(([x,z])=>X(r.x+x)+','+Z(r.z+z)).join(' ');
  return '<polygon id="zone'+r.i+'" points="'+points+'"/><text x="'+X(r.x)+'" y="'+(Z(r.z)+3)+'">'+salons[r.i][3]+'</text>'
}).join('')+'<path id="pathLine" d="M60 81 L60 62 L94 62 L94 31 L60 31 L27 31 L27 62"/><path id="pin" d="M0-6L4 4 0 2-4 4Z"/></svg>';
const pin=$('#pin');
function tracking(pos,yaw){
  if(pos.h<0){
    const label=pos.z>10?'Fenerli Çarşı':pos.z>4.5?'Müze Meydanı':'Saltanat Kapısı';
    if(label!==cityTitle){cityTitle=label;locationText()}
    const skip=$('#skip'),labelSkip=pos.z>5.65?'Kapıya geç':'İçeri geç';
    if(skip.textContent!==labelSkip)skip.textContent=labelSkip;
    return
  }
  pin.setAttribute('transform','translate('+X(pos.x)+' '+Z(pos.z)+') rotate('+(-yaw*180/Math.PI)+')')
}
function locationText(){
  const s=salons[hall];
  $('#brandText').innerHTML=!active?'HANEDAN':s?'<small>'+s[3]+'. SALON &nbsp; • &nbsp; '+seen(hall)+' / 6</small>'+s[0]:'<small>İSTANBUL</small>'+cityTitle;
  $('#mapBtn').hidden=$('#menu').hidden=!active;
}
function prompt(){
  const target=aim>=0?aim:current;
  const film=travel==='film',walking=travel==='route';
  document.body.classList.toggle('film',film&&active);
  document.body.classList.toggle('indoors',hall>=0&&active);
  $('#cinema').hidden=!film;
  $('#navigator').hidden=hall<0||film;
  $('#route').innerHTML=walking?'Yürüyüşü durdur':hall===5?'Mühürlere bak '+ico('seal'):salons[hall+1]?.[3]+'. salona yürü '+ico('arrow');
  $('#route').title=hall===5?'Mühürler':salons[hall+1]?.[0]||'';
  halls.forEach(r=>$('#zone'+r.i).classList.toggle('you',r.i===hall));
  const ready=hall>=0 && seen(hall)===6 && !won.has(hall) && aim<0;
  $('#reticle').classList.toggle('near',aim>=0);
  const inspect=$('#inspect');
  inspect.innerHTML=walking?ico('door')+'Yürüyüşü durdur':hall<0?ico('door')+'Müzeye yürü':ready?ico('seal')+'Mührü kazan':ico(aim>=0?'eye':'book')+'<small>'+num(target+1)+'</small>'+people[target].name;
  inspect.title=ready?'Salon sorularını aç':'İncele (E)';
  $('.guide [data-act=previous]').disabled=hall<0||target<=0;
  $('.guide [data-act=next]').disabled=hall<0||target>=35;
}
function changed(h,id,state){
  if(hall===h && aim===id&&state===travel)return;
  const wasFilm=travel==='film';travel=state;
  if(h>=0&&state==='inside'&&(wasFilm||hall<0))directions();
  if(h!==hall){hall=h;if(h>=0)current=first(h);locationText()}
  aim=id;prompt()
}
function directions(){
  hint(matchMedia('(pointer:coarse)').matches?'Çubukla yürü · Sürükleyerek bak · Portreye dokun':'W A S D ile yürü · Sürükleyerek bak · Bir portreye tıkla')
}
function hint(text){
  let el=$('#arrival');el.hidden=false;el.style.opacity=1;el.textContent=text;
  clearTimeout(arrivalTimer);arrivalTimer=setTimeout(()=>el.style.opacity=0,5500);
}
function home(){
  close();world?.pause(true);active=false;entering=false;$('#walk').hidden=true;$('#start').hidden=false;
  document.body.classList.remove('playing','indoors','film');travel='';locationText();$('#curtain').hidden=true;
}
function loading(text,reset=false){
  $('#curtain').hidden=!text;
  $('#loadingText').textContent=text;$('#reload').hidden=!reset
}
async function enter(h=-1){
  if(entering)return;
  close();entering=true;
  if(soundChoice!==false && !audio)music(true);
  if(!world){
    loading('Müze açılıyor');
    try{
      await document.fonts.ready;
      world=await createMuseum($('#view'),{people,salons,changed,open:showPerson,stopMotion,tracking,status:loading});
    }catch(e){
      console.error(e);entering=false;$('#curtain').hidden=true;return fallback(h<0?0:h)
    }
  }
  active=true;hall=Math.max(h,0);aim=-1;current=first(hall);$('#start').hidden=true;$('#walk').hidden=false;
  document.body.classList.add('playing');locationText();prompt();
  world.start(h);$('#curtain').hidden=true;entering=false;
  if(h>=0)directions();else if(stopMotion)hint('Kapıya yaklaşınca iki kanadı da açılır.');else $('#arrival').hidden=true;
}
function fallback(h){
  tab=h;
  show('fallback',`<div class="panel"><div class="eyebrow">Portre koleksiyonu</div><h2>${salons[h][0]}</h2><p>Bu tarayıcı 3B salonu açamadı. Portreleri ve mühür oyununu aşağıdaki katalogdan keşfedebilirsin. 3B yürüyüş için WebGL 2 ve donanım hızlandırma gerekir.</p>${cards(h)}<button class="primary full" data-act="map">Tüm salonlar</button></div>`,'wide');
}
function close(){
  panel='';zoom=false;
  modal.close();modal.innerHTML='';
  if(active){world.pause(false);locationText();prompt()}
}
function show(kind,html,klass=''){
  if(active)world.pause(true);
  panel=kind;modal.className=klass;
  modal.innerHTML='<button class="glass round close" aria-label="Kapat" data-act="close">'+ico('close')+'</button>'+html;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function back(){
  if(zoom){zoom=false;showPerson(selected,alternate);return}
  if(panel==='person'&&!active){map(tab);return}
  close()
}
function cards(h){
  return '<div class="cards">'+people.slice(6*h,6*h+6).map(p=>`<button data-act="person" data-n="${p.i}"><img alt="" src="${p.img}" style="object-position:50% ${({3:57,6:41,9:46,15:31,27:27,28:36,29:10,32:36,33:15,34:21,35:28})[p.i]??24}%"><i>${visited.has(p.i)?ico('check'):num(p.i+1)}</i><strong>${p.name}</strong><small>${p.years}</small></button>`).join('')+'</div>'
}
function map(h=active?Math.max(0,hall):Math.floor(Math.max(last,0)/6)){
  tab=h;
  const n=seen(h),s=salons[h];
  show('map',`<div class="panel"><div class="eyebrow">Müze planı &nbsp; · &nbsp; ${visited.size} / 36 portre</div><h2>Salonlar</h2>
  <div class="mapbody"><div class="tabs">${salons.map(([title,years,,roman],i)=>`<button class="tab ${i===h?'active':''}" data-act="tab" data-n="${i}"><strong>${roman}</strong><span>${title}<small>${years} &nbsp; · &nbsp; ${seen(i)}/6</small></span>${won.has(i)?ico('seal'):''}</button>`).join('')}</div>
  <div>${cards(h)}<div class="inline">
  <button class="glass" data-act="${n===6?'quiz':'seals'}" data-n="${h}">${ico('seal')}${won.has(h)?'Tekrar oyna':n===6?'Mührü kazan':n+' / 6 portre'}</button>
  <button class="primary" data-act="hall" data-n="${h}">${s[3]}. salona git ${ico('arrow')}</button></div></div></div></div>`,'wide')
}
function showPerson(i,paint=false){
  alternate=paint;
  const p=people[i];if(!p)return;$('#arrival').hidden=true;
  last=current=selected=i;tab=p.hall;zoom=false;
  if(!visited.has(i))chime();
  visited.add(i);save();
  if(active){world.focus(i);hall=p.hall;aim=i;locationText();prompt()}
  const ready=seen(tab)===6&&!won.has(tab);
  const next=ready?'quiz':i<35?'person':'seals';
  const label=ready?'Mührü kazan':i<35?((i+1)%6===0?'Sonraki salon':'Sonraki'):'Mühürler';
  show('person',`<article class="catalog"><div class="artbox">
    <img src="${alternate?p.painting:p.img}" alt="${p.name} portresi" data-act="zoom" title="Büyüt">
    ${i>=31&&!alternate?'<small>'+captions[i-31]+'</small>':''}
    ${archive[i]?'<button class="glass" data-act="alternate">'+(alternate?'Fotoğrafı göster':'Renkli portreyi göster')+'</button>':''}
    <a href="${alternate?files[i]:archive[i]?.url||files[i]}" rel="noopener" target="_blank">Görsel kaynağı ↗</a></div>
    <div class="sheet"><div class="eyebrow">${salons[tab][3]}. salon &nbsp; / &nbsp; Portre ${num(i+1)} · 36</div>
    <h2>${p.name}</h2><div class="years">${p.years}</div><p>${p.story}</p>
    ${p.events.map(([date,txt])=>'<div class="event"><strong>'+date+'</strong><span>'+txt+'</span></div>').join('')}
    <div class="inline"><button class="glass round" aria-label="Önceki portre" title="Önceki portre" data-act="person" data-n="${i-1}" ${i===0?'disabled':''}>${ico('left')}</button>
    <button data-act="${active?'close':'tab'}" data-n="${tab}">${active?'Salona dön':'Salonlar'}</button>
    <button class="primary next" data-act="${next}" data-n="${ready?tab:i+1}">${label}${ico(ready?'seal':'arrow')}</button></div></div></article>`,'wide')
}
let visitor='',ticketUrl='',ticketTimer=0,ticketDraw=0,ticketShown=0;
const ticketCanvas=document.createElement('canvas');
function souvenir(){
  if(won.size!==6)return seals();
  show('ticket',`<div class="panel"><div class="eyebrow">Hanedan koleksiyonu</div><h2>Müze hatıran</h2>
    <img id="ticket" alt="Altı mühürlü ziyaretçi belgesi">
    <div class="inline"><input autocomplete="off" id="visitor" aria-label="Belgede görünecek ad" maxlength="40" placeholder="Adın (isteğe bağlı)">
    <button class="primary" data-act="download">Kaydet ${ico('arrow')}</button></div>
    <p class="muted" id="ticketNote" role="status">Girdiğin ad sadece bu görsel için kullanılır.</p></div>`);
  const v=$('#visitor');v.value=visitor;
  v.oninput=()=>{visitor=v.value;clearTimeout(ticketTimer);ticketTimer=setTimeout(previewTicket,150)};
  previewTicket()
}
// An image rather than a canvas: a long press (or a right click) then offers to save it.
function previewTicket(){
  const n=++ticketDraw;
  drawTicket(ticketCanvas,visitor,salons.map(s=>s[2]));
  // Show each finished drawing unless a newer one is already up. Encoding takes a moment on phones.
  ticketCanvas.toBlob(blob=>{
    const img=$('#ticket');
    if(!blob||!img||n<ticketShown)return;
    ticketShown=n;URL.revokeObjectURL(ticketUrl);ticketUrl=URL.createObjectURL(blob);img.src=ticketUrl
  },'image/png')
}
// Everything up to the save call runs inside the click, so phones still count it as the visitor's tap.
function saveTicket(){
  clearTimeout(ticketTimer);
  drawTicket(ticketCanvas,visitor,salons.map(s=>s[2]));
  const url=ticketCanvas.toDataURL('image/png'),name='Hanedan-Muze-Hatirasi.png';
  const bytes=atob(url.slice(url.indexOf(',')+1)),data=new Uint8Array(bytes.length);
  for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i);
  const blob=new Blob([data],{type:'image/png'});
  const note=text=>{const el=$('#ticketNote');if(el)el.textContent=text};
  const hold=touch?'Görsele basılı tutup kaydedebilirsin.':'Görsele sağ tıklayıp kaydedebilirsin.';
  if(saver)return saver.save({filename:name,data:blob}).then(()=>note('Hatıra belgen kaydedildi.'),e=>note((e?.code==='declined'?'Kaydetme iptal edildi. ':'')+hold));
  if(framed){
    // Claude's frame refuses downloads and Web Share. The clipboard still works from a tap.
    if(!navigator.clipboard?.write||!globalThis.ClipboardItem)return note(hold);
    return navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
      .then(()=>note('Belge kopyalandı. Bir mesaja yapıştırabilirsin. '+hold),()=>note(hold));
  }
  const file=new File([blob],name,{type:'image/png'});
  // On a phone the share sheet offers "Save Image", which puts the badge in the photo library.
  if(touch&&navigator.canShare?.({files:[file]}))return navigator.share({files:[file],title:'Hanedan'}).catch(e=>{if(e.name!=='AbortError')download(url,name)});
  download(url,name)
}
function download(url,name){
  const a=document.createElement('a');a.download=name;a.href=url;a.click()
}
function seals(){
  show('seals',`<div class="panel"><div class="eyebrow">${won.size} / 6 mühür &nbsp; · &nbsp; ${visited.size} / 36 portre</div>
  <h2>${won.size===6?'Müzenin Hâfızı':'Salon mühürleri'}</h2>
  <p>${won.size===6?'Osman Gazi’den Vahdeddin’e kadar bütün portreleri keşfettin ve altı mührü de kazandın. Dilersen bir mühre dokunarak soruları yeniden oynayabilirsin.':'Her salonda altı portreyi incele. Ardından iki soruyu doğru yanıtlayıp o salonun mührünü kazan.'}</p>
  ${won.size===6?'<button class="primary full" data-act="ticket">Müze hatıranı al '+ico('seal')+'</button>':''}<div class="seals">${salons.map((s,i)=>`<button class="${won.has(i)?'won':''}" data-act="${seen(i)===6?'quiz':'tab'}" data-n="${i}">${emblem}${s[2]} Mührü<small>${won.has(i)?'Kazanıldı':seen(i)===6?'Soruları aç':seen(i)+' / 6 portre'}</small></button>`).join('')}</div></div>`)
}
function quiz(h,step=0){
  if(seen(h)<6)return map(h);
  tab=h;stage=step;
  const [q,...a]=questions[h][step];
  answers=[...a];
  for(let i=a.length-1;i>0;--i){
    const j=Math.floor(Math.random()*(i+1));[answers[i],answers[j]]=[answers[j],answers[i]]
  }
  show('quiz',`<div class="panel"><div class="eyebrow">${salons[h][2]} Mührü &nbsp; · &nbsp; Soru ${step+1} / 2</div><h2 style="font-size:clamp(29px,3vw,42px);margin-top:22px">${q}</h2>
    ${answers.map((n,i)=>`<button class="glass full option" data-act="answer" data-n="${n}"><i>${'ABC'[i]}</i>${people[n].name}</button>`).join('')}
    <p id="feedback" role="status"></p></div>`)
}
function answer(n,b){
  if(n!==questions[tab][stage][1]){b.classList.add('wrong');b.disabled=true;$('#feedback').textContent='Bir kez daha dene. İpucu için portrelerdeki tarihleri hatırla.';return}
  if(stage===0){chime();return quiz(tab,1)}
  won.add(tab);save();chime(true);
  const target=salons.findIndex((s,i)=>!won.has(i)), dest=tab<5&&!won.has(tab+1)?tab+1:target;
  show('win',`<div class="panel center"><div class="emblem">${emblem}</div><div class="eyebrow">${won.size} / 6 mühür</div>
    <h2>${salons[tab][2]} Mührü</h2><p>${won.size===6?'Tüm portreleri inceledin ve altı salonun sırlarını çözdün. Artık Müzenin Hâfızı unvanı senin!':'İki doğru yanıt verdin. Salonun mührü koleksiyonuna eklendi.'}</p>
    <button class="primary" data-act="${dest<0?'ticket':'hall'}" data-n="${dest}">${dest<0?'Müze hatıranı al':salons[dest][3]+'. salona git'} ${ico('arrow')}</button></div>`)
}

function help(){
  const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
  show('help',`<div class="panel"><div class="eyebrow">Ziyaretçi rehberi</div><h2>Nasıl oynanır?</h2>
  <p>Fenerli Çarşı’dan geç ve müze kapısına yaklaş. Kapı kendiliğinden açılır. Ekranı sürüklemek otomatik yürüyüşü durdurur. ${touch?'Daha geniş görüş için telefonu yana çevirebilirsin.':''}</p>
  <div class="row"><span>${touch?'Sol çubuk':'<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>'}</span>Kapıların önündeki altın okları takip et ya da «Salona yürü» düğmesini kullan. ${touch?'':'Hızlanmak için Shift tuşunu basılı tut.'}</div>
  <div class="row"><span>Sürükle</span>Çevrene bak. Bilgisayarda sağ ve sol yön tuşlarıyla da dönebilirsin.</div>
  <div class="row"><span>${touch?'Portreye dokun':'Tıkla veya <kbd>E</kbd>'}</span>Bir portreyi incele. Görseli büyütmek için üzerine bas. Alttaki oklarla sırayı takip et.</div>
  <div class="row"><span>Salonlar &nbsp; <kbd>M</kbd></span>İstediğin salona ya da doğrudan bir portreye git.</div>
  <div class="row"><span>Görüntü</span>Menüdeki Akıcı ayarı çizim yükünü azaltır. Yüksek ayarı zemin yansımalarını açar.</div>
  <div class="row"><span>Mühürler</span>Bir salondaki altı portreyi inceleyince iki soru açılır. Altı mührü de toplayarak oyunu tamamla.</div>
  <div class="inline"><button data-act="sources">${ico('book')}Kaynaklar</button><button class="primary" data-act="${active?'close':'enter'}">${active?'Devam et':'Müzeye Gir'} ${ico('arrow')}</button></div></div>`)
}
// A copy published as a Claude artifact names its own link on <html data-url>.
const publicUrl=document.documentElement.dataset.url||'https://mertkocyigit.github.io/hanedan-muzesi/';
// Inside Claude the game runs in a sandboxed frame. The platform's Share sheet and its file
// saving replace Web Share and downloads there. Elsewhere claude is undefined and both stay null.
const framed=(()=>{try{return top!==self}catch{return true}})();
let platformShare=null,shareState=null,saver=null;
function platform(name){
  try{return Promise.resolve(globalThis.claude?.use?.(name)??null).catch(()=>null)}catch{return Promise.resolve(null)}
}
platform('ui').then(ui=>ui&&ui.share({change(s){shareState=s}})).then(control=>{platformShare=control||null}).catch(()=>{});
platform('downloads').then(d=>{saver=d||null});
let quality=currentMode();
async function shareGame(){
  if(platformShare&&shareState&&!shareState.disabled){
    if(panel==='menu')close();
    const copying=shareState.action==='copy';
    try{
      await platformShare.set({open:!shareState.open});
      if(copying)notify('Oyun bağlantısı kopyalandı. Mesajına yapıştırabilirsin.');
      return
    }catch{}
  }
  const data={title:'Hanedan',text:'Fenerli Çarşı’dan başlayıp altı salonun mühürlerini birlikte keşfedelim.',url:publicUrl};
  if(navigator.share&&!framed){
    try{await navigator.share(data);return}catch(e){if(e.name==='AbortError')return}
  }
  try{
    await navigator.clipboard.writeText(publicUrl);
    if(panel==='menu')close();
    notify('Oyun bağlantısı kopyalandı. Mesajına yapıştırabilirsin.');
  }catch{
    show('share','<div class="panel"><div class="eyebrow">Hanedan</div><h2>Oyunu paylaş</h2><p>Oyun bağlantısını kopyalayıp bir mesajla gönderebilirsin.</p><input aria-label="Oyun bağlantısı" id="shareUrl" value="'+publicUrl+'" readonly></div>');
    $('#shareUrl').select()
  }
}
function menu(){
  show('menu',`<div class="panel"><div class="eyebrow">Hanedan &nbsp; · &nbsp; ${visited.size}/36 portre</div><h2>Müze menüsü</h2><div class="menuGrid">
  ${[['map','map','Salonlar'],['seals','seal','Mühürler'],['help','game','Nasıl oynanır?'],['sources','book','Kaynaklar'],['court','door','Çarşıya çık'],['share','share','Oyunu paylaş'],['home','home','Ana menü']].map(([a,icon,name])=>'<button class="glass" data-act="'+a+'">'+ico(icon)+name+'</button>').join('')}</div>
  <div class="adjust"><span>Görüntü</span><div class="modes" role="group" aria-label="Görüntü kalitesi">
    ${['auto','eco','high'].map((mode,i)=>'<button data-act="quality" data-mode="'+mode+'" aria-pressed="'+(mode===quality)+'">'+['Otomatik','Akıcı','Yüksek'][i]+'</button>').join('')}
  </div></div><p id="qualityHelp" class="muted" aria-live="polite">${qualityNote()}</p>
  <button class="primary full" data-act="close">Devam et ${ico('arrow')}</button></div>`)
}
function qualityNote(){
  return {auto:'Çözünürlük cihazın hızına göre ayarlanır.',eco:'Daha az pil kullanır. Hareket takılıyorsa bu ayarı seç.',high:'Yüksek çözünürlük ve zeminde canlı yansımalar.'}[quality]
}
function sources(){
  show('sources',`<div class="panel"><div class="eyebrow">Koleksiyon hakkında</div><h2>Kaynaklar</h2>
    <p>Müze hayalî bir yapıdır. Erken dönem padişahlarının çoğu, kendi devirlerinden çok sonra yapılmış temsili portrelerle gösterilir. Fotoğrafın yaygınlaştığı son dönemde arşiv fotoğraflarına da yer verilmiştir.</p>
    <p>Her eserin altındaki bağlantı, Wikimedia Commons dosya kaydını açar. Kayıtlarda sanatçı, tarih ve kullanım bilgileri bulunur. Dış bağlantılar internet gerektirir.</p>
    <p>Erken saltanat tarihlerinde kaynaklar farklılaşır. Sergide 1299 geleneksel başlangıç, 1324 yaklaşık taht değişimi kabul edilmiştir. Birden çok kez tahta çıkanlar ilk saltanatlarına göre sıralanır.</p>
    <p><a href="https://islamansiklopedisi.org.tr/osmanlilar" target="_blank" rel="noopener">TDV İslâm Ansiklopedisi · Osmanlılar ↗</a><br>
    <a href="https://islamansiklopedisi.org.tr/mesrutiyet" target="_blank" rel="noopener">TDV İslâm Ansiklopedisi · Meşrutiyet ↗</a><br>
    <a href="https://tr.wikipedia.org/wiki/Osmanlı_padişahları_listesi" target="_blank" rel="noopener">Vikipedi · Portre dizini ↗</a><br>
    <a href="https://en.wikipedia.org/wiki/List_of_sultans_of_the_Ottoman_Empire" target="_blank" rel="noopener">Wikipedia · Saltanat kronolojisi ↗</a></p>
    <p class="muted">Şehir ve saray resimleri, kapılar, dükkân cepheleri, çini duvarı ve halı, bu oyun için yapay zekâ ile üretilmiştir. Oyun Three.js, Cormorant Garamond ve Manrope kullanır.</p></div>`)
}
function action(a,n,b){
  switch(a){
    case 'share':return shareGame();
    case 'quality':
      quality=b.dataset.mode;world.quality(quality);
      for(const button of modal.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button===b));
      $('#qualityHelp').textContent=qualityNote();return;
    case 'reload':return location.reload();
    case 'enter':return enter();
    case 'route':$('#arrival').hidden=true;return travel==='route'?world.cancelTravel():hall===5?seals():world.walkNext();
    case 'free':world.cancelTravel();return hint('Çarşıyı gez, sonra müze kapısına yaklaş.');
    case 'skip':return world.approach();
    case 'hall':return enter(n);
    case 'home':return home();
    case 'menu':return menu();
    case 'court':close();$('#arrival').hidden=true;return world.court();
    case 'help':return help();
    case 'sources':return sources();
    case 'ticket':return souvenir();
    case 'download':return saveTicket();
    case 'map':return map();
    case 'tab':return map(n);
    case 'person':return showPerson(n);
    case 'alternate':return showPerson(selected,!alternate);
    case 'zoom':zoom=true;return show('zoom','<img data-act="close" src="'+(alternate?people[selected].painting:people[selected].img)+'" alt="'+people[selected].name+'">','zoomed');
    case 'close':return back();
    case 'seals':return seals();
    case 'quiz':return quiz(n);
    case 'answer':return answer(n,b);
    case 'sound':return music(!audio,true);
    case 'screen':return (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notify('Bu görünümde tam ekran desteklenmiyor.'));
    case 'next':return showPerson((aim>=0?aim:current)+1);
    case 'previous':return showPerson((aim>=0?aim:current)-1);
    case 'inspect':
      if(travel==='route')return world.cancelTravel();
      if(hall<0||travel==='film')return world.approach();
      if(aim<0&&seen(hall)===6&&!won.has(hall))return quiz(hall);
      return showPerson(aim>=0?aim:current);
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(el&&!entering)action(el.dataset.act,Number(el.dataset.n),el);
  else if(e.target===modal){
    const box=modal.getBoundingClientRect();
    if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)back();
  }
});
modal.addEventListener('cancel',e=>{e.preventDefault();back()});
document.addEventListener('keydown',e=>{
  if(entering||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  if(modal.open){
    if(panel==='person'&&['ArrowLeft','ArrowRight'].includes(e.code)){
      e.preventDefault();showPerson(selected+(e.code==='ArrowLeft'?-1:1))
    }else if(panel==='map'&&e.code==='KeyM')close();
    return
  }
  if(e.code==='KeyM')map();
  else if(e.code==='KeyH')help();
  // Without preventDefault the same Escape press reaches the dialog that just opened and closes it.
  else if(active&&e.code==='Escape'){e.preventDefault();menu()}
  else if(active&&e.code==='KeyE')action('inspect');
  else if(!active&&e.code==='Enter'&&document.activeElement===document.body)enter()
});
document.addEventListener('fullscreenchange',()=>{
  const b=$('#screen');b.innerHTML=ico(document.fullscreenElement?'shrink':'expand');
  b.title=document.fullscreenElement?'Tam ekrandan çık':'Tam ekran';b.setAttribute('aria-label',b.title)
});
$('#screen').hidden=!document.fullscreenEnabled||typeof document.documentElement.requestFullscreen!=='function';
// iOS Safari ignores user-scalable=no. A stray pinch would zoom the page and push the controls off screen.
for(const type of ['gesturestart','gesturechange'])document.addEventListener(type,e=>e.preventDefault());
// Fetch the six large textures while the visitor reads the start screen, so the museum opens sooner.
if(!globalThis.__art)addEventListener('load',()=>setTimeout(()=>{
  for(const name of ['duvar','kapi','hali','carsi','halic','kanatlar']){const img=new Image();img.src='art/'+name+'.webp'}
},600),{once:true});
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=ico(b.dataset.icon));
document.querySelectorAll('.emblem').forEach(b=>b.innerHTML=emblem);
if(!stopMotion)for(let i=0;i<(navigator.maxTouchPoints?18:44);i++){
  const mote=document.createElement('i'),r=Math.random()*2+.7;
  mote.style.cssText='width:'+r+'px;height:'+r+'px;left:'+Math.random()*100+'%;top:'+(20+Math.random()*95)+'%;animation-delay:-'+(Math.random()*15)+'s;animation-duration:'+(5+Math.random()*14)+'s';
  $('#embers').append(mote)
}
music(false);save()

