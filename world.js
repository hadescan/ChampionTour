(()=>{
 const T=window.ChampionTour;
 const list=[
 ['football','Futbol'],['basketball','Basketbol'],
 ['handball','Hentbol','Hentbol Topu','Kaleci Eldiveni','Dizlik','Reçine'],
 ['tennis','Tenis','Tenis Topu','Tenis Raketi','Alın Bandı','Kort Ayakkabısı'],
 ['volleyball','Voleybol','Voleybol Topu','Voleybol Filesi','Kolluk','Plaj Gözlüğü'],
 ['swimming','Yüzme','Yüzücü Gözlüğü','Bone','Palet','Yüzme Tahtası'],
 ['shooting','Atıcılık','Hedef','Kulaklık','Atış Gözlüğü','Gözlem Dürbünü'],
 ['horse','Binicilik','Eyer','Nal','Binici Kaskı','Binici Çizmesi'],
 ['golf','Golf','Golf Topu','Golf Sopası','Golf Çantası','Golf Arabası'],
 ['boxing','Boks','Boks Eldiveni','Kum Torbası','Boks Kaskı','Bandaj'],
 ['pingpong','Masa tenisi','Masa Tenisi Topu','Masa Tenisi Raketi','Masa Filesi','Raket Kılıfı'],
 ['cycling','Bisiklet','Yarış Tekerleği','Bisiklet Kaskı','Matara','Yarış Bisikleti'],
 ['futsal','Mini futbol','Salon Topu','Salon Ayakkabısı','Futsal Forması','Mini Kale']
 ];
 const keys=['prototype.academy.v2','prototype.board.v2','prototype.progression.v1','prototype.producerProgression.v2','prototype.energy.v1','daily.v1'].map(x=>'championTour.'+x);
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 const prefix='world.',key=prefix+keys[0];
 if(!read(key)){
   const source=read(keys[0])?.level>=30&&read('basketball.'+keys[0])?'basketball.':'';
   for(const k of keys.slice(1)){
     const v=localStorage.getItem(source+k);
     if(v)localStorage.setItem(prefix+k,v);
   }
   const saved=read(source+keys[0])||read('championTour.prototype.academy.v1')||{level:1,xp:0};
   localStorage.setItem(key,JSON.stringify({...saved,chapter:source?1:0}));
 }
 const chapter=Math.min(12,Math.max(0,Math.floor(+read(key)?.chapter||0)));
 const [id,name]=list[chapter];
 T.world={list,keys,prefix,chapter,id,name,offset:chapter*30,advance(){
   const state=read(key);
   if(state?.level!==30||chapter===12||(state.chapter||0)!==chapter)return;
   localStorage.setItem(key,JSON.stringify({...state,chapter:chapter+1,level:1,appliedLevel:1,xp:0,activeAcademyId:list[chapter+1][0]}));
   location.reload();
 }};
 const url=new URL(location.href);
 url.searchParams.set('sport',id);history.replaceState(null,'',url);
})();
