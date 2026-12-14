const lines={
  share:'M12 3v12M7 8l5-5 5 5M6 10H4v11h16V10h-2',
  arrow:'M3 12h17m-7-7 7 7-7 7',
  right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6', close:'m6 6 12 12M6 18 18 6',
  bars:'M3 6h18M3 12h18M3 18h18',
  mute:'M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6-6 6',
  volume:'M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  map:'m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5M4 15v5h5',
  shrink:'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',
  game:'M9 6h6c4-1 5.5.8 6.5 6.5s.4 8-3 5.8L15.5 15h-7l-3 3.3c-3.4 2.2-4-1-3-5.8S5 5 9 6ZM6 11h4m-2-2v4m7-1h.3m2-2h.3',
  seal:'M12 1.5 15 4h4l.9 4L22 11l-2 3-.5 3.5-4 .5-3.5 3-3.5-3-4-.5L4 14l-2-3 2.1-3L5 4h4zM16.5 11a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z',
  check:'m4 12 5 5L20 6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  home:'m2 11 10-9 10 9M5 9v12h14V9m-9 12v-8h4v8',
  eye:'M1 12q11-16 22 0Q12 28 1 12Zm14 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  door:'M3 21h18M6 21V9q0-4 6-7 6 3 6 7v12M9 21V10q0-3 3-4 3 1 3 4v11',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14m0 3h.1'
};
export const ico = name=>'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+lines[name]+'"/></svg>';
export const emblem='<svg viewBox="-52 -52 104 104" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">'+
Array.from({length:8},(_,i)=>'<g transform="rotate('+i*45+')"><path d="M0-49C-3-40-18-36-12-23L0-6 12-23C18-36 3-40 0-49ZM0-36Q-9-28 0-17Q9-28 0-36Z"/><path d="M0-45V-35M-12-29L-17-38-25-29" stroke-width="1.55"/><circle cx="0" cy="-48" r="2" fill="currentColor"/></g>').join('')+
'<circle r="10" fill="#13222a"/><path fill="currentColor" d="m0-6 2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></svg>';

// A quiet, procedurally played plucked-string motif with sympathetic harmonics.
let ac,main,delay,t=0,beat=0,playing=false;
function note(f,vol,duration,at=ac?.currentTime||0) {
  if(!ac||!playing)return;
  for(const [h,v] of [[1,1],[2,.23],[3,.085],[4.002,.03]]) {
    const o=ac.createOscillator(),g=ac.createGain();
    o.frequency.value=f*h;
    g.gain.setValueAtTime(.0001,at);
    g.gain.exponentialRampToValueAtTime(vol*v,at+.018);
    g.gain.exponentialRampToValueAtTime(.0001,at+duration/(1+.3*h));
    o.connect(g);g.connect(main);o.start(at);o.stop(at+duration+.1);
  }
}
export function sound(enable) {
  if(!window.AudioContext)return false;
  if(!ac){
    ac=new AudioContext();main=ac.createGain();main.connect(ac.destination);
    delay=ac.createDelay();delay.delayTime.value=.37;
    const feedback=ac.createGain();feedback.gain.value=.27;
    main.connect(delay);delay.connect(feedback);feedback.connect(delay);feedback.connect(ac.destination);
    const tune=[0,7,8,7,5,,4,1,0,,,7,12,8,7,,5,4,5,7,8,,7,5,4,1,0,1,4,,0,, 12,,10,8,7,5,4,,5,7,8,7,5,,4,1,0,7,5,4,1,,4,5,4,1,0,,,1,0,];
    setInterval(()=>{
      if(!playing || document.hidden || ac.state!=='running')return;
      if(t<ac.currentTime)t=ac.currentTime+.05;
      while(t<ac.currentTime+.4){
        if(beat%8===0)note(beat%32===16?98:73.416,.062,4,t);
        if(tune[beat]!=null)note(293.665*2**(tune[beat]/12),beat%4?.033:.043,2.7,t);
        beat=(beat+1)%tune.length;t+=.49;
      }
    },160);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)ac.suspend();else if(playing)ac.resume()});
  }
  playing=enable;
  if(enable)ac.resume().catch(()=>{});
  main.gain.setTargetAtTime(enable?.72:0,ac.currentTime,.09);
  return playing;
}
export function chime(win=false){
  if(!ac||!playing)return;
  (win?[293.66,369.99,440,587.33,880]:[440,587.33]).forEach((f,i)=>note(f,.043,1.65,ac.currentTime+.14*i))
}

export function swingSound(opening){
  if(!ac||!playing||ac.state!=='running')return;
  const now=ac.currentTime,len=Math.floor(ac.sampleRate*1.35);
  const buf=ac.createBuffer(1,len,ac.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<len;i++)data[i]=Math.random()*2-1;
  const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  filter.type='lowpass';filter.frequency.value=315;
  source.buffer=buf;source.connect(filter);filter.connect(gain);gain.connect(main);
  gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(.21,now+.12);
  gain.gain.exponentialRampToValueAtTime(.001,now+1.31);source.start(now);
  note(opening?87:73,.064,.63,now+.05);note(55,.058,.78,now+1.16);
  if(opening){note(587.33,.023,2,now+.73);note(880,.019,2.2,now+1.06)}
}

