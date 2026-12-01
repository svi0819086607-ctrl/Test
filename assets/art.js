// MEDIAN ADVENTURE — ชุดภาพประกอบ SVG ที่วาดขึ้นเองทั้งหมด (ไม่ใช้อีโมจิหรือรูปจากภายนอก)
// ART.svg(ชื่อ, คลาส)  → ภาพเดี่ยว      ART.world(opts) → แผนที่ดินแดนมัธยฐาน      ART.scene(ชื่อ) → ฉากหลังของแต่ละด่าน
(function () {
  const INK = '#2b2340';

  function star(cx, cy, R, fill, extra = '') {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * 0.46 : R, a = ((-90 + i * 36) * Math.PI) / 180;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return `<polygon points="${pts.join(' ')}" fill="${fill}" ${extra}/>`;
  }
  const sparkle = (cx, cy, r, fill = '#fff') =>
    `<path class="twinkle" d="M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r}Z" fill="${fill}"/>`;
  const face = (lx, rx, y, opts = {}) => `
    <ellipse cx="${lx}" cy="${y}" rx="3.2" ry="4.2" fill="${INK}"/><ellipse cx="${rx}" cy="${y}" rx="3.2" ry="4.2" fill="${INK}"/>
    <circle cx="${lx + 1}" cy="${y - 1.6}" r="1.2" fill="#fff"/><circle cx="${rx + 1}" cy="${y - 1.6}" r="1.2" fill="#fff"/>
    <circle cx="${lx - 6}" cy="${y + 7}" r="4" fill="#ff8fa3" opacity=".55"/><circle cx="${rx + 6}" cy="${y + 7}" r="4" fill="#ff8fa3" opacity=".55"/>
    <path d="M${lx + 2} ${y + 8} Q${(lx + rx) / 2} ${y + (opts.smile || 15)} ${rx - 2} ${y + 8}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;

  const P = {};

  P.hero = { w: 120, h: 150, b: `
    <ellipse cx="60" cy="144" rx="30" ry="5" fill="#000" opacity=".16"/>
    <path d="M38 80 Q22 112 28 134 L60 124 L92 134 Q98 112 82 80Z" fill="#e5484d"/>
    <path d="M38 80 Q30 104 32 126 L44 122 Q42 100 48 82Z" fill="#c2333d"/>
    <rect x="46" y="112" width="12" height="24" rx="4" fill="#2b3270"/><rect x="62" y="112" width="12" height="24" rx="4" fill="#2b3270"/>
    <rect x="41" y="131" width="19" height="11" rx="5.5" fill="#7a4a21"/><rect x="60" y="131" width="19" height="11" rx="5.5" fill="#7a4a21"/>
    <path d="M40 82 Q60 72 80 82 L85 118 Q60 127 35 118Z" fill="#3b6fe0"/>
    <path d="M52 78 Q60 86 68 78 L66 92 Q60 97 54 92Z" fill="#fff" opacity=".9"/>
    <rect x="36" y="104" width="48" height="8" rx="3" fill="#7a4a21"/><rect x="54" y="102.5" width="12" height="11" rx="2.5" fill="#ffc531"/>
    <line x1="99" y1="50" x2="99" y2="140" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="99" cy="40" r="13" fill="#ffe07a" opacity=".45" class="twinkle"/>${star(99, 40, 11, '#ffc531')}
    <path d="M43 86 Q28 94 30 107" stroke="#3b6fe0" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="30" cy="109" r="5.5" fill="#ffd9b3"/>
    <path d="M78 86 Q92 88 97 98" stroke="#3b6fe0" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="98" cy="100" r="5.5" fill="#ffd9b3"/>
    <circle cx="60" cy="58" r="24" fill="#ffd9b3"/>
    <path d="M36 56 Q38 36 60 40 Q82 36 84 56 Q76 46 66 50 Q58 44 50 50 Q42 46 36 56Z" fill="#7a4a21"/>
    ${face(51, 69, 61)}
    <ellipse cx="60" cy="40" rx="33" ry="8" fill="#5234c9"/>
    <path d="M37 39 Q52 28 58 6 Q70 -3 82 11 Q71 9 70 20 Q74 31 83 39 Q60 31 37 39Z" fill="#6c4cf1"/>
    <path d="M40 35 Q60 26 80 35 L83 40 Q60 31 37 40Z" fill="#ffc531"/>${star(63, 19, 5, '#ffe07a')}` };

  P.tree = { w: 100, h: 120, b: `
    <ellipse cx="50" cy="111" rx="26" ry="5" fill="#000" opacity=".14"/>
    <path d="M43 112 Q47 90 44 66 H57 Q54 90 58 112Z" fill="#8a5a2b"/><path d="M50 84 Q60 78 64 68" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle cx="28" cy="60" r="21" fill="#1f9c5b"/><circle cx="72" cy="60" r="21" fill="#1f9c5b"/><circle cx="50" cy="44" r="31" fill="#2fb56a"/>
    <circle cx="40" cy="32" r="17" fill="#55d48a"/><circle cx="62" cy="30" r="9" fill="#7be3a6" opacity=".8"/>
    <circle cx="30" cy="62" r="4" fill="#ff5d73"/><circle cx="66" cy="54" r="4" fill="#ff5d73"/><circle cx="52" cy="68" r="4" fill="#ffc531"/>` };

  P.pine = { w: 70, h: 110, b: `
    <ellipse cx="35" cy="103" rx="18" ry="4" fill="#000" opacity=".14"/><rect x="30" y="84" width="10" height="20" rx="3" fill="#7a4a21"/>
    <path d="M35 6 L58 44 H12Z" fill="#23a765"/><path d="M35 28 L62 68 H8Z" fill="#1c9058"/><path d="M35 50 L66 92 H4Z" fill="#167a4a"/>
    <path d="M35 6 L42 18 L35 15 L28 18Z" fill="#fff" opacity=".7"/>` };

  P.cave = { w: 140, h: 110, b: `
    <path d="M2 106 L48 22 Q57 8 66 22 L86 54 L98 40 Q104 33 110 40 L138 106Z" fill="#7d86ad"/>
    <path d="M57 14 Q62 12 66 22 L86 54 L98 40 L104 36 L112 106 H70Z" fill="#646d96"/>
    <path d="M40 37 L48 22 Q57 8 66 22 L75 36 L66 42 L58 33 L50 44Z" fill="#fff"/><path d="M93 47 L98 40 Q104 33 110 40 L114 48 L105 45 L100 52Z" fill="#fff"/>
    <path d="M46 106 Q46 64 70 64 Q94 64 94 106Z" fill="#1d1640"/><path d="M52 106 Q52 72 70 72 Q88 72 88 106Z" fill="#2c2160"/>
    <polygon class="glow" points="58,106 61,86 66,106" fill="#63e6ff"/><polygon class="glow" points="66,106 71,80 77,106" fill="#c58bff"/><polygon class="glow" points="76,106 80,90 84,106" fill="#63e6ff"/>
    <circle cx="26" cy="96" r="7" fill="#646d96"/><circle cx="118" cy="98" r="6" fill="#535b82"/>` };

  P.castle = { w: 140, h: 130, b: `
    <rect x="28" y="62" width="84" height="62" fill="#efe9fb"/>
    <path d="M28 62 v-9 h9 v5 h9 v-5 h9 v5 h9 v-5 h12 v5 h9 v-5 h9 v5 h9 v-5 h9 v9Z" fill="#efe9fb"/>
    <rect x="28" y="62" width="84" height="6" fill="#d6cdef"/>
    <rect x="12" y="42" width="30" height="82" fill="#ddd4f3"/><rect x="98" y="42" width="30" height="82" fill="#ddd4f3"/>
    <rect x="12" y="42" width="8" height="82" fill="#c9bfe8"/><rect x="98" y="42" width="8" height="82" fill="#c9bfe8"/>
    <path d="M8 44 L27 10 L46 44Z" fill="#e5484d"/><path d="M94 44 L113 10 L132 44Z" fill="#e5484d"/>
    <path d="M27 10 L46 44 H34Z" fill="#c2333d"/><path d="M113 10 L132 44 H120Z" fill="#c2333d"/>
    <rect x="55" y="30" width="30" height="40" fill="#f7f3ff"/><path d="M50 32 L70 0 L90 32Z" fill="#e5484d"/><path d="M70 0 L90 32 H78Z" fill="#c2333d"/>
    <line x1="70" y1="0" x2="70" y2="-14" stroke="#7a4a21" stroke-width="2.5"/><path class="flag" d="M70 -14 L86 -9 L70 -4Z" fill="#ffc531"/>
    <path d="M57 124 V100 a13 13 0 0 1 26 0 V124Z" fill="#4a2fc4"/><path d="M61 124 V101 a9 9 0 0 1 18 0 V124Z" fill="#6c4cf1"/><circle cx="75" cy="110" r="2" fill="#ffc531"/>
    <path d="M22 78 V68 a5 5 0 0 1 10 0 V78Z" fill="#3a2f6b"/><path d="M108 78 V68 a5 5 0 0 1 10 0 V78Z" fill="#3a2f6b"/><path d="M65 56 V47 a5 5 0 0 1 10 0 V56Z" fill="#3a2f6b"/>
    <path d="M36 88 h12 M92 88 h12 M40 100 h10 M90 100 h10 M34 112 h12 M94 112 h12" stroke="#d6cdef" stroke-width="2.5" stroke-linecap="round"/>` };

  const dragonBody = `
    <ellipse cx="70" cy="119" rx="36" ry="5" fill="#000" opacity=".16"/>
    <g class="wing"><path d="M46 76 Q8 60 6 22 Q20 34 28 30 Q30 44 40 42 Q40 54 52 58Z" fill="#a36bf0"/><path d="M46 74 Q24 58 15 34 M46 74 Q34 58 30 38" stroke="#7d47d1" stroke-width="2.5" fill="none"/></g>
    <g class="wing right"><path d="M94 76 Q132 60 134 22 Q120 34 112 30 Q110 44 100 42 Q100 54 88 58Z" fill="#a36bf0"/><path d="M94 74 Q116 58 125 34 M94 74 Q106 58 110 38" stroke="#7d47d1" stroke-width="2.5" fill="none"/></g>
    <path d="M96 102 Q126 112 127 90" stroke="#3dbb7d" stroke-width="11" stroke-linecap="round" fill="none"/><polygon points="127,76 137,93 119,92" fill="#2a9a63"/>
    <ellipse cx="70" cy="89" rx="32" ry="28" fill="#3dbb7d"/><ellipse cx="70" cy="95" rx="19" ry="19" fill="#ffe9a8"/>
    <path d="M56 88 Q70 94 84 88 M54 97 Q70 104 86 97 M58 106 Q70 111 82 106" stroke="#f1cf7a" stroke-width="2" fill="none"/>
    <ellipse cx="53" cy="115" rx="11" ry="6" fill="#2a9a63"/><ellipse cx="87" cy="115" rx="11" ry="6" fill="#2a9a63"/>
    <ellipse cx="41" cy="90" rx="7" ry="10" fill="#34a970"/><ellipse cx="99" cy="90" rx="7" ry="10" fill="#34a970"/>
    <path d="M49 24 Q41 6 52 3 Q54 14 60 19Z" fill="#ffe9a8"/><path d="M91 24 Q99 6 88 3 Q86 14 80 19Z" fill="#ffe9a8"/>
    <polygon points="63,17 70,5 77,17" fill="#2a9a63"/>
    <circle cx="70" cy="45" r="29" fill="#3dbb7d"/><ellipse cx="70" cy="57" rx="19" ry="12" fill="#6fd9a0"/>
    <circle cx="63" cy="54" r="2" fill="#2a9a63"/><circle cx="77" cy="54" r="2" fill="#2a9a63"/>`;
  P.dragon = { w: 140, h: 125, b: dragonBody + `
    <path d="M58 62 Q70 69 82 62" stroke="#1f6b47" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <polygon points="62,64 65,70 68,65" fill="#fff"/><polygon points="72,65 75,70 78,64" fill="#fff"/>
    <circle cx="57" cy="39" r="9" fill="#fff"/><circle cx="83" cy="39" r="9" fill="#fff"/>
    <circle cx="58.5" cy="40" r="4.6" fill="${INK}"/><circle cx="81.5" cy="40" r="4.6" fill="${INK}"/><circle cx="60" cy="38.5" r="1.5" fill="#fff"/><circle cx="83" cy="38.5" r="1.5" fill="#fff"/>
    <path d="M46 28 L64 33 M94 28 L76 33" stroke="#1f6b47" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="48" cy="52" r="4" fill="#ff8fa3" opacity=".5"/><circle cx="92" cy="52" r="4" fill="#ff8fa3" opacity=".5"/>` };
  P.dragonKO = { w: 140, h: 125, b: dragonBody + `
    <path d="M58 63 q4 -4 8 0 t8 0 t8 0" stroke="#1f6b47" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M51 34 l12 10 M63 34 l-12 10 M77 34 l12 10 M89 34 l-12 10" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <ellipse cx="74" cy="68" rx="4" ry="5" fill="#ff8fa3"/>
    ${star(30, 14, 7, '#ffc531', 'class="twinkle"')}${star(110, 12, 6, '#ffc531', 'class="twinkle"')}${star(70, -2, 5, '#fff', 'class="twinkle"')}` };

  P.fairy = { w: 100, h: 115, b: `
    <ellipse cx="50" cy="110" rx="18" ry="3.5" fill="#000" opacity=".12"/>
    <g class="wing"><ellipse cx="26" cy="50" rx="21" ry="13" transform="rotate(-28 26 50)" fill="#c9f4ff" stroke="#8fdcf5" stroke-width="1.5"/><ellipse cx="30" cy="72" rx="13" ry="9" transform="rotate(22 30 72)" fill="#dff9ff" stroke="#8fdcf5" stroke-width="1.5"/></g>
    <g class="wing right"><ellipse cx="74" cy="50" rx="21" ry="13" transform="rotate(28 74 50)" fill="#c9f4ff" stroke="#8fdcf5" stroke-width="1.5"/><ellipse cx="70" cy="72" rx="13" ry="9" transform="rotate(-22 70 72)" fill="#dff9ff" stroke="#8fdcf5" stroke-width="1.5"/></g>
    <path d="M45 90 V103 M55 90 V103" stroke="#ffd9b3" stroke-width="5" stroke-linecap="round"/><ellipse cx="44" cy="105" rx="6" ry="3.5" fill="#1f9c5b"/><ellipse cx="56" cy="105" rx="6" ry="3.5" fill="#1f9c5b"/>
    <path d="M38 62 Q50 54 62 62 L70 92 L61 87 L56 95 L50 88 L44 95 L39 87 L30 92Z" fill="#4fc46a"/><path d="M42 62 Q50 70 58 62" stroke="#2f9c4e" stroke-width="2.5" fill="none"/>
    <path d="M40 66 Q29 72 27 81" stroke="#ffd9b3" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M60 66 Q72 63 78 53" stroke="#ffd9b3" stroke-width="5" stroke-linecap="round" fill="none"/>
    <line x1="78" y1="54" x2="87" y2="33" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>${star(88, 28, 8, '#ffc531', 'class="twinkle"')}
    <circle cx="50" cy="18" r="9" fill="#f2913d"/><circle cx="50" cy="42" r="17" fill="#ffd9b3"/>
    <path d="M32 44 Q30 23 50 23 Q70 23 68 44 Q62 31 50 34 Q38 31 32 44Z" fill="#f2913d"/>
    <circle cx="63" cy="27" r="4.5" fill="#ff8fb3"/><circle cx="63" cy="27" r="1.8" fill="#ffe07a"/>
    <ellipse cx="44" cy="44" rx="2.5" ry="3.3" fill="${INK}"/><ellipse cx="56" cy="44" rx="2.5" ry="3.3" fill="${INK}"/><circle cx="44.8" cy="42.8" r="1" fill="#fff"/><circle cx="56.8" cy="42.8" r="1" fill="#fff"/>
    <circle cx="39" cy="49" r="3" fill="#ff8fa3" opacity=".55"/><circle cx="61" cy="49" r="3" fill="#ff8fa3" opacity=".55"/>
    <path d="M46 50 Q50 54 54 50" stroke="${INK}" stroke-width="2" stroke-linecap="round" fill="none"/>
    ${sparkle(14, 24, 5, '#ffe07a')}${sparkle(90, 78, 4, '#ffe07a')}` };

  P.owl = { w: 100, h: 115, b: `
    <ellipse cx="50" cy="110" rx="26" ry="4" fill="#000" opacity=".14"/>
    <ellipse cx="40" cy="107" rx="8" ry="4" fill="#f29a2e"/><ellipse cx="60" cy="107" rx="8" ry="4" fill="#f29a2e"/>
    <ellipse cx="50" cy="69" rx="32" ry="38" fill="#9a6a44"/>
    <ellipse cx="19" cy="76" rx="9" ry="22" transform="rotate(10 19 76)" fill="#7a4f2f"/><ellipse cx="81" cy="76" rx="9" ry="22" transform="rotate(-10 81 76)" fill="#7a4f2f"/>
    <ellipse cx="50" cy="82" rx="20" ry="23" fill="#f3dcb8"/>
    <path d="M42 78 l4 4 l4 -4 M52 78 l4 4 l4 -4 M47 90 l4 4 l4 -4" stroke="#c9a878" stroke-width="2" fill="none" stroke-linecap="round"/>
    <polygon points="24,42 21,24 38,35" fill="#7a4f2f"/><polygon points="76,42 79,24 62,35" fill="#7a4f2f"/>
    <circle cx="37" cy="53" r="15" fill="#f3dcb8"/><circle cx="63" cy="53" r="15" fill="#f3dcb8"/>
    <circle cx="37" cy="53" r="10" fill="#fff"/><circle cx="63" cy="53" r="10" fill="#fff"/>
    <circle cx="38" cy="54" r="7" fill="#ffc531"/><circle cx="62" cy="54" r="7" fill="#ffc531"/>
    <circle cx="38.5" cy="54" r="4" fill="${INK}"/><circle cx="61.5" cy="54" r="4" fill="${INK}"/><circle cx="40" cy="52" r="1.4" fill="#fff"/><circle cx="63" cy="52" r="1.4" fill="#fff"/>
    <polygon points="50,59 44,65 50,73 56,65" fill="#f29a2e"/>
    <path d="M35 26 v9 q15 8 30 0 v-9Z" fill="#3a3f8a"/><polygon points="50,9 84,22 50,35 16,22" fill="#2b2f6b"/>
    <path d="M50 22 L78 24 V40" stroke="#ffc531" stroke-width="2.2" fill="none"/><circle cx="78" cy="42" r="3.5" fill="#ffc531"/>` };

  P.knight = { w: 100, h: 118, b: `
    <ellipse cx="50" cy="113" rx="28" ry="4" fill="#000" opacity=".14"/>
    <rect x="79" y="26" width="6" height="56" rx="2.5" fill="#e6ecf7"/><rect x="72" y="80" width="20" height="5" rx="2" fill="#ffc531"/><rect x="79.5" y="85" width="5" height="11" rx="2" fill="#7a4a21"/>
    <rect x="37" y="92" width="11" height="18" rx="4" fill="#8e99b3"/><rect x="52" y="92" width="11" height="18" rx="4" fill="#8e99b3"/>
    <rect x="34" y="104" width="16" height="9" rx="4.5" fill="#4b5278"/><rect x="50" y="104" width="16" height="9" rx="4.5" fill="#4b5278"/>
    <rect x="29" y="58" width="42" height="40" rx="13" fill="#c9d2e3"/>
    <path d="M40 60 h20 v34 l-10 7 l-10 -7Z" fill="#3b6fe0"/>${star(50, 77, 6.500, '#ffc531')}
    <path d="M68 66 Q78 72 82 84" stroke="#c9d2e3" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="82" cy="86" r="5.5" fill="#8e99b3"/>
    <path d="M6 60 h32 v18 q0 17 -16 24 q-16 -7 -16 -24Z" fill="#e5484d" stroke="#ffc531" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 66 v30 M12 78 h20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
    <path d="M50 20 Q44 2 62 3 Q56 10 59 20Z" fill="#e5484d"/>
    <rect x="28" y="18" width="44" height="42" rx="20" fill="#c9d2e3"/><path d="M36 26 Q44 20 54 21" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".8"/>
    <rect x="33" y="34" width="34" height="12" rx="6" fill="${INK}"/><circle cx="43" cy="40" r="3" fill="#fff"/><circle cx="57" cy="40" r="3" fill="#fff"/>
    <path d="M50 46 v12" stroke="#8e99b3" stroke-width="2.5"/>` };

  P.key = { w: 80, h: 80, b: `
    <g transform="rotate(-40 40 40)">
      <circle cx="22" cy="40" r="13" fill="none" stroke="#e89b00" stroke-width="9"/><circle cx="22" cy="40" r="13" fill="none" stroke="#ffc531" stroke-width="6"/>
      <rect x="33" y="36" width="40" height="8" rx="3" fill="#ffc531" stroke="#e89b00" stroke-width="1.5"/>
      <rect x="56" y="43" width="6" height="11" rx="2" fill="#ffc531" stroke="#e89b00" stroke-width="1.5"/><rect x="65" y="43" width="6" height="14" rx="2" fill="#ffc531" stroke="#e89b00" stroke-width="1.5"/>
      <path d="M12 34 a12 12 0 0 1 12 -6" stroke="#fff6c9" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M18 60 Q4 62 6 76 Q20 76 22 64Z" fill="#2fb56a"/><path d="M8 74 L20 63" stroke="#1f9c5b" stroke-width="1.5"/>
    ${sparkle(66, 16, 7, '#ffe07a')}` };

  P.diamond = { w: 80, h: 80, b: `
    <polygon points="12,30 28,10 52,10 68,30 40,72" fill="#4cc9f0" stroke="#1f7fb8" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="12,30 28,10 33,30" fill="#9be8ff"/><polygon points="28,10 52,10 47,30 33,30" fill="#d4f7ff"/><polygon points="52,10 68,30 47,30" fill="#7ad9f7"/>
    <polygon points="12,30 33,30 40,72" fill="#3aa8dc"/><polygon points="33,30 47,30 40,72" fill="#6ad6f7"/><polygon points="47,30 68,30 40,72" fill="#2b8fc7"/>
    ${sparkle(66, 12, 8)}${sparkle(12, 54, 5)}` };

  P.trophy = { w: 80, h: 92, b: `
    <path d="M20 20 H8 q0 22 17 25" stroke="#e89b00" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M60 20 H72 q0 22 -17 25" stroke="#e89b00" stroke-width="6" fill="none" stroke-linecap="round"/>
    <rect x="35" y="52" width="10" height="16" fill="#e89b00"/>
    <path d="M17 10 H63 V30 Q63 56 40 56 Q17 56 17 30Z" fill="#ffc531" stroke="#e89b00" stroke-width="2.5"/>
    <path d="M24 16 v14 q0 11 7 17" stroke="#fff6c9" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${star(41, 30, 10, '#fff')}
    <rect x="25" y="66" width="30" height="8" rx="3" fill="#ffc531" stroke="#e89b00" stroke-width="2"/><rect x="18" y="74" width="44" height="12" rx="3" fill="#7a4a21"/><rect x="30" y="77.5" width="20" height="5" rx="2" fill="#ffc531"/>
    ${sparkle(10, 8, 6, '#ffe07a')}${sparkle(72, 54, 5, '#ffe07a')}` };

  P.coin = { w: 40, h: 40, b: `<circle cx="20" cy="20" r="17" fill="#ffc531" stroke="#e89b00" stroke-width="3"/><circle cx="20" cy="20" r="11.5" fill="none" stroke="#e89b00" stroke-width="1.5"/>${star(20, 20.500, 7, '#e89b00')}<path d="M9 15 a12 12 0 0 1 8 -7" stroke="#fff6c9" stroke-width="2.5" fill="none" stroke-linecap="round"/>` };
  P.starOn = { w: 40, h: 40, b: star(20, 21, 18, '#ffc531', 'stroke="#e89b00" stroke-width="2.5" stroke-linejoin="round"') };
  P.starOff = { w: 40, h: 40, b: star(20, 21, 18, '#e4e0f5', 'stroke="#cfc9ea" stroke-width="2.5" stroke-linejoin="round"') };
  P.chest = { w: 90, h: 80, b: `
    <ellipse cx="45" cy="73" rx="38" ry="5" fill="#000" opacity=".15"/>
    <path d="M10 38 Q10 12 45 12 Q80 12 80 38Z" fill="#b06a2c"/><rect x="10" y="36" width="70" height="34" rx="4" fill="#8a4f1f"/>
    <path d="M20 17 h9 v53 h-9Z M61 17 h9 v53 h-9Z" fill="#ffc531"/><rect x="10" y="33" width="70" height="7" fill="#ffc531"/>
    <rect x="38" y="30" width="14" height="17" rx="3" fill="#ffe07a" stroke="#e89b00" stroke-width="2"/><circle cx="45" cy="37" r="2.5" fill="#7a4a21"/><rect x="44" y="38" width="2" height="5" fill="#7a4a21"/>` };
  P.lock = { w: 60, h: 70, b: `
    <path d="M18 34 V23 a12 12 0 0 1 24 0 V34" stroke="#8b93b5" stroke-width="7" fill="none"/>
    <rect x="8" y="30" width="44" height="34" rx="9" fill="#aab2cf"/><rect x="8" y="30" width="44" height="12" rx="6" fill="#c3c9df"/>
    <circle cx="30" cy="45" r="5" fill="#4b5278"/><rect x="28" y="46" width="4" height="10" rx="1.5" fill="#4b5278"/>` };
  P.cloud = { w: 120, h: 60, b: `<ellipse cx="60" cy="50" rx="44" ry="8" fill="#bfe6ff" opacity=".7"/><circle cx="34" cy="36" r="18" fill="#fff"/><circle cx="60" cy="26" r="23" fill="#fff"/><circle cx="87" cy="37" r="17" fill="#fff"/><rect x="26" y="36" width="70" height="17" rx="8.5" fill="#fff"/>` };
  const heartPath = 'M15 27 C-7 12 4 -3 15 8 C26 -3 37 12 15 27Z';
  P.heart = { w: 30, h: 29, b: `<path d="${heartPath}" fill="#ef4767" stroke="#b9213f" stroke-width="1.5"/><path d="M7 9 q2 -4 6 -3" stroke="#ffc4cf" stroke-width="2" fill="none" stroke-linecap="round"/>` };
  P.heartOff = { w: 30, h: 29, b: `<path d="${heartPath}" fill="#000" opacity=".35"/>` };
  P.bulb = { w: 30, h: 36, b: `<circle cx="15" cy="14" r="11" fill="#ffd84d" stroke="#e89b00" stroke-width="2"/><rect x="10" y="24" width="10" height="8" rx="2.5" fill="#8b93b5"/><path d="M11 12 q4 -5 8 0" stroke="#fff6c9" stroke-width="2" fill="none" stroke-linecap="round"/>` };
  P.check = { w: 24, h: 24, b: `<circle cx="12" cy="12" r="11" fill="#19b36b"/><path d="M6.500 12.500 l3.700 3.700 l7.300 -8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` };
  P.cross = { w: 24, h: 24, b: `<circle cx="12" cy="12" r="11" fill="#ef4767"/><path d="M8 8 l8 8 M16 8 l-8 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` };
  const speaker = '<path d="M3 9 h4 l6 -5 v16 l-6 -5 H3Z" fill="currentColor"/>';
  P.soundOn = { w: 24, h: 24, b: speaker + '<path d="M16 8.500 q3 3.500 0 7 M18.500 5.500 q5.500 6.500 0 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>' };
  P.soundOff = { w: 24, h: 24, b: speaker + '<path d="M16.500 9 l5 6 M21.500 9 l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' };
  P.crown = { w: 60, h: 50, b: `<path d="M6 40 L4 12 L19 24 L30 4 L41 24 L56 12 L54 40Z" fill="#ffc531" stroke="#e89b00" stroke-width="2.5" stroke-linejoin="round"/><rect x="6" y="38" width="48" height="8" rx="3" fill="#e89b00"/><circle cx="30" cy="30" r="4" fill="#ef4767"/><circle cx="16" cy="32" r="3" fill="#4cc9f0"/><circle cx="44" cy="32" r="3" fill="#4cc9f0"/>` };
  const medal = (c, d) => ({ w: 50, h: 60, b: `<path d="M14 2 h10 l6 22 h-10Z" fill="#3b6fe0"/><path d="M36 2 h-10 l-6 22 h10Z" fill="#e5484d"/><circle cx="25" cy="38" r="18" fill="${c}" stroke="${d}" stroke-width="3"/>${star(25, 38.500, 9, '#fff')}` });
  P.medalGold = medal('#ffc531', '#e89b00');
  P.medalSilver = medal('#cfd6e6', '#8e99b3');
  P.sprout = { w: 50, h: 56, b: `<path d="M25 52 V26" stroke="#1f9c5b" stroke-width="4" stroke-linecap="round"/><path d="M25 30 Q6 30 6 10 Q26 8 25 30Z" fill="#55d48a"/><path d="M25 26 Q44 24 46 6 Q26 6 25 26Z" fill="#2fb56a"/><ellipse cx="25" cy="52" rx="14" ry="4" fill="#8a5a2b"/>` };

  // ไอคอน UI แบบเส้น (ใช้สี currentColor) วางบนแผ่นป้าย 3 มิติด้วยคลาส .tile
  const line = (d, extra = '') => ({ w: 24, h: 24, b: `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</g>${extra}` });
  P.iUsers = line('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20 q0 -6.5 6.5 -6.5 t6.5 6.5"/><circle cx="17.5" cy="9" r="2.600"/><path d="M17 13.600 q4.800 .4 4.800 5.400"/>');
  P.iFlag = line('<path d="M5 21 V4"/><path d="M5 4.5 h12 l-2.5 4 l2.5 4 H5"/>');
  P.iChart = line('<path d="M4 20 V11 M10 20 V5 M16 20 V13 M21 20 H2.5"/>');
  P.iUp = line('<path d="M12 20 V5 M5.5 11 L12 4.5 L18.5 11"/>');
  P.iDown = line('<path d="M12 4 V19 M5.5 13 L12 19.5 L18.5 13"/>');
  P.iSearch = line('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15 L20.5 20.5"/>');
  P.iDownload = line('<path d="M12 3.5 V15 M7 10.5 L12 15.5 L17 10.5 M4 20 H20"/>');
  P.iKey = line('<circle cx="8" cy="15" r="4"/><path d="M11 12 L20 3.5 M16 7.5 l3 3 M13.5 10 l2 2"/>');
  P.iLogout = line('<path d="M10 4 H5 V20 H10 M14 8 L19 12 L14 16 M19 12 H9"/>');
  P.iHistory = line('<path d="M4 12 a8 8 0 1 0 2.600 -5.900 M4 4 V8 H8 M12 8 V12.5 L15 14.5"/>');
  P.iTrash = line('<path d="M4.5 7 H19.5 M9.5 7 V4.5 H14.5 V7 M6.5 7 L7.5 20 H16.5 L17.5 7 M10 11 V16 M14 11 V16"/>');
  P.iBoard = line('<path d="M3 20 V13 H9 V20 M9 20 V8 H15 V20 M15 20 V15 H21 V20 M2 20 H22"/>');
  P.iBook = line('<path d="M12 6 Q8 3.5 3.5 4.5 V19 Q8 18 12 20.5 Q16 18 20.5 19 V4.5 Q16 3.5 12 6Z M12 6 V20.5"/>');
  P.iMap = line('<path d="M3.5 6 L9 4 L15 6 L20.5 4 V18 L15 20 L9 18 L3.5 20Z M9 4 V18 M15 6 V20"/>');
  P.iNext = line('<path d="M5 12 H19 M13 6 L19 12 L13 18"/>');
  P.iPrev = line('<path d="M19 12 H5 M11 6 L5 12 L11 18"/>');
  P.iPlay = { w: 24, h: 24, b: '<path d="M7 4.5 L19.5 12 L7 19.5Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' };
  P.iSwords = line('<path d="M4 4 L14 14 M4 4 V7.5 M4 4 H7.5 M20 4 L10 14 M20 4 V7.5 M20 4 H16.5 M6.5 15.5 L9.5 18.5 M17.5 15.5 L14.5 18.5 M5 20 L8 17 M19 20 L16 17"/>');

  function svg(name, cls = '') {
    const p = P[name];
    if (!p) return '';
    return `<svg class="art art-${name} ${cls}" viewBox="0 0 ${p.w} ${p.h}" aria-hidden="true" focusable="false">${p.b}</svg>`;
  }
  function place(name, x, y, width, cls = '') {
    const p = P[name];
    return `<svg class="${cls}" x="${x}" y="${y}" width="${width}" height="${(width * p.h) / p.w}" viewBox="0 0 ${p.w} ${p.h}" overflow="visible">${p.b}</svg>`;
  }
  function rng(seed) {
    return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // แผนที่ดินแดนมัธยฐาน: hero = 0 (จุดเริ่ม) 1-3 (หน้าด่าน) 4 (จบเกม), open = ด่านที่ปลดล็อกแล้ว
  const NODES = [[215, 348], [535, 364], [740, 276]];
  function world(o = {}) {
    const open = o.open || [true, true, true];
    const r = rng(7);
    let flowers = '';
    for (let i = 0; i < 26; i++) {
      const x = 20 + r() * 860, y = 388 + r() * 34, c = ['#ff8fb3', '#fff', '#ffe07a', '#c58bff'][(r() * 4) | 0];
      flowers += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="3.2" fill="${c}"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.2" fill="#e89b00"/>`;
    }
    const heroPos = [[36, 312], [104, 254], [426, 272], [634, 186], [800, 200]][o.hero ?? 0];
    const badges = o.badges === false ? '' : NODES.map(([x, y], i) => open[i]
      ? `<g><circle cx="${x}" cy="${y + 3}" r="19" fill="#b9791a"/><circle cx="${x}" cy="${y}" r="19" fill="#ffc531" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-family="Mitr, sans-serif" font-weight="700" font-size="21" fill="#4a3200">${i + 1}</text></g>`
      : `<g><circle cx="${x}" cy="${y + 3}" r="19" fill="#6a7191"/><circle cx="${x}" cy="${y}" r="19" fill="#aab2cf" stroke="#fff" stroke-width="3"/>${place('lock', x - 10, y - 13, 20)}</g>`).join('');
    return `<svg class="world-svg" viewBox="0 0 900 430" role="img" aria-label="แผนที่ดินแดนมัธยฐาน: ป่ามหัศจรรย์ ถ้ำปริศนา และปราสาท">
      <g class="par p1"><g class="spin" style="transform-origin:110px 78px"><path d="M110 18 V2 M110 138 V154 M50 78 H34 M170 78 H186 M68 36 L56 24 M152 120 L164 132 M152 36 L164 24 M68 120 L56 132" stroke="#ffe07a" stroke-width="7" stroke-linecap="round"/></g>
      <circle cx="110" cy="78" r="40" fill="#ffe07a"/><circle cx="110" cy="78" r="31" fill="#ffd23f"/>
      <g class="drift">${place('cloud', 230, 30, 150)}</g><g class="drift slow">${place('cloud', 520, 14, 120)}</g><g class="drift">${place('cloud', 30, 150, 96)}</g></g>
      <g class="par p2">
      <polygon points="0,270 80,180 150,236 250,138 350,240 450,160 540,236 640,170 760,244 850,186 900,226 900,430 0,430" fill="#c4e0fb"/>
      <polygon points="232,160 250,138 268,162 258,158 250,166 242,157" fill="#fff"/><polygon points="434,180 450,160 466,180 458,176 450,184 442,176" fill="#fff"/>
      <polygon points="0,300 120,230 220,286 330,214 440,290 560,226 680,292 790,236 900,280 900,430 0,430" fill="#a7cdf3"/>
      </g>
      <path d="M0 296 Q150 226 320 276 T640 256 T900 246 V430 H0Z" fill="#9be391"/>
      <path d="M540 364 Q740 108 940 334 V430 H540Z" fill="#7dd67f"/>
      <path d="M0 336 Q200 276 420 326 T900 296 V430 H0Z" fill="#5fc86a"/>
      <path d="M0 386 Q250 336 480 381 T900 366 V430 H0Z" fill="#3fae5a"/>
      <path d="M30 414 C110 384 140 348 215 348 C300 348 330 398 420 376 C500 358 480 358 535 358 C650 356 670 300 740 268" fill="none" stroke="#d9b56c" stroke-width="28" stroke-linecap="round"/>
      <path d="M30 414 C110 384 140 348 215 348 C300 348 330 398 420 376 C500 358 480 358 535 358 C650 356 670 300 740 268" fill="none" stroke="#fff0c2" stroke-width="21" stroke-linecap="round"/>
      <path d="M30 414 C110 384 140 348 215 348 C300 348 330 398 420 376 C500 358 480 358 535 358 C650 356 670 300 740 268" fill="none" stroke="#e3c184" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 17"/>
      <ellipse cx="740" cy="252" rx="128" ry="16" fill="#5fbf68"/>
      ${place('castle', 650, 92, 180)}
      <path d="M636 262 Q650 240 668 252 Q676 240 692 254 L700 266 H636Z M780 266 L788 254 Q804 240 812 252 Q830 240 846 262Z" fill="#3fae5a"/>
      <ellipse cx="535" cy="352" rx="124" ry="14" fill="#4fb85c"/>
      ${place('cave', 430, 196, 210)}
      <path d="M420 362 Q432 340 450 352 Q458 342 472 356 L476 364Z M596 364 L602 354 Q616 340 628 352 Q642 342 652 362Z" fill="#3fae5a"/>
      ${place('pine', 300, 250, 58)}${place('tree', 58, 214, 96)}${place('pine', 30, 262, 60)}${place('tree', 236, 212, 104)}${place('tree', 140, 190, 122)}${place('pine', 110, 286, 52)}
      ${place('pine', 610, 300, 46)}${place('pine', 846, 250, 50)}
      <ellipse cx="380" cy="402" rx="26" ry="12" fill="#2f9c4e"/><ellipse cx="402" cy="406" rx="18" ry="9" fill="#37ab58"/><ellipse cx="690" cy="392" rx="30" ry="12" fill="#2f9c4e"/>
      ${flowers}
      ${place('chest', 326, 384, 50)}
      <g class="par p3"><g class="floaty">${place('dragon', 792, 6, 100)}</g></g>
      ${badges}
      <g class="hop">${place('hero', heroPos[0], heroPos[1], 80)}</g>
    </svg>`;
  }

  // ฉากหลังของแต่ละหน้า วาดติดขอบล่าง (และขอบบน) ของจอ
  function scene(name) {
    const r = rng({ sky: 3, forest: 11, cave: 23, castle: 31 }[name] || 1);
    const bottom = (inner) => `<svg class="scene-bottom" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
    const top = (inner) => `<svg class="scene-top" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${inner}</svg>`;
    if (name === 'forest') {
      let s = '';
      [['#2bb673', 150, 46], ['#1c9a5d', 200, 56], ['#0f7a48', 250, 66]].forEach(([c, base, size], row) => {
        for (let x = -40; x < 1260; x += size * (0.9 + r() * 0.5)) {
          const h = size * (0.9 + r() * 0.9);
          s += r() > 0.45
            ? `<circle cx="${x.toFixed(0)}" cy="${(base - h * 0.2).toFixed(0)}" r="${(h * 0.75).toFixed(0)}" fill="${c}"/>`
            : `<path d="M${x.toFixed(0)} ${(base - h * 1.5).toFixed(0)} l${(h * 0.7).toFixed(0)} ${(h * 1.6).toFixed(0)} h${(-h * 1.4).toFixed(0)}Z" fill="${c}"/>`;
        }
        s += `<rect x="0" y="${base}" width="1200" height="${300 - base}" fill="${c}"/>`;
        if (row === 1) for (let i = 0; i < 8; i++) s += `<rect x="${(60 + i * 150 + r() * 60).toFixed(0)}" y="120" width="${(10 + r() * 8).toFixed(0)}" height="110" fill="#0c5f3d" opacity=".6"/>`;
      });
      let f = '';
      for (let i = 0; i < 18; i++) f += `<circle class="twinkle" style="animation-delay:${(r() * 3).toFixed(1)}s" cx="${(r() * 1200).toFixed(0)}" cy="${(40 + r() * 200).toFixed(0)}" r="${(2 + r() * 2.5).toFixed(1)}" fill="#fff59a"/>`;
      let rays = '';
      for (let i = 0; i < 5; i++) rays += `<polygon points="${200 + i * 210},0 ${260 + i * 210},0 ${140 + i * 210},200 ${40 + i * 210},200" fill="#fff" opacity=".07"/>`;
      return top(rays) + bottom(s + f);
    }
    if (name === 'cave') {
      let st = '', sg = '', cr = '';
      for (let x = -20; x < 1220;) { const w = 40 + r() * 70, h = 50 + r() * 130; st += `<polygon points="${x.toFixed(0)},0 ${(x + w).toFixed(0)},0 ${(x + w / 2).toFixed(0)},${h.toFixed(0)}" fill="#1d1554"/>`; x += w * 0.8; }
      for (let x = -20; x < 1220;) { const w = 60 + r() * 90, h = 60 + r() * 140; sg += `<polygon points="${x.toFixed(0)},300 ${(x + w).toFixed(0)},300 ${(x + w / 2).toFixed(0)},${(300 - h).toFixed(0)}" fill="${r() > 0.5 ? '#1d1554' : '#271c6b'}"/>`; x += w * 0.7; }
      for (let i = 0; i < 14; i++) {
        const x = r() * 1200, h = 40 + r() * 70, w = 12 + r() * 14, c = ['#63e6ff', '#c58bff', '#ff8fd0'][(r() * 3) | 0];
        cr += `<polygon class="glow" style="animation-delay:${(r() * 3).toFixed(1)}s" points="${x.toFixed(0)},300 ${(x + w / 2).toFixed(0)},${(300 - h).toFixed(0)} ${(x + w).toFixed(0)},300" fill="${c}"/>`;
      }
      return top(st) + bottom(sg + cr + '<rect x="0" y="284" width="1200" height="16" fill="#150f40"/>');
    }
    if (name === 'castle') {
      let stars = '';
      for (let i = 0; i < 40; i++) stars += `<circle class="twinkle" style="animation-delay:${(r() * 3).toFixed(1)}s" cx="${(r() * 1200).toFixed(0)}" cy="${(r() * 180).toFixed(0)}" r="${(1 + r() * 1.8).toFixed(1)}" fill="#fff"/>`;
      let wall = '';
      for (let x = 0; x < 1200; x += 60) wall += `<rect x="${x}" y="196" width="34" height="24" fill="#3a1140"/>`;
      const tower = (x, h, w) => `<rect x="${x}" y="${300 - h}" width="${w}" height="${h}" fill="#3a1140"/><path d="M${x - 10} ${300 - h} L${x + w / 2} ${300 - h - w * 1.1} L${x + w + 10} ${300 - h}Z" fill="#4c1752"/><rect x="${x + w / 2 - 6}" y="${300 - h + 26}" width="12" height="22" rx="6" fill="#ffc86b" opacity=".9"/>`;
      return top(stars + '<circle cx="1020" cy="70" r="38" fill="#ffe9b8" opacity=".95"/><circle cx="1036" cy="60" r="34" fill="#7a2f66" opacity=".5"/>')
        + bottom(`<path d="M0 210 Q300 150 600 205 T1200 190 V300 H0Z" fill="#6b2463" opacity=".8"/>${wall}<rect x="0" y="216" width="1200" height="84" fill="#3a1140"/>${tower(90, 190, 70)}${tower(420, 150, 56)}${tower(760, 210, 76)}${tower(1050, 160, 60)}`);
    }
    // ท้องฟ้า (หน้าแรก แผนที่)
    let s = '<path d="M0 190 Q200 110 430 170 T860 150 T1200 160 V300 H0Z" fill="#8fe08a"/><path d="M0 236 Q260 170 560 226 T1200 206 V300 H0Z" fill="#5fc86a"/><path d="M0 276 Q300 236 640 270 T1200 256 V300 H0Z" fill="#3fae5a"/>';
    for (let i = 0; i < 9; i++) s += place(r() > 0.5 ? 'tree' : 'pine', (i * 140 + r() * 70).toFixed(0), (120 + r() * 60).toFixed(0), (50 + r() * 40).toFixed(0));
    return top(place('cloud', 80, 30, 190, 'drift') + place('cloud', 880, 60, 150, 'drift slow') + place('cloud', 520, 10, 110, 'drift')) + bottom(s);
  }

  window.ART = { svg, world, scene };
})();
