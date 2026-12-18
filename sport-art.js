(()=>{
 const T=window.ChampionTour,W=T.world,{chapter,list,name}=W;
 const data=T.GameData,chains={...data.chains},producers={...data.producers};
 const ids=['footballs','training','equipment','trophies'];
 const tiers=['','Çaylak','Temel','Antrenman','Kulüp','Takım','Lig','Profesyonel','Elit','Final','Şampiyon','Efsane','Usta'];
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const load=src=>{const img=new Image();img.src=src;return img.decode().then(()=>img)};
 function cut(sheet,row,col){
   const ys=[0,209,416,615,805,1000,1191,1384,1578,1737,1897,2040];
   const xs=row===9?[0,180,359,520,724]:row===8?[0,180,353,540,724]:row===2?[0,180,360,537,724]:[0,181,362,543,724];
   const x=xs[col],y=ys[row],w=xs[col+1]-x,h=ys[row+1]-y;
   const c=make(w,h),g=c.getContext('2d');g.drawImage(sheet,x,y,w,h,0,0,w,h);
   const pixels=g.getImageData(0,0,w,h),d=pixels.data,stack=[];
   function add(i){
     const j=i*4;
     if(d[j+3]&&Math.min(d[j],d[j+1],d[j+2])>228){d[j+3]=0;stack.push(i)}
   }
   for(let i=0;i<w;i++){add(i);add(w*(h-1)+i)}
   for(let i=0;i<h;i++){add(i*w);add(i*w+w-1)}
   while(stack.length){const i=stack.pop();add(i-1);add(i+1);add(i+w);add(i-w)}
   g.putImageData(pixels,0,0);return c;
 }
 function icon(src,n){
   const c=make(144,144),g=c.getContext('2d');
   const colors=['#135a71','#218557','#215ca4','#7742a8','#a8581b','#b33066'];
   const tint=colors[Math.max(0,Math.floor((n-1)/2))];
   function disk(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
   if(!n){
     g.fillStyle='#143a48';g.strokeStyle='#ffdba1';g.lineWidth=5;g.beginPath();g.roundRect(8,19,128,116,22);g.fill();g.stroke();
   }
   const k=(n?124:100)/Math.max(src.width,src.height);
   g.save();g.filter='hue-rotate('+([0,0,25,-30,70,120,170,210,280,330,45,195,0][n])+'deg) saturate('+(1+n*.045)+')';
   g.drawImage(src,72-src.width*k/2,(n?68:62)-src.height*k/2,src.width*k,src.height*k);g.restore();
   disk(n?113:72,112,29,'#ffdf9b');disk(n?113:72,112,25,n?tint:'#095c65');
   g.fillStyle='#fff';g.font='bold 34px Arial';g.textAlign='center';g.fillText(n||'ϟ',n?113:72,124);
   return c.toDataURL();
 }
 ids.forEach((id,i)=>{
   const chain=chains[id],p=producers[chain.producerId],base=list[chapter][i+2];
   const names=[null],assets=[null];
   for(let n=1;n<=12;n++){
     names.push(base?tiers[n]+' '+base:chain.itemNames[n]||tiers[n]+' '+chain.itemNames.at(-1));
     assets.push(chain.assets[n]||chain.assets.at(-1));
   }
   chains[id]={...chain,maxItemLevel:12,orderEligibleLevels:Array.from({length:10},(_,i)=>i+1),name:base||chain.name,itemNames:names,assets};
   if(base)producers[p.id]={...p,name:base+' Atölyesi',description:name+' için '+base.toLocaleLowerCase('tr')+' üretir.'};
 });
 T.GameData={...data,chains,producers};
 document.title='Champion Tour | '+name;
 document.querySelector('#storageTitle').previousElementSibling.textContent=name.toLocaleUpperCase('tr')+' AKADEMİSİ';
 const venue=row=>'url("venues.png") '+(row%3*50)+'% '+(Math.floor(row/3)*100/3)+'% / 300% 400% no-repeat';
 W.preview=async(i,box)=>{
   const [id,title,...labels]=list[i];
   box.replaceChildren();
   const cover=document.createElement('div');
   cover.style.background=i<2?'url("'+(i?'basket-court.png':'assets/academy-sun.png')+'") center / cover':venue(i-2);
   cover.textContent=title;
   box.append(cover);
   const gear=i>=2?await load('gear.png'):null;
   const names=i<2?(i?['Basketbol Topu','Forma','Ayakkabı','Pota']:['Futbol Topu','Antrenman','İçecek','Kupa']):labels;
   names.forEach((text,j)=>{
     const tile=document.createElement('figure'),img=new Image();
     img.src=gear?icon(cut(gear,i-2,j),0):i?['hoop-0.png','jersey-locker.png','hoop-16.png','hoop-24.png'][j]:'assets/kit-'+['football','training','hydration','trophy'][j]+'-0.png';
     tile.append(img,text);box.append(tile);
   });
 };
 W.ready=(async()=>{
   if(!chapter)return;
   if(chapter===1){
     await Promise.all(ids.map(async id=>{
       const a=chains[id].assets;
       const last=data.chains[id].assets.length-1;
       const img=await load(a[last]);
       for(let n=last+1;n<=12;n++)a[n]=icon(img,n);
     }));return;
   }
   const [gear,scene]=await Promise.all([load('gear.png'),load('venues.png')]);
   const row=chapter-2,back=make(474,263);
   back.getContext('2d').drawImage(scene,Math.round(row%3*482.67)+4,Math.round(Math.floor(row/3)*271.5)+4,474,263,0,0,474,263);
   const bg='url("'+back.toDataURL()+'")';
   document.body.style.setProperty('--team-academy-sun',bg);
   const surface=document.querySelector('.scene');
   surface.style.setProperty('background',bg+' center / 100% 100% no-repeat','important');
   ids.forEach((id,i)=>{
     const chain=chains[id],p=producers[chain.producerId],src=cut(gear,row,i);
     p.artwork=icon(src,0);p.artworks=[null,p.artwork,p.artwork,p.artwork];
     for(let n=1;n<=12;n++)chain.assets[n]=icon(src,n);
   });
 })();
})();
