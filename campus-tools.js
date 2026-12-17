(() => {
  const el = id => document.getElementById(id);
  const keys = ['prototype.academy.v2','prototype.board.v2','prototype.progression.v1',
    'prototype.producerProgression.v2','prototype.energy.v1','daily.v1','football.reveal.v1','shots.v1'].map(k=>'championTour.'+k);
  const backup = 'championTour.previousSave';
  const snapshot = () => keys.map(k=>JSON.parse(localStorage.getItem(k)));
  const write = data => keys.forEach((key,i)=>data[i] == null ? localStorage.removeItem(key) : localStorage.setItem(key,JSON.stringify(data[i])));
  const note = msg => el('transferNote').textContent = msg;
  el('transfer').onclick = () => {
    el('restoreTour').hidden = !localStorage.getItem(backup);
    note('Bu cihaz • Seviye '+window.ChampionTour.AcademyProgression.getState().level);
    el('transferBox').showModal();
  };
  el('exportTour').onclick = () => {
    const data = snapshot();
    data[0] ||= {level:1,xp:0,totalXp:0};
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({format:'ChampionTour-1',data})],{type:'application/json'}));
    a.download = 'ChampionTour-'+data[0].level+'-'+Date.now()+'.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  function replace(data,message) {
    if(!confirm(message+' Bu cihazın mevcut kaydı yedeklenecek ve değiştirilecek.')) return;
    const old = snapshot();
    localStorage.setItem(backup,JSON.stringify(old));
    try { write(data); } catch(e) { write(old); throw e; }
    location.reload();
  }
  el('restoreTour').onclick = () => replace(JSON.parse(localStorage.getItem(backup)),'Önceki kayda dönülsün mü?');
  el('importTour').onclick = () => el('tourFile').click();
  el('tourFile').onchange = async e => {
    const file = e.target.files[0];
    if(!file) return;
    e.target.value = '';
    try {
      if(file.size>500000) throw Error();
      const {format,data} = JSON.parse(await file.text(),(key,value)=>{
        if(['__proto__','constructor','prototype'].includes(key) || typeof value==='string' && /[<>]/.test(value)) throw Error();
        return value;
      });
      const level=data[0].level;
      if(format!=='ChampionTour-1'||!Array.isArray(data)||data.length!==keys.length||
        !Number.isInteger(level)||level<1||level>30||
        !Array.isArray(data[1]?.cells)||data[1].cells.length!==63||
        !Array.isArray(data[2]?.orders)||!data[2].economy) throw Error();
      replace(data,'Seviye '+level+' • '+data[2].economy.coins+' altın • '+data[2].economy.gems+' elmas. Kaydı yükle?');
    } catch {note('Kayıt yüklenemedi. Champion Tour kayıt dosyasını kontrol et.');}
  };
  const gym=el('basketGym'), ball=el('basketBall'), shot=el('shoot');
  let attempts=0,hits=0,frame,pos;
  function move(time) {
    pos=50+46*Math.sin(time*(.0026+.00023*attempts));
    ball.style.left=pos+'%';
    frame=requestAnimationFrame(move);
  }
  function start(){
    attempts=hits=0;
    shot.textContent='Şut çek';
    el('score').textContent='5 atış • Rekor '+(localStorage.getItem(keys[7])||0)+'/5';
    move(performance.now());
  }
  gym.addEventListener('close',()=>cancelAnimationFrame(frame));
  el('shoot').onclick=()=>{
    if(attempts===5) return start();
    const hit=Math.abs(pos-50)<=12;
    if(hit) hits++;
    attempts++;
    el('score').textContent=(hit?'Basket!':'Kaçtı!')+' • '+hits+' isabet / '+attempts+' atış';
    if(attempts===5){
      cancelAnimationFrame(frame);
      localStorage.setItem(keys[7],Math.max(hits,Number(localStorage.getItem(keys[7]))||0));
      shot.textContent='Tekrar oyna';
    }
  };
  window.ChampionTour.openBasketGym = () => {gym.showModal(); start();};
})();
