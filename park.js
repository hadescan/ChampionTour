(()=>{
  const park=document.createElement('dialog');
  park.id='tourPark';
  park.innerHTML='<div><canvas width="1024" height="1536"></canvas><output aria-live="polite"></output><aside></aside></div><nav><button>Akademiler</button><button>Oyuna dön</button></nav>';
  document.body.append(park);
  const canvas=park.querySelector('canvas'),ctx=canvas.getContext('2d'),label=park.querySelector('output'),pins=park.querySelector('aside');
  const [details,exit]=park.querySelectorAll('button');
  const areas=[
    ['Futbol',5,'M194 669L328 469L437 438L457 485L732 542L742 618L606 795L335 751Z'],
    ['İdare merkezi',5,'M546 241L603 49L872 0L1024 44L1024 281L873 313L703 379Z'],
    ['Tenis',4,'M0 656L195 654L329 764L212 877L0 833Z'],
    ['Golf',3,'M0 262L343 310L326 440L0 502Z'],
    ['Binicilik',4,'M43 187L175 68L300 7L565 5L584 139L339 287L104 284Z'],
    ['Atıcılık',3,'M0 509L101 464L254 462L267 560L137 641L0 602Z'],
    ['Mini futbol',5,'M408 1108L449 1036L568 986L838 1085L850 1126L731 1239L565 1197Z'],
    ['Basketbol',5,'M716 699L835 540L1010 566L979 678L913 737Z'],
    ['Hentbol',4,'M620 826L747 719L957 735L960 817L881 901Z'],
    ['Yüzme',5,'M667 458L735 338L909 308L1024 350L1024 502L850 547Z'],
    ['Voleybol',4,'M0 893L162 860L306 897L360 1016L180 1062L0 1014Z'],
    ['Boks',4,'M294 916L398 771L607 792L618 901L477 985Z'],
    ['Masa tenisi',3,'M578 963L699 855L958 910L940 1019L819 1054Z'],
    ['Bisiklet',4,'M0 1042L251 1053L450 1148L418 1300L181 1406L0 1362Z']
  ].map(([name,total,d],i)=>{
    const pts=d.match(/\d+/g).map(Number),a=pts.filter((_,j)=>!(j%2)),b=pts.filter((_,j)=>j%2);
    const l=Math.min(...a),r=Math.max(...a),t=Math.min(...b),h=Math.max(...b);
    return {name,total,path:new Path2D(d),l,r,x:(l+r)/2,y:(t+h)/2,sport:+(i>=7)};
  });
  const W=window.ChampionTour.world;
  const next=document.createElement('button');
  park.querySelector('nav').prepend(next);
  next.onclick=W.advance;
  const menuBox=document.createElement('dialog');
  menuBox.id='sportsList';
  menuBox.innerHTML='<h2>Şampiyonluk Turu</h2><section></section><footer><button>Kayıt aktar</button><button>Harita</button></footer>';
  document.body.append(menuBox);
  const [transfer,close]=menuBox.querySelectorAll('button');
  transfer.onclick=()=>document.getElementById('transfer').click();
  close.onclick=()=>menuBox.close();
  if(W.chapter===1){
    const gym=document.createElement('button');gym.textContent='Serbest atış';gym.onclick=()=>window.ChampionTour.openBasketGym();close.before(gym);
  }
  const preview=document.createElement('dialog');
  preview.id='sportPreview';
  preview.innerHTML='<article></article><button>Geri dön</button>';
  preview.querySelector('button').onclick=()=>preview.close();
  document.body.append(preview);
  function route(){
    const section=menuBox.querySelector('section');section.replaceChildren();
    W.list.forEach(([id,name],i)=>{
      const line=document.createElement('button');line.onclick=()=>{preview.showModal();W.preview(i,preview.querySelector('article'))};line.className=i===W.chapter?'active':'';
      line.textContent=(i<W.chapter?'✓ ':i===W.chapter?'▶ ':'')+name;
      const range=document.createElement('span');range.textContent=(30*i+1)+' – '+(30*i+30);
      line.append(range);section.append(line);
    });
    menuBox.showModal();
  }
  let images,frame,token=0,back;
  function cancel(){token++;cancelAnimationFrame(frame)}
  function draw(active,z=0,p=1){
    const k=1+z*(Math.min(3.4,950/(active.r-active.l))-1);
    const offset=(size,v)=>Math.max(size*(1-k),Math.min(0,size/2-k*(size/2+(v-size/2)*z)));
    ctx.setTransform(k,0,0,k,offset(1024,active.x),offset(1536,active.y));
    ctx.drawImage(images[1],0,0);
    for(const a of areas){
      const playing=a===active&&p<1;
      const pos=a.r-(a.r-a.l)*a.done/a.total*(playing?p:1);
      if(pos<=a.l)continue;
      ctx.save();ctx.clip(a.path);ctx.save();ctx.beginPath();ctx.rect(0,0,pos,1536);ctx.clip();
      if(playing)ctx.filter='grayscale(1)';
      ctx.drawImage(images[0],0,0);ctx.restore();
      if(playing&&p>0){
        const g=ctx.createLinearGradient(pos-12,0,pos+12,0);
        g.addColorStop(0,'#ffde7600');g.addColorStop(.5,'#fffde1');g.addColorStop(1,'#ffde7600');
        ctx.fillStyle=g;ctx.fillRect(pos-12,0,24,1536);
      }
      ctx.restore();
    }
  }
  function play(a){
    cancel();pins.hidden=true;details.textContent='Atla';next.hidden=true;
    const start=performance.now(),ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
    function tick(now){
      const t=(now-start)/1000;
      if(t>=8.6)return idle();
      draw(a,ease((t-.6)/1.45)-ease((t-7.1)/1.45),ease((t-2.2)/4));
      label.textContent=a.name+' · '+a.done+'/'+a.total+(t<2.2?'':t<6.2?' yenileniyor…':' yenilendi!');
      for(let i=0;i<55;i++){
        const u=(t-5.85-i%8*.05)/1.15;if(u<0||u>1)continue;
        ctx.save();ctx.translate(a.x+Math.cos(i*2.4)*140*u,a.y+Math.sin(i*2.4)*75*u-155*u+125*u*u);
        ctx.rotate(i+6*u);ctx.globalAlpha=Math.sin(u*Math.PI);ctx.fillStyle=['#fff8c2','#16efd2','#ffbd4a'][i%3];ctx.fillRect(-2,-4,4,8);ctx.restore();
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function idle(){
    cancel();draw(areas[0]);pins.hidden=false;details.textContent='Akademiler';
    label.textContent=W.name+' · Seviye '+(W.offset+W.level)+'/390';next.hidden=W.level<30||W.chapter===12;
  }
  details.onclick=()=>{if(details.textContent==='Atla')idle();else route()};
  exit.onclick=()=>{cancel();park.close()};
  park.oncancel=cancel;
  window.openTourPark=async(state,hoops,auto,menu)=>{
    back=menu;cancel();const id=token;
    W.level=state.appliedLevel;
    next.hidden=true;next.textContent=(W.list[W.chapter+1]?.[1]||'')+' ›';
    let latest;
    pins.replaceChildren();pins.hidden=true;details.textContent='Akademiler';label.textContent='Kampüs açılıyor…';
    park.showModal();
    for(const a of areas){
      const i=a.name==='İdare merkezi'?-1:W.list.findIndex(v=>v[1]===a.name);
      a.total=i<0?13:29;
      a.done=i<0?W.chapter+Number(W.level===30):i<W.chapter?29:i===W.chapter?W.level-1:0;
      if(i===W.chapter&&a.done)latest=a;
      const pin=document.createElement('button');
      pin.style.left=a.x/10.24+'%';pin.style.top=a.y/15.36+'%';
      pin.textContent=(a.done?'▶ ':'')+a.name;
      pin.onclick=()=>{if(a.done)play(a);else label.textContent=a.name+' · Sv. '+(i<0?30:i*30+2)};
      pins.append(pin);
    }
    if(!images)images=['park-before.png','park-after.png'].map(src=>{const img=new Image();img.src=src;return img});
    try{await Promise.all(images.map(img=>img.decode()))}catch{if(id===token){images=null;label.textContent='Harita yüklenemedi'}return}
    if(id!==token)return;
    if(auto&&latest)play(latest);else idle();
  };
})();
