/* Plate boundaries (sc-plate): schematic animated cross-sections (transform: map view), not to scale. */
M6SIM.register('plate-boundaries',function(root,api){
  var M=Math,W=360,H=230,SEA=40,ph=api.reduced?1.9:0,st={b:'div',c:'oc',f:0},RN=[],rg=api.rng(11),C={},pal,QX,QY,i;
  for(i=0;i<64;i++)RN.push(rg());
  var cv=api.canvas({aspect:H/W,label:'ภาพตัดขวางขอบแผ่นธรณีแบบเคลื่อนไหว',onResize:function(){draw();}});
  cv.el.style.cssText='max-width:560px;margin-inline:auto';
  var c=cv.ctx,F=[api.font(11),api.font(12,600)],D0=[],D4=[4,4],D7=[7,5];
  function sm(t){t=M.max(0,M.min(1,t));return t*t*(3-2*t);}
  function bump(x,a,b){return x<=a||x>=b?0:M.sin(M.PI*(x-a)/(b-a));}
  function band(top,bot,x0,x1,col,line){  // fill between two curves
    var x;
    c.beginPath();
    for(x=x0;x<x1;x+=3)c.lineTo(x,top(x));
    c.lineTo(x1,top(x1));
    for(x=x1;x>x0;x-=3)c.lineTo(x,bot(x));
    c.lineTo(x0,bot(x0));c.closePath();c.fillStyle=col;c.fill();
    if(line){c.beginPath();for(x=x0;x<=x1;x+=3)c.lineTo(x,top(x));c.strokeStyle=pal.ink;c.lineWidth=1;c.stroke();}
  }
  function L(a){  // labels [text, x, y, align, bold, colour, leader x, y]
    for(var j=0,q;j<a.length;j++){
      q=a[j];
      if(q[6]){c.strokeStyle=pal.ink2;c.lineWidth=1;c.beginPath();c.moveTo(q[1],q[2]+(q[3]?-3:4));c.lineTo(q[6],q[7]);c.stroke();}
      c.font=F[q[4]?1:0];c.textAlign=q[3]||'center';c.lineWidth=3.5;c.lineJoin='round';c.strokeStyle=pal.panel;
      c.strokeText(q[0],q[1],q[2]);c.fillStyle=q[5]?C[q[5]]:pal.ink;c.fillText(q[0],q[1],q[2]);
    }
  }
  function arrow(x1,y1,x2,y2){
    var a=M.atan2(y2-y1,x2-x1),k=M.cos(a),s=M.sin(a);
    c.strokeStyle=c.fillStyle=pal.ink;c.lineWidth=2.4;
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2-6*k,y2-6*s);c.stroke();
    c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-10*k+4.4*s,y2-10*s-4.4*k);c.lineTo(x2-10*k-4.4*s,y2-10*s+4.4*k);c.fill();
  }
  function star(x,y,r,al){
    c.globalAlpha=al;c.beginPath();
    for(var k=0;k<10;k++){var q=k%2?r*0.45:r,a=k*M.PI/5-M.PI/2;c.lineTo(x+q*M.cos(a),y+q*M.sin(a));}
    c.closePath();c.fillStyle=C.q;c.fill();c.lineWidth=1;c.strokeStyle=pal.ink;c.stroke();c.globalAlpha=1;
  }
  function quakes(fn){  // an earthquake every 0.8 s at fn(u, v)
    for(var j=M.floor(ph/0.8)-1,a;j<=ph/0.8;j++){
      a=ph-j*0.8;
      if(j>=0&&a<0.75){fn(RN[j%64],RN[(j*7+3)%64]);star(QX,QY,5+a*6,1-a/0.75);}
    }
  }
  function dots(x,y0,y1,n,grey){  // rising magma (or ash)
    c.fillStyle=grey?pal.ink3:C.mag;
    for(var j=0;j<n;j++){
      var u=(ph*(grey?0.35:0.22)+j/n)%1;
      c.globalAlpha=grey?(1-u)*0.6:M.sin(u*M.PI);c.beginPath();
      c.arc(x+(grey?u*10:3*M.sin(u*9+j)),y0+(y1-y0)*u,grey?2.5+u*5:2.6,0,7);c.fill();
    }
    c.globalAlpha=1;
  }
  function ticks(n,fx,fy,len){  // markers carried by the plate
    c.strokeStyle=pal.panel;c.lineWidth=1.2;c.beginPath();
    for(var k=0,x;k<n;k++){x=fx(k);c.moveTo(x,fy(x)+1);c.lineTo(x,fy(x)+len);}
    c.stroke();
  }
  function TOPSEA(){return SEA;}
  var LA=[['ฐานธรณีภาค',6,222,'left']];
  // divergent: mid-ocean ridge at x = 180
  function dF(x){var d=M.abs(x-180);return d<=7?71:d<=10?71-3*(d-7):62+34*M.pow(M.min(1,(d-10)/170),0.6);}
  function dB(x){return dF(x)+5+45*M.sqrt(M.min(1,M.abs(x-180)/180));}
  function dC(x){return dF(x)+6;}
  function dX(k){return 180+(k%2?1:-1)*(10+(ph*9+(k>>1)*15)%170);}
  function qD(u,v){QX=180+(u<0.5?-1:1)*(6+20*v);QY=dF(QX)+3+6*u;}
  var LD=[['สันเขากลางมหาสมุทร',180,28,0,1,0,180,60],['หุบเขาทรุด',200,57,'left',0,0,186,68],['เปลือกโลกใหม่',146,57,'right',0,0,170,67],
    ['แผ่นดินไหวตื้น',232,96,'left'],['แผ่นธรณี',74,122],['แผ่นธรณี',286,122],['แมกมาดันขึ้น',216,180,'left',1,'mag']];
  function div(){
    band(TOPSEA,dF,0,W,C.sea);
    c.fillStyle=C.mag;c.globalAlpha=0.35;c.beginPath();c.moveTo(144,H);c.bezierCurveTo(160,150,172,110,176,76);c.lineTo(184,76);
    c.bezierCurveTo(188,110,200,150,216,H);c.fill();c.globalAlpha=1;
    dots(180,218,84,6);
    band(dF,dB,0,W,C.oc,1);band(dF,dC,0,W,C.ot);
    c.fillStyle=C.mag;c.beginPath();c.ellipse(180,76,5,3.5,0,0,7);c.fill();
    ticks(24,dX,dF,6);quakes(qD);arrow(100,106,48,106);arrow(260,106,312,106);L(LD);
  }
  // convergent with subduction, trench at x = 150
  function sT(x){return x<=100?74:x<=150?74+0.006*(x-100)*(x-100):89+0.6*(x-150)+0.0022*(x-150)*(x-150);}
  function sK(x){var s=x<=100?0:x<=150?0.012*(x-100):0.6+0.0044*(x-150);return M.sqrt(1+s*s);}
  function sB(x){return sT(x)+24/sK(x);}
  function sC(x){return sT(x)+6/sK(x);}
  function land(x){return x<200?89-51*sm((x-150)/50):38-12*bump(x,215,345)-M.max(0,14*(1-M.abs(x-262)/16));}
  function moho(x){return M.min(92+14*bump(x,215,345),sT(x));}
  function lith(x){return M.min(128,sT(x));}
  function oTop(x){return x<175?89-15*sm((x-150)/25):74-M.max(0,50*(1-M.abs(x-262)/30));}
  function oBot(x){return M.min(106,sT(x));}
  function bed(x){return x<150?sT(x):M.max(SEA,st.c==='oc' ?land(x):oTop(x));}
  function sX(k){return(ph*9+k*22)%352;}
  function qS(u){QX=160+130*u;QY=sT(QX)+4+4*u;}
  var FOCI=[162,175,189,204,220,237,255,274,290];  // landward of the trench (x = 150), clear of the labels
  var LS=[['แผ่นมหาสมุทร (หนาแน่นกว่า)',8,90,'left'],['แมกมา',272,140,'left',1,'mag']];
  var LOC=[['ร่องลึกก้นสมุทร',135,60,0,1,0,150,86],['แผ่นทวีป',330,82,0,1],['แนวภูเขาไฟบนทวีป',244,12,'right',1],['เทือกเขา',322,18]];
  var LOO=[['ร่องลึกก้นสมุทร',135,62,0,1,0,150,86],['แผ่นมหาสมุทร',318,96,0,1],['หมู่เกาะภูเขาไฟรูปโค้ง',244,18,'right',1]];
  var LM=[['มุดลง',190,206,'right',1]],LR=[['ถนน',24,108,'left',1]],LF=[['ราว 30 กม.',152,126,'right',1],['ลึกขึ้นเมื่อเข้าไปใต้แผ่นดิน',250,208,'right'],['กว่า 300 กม.',268,225,'right',1]];
  function sub(){
    var oc=st.c==='oc',k;
    band(TOPSEA,bed,0,W,C.sea);
    if(oc){band(land,moho,150,W,C.cc,1);band(moho,lith,150,W,C.oc);}else band(oTop,oBot,150,W,C.oc,1);
    c.fillStyle=C.mag;c.globalAlpha=0.4;c.fillRect(258,oc?60:84,8,oc?118:94);c.globalAlpha=1;
    c.beginPath();c.ellipse(262,oc?56:80,11,5,0,0,7);c.fill();
    dots(262,176,oc?60:84,6);
    band(sT,sB,0,336,C.oc,1);band(sT,sC,0,336,C.ot);ticks(16,sX,sT,6);
    dots(262,oc?7:20,oc?-15:-2,3,1);
    if(st.f){for(k=0;k<FOCI.length;k++)star(FOCI[k],sT(FOCI[k])+5,4.5,1);L(LF);}
    else{quakes(qS);arrow(196,170,226,202);L(LM);}
    arrow(20,56,66,56);arrow(352,62,308,62);L(LS);L(oc?LOC:LOO);
  }
  // continent-continent collision
  function cS(x){return 46-38*M.pow(bump(x,110,270),1.2)+2.5*M.sin(x/4)*bump(x,120,260);}
  function cM(x){return 88+40*bump(x,100,280);}
  function cL(x){return 150+25*bump(x,120,300);}
  function cX(k){return 180+(k%2?1:-1)*(180-(ph*9+(k>>1)*12)%70);}
  function qC(u,v){QX=120+140*u;QY=cS(QX)+14+(cM(QX)-cS(QX)-20)*v;}
  var LC=[['แผ่นทวีป',44,82,0,1],['แผ่นทวีป',316,82,0,1],['เทือกเขาสูง',244,12,'left',1],['แทบไม่มีภูเขาไฟ',356,30,'right'],['ชั้นหินคดโค้ง',180,116,0,1],
    ['รอยเลื่อนย้อน',112,34,'right',0,'bad'],['ทวีปเบา มุดลงลึกไม่ได้',180,190]];
  function cc(){
    band(cM,cL,0,W,C.oc);band(cS,cM,0,W,C.cc,1);
    c.strokeStyle=pal.ink2;c.lineWidth=1.2;
    for(var k=0;k<3;k++){  // folds
      c.beginPath();
      for(var x=104;x<=276;x+=3)c.lineTo(x,58+16*k-34*bump(x,100,280)+7*M.sin((x-104)/7)*bump(x,100,280));
      c.stroke();
    }
    c.lineWidth=2;c.strokeStyle=C.bad;c.beginPath();c.moveTo(128,40);c.lineTo(160,104);c.moveTo(236,36);c.lineTo(208,102);c.stroke();
    ticks(12,cX,cS,12);quakes(qC);arrow(18,62,64,62);arrow(342,62,296,62);L(LC);
  }
  // transform fault (map): the road bends while the fault is locked, then jumps at each earthquake
  var LT=[['มองจากด้านบน (แผนที่)',14,16,'left',1],['รอยเลื่อนแปรสภาพ',186,40,'left',1,'bad'],['แนวถนนเดิม',346,112,'right'],['แผ่นธรณี',96,174],['แผ่นธรณี',264,64],
    ['ถนนงอสะสมแรง แล้วขาดเหลื่อมเมื่อเกิดแผ่นดินไหว',180,224,0,1]];
  function tf(){
    var n=M.floor(ph/3.2),p=ph/3.2-n,O=n%4*12,E=12*M.min(1,p/0.85),x,sd;
    if(p>=0.85){O+=12;E=0;}
    c.globalAlpha=0.45;c.fillStyle=C.cc;c.fillRect(10,22,340,188);c.globalAlpha=1;
    c.strokeStyle=pal.ink3;c.lineWidth=1;c.setLineDash(D4);c.beginPath();c.moveTo(10,118);c.lineTo(350,118);c.stroke();
    c.setLineDash(D7);c.strokeStyle=C.bad;c.lineWidth=2.5;c.beginPath();c.moveTo(180,22);c.lineTo(180,210);c.stroke();c.setLineDash(D0);
    c.lineWidth=7;c.strokeStyle=pal.ink2;c.lineCap='butt';
    for(sd=-1;sd<2;sd+=2){
      c.beginPath();
      for(x=180+sd*170;sd*(x-180)>=0;x-=sd*4)c.lineTo(x,118+sd*O/2+E*M.atan((x-180)/22)/M.PI);
      c.stroke();
    }
    c.lineCap='round';
    if(p>=0.85)star(180,118,7+(p-0.85)*60,1-(p-0.85)/0.15);
    arrow(70,196,70,150);arrow(290,40,290,86);arrow(162,180,162,150);arrow(198,150,198,180);
    LR[0][2]=108-O/2;L(LT);L(LR);
  }
  function draw(){
    if(!pal)return;
    var z=cv.size,sc=z.dpr*z.w/W,y0=st.b==='con' &&st.c==='cc' ?100:SEA;
    c.setTransform(sc,0,0,sc,0,0);c.clearRect(0,0,W,H);c.lineCap=c.lineJoin='round';
    if(st.b!=='tf'){c.fillStyle=C.ast;c.fillRect(0,y0,W,H-y0);}
    (st.b==='div' ?div:st.b==='tf' ?tf:st.c==='cc' ?cc:sub)();
    if(st.b!=='tf')L(LA);
  }
  var INFO={
    div:['แยกตัว: สองแผ่นเคลื่อนออกจากกัน แมกมาดันขึ้นเป็นเปลือกโลกใหม่ เกิดสันเขากลางมหาสมุทร หุบเขาทรุด แผ่นดินไหวตื้น และภูเขาไฟลาวาบะซอลต์','สันเขากลางมหาสมุทรแอตแลนติกและไอซ์แลนด์ หุบเขาทรุดแอฟริกาตะวันออก'],
    oc:['มหาสมุทร-ทวีป: แผ่นมหาสมุทรที่หนาแน่นกว่ามุดลงใต้แผ่นทวีป เกิดร่องลึกก้นสมุทร แนวภูเขาไฟบนทวีป เทือกเขา และแผ่นดินไหวรุนแรง','เทือกเขาแอนดีส (แผ่นนาซกามุดใต้แผ่นอเมริกาใต้)'],
    oo:['มหาสมุทร-มหาสมุทร: แผ่นที่หนาแน่นกว่ามุดลง เกิดร่องลึกก้นสมุทร หมู่เกาะภูเขาไฟรูปโค้ง และแผ่นดินไหวทั้งตื้นและลึก','ร่องลึกมาเรียนาและหมู่เกาะมาเรียนา'],
    cc:['ทวีป-ทวีป: ทวีปเบาเกินกว่าจะมุดลงลึก จึงชนกันเป็นเทือกเขาสูง มีชั้นหินคดโค้ง รอยเลื่อนย้อน แผ่นดินไหว แต่แทบไม่มีภูเขาไฟ','เทือกเขาหิมาลัย (แผ่นอินเดียชนแผ่นยูเรเชีย)'],
    tf:['ผ่านกัน: สองแผ่นเลื่อนผ่านกันในแนวราบตามรอยเลื่อนแปรสภาพ ไม่สร้างไม่ทำลายเปลือกโลก เกิดแผ่นดินไหวตื้น ไม่มีภูเขาไฟ','รอยเลื่อนซานแอนเดรียส สหรัฐอเมริกา']
  };
  function update(){
    var q=INFO[st.b==='con' ?st.c:st.b],fz=st.b==='con' &&st.c!=='cc';
    sub2.el.hidden=st.b!=='con';fo.el.hidden=!fz;
    ro.set('ex',q[1]);
    api.status(q[0]+(st.f&&fz?' จุดศูนย์เกิดเรียงเอียงตามแผ่นที่มุดลง ตื้นใกล้ร่องลึกและลึกขึ้นใต้แผ่นดิน' :''));
    draw();
  }
  var SW=[];
  function theme(){
    pal=api.palette();var d=pal.paper<'#8';  // dark theme: paper colour starts #0.. to #7..
    C={sea:'rgba(64,140,230,.3)',ast:d?'rgba(240,140,40,.2)' :'rgba(240,140,40,.15)',oc:d?'#667289' :'#98A1B1',ot:d?'#8490A6' :'#737D8E',cc:d?'#A08050' :'#D9B986',mag:'#E8590C',q:'#FFB000',bad:pal.bad};
    SW.forEach(function(s){s.el.style.background=C[s.k];});
    draw();
  }
  var loop=api.loop(function(dt){ph+=dt;draw();});
  function btn(){play.textContent=loop.on?'หยุด' :'เล่น';}
  var lg=api.h('p',{class:'sim-row',style:'justify-content:center;gap:.1rem 1rem;margin:.3rem 0 0;font-size:.8rem;color:var(--ink-2)' });
  [['oc','แผ่นมหาสมุทร / เนื้อโลกส่วนบนสุด'],['cc','เปลือกโลกทวีป'],['mag','แมกมา'],['q','จุดเกิดแผ่นดินไหว']].forEach(function(q){
    var s=api.h('span',{style:'display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:.35rem;vertical-align:-1px' });
    SW.push({el:s,k:q[0]});lg.appendChild(api.h('span',null,s,q[1]));
  });
  api.stage(cv.el).appendChild(lg);
  var pre=api.presets([{label:'โจทย์ตัวอย่าง',b:'con',c:'oc',f:1},{label:'ไอซ์แลนด์',b:'div' },{label:'มาเรียนา',b:'con',c:'oo' },{label:'หิมาลัย',b:'con',c:'cc' },{label:'ซานแอนเดรียส',b:'tf' }],function(q){
    st.b=q.b;if(q.c)st.c=q.c;st.f=q.f||0;main.set(st.b,true);sub2.set(st.c,true);fo.set(st.f,true);update();
  });
  api.add(pre);
  var main=api.choices({label:'ขอบแผ่นธรณี',value:st.b,items:[{value:'div',label:'แยกตัว' },{value:'con',label:'เข้าหากัน' },{value:'tf',label:'ผ่านกัน' }],onChange:function(v){st.b=v;pre.clear();update();}});
  var sub2=api.choices({label:'แผ่นที่เข้าหากัน',value:st.c,items:[{value:'oc',label:'มหาสมุทร-ทวีป' },{value:'oo',label:'มหาสมุทร-มหาสมุทร' },{value:'cc',label:'ทวีป-ทวีป' }],onChange:function(v){st.c=v;pre.clear();update();}});
  var fo=api.toggle({label:'แสดงจุดศูนย์เกิดทั้งหมด',value:false,onChange:function(v){st.f=v;pre.clear();update();}});
  var play=api.button('เล่น',function(){loop.toggle();btn();},{primary:true});
  api.controls([main.el,sub2.el,fo.el,api.row([play])]);
  var ro=api.readouts([{id:'ex',label:'ตัวอย่างในโลกจริง' }]);
  api.onTheme(theme);
  theme();update();
  if(!api.reduced)loop.start();
  btn();
});
