// สร้าง supabase/setup.sql จาก tools/schema.sql + tools/questions.mjs
// และตรวจทานความถูกต้องทางคณิตศาสตร์ของโจทย์ทุกข้อ
// ใช้: node tools/build-sql.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { questions } from './questions.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const errors = [];
const num = (s) => {
  if (/^\d+\/\d+$/.test(s)) { const [a, b] = s.split('/').map(Number); return a / b; }
  return /^[0-9.]+$/.test(s) ? Number(s) : NaN;
};

for (const q of questions) {
  const tag = `ข้อ ${q.id}`;
  if (q.choices.length !== 4) errors.push(`${tag}: ต้องมี 4 ตัวเลือก`);
  if (!(q.answer >= 0 && q.answer <= 3)) errors.push(`${tag}: answer ต้องเป็น 0-3`);
  if (q.table.xs.length !== q.table.ps.length) errors.push(`${tag}: จำนวนช่อง x และ P ไม่เท่ากัน`);
  if (q.table.xs.some((x, i, a) => i && x <= a[i - 1])) errors.push(`${tag}: ค่า x ต้องเรียงจากน้อยไปมาก`);

  const probs = q.resolved ?? q.table.ps.map(num);
  if (probs.some(Number.isNaN)) {
    if (q.cumFill || q.median !== undefined) errors.push(`${tag}: ต้องระบุ resolved เมื่อมีตัวแปรในตาราง`);
    continue;
  }
  const sum = probs.reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1) > 1e-9) errors.push(`${tag}: ผลรวมความน่าจะเป็น = ${sum} (ต้องเท่ากับ 1)`);

  if (q.median !== undefined) {
    let cum = 0, med;
    for (let i = 0; i < probs.length; i++) {
      cum += probs[i];
      if (cum >= 0.5 - 1e-9) { med = q.table.xs[i]; break; }
    }
    if (med !== q.median) errors.push(`${tag}: มัธยฐานคำนวณได้ ${med} แต่ระบุไว้ ${q.median}`);
    if (!q.choices[q.answer].includes(String(q.median))) {
      errors.push(`${tag}: ตัวเลือกที่เฉลยไม่มีค่ามัธยฐาน ${q.median}`);
    }
  }
}
for (const lv of [1, 2, 3]) {
  if (questions.filter((q) => q.level === lv).length !== 5) errors.push(`ด่าน ${lv} ต้องมี 5 ข้อ`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
const rows = questions.map((q) => {
  const content = { story: q.story, table: q.table, prompt: q.prompt, choices: q.choices, hint: q.hint, cumFill: !!q.cumFill };
  return `  (${q.id}, ${q.level}, ${q.seq}, ${lit(JSON.stringify(content))}::jsonb, ${q.answer}, ${lit(q.solution)}, 20)`;
});

const seed = `-- ───────────────────────── โจทย์ 15 ข้อ (สร้างจาก tools/questions.mjs) ─────────────────────────
insert into public.ma_questions (id, level, seq, content, answer, solution, points) values
${rows.join(',\n')}
on conflict (id) do update set
  level = excluded.level, seq = excluded.seq, content = excluded.content,
  answer = excluded.answer, solution = excluded.solution, points = excluded.points;
`;

writeFileSync(join(here, '..', 'supabase', 'setup.sql'), readFileSync(join(here, 'schema.sql'), 'utf8') + seed);
console.log(`ตรวจโจทย์ผ่านทั้ง ${questions.length} ข้อ และสร้าง supabase/setup.sql แล้ว`);
