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
  tour.basketball=tour.world.chapter===1;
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
    'football-finale':['Basketbol Akademisi tamamlandı','Tüm tesisler yenilendi.'],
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
  // Each patch uses the same framing as the original court. Coordinates are
  // percentages of the basketball tile, grouped in renovation order.
  const patches = [
    [34,48,40,12],[35,25,39,24],[14,1,57,22],[5,20,9,22],
    [44,31,16,11],[64,12,10,22],[25,28,15,29],
    [65,92,35,8],[68,83,19,11],[85,76,15,13],[69,78,19,9],[85,85,15,13],
    [10,54,24,22],[34,55,24,25],[55,54,45,20],[6,19,19,57],
    [13,76,54,16],[78,21,20,40],
    [0,36,7,42],[0,77,13,23],[12,84,16,16],[28,91,18,9],
    [45,92,23,8],[0,0,31,20],[71,33,8,22],[70,0,14,34],
    [84,0,16,24],[96,23,4,32]
  ];
  tour.drawCourt=(layers,stage)=>{
    if(stage===1)return;
    const masks=stage>=30 ? ['linear-gradient(black,black)'] :
      patches.slice(0,stage-1).map(([x,y,w,h])=>
        `radial-gradient(ellipse ${w*.78}% ${h*.8}% at ${x+w/2}% ${y+h/2}%, black 72%, transparent)`);
    layers.style.setProperty('--court-mask',masks.join(','));
  };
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
  .basketball-mode .court-renewal::before{content:'';position:absolute;inset:0;clip-path:none;background:var(--team-campus-scenes,url(assets/campus-scenes.png)) 100% 0/202% 305%;-webkit-mask-image:var(--court-mask,linear-gradient(transparent,transparent));mask-image:var(--court-mask,linear-gradient(transparent,transparent))}
  .basketball-mode .facility-reveal[data-area="0"]{--origin:36% 0%;--zoom:1.48}
  .basketball-mode .facility-reveal[data-area="1"]{--origin:100% 100%;--zoom:1.85}
  .basketball-mode .facility-reveal[data-area="2"]{--origin:50% 68%;--zoom:1.05}
  .basketball-mode .facility-reveal[data-area="3"]{--origin:0% 100%;--zoom:1.52}
  .basketball-mode .facility-reveal[data-area="1"] strong{top:6%;bottom:auto}
  .basketball-mode .facility-reveal strong{white-space:normal;text-align:center;width:max-content;max-width:76%}
  .basketball-mode button.facility-progress-item{cursor:pointer;font:inherit;text-align:left}
  .basketball-mode button.facility-progress-item i{background:#127464;color:white;font-size:12px}
  @media(prefers-reduced-motion:no-preference){
    .basketball-mode .reveal-old,.basketball-mode .reveal-edge{animation-delay:.8s;animation-duration:2.2s}
  }
  .basketball-mode #footballCampusVisual > :not(.court-renewal,.facility-pin,.facility-reveal,[class*="pin-"]){display:none}
  .basketball-mode #footballCampusVisual .court-renewal::after{content:none}
  .basketball-mode #footballCampusVisual .facility-reveal{z-index:20}
  .basketball-mode #footballCampusVisual [class*="pin-"]{z-index:4}
  `;
  document.head.append(css);
})();

