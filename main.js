const titles=['Film production','AI & VFX','Branding','Marketing','Web & support','Photography'],reduce=matchMedia('(prefers-reduced-motion: reduce)'),bars=document.querySelector('nav'),slides=[...document.querySelectorAll('section')];

function allowContact(show){
 ending.hidden=!show;document.documentElement.classList.toggle('vertical',show)
}
function enquire(i){
 if(busy)return;
 allowContact(true);service.selectedIndex=i;contact.focus({preventScroll:true});
 contact.scrollIntoView({behavior:reduce.matches?'instant':'smooth'})
}
toTop.onclick=()=>{
 window.scrollTo({top:0,behavior:'instant'});track.style.transform=position(0);selectSlide(0);
 document.querySelector('header button').focus({preventScroll:true})
}
function briefText(){
 return ['NOVAVOX / '+service.value,clientName.value.trim(),clientEmail.value.trim(),phone.value.trim(),' ',notes.value.trim()].filter(Boolean).join('\n')
}
brief.onsubmit=e=>{
 e.preventDefault();
 if(!notes.value.trim()||!clientName.value.trim()){notice.textContent='Please enter your name and a short project brief.';return}
 notice.textContent='Send the draft in your email app. If it did not open, copy the brief and email novavoxofficial@gmail.com.'
 location.href='mailto:novavoxofficial@gmail.com?subject='+encodeURIComponent('Project enquiry - '+service.value)+'&body='+encodeURIComponent(briefText())
}
copyBrief.onclick=async()=>{
 try{await navigator.clipboard.writeText(briefText());notice.textContent='Brief copied. Paste it into an email to novavoxofficial@gmail.com.'}
 catch{fallback.hidden=false;fallback.value=briefText();fallback.select();notice.textContent='Copy the selected text below.'}
}

let index=0,anim=0,ac;
titles.forEach((t,i)=>{
 let b=document.createElement('button');b.textContent=t;b.onclick=()=>{menu.close();go(i)};menu.append(b);
 let n=document.createElement('button');n.ariaLabel=t;n.title=t;n.onclick=()=>go(i);bars.append(n);service.add(new Option(t,t))
});
download.onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([briefText()],{type:'text/plain'}));a.download='NOVAVOX-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
function shutter(){if(!ac||ac.state!=='running')return;let b=ac.createBuffer(1,ac.sampleRate*.17,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++){let t=i/ac.sampleRate;a[i]=(Math.random()-.5)*(.6*Math.exp(-80*t)+(t>.075?.4*Math.exp(-50*(t-.075)):0))}let src=ac.createBufferSource();src.buffer=b;src.connect(ac.destination);src.start()}

