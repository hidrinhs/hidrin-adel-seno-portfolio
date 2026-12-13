/* Eine einzige Papierrolle, die sich auf der Stelle dreht. Der Inhalt (Name → Weg → Arbeiten)
   läuft beim Scrollen über ihre Vorderseite. Im Intro schweben die Buchstaben des Namens
   frei im Raum und setzen sich dann auf die Rolle. Gezeichnet auf einem 2D-Canvas,
   damit alles auch per Doppelklick auf die Datei (file://) läuft. */

/* Die Arbeiten stehen in arbeiten.js. Die Bilder sind beim Start schon geladen (window.BILDER). */

let neuZeichnen=true;
/* ---------- Bahn: Maße in Bahn-Einheiten (Höhe H) ---------- */
const H=768, R_AUSSEN=1000;
const SERIF="Georgia,'Times New Roman',serif", SANS="'Segoe UI',system-ui,sans-serif";
const PAPIER='#eef0f2', TINTE='#3f454d', LEISE='#7b838d';

const NAME_MITTE=3400, WEG_START=4750, WEG_BREITE=4100;
let cursor=WEG_START+WEG_BREITE+100;
const BILD_OBEN=190,BILD_H=H-BILD_OBEN-62,BILD_LUFT=34,BILD_MAX=2300;
const panele=projekte.map(p=>{
  const bilder=p.bahn||p.images;
  const liste=bilder.slice(0,4);
  // Jedes Bild ganz und im eigenen Format; alle gleich hoch, nebeneinander wie aufgelegte Abzüge
  const hoch=BILD_H,formate=liste.map(f=>{const im=BILDER[f];return im&&im.naturalWidth?im.naturalWidth/im.naturalHeight:.75});
  let breiten=formate.map(a=>hoch*a),summe=breiten.reduce((x,y)=>x+y,0)+BILD_LUFT*(liste.length-1),faktor=Math.min(1,BILD_MAX/summe);
  breiten=breiten.map(b=>b*faktor);summe=summe*faktor;
  const breite=Math.max(summe,760);
  const panel={p,x:cursor,w:breite,bilder:liste,hoch:hoch*faktor,breiten};
  cursor+=breite+420;
  return panel;
});
const END_START=cursor, END_MITTE=END_START+750, L=END_MITTE+3200+Math.PI*2*R_AUSSEN;

/* Kacheln mit Überlappung: jeder Bahnstreifen liegt komplett in einer Kachel */
const KW=2048, UEBER=96, kacheln=[];
for(let i=0;i*KW<L;i++){const c=document.createElement('canvas');c.width=KW+UEBER;c.height=H;kacheln.push(c)}

function male(x0,w,fn){
  kacheln.forEach((c,i)=>{
    const links=i*KW; if(x0>=links+KW+UEBER||x0+w<=links)return;
    const g=c.getContext('2d');g.save();g.translate(-links,0);g.beginPath();g.rect(x0,0,w,H);g.clip();fn(g);g.restore();
  });
}
function grund(g,x,w){g.fillStyle=PAPIER;g.fillRect(x,0,w,H)}

male(0,L,g=>{grund(g,0,L)});

// Titel: Buchstaben einzeln, damit sie sich auf dem Papier animieren lassen
const titel=[];
function neuerTitel(text,x,y,font,farbe){
  const c=kacheln[0].getContext('2d');c.font=font;
  const zeichen=[...text].map((ch,i)=>({ch,s:x+c.measureText(text.slice(0,i)).width,i})).filter(l=>l.ch!==' ');
  titel.push({x,ende:x+c.measureText(text).width,y,font,farbe,zeichen});
}
neuerTitel('Mein Weg',WEG_START+60,102,`400 56px ${SERIF}`,TINTE);
panele.forEach(pa=>neuerTitel(pa.p.title,pa.x,102,`400 56px ${SERIF}`,TINTE));
neuerTitel('Raum für',END_START+100,310,`400 118px ${SERIF}`,TINTE);
neuerTitel('neue Ideen.',END_START+100,440,`400 118px ${SERIF}`,TINTE);

// Name: Zeilen und Position jedes Buchstabens (für den Flug im Intro)
const NAMENSZEILEN=[
 {text:'Hidrin A. Seno',font:`400 208px ${SERIF}`,farbe:'#4a5058',y:395},
 {text:'Innenarchitektur',font:`300 74px ${SANS}`,farbe:'#6a717a',y:530}
];
const messen=kacheln[0].getContext('2d');
NAMENSZEILEN.forEach(z=>{messen.font=z.font;z.x=NAME_MITTE-messen.measureText(z.text).width/2});
const buchstaben=[];
NAMENSZEILEN.forEach(z=>{[...z.text].forEach((ch,i)=>{
  messen.font=z.font;
  if(ch!==' ')buchstaben.push({ch,font:z.font,farbe:z.farbe,s:z.x+messen.measureText(z.text.slice(0,i)).width,y:z.y});
})});
function maleName(){male(NAME_MITTE-1250,2500,g=>{
  g.textAlign='left';g.textBaseline='alphabetic';
  NAMENSZEILEN.forEach(z=>{g.font=z.font;g.fillStyle=z.farbe;g.fillText(z.text,z.x,z.y)});
})}

