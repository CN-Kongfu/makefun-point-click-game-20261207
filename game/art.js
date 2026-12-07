/* 原创 Canvas 手绘：每条轮廓、笔触、角色与物品均在本会话绘制。 */
window.TideArt = (() => {
  const W = 1280, H = 550;
  const P = { ink: '#193e42', dark: '#173139', pine: '#264e4b', sea: '#709d92', foam: '#c0d1ad', sand: '#d7c39a', gold: '#eaba68', wood: '#785e48', rust: '#be745b' };
  let c;
  let seed = 67;
  let cachedKey = '';
  const background = document.createElement('canvas');
  background.width = W;
  background.height = H;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function path(d, fill, stroke = P.dark, width = 2) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(p); }
  }
  function ellipse(x, y, rx, ry, fill, stroke, width = 1.5) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function line(x, y, a, b, color, width = 1) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function rect(x, y, w, h, fill, stroke) {
    c.fillStyle = fill; c.fillRect(x, y, w, h);
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.strokeRect(x, y, w, h); }
  }
  function lettering(text, x, y, size, color, align = 'center') {
    c.save(); c.fillStyle = color; c.textAlign = align; c.font = `${size}px Georgia, serif`; c.fillText(text, x, y); c.restore();
  }
  function wash(x, y, radius, color) {
    c.save(); c.globalAlpha = .09;
    for (let n = 0; n < 7; n++) {
      c.beginPath();
      for (let i = 0; i <= 12; i++) {
        const angle = i / 12 * Math.PI * 2;
        const r = radius * (.75 + random() * .35);
        const px = x + Math.cos(angle) * r, py = y + Math.sin(angle) * r * .65;
        if (!i) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fillStyle = color; c.fill();
    }
    c.restore();
  }
  function paperGrain() {
    c.save();
    for (let i = 0; i < 7600; i++) {
      const x = random() * W, y = random() * H;
      c.fillStyle = i % 2 ? '#f0e5b806' : '#102e3809';
      c.fillRect(x, y, 1 + random() * 2, 1 + random() * 2);
    }
    c.restore();
  }
  function sea(y, lit = false) {
    const gradient = c.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, '#8faaa1'); gradient.addColorStop(.48, '#578b86'); gradient.addColorStop(1, '#1f5255');
    rect(0, y, W, H - y, gradient);
    path(`M0 ${y + 20}Q130 ${y - 7} 280 ${y + 18}T580 ${y + 13}T900 ${y + 12}T1280 ${y + 9}`, '#8cb3a245', null);
    for (let i = 0; i < 175; i++) {
      const yy = y + random() * (H - y), xx = random() * W;
      const length = 6 + (yy - y) * .13 + random() * 24;
      path(`M${xx} ${yy}q${length * .4} -3 ${length} 0`, null, i % 5 ? '#bfd5b52a' : '#dbe0b65c', .5 + (yy - y) / 290);
    }
    if (lit) {
      for (let i = 0; i < 22; i++) {
        const yy = y + i * 8, half = 5 + i * 2;
        line(953 - half, yy, 958 + half, yy, '#f4d58a55', 3);
      }
    }
  }
  function lighthouse(x, y, scale, lit) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    path('M-67 70Q-50 37-30 51Q-12 26 11 45Q29 23 52 60L89 77Z', '#30595a', '#416964', 1);
    path('M-15 48L-9-38H10L18 49Z', '#ccd2b5', '#285155', 2);
    path('M-10-13H12L14 3H-12Z', '#ba8b70', null);
    path('M-11-40H13V-59H-11Z', lit ? '#ffe4a0' : '#385f5e', '#25434b', 2);
    path('M-18-59L1-73 20-59ZM-18-40H20', '#465c58', '#25434b', 2);
    rect(-3, 22, 9, 26, '#395253');
    if (lit) {
      c.save(); c.globalAlpha = .2;
      path('M-8-53L-235-116V-18ZM11-53L250-103V-7Z', '#f5d99a', null);
      c.restore();
      ellipse(1, -49, 24, 24, '#ffe9ac22');
    }
    c.restore();
  }
  function cloud(x, y, size) {
    c.save(); c.globalAlpha = .28;
    path(`M${x - size} ${y}q${size * .1} -23 ${size * .4} -17q${size * .2} -42 ${size * .55} -20q${size * .3} -6 ${size * .5} 20q${size * .4} -3 ${size * .65} 17Z`, '#dee1c6', null);
    c.restore();
  }
  function gull(x, y, size) {
    path(`M${x - size} ${y + size * .2}Q${x - size * .4} ${y - size * .4} ${x} ${y + size * .2}Q${x + size * .4} ${y - size * .4} ${x + size} ${y}`, null, '#365a5b', 1.4);
  }
  function envelope(x, y, scale = 1, stamp = false, rotation = 0) {
    c.save(); c.translate(x, y); c.rotate(rotation); c.scale(scale, scale);
    path('M-23-14L24-16 26 14-24 16Z', '#ddcc9e', '#6e614a', 1.1);
    path('M-23-13L1 4 24-15M-22 14L-6-1M25 13L8-1', null, '#8d7b5c', 1);
    if (stamp) rect(13, -11, 7, 9, '#b67153', '#a8845c');
    c.restore();
  }
  function bottle(x, y, scale, tint = '#679b87') {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    path('M-4-27H4V-13Q16-10 13 5L10 18H-10L-13 5Q-16-10-4-13Z', tint, '#34534f', 1.4);
    path('M-5-28H5V-22H-5Z', '#c5ad75', '#485a4a', 1);
    path('M-7-9L-8 9', null, '#e0dfb568', 2);
    envelope(0, 4, .3, false, -.2);
    c.restore();
  }
  function shell(x, y, scale = 1) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    path('M-33 8Q-45-13-22-28Q0-43 24-27Q44-14 31 8L10 22-10 20Z', '#d9b69e', '#755e57', 2);
    path('M-31 6L-7 17-22-26M-7 17L-8-33M0 17L7-33M6 18L23-26M10 18L33-9', null, '#af8071', 1.8);
    ellipse(0, 18, 12, 5, '#f1d2b0', '#8c7163');
    c.restore();
  }
  function reeds(x, y, size = 1) {
    c.save(); c.translate(x, y); c.scale(size, size);
    for (let i = 0; i < 8; i++) {
      const dx = i * 8 - 28, top = -42 - random() * 52;
      path(`M${dx} 0Q${dx - 13} ${top * .6} ${dx - 8} ${top}`, null, i % 2 ? '#4e7662' : '#8b9a70', 2);
      path(`M${dx - 8} ${top + 11}q-13 -17 -1 -25q12 12 1 25`, '#9e9a68', '#65816a', .8);
    }
    c.restore();
  }
  function timber(x, y, width, height, fill = '#4c5042') {
    path(`M${x} ${y}L${x + width} ${y + 3} ${x + width - 3} ${y + height} ${x + 2} ${y + height - 2}Z`, fill, '#293f39', 2.5);
    for (let i = 0; i < Math.max(2, width / 8); i++) {
      const xx = x + random() * width;
      path(`M${xx} ${y + 9}q-6 ${height * .3} 1 ${height * .7}`, null, '#b89d6a25', 1);
    }
  }
  function floor() {
    path('M0 440L1280 420V550H0Z', '#595944', '#263e39', 2);
    for (let i = 0; i < 18; i++) {
      const x = i * 94 - 130;
      line(640 + (x - 640) * .6, 420, x, 550, '#2c413a', 2);
      line(x + 15, 512, x + 49, 511, '#b3a47435', 1);
    }
    path('M0 480Q600 459 1280 465M0 525L1280 511', null, '#333f32', 2);
  }
  function keeper(x, y) {
    c.save(); c.translate(x, y);
    ellipse(0, 15, 43, 8, '#0e30364d');
    path('M-34 4Q-41-35-27-68L-7-89 20-69Q36-32 29 6Z', '#2b5555', '#193c40', 2.5);
    path('M-29-60Q-2-39 25-57L11-11-4-18-19-8Z', '#78958a', '#34534d', 2);
    path('M-17-68Q-23-91-11-120Q-6-134 9-128L26-110 22-82 10-66Z', '#e3d4ad', '#3d5651', 2);
    path('M20-110L55-101 21-97Z', '#c49b5c', '#496155', 1.5);
    path('M-19-123Q5-147 24-119L30-115-25-111Z', '#486c62', '#264b48', 2);
    path('M-17-119L21-123', null, '#b69d65', 3);
    ellipse(11, -107, 7, 7, null, '#3c514d', 1.7);
    line(4, -107, -8, -109, '#3c514d', 1.4);
    ellipse(13, -107, 1.6, 2, '#273f3b');
    path('M-29-49Q-58-27-61-4L-35 1M20-49Q39-25 66-22L64-7 27-15', '#345e5b', '#244843', 2);
    path('M-36-5L-49 2M64-19L75-13 65-9', '#d2c399', '#3f5d50', 2);
    c.restore();
  }
  function courier(x, y, facing = 1, stride = 0) {
    c.save(); c.translate(x, y); c.scale(facing, 1);
    ellipse(0, 5, 35, 8, '#0b29394d');
    path(`M-17-23L${-21 - stride} 0-5 3 1-27M9-27L${17 + stride} 0 34 1 25-8 26-31`, '#283f43', '#20363d', 2);
    path('M-24-20L-21-70Q-18-88 2-90Q24-87 28-65L34-21Q8-10-24-20Z', '#d79e54', '#684e3c', 2.4);
    path('M-17-77L-8-59 1-72 11-56 17-77', null, '#eecb7f', 2);
    path('M-14-72L-18-29M12-73L18-27', null, '#9b7048', 1.3);
    path('M-5-73L-2-25', null, '#725940', 1.2);
    ellipse(5, -44, 1.8, 1.8, '#775838');
    path('M-18-73Q-36-49-34-33L-24-27-13-53M22-69Q42-53 41-34L31-29 17-50', '#c69251', '#6d523e', 2);
    path('M31-33Q42-29 38-24L30-25Z', '#d1ac83', '#735940', 1);
    path('M-12-86Q-17-112-6-121L12-124Q30-113 23-91L9-80Z', '#dfbd90', '#6b5b46', 1.7);
    path('M-14-104Q-27-127-6-139Q22-151 34-124L35-115-18-107Z', '#ce9650', '#5e513c', 2.3);
    path('M-14-111Q9-123 32-118L45-109Q11-105-14-103Z', '#e4b26a', '#6d573d', 1.5);
    path('M-11-102L-12-91-5-87-1-103', '#5b5b46', null);
    ellipse(17, -100, 1.6, 2, '#334744');
    path('M21-94L28-93 21-89', '#d1a47a', '#8f7054', .8);
    path('M-18-83L26-29', null, '#5a4940', 6);
    path('M8-45L35-43 39-15 12-12Z', '#8d6346', '#5c4b3c', 2);
    path('M9-44L24-26 36-43M21-27L24-20', null, '#c29a63', 1.4);
    c.restore();
  }
  function office(state) {
    rect(0, 0, W, H, '#365e59');
    const wall = c.createLinearGradient(0, 0, W, H);
    wall.addColorStop(0, '#315956'); wall.addColorStop(.53, '#6b8068'); wall.addColorStop(1, '#364f4a');
    rect(0, 0, W, 450, wall);
    for (let i = 0; i < 9; i++) wash(random() * W, random() * 430, 120, i % 2 ? '#d8c696' : '#163d45');
    for (let x = 20; x < W; x += 65) line(x, 0, x - 14, 455, '#233f3e33', 2);
    floor();
    // 圆窗将视线引向远处的灯塔，窗外的光随结局改变。
    c.save(); c.beginPath(); c.arc(929, 205, 143, 0, Math.PI * 2); c.clip();
    rect(780, 60, 300, 300, '#adbb9f');
    cloud(900, 140, 90); sea(224, state.sent); lighthouse(965, 209, .65, state.sent);
    gull(852, 176, 9); gull(879, 156, 6);
    c.restore();
    ellipse(929, 205, 149, 149, null, '#263f3d', 13);
    ellipse(929, 205, 141, 141, null, '#c0a675', 3);
    path('M929 65V346M789 205H1069', null, '#3a5147', 8);
    path('M933 72V340M795 210H1065', null, '#c4ad7955', 2);
    // 木梁与悬挂的瓶中信。
    timber(0, 9, 1280, 31, '#354c43');
    timber(12, 0, 29, 550, '#354b40'); timber(1236, 0, 44, 550, '#354b40');
    path('M24 35L158 130 172 124 47 27ZM1251 31L1122 142 1106 128 1225 29Z', '#4d5c47', '#293e36', 3);
    path('M366 22Q372 102 369 156M433 24Q420 68 432 106M484 23Q496 90 488 134', null, '#ac9b6e', 1.5);
    bottle(369, 182, .8); bottle(432, 126, .65, '#8d9a72'); bottle(488, 158, .75, '#7b978a');
    // 每个抽屉都有独立的把手和信笺，不使用图像素材。
    path('M88 188L313 175 320 412 83 420Z', '#745f47', '#2e453a', 3);
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const x = 97 + col * 70, y = 194 + row * 41;
        path(`M${x} ${y}L${x + 61} ${y - 3} ${x + 62} ${y + 32} ${x - 1} ${y + 35}Z`, row % 2 ? '#917755' : '#866c4d', '#43513f', 1.6);
        rect(x + 17, y + 7, 29, 11, '#baac7f', '#56624b');
        line(x + 26, y + 24, x + 37, y + 23, '#d2b374', 3);
        line(x + 4, y + 29, x + 13, y + 29, '#c1a47455');
      }
    }
    path('M79 180L318 166 328 180 79 194Z', '#b09b6b', '#3e4e3e', 2);
    envelope(136, 174, .8, false, -.08); envelope(196, 169, .7, true, .03);
    lettering('LETTERS THE SEA RETURNED', 197, 438, 9, '#b6bd93');
    path('M83 420L83 468M310 412L313 465', null, '#303e33', 9);
    // 柜台后是一只戴眼镜的原创水鸟管理员。
    keeper(603, 391);
    path('M380 399L915 385 960 426 369 444Z', '#c2a578', '#3f4939', 3);
    path('M369 441L960 423 941 550H372Z', '#6e6549', '#344839', 3);
    path('M389 450L934 434 920 550H389Z', '#7c7050', '#8d7e57', 1.2);
    for (let x = 412; x < 940; x += 37) line(x, 449, x - 5, 550, '#3d4e3e55', 1);
    path('M400 463L917 447M399 529L914 521', null, '#beaa7355', 2);
    lettering('THE LOST-TIDE POST', 665, 493, 22, '#d5bd83');
    lettering('Every lost thing deserves a second journey', 665, 515, 10, '#c5b890');
    envelope(510, 406, .9, false, -.09); envelope(539, 410, .8, true, .15);
    rect(672, 388, 42, 24, '#514d3a', '#bda06a'); lettering('POST', 693, 403, 10, '#c8bb8f');
    // 显影灯的灯罩与光束都由透明笔触画出。
    path('M826 395L824 328 790 299', null, '#354b42', 9);
    path('M829 393L828 330 793 300', null, '#bb9c62', 2);
    ellipse(826, 397, 32, 7, '#4a5945', '#bca06b', 2);
    path('M792 289Q755 291 750 322L822 317Q818 295 792 289Z', '#50715a', '#2d4b40', 2.5);
    ellipse(785, 320, 36, 6, '#efca79', '#697255', 1.5);
    path('M755 326L712 398Q789 418 877 396L817 322Z', '#f5d28b28', null);
    wash(795, 383, 86, '#ffdfa2');
    envelope(783, 397, 1.2, state.stamped, -.15);
    // 铜制投递窗，开启后露出海水与折成鸟形的信。
    path('M1048 449L1044 266Q1044 224 1113 219Q1180 222 1182 269L1186 446Z', '#32554f', '#203d3e', 4);
    path('M1064 427L1061 270Q1064 241 1114 238Q1166 241 1168 270L1171 425Z', '#a78355', '#c1a36c', 3);
    path('M1073 420L1071 282Q1073 250 1114 249Q1156 251 1159 283L1162 417Z', '#5d6550', '#495540', 2);
    rect(1080, 305, 72, 35, '#1c3e40', '#d4ad70');
    path('M1078 302Q1118 285 1155 302L1150 314H1083Z', '#bd9561', '#546148', 2);
    lettering('OUTGOING', 1115, 366, 12, '#e5c58a');
    lettering('Next tide', 1115, 386, 10, '#c9c39c');
    if (state.sent) envelope(1117, 319, .7, true, -.1);
    else { line(1085, 325, 1149, 325, '#78927b', 1); }
    path('M1054 450L1047 498M1177 446L1188 490', null, '#34483a', 9);
    // 零碎的生活痕迹让邮局像有人长期使用过。
    path('M51 359Q39 323 56 304Q76 313 66 352M56 345Q79 304 94 325Q87 350 66 362', '#587964', '#365647', 1.5);
    path('M38 356H82L74 402H47Z', '#a57f59', '#4b5943', 2);
    line(361, 279, 471, 270, '#ad9d70', 1.5);
    envelope(383, 292, .65, false, -.08); envelope(436, 286, .65, false, .12);
    lettering('Keep a little light', 655, 115, 18, '#d4c393');
    path('M560 128Q655 145 750 124', null, '#b7aa7a', 1);
  }
  function pier(state) {
    const sky = c.createLinearGradient(0, 0, 0, 280);
    sky.addColorStop(0, '#627f89'); sky.addColorStop(1, '#b5c2a4');
    rect(0, 0, W, H, sky);
    ellipse(956, 111, 42, 42, '#e4d5aa');
    cloud(359, 124, 190); cloud(720, 76, 100); cloud(1098, 165, 140);
    path('M0 241Q113 209 219 232T465 232T700 223T930 235T1280 221V300H0Z', '#6e969052', null);
    sea(258, state.sent); lighthouse(959, 245, 1.02, state.sent);
    gull(840, 157, 13); gull(880, 136, 8); gull(1172, 197, 9);
    // 斜伸入海的木码头和近景沙滩。
    path('M0 375Q247 366 465 408T851 451Q1056 428 1280 472V550H0Z', '#b8b38b', '#8b9a7b', 2);
    path('M0 397Q290 388 479 429T867 476Q1058 453 1280 489', null, '#d9d8af', 6);
    for (let i = 0; i < 100; i++) {
      const x = random() * W, y = 448 + random() * 102;
      line(x, y, x + 3 + random() * 5, y - 1, i % 2 ? '#ece0b174' : '#6e8a6b4a');
    }
    path('M0 309L481 316 690 480 0 503Z', '#837c58', '#354e46', 3);
    for (let i = 0; i < 12; i++) {
      const y = 319 + i * 15;
      const edge = 487 + i * 17;
      path(`M0 ${y}L${edge} ${y + i * 1.3}`, null, '#354c42', 2.1);
      line(10 + i * 19, y + 5, 166 + i * 28, y + 6, '#c4b37b60', 1);
    }
    timber(105, 285, 26, 252, '#5e6750'); timber(540, 325, 29, 210, '#5d654b');
    ellipse(118, 285, 18, 6, '#b0a57a', '#3e5547');
    ellipse(555, 325, 19, 6, '#b0a57a', '#3e5547');
    path('M117 304Q308 375 553 343', null, '#d0ba87', 7);
    path('M117 319Q308 388 552 358', null, '#7c805c', 3);
    for (let i = 0; i < 5; i++) ellipse(557, 350 + i * 7, 21, 9, null, '#b7a473', 4);
    path('M574 356Q621 398 580 423Q556 432 576 451', null, '#b6a279', 5);
    // 小船是能够细读的环境叙事线索。
    path('M282 414L329 436 373 411 349 444 308 445Z', '#e0d3ac', '#6d775c', 2);
    path('M302 418L335 393 351 423 330 436Z', '#eee0b8', '#7a7e62', 1.5);
    path('M335 394L330 436M290 419L352 426', null, '#aba786', 1);
    // 两级岩层上的潮歌石碑。
    path('M949 486L964 406 1020 398 1041 372 1135 377 1194 433 1260 453 1280 550H938Z', '#668572', '#446957', 2.5);
    path('M983 424L1027 416 1064 438M1112 391L1119 432 1161 454M958 486L1024 473', null, '#b0b28c', 2);
    path('M1005 388L1000 226Q1077 191 1153 228L1158 390Q1081 408 1005 388Z', '#a8ad8d', '#4c6e5c', 3);
    path('M1018 376L1014 237Q1076 211 1139 240L1144 376Z', '#b9b99a', '#7d9275', 1.6);
    lettering('THE TIDE REMEMBERS', 1078, 254, 11, '#435e50');
    c.save(); c.translate(1025, 272); c.scale(.65, .65);
    path('M18 51Q38 20 29 4M28 24L13 16M29 33L44 22', null, '#4e705a', 3);
    path('M29 5Q16-7 21 14Q34 24 29 5', '#718462', '#4f705c', 2);
    c.restore();
    path('M1088 273A15 15 0 1 0 1095 297A17 17 0 0 1 1088 273Z', '#6f8061', '#4c6d57', 1.5);
    path('M1109 285Q1118 271 1127 285T1143 285M1109 297Q1118 283 1127 297T1143 297', null, '#4d715d', 2);
    lettering('Reed, then moon,', 1078, 333, 13, '#4d6554');
    lettering('then home on the wave.', 1078, 352, 12, '#4d6554');
    if (!state.shellTaken) shell(813, 430, .95);
    else ellipse(813, 431, 26, 10, '#87967a55');
    reeds(40, 548, 1.45); reeds(1234, 542, 1.15); reeds(923, 514, .65);
    path('M716 476Q752 465 772 475M858 489Q876 481 896 488', null, '#f0deaf88', 2);
    bottle(156, 458, .65, '#719e8c');
    envelope(184, 472, .45, false, .2);
    path('M645 316L688 292 723 315 704 329 669 331Z', '#9b9f7b', '#4e725f', 1.3);
  }
  function gear(x, y, r, teeth, fill) {
    c.save(); c.translate(x, y);
    let d = '';
    for (let i = 0; i <= teeth * 4; i++) {
      const angle = i / (teeth * 4) * Math.PI * 2;
      const radius = i % 4 < 2 ? r : r - 8;
      d += `${i ? 'L' : 'M'}${Math.cos(angle) * radius} ${Math.sin(angle) * radius}`;
    }
    path(d + 'Z', fill, '#3b5146', 2);
    ellipse(0, 0, r * .63, r * .63, '#2c4a47', '#b1a06a', 2);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      line(Math.cos(a) * 9, Math.sin(a) * 9, Math.cos(a) * r * .59, Math.sin(a) * r * .59, fill, 9);
    }
    ellipse(0, 0, 12, 12, '#ae9662', '#354e43', 2);
    c.restore();
  }
  function chamber(state) {
    const wall = c.createLinearGradient(0, 0, W, H);
    wall.addColorStop(0, '#274b50'); wall.addColorStop(.6, '#536f61'); wall.addColorStop(1, '#253f46');
    rect(0, 0, W, H, wall);
    for (let y = 0; y < 470; y += 51) {
      for (let x = -70 + ((y / 51) % 2) * 55; x < W; x += 118) {
        path(`M${x + 4} ${y + 3}L${x + 114} ${y + 2} ${x + 113} ${y + 47} ${x + 2} ${y + 48}Z`, null, '#a5b08a19', 2);
      }
    }
    for (let i = 0; i < 10; i++) wash(random() * W, random() * H, 100, i % 2 ? '#acc3a0' : '#163d49');
    floor();
    path('M1096 210L1098 101Q1140 33 1181 102L1180 212Z', '#acc5ac', '#203e40', 6);
    path('M1138 72V211M1099 143H1179', null, '#3a5b50', 5);
    path('M1103 213L926 454 1280 454 1177 212Z', '#cfdfa019', null);
    // 机械墙仅作环境叙事，真正的可操作转盘另有清晰轮廓。
    gear(202, 278, 81, 15, '#a08b59'); gear(310, 353, 65, 12, '#a38a58'); gear(330, 227, 56, 11, '#837d53');
    path('M203 195V100L313 79 330 170M155 341L144 432 266 448 308 412', null, '#b6a06a', 8);
    path('M207 195V104L311 84 325 171', null, '#465b49', 3);
    timber(445, 18, 31, 449, '#485747'); timber(840, 20, 29, 432, '#485747');
    timber(433, 15, 447, 35, '#717251');
    path('M459 47L518 128M852 47L792 128', null, '#364f42', 14);
    line(666, 46, 666, 147, '#bbaa78', 7);
    line(672, 49, 672, 147, '#435846', 2);
    // 巨大的黄铜潮钟和侧面的锁孔。
    path('M569 312Q603 276 602 229Q598 173 651 162Q718 146 740 211Q742 273 777 308L788 329Q669 364 553 330Z', '#ba985c', '#3b5347', 4);
    path('M578 310Q616 267 615 226Q613 180 656 174Q706 164 725 215Q729 267 764 309', null, '#e0c07b', 3);
    path('M624 185Q608 243 591 280M638 180Q626 232 620 268', null, '#d8b46c66', 6);
    ellipse(670, 325, 117, 23, '#706641', '#d9b574', 4);
    ellipse(670, 328, 96, 13, '#38534a', '#8b8054', 2);
    path('M644 148L645 165Q666 174 689 164L687 147Z', '#bfa16d', '#3b5648', 3);
    ellipse(666, 141, 14, 12, '#bea56b', '#3d5445', 3);
    if (!state.unlocked) {
      path('M646 242H690V287H646Z', '#8d7b51', '#d8b475', 2);
      ellipse(668, 263, 5, 6, '#31483e'); path('M666 268L664 278H672L670 268Z', '#31483e', null);
    } else {
      path('M646 240L617 251 619 292 645 285Z', '#99804d', '#d5b16f', 2);
      path('M646 241H692V289H646Z', '#365249', '#d6b575', 2);
    }
    if (state.shellInstalled) {
      line(670, 313, 670, 367, state.tied ? '#cf7562' : '#acaa76', state.tied ? 3 : 1);
      shell(670, 377, .55);
      if (state.tied) path('M669 347Q647 331 654 346Q661 356 674 349Q693 333 688 347Q682 356 669 349', null, '#ce7460', 2);
    }
    path('M554 406L789 404 817 442 528 444Z', '#7c7b55', '#3e5746', 3);
    path('M542 445H806L799 481H549Z', '#677050', '#354c40', 2);
    lettering('A VOICE FOR THE TIDE', 669, 432, 12, '#d4c08a');
    // 铜制三轮转盘，图形顺序与谜题对话一致。
    path('M867 418L875 268Q969 227 1074 269L1086 416Z', '#7e8058', '#2d4b42', 4);
    path('M884 394L890 279Q975 250 1060 280L1069 393Z', '#b2a36b', '#d0ba7b', 2);
    lettering('THE TIDE’S SONG', 976, 288, 13, '#395647');
    const symbols = state.tuned ? [0, 1, 2] : state.dials;
    for (let i = 0; i < 3; i++) {
      const x = 921 + i * 55;
      ellipse(x, 329, 23, 26, '#4f6e56', '#d9c081', 3);
      c.save(); c.translate(x - 14, 310); c.scale(.5, .5);
      if (symbols[i] === 0) path('M12 49Q30 26 28 4M28 24L12 17M27 32L44 23', null, '#e1ca8d', 4);
      else if (symbols[i] === 1) path('M37 5A21 21 0 1 0 45 40A23 23 0 0 1 37 5Z', '#dfca91', null);
      else path('M3 20Q14 4 27 20T52 20M3 36Q14 20 27 36T52 36', null, '#dec88c', 4);
      c.restore();
    }
    rect(936, 367, 77, 14, state.tuned ? '#b8c28d' : '#466851', '#5c704d');
    lettering(state.tuned ? 'THE SEA ANSWERS' : 'TURN · LISTEN', 974, 377, 8, state.tuned ? '#31594e' : '#cfca9b');
    path('M875 420L868 478M1076 420L1090 478', null, '#344d40', 10);
    path('M851 445Q836 408 823 418Q806 430 818 448M848 445Q875 419 880 438', '#56765a', '#2c5040', 2);
    reeds(1234, 548, .75);
    bottle(68, 447, .8); bottle(101, 455, .65, '#8a9e78');
    path('M70 213L112 205 119 234 78 243Z', '#bbba92', '#5b785e', 1.5);
    lettering('Be gentle.', 95, 223, 9, '#496b58');
    if (state.tuned) { wash(669, 275, 160, '#f0cd88'); wash(974, 340, 80, '#d6dfa0'); }
  }
  function draw(canvas, state, actor, time) {
    const key = [state.scene, state.warmed, state.stamped, state.shellTaken, state.unlocked, state.shellInstalled, state.tied, state.tuned, state.sent, state.dials.join('')].join(':');
    if (key !== cachedKey) {
      cachedKey = key;
      seed = state.scene === 'office' ? 67 : state.scene === 'pier' ? 233 : 397;
      c = background.getContext('2d');
      c.clearRect(0, 0, W, H);
      ({ office, pier, chamber })[state.scene](state);
      paperGrain();
    }
    c = canvas.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(background, 0, 0);
    const moving = Math.abs(actor.target - actor.x) > 2;
    courier(actor.x, actor.y + (moving ? Math.sin(time / 65) * 2 : 0), actor.facing, moving ? Math.sin(time / 65) * 5 : 0);
    if (state.sent && state.scene !== 'chamber') {
      const shift = (time / 35) % 190;
      c.save(); c.globalAlpha = .8;
      path(`M${795 + shift} ${141 - shift * .1}l-15 -8 8 13-7 5 17-2 10-10Z`, '#ecdfb6', '#a2b398', 1);
      c.restore();
    }
  }
  return { draw };
})();
