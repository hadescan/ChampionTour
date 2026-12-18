(() => {
  const $ = id => document.getElementById(id);
  const tour = window.ChampionTour, key = 'championTour.hoops.v1';
  const gym = $('basketGym'), panel = $('hoops'), grid = $('hGrid');
  const names = [
    ['Sokak topu','Antrenman topu','Lig topu','Maç topu','Yıldız topu','Final topu'],
    ['Antrenman yeleği','Çaylak forması','Takım forması','Kaptan forması','Yıldız forması','MVP forması'],
    ['Bronz madalya','Bronz kupa','Gümüş kupa','Altın kupa']
  ];
  const colors = [['#b35c36','#ff8019','#1987ca','#eb384d','#8545ce','#ffbb16'],
    ['#40bca7','#368ce0','#e14b39','#15406d','#7944c7','#f5b326']];
  const zones = ['Parke','Potalar','Tribün','Aydınlatma','Kulüp binası'];
  const makers = [0,2,5];
  const valid = id => Number.isInteger(id) && !!names[Math.floor(id/10)]?.[id%10];
  function fresh(){
    const cells = Array(36).fill(null);
    cells[6]=cells[7]=0; cells[8]=10; cells[11]=20;
    return {cells,done:0,orders:[0,1,2],energy:60,at:Date.now(),coins:0};
  }
  function load(){
    try {
      const s=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(s.cells)&&s.cells.length===36&&s.cells.every(x=>x===null||valid(x))&&
        makers.every(i=>s.cells[i]===null)&&Array.isArray(s.orders)&&s.orders.length===3&&
        [s.done,s.coins,s.at,s.energy,...s.orders].every(n=>Number.isSafeInteger(n)&&n>=0)&&
        s.energy<=60&&s.orders.every(n=>n<=s.done+2)) return s;
    }catch{}
    return fresh();
  }
  let s=load(), selected=-1, start=null, timer, notice='';
  const level=()=>Math.min(30,1+Math.floor(s.done/3));
  const save=()=>localStorage.setItem(key,JSON.stringify(s));
  const label=id=>names[Math.floor(id/10)][id%10];
  const next=id=>valid(id+1);
  function icon(id){
    const family=Math.floor(id/10), rank=id%10;
    if(family===2)return '<img draggable="false" alt="" '+(rank===3?'style="filter:sepia(1) saturate(3.6) brightness(1.12)"':'')+' src="assets/kit-trophy-'+Math.min(rank+1,3)+'.png">';
    const c=colors[family][rank];
    return `<svg viewBox="0 0 64 64" aria-hidden="true" fill="${c}" stroke="#422317" stroke-width="2.4" stroke-linejoin="round">${family===0?
      '<circle cx="32" cy="32" r="28"/><g fill="none" transform="rotate(-24 32 32)"><path d="M4 32H60M32 4V60M12 12Q38 32 12 52M52 12Q26 32 52 52"/></g><ellipse cx="22" cy="16" rx="11" ry="6" fill="#fff5" stroke="none"/>':
      '<path d="M10 9 23 4Q32 21 41 4L54 9Q50 26 59 29L56 59Q32 63 8 59L5 29Q14 26 10 9Z"/><path d="M17 7Q32 32 47 7M9 53H55" fill="none" stroke="white"/><text x="32" y="46" font-size="24" text-anchor="middle" stroke="none" font-weight="900" fill="white">'+[4,7,11,23,30,99][rank]+'</text>'}
    </svg>`;
  }
  function order(n){
    const f=n%3, step=Math.floor(n/3);
    const tier=Math.min(names[f].length-1,1+Math.floor(step/6));
    const ids=[10*f+tier];
    if(step>=2) ids.push(10*((f+1+step%2)%3)+Math.min(3,Math.floor(step/7)));
    return ids;
  }
  function indices(ids){
    const cells=s.cells.slice();
    return ids.map(id=>{const i=cells.indexOf(id);if(i>=0)cells[i]=null;return i});
  }
  const reward=ids=>ids.reduce((a,id)=>a+3*2**(id%10),0);
  function tick(){
    const now=Date.now(), n=Math.floor((now-s.at)/60000);
    if(n>0&&s.energy<60){s.energy=Math.min(60,s.energy+n);s.at+=n*60000;save()}
  }
  function card(){
    const b=document.querySelector('[data-academy-id="basketball"]:not(:disabled)');
    if(!b)return;
    b.querySelector('small').textContent=level()===30?'TAMAMLANDI':'SEVİYE '+level()+' / 30';
    b.querySelector('strong').textContent='Basketbol Akademisi';
    b.querySelector('.campus-academy-copy span').textContent='Top, forma ve kupaları birleştir. Sahayı yenile!';
  }
  new MutationObserver(card).observe($('campusAcademyGrid'),{childList:true});
  card();
  function render(){
    const l=level(), pct=(l-1)/29*100;
    $('hScene').style.setProperty('--built',pct+'%');
    $('hZone').textContent=l===30?'Akademi tamamlandı':zones[Math.floor((l-1)/6)]+' · '+(s.done%3)+'/3 sipariş';
    $('hLevel').textContent='Sv. '+l+'/30';
    $('hEnergy').textContent='⚡ '+s.energy+'/60';
    $('hCoins').textContent='🪙 '+s.coins;
    $('hOrders').innerHTML=s.orders.map((n,i)=>{
      const ids=order(n), ix=indices(ids), ready=ix.every(x=>x>=0);
      return `<button data-order="${i}" class="${ready?'ready':''}"><b>${['Maya','Koç Emre','Derya'][i]}</b><span>${ids.map((id,j)=>'<i class="'+(ix[j]>=0?'got':'')+'" aria-label="'+label(id)+'">'+icon(id)+'</i>').join('')}</span>${ready?'Teslim et':'+'+reward(ids)+' altın'}</button>`;
    }).join('');
    grid.innerHTML=s.cells.map((id,i)=>{
      const f=makers.indexOf(i), maker=f>=0;
      const item=maker?[1,13,23][f]:id;
      const title=maker?['Top üret','Forma üret','Madalya üret'][f]:id===null?'Boş kare':label(id);
      const art=f===2?'<img alt="" draggable="false" src="assets/kit-trophy-0.png">':item===null?'':icon(item);
      return `<button data-cell="${i}" aria-label="${title}" class="${maker?'maker':''} ${selected===i?'chosen':selected>=0&&id===s.cells[selected]&&next(id)?'pair':''}">${art}${maker?'<b>⚡</b>':''}</button>`;
    }).join('');
    $('hNote').textContent=notice||(selected>=0?label(s.cells[selected])+' · '+(next(s.cells[selected])?'Aynısını seç veya üzerine sürükle.':'Son seviye'):'⚡ ile üret. Aynı iki eşyayı birleştir.');
    $('hSell').disabled=selected<0;
    $('hBuy').disabled=s.coins<15||s.energy===60;
  }
  function act(i){
    tick(); notice='';
    const f=makers.indexOf(i), id=s.cells[i];
    if(f>=0){
      selected=-1;
      const empty=s.cells.findIndex((x,j)=>x===null&&!makers.includes(j));
      if(empty<0)notice='Tahta dolu. Birleştir veya bir eşya sat.';
      else if(!s.energy)notice='Enerji için şut çek veya altın kullan.';
      else {if(s.energy===60)s.at=Date.now();s.energy--;s.cells[empty]=10*f}
    }else if(selected===i)selected=-1;
    else if(selected>=0&&(id===null||id===s.cells[selected]&&next(id))){
      s.cells[i]=id===null?s.cells[selected]:id+1;s.cells[selected]=null;selected=-1;
    }else selected=id===null?-1:i;
    save();render();
  }
  grid.onpointerdown=e=>{
    const b=e.target.closest('[data-cell]');
    if(!b)return;
    start=+b.dataset.cell;grid.setPointerCapture(e.pointerId);
  };
  grid.onpointercancel=()=>start=null;
  grid.onpointerup=e=>{
    const from=start;start=null;
    const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');
    if(!b||from===null)return;
    const to=+b.dataset.cell;
    if(from!==to){
      if(s.cells[from]===null||makers.includes(to))return;
      selected=from;
    }
    act(to);
  };
  grid.onclick=e=>{const b=e.target.closest('[data-cell]');if(e.detail===0&&b)act(+b.dataset.cell)};
  $('hOrders').onclick=e=>{
    const b=e.target.closest('[data-order]');if(!b)return;
    const i=+b.dataset.order, ids=order(s.orders[i]), ix=indices(ids);
    if(ix.includes(-1)){
      notice='Eksik: '+ids.filter((_,j)=>ix[j]<0).map(id=>label(id)+' (Sv. '+(id%10+1)+')').join(', ');
      render();return;
    }
    const old=level();
    ix.forEach(j=>s.cells[j]=null); selected=-1;
    s.coins+=reward(ids);s.orders[i]=3+s.done++;
    notice='Teslim edildi! +'+reward(ids)+' altın';
    if(level()>old){
      s.energy=60;s.at=Date.now();
      notice=(level()===30?'Akademi tamamlandı!':'Seviye '+level()+'!')+' Enerji doldu.';
      $('hScene').animate([{filter:'brightness(1.8)'},{filter:'brightness(1)'}],700);
    }
    save();render();card();
  };
  $('hSell').onclick=()=>{
    if(selected<0)return;
    s.coins+=2**(s.cells[selected]%10);s.cells[selected]=null;selected=-1;notice='Eşya satıldı.';save();render();
  };
  $('hBuy').onclick=()=>{
    if(s.coins<15||s.energy===60)return;
    s.coins-=15;s.energy=Math.min(60,s.energy+15);notice='Enerji yenilendi.';save();render();
  };
  const shoot=tour.openBasketGym;
  $('hShot').onclick=shoot;
  tour.shotBonus=hits=>{
    const n=Math.min(60-s.energy,hits*3);
    s.energy+=n;save();render();return n;
  };
  tour.openBasketGym=()=>{
    if(!tour.AcademyProgression.getState().completed||panel.open)return;
    tick();render();panel.showModal();
    timer=setInterval(()=>{const was=s.energy;tick();if(was!==s.energy)render()},1000);
  };
  panel.onclose=()=>clearInterval(timer);
})();