// Weg: Linie mit vier Stationen und Skizzen
const stationen=[
 {x:.10,zeit:'2018 – 2022',t:['IT-Ausbildung'],o:['Beckum & Bielefeld'],haus:0},
 {x:.36,zeit:'2022 – 2023',t:['Architekturstudium','in Heidelberg'],o:[],haus:1},
 {x:.62,zeit:'seit 09 / 2025',t:['Innenarchitekturstudium an der','Detmolder Schule für Gestaltung'],o:[],haus:2},
 {x:.88,zeit:'2022 – 2026',t:['Praktische Erfahrungen:','Architektur & Handwerk'],o:[],haus:3}
];
function skizze(g,cx,cy,s,typ){
  const B=[-1,-.25,1,.25];
  g.save();g.translate(cx,cy);g.scale(s,s);g.strokeStyle='#5d646d';g.lineWidth=1.5/s*1.25;g.lineCap='round';
  const qu=(x,y,w,h,d)=>{ // Quader in Parallelperspektive
    const dx=d*.8,dy=-d*.42;g.beginPath();
    g.rect(x,y,w,h);g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.lineTo(x+w+dx,y+dy);g.lineTo(x+w,y);
    g.moveTo(x+w+dx,y+dy);g.lineTo(x+w+dx,y+h+dy);g.lineTo(x+w,y+h);g.stroke();
  };
  if(typ===0){qu(-120,-40,170,90,70);qu(-70,-110,120,70,55);g.strokeRect(-95,-10,40,60);g.strokeRect(-30,-15,55,35)}
  if(typ===1){qu(-140,-60,120,110,70);qu(-20,-20,140,70,70);g.strokeRect(-115,-30,30,40);g.strokeRect(10,0,80,30);g.beginPath();g.moveTo(-160,-60);g.lineTo(-10,-60);g.stroke()}
  if(typ===2){qu(-130,-20,230,70,80);qu(-90,-90,120,70,60);g.beginPath();for(let i=0;i<6;i++){g.moveTo(-110+i*36,-20);g.lineTo(-110+i*36,50)}g.stroke()}
  if(typ===3){g.beginPath();g.moveTo(-130,50);g.lineTo(-130,-30);g.lineTo(-40,-100);g.lineTo(50,-30);g.lineTo(50,50);g.closePath();g.moveTo(-40,-100);g.lineTo(60,-140);g.lineTo(150,-70);g.lineTo(50,-30);g.moveTo(150,-70);g.lineTo(150,15);g.lineTo(50,50);g.moveTo(-160,-8);g.lineTo(-40,-100);g.moveTo(-70,50);g.lineTo(-70,-5);g.lineTo(-20,-5);g.lineTo(-20,50);g.stroke()}
  g.strokeStyle='#5d646d66';g.beginPath();g.moveTo(-180,62);g.lineTo(180,62);g.stroke();
  g.restore();
}
male(WEG_START,WEG_BREITE,g=>{
  const X=f=>WEG_START+f*WEG_BREITE;
  const welle=x=>470+Math.sin((x-WEG_START)/WEG_BREITE*Math.PI*4.1)*40;
  g.strokeStyle='#59606a';g.lineWidth=2.5;g.beginPath();
  for(let x=WEG_START;x<=WEG_START+WEG_BREITE;x+=12){x===WEG_START?g.moveTo(x,welle(x)):g.lineTo(x,welle(x))}g.stroke();
  stationen.forEach(s=>{
    const x=X(s.x),y=welle(x);
    skizze(g,x,250,1.05,s.haus);
    g.fillStyle=PAPIER;g.strokeStyle='#3f454d';g.lineWidth=3;g.beginPath();g.arc(x,y,10,0,7);g.fill();g.stroke();
    g.textAlign='center';g.fillStyle=LEISE;g.font=`400 26px ${SANS}`;g.fillText(s.zeit,x,y+62);
    g.fillStyle=TINTE;g.font=`500 38px ${SANS}`;
    s.t.concat(s.o).forEach((z,i)=>g.fillText(z,x,y+112+i*48));
  });
});

// Ende
male(END_START,1500,g=>{
  g.textAlign='left';g.fillStyle=LEISE;g.font=`400 34px ${SANS}`;g.fillText('Hidrin Adel Seno · Innenarchitektur · Bielefeld / Detmold',END_START+100,560);
});

// Projekte: erst Überschrift und Rahmen, Bilder sobald geladen
function zeichnePanel(pa){
  const {p,x,w}=pa;
  male(x-10,w+20,g=>{
    grund(g,x-10,w+20);
        g.fillStyle=LEISE;g.font=`400 26px ${SANS}`;g.fillText(p.category,x,146);
    g.textAlign='right';g.fillText(String(panele.indexOf(pa)+1).padStart(2,'0'),x+w,102);
    let bx=x;
    pa.bilder.forEach((datei,i)=>{
      const bw=pa.breiten[i],bh=pa.hoch,by=BILD_OBEN+(BILD_H-bh);
      const im=BILDER[datei];
      // weißer Rand und weicher Schatten: das Bild liegt auf dem Papier
      g.save();g.shadowColor='rgba(40,50,64,.22)';g.shadowBlur=26;g.shadowOffsetY=10;
      g.fillStyle='#fbfbfc';g.fillRect(bx-9,by-9,bw+18,bh+18);g.restore();
      if(im&&im.naturalWidth)g.drawImage(im,bx,by,bw,bh);
      else{g.fillStyle='#e0e4e8';g.fillRect(bx,by,bw,bh)}
      bx+=bw+BILD_LUFT;
    });
  });
}
panele.forEach(zeichnePanel);

/* ---------- Rolle ---------- */
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const canvas=document.getElementById('bahn'),ctx=canvas.getContext('2d');
let W=0,VH=0,DPR=1,kZu=.4,kLesen=.4,seitenHoehe=1,lappen=2000,rolleX=0,P_ENDE=END_MITTE;
const R_LESEN=620; // die Rolle wird beim Abwickeln dünner

