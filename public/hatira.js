// Vektör çizimleri doğrudan ziyaretçinin tarayıcısında oluşturulur.
export function drawTicket(canvas,name,names){
  canvas.width=1600;canvas.height=1010;
  const c=canvas.getContext('2d'), tau=2*Math.PI;
  const gold=c.createLinearGradient(0,0,1600,660);
  ['#ab722e','#ffdd91','#bf8242','#ffe5a0','#bc863e'].forEach((v,i)=>gold.addColorStop(i/4,v));
  const bg=c.createRadialGradient(800,370,70,800,380,970);
  bg.addColorStop(0,'#17383a');bg.addColorStop(1,'#071721');
  c.fillStyle=bg;c.fillRect(0,0,1600,1010);
  c.strokeStyle=gold;
  function line(x,y,a,b,width=2){
    c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
  }
  function seal(x,y,r,n){
    c.save();c.translate(x,y);
    for(let j=0;j<2*n;j++){
      c.rotate(tau/(2*n));
      c.lineWidth=r/45;c.beginPath();c.moveTo(0,0);
      c.quadraticCurveTo(r*.34,-r*.45,0,-r);
      c.quadraticCurveTo(-r*.34,-r*.45,0,0);c.stroke();
      c.lineWidth=1.8;c.beginPath();c.moveTo(0,-r*.39);c.lineTo(r*.16,-r*.83);
      c.lineTo(0,-r*.95);c.lineTo(-r*.16,-r*.83);c.closePath();c.stroke()
    }
    for(let radius of [r*.29,r*.35,r*1.09,r*1.14]){
      c.lineWidth=2;c.beginPath();c.arc(0,0,radius,0,tau);c.stroke();
    }
    c.restore()
  }
  function type(str,y,font,color='#fbefd6',x=800,max=1300){
    c.textAlign='center';c.fillStyle=color;c.font=font;c.fillText(str,x,y,max)
  }
  c.save();c.globalAlpha=.12;
  for(let x=0;x<=1600;x+=100)for(let y=0;y<=1100;y+=100)if(x<290||x>1310)seal(x,y,43,8);
  c.restore();
  for(let d of [28,36,56]){
    c.lineWidth=d===36?5:1.8;c.strokeRect(d,d,1600-2*d,1010-2*d)
  }
  for(let x of [94,1506])for(let y of [94,916])seal(x,y,47,8);
  seal(800,144,61,8);line(270,144,678,144);line(922,144,1330,144);
  type('H A N E D A N     •     O S M A N L I   P A D İ Ş A H L A R I   M Ü Z E S İ',274,'700 26px Man',gold);
  type('Müzenin Hâfızı',402,'600 117px Corm',gold);
  type(name.trim()||'Müze Ziyaretçisi',522,'italic 500 87px Corm');
  line(360,555,1240,555,1);
  type('Osman Gazi’den Vahdeddin’e 36 portreyi inceleyerek altı salonun mührünü kazandı.',620,'500 28px Man');
  names.forEach((title,i)=>{
    const x=250+i*220;
    seal(x,754,63,5+i);
    type(title,876,'600 33px Corm',gold,x,208)
  });
  type('1 2 9 9     ◆     1 9 2 2',938,'700 20px Man',gold)
}
