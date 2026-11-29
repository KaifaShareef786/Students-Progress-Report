const $ = id => document.getElementById(id);

const esc = s => String(s).replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

const items = DATA.students.map(s => ({
  id: s.roll,
  name: s.name,
  roll: s.roll,
  grp: s.group,
  rec: s.received,
  status: s.status,
  source: s.source,
  text: s.text
})).concat(
  DATA.extras.map((e, i) => ({
    id: 'x' + i,
    name: e.name,
    roll: 'Not on roster',
    grp: 'extra',
    rec: true,
    status: 'Report not matched to roster',
    source: e.file,
    text: e.text
  }))
);

const ini = n => n.split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map(w => w[0].toUpperCase())
  .join('');

let grp = 'all';
let cur = [];
let ci = 0;

const CH = [
  ['all', 'All students'],
  ['sheet1', 'Sheet 1 · BS-M'],
  ['sheet2', 'Sheet 2 · Evening'],
  ['received', 'Reports received'],
  ['missing', 'Missing reports']
];

$('chips').innerHTML = CH.map(c =>
  `<button class="chip${c[0] === 'all' ? ' on' : ''}" data-g="${c[0]}">${c[1]}</button>`
).join('');

const flt = () => {
  const q = $('q').value.toLowerCase().trim();

  return items.filter(s =>
    (
      grp === 'all' ||
      s.grp === grp ||
      (grp === 'received' && s.rec && s.grp !== 'extra') ||
      (grp === 'missing' && !s.rec)
    ) &&
    (s.name + ' ' + s.roll).toLowerCase().includes(q)
  );
};

function render() {
  cur = flt();

  $('grid').innerHTML = cur.map((s, i) =>
    `<button class="card ${s.grp === 'sheet2' ? 'g2' : s.grp === 'extra' ? 'gx' : ''}" data-i="${i}">
      <div class="st"></div>
      <div class="av">${esc(ini(s.name))}</div>
      <h3>${esc(s.name)}</h3>
      <span class="roll">${esc(s.roll)}</span>
      <span class="badge ${s.rec ? 'ok' : 'no'}">${esc(s.status)}</span>
      <span class="open">Open report →</span>
    </button>`
  ).join('') || '<div class="empty">No matching students.</div>';
}

function show(i) {
  ci = i;
  const s = cur[i];

  $('dav').textContent = ini(s.name);
  $('dn').textContent = s.name;
  $('drl').textContent = s.roll;

  const b = $('dbd');
  b.textContent = s.status;
  b.className = 'badge ' + (s.rec ? 'ok' : 'no');

  $('dsr').textContent = 'Source: ' + s.source;
  $('dtx').textContent = s.text;

  $('pv').disabled = i < 1;
  $('nx').disabled = i >= cur.length - 1;

  $('dr').classList.add('on');
  $('ov').classList.add('on');

  document.querySelector('.db').scrollTop = 0;
}

function hide() {
  $('dr').classList.remove('on');
  $('ov').classList.remove('on');
}

$('grid').onclick = e => {
  const c = e.target.closest('.card');
  if (c) show(+c.dataset.i);
};

$('ov').onclick = hide;
$('dx').onclick = hide;

$('pv').onclick = () => show(ci - 1);
$('nx').onclick = () => show(ci + 1);

addEventListener('keydown', e => {
  if (!$('dr').classList.contains('on')) return;

  if (e.key === 'Escape') hide();
  if (e.key === 'ArrowLeft' && ci > 0) show(ci - 1);
  if (e.key === 'ArrowRight' && ci < cur.length - 1) show(ci + 1);
});

$('q').oninput = render;

$('chips').onclick = e => {
  const b = e.target.closest('.chip');
  if (!b) return;

  grp = b.dataset.g;

  document.querySelectorAll('.chip').forEach(x =>
    x.classList.toggle('on', x === b)
  );

  render();
};

document.querySelectorAll('.tabs button').forEach(b =>
  b.onclick = () => {
    document.querySelectorAll('.tabs button').forEach(x =>
      x.classList.toggle('on', x === b)
    );

    ['students', 'themes', 'tracker'].forEach(t =>
      $('t-' + t).hidden = t !== b.dataset.t
    );
  }
);

$('pr').onclick = () => print();

addEventListener('beforeprint', () => {
  $('pa').innerHTML = items.map(s =>
    `<article>
      <h2>${esc(s.name)}</h2>
      <b>${esc(s.roll)}</b> · ${esc(s.status)}
      <pre>${esc(s.text)}</pre>
      <small>Source: ${esc(s.source)}</small>
    </article>`
  ).join('');
});

addEventListener('afterprint', () => {
  $('pa').innerHTML = '';
});

render();

const KEY = "semesterVII_ML_topic_progress_v1";

let chk = {};

try {
  chk = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
} catch (e) {
  chk = {};
}

const isC = (g, t, d) => {
  const k = g + "::" + t;
  return Object.prototype.hasOwnProperty.call(chk, k)
    ? !!chk[k]
    : d;
};

function renderML() {
  const q = ($('mS').value || '').toLowerCase();
  const fl = $('mF').value;

  let tot = 0;
  let cov = 0;
  let h = '';
  let gl = '';

  mlTopicData.forEach((g, gi) => {
    let r = '';
    let gc = 0;

    g.items.forEach((it, ii) => {
      const d = isC(g.group, it[0], it[1]);

      tot++;

      if (d) {
        cov++;
        gc++;
      }

      if (
        q &&
        !it[0].toLowerCase().includes(q) &&
        !g.group.toLowerCase().includes(q)
      ) return;

      if (fl === 'covered' && !d) return;
      if (fl === 'remaining' && d) return;

      r += `<div class="tp">
        <input type="checkbox"
          id="m${gi}_${ii}"
          data-g="${gi}"
          data-i="${ii}"
          ${d ? 'checked' : ''}>
        <label for="m${gi}_${ii}">
          ${esc(it[0])}
          <small>${d ? 'Covered' : 'Remaining — verify or study'}</small>
        </label>
      </div>`;
    });

    const n = g.items.length;

    gl += `<div>
      <div class="t">
        <span>${esc(g.group)}</span>
        <b>${gc} covered · ${n - gc} left</b>
      </div>
      <div class="mb">
        <i style="width:${n ? gc / n * 100 : 0}%"></i>
      </div>
    </div>`;

    if (r) {
      h += `<div class="grp">
        <h3>${esc(g.group)}</h3>
        <div class="cn">${gc} covered · ${n - gc} remaining</div>
        ${r}
      </div>`;
    }
  });

  $('mG').innerHTML = h || '<p>No matching topics.</p>';
  $('gl').innerHTML = gl;

  const p = tot ? Math.round(cov / tot * 100) : 0;

  $('hc').textContent = cov;
  $('hr').textContent = tot - cov;
  $('hp').textContent = p + '%';

  $('ring').setAttribute(
    'stroke-dasharray',
    (389.6 * p / 100) + ' 390'
  );
}

$('mG').onchange = e => {
  const c = e.target;
  if (c.type !== 'checkbox') return;

  const g = mlTopicData[+c.dataset.g];

  chk[g.group + "::" + g.items[+c.dataset.i][0]] = c.checked;

  try {
    localStorage.setItem(KEY, JSON.stringify(chk));
  } catch (x) {}

  renderML();
};

$('mS').oninput = renderML;
$('mF').onchange = renderML;

renderML();
