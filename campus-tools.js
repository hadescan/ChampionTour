(() => {
  const el = id => document.getElementById(id);
  const keys = ['prototype.academy.v2','prototype.board.v2','prototype.progression.v1',
    'prototype.producerProgression.v2','prototype.energy.v1','daily.v1','football.reveal.v1','shots.v1','hoops.v1'].map(k=>'championTour.'+k);
  keys.push(...keys.slice(0,7).map(k=>'basketball.'+k));
  keys.push(...window.ChampionTour.world.keys.map(k=>'world.'+k));
  const backup = 'championTour.previousSave';
  const snapshot = () => keys.map(k=>JSON.parse(localStorage.getItem(k)));
  const write = data => keys.forEach((key,i)=>data[i] == null ? localStorage.removeItem(key) : localStorage.setItem(key,JSON.stringify(data[i])));
  const note = msg => el('transferNote').textContent = msg;
  el('transfer').onclick = () => {
    el('restoreTour').hidden = !localStorage.getItem(backup);
    note('Bu cihaz • Seviye '+(window.ChampionTour.world.offset+window.ChampionTour.AcademyProgression.getState().level));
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
      const level=(data[16]||data[0]).level;
      if(data[16]&&(!Number.isInteger(data[16].chapter)||data[16].chapter<0||data[16].chapter>12))throw Error();
      const start=data[16]?16:0;
      if(format!=='ChampionTour-1'||!Array.isArray(data)||![8,9,16,keys.length].includes(data.length)||
        !Number.isInteger(level)||level<1||level>30||
        !Array.isArray(data[start+1]?.cells)||data[start+1].cells.length!==63||
        !Array.isArray(data[start+2]?.orders)||!data[start+2].economy) throw Error();
      replace(data,'Seviye '+level+' • '+data[start+2].economy.coins+' altın • '+data[start+2].economy.gems+' elmas. Kaydı yükle?');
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
      el('score').textContent+=' · +'+window.ChampionTour.shotBonus(hits)+' enerji';
      shot.textContent='Tekrar oyna';
    }
  };
  window.ChampionTour.openBasketGym = () => {gym.showModal(); start();};
})();
// Team palette for the bunting baked into the different campus textures.
// Coordinates are normalized against the full sprite atlas, not the viewport.
(() => {
  const atlas = [[.005,.117,.016,.15],[.249,.109,.352,.14],[.346,.099,.497,.124],[.474,.109,.495,.15],
    [.336,.397,.365,.445],[.467,.39,.495,.443],[.595,.411,.641,.473],[.840,.085,.931,.165]];
  const sky = [[.33,.144,.43,.182],[.43,.161,.565,.196],[.66,.20,.79,.232],[.79,.18,.89,.219],[.89,.154,.984,.207]];
  const portrait = [[.65,.18,.67,.198],[.675,.184,.7,.202],[.705,.19,.748,.204],
    [.75,.189,.76,.204],[.886,.205,.979,.224]];
  function paint(name,areas) {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0);
      for(const [x,y,r,b] of areas){
        const patch=ctx.getImageData(x*w,y*h,(r-x)*w,(b-y)*h);
        const pixels=patch.data;
        for(let i=0;i<pixels.length;i+=4){
          const red=pixels[i],green=pixels[i+1],blue=pixels[i+2];
          if(red<139 || green<red*.54 || green>red*.98 || blue>green*.55) continue;
          const white=Math.min(255,red*1.08);
          pixels[i]=white; pixels[i+1]=white; pixels[i+2]=white;
        }
        ctx.putImageData(patch,x*w,y*h);
      }
      canvas.toBlob(blob=>{
        if(blob) document.documentElement.style.setProperty('--team-'+name,'url("'+URL.createObjectURL(blob)+'")');
      },'image/webp',.96);
    };
    img.src='assets/'+name+'.png';
  }
  if(location.protocol==='file:') return;
  paint('academy-sun',sky);
  let ready=false;
  function prepareCampus(){
    if(ready)return;
    ready=true;
    for(const suffix of ['','-old']){
      paint('campus-scenes'+suffix,atlas);
      paint('academy-portrait'+suffix,portrait);
    }
  }
  new MutationObserver(prepareCampus).observe(document.getElementById('sportsCampusOverlay'),{attributes:true,attributeFilter:['hidden']});
  if(!document.getElementById('sportsCampusOverlay').hidden)prepareCampus();
})();
