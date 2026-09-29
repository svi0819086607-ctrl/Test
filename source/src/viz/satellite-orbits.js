/* Satellites around a rotating Earth + orbit calculator (sc-spacetech). r = 6371 km + h, v = sqrt(GM/r), T = 2 pi sqrt(r^3/GM),
   GM = 3.986e14 m^3/s^2; Earth turns once in 86,164 s. Top view over the North Pole, all orbits drawn in the equatorial plane,
   radial distances squeezed (not to scale). */
M6SIM.register('satellite-orbits',function(root,api){
  var M=Math,GM=3.986e14,RE=6371,SID=86164,W=360,H=328,CX=180,CY=158,R0=34,R1=136;
  var SPEED=[1,5,15,30,60,120],SNAP=[400,550,2000,20200,35786],D0=[],D3=[3,4],tS='',tK=-1;
  function per(h){var r=(RE+h)*1e3;return 2*M.PI*M.sqrt(r*r*r/GM);}
  function spd(h){return M.sqrt(GM/((RE+h)*1e3))/1e3;}
  function rad(h){return R0+(R1-R0)*M.sqrt(h/40000);}
  function hm(s){var m=M.round(s/60),d=M.floor(m/1440),hh=M.floor(m%1440/60);return(d?d+ ' วัน ' :'')+(hh||d?hh+ ' ชม. ' :'')+m%60+ ' นาที';}
  var SAT=[{n:'LEO',h:400},{n:'GPS',h:20200},{n:'GEO',h:35786}].map(function(s){s.T=per(s.h);return s;});
  var st={h:400,t:0,k:4},fmt=api.fmt;

  var cv=api.canvas({aspect:H/W,label:'ภาพมองจากเหนือขั้วโลกเหนือ: โลกหมุน ดาวเทียมวงโคจรต่ำ วงโคจรระยะกลาง (GPS) วงโคจรค้างฟ้า และดาวเทียมที่ตั้งความสูงเอง',onResize:function(){draw();}});
  cv.el.style.cssText='max-width:520px;margin-inline:auto';
  var c=cv.ctx,F11=api.font(11),F12=api.font(12,600),pal;
  function txt(s,x,y,col,al,f){
    c.font=f||F11;c.textAlign=al||'center';c.lineWidth=3.5;c.strokeStyle=pal.panel;c.lineJoin='round';
    c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);
  }
  function dot(r,a,rr,col){c.fillStyle=col;c.beginPath();c.arc(CX+r*M.cos(a),CY-r*M.sin(a),rr,0,7);c.fill();}
  function draw(){
    var z=cv.size,sc=z.dpr*z.w/W,t=st.t,ea=2*M.PI*t/SID,a0=M.PI/2+ea,i,a,r,s;
    pal=api.palette();
    c.setTransform(sc,0,0,sc,0,0);c.clearRect(0,0,W,H);
    c.setLineDash(D3);c.lineWidth=1;c.strokeStyle=pal.ink3;
    for(i=0;i<3;i++){c.beginPath();c.arc(CX,CY,rad(SAT[i].h),0,7);c.stroke();}
    c.strokeStyle=pal.accent;c.lineWidth=1.5;c.beginPath();c.arc(CX,CY,rad(st.h),0,7);c.stroke();
    c.strokeStyle=pal.bad;c.globalAlpha=0.7;c.beginPath();c.moveTo(CX+R0*M.cos(a0),CY-R0*M.sin(a0));c.lineTo(CX+(R1+8)*M.cos(a0),CY-(R1+8)*M.sin(a0));c.stroke();
    c.setLineDash(D0);c.globalAlpha=1;
    c.fillStyle='rgba(64,140,230,.3)';c.beginPath();c.arc(CX,CY,R0,0,7);c.fill();
    c.strokeStyle=pal.ink3;c.lineWidth=0.8;c.beginPath();  // meridians turn with the Earth
    for(i=0;i<12;i++){a=ea+i*M.PI/6;c.moveTo(CX,CY);c.lineTo(CX+R0*M.cos(a),CY-R0*M.sin(a));}
    c.stroke();c.strokeStyle=pal.ink;c.lineWidth=1.4;c.beginPath();c.arc(CX,CY,R0,0,7);c.stroke();
    c.fillStyle=pal.bad;c.beginPath();  // ground station on the equator
    c.moveTo(CX+(R0+7)*M.cos(a0),CY-(R0+7)*M.sin(a0));
    c.lineTo(CX+R0*M.cos(a0+0.14),CY-R0*M.sin(a0+0.14));c.lineTo(CX+R0*M.cos(a0-0.14),CY-R0*M.sin(a0-0.14));c.fill();
    txt('สถานี',CX+(R0-12)*M.cos(a0),CY-(R0-12)*M.sin(a0)+4,pal.bad,0,F11);
    for(i=0;i<3;i++){
      s=SAT[i];r=rad(s.h);a=M.PI/2+2*M.PI*t/s.T;
      dot(r,a,4.5,pal.ink);r+=12+12*M.abs(M.cos(a));  // labels are wider than tall: further out at the sides
      txt(s.n,CX+r*M.cos(a),CY-r*M.sin(a)+4,pal.ink,0,F12);
    }
    r=rad(st.h);a=M.PI/2+2*M.PI*t/per(st.h);
    c.strokeStyle=pal.accent;c.lineWidth=2.5;c.beginPath();c.arc(CX+r*M.cos(a),CY-r*M.sin(a),7,0,7);c.stroke();
    dot(r,a,2.5,pal.accent);
    txt('มองจากเหนือ',4,14,pal.ink2,'left');txt('ขั้วโลกเหนือ',4,28,pal.ink2,'left');  // short lines: the GEO label passes near
    if(M.round(t/60)!==tK){tK=M.round(t/60);tS='ผ่านไป ' +hm(t);}
    txt(tS,4,H-6,pal.ink,'left',F12);  // bottom strip, below every orbit label
    txt('ระยะไม่ตามสเกล',356,H-6,pal.ink2,'right');
    txt('โลกหมุนรอบละ',356,14,pal.ink2,'right');txt('23 ชม. 56 นาที',356,28,pal.ink2,'right');
  }

  // period-altitude graph
  var G=api.svg(360,178,'กราฟคาบการโคจรตามความสูงจากผิวโลก ถึง 40,000 กิโลเมตร'),S=api.s;
  function X(h){return 42+306*h/40000;}
  function Y(T){return 150-128*T/28;}
  var d='',h;
  for(h=0;h<=40000;h+=500)d+=(h?'L' :'M')+X(h).toFixed(1)+ ' ' +Y(per(h)/3600).toFixed(1);
  G.appendChild(S('path',{class:'ink',d:'M42 18 V150 H348' }));
  [0,6,12,18,24].forEach(function(v){G.appendChild(S('text',{class:'sm end',x:38,y:Y(v)+4},String(v)));});
  [0,10000,20000,30000,40000].forEach(function(v){G.appendChild(S('text',{class:v>3e4?'sm end' :'sm mid',x:v>3e4?356:X(v),y:163},fmt(v)));});
  G.appendChild(S('text',{class:'sm mid',x:195,y:176},'ความสูงจากผิวโลก (km)'));
  G.appendChild(S('text',{class:'sm',x:4,y:12},'คาบ (ชั่วโมง)'));
  G.appendChild(S('line',{class:'dim',x1:42,x2:348,y1:Y(SID/3600),y2:Y(SID/3600)}));
  G.appendChild(S('text',{class:'sm',x:48,y:Y(SID/3600)-5},'โลกหมุน 1 รอบ 23 ชม. 56 นาที'));
  SAT.forEach(function(s){
    G.appendChild(S('line',{class:'dim',x1:X(s.h),x2:X(s.h),y1:Y(s.T/3600),y2:150}));
    G.appendChild(S('text',{class:'sm mid',x:X(s.h)+(s.h<1000?17:0),y:146},s.n));
  });
  G.appendChild(S('path',{class:'ink',d:d}));
  G.appendChild(S('text',{class:'sm',x:48,y:62},'ดวงจันทร์ห่างราว 384,400 km อยู่นอกกราฟ ↗'));
  G.appendChild(S('text',{class:'sm',x:48,y:76},'โคจรรอบโลกราว 27.3 วัน'));
  var pt=S('circle',{r:5,class:'fill-acc' }),pr=S('circle',{r:5,class:'acc' }),pl=S('text',{class:'acc-t halo' });
  [pt,pr,pl].forEach(function(n){G.appendChild(n);});

  function kind(h,geo){return h<=2000?'วงโคจรต่ำ (LEO)' :geo?'วงโคจรค้างฟ้า (GEO)' :h<35786?'วงโคจรระยะกลาง (MEO)' :'สูงกว่าวงโคจรค้างฟ้า';}
  function report(){
    var h=st.h,T=per(h),v=spd(h),n=86400/T,geo=M.abs(T-SID)/SID<0.005,dl=2*h/3e5,x=X(h),y=Y(T/3600);
    pt.setAttribute('cx',x);pt.setAttribute('cy',y);pr.setAttribute('cx',x);pr.setAttribute('cy',y);
    pl.setAttribute('x',h>26000?x-8:x+8);pl.setAttribute('y',y+(h>26000?-10:h<8000?-18:16));pl.setAttribute('text-anchor',h>26000?'end' :'start');
    pl.textContent=hm(T);
    ro.set('kind',kind(h,geo));ro.set('r',fmt(RE+h)+ ' km');
    ro.set('v',v.toFixed(2)+ ' km/s (ราว ' +fmt(M.round(v*36)*100)+ ' km/h)');
    ro.set('T',hm(T));ro.set('n',n.toFixed(1)+ ' รอบ');
    ro.set('dl',dl.toFixed(dl<0.1?4:2)+ ' วินาที');
    api.status('ที่ความสูง ' +fmt(h)+ ' km ดาวเทียมเร็ว ' +v.toFixed(2)+ ' km/s ครบรอบใน ' +hm(T)+(geo
      ?' เท่ากับเวลาที่โลกหมุนครบรอบ จึงค้างอยู่เหนือจุดเดิมบนพื้นโลกตลอด'
      :T<SID?' เร็วกว่าที่โลกหมุน จึงแซงจุดบนพื้นไปเรื่อย ๆ วันละราว ' +(n-86400/SID).toFixed(1)+ ' รอบ'
        :' ช้ากว่าที่โลกหมุน เมื่อมองจากพื้นจึงค่อย ๆ ถอยไปทางตะวันตก'));
    draw();
  }
  function reset(){st.t=api.reduced?21600:0;draw();}
  function setH(h,pos){
    st.h=h;if(pos)sH.set(M.round(1000*M.sqrt(h/40000)),true);
    report();reset();
  }
  var loop=api.loop(function(dt){st.t+=dt*SPEED[st.k]*60;draw();});
  function btn(){play.textContent=loop.on?'หยุด' :'เล่น';}

  var stage=api.stage(cv.el);stage.appendChild(G);
  G.style.maxWidth='520px';
  var pre=api.presets([{label:'ISS 400 km',h:400},{label:'ตัวอย่าง 550 km',h:550},{label:'GPS 20,200 km',h:20200},{label:'ค้างฟ้า 35,786 km',h:35786}],
    function(q){setH(q.h,1);});
  api.add(pre);
  var sH=api.slider({label:'ความสูงดาวเทียมวงสีเขียว',min:71,max:1000,step:1,value:100,format:function(){return fmt(st.h)+ ' km';},
    hint:'วัดจากผิวโลก ช่วงต่ำขยายให้เลือกง่าย ใกล้ 400, 550, 2,000, 20,200 และ 35,786 km จะดูดเข้าค่าพอดี',onInput:function(u){
      var h=40000*u*u/1e6,i;
      h=M.round(h/(h<1000?10:h<10000?50:100))*(h<1000?10:h<10000?50:100);
      for(i=0;i<SNAP.length;i++)if(M.abs(h-SNAP[i])<SNAP[i]*0.02)h=SNAP[i];
      pre.clear();setH(M.max(200,h));sH.set(u,true);
    }});
  var sK=api.slider({label:'ความเร็วเวลา',min:0,max:5,step:1,value:st.k,format:function(i){return '1 วินาที = ' +SPEED[i]+ ' นาที';},onInput:function(i){st.k=i;}});
  var play=api.button('เล่น',function(){loop.toggle();btn();},{primary:true});
  api.controls([sH.el,sK.el,api.row([play,api.button('เริ่มใหม่ (อยู่เหนือสถานีพร้อมกัน)',reset)])]);
  var ro=api.readouts([{id:'kind',label:'ช่วงวงโคจร' },{id:'r',label:'รัศมีวงโคจร r = 6,371 + h' },{id:'v',label:'ความเร็ว v' },{id:'T',label:'คาบ T (1 รอบ)' },
    {id:'n',label:'รอบต่อวัน (24 ชม.)' },{id:'dl',label:'สัญญาณขึ้น-ลง (ดาวเทียมตรงศีรษะ)' }]);
  api.note('ดาวเทียม LEO (ISS ~400 km) GPS (~20,200 km) และ GEO (35,786 km) เริ่มอยู่เหนือสถานีพร้อมกัน วงโคจรจริงของ ISS และ GPS เอียงจากเส้นศูนย์สูตร แต่วาดในระนาบเดียวกันให้ดูง่าย คาบคำนวณด้วยรัศมีโลกเฉลี่ย 6,371 km สัญญาณคิดความเร็ว 300,000 km/s ตามตัวอย่าง');
  api.onTheme(draw);
  report();reset();
  if(!api.reduced)loop.start();
  btn();
});