function groesse(){
  DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;VH=innerHeight;
  canvas.width=W*DPR;canvas.height=VH*DPR;
  kLesen=W<700?VH*.36/H:Math.min(W*.42/(2*R_LESEN),VH*.5/H);
  kZu=Math.min(W*.62/(2*R_AUSSEN),VH*.62/(H+2*R_AUSSEN*.3),W*.84/1550)*(W<700?1.35:1);
  kZu=Math.min(kZu,W*.84/1550);
  // Rolle rechts, Papierstück nach links mit sichtbarem Ende
  rolleX=W<700?W*.42:W*.5-R_LESEN*kLesen*1.06;
  lappen=(W/2+rolleX-(W<700?-30:W*.07))/kLesen;
  P_ENDE=END_MITTE+lappen/2;
  seitenHoehe=Math.max(VH*4,(P_ENDE-NAME_MITTE)*kLesen*.9);
  document.body.style.height=seitenHoehe+VH+'px';
  neuZeichnen=true;
}
addEventListener('resize',groesse);groesse();

const reduziert=matchMedia('(prefers-reduced-motion: reduce)').matches;
let tSoll=0,tIst=0;
const liste=document.getElementById('liste');
const verlauf=()=>Math.max(0,Math.min(1,scrollY/seitenHoehe));
function zuBahn(t){return NAME_MITTE+Math.max(0,(t-.015)/.985)*(P_ENDE-NAME_MITTE)}
let treffer=[];
// Physik: Maus (normiert), Scrollschwung, Papierwelle, Wölbung unter der Maus
const phys={mx:0,my:0,mxV:0,myV:0,zx:0,zy:0,tV:0,welle:0,welleV:0,ha:0,haV:0,hs:0,hZiel:0,hAn:false,q:1,dtSchnitt:16};

/* Intro: Buchstaben schweben frei und setzen sich dann nacheinander auf die Rolle */
const INTRO={schweben:1700,abstand:38,flug:1250};
INTRO.ende=INTRO.schweben+INTRO.abstand*buchstaben.length+INTRO.flug;
let introStart=null,introFertig=false;
buchstaben.forEach((b,i)=>{
  const z=(n)=>{const v=Math.sin((i+1)*n*12.9898)*43758.5453;return v-Math.floor(v)};
  Object.assign(b,{fx:.07+.86*z(1),fy:.1+.8*z(2),fg:.55+1.1*z(3),fr:(z(4)-.5)*1.1,ph:z(5)*6.28,rand:z(6)});
});
function introEnde(){if(introFertig)return;introFertig=true;maleName();neuZeichnen=true}

