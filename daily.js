(() => {
  'use strict';
  const key = (window.ChampionTour.world?.prefix ?? (window.ChampionTour.basketball ? 'basketball.' : '')) + 'championTour.daily.v1';
  const gifts = [
    {gems:5}, {gems:5,energy:20}, {gems:5,coins:100}, {gems:5,energy:30},
    {gems:5,coins:200}, {gems:5,energy:50}, {gems:10,coins:300,energy:100}
  ];
  const tasks = {
    merge: ['Eşya birleştir',20,1], orders: ['Sipariş teslim et',5,2],
    spent: ['Enerji harca',100,2], coin: ['Altın birleştir',3,1],
    tier: ['Eşya üret',6,3], gold: ['Altın kazan',500,2]
  };
  function today() {
    const now = new Date();
    return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()) / 86400000;
  }
  function newDay(day, previous, level) {
    const pool = Object.keys(tasks).filter(id => level >= 4 || id !== 'coin');
    const list = [];
    while (list.length < 3) {
      const [id] = pool.splice(Math.floor(Math.random()*pool.length),1);
      const goal = level >= 4 ? tasks[id][1] : ({merge:10,orders:3,spent:50,tier:4,gold:150})[id];
      list.push({id,goal,value:0,taken:false});
    }
    return {day, index: previous ? (previous.index + Number(previous.claimed)) % 7 : 0,
      claimed:false, bonus:false, list};
  }
  const complete = d => d.list.every(t => t.value >= t.goal);
  const available = d => d.list.some(t => !t.taken && t.value >= t.goal) || (complete(d) && !d.bonus);
  function update(d, event) {
    for (const t of d.list) {
      if (!event[t.id]) continue;
      const next = t.id === 'tier' ? Math.max(t.value,event.tier) : t.value + event[t.id];
      t.value = Math.min(t.goal,next);
    }
  }
  function claim(d, action) {
    if (action === 'gift' && !d.claimed) {
      d.claimed = true;
      return gifts[d.index];
    }
    if (action === 'bonus' && complete(d) && !d.bonus) {
      d.bonus = true;
      return {energy:30};
    }
    const t = d.list.find(t => t.id === action);
    if (t && !t.taken && t.value >= t.goal) {
      t.taken = true;
      return {gems:tasks[t.id][2]};
    }
    return null;
  }
  const names = {gems:'elmas',energy:'enerji',coins:'altın'};
  const artwork = {energy:'energy',gems:'gem',coins:'coin'};
  const icon = id => '<img alt="'+names[id]+'" src="assets/CozyAcademy/Full/UI/HUD/V3/'+artwork[id]+'.png">';
  const amounts = reward => Object.entries(reward).map(([id,n]) =>
    '<span class="dr-value">'+icon(id)+n+'</span>').join('');
  const chestArt = '<img class="dr-chest" alt="" src="assets/icons/academy-chest.svg">';
  const button = (action,label,disabled=false) => '<button type="button" data-act="'+action+'"'+
    (disabled?' disabled':'')+'>'+label+'</button>';

  window.createDailyRewards = api => {
    const chest = document.getElementById('dailyChest');
    const book = document.querySelector('.resource-gems');
    const energy = document.querySelector('.energy-card');
    const dialog = document.createElement('dialog');
    dialog.id = 'dailyPanel';
    dialog.setAttribute('aria-label','Günlük ödüller ve enerji');
    document.body.appendChild(dialog);
    let tab = 'gift', pending = 0, d, failed = false;
    const save = data => localStorage.setItem(key,JSON.stringify(data));
    function sync() {
      const stored = JSON.parse(localStorage.getItem(key) || 'null');
      if (!stored || stored.day < today()) {
        d = newDay(today(),stored,api.level());
        save(d);
      } else d = stored;
      failed = false;
    }
    function dots() {
      const ready = !failed && (!d.claimed || available(d));
      book.classList.toggle('dr-ready',ready);
      chest.classList.toggle('dr-ready',ready);
    }
    function track(event) {
      try { sync(); update(d,event); save(d); dots(); }
      catch { failed = true; }
    }
    function calendar() {
      return '<div class="dr-days">'+gifts.map((gift,i) => {
        const taken = i < d.index || (i === d.index && d.claimed);
        return '<div class="'+(taken?'taken':i===d.index?'current':'')+'"><b>'+(i+1)+'. gün'+
          (taken?' ✓':'')+'</b>'+ (i===6?chestArt:'') +amounts(gift)+'</div>';
      }).join('')+'</div><p>Ara versen de kaldığın günden devam edersin.</p>'+
        button('gift',d.claimed?'Bugünkü hediyeni aldın ✓':'Sandığı aç '+amounts(gifts[d.index]),d.claimed);
    }
    function missions() {
      return d.list.map(t => {
        const [label,,prize] = tasks[t.id];
        const title = t.id==='tier' ? t.goal+'. seviye veya üstü eşya üret' : label;
        return '<div class="dr-row"><div>'+title+'<small>'+t.value+' / '+t.goal+'</small>'+
          '<progress value="'+t.value+'" max="'+t.goal+'"></progress></div>'+
          button(t.id,t.taken?'Alındı ✓':(t.value>=t.goal?'Al ':'')+amounts({gems:prize}),t.taken||t.value<t.goal)+'</div>';
      }).join('')+'<div class="dr-row dr-bonus">'+chestArt+'Üç görevi tamamla'+
        button('bonus',d.bonus?'Alındı ✓':(complete(d)?'Al ':'')+amounts({energy:30}),d.bonus||!complete(d))+
        '</div><p>Görevler gece yarısı yenilenir.</p>';
    }
    function shop(gems) {
      if (pending) return '<div class="dr-confirm">'+icon('energy')+'<h3>'+pending+
        ' enerji için '+pending/10+' elmas harcansın mı?</h3>'+button('pay','Satın al')+button('cancel','Vazgeç')+'</div>';
      return '<p>Ekstra enerji 100’ün üzerine çıkabilir. Otomatik dolum 100’de durur.</p>'+
        [50,100].map(n=>'<div class="dr-row"><strong>'+amounts({energy:n})+' enerji</strong>'+
          button('buy'+n,amounts({gems:n/10})+' elmas',gems<n/10)+'</div>').join('')+
        (gems<5?'<p>Elmas kazanmak için hediyelere ve görevlere bak.</p>':'');
    }
    function render(message='') {
      const {energy,gems,coins} = api.balance();
      dialog.innerHTML = '<header><strong>Günlük ödüller</strong><button data-act="close" aria-label="Kapat">×</button></header>'+
        '<div class="dr-wallet">'+amounts({energy,coins,gems})+'</div><nav>'+
        Object.entries({gift:'Hediye',tasks:'Görevler',shop:'Enerji'}).map(([id,name])=>
          '<button data-act="tab-'+id+'" aria-pressed="'+(tab===id)+'" class="'+
          (!failed && ((id==='gift'&&!d.claimed)||(id==='tasks'&&available(d)))?'dr-ready':'')+'">'+name+'</button>').join('')+
        '</nav><section>'+(failed?'Kayıt açılamadı. Tarayıcı depolamasını kontrol et.':
          tab==='gift'?calendar():tab==='tasks'?missions():shop(gems))+
        '<div role="status"></div></section>';
      dialog.querySelector('[role=status]').textContent = message;
      dots();
    }
    function open(id) {
      try { sync(); } catch { failed = true; }
      tab = id || (d?.claimed?'tasks':'gift');
      pending = 0;
      render();
      if (!dialog.open) dialog.showModal();
    }
    function celebrate(reward, isGift) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const start = dialog.querySelector('section').getBoundingClientRect();
      const target = dialog.querySelector('.dr-wallet img[alt="'+names[Object.keys(reward)[0]]+'"]').getBoundingClientRect();
      const rect = dialog.getBoundingClientRect();
      const x = start.left+start.width/2-rect.left-22, y = start.top+start.height*.55-rect.top;
      const art = document.createElement('div');
      art.className = 'dr-flight';
      art.innerHTML = icon(Object.keys(reward)[0]);
      art.style.left = x+'px';
      art.style.top = y+'px';
      dialog.appendChild(art);
      if (isGift) {
        const box = document.createElement('div');
        box.className = 'dr-flight';
        box.style.left = x+'px';
        box.style.top = y+'px';
        box.innerHTML = chestArt + chestArt;
        dialog.appendChild(box);
        const [base,lid] = box.children;
        base.style.clipPath = 'inset(44% 0 0)';
        lid.style.cssText = 'position:absolute;left:0;top:0;clip-path:inset(0 0 56%);transform-origin:12% 44%';
        lid.animate([{transform:'rotate(0)'},{transform:'rotate(-38deg)'}],{duration:300,delay:160,fill:'forwards'});
        box.animate([{transform:'scale(.5)'},{transform:'scale(1.8)',offset:.35},
          {transform:'scale(1.65)',opacity:1,offset:.72},{opacity:0}],750).onfinish=()=>box.remove();
      }
      const dx = target.left-rect.left-x-12, dy = target.top-rect.top-y-12;
      const motion = art.animate([{transform:'scale(.2)'},{transform:'scale(1.4)',offset:.32},
        {transform:'translate('+dx+'px,'+dy+'px) scale(.5)'}],{duration:800,delay:isGift?400:0,fill:'backwards',easing:'ease-in-out'});
      motion.onfinish = () => art.remove();
    }
    dialog.addEventListener('click',e=>{
      const action = e.target.closest('button')?.dataset.act;
      if (!action) return;
      if (action==='close') return dialog.close();
      if (action.startsWith('tab-')) return open(action.slice(4));
      const oldDay = d?.day;
      try {
        sync();
        if (d.day!==oldDay) return open(tab);
        if (action==='cancel') { pending=0; return render(); }
        if (action==='buy50'||action==='buy100') { pending=Number(action.slice(3)); return render(); }
        const before = JSON.stringify(d);
        const purchase = action==='pay' && [50,100].includes(pending);
        const reward = purchase ? {energy:pending,gems:-pending/10} : claim(d,action);
        if (!reward) return render();
        pending = 0;
        if (!purchase) save(d);
        if (!api.grant(reward)) {
          d = JSON.parse(before);
          if (!purchase) save(d);
          return render('İşlem yapılamadı. Bakiyeni ve kayıt alanını kontrol et.');
        }
        api.refresh();
        render(Object.entries(reward).filter(([,n])=>n>0).map(([id,n])=>'+'+n+' '+names[id]).join(' · '));
        celebrate(reward, action==='gift');
      } catch { failed=true; render(); }
    });
    function link(el,title,handler) {
      el.tabIndex=0;
      el.setAttribute('role','button');
      el.setAttribute('aria-label',title);
      el.title=title;
      el.addEventListener('click',handler);
      el.addEventListener('keydown',e=>{
        if (e.key==='Enter'||e.key===' ') { e.preventDefault(); handler(); }
      });
    }
    link(book,'Elmas ve günlük görevler',()=>open());
    link(energy,'Enerji satın al',()=>open('shop'));
    chest.addEventListener('click',()=>open('gift'));
    function checkDay() {
      if (d && today()===d.day && !failed) return;
      track({});
      if (dialog.open) open(tab);
    }
    checkDay();
    setInterval(checkDay,10000);
    document.addEventListener('visibilitychange',checkDay);
    return {open,track};
  };
})();
