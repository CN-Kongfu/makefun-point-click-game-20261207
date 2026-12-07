'use strict';
// Original resolution-independent painting. Every contour is authored here;
// seeded brush marks supply material, not borrowed imagery or generated image files.
window.DawnArt = (() => {
  const W = 1280, H = 540;
  const colors = { ink: '#102430', sea: '#214954', pale: '#a8c2b9', copper: '#b88953', gold: '#f4ce86' };
  let c, seed = 74109;
  const cache = new Map();
  function random() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function path(points, fill, stroke, width = 1) {
    c.beginPath();
    for (const p of points) {
      if (p.length === 2) { if (c.__begun) c.lineTo(...p); else { c.moveTo(...p); c.__begun = true; } }
      else if (p.length === 4) c.quadraticCurveTo(...p);
      else if (p.length === 6) c.bezierCurveTo(...p);
    }
    c.__begun = false;
    if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function line(x1, y1, x2, y2, color, width = 1) { path([[x1,y1],[x2,y2]], null, color, width); }
  function rect(x,y,w,h,color,stroke) { c.fillStyle=color; c.fillRect(x,y,w,h); if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.strokeRect(x,y,w,h);} }
  function ellipse(x,y,rx,ry,fill,stroke,width=1) { c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();} }
  function gradient(x,y,x2,y2,stops) { const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([at,color])=>g.addColorStop(at,color));return g; }
  function glow(x,y,r,color) { const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#f5d39300');ellipse(x,y,r,r,g); }
  function arc(x,y,r,start,end,color,width=1) { c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke(); }
  function inkText(text,x,y,size=12,color='#c1c6ae',align='left') { c.font=size+'px Georgia';c.fillStyle=color;c.textAlign=align;c.fillText(text,x,y);c.textAlign='left'; }
  function rock(x,y,scale,color) {
    c.save();c.translate(x,y);c.scale(scale,scale);
    path([[-55,20],[-48,-3],[-32,-12],[-25,-29],[-4,-37],[15,-27],[34,-30],[56,-4],[62,22]],color,'#193644',2);
    path([[-41,1],[-23,-14],[-5,-18],[18,-10],[38,-13]],null,'#62818680',1);
    line(-15,-28,-2,8,'#142e3c',2);line(7,-18,32,13,'#66848b40');
    c.restore();
  }
  function sky(dawn=false) {
    rect(0,0,W,H,gradient(0,0,0,540,dawn?[[0,'#51727d'],[.48,'#c9a878'],[1,'#385c65']]:[[0,'#152e41'],[.55,'#527b83'],[1,'#799a96']]));
    glow(270,95,220,'#b3d3c322');
    ellipse(265,87,40,40,dawn?'#f8deaa':'#cad6c3');
    ellipse(274,78,36,37,dawn?'#f7d8a3':'#b8cbbd');
    if(!dawn){
      for(let i=0;i<35;i++){const x=random()*1280,y=random()*190;ellipse(x,y,random()*.9+.3,random()*.9+.3,'#d8e2d18a');}
      ellipse(250,99,5,3,'#a4bbb34f');ellipse(276,66,8,6,'#92aaa540');
    }
    for(let i=0;i<15;i++){
      const y=25+i*15,x=-120+random()*1120;
      path([[x,y],[x+80,y-15,x+200,y+3],[x+340,y-8,x+470,y+13]],null,i%2?'#aec4b515':'#16354922',6+random()*16);
    }
    for(let i=0;i<9;i++){
      const x=70+i*137,y=126+(i%3)*22;
      path([[x,y],[x+5,y-5,x+12,y],[x+18,y-5,x+24,y]],null,'#163643',1.5);
    }
  }
  function sea(dawn=false) {
    rect(0,265,1280,275,gradient(0,260,0,540,[[0,dawn?'#7c9690':'#4c747b'],[.5,'#214d5b'],[1,'#133647']]));
    path([[0,271],[100,263],[172,270],[270,263],[355,270],[482,266],[610,275],[756,263],[885,268],[1030,260],[1150,268],[1280,262],[1280,291],[0,291]],'#527b7e');
    for(let i=0;i<220;i++){
      const x=random()*1280,y=280+random()*260;
      const length=(6+random()*60)*((y-230)/220);
      path([[x,y],[x+length*.35,y-2,x+length,y]],null,i%4===0?'#9dbcb17c':'#82a5a536',.7+random()*1.7);
    }
    for(let i=0;i<24;i++){
      const y=280+i*10,x=265+(random()-.5)*(15+i*5);
      line(x,y,x+12+random()*38,y,dawn?'#f4d99b66':'#b8d3b934',1.2);
    }
    path([[0,264],[80,253],[155,259],[205,248],[230,254],[290,247],[340,261],[390,252],[435,267]],'#294c5d');
    path([[1115,266],[1140,249],[1160,254],[1188,240],[1220,245],[1280,228],[1280,280]],'#335768');
  }
  function gull(x,y,s=1) {
    c.save();c.translate(x,y);c.scale(s,s);
    path([[-17,0],[-9,-7,-2,-1],[5,-8,18,-3]],null,'#c4d4c8',2);
    path([[-3,0],[0,4,4,0]],null,'#152d3c',1.2);c.restore();
  }
  function rope(x1,y1,x2,y2,sag,color='#978d6b',width=2) { path([[x1,y1],[(x1+x2)/2,(y1+y2)/2+sag,x2,y2]],null,color,width); }
  function windowArch(x,y,w,h,lit=false) {
    path([[x,y+h],[x,y+w/2],[x+w/2,y-w*.3,x+w,y+w/2],[x+w,y+h]],lit?gradient(x,y,x+w,y+h,[[0,'#f5cf86'],[1,'#8a6747']]):'#183847','#8e9890',2);
    line(x+w/2,y+4,x+w/2,y+h,'#273d42',3);
    line(x+2,y+h*.5,x+w-2,y+h*.5,'#273d42',3);
  }
  function lighthouse() {
    // Monumental tapered stone silhouette, hand-cut block courses and copper lantern.
    path([[861,388],[881,155],[895,146],[896,134],[1008,134],[1009,149],[1024,156],[1048,392]],gradient(870,160,1030,260,[[0,'#84978a'],[.23,'#b1b29a'],[.6,'#748b82'],[1,'#3a5b60']]),'#1b3c49',3);
    for(let row=0;row<13;row++){
      const y=160+row*17,w=130+row*2.7,left=893-row*1.3;
      path([[left,y],[left+w*.5,y+2],[left+w,y-1]],null,'#32535a50',1.2);
      for(let j=0;j<4;j++){
        const x=left+(j+.35+(row%2)*.5)*31;
        line(x,y+2,x-1,y+14,'#395a5c38');
      }
    }
    path([[884,152],[1019,152],[1026,164],[879,164]],'#234954','#8caaa0',1.5);
    path([[888,93],[1014,93],[1010,137],[893,137]],'#203f4c','#62877e',2);
    for(let i=0;i<6;i++){
      const x=898+i*20;
      rect(x,99,15,31,gradient(x,99,x,130,[[0,'#678b87'],[1,'#c4b27a4f']]));
      line(x+5,101,x+10,125,'#a3bab13b');
    }
    path([[881,94],[951,45],[1023,94]],gradient(900,50,990,100,[[0,'#c09e6e'],[.4,'#76918a'],[1,'#2b515c']]),'#1b3b49',3);
    for(let i=1;i<6;i++)line(951,49,887+i*22,92,'#244853',1);
    line(951,45,951,30,'#adbb9d',3);ellipse(951,28,4,4,'#a4b797');
    path([[874,134],[1029,134],[1029,145],[874,145]],'#284954','#a0aa8b');
    for(let i=0;i<12;i++)line(875+i*14,127,875+i*14,145,'#abc1af',1);
    line(874,126,1028,126,'#a5baac',1.5);
    windowArch(941,207,28,49,false);
    windowArch(940,294,34,77,false);
    path([[929,376],[983,376],[990,389],[923,389]],'#a7a996','#48686b',1.5);
    path([[908,387],[1000,387],[1014,414],[896,414]],'#7d948a','#284954',2);
    for(let i=0;i<3;i++)line(902-i*3,395+i*7,1003+i*3,395+i*7,'#b0b59a80',1);
    // A narrow footbridge gives the player a readable route through the picture.
    path([[560,462],[919,387],[936,407],[619,491]],'#617979','#1b3b49',2);
    for(let i=0;i<17;i++){
      const x=586+i*20,y=457-i*4.2;
      line(x,y,x+21,y+17,'#223f4a',2);
    }
    for(let i=0;i<7;i++){
      const x=616+i*47,y=450-i*9.8;
      line(x,y,x,y-35,'#284955',5);
      line(x+3,y-32,x+3,y-3,'#92a092',1);
      if(i<6)rope(x,y-31,x+47,y-41,5,'#b2ae89',2);
    }
  }
  function boathouse() {
    path([[361,362],[362,238],[464,207],[568,243],[567,365]],gradient(365,240,560,370,[[0,'#466265'],[.6,'#254951'],[1,'#183944']]),'#173541',3);
    path([[339,245],[463,193],[589,244],[568,258],[463,219],[355,258]],'#294955','#8b9d8a',2);
    for(let i=0;i<10;i++){
      const x=361+i*20;
      line(x,247+Math.abs(465-x)*.05,x,360,'#93a18a35',1.5);
    }
    rect(414,266,82,95,'#173541','#677d75');
    line(454,269,454,358,'#738b7b',2);
    path([[420,273],[449,355]],null,'#6d7d69',3);path([[489,274],[460,356]],null,'#6d7d69',3);
    ellipse(449,317,2,2,'#c09760');ellipse(460,317,2,2,'#c09760');
    windowArch(520,272,26,37,false);
    rect(382,249,52,10,'#788c7c');inkText('WINCH',408,257,7,'#163541','center');
    for(let i=0;i<4;i++){
      const x=365+i*23;
      ellipse(x,371,14,5,'#193c47','#718d80');
    }
    rope(555,334,601,390,18,'#a4a382',3);
    path([[329,364],[590,364],[607,379],[320,383]],'#526d69','#1b3b45',2);
    for(let i=0;i<12;i++)line(334+i*22,366,337+i*22,380,'#203f47');
  }
  function tideBell() {
    rect(174,172,13,227,'#23464e','#708b7d');
    rect(269,180,13,218,'#23464e','#708b7d');
    path([[161,179],[163,164],[289,171],[292,188]],'#657c6c','#1d3e48',2);
    path([[176,191],[192,177],[174,177]],'#9c9978');
    line(230,182,230,204,'#aa9c6e',4);
    path([[210,213],[213,199,230,198],[249,199,251,217],[254,241,262,247],[258,256,200,253],[204,245,210,213]],gradient(207,212,256,240,[[0,'#d5b772'],[.36,'#aa8a50'],[.7,'#6e7659'],[1,'#d6b475']]),'#203d43',2);
    ellipse(230,251,30,5,'#384a3c','#c2a96e',1.4);
    ellipse(232,255,5,6,'#a7a47b');
    rope(232,260,236,338,1,'#d0b477',2);
    ellipse(237,342,5,7,null,'#cfb479',2);
    for(let i=0;i<3;i++){
      rect(162+i*50,381,30,32,'#3a5959','#7d8c74');
    }
    gull(276,164,.7);
    // The keeper waits beneath the bell, a quiet echo of the player character.
    ellipse(127,350,15,18,'#c0b596');
    path([[104,342],[113,329],[138,332],[147,345]],'#283e43','#919982',2);
    path([[115,369],[138,367],[160,421],[99,421]],'#385b5c','#7c9285',1.6);
    line(113,419,111,444,'#223c46',8);line(143,418,148,444,'#223c46',8);
    path([[119,373],[98,394],[92,408]],null,'#6d8b7e',10);
    path([[136,372],[156,391],[163,407]],null,'#6d8b7e',10);
    path([[117,365],[141,365],[143,375],[124,378]],'#c4ac76');
    ellipse(132,351,2,2,'#263b3d');
    path([[122,358],[131,365,139,357]],'#d1c9a8');
    line(159,405,161,449,'#a5a180',3);
  }
  function ferry(x=1130,y=354,scale=.75,lit=false) {
    c.save();c.translate(x,y);c.scale(scale,scale);
    path([[-114,0],[113,0],[91,29],[-83,33],[-104,17]],'#203d48','#8da191',2);
    path([[-70,-35],[62,-35],[72,1],[-80,1]],'#5f776e','#a5b19b',1.5);
    rect(-46,-56,71,22,'#738a7a','#274854');
    for(let i=0;i<5;i++)rect(-59+i*25,-27,16,20,lit?'#e6c486':'#263f48','#a8aa87');
    rect(38,-75,14,40,'#2a444b','#81927d');
    line(-8,-56,-8,-102,'#a8b59c',2);
    path([[-7,-99],[20,-90],[-7,-83]],'#ad9f70');
    for(let i=0;i<4;i++)line(-70+i*48,-36,-70+i*48,-48,'#a4aa89',1.5);
    line(-70,-48,75,-48,'#a4aa89',1);
    path([[-70,42],[-20,38,90,43]],null,lit?'#c5b78266':'#91b1a366',2);
    c.restore();
  }
  function quay() {
    sky();sea();
    rock(1070,359,2.3,'#315965');rock(1230,401,2.5,'#2c5260');
    ferry();
    lighthouse();boathouse();
    // Weathered dock and foreground rocks frame the readable path.
    path([[0,423],[203,400],[344,416],[415,400],[616,451],[691,482],[724,540],[0,540]],gradient(0,413,0,540,[[0,'#74877a'],[.2,'#3f6264'],[1,'#183b4b']]),'#183944',2);
    path([[0,443],[157,430],[291,440],[359,430],[558,464],[635,493],[666,540],[0,540]],'#365a60');
    for(let i=0;i<11;i++){
      const y=437+i*13;
      path([[0,y],[155,y-12],[290,y-1],[366,y-11],[545,y+18],[624,y+43]],null,'#102e3e88',2);
    }
    for(let i=0;i<20;i++){
      const x=i*35;
      path([[x,432+(x>320?(x-320)*.12:0)],[x+40,540]],null,'#a2aa8828',1.3);
    }
    tideBell();
    rock(743,524,1.45,'#244b59');rock(901,497,1.15,'#315964');rock(1057,508,1.9,'#234a58');
    rock(20,525,1.2,'#1c3f4e');
    for(let i=0;i<10;i++){
      const x=20+i*12;
      path([[x,493],[x+10,460-i%3*7,x+5,451]],null,'#8a9a7d',1.5);
    }
    rope(24,397,87,411,15,'#a3a183',4);
    rect(10,389,13,75,'#24454e','#7b8b74');rect(83,405,13,58,'#24454e','#7b8b74');
    ellipse(76,472,29,8,null,'#9b9c77',3);ellipse(76,472,22,5,null,'#9b9c77',2);
  }
  function gear(x,y,r,teeth,rotation=0) {
    c.save();c.translate(x,y);c.rotate(rotation);
    const points=[];
    for(let i=0;i<teeth*4;i++){
      const angle=i/(teeth*4)*Math.PI*2,rad=r*(i%4<2?1: .86);
      points.push([Math.cos(angle)*rad,Math.sin(angle)*rad]);
    }
    path(points,gradient(-r,-r,r,r,[[0,'#c7a56a'],[.5,'#6e775a'],[1,'#b49054']]),'#193b45',2);
    ellipse(0,0,r*.65,r*.65,'#254852','#b2a274',2);
    for(let i=0;i<6;i++){
      const a=i/6*Math.PI*2;line(Math.cos(a)*r*.2,Math.sin(a)*r*.2,Math.cos(a)*r*.63,Math.sin(a)*r*.63,'#b19b64',r*.13);
    }
    ellipse(0,0,r*.2,r*.2,'#8c8d63','#d0b87a',2);
    ellipse(0,0,4,4,'#193b45');c.restore();
  }
  function stoneInterior() {
    rect(0,0,W,H,gradient(0,0,1280,530,[[0,'#193848'],[.45,'#466365'],[1,'#183746']]));
    for(let row=0;row<10;row++){
      const y=row*48;
      line(0,y,1280,y,'#92a18b1c',1.5);
      for(let col=0;col<11;col++){
        const x=col*127+(row%2)*60;
        line(x,y,x+2,y+47,'#92a18b18',1);
        if(random()>.5)path([[x+10,y+12],[x+36,y+8],[x+50,y+11]],null,'#b0b69a0d');
      }
    }
    path([[0,457],[1280,444],[1280,540],[0,540]],'#1c3f4b','#7e8e7b',2);
    for(let i=0;i<14;i++)line(640,440,i*105,540,'#76907e30',1.5);
    for(let i=0;i<4;i++)line(0,465+i*22,1280,450+i*28,'#68847a33');
    path([[45,460],[48,78],[76,9],[99,0],[121,0],[100,58],[89,462]],'#1b3b4a','#6b8780',2);
    path([[1196,455],[1186,70],[1165,12],[1136,0],[1168,0],[1217,62],[1234,455]],'#153343','#78917e',2);
  }
  function workshop() {
    stoneInterior();
    // Deep arched window opens the small room to the same sea.
    path([[150,292],[150,108],[151,25,250,27],[351,27,353,110],[353,292]],gradient(160,20,350,300,[[0,'#5d8386'],[.6,'#8fa79a'],[1,'#385e65']]),'#1b3b48',12);
    ellipse(248,103,25,25,'#bac9b2');
    path([[153,232],[200,227],[241,235],[295,229],[353,236],[353,292],[150,292]],'#3c6871');
    for(let i=0;i<10;i++)line(158+i*17,258+i%3*9,188+i*17,258+i%3*9,'#b6c5a244');
    line(252,28,252,295,'#294b51',8);line(151,157,351,157,'#294b51',7);
    line(200,49,200,290,'#54746e',3);line(302,48,302,290,'#54746e',3);
    path([[139,293],[362,293],[378,308],[130,308]],'#7e9180','#264852',2);
    // Workbench with note, glass prism, drawers, vice, and engraved instruments.
    path([[111,343],[385,334],[419,360],[120,374]],'#af9c6d','#294751',2);
    rect(133,373,18,105,'#4e6254','#9d9e78');rect(370,364,19,115,'#4e6254','#9d9e78');
    rect(155,379,208,51,'#3e5b52','#839076');
    for(let i=0;i<3;i++){rect(160+i*66,385,60,37,'#546b58','#9d9e77');ellipse(190+i*66,402,4,3,'#c6ad73');}
    path([[193,336],[237,329],[248,354],[204,360]],'#d2c59a','#817d5d');
    for(let i=0;i<4;i++)line(202,339+i*4,229+i*2,335+i*4,'#637265',.8);
    path([[285,328],[303,293],[323,336]],'#91b1a8','#cad5b6',2);
    line(303,294,303,333,'#446d74',1.5);
    rect(349,323,23,31,'#35535a','#a2a27a');rect(343,317,38,10,'#84927a','#274a54');
    path([[159,331],[155,312],[161,305],[166,318],[170,305],[176,312],[174,332]],'#977f56','#263e44');
    line(164,315,170,333,'#d0ba80',2);
    // Main engine: suspended weight, gears, memory wheels and bellows.
    path([[503,365],[510,126],[545,88],[828,88],[864,124],[873,372]],'#274952','#97a28a',3);
    path([[523,345],[526,135],[550,114],[808,113],[839,139],[845,347]],'#153743','#6e887d',2);
    rect(561,63,227,30,'#a89b70','#263e46');
    inkText('SEA  ·  HOME  ·  DAWN',675,83,15,'#213d43','center');
    line(541,5,541,194,'#c3b47c',2);line(556,5,556,194,'#c3b47c',2);
    path([[527,193],[569,193],[579,245],[516,245]],'#6c7e68','#c2b47c',2);
    gear(674,223,83,18,.15);gear(786,176,49,12,-.2);gear(580,302,40,11,.1);
    ellipse(675,223,18,18,'#c1a56c','#172e39',2);
    for(let i=0;i<3;i++){
      const x=613+i*68;
      ellipse(x,365,29,31,'#947f51','#d5ba79',2);
      ellipse(x,365,20,23,'#254953','#718971',1);
      if(i===0)path([[x-12,368],[x-5,360,x+2,366],[x+8,360,x+13,366]],null,'#c5c8a0',2);
      if(i===1)path([[x-12,372],[x-12,362],[x,352],[x+12,362],[x+12,372]],null,'#c5c8a0',2);
      if(i===2){arc(x,370,11,Math.PI,0,'#c5c8a0',2);line(x-14,373,x+14,373,'#c5c8a0',1.5);}
    }
    path([[546,402],[802,402],[822,425],[533,425]],'#8b8c65','#1d3e46',2);
    rect(551,425,18,47,'#3c5d59');rect(787,425,18,47,'#3c5d59');
    path([[833,332],[936,326],[937,372],[833,373]],'#4b6c67','#b2aa7d',2);
    for(let i=0;i<9;i++)line(840+i*10,334,840+i*10,370,'#192f3e',3);
    // Stove, coal glow, curled flue, enamel pot.
    path([[1016,353],[1018,310],[1050,290],[1101,303],[1120,344],[1110,435],[1009,435]],'#203c43','#8c9580',3);
    path([[1040,304],[1040,253],[1070,253],[1070,107],[1100,107],[1100,78]],null,'#203b45',19);
    path([[1040,304],[1040,253],[1070,253],[1070,107],[1100,107],[1100,78]],null,'#849080',2);
    ellipse(1061,375,32,36,'#1a2b30','#ab986d',3);
    glow(1061,387,49,'#f2ad4b22');
    path([[1040,398],[1048,384],[1059,390],[1073,382],[1081,399]],'#aa6541','#d69c54',2);
    for(let i=0;i<6;i++)line(1032+i*12,363,1032+i*12,404,'#3a4540',3);
    line(1030,436,1025,463,'#1b303b',7);line(1094,435,1100,461,'#1b303b',7);
    ellipse(1075,303,22,5,'#b3a173','#233f45',2);
    path([[1059,301],[1061,284],[1087,284],[1091,302]],'#96865a','#c6b37a',1);
    // Upper spiral stair, blocked until the engine raises the copper shutter.
    line(1131,442,1131,137,'#819182',6);
    for(let i=0;i<10;i++){
      const y=425-i*28,x=1125-(i%3)*14;
      path([[x,y],[1205,y-9],[1199,y-16],[x-10,y-7]],'#5b7770','#9ca78b',1.5);
    }
    rope(1170,179,1199,420,2,'#c2b17d',3);
    rect(1078,52,105,86,'#2c5057','#788b77');
    for(let i=0;i<6;i++)line(1083,62+i*13,1178,62+i*13,'#b0a07666',2);
    inkText('LANTERN',1130,100,11,'#c5c2a0','center');
    // Shelves and small workshop details.
    line(402,116,464,116,'#9ca282',6);
    rect(414,78,18,35,'#607c70','#a4ae8c');rect(439,90,14,23,'#b39861','#2a474b');
    rope(423,128,443,203,0,'#9b9c76',2);ellipse(443,208,10,15,null,'#b5aa7b',3);
    path([[19,449],[63,449],[72,478],[11,478]],'#233e45','#637b6a',2);
  }
  function lantern() {
    rect(0,0,W,H,gradient(0,0,0,540,[[0,'#2e4c5e'],[.45,'#7d9993'],[1,'#1b3e4d']]));
    // The surrounding windows make the outside world part of the machine.
    for(let i=0;i<7;i++){
      const x=16+i*192;
      path([[x,384],[x,85],[x+91,-11,x+177,85],[x+177,384]],gradient(0,0,0,390,[[0,'#365b6d'],[.48,'#8eaba0'],[.7,'#c6bc91'],[1,'#3c6872']]),'#153544',9);
      path([[x+7,285],[x+50,279],[x+105,286],[x+169,279],[x+169,379],[x+7,379]],'#3e6c77');
      for(let j=0;j<12;j++)line(x+15+(j%3)*42,301+j*6,x+44+(j%3)*42,301+j*6,'#bfd1ae22');
      line(x+87,43,x+87,380,'#2a4e58',4);line(x+5,190,x+170,190,'#375963',5);
      path([[x+11,91],[x+87,5,x+162,91]],null,'#8baba040',2);
    }
    ellipse(310,140,31,31,'#d9d6b0');
    ferry(1115,338,.5,false);
    // Roof ribs and floor create a circular, observatory-like room.
    path([[0,0],[1280,0],[1280,39],[640,10],[0,43]],'#183746');
    path([[0,0],[640,68],[1280,0]],null,'#718d7f',7);
    path([[0,395],[640,347],[1280,395],[1280,540],[0,540]],gradient(0,380,0,540,[[0,'#526b65'],[1,'#1b3e4c']]),'#274954',2);
    for(let i=0;i<13;i++)line(640,347,i*110-20,540,'#b0ad8533',1.5);
    for(let i=0;i<4;i++)path([[0,410+i*31],[640,361+i*34,1280,410+i*31]],null,'#a9b08d2b',1.5);
    for(let i=0;i<8;i++){
      const x=30+i*174;
      line(x,390,x,313,'#244651',6);
      ellipse(x,313,5,5,'#a2a68a');
      if(i<7)rope(x,319,x+174,319,10,'#9f9e7b',2);
    }
    // The great Fresnel lens: nested hand-drawn glass contours in a copper cage.
    path([[503,394],[520,141],[540,104],[771,104],[795,139],[810,395]],'#26515a','#c5ac72',5);
    path([[527,378],[541,147],[555,130],[759,130],[777,150],[789,378]],gradient(530,120,790,350,[[0,'#a8c6b65a'],[.28,'#60959866'],[.45,'#d9d9a52b'],[.7,'#4f89917a'],[1,'#bed1af55']]),'#9bb7a0',2);
    for(let i=0;i<11;i++){
      const x=550+i*21;
      path([[x,139],[x-17,256,x-1,374]],null,i%2?'#c5d5b65e':'#28566399',2.2);
    }
    for(let i=0;i<12;i++){
      const y=145+i*20;
      path([[539,y],[656,y-27,779,y]],null,'#cee1b758',1.5);
      path([[539,y+5],[656,y-22,779,y+5]],null,'#23546477',1);
    }
    ellipse(656,242,66,105,null,'#c7d0a280',1.5);
    ellipse(656,242,48,85,null,'#406d73',2);
    path([[498,129],[812,129],[796,101],[516,101]],'#829177','#d1b57b',2);
    path([[505,395],[808,395],[798,420],[517,420]],'#7c825c','#d1b57b',2);
    for(let i=0;i<11;i++)ellipse(526+i*25,114,3,3,'#e0c98b','#3a514c');
    path([[537,419],[772,419],[790,450],[521,450]],'#425c52','#b6a576',2);
    path([[584,450],[730,450],[742,476],[573,476]],'#9a9265','#1f414a',2);
    rect(638,324,36,67,'#445d4d','#c0a56d');ellipse(656,329,32,10,'#b29a63','#25454c',2);
    path([[625,326],[634,303],[677,303],[687,326]],'#9a8a5a','#e0bc77',2);
    ellipse(656,301,23,6,'#3d5047','#c1a873',2);
    // Foreground cradle and alignment wheel, separate usable silhouettes.
    path([[492,307],[521,307],[530,370],[486,370]],'#738671','#c1ae77',2);
    path([[492,307],[508,279],[523,308]],'#244c58','#d3c28a',2);
    line(509,310,509,356,'#9eaa83',3);
    line(807,288,922,288,'#a8a16f',9);
    gear(947,288,66,16,.15);
    ellipse(947,288,52,52,null,'#d7c18a',2);
    for(let i=0;i<6;i++){
      const a=i/6*Math.PI*2;
      line(947+Math.cos(a)*49,288+Math.sin(a)*49,947+Math.cos(a)*61,288+Math.sin(a)*61,'#f1d89c',2);
    }
    line(947,288,947,335,'#b3a577',7);ellipse(947,337,8,8,'#d3bd82','#294a4c',2);
    path([[852,405],[1046,405],[1063,426],[840,426]],'#8b8d65','#24474e',2);
    inkText('THREE STEPS TOWARD HOME',949,446,11,'#c3b78c','center');
    // Hatch, ladder and a small book left open for the next keeper.
    path([[77,457],[241,457],[276,500],[104,500]],'#102f3f','#9ba180',3);
    for(let i=0;i<3;i++)line(103+i*17,462,130+i*17,494,'#a9a276',3);
    path([[1076,416],[1162,415],[1164,431],[1072,435]],'#b4a376','#2d4d51',2);
    path([[1084,412],[1113,405],[1121,416],[1151,411],[1149,428],[1120,432],[1085,427]],'#c7c5a1','#8d997e');
    for(let i=0;i<3;i++){line(1089,415+i*3,1108,413+i*3,'#66796c');line(1124,420+i*3,1145,417+i*3,'#66796c');}
  }
  function character(x,y,walking,time) {
    c.save();c.translate(x,y);
    ellipse(0,5,31,8,'#08223088');
    const step=walking?Math.sin(time*10)*7:0;
    path([[-12,-27],[-14+step,-2],[-26+step,0]],null,'#132d3c',10);
    path([[10,-27],[13-step,-2],[22-step,0]],null,'#193342',10);
    path([[-19,-92],[-1,-100],[18,-88],[31,-29],[4,-22],[-29,-29]],gradient(-30,-80,28,-30,[[0,'#d3ad6d'],[.45,'#aa8755'],[1,'#755e46']]),'#233a42',2.5);
    path([[-18,-88],[-27,-71],[-33,-41]],null,'#bb9b65',13);
    path([[17,-86],[28,-65],[26,-47]],null,'#b5945f',12);
    ellipse(-32,-39,6,7,'#d5bb8a','#33494a');ellipse(26,-43,6,7,'#d5bb8a','#33494a');
    path([[-17,-96],[7,-99],[22,-86],[8,-62],[-24,-73]],'#426d76','#183e4c',2);
    path([[-14,-94],[-24,-69],[-36,-56],[-27,-89]],'#6d9897','#244f5c',1.5);
    path([[-10,-100],[-14,-125],[4,-133],[17,-123],[16,-106],[9,-96]],'#d2b48a','#1a3440',2);
    path([[-16,-113],[-17,-127],[-8,-139],[8,-140],[21,-130],[17,-113],[11,-121],[1,-124],[-6,-115]],'#283e44','#75867a',1.5);
    path([[-14,-125],[-24,-127],[-19,-135],[17,-136],[25,-129],[17,-125]],'#4c6c68','#acb296',1.5);
    ellipse(9,-113,1.6,2,'#24383b');line(8,-104,13,-104,'#846a50',1);
    line(-6,-89,20,-48,'#213f46',4);
    path([[10,-55],[30,-58],[35,-36],[12,-31]],'#604f3d','#bb9c67',2);
    line(14,-49,29,-51,'#d0b27c',1.5);ellipse(24,-46,2,2,'#e2c58a');
    for(let i=0;i<3;i++)ellipse(-3,-59+i*10,1.5,1.5,'#dfc58c');
    c.restore();
  }
  function texture() {
    // A fixed, very light dry-brush pass. It stays deterministic between renders.
    for(let i=0;i<5400;i++){
      const x=random()*W,y=random()*H;
      line(x,y,x+1+random()*4,y+(random()-.5)*2,i%2?'#e1e5bc08':'#06223812',.6);
    }
    const shade=c.createRadialGradient(640,250,220,640,250,750);
    shade.addColorStop(0,'#071d2600');shade.addColorStop(1,'#071d2650');rect(0,0,W,H,shade);
  }
  function background(scene) {
    if(cache.has(scene))return cache.get(scene);
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    c=canvas.getContext('2d');c.lineCap='round';c.lineJoin='round';
    seed=scene==='quay'?74109:scene==='workshop'?24109:34109;
    if(scene==='quay')quay();else if(scene==='workshop')workshop();else lantern();
    texture();cache.set(scene,canvas);return canvas;
  }
  function paint(canvas,state,x,time) {
    const bg=background(state.scene);
    c=canvas.getContext('2d');c.drawImage(bg,0,0);
    c.lineCap='round';c.lineJoin='round';
    if(state.scene==='quay'){
      if(state.flags.shed)rect(418,270,35,88,'#0d2b38');
      if(state.flags.tower)glow(957,333,43,'#f3ce7533');
      // Gentle sea highlights are painted on the scene rather than added to interface chrome.
      for(let i=0;i<8;i++){
        const xx=820+i*48,yy=425+(i%3)*13;
        path([[xx,yy],[xx+14,yy+Math.sin(time*.5+i)*1.5,xx+28,yy]],null,'#a3c3b32c',1);
      }
    }
    if(state.scene==='workshop'){
      if(state.flags.engine){
        gear(674,223,83,18,time*.1);gear(786,176,49,12,-time*.17);gear(580,302,40,11,-time*.21);
        glow(1061,385,110,'#ffc37222');
        path([[1041,396],[1047,379],[1055,388],[1064,370+Math.sin(time*2)*3],[1071,388],[1079,378],[1081,399]],'#e4ad5b');
        rect(1081,57,100,69,'#1a3e4c');
        path([[1087,122],[1130,70],[1177,122]],null,'#a6b49b',2);
      }
      if(state.flags.crankFitted){
        path([[674,223],[706,242],[719,228]],null,'#d0b37a',7);
        ellipse(720,227,6,8,'#415e54','#c3ae78',2);
      }
      if(state.flags.prismFound){path([[285,328],[303,293],[323,336]],'#375955');}
    }
    if(state.scene==='lantern'){
      if(state.flags.prismFitted)path([[492,307],[508,279],[523,308]],'#b9d7be','#e7e0a4',2);
      if(state.flags.burning){
        glow(656,285,190,'#ffe3a244');
        path([[640,300],[639,281,650,274],[652,264,656,250],[667,270,664,278],[680,288,670,301]],'#f3cd77','#f9e7ac',1);
        ellipse(656,292,7,12,'#fff0b8');
      }
      if(state.won){
        c.globalCompositeOperation='screen';
        path([[665,215],[1280,12],[1280,424],[670,303]],gradient(660,230,1260,150,[[0,'#eecb8755'],[1,'#eecb8705']]));
        glow(1100,230,450,'#edc27e2a');c.globalCompositeOperation='source-over';
        ferry(1115,338,.5,true);
      }
    }
    character(x,state.scene==='quay'?477:493,Math.abs(x-Math.round(x))>.03,time);
    if(state.scene==='lantern'&&state.flags.burning)glow(x-20,414,92,'#f4ce8512');
  }
  function item(canvas,id) {
    const prior=c;c=canvas.getContext('2d');c.clearRect(0,0,80,80);c.lineCap='round';c.lineJoin='round';
    if(id==='cloth'){
      path([[16,24],[52,16],[65,50],[45,65],[15,55],[22,40]],'#638e98','#b4c9bf',2);
      path([[17,26],[40,38],[54,18]],null,'#b6cbc3',1.5);
      path([[41,38],[45,64]],null,'#2f5e6c',2);line(22,52,60,48,'#9db9b8');
    }else if(id==='oil'){
      path([[20,36],[51,30],[56,59],[21,63]],'#a28250','#e1c189',2);
      ellipse(36,34,17,5,'#c3a570','#e3cc95');
      path([[50,38],[62,31],[69,16],[64,15],[57,28],[49,30]],'#b69a68','#dfc794',1.5);
      path([[22,39],[10,40],[8,51],[21,56]],null,'#cbb180',4);
      line(36,27,36,20,'#cdb984',3);ellipse(36,20,7,3,'#e3c58a');
    }else if(id==='crank'){
      path([[17,57],[32,47],[31,27],[55,20]],null,'#dcc28b',9);
      path([[17,57],[32,47],[31,27],[55,20]],null,'#9c875b',4);
      ellipse(57,20,7,12,'#436361','#c8b37c',2);rect(10,53,10,11,'#a7ac89','#d1bd88');
    }else if(id==='key'){
      ellipse(27,25,12,12,null,'#d9bc7b',5);line(35,34,60,59,'#d9bc7b',6);
      path([[49,50],[44,56],[50,62],[56,57]],null,'#d9bc7b',4);
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;line(27+Math.cos(a)*16,25+Math.sin(a)*16,27+Math.cos(a)*20,25+Math.sin(a)*20,'#d0b374',2);}
    }else if(id==='prism'||id==='cleanPrism'){
      path([[15,60],[38,16],[65,60]],id==='prism'?'#819e98':'#b1d7c5','#d6dec4',2);
      path([[38,17],[39,59],[64,60]],id==='prism'?'#547a7d':'#6faeb2','#c6d7bc',1);
      if(id==='prism'){for(let i=0;i<8;i++)line(28+i*2,35+i*3,42+i*2,37+i*3,'#d0d2ad77',2);}
      else{line(23,53,36,30,'#f1edb9',2);line(42,23,50,40,'#e5eccb',1.5);}
    }else if(id==='spark'){
      glow(40,38,35,'#ffd18c55');
      path([[19,45],[22,64],[58,64],[62,45]],'#a28b59','#ddc58a',2);ellipse(40,45,21,6,'#d2b57a','#f0d594');
      path([[27,42],[30,28],[38,33],[42,16],[53,33],[51,44]],'#e9a04f','#f7dc94',1.5);
      ellipse(41,38,5,9,'#fff0a6');
    }
    c=prior;
  }
  return {paint,item};
})();
