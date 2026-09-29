/* P and S waves through the Earth (sc-structure). Rays traced exactly in 25 km shells (r/v ~ r^b); topic depths, speeds near
   PREM (S: PREM mantle smoothed above 771 km; P = 1.82 S; core PREM x 1.03; all x 0.983) -> shadow edges 103 and 142 deg. */
M6SIM.register('seismic-waves',function(root,api){
  var M=Math,R=6371,RC=3471,RI=1221,MO=35,DT=10,TEND=1590,D=M.PI/180;
  var W=360,H=300,CX=180,CY=150,RP=118,KM=RP/R,D0=[],D3=[3,3],D4=[4,4],tS='',tK=-1;
  function vel(r,s){
    var x=M.max(r,3480.5)/R;
    if(r>R-MO)return s?3.5:6;
    if(r>RC)return(s?0.983:1.789)*(r>5600?6.2405-1.7605*(r-5600)/(R-MO-5600)
      :r>3630?11.1671+x*(-13.7818+x*(17.4575-9.2777*x)):6.9254+x*(1.4672+x*(-2.0834+0.9783*x)));
    if(s)return 0;
    if(r>RI){x=(1221.5+(r-RI)*2258.5/(RC-RI))/R;return 1.0125*(11.0487+x*(-4.0362+x*(4.8023-13.5732*x)));}
    x=r*1221.5/RI/R;return 1.0125*(11.2622-6.364*x*x);
  }
  var SH=[],e=[R-MO,0.001,RC,RI],i,j;  // [top, bottom, r/v top, bottom (P), (S)]; 0 = S cannot pass
  for(i=R;i>1;i-=25)e.push(i);
  e.sort(function(a,b){return b-a;});
  for(i=0;i+1<e.length;i++)if(e[i]>e[i+1]){
    var q=[e[i],e[i+1]],va,vb;
    for(j=0;j<2;j++){va=vel(e[i]-1e-6,j);vb=vel(e[i+1]+1e-6,j);q.push(va?e[i]/va:0,vb?e[i+1]/vb:0);}
    SH.push(q);
  }
  // ray p = r sin(i)/v: xy every DT s; ty 0 mantle, 1 outer core, 2 inner core, 3 S stopped at the core
  function trace(p,s){
    var th=0,t=0,rr=[R],aa=[0],tt=[0],ty=0,i,a,b,ea,eb,be,ca,sa;
    for(i=0;i<SH.length;i++){
      a=SH[i][0];b=SH[i][1];ea=SH[i][2+2*s];eb=SH[i][3+2*s];
      if(!ea){ty=3;break;}
      if(p>=ea)break;
      ty=a<=RI?2:a<=RC?1:0;
      be=M.log(ea/eb)/M.log(a/b);ca=M.acos(p/ea);sa=M.sqrt(ea*ea-p*p);
      if(p>=eb){th+=ca/be;t+=sa/be;rr.push(a*M.pow(p/ea,1/be));aa.push(th);tt.push(t);break;}
      th+=(ca-M.acos(p/eb))/be;t+=(sa-M.sqrt(eb*eb-p*p))/be;
      rr.push(b);aa.push(th);tt.push(t);
    }
    if(ty<3)for(i=rr.length-2;i>=0;i--){rr.push(rr[i]);aa.push(2*th-aa[i]);tt.push(2*t-tt[i]);}
    var te=tt[tt.length-1],m=M.floor(te/DT)+2,xy=new Float32Array(2*m),j=0,k,tk,f,r1,a1;
    for(k=0;k<m;k++){
      tk=M.min(k*DT,te);
      while(j<tt.length-2&&tt[j+1]<tk)j++;
      f=tt[j+1]>tt[j]?(tk-tt[j])/(tt[j+1]-tt[j]):0;
      r1=rr[j]+(rr[j+1]-rr[j])*f;a1=aa[j]+(aa[j+1]-aa[j])*f;
      xy[2*k]=r1*M.sin(a1);xy[2*k+1]=r1*M.cos(a1);
    }
    var land=ty>2?-1:2*th/D;
    return{p:p,xy:xy,m:m,te:te,land:land,half:th/D,ty:ty,weak:land>103.5&&land<141.5};
  }
  function fan(s){  // down .. critical angle at the Moho, refined to <= 1.4 deg; P rays that would only bounce off the inner core are left out
    var g=RC/vel(RC+1e-6,s),c=RI/vel(RI+1e-6,0),ci=RI/vel(RI-1e-6,0),pm=(R-MO)/vel(R-MO-1e-6,s)*0.999,P=[g*1.0001,g*0.9999,c*1.0001,ci*0.9999,ci*0.999,ci*0.99],L,i,k,o,n;
    for(i=0;i<=70;i++)P.push(pm*M.max(i,0.02)/70);
    L=P.filter(function(p){return s||p<ci||p>c;}).sort(function(a,b){return a-b;}).map(function(p){return trace(p,s);});
    for(k=0;k<6;k++){
      o=[L[0]];n=0;
      for(i=1;i<L.length;i++){
        if(L[i].ty===L[i-1].ty&&M.abs(L[i].half-L[i-1].half)>0.7){o.push(trace((L[i].p+L[i-1].p)/2,s));n++;}
        o.push(L[i]);
      }
      L=o;if(!n)break;
    }
    return L;
  }
  var FAN=[fan(0),fan(1)],N=M.max(FAN[0].length,FAN[1].length),BUF=new Float32Array(2*N),ACT=new Uint8Array(N);
  function pos(y,t,o){
    if(t>y.te)return 0;
    var k=M.min(M.floor(t/DT),y.m-2),t0=k*DT,t1=M.min(t0+DT,y.te),f=t1>t0?(t-t0)/(t1-t0):0,xy=y.xy;
    BUF[o]=xy[2*k]+(xy[2*k+2]-xy[2*k])*f;BUF[o+1]=xy[2*k+1]+(xy[2*k+3]-xy[2*k+1])*f;
    return 1;
  }
  function nearest(s,deg,ok){
    for(var L=FAN[s],b=null,i=0;i<L.length;i++)if(L[i].land>0&&!L[i].weak&&ok(L[i])&&(!b||M.abs(L[i].land-deg)<M.abs(b.land-deg)))b=L[i];
    return b;
  }
  function any(){return 1;}
  function arrival(s,deg){  // first arrival in s, -1 = none
    var L=FAN[s],best=-1,i,A,B,x;
    if(deg<2)return deg*R*D/(s?3.5:6);
    for(i=1;i<L.length;i++){
      A=L[i-1];B=L[i];
      if(A.land<0||B.land<0||A.ty!==B.ty||A.weak||B.weak||(A.land-deg)*(B.land-deg)>0||A.land===B.land)continue;
      x=A.te+(B.te-A.te)*(deg-A.land)/(B.land-A.land);
      if(best<0||x<best)best=x;
    }
    if(best<0&&(A=nearest(s,deg,any))&&M.abs(A.land-deg)<1.5)best=A.te;
    return best;
  }
  var EDGE=[nearest(0,103,function(r){return!r.ty;}),nearest(0,142,function(r){return r.ty;})];

  var st={deg:60,t:0,P:1,S:1},arr=[-1,-1],paths=[];
  var cv=api.canvas({aspect:H/W,label:'ภาพตัดโลกแสดงหน้าคลื่น P และ S จากแผ่นดินไหว และสถานีวัดคลื่น',onResize:function(){draw();}});
  cv.el.style.cssText='max-width:560px;margin-inline:auto';
  var c=cv.ctx,F11=api.font(11),F12=api.font(12,600),pal;
  var LAB=[['จุดเหนือศูนย์เกิดแผ่นดินไหว',CX,19,'ink',0,1],['เปลือกโลก',40,50,'ink2'],['เนื้อโลก',118,236,'ink2'],['แก่นชั้นนอก',CX,193,'ink'],
    ['(ของเหลว)',CX,206,'ink2'],['แก่น',CX,147,'ink'],['ชั้นใน',CX,160,'ink'],['2,900 กม.',176,82.7,'ink2','right'],['5,150 กม.',176,124.4,'ink2','right'],
    ['เขตอับคลื่น P',356,262,'accent','right',1],['103°–142°',356,277,'ink2','right'],['เขตอับคลื่น S',4,262,'ink','left',1],['103°–180°',4,277,'ink2','left']];
  function circ(r){c.beginPath();c.arc(CX,CY,r,0,7);}
  function txt(s,x,y,col,al,f){
    c.font=f||F11;c.textAlign=al||'center';c.lineWidth=3.5;c.strokeStyle=pal.panel;
    c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);
  }
  function arc(r,a0,a1){
    for(var sd=-1;sd<2;sd+=2){
      c.beginPath();
      for(var a=a0;a<=a1+0.01;a++)c.lineTo(CX+sd*r*M.sin(a*D),CY-r*M.cos(a*D));
      c.stroke();
    }
  }
  function wave(s,t,weak){
    var L=FAN[s],n=L.length,i,sd,dx,dy;
    for(i=0;i<n;i++)ACT[i]=pos(L[i],t,2*i);
    for(sd=-1;sd<2;sd+=2){
      c.beginPath();
      for(i=1;i<n;i++){
        if(!ACT[i]||!ACT[i-1]||(L[i].weak||L[i-1].weak)!==weak)continue;
        dx=BUF[2*i]-BUF[2*i-2];dy=BUF[2*i+1]-BUF[2*i-1];
        if(dx*dx+dy*dy>122500)continue;  // > 350 km apart: not one front
        c.moveTo(CX+sd*BUF[2*i-2]*KM,CY-BUF[2*i-1]*KM);c.lineTo(CX+sd*BUF[2*i]*KM,CY-BUF[2*i+1]*KM);
      }
      c.stroke();
    }
  }
  function pulse(t0,col,on,x,y){
    var u=st.t-t0;
    if(t0<0||!on||u<0||u>120)return;
    c.globalAlpha=1-u/120;c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(x,y,5+u/8,0,7);c.stroke();c.globalAlpha=1;
  }
  function draw(){
    var z=cv.size,t=st.t,i,k,q,hit=0,g=st.deg,sn=M.sin(g*D),cs=M.cos(g*D),sc=z.dpr*z.w/W;
    pal=api.palette();
    c.setTransform(sc,0,0,sc,0,0);c.clearRect(0,0,W,H);c.lineCap=c.lineJoin='round';c.setLineDash(D0);
    circ(RP);c.fillStyle=pal.paper;c.fill();
    c.globalAlpha=0.22;c.fillStyle=pal.accent;circ(RC*KM);c.fill();circ(RI*KM);c.fill();c.globalAlpha=1;
    c.strokeStyle=pal.ink;c.lineWidth=1.2;circ(RC*KM);c.stroke();circ(RI*KM);c.stroke();
    c.lineWidth=3;c.strokeStyle=pal.ink2;circ(RP-1);c.stroke();
    c.beginPath();c.lineWidth=1;c.moveTo(74,50);c.lineTo(111,55);c.stroke();
    c.lineWidth=4;c.strokeStyle=pal.accent;arc(RP+6,103,142);c.strokeStyle=pal.ink;arc(RP+12,103,180);
    c.lineWidth=1;c.strokeStyle=pal.ink3;c.setLineDash(D3);c.beginPath();c.moveTo(CX,CY-RP);c.lineTo(CX,CY);c.stroke();
    c.lineWidth=1.4;c.setLineDash(D4);c.globalAlpha=0.8;
    for(i=0;i<paths.length;i++){
      q=paths[i];c.strokeStyle=q.s?pal.ink:pal.accent;c.beginPath();
      for(k=0;k<q.r.m;k++)c.lineTo(CX+q.r.xy[2*k]*KM,CY-q.r.xy[2*k+1]*KM);
      c.stroke();
    }
    c.setLineDash(D0);c.globalAlpha=1;
    if(st.S)for(i=0;i<FAN[1].length;i++)if(FAN[1][i].ty>2&&FAN[1][i].te<=t)hit=M.max(hit,FAN[1][i].half);
    if(hit){c.lineWidth=3;c.strokeStyle=pal.bad;arc(RC*KM,0,hit);}
    c.lineWidth=2.6;
    if(st.S){c.strokeStyle=pal.ink;wave(1,t,false);}
    if(st.P){c.strokeStyle=pal.accent;wave(0,t,false);c.globalAlpha=0.3;wave(0,t,true);c.globalAlpha=1;}
    var sx=CX+(RP+1)*sn,sy=CY-(RP+1)*cs,al='left',lx,ly;
    pulse(arr[0],pal.accent,st.P,sx,sy);pulse(arr[1],pal.ink,st.S,sx,sy);
    c.fillStyle=pal.ink;c.beginPath();c.moveTo(sx-6*sn,sy+6*cs);
    c.lineTo(sx+9*sn+5*cs,sy-9*cs+5*sn);c.lineTo(sx+9*sn-5*cs,sy-9*cs-5*sn);c.fill();
    c.fillStyle=pal.bad;c.beginPath();c.arc(CX,CY-RP,5,0,7);c.fill();
    for(i=0;i<LAB.length;i++){q=LAB[i];txt(q[0],q[1],q[2],pal[q[3]],q[4],q[5]&&F12);}
    if(M.round(t/6)!==tK){tK=M.round(t/6);tS='เวลา ' +(tK/10).toFixed(1)+ ' นาที';}  // new string only when the shown value changes
    txt(tS,4,14,pal.ink,'left',F12);
    if(hit)txt('S ผ่านไม่ได้',186,81,pal.bad,'left',F12);
    if(g<40){lx=sx+(g<12?24:10);ly=sy+16;}
    else if(g>112&&g<150){al='right';lx=CX+(RP-20)*sn-2;ly=CY-(RP-20)*cs;}
    else if(g>=150){lx=sx+8;ly=sy+14;}
    else{lx=CX+(RP+17)*sn+2;ly=CY-(RP+17)*cs+(cs<-0.3?8:0);}
    txt('สถานี',lx,ly-1,pal.ink,al,F12);txt(g+ '°',lx,ly+13,pal.ink,al,F12);
  }

  function fmin(x){return 'ราว ' +(x/60).toFixed(1)+ ' นาที';}
  function update(){
    var g=st.deg,both=g<=103,onlyP=g>=142,np;
    arr=[both||onlyP?arrival(0,g):-1,both?arrival(1,g):-1];
    paths=[];
    if(arr[0]<0)paths.push({r:EDGE[0],s:0},{r:EDGE[1],s:0});
    else if((np=nearest(0,g,function(r){return both?!r.ty:r.ty;})))paths.push({r:np,s:0});
    if(arr[1]>=0&&(np=nearest(1,g,any)))paths.push({r:np,s:1});
    ro.set('km','ราว ' +api.fmt(M.round(g*R*D/10)*10)+ ' กม.');
    ro.set('p',arr[0]>=0?'พบ ' +(onlyP?'(ผ่านแก่นโลกมา) ' :'')+fmin(arr[0]):'ไม่พบ (เขตอับคลื่น P)');
    ro.set('s',arr[1]>=0?'พบ ' +fmin(arr[1]):'ไม่พบ (ผ่านแก่นชั้นนอกไม่ได้)');
    ro.set('sp',arr[1]>=0?fmin(arr[1]-arr[0]):'-');
    api.status('สถานีห่าง ' +g+ '° ' +(both?'อยู่ในช่วง 0°–103° คลื่นเดินทางในเนื้อโลกโดยไม่ผ่านแก่นโลก จึงพบทั้งคลื่น P และ S โดย P ถึงก่อน'
      :onlyP?'เกิน 142° พบเฉพาะคลื่น P ที่ทะลุแก่นโลกมา คลื่น S ผ่านแก่นชั้นนอกที่เป็นของเหลวไม่ได้'
        :'อยู่ในเขตอับคลื่น P (103°–142°) ไม่พบทั้งคู่ คลื่น S ผ่านแก่นชั้นนอกที่เป็นของเหลวไม่ได้ ส่วนคลื่น P ถูกแก่นโลกหักเหไปตกเลย 142° (เส้นประคือขอบทั้งสองของเขตอับ)'));
    draw();
  }
  function btn(){play.textContent=loop.on?'หยุด' :st.t>=TEND?'เล่นอีกครั้ง' :'เล่น';}
  var loop=api.loop(function(dt){
    st.t+=dt*120;  // 1 s = 2 min
    if(st.t>=TEND){st.t=TEND;loop.stop();btn();}
    sT.set(M.round(st.t/6)/10,true);draw();
  });
  function restart(){st.t=api.reduced?600:0;sT.set(st.t/60,true);if(!api.reduced)loop.start();btn();draw();}

  var lg=api.h('p',{class:'sim-row',style:'justify-content:center;gap:0 1.2rem;margin:.3rem 0 0;font-size:.8rem;color:var(--ink-2)' },
    api.h('span',null,api.h('b',{style:'color:var(--c)' },'━ '),'คลื่น P เร็วกว่า (ในเปลือกโลกราว 6 กม./วินาที) ผ่านของแข็งและของเหลว'),
    api.h('span',null,api.h('b',null,'━ '),'คลื่น S ช้ากว่า (ราว 3.5 กม./วินาที) ผ่านเฉพาะของแข็ง'));
  api.stage(cv.el).appendChild(lg);
  var pre=api.presets([{label:'สถานี A 60°',g:60},{label:'สถานี B 120°',g:120},{label:'สถานี C 160°',g:160}],function(q){st.deg=q.g;sDeg.set(q.g,true);update();restart();});
  api.add(pre);
  var sDeg=api.slider({label:'ระยะเชิงมุมของสถานีจากจุดเหนือศูนย์เกิด',min:0,max:180,step:1,value:st.deg,format:function(v){return v+ '°';},onInput:function(v){st.deg=v;pre.clear();update();}});
  var sT=api.slider({label:'เวลาหลังเกิดแผ่นดินไหว',min:0,max:TEND/60,step:0.1,value:0,format:function(v){return v.toFixed(1)+ ' นาที';},onInput:function(v){st.t=v*60;loop.stop();btn();draw();}});
  var play=api.button('เล่น',function(){if(!loop.on&&st.t>=TEND)st.t=0;loop.toggle();btn();},{primary:true});
  var tP=api.toggle({label:'แสดงคลื่น P',value:true,onChange:function(v){st.P=v;draw();}});
  var tgS=api.toggle({label:'แสดงคลื่น S',value:true,onChange:function(v){st.S=v;draw();}});
  api.controls([sDeg.el,sT.el,api.row([play,api.button('เริ่มใหม่',restart)]),api.row([tP.el,tgS.el])]);
  var ro=api.readouts([{id:'km',label:'ระยะตามผิวโลก' },{id:'p',label:'คลื่น P' },{id:'s',label:'คลื่น S' },{id:'sp',label:'S ถึงหลัง P' }]);
  api.note('แบบจำลองอย่างง่าย: ความลึกตามตาราง ความเร็วใกล้แบบจำลองโลก PREM เวลาเป็นค่าประมาณ เส้นเขียวจาง ๆ ในเขตอับคือคลื่น P อ่อนมากที่ผ่านแก่นชั้นใน แบบที่เลห์มันน์พบ ค.ศ. 1936 ตำราจึงยังนับเป็นเขตอับ');
  api.onTheme(draw);
  update();restart();
});