function zeichne(t,jetzt=0){
  const p=zuBahn(t), z=smooth(.004,.1,t), E=z;
  const k=mix(kZu,kLesen,z), phi=mix(.3,.2,z)+phys.my*.035, D=5600, cx=rolleX*E+phys.mx*16;
  const cosP=Math.cos(phi),sinP=Math.sin(phi);
  const r=mix(R_AUSSEN,R_LESEN,z)*mix(1,.9,t);
  const ie=introFertig?1:smooth(600,INTRO.schweben+500,jetzt);
  const mitteY=VH*.5-r*sinP*k*.42+(1-ie)*VH*.95;
  const proj=(x,y,zw)=>{
    const dep=(zw-r)*cosP-y*sinP, f=D/(D-dep);
    return [W/2+cx+x*k*f, mitteY+(y*cosP+zw*sinP)*k*f];
  };

  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.clearRect(0,0,W,VH);

  // Schatten
  const sy=mitteY+(H*.5*cosP+r*sinP)*k+VH*.09, sr=r*k*1.25;
  if(E>.02){ctx.save();ctx.translate(W/2+cx-lappen*k*.5,sy);ctx.scale(1,.055);
    const lr=lappen*k*.75,lg=ctx.createRadialGradient(0,0,0,0,0,lr);lg.addColorStop(0,`rgba(70,80,95,${.22*E})`);lg.addColorStop(1,'rgba(70,80,95,0)');
    ctx.fillStyle=lg;ctx.beginPath();ctx.arc(0,0,lr,0,7);ctx.fill();ctx.restore()}
  ctx.save();ctx.translate(W/2+cx,sy);ctx.scale(1,.11);
  const sg=ctx.createRadialGradient(0,0,0,0,0,sr);sg.addColorStop(0,`rgba(70,80,95,${.34*ie})`);sg.addColorStop(1,'rgba(70,80,95,0)');
  ctx.fillStyle=sg;ctx.beginPath();ctx.arc(0,0,sr,0,7);ctx.fill();ctx.restore();

  const st=[];
  const streifen=(x0,z0,x1,z1,al,extra,d0=0,d1=0)=>{
    st.push(Object.assign({tl:proj(x0,-H/2+d0,z0),bl:proj(x0,H/2+d0,z0),tr:proj(x1,-H/2+d1,z1),br:proj(x1,H/2+d1,z1),alpha:al,tiefe:(z0+z1)/2},extra));
  };
  const schritt=(W<700?20:14)*phys.q;
  const beule=s=>{if(phys.ha<.002)return 0;const d=(s-phys.hs)/430;return phys.ha*Math.exp(-d*d)};
  // Papierstück links der Vorderkante: erst um die Rolle gelegt, dann flach mit freiem Ende
  const T=mix(Math.PI*r*.92,lappen,E);
  const lage=u=>{const v=u/T,w=-v*Math.PI*.92;const b=beule(p-u);
    return [mix(r*Math.sin(w),-v*lappen,E),mix(r*Math.cos(w),r,E)+b*150,w*(1-E),u*.02*E+phys.welle*v*v*Math.sin(v*5.2)*150*E-b*16]};
  for(let u=T;u>0;u-=schritt){
    const u1=Math.max(0,u-schritt),A=lage(u),B=lage(u1);
    streifen(A[0],A[1],B[0],B[1],(A[2]+B[2])/2,{s0:p-u,s1:p-u1,aussen:true,flach:E>=1},A[3],B[3]);
  }
  // Äußere Lage rechts der Vorderkante, einmal herum
  for(let s=p;s<p+2*Math.PI*r*.93;s+=schritt){
    const a0=(s-p)/r,a1=(s+schritt-p)/r,ra=r-(a0/(2*Math.PI))*r*.1+beule(s)*90,rb=r-(a1/(2*Math.PI))*r*.1+beule(s+schritt)*90;
    streifen(ra*Math.sin(a0),ra*Math.cos(a0),rb*Math.sin(a1),rb*Math.cos(a1),(a0+a1)/2,{s0:s,s1:s+schritt,aussen:true});
  }
  // Innere Wicklungen: drehen sich mit, die Spirale macht die Drehung sichtbar
  const rot=-(p-NAME_MITTE)/r, LAGEN=2.6, a=r*.5/(LAGEN*2*Math.PI), db=.05*phys.q;
  for(let be=0;be<LAGEN*2*Math.PI;be+=db){
    const r0=r*.84-a*be,r1=r*.84-a*(be+db),w0=be+rot,w1=be+db+rot;
    streifen(r0*Math.sin(w0),r0*Math.cos(w0),r1*Math.sin(w1),r1*Math.cos(w1),w0+db/2,{aussen:false});
  }
  st.sort((x,y)=>x.tiefe-y.tiefe);

  treffer=[];
  for(const q of st){
    if(Math.max(q.tl[0],q.tr[0])<-4||Math.min(q.tl[0],q.tr[0])>W+4)continue;
    const a=q.tr[0]-q.tl[0],b=q.tr[1]-q.tl[1],c=q.bl[0]-q.tl[0],d=q.bl[1]-q.tl[1];
    const vorn=a>0, nz=Math.cos(q.alpha), sh=(1-Math.max(0,nz))*.5+.015;
    ctx.setTransform(a*DPR,b*DPR,c*DPR,d*DPR,q.tl[0]*DPR,q.tl[1]*DPR);
    if(vorn&&q.aussen){
      // Jeder Streifen überdeckt seinen schon gemalten, weiter hinten liegenden Nachbarn:
      // Bild und Schatten nutzen dieselbe Fläche, so entstehen keine Haarlinien.
      const sw=q.s1-q.s0,ueb=Math.min(1.5/Math.max(.2,a),.6);
      const mittig=Math.abs(q.alpha)<sw/r*1.5,rechts=q.alpha>0&&q.s0>=p;
      const x0=rechts&&!mittig?0:-ueb,breite=mittig?1+2*ueb:1+ueb;
      const S=Math.max(0,q.s0+x0*sw),ki=Math.min(kacheln.length-1,Math.floor(S/KW));
      ctx.drawImage(kacheln[ki],S-ki*KW,0,sw*breite,H,x0,0,breite,1);
      if(sh>.012){ctx.fillStyle=`rgba(62,72,88,${sh.toFixed(3)})`;ctx.fillRect(x0,0,breite,1)}
      if(Math.abs(q.alpha)<1.25&&q.s1<=p+r)treffer.push(q);
    }else if(vorn){
      const g=Math.round(mix(238,150,sh));ctx.fillStyle=`rgb(${g},${g+2},${g+5})`;ctx.fillRect(-.3,0,1.6,1);
    }else{
      const h=Math.round(mix(176,226,Math.max(0,-nz)));ctx.fillStyle=`rgb(${h},${h+3},${h+8})`;ctx.fillRect(a<0?-.3:0,0,1.6,1);
    }
    ctx.setTransform(DPR,0,0,DPR,0,0);
    ctx.strokeStyle=vorn?'rgba(255,255,255,.55)':'rgba(120,130,142,.45)';ctx.lineWidth=.8;
    ctx.beginPath();ctx.moveTo(q.tl[0],q.tl[1]);ctx.lineTo(q.tr[0],q.tr[1]);ctx.stroke();
  }

  // Titel: Buchstaben steigen nacheinander ein, sobald sie aus der Rolle kommen (auch rückwärts)
  ctx.textAlign='left';ctx.textBaseline='alphabetic';
  const ort=(sx,yw)=>{
    if(sx>=p){const a=(sx-p)/r;if(a>1.42)return null;const q=r-(a/(2*Math.PI))*r*.1+beule(sx)*90;return proj(q*Math.sin(a),yw,q*Math.cos(a))}
    const u=p-sx;if(u>T-6)return null;const A=lage(u);return proj(A[0],yw+A[3],A[1]);
  };
  for(const ti of titel){
    if(ti.ende<p-T||ti.x>p+r*1.42)continue;
    ctx.font=ti.font;ctx.fillStyle=ti.farbe;
    const yw=ti.y-H/2;
    for(const l of ti.zeichen){
      let e=reduziert?1:Math.max(0,Math.min(1,(p+r*.9-l.s-l.i*20)/330));
      if(e<=0)continue;
      const c1=1.70158,c3=c1+1,ease=1+c3*Math.pow(e-1,3)+c1*Math.pow(e-1,2);
      const Y=yw+(1-ease)*62;
      const P=ort(l.s,Y),Pa=ort(l.s+1,Y),Pc=ort(l.s,Y+1);if(!P||!Pa||!Pc)continue;
      const dr=(1-e)*.3,cr=Math.cos(dr),sr2=Math.sin(dr),ax=Pa[0]-P[0],ay=Pa[1]-P[1],bx=Pc[0]-P[0],by=Pc[1]-P[1];
      ctx.setTransform((ax*cr+bx*sr2)*DPR,(ay*cr+by*sr2)*DPR,(bx*cr-ax*sr2)*DPR,(by*cr-ay*sr2)*DPR,P[0]*DPR,P[1]*DPR);
      ctx.globalAlpha=Math.min(1,e*1.6);ctx.fillText(l.ch,0,0);
    }
    ctx.globalAlpha=1;
  }
  ctx.setTransform(DPR,0,0,DPR,0,0);

  // Schwebende Buchstaben
  if(!introFertig){
    const groesseBasis=k*Math.max(.8,Math.min(1.25,W/1200));
    buchstaben.forEach((l,i)=>{
      const start=INTRO.schweben+i*INTRO.abstand;
      let e=Math.max(0,Math.min(1,(jetzt-start)/INTRO.flug));
      e=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;
      const zeit=jetzt/1000,m=groesseBasis*l.fg,dr=l.fr+Math.sin(zeit*.7+l.ph)*.14;
      const fx=W*l.fx+Math.sin(zeit*.55+l.ph)*W*.018,fy=VH*l.fy+Math.cos(zeit*.8+l.ph*1.7)*VH*.022;
      const al=(l.s-p)/r*(l.s<p?1:1),yw=l.y-H/2;
      const P=proj(r*Math.sin(al),yw,r*Math.cos(al));
      const al2=al+1/r,Pa=proj(r*Math.sin(al2),yw,r*Math.cos(al2)),Pc=proj(r*Math.sin(al),yw+1,r*Math.cos(al));
      const ta=Pa[0]-P[0],tb=Pa[1]-P[1],tc=Pc[0]-P[0],td=Pc[1]-P[1];
      const bogen=Math.sin(e*Math.PI)*-VH*.05*(l.rand-.3);
      ctx.setTransform(mix(m*Math.cos(dr),ta,e)*DPR,mix(m*Math.sin(dr),tb,e)*DPR,mix(-m*Math.sin(dr),tc,e)*DPR,mix(m*Math.cos(dr),td,e)*DPR,mix(fx,P[0],e)*DPR,(mix(fy,P[1],e)+bogen)*DPR);
      ctx.globalAlpha=smooth(i*25,500+i*25,jetzt);
      ctx.font=l.font;ctx.fillStyle=l.farbe;ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText(l.ch,0,0);
    });
    ctx.globalAlpha=1;
  }
  ctx.setTransform(DPR,0,0,DPR,0,0);
}