let busy=false,queued=null,serial=0;
const moveMS=1660;
const position=i=>'translate3d('+(-100*i)+'%,0,0)';
function selectSlide(i){
 index=i;
 count.textContent='0'+(i+1)+' / 06';chapter.textContent=titles[i];
 prev.disabled=i===0;next.disabled=false;next.innerHTML=i===5?'&#8595;':'&#8594;';next.setAttribute('aria-label',i===5?'Scroll to contact':'Next service');allowContact(i===5);
 slides.forEach((slide,n)=>{
  slide.inert=n!==i;
  const button=bars.children[n];button.classList.toggle('active',n===i);
  if(n===i)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current')
 });
 service.selectedIndex=i;
}
const compact=matchMedia('(orientation:portrait), (max-height:560px), (max-width:760px)');
function chooseFilm(){
 const mode=compact.matches?'phone':'wide';
 if(rig.dataset.mode===mode)return;
 rig.dataset.mode=mode;
 rig.src=mode==='phone'?'mobile.mp4':'jib.mp4';
 rig.preload='auto';rig.load()
}
compact.addEventListener('change',()=>{if(!busy&&rig.src)chooseFilm()});
function unlock(){
 if(rig.src)chooseFilm();
 busy=false;stage.classList.remove('moving');
 const to=queued;queued=null;
 if(to!==null&&to!==index)requestAnimationFrame(()=>go(to))
}
function resetVideo(){
 stage.classList.remove('film-active');rig.pause();rig.onended=null;rig.className='';rig.style.cssText='';
 rig.playbackRate=1;
}
function stopIntro(){
 if(!anim)return;
 serial++;clearTimeout(anim);anim=0;intro.hidden=true;intro.classList.remove('reveal');
 stage.classList.remove('opening');resetVideo();unlock()
}
async function play(){
 if(busy)return;
 const active=navigator.userActivation?.isActive;
 if(navigator.connection?.saveData&&!active)return;
 if(active)try{ac??=new AudioContext();ac.resume().catch(()=>{})}catch{}
 busy=true;let id=++serial;
 intro.hidden=false;stage.classList.add('opening');
 chooseFilm();
 rig.currentTime=0;
 anim=setTimeout(async()=>{
  shutter();anim=setTimeout(stopIntro,1200);
  try{await rig.play()}catch{if(id===serial)stopIntro();return}
  if(id!==serial)return;
  clearTimeout(anim);anim=setTimeout(stopIntro,3600);
  rig.onended=stopIntro;rig.className='running';stage.classList.add('film-active');intro.classList.add('reveal')
 },650)
}
async function go(to){
 if(scrollY>0)return;
 to=Math.min(5,Math.max(0,to));
 if(busy){queued=to;return}
 if(to===index)return;
 if(reduce.matches){track.style.transform=position(to);selectSlide(to);return}
 busy=true;const id=++serial,from=index;
 stage.classList.add('moving');
 const hasFilm=rig.readyState>=2&&!rig.error;
 if(hasFilm){
  rig.currentTime=0;rig.playbackRate=rig.duration*1000/moveMS;
  await Promise.race([rig.play().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,160))])
 }
 if(id!==serial)return;
 const movingFilm=hasFilm&&!rig.paused;
 const duration=movingFilm?moveMS:680;
 if(movingFilm)stage.classList.add('film-active');
 const arc=movingFilm?transitionShot(Math.sign(to-from),duration):null;
 const travel=track.animate([{transform:position(from)},{transform:position(to)}],{duration,easing:'cubic-bezier(.65,0,.25,1)',fill:'both'});
 await travel.finished.catch(()=>{});
 if(id!==serial)return;
 track.style.transform=position(to);travel.cancel();arc?.cancel();resetVideo();selectSlide(to);unlock()
}
const dialogOpen=()=>document.querySelector('dialog[open]');
let lastWheel=0,total=0,wheelLock=false;
addEventListener('wheel',e=>{
 if(dialogOpen()||e.ctrlKey||scrollY>0||(!busy&&!ending.hidden&&e.deltaY>0))return;
 e.preventDefault();
 const now=performance.now(),delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
 if(now-lastWheel>155){wheelLock=false;total=0}
 lastWheel=now;
 if(busy||wheelLock)return;
 total+=delta*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
 if(Math.abs(total)>=26){wheelLock=true;go(index+Math.sign(total))}
},{passive:false});
addEventListener('keydown',e=>{
 if(dialogOpen()||scrollY>0||ending.contains(e.target)||(!ending.hidden&&['ArrowDown','PageDown'].includes(e.key)))return;
 if(e.key==='Escape'){stopIntro();return}
 const step={ArrowLeft:-1,ArrowUp:-1,PageUp:-1,ArrowRight:1,ArrowDown:1,PageDown:1}[e.key];
 if(step){e.preventDefault();if(!busy&&!e.repeat)go(index+step)}
});
let touch=null;
stage.addEventListener('touchstart',e=>{
 touch=scrollY>0||busy||e.touches.length!==1?null:e.touches[0]
},{passive:true});
stage.addEventListener('touchmove',e=>{
 if(!touch||busy||ending.hidden||scrollY>0||e.touches.length!==1)return;
 const dy=e.touches[0].clientY-touch.clientY,dx=e.touches[0].clientX-touch.clientX;
 if(dy>4&&dy>Math.abs(dx)&&e.cancelable)e.preventDefault()
},{passive:false});
stage.addEventListener('touchcancel',()=>touch=null);
stage.addEventListener('touchend',e=>{
 if(!touch||busy||scrollY>0||e.touches.length)return;
 const end=e.changedTouches[0],dx=touch.clientX-end.clientX,dy=touch.clientY-end.clientY;
 touch=null;const delta=Math.abs(dx)>Math.abs(dy)?dx:dy;
 if(!ending.hidden&&delta===dy&&dy>0)return; if(Math.abs(delta)>36){e.preventDefault();go(index+Math.sign(delta))}
},{passive:false});
selectSlide(0);if(!reduce.matches)play()
