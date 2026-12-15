// ব্যক্তিগত তথ্য এখানে সম্পাদনা করুন
const wedding={
  groom:'খালেদ হাসান',
  bride:'সুমাইয়া বিনতে ওয়াহিদ',
  date:'2027-01-08T12:00:00+06:00',   // YYYY-MM-DDTHH:mm:ss+06:00 (বছর ঠিক করে নিন)
  dateLabel:'৮ জানুয়ারি ২০২৭',
  banglaDate:'',                       // চাইলে বাংলা তারিখ লিখুন
  whatsapp:'+8801641178789'                          // 8801XXXXXXXXX
};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

document.title=`${wedding.groom} ও ${wedding.bride} — আমাদের শুভ বিবাহ`;
$$('.bride-name').forEach(el=>el.textContent=wedding.bride);

/* Countdown */
const bn=n=>Number(n).toLocaleString('bn-BD',{minimumIntegerDigits:2,useGrouping:false});
const timer=$('#timer');
if(wedding.date){const target=new Date(wedding.date);
 const tick=()=>{const ms=target-Date.now();
  if(ms<=0){timer.innerHTML='<div class="timer-finished">আলহামদুলিল্লাহ</div>';$('#timerNote').textContent='আমাদের নতুন পথচলা শুরু হয়েছে';return;}
  const v=[Math.floor(ms/864e5),Math.floor(ms/36e5)%24,Math.floor(ms/6e4)%60,Math.floor(ms/1e3)%60];
  timer.querySelectorAll('b').forEach((e,i)=>e.textContent=bn(v[i]));};
 tick();setInterval(tick,1000);}

/* Seal → envelope folds open → hearts → scroll to invitation */
$('#openInvite').addEventListener('click',()=>{
  $('#env').classList.add('opened');
  if(!reduce)for(let i=0;i<16;i++){const h=document.createElement('i');h.className='burst';h.textContent='♥';
    h.style.left=(35+Math.random()*30)+'vw';h.style.setProperty('--dx',(Math.random()*160-80)+'px');h.style.animationDelay=(Math.random()*.8)+'s';
    document.body.appendChild(h);setTimeout(()=>h.remove(),3200);}
  setTimeout(()=>$('#heroPoster').scrollIntoView({behavior:reduce?'auto':'smooth'}),reduce?0:2300);
});
$('#soundToggle').addEventListener('click',e=>{e.currentTarget.textContent=e.currentTarget.textContent==='♫'?'♪':'♫';});

/* Calendar files */
$$('[data-ics]').forEach(b=>b.addEventListener('click',()=>{
  const [t,s,e,loc]=b.dataset.ics.split('|');
  const txt=['BEGIN:VCALENDAR','VERSION:2.0','BEGIN:VEVENT','UID:'+s+'@wedding','DTSTAMP:'+s,'DTSTART:'+s,'DTEND:'+e,
   `SUMMARY:${wedding.groom} ও ${wedding.bride} — ${t}`,'LOCATION:'+loc.replace(/,/g,'\\,'),'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download=t+'.ics';a.click();URL.revokeObjectURL(a.href);}));

/* Reveal */
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('visible');io.unobserve(en.target);}}),{threshold:.1});
$$('.section,.event-block').forEach(el=>{el.classList.add('reveal');io.observe(el);});

/* Hearts run along the ECG/wave lines as you scroll */
const lines=$$('.ecg-divider svg,.wave-divider svg').map(svg=>{
  const path=svg.querySelector('path'),len=path.getTotalLength();
  path.style.strokeDasharray=len;path.style.strokeDashoffset=len;
  const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('class','runheart');t.setAttribute('text-anchor','middle');t.textContent='♥';svg.appendChild(t);
  return {svg,path,len,t};
});
function frame(){
  const vh=innerHeight;
  lines.forEach(l=>{const b=l.svg.getBoundingClientRect();if(b.bottom<0||b.top>vh)return;
    const p=clamp((vh-b.top)/(vh*.8));l.path.style.strokeDashoffset=reduce?0:l.len*(1-p);
    const pt=l.path.getPointAtLength(l.len*p);l.t.setAttribute('x',pt.x);l.t.setAttribute('y',pt.y-6);l.t.style.opacity=p>0&&p<1?1:0;});
}
let tk=false;const req=()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;frame();});}};
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);frame();

/* RSVP: the letter drops into the mailbox, then opens WhatsApp */
const pb=$('#postbox');pb.querySelector('.mail-letter').addEventListener('animationend',()=>pb.classList.remove('posting'));
$('#rsvpForm').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget);
 const msg=`বিয়ের দাওয়াতের উত্তর\nনাম: ${d.get('name')}\nঅতিথি: ${d.get('guests')}\nউত্তর: ${d.get('reply')}\nবার্তা: ${d.get('wish')||'—'}`;
 pb.classList.remove('posting');void pb.offsetWidth;pb.classList.add('posting');
 if(wedding.whatsapp){window.open(`https://wa.me/${wedding.whatsapp}?text=${encodeURIComponent(msg)}`,'_blank','noopener');$('#formNote').textContent='চিঠি ডাকবাক্সে পড়েছে! WhatsApp-এ পাঠিয়ে দিন।';}
 else{$('#formNote').textContent='WhatsApp নম্বর script.js ফাইলে যোগ করুন।';if(navigator.clipboard)navigator.clipboard.writeText(msg).catch(()=>{});}});
