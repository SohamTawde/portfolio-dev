// A commuter train crossing the creek. The landscape is painted once per resize.
// Only the train, reflected light, birds and stars need a clock.
(() => {
  const canvas = document.querySelector('#creek');
  const toggle = document.querySelector('#motion');
  const screen = canvas.getContext('2d',{alpha:false});
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = true, time = 0, last = 0, frame;
  let w,h,rail,sunX,sunY,radius,small,seed,sky,front,car,stars,lights;
  const random = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const rnd = n => Math.floor(random()*n);
  const layer = (width=w,height=h) => {
    const surface = document.createElement('canvas');
    surface.width=width; surface.height=height;
    return surface.getContext('2d');
  };
  function box(c,x,y,width,height,color){
    c.fillStyle=color;
    c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(width),Math.ceil(height));
  }
  function disc(c,x,y,r,color){
    c.fillStyle=color;
    for(let i=-r;i<=r;i++){
      const dx=Math.round(Math.sqrt(r*r-i*i));
      c.fillRect(x-dx,y+i,dx*2+1,1);
    }
  }
  function gradient(c,start,end,stops){
    const g=c.createLinearGradient(0,start,0,end);
    stops.forEach(([pos,color])=>g.addColorStop(pos,color));
    return g;
  }
  function line(c,x,y,xx,yy,color){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(xx-x),Math.abs(yy-y))));
    for(let i=0;i<=n;i++) box(c,x+(xx-x)*i/n,y+(yy-y)*i/n,1,1,color);
  }
  function glow(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,'transparent');
    box(c,x-r,y-r,2*r,2*r,g);
  }
  function paint(){
    seed=19798;
    small=canvas.clientWidth<720;
    h=small?500:490;
    w=Math.max(200,Math.round(h*canvas.clientWidth/canvas.clientHeight));
    canvas.width=w; canvas.height=h;
    rail=Math.floor(h*(small ? .81 : .775));
    sunX=Math.floor(w*(small ? .72 : .77));
    sunY=Math.floor(h*(small ? .656 : .49));
    radius=small?30:Math.min(55,Math.round(w*.072));
    sky=layer();front=layer();car=layer(93,20);
    const c=sky;
    const skyColors=[[0,'#101331'],[.35,'#252258'],[.55,'#50418b'],[.72,'#9d608e'],[.86,'#f58e7b'],[1,'#ffd495']];
    if(small) skyColors.splice(1,2,[.50,'#252258'],[.68,'#534389']);
    box(c,0,0,w,rail,gradient(c,0,rail,skyColors));
    glow(c,sunX,sunY+37,radius*5.3,'#ff955ccc');
    glow(c,sunX,sunY,radius*2,'#ffb16ecc');
    stars=Array.from({length:Math.round(w*.24)},()=>[rnd(w),rnd(sunY-28),random()*7,rnd(22)===0]);
    disc(c,sunX,sunY,radius,gradient(c,sunY-radius,sunY+radius,[[0,'#fff6c6'],[.62,'#ffde97'],[1,'#ffb475']]));
    // Thin horizontal banks of peach-lit clouds.
    for(let i=0;i<w/12;i++){
      const x=rnd(w+110)-70, y=sunY-90+rnd(small?146:188);
      if((y<sunY-12 && Math.abs(x-sunX)<radius)||(!small && x<w*.39 && y<rail*.75)) continue;
      const len=8+rnd(100),depth=1+rnd(5);
      const cool=y<sunY-30;
      for(let j=0;j<len;j+=3){
        const v=Math.round((1+Math.sin(j*.32)*.24+random()*.5)*depth*Math.sin(Math.PI*j/len));
        box(c,x+j,y-v,3,v,cool?'#ad81c933':'#fca49c65');
        if(random()<.6) box(c,x+j,y,3,1,cool?'#eea9c52b':'#ffd19565');
      }
      box(c,x+len*.33,y+3,Math.floor(len*.65),1,'#ffcca346');
    }
    for(let k=0;k<2;k++){
      let noise=0;
      for(let i=0;i<w;i++){
        noise=noise*.96+random()*2-1;
        const ht=26+12*Math.cos(i*.033+k*2)+8*Math.cos(i*.084+k)+noise+(k?0:14);
        box(c,i,rail-ht,1,ht+1,k?'#95587c':'#be7281');
      }
    }
    lights=[];
    for(let k=0;k<3;k++){
      const base=['#855079','#4e3b6b','#2a2750'][k];
      for(let x=-14;x<w;x+=3+rnd(12)){
        const dist=Math.abs(x-sunX)/w;
        const cluster=(Math.sin(x*.032+1)+1)*.25+Math.min(1,dist*5);
        const ht=Math.round(8+(k===0?40:k===1?28:14)*cluster*(.2+random()));
        const width=6+rnd(16),top=rail-ht;
        box(c,x,top,width,ht,base);
        box(c,x<sunX?x+width-2:x,top,2,ht,'#f5907833');
        if(rnd(3)===0){
          box(c,x+2,top-3,width*.5,3,base);
          box(c,x+4,top-6,1,5,base);
        }
        for(let u=2;u<width-2;u+=3) for(let v=3;v<ht;v+=4){
          if(rnd(5)!==0) continue;
          box(c,x+u,top+v,1+rnd(2),1,['#ffc08785','#ffcf8ba1','#ffdc8ece'][k]);
        }
        if(k===1 && rnd(4)===0) lights.push([x,random()]);
      }
    }
    // Windows catch the last light on the near towers.
    for(const fraction of [.012,.046,.572,.905,.94,.976]){
      if(small && fraction>.1 && fraction<.9)continue;
      const x=Math.floor(fraction*w);
      const height=(small?34:64)+rnd(small?18:49);
      const y=rail-height;
      box(c,x,y,16,height,'#322853');box(c,x+2,y-3,12,3,'#352855');
      box(c,x+7,y-11,1,10,'#382855');box(c,x+7,y-11,1,1,'#ff9281');
      for(let i=0;i<height-5;i+=4){
        box(c,x+1,y+3+i,14,1,'#594160');
        if(rnd(3)) box(c,x+1+3*rnd(4),y+3+i,2+rnd(4),1,'#ffeaa0');
      }
    }
    box(c,0,rail,w,h-rail,gradient(c,rail,h,[[0,'#79507c'],[.36,'#382f64'],[1,'#10112b']]));
    for(let y=rail;y<h;y++){
      for(let i=0;i<w/6;i++){
        const x=rnd(w),len=1+rnd(14);
        box(c,x,y,len,1,rnd(2)?'#14153836':'#a78ddd26');
      }
      const spread=radius*.6+(y-rail)*.24;
      for(let i=0;i<5;i++)box(c,sunX+(random()+random()-1)*spread-4,y,1+rnd(18),1,'#ffb57e52');
    }
    for(let x=0;x<w;x+=7){
      if(rnd(2))lights.push([x,random()]);
    }
    // Rail deck, piers and overhead lines are a separate, foreground layer.
    const f=front,steel='#171734';
    box(f,0,rail,w,6,steel); box(f,0,rail+2,w,1,'#413257');
    for(let x=-10;x<w;x+=64){
      box(f,x,rail+6,15,3,steel);box(f,x+3,rail+9,9,16,steel);
      box(f,x+2,rail+21,11,4,steel);box(f,x+3,rail+25,9,5,'#1e1b43aa');
      for(let j=0;j<9;j++)box(f,x+rnd(7),rail+29+rnd(14),3+rnd(7),1,'#11162f88');
    }
    for(let x=-22;x<w;x+=107){
      box(f,x,rail-38,2,39,steel);
      box(f,x-4,rail-34,19,1,steel); line(f,x+2,rail-26,x+14,rail-34,steel);
      for(let j=0;j<107;j++)box(f,x+j,rail-37+Math.sin(j/107*Math.PI)*4,1,1,'#332449');
    }
    box(f,0,rail-27,w,1,'#292040');
    for(let x=0;x<w;x+=7)box(f,x,rail-3,1,4,steel);
    box(f,0,rail-3,w,1,'#26213a');
    // Mumbai suburban livery, lit compartments and sliding doors.
    box(car,0,3,91,15,'#352341');box(car,1,1,89,16,'#d3adc2');
    box(car,3,0,85,1,'#ffe0b7');box(car,1,4,89,8,'#362743');
    box(car,1,13,89,4,'#ae3e70');box(car,1,14,89,1,'#ec6681');
    for(let i=0;i<12;i++){
      const x=3+7*i;
      if(i===2 || i===8){
        box(car,x,3,6,14,'#655174');box(car,x+1,4,4,8,'#ffc581');box(car,x+3,3,1,14,'#443455');
      }else{
        box(car,x,5,5,5,rnd(3)?'#ffce85':'#f79b67');
        box(car,x,5,5,1,'#ffe7a4');
        if(rnd(3))box(car,x+1+rnd(3),8,2,2,'#744159');
      }
    }
    for(const x of [6,72])box(car,x,17,13,3,'#14142d');
    // A few silhouetted branches frame the water.
    for(const side of [0,1]){
      let height=38;
      for(let a=0;a<w*.27;a++){
        height=Math.max(0,height+random()*3-1.76);
        const x=side?w-a-1:a;
        box(f,x,h-height,1,height,'#101229');
      }
    }
  }
  function draw(t){
    screen.drawImage(sky.canvas,0,0);
    for(const [x,y,phase,big] of stars){
      screen.globalAlpha=.55+.35*Math.sin(phase+t*.9);
      box(screen,x,y,1,1,'#fff9e5');
      if(big){
        box(screen,x-1,y,3,1,'#ffead6');
        box(screen,x,y-2,1,5,'#ffead6');
      }
    }
    screen.globalAlpha=1;
    for(const [x,phase] of lights){
      for(let j=0;j<5;j++){
        const y=rail+7+(phase*93+j*7)%62;
        box(screen,x+Math.sin(t*2+phase*18+j)*2,y,2+phase*3,1,'#ffd89068');
      }
    }
    for(let j=0;j<34;j++){
      box(screen,sunX+Math.sin(j*37)*radius*.46+Math.sin(t+j)*5,rail+4+j*2.3,4+j%10,1,'#ffcb9394');
    }
    for(let i=0;i<5;i++){
      const x=Math.floor((sunX+w*.085+i*10-t*4+w*10)%w);
      const y=Math.floor(sunY-radius-14-7*Math.sin(i*1.36)+3*Math.sin(t*.4+i));
      const lift=Math.round(1.7*Math.sin(i+t*4));
      for(const d of [-1,1])line(screen,x,y,x+3*d,y-lift,'#38294f');
    }
    const length=93*6;
    const head=Math.floor((w*.735+t*31)%(w+length+30));
    for(let i=1;i<=6;i++){
      const x=head-i*93;
      if(x>w||x< -93)continue;
      screen.drawImage(car.canvas,x,rail-20);
      box(screen,x+6,rail-21,18,1,'#655071');
      if(i%2===0){
        line(screen,x+29,rail-20,x+36,rail-24,'#292040');
        line(screen,x+36,rail-24,x+30,rail-27,'#292040');
      }
    }
    box(screen,head-6,rail-18,6,14,'#f5a64c');box(screen,head-4,rail-16,4,6,'#3b2d4b');
    box(screen,head-1,rail-8,2,2,'#fffadd');glow(screen,head,rail-7,12,'#ffe18caa');
    screen.drawImage(front.canvas,0,0);
  }
  function tick(stamp){
    if(stamp-last>=40){
      if(last) time+=Math.min(.09,(stamp-last)/1000);
      last=stamp;draw(time);
    }
    frame=requestAnimationFrame(tick);
  }
  function update(){
    cancelAnimationFrame(frame);last=0;
    toggle.setAttribute('aria-label',paused?'Play scene':'Pause scene');
    toggle.title=toggle.getAttribute('aria-label');
    toggle.classList.toggle('paused',paused);
    if(visible && !paused && !document.hidden)frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(()=>{paint();draw(time)}).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas);
  document.addEventListener('visibilitychange',update);
  motion.addEventListener('change',()=>{paused=motion.matches;update()});
  toggle.onclick=()=>{paused=!paused;update()};
  paint();draw(0);update();
})();