let letzteZeit=0;
function schleife(jetzt){
  if(introStart===null)introStart=jetzt;
  const im=jetzt-introStart;
  if(!introFertig&&(reduziert||scrollY>20||im>INTRO.ende))introEnde();
  tSoll=verlauf();
  const P=phys,alt=[tIst,P.mx,P.my,P.ha,P.welle,P.hs];
  if(reduziert){tIst=tSoll}
  else{
    // Rolle folgt dem Scrollen mit etwas Masse und schwingt leicht nach
    P.tV+=(tSoll-tIst)*.022;P.tV*=.76;tIst+=P.tV;
    if(Math.abs(tSoll-tIst)<.00003&&Math.abs(P.tV)<.00003){tIst=tSoll;P.tV=0}
    // Papierende schwingt mit der Scrollgeschwindigkeit
    P.welleV+=(Math.max(-1,Math.min(1,P.tV*260))-P.welle)*.05;P.welleV*=.9;P.welle+=P.welleV;
    if(Math.abs(P.welle)<.002&&Math.abs(P.welleV)<.002){P.welle=0;P.welleV=0}
    // Rolle neigt sich zur Maus
    P.mxV+=(P.zx-P.mx)*.03;P.mxV*=.82;P.mx+=P.mxV;
    P.myV+=(P.zy-P.my)*.03;P.myV*=.82;P.my+=P.myV;
    if(Math.abs(P.zx-P.mx)<.001&&Math.abs(P.mxV)<.001){P.mx=P.zx;P.mxV=0}
    if(Math.abs(P.zy-P.my)<.001&&Math.abs(P.myV)<.001){P.my=P.zy;P.myV=0}
    // Papier wölbt sich unter der Maus
    P.haV+=((P.hAn&&!dialog.open?1:0)-P.ha)*.09;P.haV*=.74;P.ha+=P.haV;
    if(Math.abs(P.ha-(P.hAn&&!dialog.open?1:0))<.002&&Math.abs(P.haV)<.002){P.ha=P.hAn&&!dialog.open?1:0;P.haV=0}
    P.hs+=(P.hZiel-P.hs)*.16;
    if(Math.abs(P.hZiel-P.hs)<.5)P.hs=P.hZiel;
  }
  const geaendert=[tIst,P.mx,P.my,P.ha,P.welle,P.hs].some((v,i)=>v!==alt[i]);
  if(geaendert||neuZeichnen||!introFertig){
    zeichne(tIst,im);neuZeichnen=false;
    // Auf langsamen Rechnern gröber zeichnen statt ruckeln
    const dt=jetzt-letzteZeit;P.dtSchnitt+=(dt-P.dtSchnitt)*.08;
    if(P.dtSchnitt>34&&P.q<2)P.q=2;else if(P.dtSchnitt<18&&P.q>1)P.q=1;
  }
  letzteZeit=jetzt;
  document.getElementById('hinweis').classList.toggle('weg',!introFertig||tIst>.012);
  liste.parentElement.classList.toggle('sichtbar',reduziert||tIst>tFuer(panele[0].x));
  requestAnimationFrame(schleife);
}

