// Configure the shared board before progression, production and UI initialize.
(() => {
  const tour=window.ChampionTour;
  function read(key) {
    try {return JSON.parse(localStorage.getItem(key))} catch {return null}
  }
  const prefix='basketball.championTour.prototype.';
  const old=read('championTour.hoops.v1');
  const legacyLevel=Math.min(30,1+Math.floor(Math.max(0,Number(old?.done)||0)/3));
  tour.hoopsLevel=()=>read(prefix+'academy.v2')?.level||legacyLevel;
  tour.basketball=new URLSearchParams(location.search).get('sport')==='basketball' &&
    Number(read('championTour.prototype.academy.v2')?.level)>=30;
  if(!tour.basketball)return;
  if(Array.isArray(old?.cells)&&old.cells.length===36&&!read(prefix+'board.v2')){
    const cells=Array(63).fill(null);
    old.cells.forEach((n,i)=>{
      if(!Number.isInteger(n)||n<0||n>23||n%10>5)return;
      const chainId=['footballs','training','trophies'][Math.floor(n/10)];
      cells[Math.floor(i/6)*7+i%6]={type:'ball',chainId,level:n%10+1};
    });
    const write=(key,value)=>localStorage.setItem(prefix+key,JSON.stringify(value));
    const done=Math.min(87,Math.floor(Number(old.done)||0));
    const xp=Math.floor(done%3*(60+legacyLevel*15)/3);
    write('academy.v2',{level:legacyLevel,appliedLevel:legacyLevel,xp,
      totalXp:(legacyLevel-1)*(60+7.5*legacyLevel)+xp,activeAcademyId:'basketball'});
    write('progression.v1',{economy:{coins:Number(old.coins)||0},orders:[]});
    const energy=Math.min(60,(Number(old.energy)||0)+Math.max(0,Math.floor((Date.now()-old.at)/60000)));
    write('energy.v1',{energy:40+(energy||0),nextEnergyAt:energy<60?Date.now()+120000:null});
    write('board.v2',{version:4,balanceVersion:tour.GameData.balanceVersion,cells});
  }
  const data=tour.GameData;
  const chains={...data.chains}, producers={...data.producers};
  function kit(id,offset,name,producerName,description,items){
    const chain=chains[id], producer=producers[chain.producerId];
    const art=i=>id==='training' && i===0 ? 'jersey-locker.png' : 'hoop-'+(offset+i)+'.png';
    chains[id]={...chain,name,itemNames:[null,...items],assets:[null,...items.map((_,i)=>art(i+1))]};
    producers[producer.id]={...producer,name:producerName,description,artwork:art(0),artworks:[null,art(0),art(0),art(0)]};
  }
  kit('footballs',0,'Basketbol Topları','Basketbol Topu İstasyonu','Basketbol topu üretir.',
    ['Sokak Topu','Antrenman Topu','Lig Topu','Maç Topu','Yıldız Topu','Final Topu','Altın Basketbol Topu']);
  kit('training',8,'Basketbol Formaları','Forma Atölyesi','Basketbol forması üretir.',
    ['Antrenman Yeleği','Çaylak Forması','Takım Forması','Kaptan Forması','Yıldız Forması','MVP Forması','Şampiyon Forması']);
  kit('equipment',16,'Basketbol Ekipmanları','Ayakkabı Atölyesi','Basketbol aksesuarları ve ayakkabıları üretir.',
    ['Spor Çorabı','Ter Bilekliği','Dizlik','Sokak Ayakkabısı','Maç Ayakkabısı','MVP Ayakkabısı']);
  kit('trophies',24,'Potalar ve Ödüller','Pota Atölyesi','Çember, pota ve basketbol ödülleri üretir.',
    ['Fileli Çember','Antrenman Potası','Cam Pota','Bronz Basketbol Ödülü','Gümüş Basketbol Ödülü','Altın Basketbol Ödülü']);
  tour.GameData={...data,chains,producers};
  const content=tour.SportsContent;
  const court={
    'pitch-grass':['Profesyonel parke','Sahaya dayanıklı spor parkesi döşendi.'],
    goals:['Potalar ve fileler','İki pota ve fileler yenilendi.'],
    'pitch-irrigation':['Pota korumaları','Pota direklerine koruyucu minderler takıldı.']
  };
  const renovations=content.getAcademy('football').renovations.map(step=>{
    const copy=court[step.id];
    return {...step,title:copy?.[0]||step.title,description:copy?.[1]||step.description.replace(/futbol/g,'basketbol'),icon:copy?'🏀':step.icon};
  });
  const academies=content.academies.map(a=>a.id==='basketball'?{...a,renovations}:a);
  tour.SportsContent={academies,getAcademy:id=>academies.find(a=>a.id===id)};
  const t=window.t;
  window.t=(...args)=>t(...args)?.replace(/Futbol/g,'Basketbol').replace(/futbol/g,'basketbol');
  document.body.classList.add('basketball-mode');
  document.title='Champion Tour | Basketbol Akademisi';
  document.querySelector('#storageTitle').previousElementSibling.textContent='BASKETBOL AKADEMİSİ';
  document.querySelector('#footballRenovationTitle').textContent='Basketbol Akademisi';
  document.querySelector('#footballCampusVisual').setAttribute('aria-label','Basketbol Akademisi');
  document.querySelector('#facilityProgressStrip').setAttribute('aria-label','Basketbol tesisleri');
  const css=document.createElement('style');
  css.textContent=`
  body.basketball-mode {--team-academy-sun:url("basket-court.png")}
  body.basketball-mode .scene{background-image:url("basket-court.png");background-size:100% 100%;background-position:center}
  .basketball-mode #footballCampusVisual .court-renewal,
  .basketball-mode .court-renewal {position:absolute;inset:0;display:block;pointer-events:none;background:var(--team-campus-scenes-old,url(assets/campus-scenes-old.png)) 100% 0/202% 305%}
  .basketball-mode .court-renewal::before{content:'';position:absolute;inset:0;background:var(--team-campus-scenes,url(assets/campus-scenes.png)) 100% 0/202% 305%;clip-path:inset(0 0 0 calc(100% - var(--restored)))}
  .basketball-mode #footballCampusVisual > :not(.court-renewal,.facility-pin,.facility-reveal,[class*="pin-"]){display:none}
  .basketball-mode #footballCampusVisual .court-renewal::after{content:none}
  .basketball-mode #footballCampusVisual .facility-reveal{z-index:20}
  .basketball-mode #footballCampusVisual [class*="pin-"]{z-index:4}
  `;
  document.head.append(css);
})();

