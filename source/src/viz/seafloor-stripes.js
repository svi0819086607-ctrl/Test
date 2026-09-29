/* Seafloor spreading and magnetic stripes (sc-plate). Distance from the ridge = rate x age; 1 cm/yr = 10 km per million years.
   Polarity: normal intervals of the Cande & Kent (1995) geomagnetic polarity time scale, 0-20.131 Ma. The run starts 20 Myr ago,
   so at 20 Myr the stripes match today's pattern. Magnetometer profile = polarity smoothed over ~8 km (schematic). */
M6SIM.register('seafloor-stripes',function(root,api){
  var M=Math,W=360,H=244,X0=10,N=340,CX=180,KM=0.34,STEP=[1,2,4,5,10],D0=[],D3=[3,3],D5=[5,4],D2=[2,3],NUM=[],pal;
  var NRM=[0,.78,.99,1.07,1.77,1.95,2.14,2.15,2.581,3.04,3.11,3.22,3.33,3.58,4.18,4.29,4.48,4.62,4.8,4.89,4.98,5.23,5.894,6.137,
    6.269,6.567,6.935,7.091,7.135,7.17,7.341,7.375,7.432,7.562,7.65,8.072,8.225,8.257,8.699,9.025,9.23,9.308,9.58,9.642,9.74,9.88,
    9.92,10.949,11.052,11.099,11.476,11.531,11.935,12.078,12.184,12.401,12.678,12.708,12.775,12.819,12.991,13.139,13.302,13.51,
    13.703,14.076,14.178,14.612,14.8,14.888,15.034,15.155,16.014,16.293,16.327,16.488,16.556,16.726,17.277,17.615,18.281,18.781,19.048,20.131];
  function normal(ma){for(var i=0;i<NRM.length;i+=2)if(ma>=NRM[i]&&ma<NRM[i+1])return 1;return 0;}
  var st={t:api.reduced?20:0,r:2.5},POL=new Int8Array(N),AGE=new Float32Array(N),PRO=new Float32Array(N),G=[],i;
  for(i=0;i<=500;i++)NUM.push(String(i));  // label strings made once
  for(i=-9;i<=9;i++)G.push(M.exp(-i*i/(2*2.72*2.72)));  // Gaussian, sigma 8 km = 2.72 px
  function compute(){  // per pixel column: 1 normal, -1 reversed, 0 crust from before the rift
    var i,j,a,w;
    for(i=0;i<N;i++){
      AGE[i]=M.abs(X0+i+0.5-CX)/KM/(st.r*10);
      POL[i]=AGE[i]>st.t?0:normal(20-st.t+AGE[i])?1:-1;
    }
    for(i=0;i<N;i++){
      for(a=0,w=0,j=-9;j<=9;j++)if(i+j>=0&&i+j<N){a+=G[j+9]*POL[i+j];w+=G[j+9];}
      PRO[i]=a/w;
    }
  }
  var cv=api.canvas({aspect:H/W,label:'แถบแม่เหล็กสลับขั้วสองข้างสันเขากลางมหาสมุทร กราฟสนามแม่เหล็ก และภาพตัดขวาง',onResize:function(){draw();}});
  cv.el.style.cssText='max-width:560px;margin-inline:auto';
  var c=cv.ctx,F11=api.font(11),F12=api.font(12,600);
  function txt(s,x,y,al,f,col){
    c.font=f||F11;c.textAlign=al||'center';c.lineWidth=3.5;c.lineJoin='round';c.strokeStyle=pal.panel;
    c.strokeText(s,x,y);c.fillStyle=col||pal.ink;c.fillText(s,x,y);
  }
  function stripes(y,h){  // runs of equal polarity
    for(var i=0,j;i<N;i=j){
      for(j=i+1;j<N&&POL[j]===POL[i];j++);
      c.fillStyle=POL[i]>0?pal.accent:POL[i]<0?pal.paper:pal.line;
      c.fillRect(X0+i,y,j-i,h);
    }
    c.strokeStyle=pal.ink3;c.lineWidth=1;c.strokeRect(X0,y,N,h);
  }
  function crustTop(i){return 150+16*M.sqrt(M.min(AGE[i],st.t)/20);}
  function arrow(x1,x2,y){
    var d=x2>x1?1:-1;
    c.strokeStyle=c.fillStyle=pal.ink;c.lineWidth=2;c.beginPath();c.moveTo(x1,y);c.lineTo(x2-5*d,y);c.stroke();
    c.beginPath();c.moveTo(x2,y);c.lineTo(x2-8*d,y-4);c.lineTo(x2-8*d,y+4);c.fill();
  }
  function draw(){
    var z=cv.size,sc=z.dpr*z.w/W,i,x,y,a,step,D=st.r*10*st.t*KM;
    pal=api.palette();
    c.setTransform(sc,0,0,sc,0,0);c.clearRect(0,0,W,H);
    // magnetometer profile
    c.strokeStyle=pal.ink3;c.lineWidth=1;c.setLineDash(D3);c.beginPath();c.moveTo(X0,50);c.lineTo(X0+N,50);c.stroke();c.setLineDash(D0);
    c.fillStyle=pal.accent;c.globalAlpha=0.25;c.beginPath();c.moveTo(X0,50);
    for(i=0;i<N;i++)c.lineTo(X0+i+0.5,50-24*M.max(0,PRO[i]));
    c.lineTo(X0+N,50);c.fill();c.globalAlpha=1;
    c.strokeStyle=pal.ink;c.lineWidth=1.6;c.beginPath();
    for(i=0;i<N;i++)c.lineTo(X0+i+0.5,50-24*PRO[i]);
    c.stroke();
    // map view and cross-section
    stripes(86,42);
    c.fillStyle='rgba(64,140,230,.3)';c.beginPath();c.moveTo(X0,138);
    for(i=0;i<N;i++)c.lineTo(X0+i+0.5,crustTop(i)-0.3*M.min(AGE[i],st.t));
    c.lineTo(X0+N,138);c.fill();
    c.fillStyle='rgba(240,140,40,.16)';c.beginPath();c.moveTo(X0,200);
    for(i=0;i<N;i++)c.lineTo(X0+i+0.5,crustTop(i)+10);
    c.lineTo(X0+N,200);c.fill();
    c.fillStyle='#B8925A';c.beginPath();  // sediment, thicker on older crust
    for(i=0;i<N;i++)c.lineTo(X0+i+0.5,crustTop(i)-0.3*M.min(AGE[i],st.t));
    for(i=N-1;i>=0;i--)c.lineTo(X0+i+0.5,crustTop(i));
    c.fill();
    for(i=0;i<N;i++){c.fillStyle=POL[i]>0?pal.accent:POL[i]<0?pal.paper:pal.line;c.fillRect(X0+i,crustTop(i),1.2,10);}
    c.fillStyle='#E8590C';c.beginPath();c.ellipse(CX,166,7,4,0,0,7);c.fill();c.fillRect(CX-1.5,150,3,16);
    c.strokeStyle='#E8590C';c.lineWidth=2;c.setLineDash(D5);c.beginPath();c.moveTo(CX,16);c.lineTo(CX,132);c.stroke();c.setLineDash(D0);
    arrow(CX-12,CX-46,192);arrow(CX+12,CX+46,192);
    // worked-example probe at 100 km
    c.strokeStyle=pal.ink;c.lineWidth=1;c.setLineDash(D2);c.beginPath();c.moveTo(CX+100*KM,80);c.lineTo(CX+100*KM,202);c.stroke();c.setLineDash(D0);
    // axes: distance (km) and age (million years)
    c.strokeStyle=pal.ink3;c.beginPath();
    for(x=-500;x<=500;x+=100){c.moveTo(CX+x*KM,200);c.lineTo(CX+x*KM,204);}
    c.stroke();
    for(x=-500;x<=500;x+=100)txt(NUM[M.abs(x)],CX+x*KM,214,0,x===100?F12:F11,x===100?pal.ink:pal.ink2);
    a=st.r*10*KM;for(i=0;i<4&&STEP[i]*a<30;i++);step=STEP[i];
    for(y=0;y*a<=172&&y<=st.t+1e-9;y+=step)for(i=y?-1:1;i<2;i+=2)txt(NUM[y],CX+i*y*a,228,0,F11,pal.accent);
    txt('ตัวเลขบน = ระยะจากสันเขา (กม.)   ล่าง = อายุหิน (ล้านปี)',CX,240,0,F11,pal.ink2);
    // labels
    txt('สนามแม่เหล็กที่เรือวัดได้',X0,12,'left',F12);txt('สันเขา',CX,12,0,F12,'#E8590C');
    txt('สูงกว่าเฉลี่ย',X0+N,28,'right');txt('ต่ำกว่าเฉลี่ย',X0+N,80,'right');
    txt('แถบแม่เหล็ก (มองจากด้านบน)',X0+4,102,'left');
    txt('ภาพตัดขวาง',X0+4,146,'left');txt('แมกมา',CX,182,0,F11,'#E8590C');
    if(CX-D-X0>140)txt('เปลือกโลกเดิม (ก่อนเริ่มแยก)',X0+6,122,'left',F11,pal.ink2);
    if(st.t>3)txt('ตะกอน (หนาเกินจริง)',X0+N-4,198,'right',F11,pal.ink2);
  }
  function fmt1(v){return String(+v.toFixed(2));}
  function fmtT(v){return String(+v.toFixed(1));}
  function km(v){v=M.round(v*100)/100;return api.fmt(v,v%1?(M.round(v*100)%10?2:1):0);}  // exact, so r x 10 x t checks out
  function update(){compute();draw();info();}
  function info(){
    var r=st.r,t=st.t,d=r*10*t,a100=100/(r*10),now=normal(20-t)?'ขั้วปกติ' :'ขั้วกลับ';
    ro.set('r',fmt1(r)+ ' ซม./ปี = ' +fmt1(r*10)+ ' กม. ต่อล้านปี');
    ro.set('full',fmt1(2*r)+ ' ซม./ปี');
    ro.set('w',km(2*d)+ ' กม. (ข้างละ ' +km(d)+ ' กม.)');
    ro.set('a',a100<=t?fmt1(a100)+ ' ล้านปี' :'ยังไม่เกิด (พื้นสมุทรใหม่ยังแผ่ไปไม่ถึง)');
    ro.set('now',now);
    if(loop.on){if(!sPlay){sPlay=1;api.status('กำลังเล่น: พื้นสมุทรใหม่เกิดที่สันเขาแล้วแผ่ออกสองข้าง กดหยุดเพื่ออ่านผลของเวลานั้น');}return;}  // set once: no stale numbers, no screen-reader chatter
    sPlay=0;api.status('ผ่านไป ' +fmtT(t)+ ' ล้านปี ที่อัตรา ' +fmt1(r)+ ' ซม./ปี แผ่นแต่ละข้างเคลื่อนออกไป ' +km(d)+ ' กม. (' +fmt1(r)+ ' × 10 × ' +fmtT(t)+ ') '
      +(t>0.3?'แถบขั้วปกติสลับขั้วกลับเรียงสมมาตรสองข้างสันเขา หินอายุน้อยที่สุดอยู่ที่สันเขาและแก่ขึ้นเมื่อห่างออกไป' :'สันเขาเพิ่งเริ่มแยก หินใหม่ตอนนี้บันทึก' +now));
  }
  var sPlay=0;
  var tTen=-1,loop=api.loop(function(dt){
    st.t=M.min(20,st.t+dt*1.5);  // 1 s on screen = 1.5 million years
    if(st.t>=20){loop.stop();btn();}
    compute();draw();
    if(M.round(st.t*10)!==tTen||!loop.on){tTen=M.round(st.t*10);sT.set(st.t,true);info();}  // text only when the shown value changes
  });
  function btn(){play.textContent=loop.on?'หยุด' :st.t>=20?'เล่นอีกครั้ง' :'เล่น';}
  function go(){if(!loop.on&&st.t>=20)st.t=0;loop.toggle();btn();if(!loop.on){st.t=M.round(st.t*10)/10;update();}}  // paused: t = the value shown
  var lg=api.h('p',{class:'sim-row',style:'justify-content:center;gap:.1rem 1rem;margin:.3rem 0 0;font-size:.8rem;color:var(--ink-2)' });
  [['var(--c)','ขั้วปกติ (normal)'],['var(--paper)','ขั้วกลับ (reversed)'],['var(--line)','เปลือกโลกเดิม']].forEach(function(q){
    lg.appendChild(api.h('span',null,api.h('span',{style:'display:inline-block;width:12px;height:12px;border:1px solid var(--ink-3);margin-right:.35rem;vertical-align:-1px;background:' +q[0]}),q[1]));
  });
  api.stage(cv.el).appendChild(lg);
  var pre=api.presets([{label:'ตัวอย่าง 100 กม. อายุ 4 ล้านปี',r:2.5,t:20},{label:'แอตแลนติก (ช้า)',r:1.25,t:20},{label:'แปซิฟิกตะวันออก (เร็ว)',r:7.5,t:20},{label:'เริ่มแยกใหม่',r:0,t:0}],function(q){
    loop.stop();if(q.r)st.r=q.r;st.t=q.t;sR.set(st.r,true);sT.set(st.t,true);update();
    if(!q.t&&!api.reduced)loop.start();
    btn();
  });
  api.add(pre);
  var sT=api.slider({label:'เวลาที่ผ่านไปนับจากเริ่มแยก',min:0,max:20,step:0.1,value:st.t,format:function(v){return fmtT(v)+ ' ล้านปี';},onInput:function(v){loop.stop();btn();st.t=v;pre.clear();update();}});
  var sR=api.slider({label:'อัตราที่แผ่นแต่ละข้างเคลื่อนออกจากสันเขา',min:1,max:10,step:0.25,value:st.r,format:function(v){return fmt1(v)+ ' ซม./ปี';},onInput:function(v){st.r=v;pre.clear();update();}});
  var play=api.button('เล่น',go,{primary:true});
  api.controls([sT.el,sR.el,api.row([play])]);
  var ro=api.readouts([{id:'r',label:'แต่ละข้างเคลื่อนออก' },{id:'full',label:'สองฝั่งแยกห่างกัน' },{id:'w',label:'พื้นสมุทรใหม่กว้าง' },{id:'a',label:'หินห่างสันเขา 100 กม. อายุ' },{id:'now',label:'สนามแม่เหล็กโลกตอนนี้' }]);
  api.note('ระยะ = อัตรา × เวลา และ 1 ซม./ปี = 10 กม. ต่อล้านปี (1 ซม. × 1,000,000 ปี = 1,000,000 ซม. = 10 กม.) สันเขาแอตแลนติกแยกกันราว 2.5 ซม./ปี (ข้างละราว 1.25) ส่วนแปซิฟิกตะวันออกแถบเกาะอีสเตอร์แยกกันกว่า 15 ซม./ปี (ข้อมูล USGS) ลำดับการกลับขั้วจาก Cande & Kent (1995)');
  api.onTheme(draw);
  update();
  if(!api.reduced)loop.start();
  btn();
});
