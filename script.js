// ব্যক্তিগত তথ্য এখানে সম্পাদনা করুন
const wedding={
  groom:'খালেদ হাসান',
  bride:'সুমাইয়া বিনতে ওয়াহিদ',
  date:'2027-01-08T12:00:00+06:00',   // YYYY-MM-DDTHH:mm:ss+06:00 (বছর ঠিক করে নিন)
  dateLabel:'৮ জানুয়ারি ২০২৭',
  banglaDate:''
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
  const go=()=>$('#heroPoster').scrollIntoView({behavior:reduce?'auto':'smooth'});
  const hint=$('.seal-hint');hint.textContent='নিমন্ত্রণ পড়া হলে নিচে নামুন ↓';hint.classList.add('go');hint.onclick=go;
  setTimeout(()=>{if(scrollY<80)go();},reduce?0:7000);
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
  lines.forEach(l=>{const b=l.svg.getBoundingClientRect();if(b.bottom<0||b.top>vh*1.1)return;
    const p=clamp((vh*1.05-b.top)/(vh*.4));l.path.style.strokeDashoffset=reduce?0:l.len*(1-p);
    const pt=l.path.getPointAtLength(l.len*p);l.t.setAttribute('x',pt.x);l.t.setAttribute('y',pt.y-6);l.t.style.opacity=p>0&&p<1?1:0;});
}
let tk=false;const req=()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;frame();});}};
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);frame();

/* RSVP via Web3Forms: the letter drops into the mailbox once it is sent */
const GUEST_API='https://script.google.com/macros/s/AKfycbx2Zu9vRj8D2FXl3GFiLsbE900hR7A6YY5bBQxKPNlmPQxpJ7jI44g2uMsBNAV0R-QU0w/exec';   // Google Apps Script web-app URL (Code.gs দেখুন) — খালি থাকলে অতিথি তালিকা বন্ধ থাকবে
if(!GUEST_API)$('#showNameRow').style.display='none';
async function showGuests(rec){
  try{
    await fetch(GUEST_API,{method:'POST',mode:'no-cors',body:JSON.stringify(rec)});
    const list=await (await fetch(GUEST_API)).json();
    if(!Array.isArray(list)||!list.length)return;
    const box=$('#guestList'),ul=box.querySelector('ul');ul.textContent='';
    list.slice(0,5).forEach(g=>{const li=document.createElement('li');li.textContent='✓ '+g.name+(g.events?' — '+g.events:'');ul.appendChild(li);});
    box.hidden=false;box.scrollIntoView({behavior:'smooth',block:'nearest'});
  }catch(err){}
}
const WEB3_KEY='507b3808-dcda-411b-80af-48a1e1a04550';
const pb=$('#postbox'),note=t=>$('#formNote').textContent=t;
pb.querySelector('.mail-letter').addEventListener('animationend',()=>pb.classList.remove('posting'));
$('#rsvpForm').addEventListener('submit',async e=>{e.preventDefault();
 const f=e.currentTarget,d=new FormData(f),evs=d.getAll('events'),btn=f.querySelector('.submit-btn');
 if(d.get('reply').startsWith('জি')&&!evs.length){note('কোন কোন অনুষ্ঠানে আসবেন, অন্তত একটি বেছে নিন।');return;}
 btn.disabled=true;note('পাঠানো হচ্ছে...');
 try{
  const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
   body:JSON.stringify({access_key:WEB3_KEY,subject:`বিয়ের দাওয়াতের উত্তর — ${d.get('name')}`,from_name:'বিয়ের নিমন্ত্রণ',
    'নাম':d.get('name'),'কতজন':d.get('guests'),'উত্তর':d.get('reply'),'অনুষ্ঠান':evs.join(', ')||'—','বার্তা':d.get('wish')||'—',botcheck:d.get('botcheck')?'on':''})});
  const j=await r.json();if(!j.success)throw new Error(j.message);
  pb.classList.remove('posting');void pb.offsetWidth;pb.classList.add('posting');
  note('চিঠি ডাকবাক্সে পড়েছে! আপনার উত্তর আমাদের কাছে পৌঁছে গেছে। জাযাকাল্লাহ।');if(GUEST_API)showGuests({name:d.get('name'),events:evs.join(', '),reply:d.get('reply'),show:!!d.get('showname')});
  f.reset();
 }catch(err){note('দুঃখিত, পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।');}
 btn.disabled=false;});