/* ---------- Hintergrund: gespanntes Zeichenraster, das auf die Maus reagiert ---------- */
const netz={c:document.getElementById('grund'),px:null,py:null,vx:null,vy:null,sp:0,ze:0,mx:-999,my:-999,mdx:0,mdy:0,wach:true};
netz.g=netz.c.getContext('2d');
function grundAufbau(){
  const G=netz,d=Math.min(devicePixelRatio||1,2);G.d=d;G.c.width=innerWidth*d;G.c.height=innerHeight*d;
  G.abst=innerWidth<700?44:54;G.sp=Math.ceil(innerWidth/G.abst)+3;G.ze=Math.ceil(innerHeight/G.abst)+3;
  const n=G.sp*G.ze;G.px=new Float32Array(n);G.py=new Float32Array(n);G.vx=new Float32Array(n);G.vy=new Float32Array(n);G.wach=true;
}
addEventListener('resize',grundAufbau);grundAufbau();
function grundLauf(){
  const G=netz,{sp,ze,abst,px,py,vx,vy}=G;
  if(G.wach&&!reduziert&&!dialog.open){
    let energie=0;const R2=170*170;
    for(let j=1;j<ze-1;j++)for(let i=1;i<sp-1;i++){
      const n=j*sp+i,x=(i-1)*abst,y=(j-1)*abst;
      // Spannung zu den Nachbarn + Rückstellung: Wellen laufen durchs Raster
      let ax=(px[n-1]+px[n+1]+px[n-sp]+px[n+sp]-4*px[n])*.11-px[n]*.018;
      let ay=(py[n-1]+py[n+1]+py[n-sp]+py[n+sp]-4*py[n])*.11-py[n]*.018;
      const dx=x+px[n]-G.mx,dy=y+py[n]-G.my,d2=dx*dx+dy*dy;
      if(d2<R2){const f=(1-d2/R2),l=Math.sqrt(d2)||1;ax+=dx/l*f*1.5+G.mdx*f*.09;ay+=dy/l*f*1.5+G.mdy*f*.09}
      vx[n]=(vx[n]+ax)*.9;vy[n]=(vy[n]+ay)*.9;px[n]+=vx[n];py[n]+=vy[n];
      energie+=Math.abs(vx[n])+Math.abs(vy[n]);
    }
    G.mdx*=.8;G.mdy*=.8;
    if(energie<.6&&G.mx<-500)G.wach=false;
    grundZeichnen();
  }else if(G.neu){grundZeichnen()}
  G.neu=false;
  requestAnimationFrame(grundLauf);
}
function grundZeichnen(){
  const G=netz,g=G.g,{sp,ze,abst,px,py}=G;
  g.setTransform(G.d,0,0,G.d,0,0);g.clearRect(0,0,innerWidth,innerHeight);
  const lage=(i,j)=>{const n=j*sp+i;return[(i-1)*abst+px[n],(j-1)*abst+py[n]]};
  g.beginPath();
  for(let j=0;j<ze;j++){for(let i=0;i<sp;i++){const[x,y]=lage(i,j);i?g.lineTo(x,y):g.moveTo(x,y)}}
  for(let i=0;i<sp;i++){for(let j=0;j<ze;j++){const[x,y]=lage(i,j);j?g.lineTo(x,y):g.moveTo(x,y)}}
  g.strokeStyle='rgba(74,86,104,.1)';g.lineWidth=.8;g.stroke();
  // Nähe zur Maus: kobaltblauer Schein auf dem Raster
  if(G.mx>-500){
    const v=g.createRadialGradient(G.mx,G.my,0,G.mx,G.my,210);v.addColorStop(0,'rgba(58,84,190,.5)');v.addColorStop(1,'rgba(58,84,190,0)');
    g.strokeStyle=v;g.lineWidth=1;g.stroke();
    const f=g.createRadialGradient(G.mx,G.my,0,G.mx,G.my,240);f.addColorStop(0,'rgba(255,255,255,.3)');f.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=f;g.fillRect(G.mx-240,G.my-240,480,480);
  }
}
netz.neu=true;

/* ---------- Bedienung ---------- */
function papierBei(cx,cy){
  for(const q of treffer){
    const l=Math.min(q.tl[0],q.tr[0]),r=Math.max(q.tl[0],q.tr[0]);
    if(cx<l-1||cx>r+1)continue;
    if(cy<Math.min(q.tl[1],q.tr[1])||cy>Math.max(q.bl[1],q.br[1]))return null;
    return mix(q.s0,q.s1,(cx-l)/Math.max(.01,r-l));
  }
  return null;
}
function panelBei(cx,cy){
  for(const q of treffer){
    const l=Math.min(q.tl[0],q.tr[0]),r=Math.max(q.tl[0],q.tr[0]);
    if(cx<l-1||cx>r+1)continue;
    if(cy<Math.min(q.tl[1],q.tr[1])||cy>Math.max(q.bl[1],q.br[1]))return null;
    const s=mix(q.s0,q.s1,(cx-l)/Math.max(.01,r-l));
    return panele.find(pa=>s>=pa.x&&s<=pa.x+pa.w)||null;
  }
  return null;
}
addEventListener('pointermove',ev=>{
  if(dialog.open)return;
  const G=netz;
  if(G.mx>-500){G.mdx=ev.clientX-G.mx;G.mdy=ev.clientY-G.my}
  G.mx=ev.clientX;G.my=ev.clientY;G.wach=true;
  phys.zx=ev.clientX/W*2-1;phys.zy=ev.clientY/VH*2-1;
  // Auf dem Papier? Dann wölbt es sich dort
  const pa=panelBei(ev.clientX,ev.clientY);
  canvas.classList.toggle('zeigt',!!pa);
  const st=papierBei(ev.clientX,ev.clientY);
  if(st!==null){if(!phys.hAn&&phys.ha<.05)phys.hs=st;phys.hZiel=st;phys.hAn=true}else phys.hAn=false;
},{passive:true});
document.addEventListener('pointerleave',()=>{netz.mx=-999;netz.my=-999;phys.zx=0;phys.zy=0;phys.hAn=false});
canvas.addEventListener('click',ev=>{const pa=panelBei(ev.clientX,ev.clientY);if(pa)oeffne(pa.p)});

/* ---------- Projektansicht: flacher Bilderring mit Physik. Das Bild unter der Maus wächst
   und erscheint groß in der Mitte. ---------- */
