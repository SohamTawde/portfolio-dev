const $=selector=>document.querySelector(selector);
const menu=$('#menu');
function openMenu(value){
  $('#nav').classList.toggle('open',value);
  menu.setAttribute('aria-expanded',String(value));
}
menu.onclick=()=>openMenu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')){openMenu(false);menu.focus()}
});
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
function localTime(){ $('#clock').textContent=clock.format(new Date())+' IST'; }
localTime();
setInterval(localTime,15000);

const dialog=$('dialog');
const preview=$('#preview');
for(const button of document.querySelectorAll('.stage')){
  button.onclick=()=>{
    $('#preview-title').textContent=button.dataset.project;
    const images=[...button.querySelectorAll('img')].map(img=>img.cloneNode());
    if(button.closest('.flow')){
      images[0].src='assets/workflow.gif';
      images[0].alt='Sample workflow showing the preview, moving receipt PDFs, and undoing those moves';
    }else if(button.closest('.eats')){
      images[0].src='assets/urban-service.gif';
      images[0].alt='Urban Eats owner dashboard, restaurant floor plan and waiter terminal';
    }
    images.forEach(img=>img.loading='eager');
    preview.replaceChildren(...images);
    dialog.showModal();
  };
}
$('dialog button').onclick=()=>dialog.close();
dialog.onclick=event=>{
  const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
};
dialog.onclose=()=>preview.replaceChildren();

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    reveal.unobserve(entry.target);
    if(!reduce.matches) entry.target.animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'translateY(0)'}],{duration:640,easing:'cubic-bezier(.16,.8,.23,1)'});
  }
},{threshold:.08});
document.querySelectorAll('.project,.about,.activity,.links').forEach(item=>reveal.observe(item));

// Count only public calendar totals. Nothing here requires a token or a live API.
if(typeof calendar!=='undefined'){
  const grid=$('.calendar');
  const days=calendar.counts;
  const date=i=>new Date(Date.parse(calendar.start+'T00:00:00Z')+i*86400000)
    .toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  $('#range').textContent=date(0)+' – '+date(days.length-1);
  $('#total').textContent=days.reduce((total,n)=>total+n,0)+' contributions';
  const baseline=days.filter(n=>n>0).length+' active days';
  let index=days.length-1;
  function inspect(day){
    grid.children[index]?.classList.remove('active');
    if(day===null){$('#day').textContent=baseline;return}
    index=Math.max(0,Math.min(day,days.length-1));
    grid.children[index].classList.add('active');
    $('#day').textContent=grid.children[index].title;
  }
  days.forEach((n,i)=>{
    const cell=document.createElement('i');
    cell.className='l'+(n>=8?4:n>=4?3:n>=2?2:n?1:0);
    cell.title=date(i)+' · '+n+(n===1?' contribution':' contributions');
    cell.onpointerenter=()=>inspect(i);
    cell.onclick=()=>inspect(i);
    grid.append(cell);
  });
  grid.onpointerleave=grid.onblur=()=>inspect(null);
  grid.onfocus=()=>inspect(index);
  grid.onkeydown=e=>{
    if(e.key==='Home'||e.key==='End'){e.preventDefault();inspect(e.key==='Home'?0:days.length-1);return}
    const step={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key];
    if(step){e.preventDefault();inspect(index+step)}
  };
  inspect(null);
  $('.activity').hidden=false;
}