const dialog=document.getElementById('projekt');let opener=null;
const ring={el:null,stuecke:[],n:0,echt:0,medien:[],w:0,wV:0,R:0,gr:0,cx:0,cy:0,mx:-9999,my:-9999,lauf:0,wahl:-1,zug:null,feder:[]};
const TITEL_ANIM=t=>{let i=0;return t.split(' ').map(w=>`<span class="wort">${[...w].map(c=>`<span style="animation-delay:${(i++)*28}ms">${c}</span>`).join('')}</span>`+(i++,'')).join(' ')};

function oeffne(p){
  opener=document.activeElement;
  const medien=[...p.images.map((b,i)=>({typ:'bild',src:b,alt:`${p.title} – Ansicht ${i+1}`})),...[p.video,p.video2].filter(Boolean).map((v,i)=>({typ:'video',src:v,alt:`${p.title} – Projektvideo ${i+1}`}))];
  const erstesBild=medien.find(m=>m.typ==='bild').src;
  const n=medien.length>1?medien.length*Math.ceil(14/medien.length):0;
  const plaetze=Array.from({length:n},(_,i)=>({...medien[i%medien.length],echt:i%medien.length,kopie:i>=medien.length}));
  document.getElementById('detail').innerHTML=`<header class="kopf"><span class="kat">${p.category}</span><h2 aria-label="${p.title}"><span aria-hidden="true">${TITEL_ANIM(p.title)}</span></h2><p>${p.summary}${p.text?' '+p.text:''}</p>
    <div class="steuerung"><button class="dreh" id="zurueck" aria-label="Vorheriges Bild">←</button><span id="stand" aria-live="polite"></span><button class="dreh" id="weiter" aria-label="Nächstes Bild">→</button><button class="ringknopf" id="ringknopf" hidden>Alle Bilder</button></div></header>
  <div class="buehne" id="buehne"><div class="mitte" id="mitte"></div><div class="ring" id="ring">${plaetze.map((m,i)=>`<button class="stueck${m.typ==='video'?' film':''}" data-i="${i}" data-echt="${m.echt}"${m.kopie?' tabindex="-1" aria-hidden="true"':` aria-label="${m.alt}"`}><img src="${A(m.typ==='bild'?m.src:erstesBild)}" alt="" draggable="false"></button>`).join('')}</div></div>`;
  ring.medien=medien;ring.echt=medien.length;ring.n=n;
  dialog.showModal();document.body.classList.add('offen');
  dialog.classList.toggle('einzeln',medien.length<2);
  ring.gross=false;dialog.classList.remove('gross-an');
  ringAufbauen();ringWahl(0);
  document.getElementById('zurueck').onclick=()=>ringSchritt(-1);
  document.getElementById('weiter').onclick=()=>ringSchritt(1);
  cancelAnimationFrame(ring.lauf);ring.lauf=requestAnimationFrame(ringLauf);
}
function ringAufbauen(){
  const b=document.getElementById('buehne'),r=b.getBoundingClientRect();
  ring.el=document.getElementById('ring');ring.stuecke=[...ring.el.children];
  ring.cx=r.left+r.width/2;ring.cy=r.top+r.height/2;
  const D=Math.min(r.width,r.height);
  const m=document.getElementById('mitte');
  if(!ring.n||ring.gross){if(!ring.n){ring.gr=0;ring.R=0}m.style.width=r.width*.94+'px';m.style.height=r.height*.94+'px'}
  else{
    ring.gr=Math.max(26,Math.min(2*Math.PI*(D/2)/ring.n*.72,D*.12));
    ring.R=D/2-ring.gr*1.05;
    ring.el.style.setProperty('--g',ring.gr+'px');
    const seite=(ring.R-ring.gr*.95)*2*.74;m.style.width=m.style.height=seite+'px';
  }
  ring.feder=ring.stuecke.map((_,i)=>ring.feder[i]||{s:1,sV:0,o:0,oV:0,g:0});
}
// Großes Bild in der Mitte
function ringWahl(echt){
  if(echt===ring.wahl)return;ring.wahl=echt;
  const m=ring.medien[echt],box=document.getElementById('mitte');if(!box)return;
  const alt=box.querySelector('video');if(alt)alt.pause();
  box.innerHTML=m.typ==='bild'?`<img class="gross" src="${A(m.src)}" alt="${m.alt}" draggable="false">`:`<video class="gross" src="${A(m.src)}" controls playsinline preload="metadata" aria-label="${m.alt}"></video>`;
  document.getElementById('stand').textContent=`${echt+1} / ${ring.echt}`;
}
function ringSchritt(d){ringWahl((ring.wahl+d+ring.echt)%ring.echt);ring.wV+=d*.012}
function ringLauf(){
  const R=ring,n=R.n;
  // Drehung mit Schwung; ruht, sobald die Maus an den Bildern ist
  const dm=Math.hypot(R.mx-R.cx,R.my-R.cy),amRing=Math.abs(dm-R.R)<R.gr*2.2;
  if(!R.zug&&!reduziert){R.wV+=((amRing?0:.0012)-R.wV)*.03;R.w+=R.wV}
  let beste=-1,bestD=1e9;
  R.stuecke.forEach((el,i)=>{
    const f=R.feder[i],th=i/n*Math.PI*2+R.w-Math.PI/2;
    const x0=R.cx+Math.cos(th)*R.R,y0=R.cy+Math.sin(th)*R.R,d=Math.hypot(x0-R.mx,y0-R.my);
    if(d<bestD){bestD=d;beste=i}
    const nah=Math.exp(-Math.pow(d/(R.gr*2.1),2));f.g=nah;
    if(reduziert){f.s=1+nah*1.5;f.o=nah*R.gr*.5}
    else{
      // Federn: Größe und Herausdrücken nach außen
      f.sV+=(1+nah*1.55-f.s)*.14;f.sV*=.7;f.s+=f.sV;
      f.oV+=(nah*R.gr*.65-f.o)*.12;f.oV*=.72;f.o+=f.oV;
    }
    const x=Math.cos(th)*(R.R+f.o),y=Math.sin(th)*(R.R+f.o);
    // Unter der Maus richtet sich das Bild auf
    const dreh=(th+Math.PI/2)*(1-Math.min(1,nah*1.3));
    el.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${dreh}rad) scale(${f.s.toFixed(3)})`;
    el.style.zIndex=Math.round(f.s*20);
    el.classList.toggle('aktiv',Number(el.dataset.echt)===R.wahl);
  });
  // Bild unter der Maus groß zeigen
  if(!R.zug&&!R.gross&&beste>=0&&bestD<R.gr*1.5)ringWahl(Number(R.stuecke[beste].dataset.echt));
  R.lauf=requestAnimationFrame(ringLauf);
}
// Maus, Ziehen, Mausrad, Tasten
dialog.addEventListener('pointermove',ev=>{
  ring.mx=ev.clientX;ring.my=ev.clientY;
  if(ring.zug){
    const w=Math.atan2(ev.clientY-ring.cy,ev.clientX-ring.cx);let d=w-ring.zug.w;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;
    if(!ring.zug.an&&Math.abs(d)*ring.R>5){ring.zug.an=true;ring.gezogen=true}
    if(ring.zug.an){ring.w+=d;ring.wV=d*.6;ring.zug.w=w}
  }
});
dialog.addEventListener('pointerdown',ev=>{
  if(!ring.n||ev.target.closest('video')||!ev.target.closest('#buehne'))return;
  ring.zug={w:Math.atan2(ev.clientY-ring.cy,ev.clientX-ring.cx),an:false};
});
const zugAus=()=>{ring.zug=null};
dialog.addEventListener('pointerup',zugAus);dialog.addEventListener('pointercancel',zugAus);
dialog.addEventListener('pointerleave',()=>{ring.mx=ring.my=-9999;zugAus()});
// Großansicht: ein Bild füllt die Bühne, der Ring tritt zurück
function grossAn(an){
  if(!ring.n)return;ring.gross=an;dialog.classList.toggle('gross-an',an);ringAufbauen();
  const k=document.getElementById('ringknopf');if(k)k.hidden=!an;
}
dialog.addEventListener('click',ev=>{
  if(ring.gezogen){ring.gezogen=false;return}
  if(ev.target.closest('#ringknopf')){grossAn(false);return}
  const b=ev.target.closest('.stueck');
  if(b){ringWahl(Number(b.dataset.echt));grossAn(true);const v=document.querySelector('#mitte video');if(v)v.play().catch(()=>{});return}
  if(ev.target.closest('#mitte img')){grossAn(!ring.gross)}
});
// Esc in der Großansicht: zurück zum Ring statt schließen
dialog.addEventListener('cancel',ev=>{if(ring.gross){ev.preventDefault();grossAn(false)}});
dialog.addEventListener('focusin',ev=>{const b=ev.target.closest&&ev.target.closest('.stueck');if(b)ringWahl(Number(b.dataset.echt))});
dialog.addEventListener('wheel',ev=>{if(!ev.target.closest('#buehne'))return;ev.preventDefault();ring.wV+=(ev.deltaY+ev.deltaX)*.00009},{passive:false});
dialog.addEventListener('keydown',ev=>{
  if(ev.target.tagName==='VIDEO')return;
  if(ev.key==='ArrowRight'){ringSchritt(1);ev.preventDefault()}
  if(ev.key==='ArrowLeft'){ringSchritt(-1);ev.preventDefault()}
});
document.querySelector('.zu').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{cancelAnimationFrame(ring.lauf);ring.gross=false;dialog.classList.remove('gross-an');ring.n=0;ring.wahl=-1;ring.feder=[];ring.mx=ring.my=-9999;dialog.querySelectorAll('video').forEach(v=>v.pause());document.getElementById('detail').innerHTML='';document.body.classList.remove('offen');opener&&opener.focus&&opener.focus()});
addEventListener('resize',()=>{if(dialog.open&&ring.n)ringAufbauen()});

// Scrollposition, bei der eine Stelle der Bahn vorne auf der Rolle steht
function tFuer(s){let lo=0,hi=1;for(let i=0;i<30;i++){const m=(lo+hi)/2;zuBahn(m)<s?lo=m:hi=m}return lo}
function fahre(s,sofort){scrollTo({top:tFuer(s+lappen/2)*seitenHoehe,behavior:(reduziert||sofort)?'auto':'smooth'})}

panele.forEach(pa=>{
  const b=document.createElement('button');b.textContent=pa.p.title;
  b.addEventListener('click',()=>{fahre(pa.x+pa.w/2,true);oeffne(pa.p)});
  liste.appendChild(b);
});
document.querySelectorAll('[data-ziel]').forEach(a=>a.addEventListener('click',ev=>{
  ev.preventDefault();const z=a.dataset.ziel;
  if(z==='start')scrollTo({top:0,behavior:reduziert?'auto':'smooth'});
  if(z==='profil')profilOeffnen(a);
  if(z==='arbeiten')fahre(panele[0].x+panele[0].w/2);
}));

requestAnimationFrame(schleife);requestAnimationFrame(grundLauf);
window.__bahn={tFuer,panele,get hoehe(){return seitenHoehe}};

/* ---------- Profil: Lebenslauf als gut lesbare Ansicht ---------- */
const profil=document.getElementById('profil');let profilVon=null;
function profilOeffnen(von){profilVon=von;profil.showModal();document.body.classList.add('offen');profil.scrollTop=0}
profil.querySelector('.zu').addEventListener('click',()=>profil.close());
profil.addEventListener('click',ev=>{if(ev.target===profil)profil.close()});
profil.addEventListener('close',()=>{document.body.classList.remove('offen');profilVon&&profilVon.focus()});
