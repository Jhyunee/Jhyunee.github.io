// Research Tree: a pencil-style tree on the home page.
// The drawing itself is slow to redraw in Safari, so the page shows ready-made pictures from the
// tree folder and fades between them. After changing TOPICS or LAYOUTS, make new pictures with tree-bake.html.
// To add a paper, add a line to "papers" below. Two per topic fit on a wide screen;
// for a third, or for phones, check the page and adjust the "more" positions in LAYOUTS.
// "papers" are the international ones drawn on the tree. "also" counts the topic's other
// work on publications.html, shown in the caption; update it when you add an entry there.
// "id" must match the id of the paper's <li> in publications.html.
const TOPICS = [
  { key: 'mental', label: ['Mental Health', 'Monitoring'], also: { domestic: 2, patent: 1 }, papers: [
    { id: 'dycon', name: 'DyCon', venue: 'NeurIPS 2026', title: 'Dynamic Context Modeling for Longitudinal Mental Health Monitoring under Distribution Shift' },
  ] },
  { key: 'social', label: ['Social', 'Simulation'], also: { domestic: 1, patent: 1 }, papers: [
    { id: 'tigris', name: 'TIGRIS', venue: 'Findings of EMNLP 2026', title: 'TIGRIS: Integrating Policy Knowledge Graphs and Theory of Change for Institutionally Grounded Policy Impact Simulation' },
  ] },
  { key: 'safety', label: ['AI Safety'], also: { report: 1 }, papers: [
    { id: 'shaping-deliberation', name: 'Shaping Deliberation', venue: 'CHI 2027', title: 'Shaping Deliberation, Owning the Decision: Examining Manipulation Risks in Multi-Turn Personal Guidance with LLMs' },
  ] },
  { key: 'collab', label: ['Human–AI', 'Collaboration'], also: { domestic: 1, patent: 1 }, papers: [
    { id: 'hilips', name: 'HILIPS', venue: 'SoftwareX 2026', title: 'HILIPS: A Human-in-the-Loop Image Labeling Pipeline for Visual-Semantic Ambiguity' },
  ] },
];

// limb: bezier from trunk to the first paper. more: where a 2nd and 3rd paper grow.
// twigs: [position on limb 0-1, side, length, which side twig carries a larger leaf (1 or 2, optional)]
const LAYOUTS = {
  wide: {
    size: [900, 640], scale: 1, ground: 606, trunk: [[450, 608], [451, 540], [446, 470], [450, 400]],
    leader: [[450, 430], [446, 360], [460, 300], [447, 218]],
    leaderTwigs: [[.42, -1, 56], [.56, 1, 60, 1], [.76, -1, 40]],
    limbs: {
      mental: { path: [[444, 524], [420, 384], [196, 424], [84, 252]], at: [204, 424], anchor: 'middle', more: [[40, 350], [190, 200]], twigs: [[.4, 1, 84, 1], [.6, 1, 88, 2], [.76, -1, 56, 1], [.82, 1, 56]] },
      social: { path: [[446, 474], [426, 312], [306, 304], [260, 112]], at: [366, 188], anchor: 'middle', more: [[380, 136], [150, 150]], twigs: [[.36, -1, 58], [.5, 1, 56, 1], [.62, -1, 74, 1], [.82, -1, 50]] },
      safety: { path: [[454, 474], [474, 312], [594, 304], [640, 112]], at: [600, 254], anchor: 'start', more: [[520, 136], [750, 150]], twigs: [[.36, 1, 58, 1], [.5, -1, 82, 1], [.68, -1, 68], [.82, 1, 50]] },
      collab: { path: [[456, 526], [482, 386], [704, 424], [816, 252]], at: [702, 424], anchor: 'middle', more: [[860, 350], [710, 200]], twigs: [[.4, -1, 82, 2], [.6, -1, 90, 1], [.76, 1, 56], [.82, -1, 56]] },
    },
  },
  narrow: {
    size: [400, 600], scale: .74, ground: 574, trunk: [[200, 576], [201, 520], [197, 470], [200, 414]],
    leader: [[200, 430], [197, 370], [206, 330], [199, 262]],
    leaderTwigs: [[.5, -1, 32], [.62, 1, 34]],
    limbs: {
      mental: { path: [[196, 512], [184, 400], [76, 432], [52, 322]], at: [66, 446], anchor: 'middle', more: [[30, 360], [105, 262]], twigs: [[.46, 1, 44, 1], [.66, 1, 40], [.82, -1, 26]] },
      social: { path: [[197, 440], [188, 330], [122, 306], [106, 156]], at: [186, 196], anchor: 'middle', more: [[165, 140], [60, 150]], twigs: [[.4, -1, 32], [.52, 1, 34], [.7, -1, 32, 1]] },
      safety: { path: [[203, 440], [212, 330], [284, 290], [294, 104]], at: [298, 206], anchor: 'start', more: [[232, 110], [350, 130]], twigs: [[.4, 1, 34, 1], [.54, -1, 42], [.74, -1, 34]] },
      collab: { path: [[204, 514], [216, 402], [324, 432], [348, 322]], at: [334, 446], anchor: 'middle', more: [[372, 360], [296, 262]], twigs: [[.46, -1, 44], [.66, -1, 40, 1], [.82, 1, 26]] },
    },
  },
};

function drawTree(layout) {
  // Seeded random numbers, so the tree looks the same on every visit.
  let seed = 11;
  const rand = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
  const n = v => v.toFixed(1);
  const line = pts => 'M' + pts.map(p => n(p[0]) + ' ' + n(p[1])).join('L');
  const point = (b, t) => [0, 1].map(i => (1 - t) ** 3 * b[0][i] + 3 * (1 - t) ** 2 * t * b[1][i] + 3 * (1 - t) * t * t * b[2][i] + t ** 3 * b[3][i]);
  const angle = (b, t) => { const p = point(b, Math.max(0, t - .02)), q = point(b, Math.min(1, t + .02)); return Math.atan2(q[1] - p[1], q[0] - p[0]); };
  const outline = [], fill = [], bark = [], leaves = [], ends = [];
  const tag = key => key ? ' data-t="' + key + '"' : '';

  function branch(b, w0, w1, key, flare = 0, taper = .75) { // flare > 0 leaves the base open
    const L = [], R = [], steps = 26, width = t => w0 + (w1 - w0) * t ** taper + flare * Math.max(0, 1 - t * 4.5) ** 2;
    const phase = rand(0, 6);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, p = point(b, t), a = angle(b, t) + Math.PI / 2;
      const w = width(t) * (1 + .05 * Math.sin(i * .9 + phase));
      L.push([p[0] - Math.cos(a) * w, p[1] - Math.sin(a) * w]);
      R.push([p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w]);
    }
    const shape = line([...L, ...R.slice().reverse()]) + 'Z';
    outline.push('<path d="' + (flare ? line(L) + line(R.slice().reverse()) : shape) + '"' + tag(key) + '/>');
    fill.push('<path d="' + shape + '"/>');
    // Pencil strokes along the wood, denser on the shaded right side.
    const count = Math.round(w0 * 1.5);
    for (let i = 0; i < count; i++) {
      const side = 1 - 2 * rand() ** 1.5, from = rand(0, .8), to = Math.min(.97, from + rand(.08, .3)), pts = [];
      for (let t = from; t <= to; t += .025) {
        const p = point(b, t), a = angle(b, t) + Math.PI / 2, w = width(t) * side * .84 + rand(-.35, .35);
        pts.push([p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w]);
      }
      if (pts.length > 1) bark.push('<path d="' + line(pts) + '"' + tag(key) + '/>');
    }
    return width;
  }
  // A leaf in pencil: toothed edge, curved midrib, side veins, and hatching on the shaded half.
  function leaf(x, y, a, size, key, cls = 'leaf') {
    const big = size > 26, stem = .17, curve = rand(.05, .11) * (rand() < .5 ? -1 : 1), wide = rand(.24, .28), veins = big ? 5 : 3;
    const mid = u => [(stem + (1 - stem) * u) * size, curve * Math.sin(Math.PI * u) * size];
    const half = u => wide * size * Math.sin(Math.PI * u ** .74) ** .92 * (1 - .5 * u ** 4);
    const at = (u, v) => { const m = mid(u); return [m[0], m[1] + v * half(u)]; };
    const steps = big ? 24 : 12, edge = side => Array.from({ length: steps + 1 }, (_, i) => at(i / steps, side * (1 + (i % 2 ? .05 : -.02) * rand(.5, 1))));
    const blade = line([...edge(-1), ...edge(1).reverse()]) + 'Z';
    const rib = line([[0, 0], ...[0, .25, .5, .75, .97].map(mid)]);
    // A stroke that leaves the midrib at u and sweeps toward the tip.
    const sweep = (u, side, from, to) => line([0, .33, .66, 1].map(q => { const v = from + (to - from) * q; return at(Math.min(.98, u + .24 * v ** 1.25), side * v); }));
    let vein = '', hatch = '';
    for (let i = 0; i < veins; i++) for (const side of [-1, 1]) vein += sweep(.07 + i * (.66 / veins) + (side > 0 ? .03 : 0), side, 0, .93);
    for (let i = 0; i < (big ? 46 : 8); i++) {
      const dark = rand() < .72, u = dark ? .02 + .66 * rand() ** 1.7 : rand(.05, .7), from = dark ? rand(0, .5) : rand(0, .15);
      hatch += sweep(u, dark ? 1 : -1, from, Math.min(.95, from + rand(.2, .45)));
    }
    return '<g class="' + cls + '"' + tag(key) + ' transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(a * 57.3) + ')"><g><path class="blade" d="' + blade + '"/><path class="hatch" d="' + hatch + '"/><path class="vein" d="' + vein + '"/><path class="rib" d="' + rib + '"/></g></g>';
  }
  function twig(b, t, side, len, w, key, depth, big) {
    const p = point(b, t), a = angle(b, t) + side * rand(.5, .75), up = -Math.PI / 2;
    const bend = a + Math.atan2(Math.sin(up - a), Math.cos(up - a)) * .38;
    const m = [p[0] + Math.cos(a) * len * .4, p[1] + Math.sin(a) * len * .4];
    const e = [m[0] + Math.cos(bend) * len * .6, m[1] + Math.sin(bend) * len * .6];
    const c = [p, [p[0] + Math.cos(a) * len * .25, p[1] + Math.sin(a) * len * .25], m, e];
    branch(c, w, .5, key);
    if (depth) { twig(c, rand(.42, .5), side, len * .55, w * .55, key, depth - 1, big === 1); twig(c, rand(.62, .7), -side, len * .45, w * .5, key, depth - 1, big === 2); }
    if (depth) leaves.push(leaf(e[0], e[1], bend + rand(-.35, .35), rand(13, 17) * k ** .4, key));
    else if (big) leaves.push(leaf(e[0], e[1], bend + rand(-.3, .3), rand(19, 25) * k ** .4, key));
  }

  const [W, H] = layout.size, k = layout.scale, hits = [], links = [], fruits = [], grow = [];
  branch(layout.leader, 8 * k, .5, 'rest');
  leaves.push(leaf(...layout.leader[3], -1.75, 15 * k ** .4, 'rest'));
  layout.leaderTwigs.forEach(([t, s, l, big]) => twig(layout.leader, t, s, l, 3 * k, 'rest', 1, big));
  TOPICS.forEach(topic => {
    const g = layout.limbs[topic.key], width = branch(g.path, 19 * k, 2, topic.key, 0, .85);
    g.twigs.forEach(([t, s, l, big]) => twig(g.path, t, s, l, Math.min(5 * k, width(t) * .5), topic.key, 1, big));
    let grab = line(Array.from({ length: 19 }, (_, i) => point(g.path, .1 + i * .05)));
    topic.papers.slice(0, 3).forEach((paper, i) => {
      let end = g.path[3], a = angle(g.path, 1);
      if (i) {
        end = g.more[i - 1];
        const s = point(g.path, .5 + i * .08), d = angle(g.path, .5 + i * .08), r = Math.hypot(end[0] - s[0], end[1] - s[1]);
        const c = [s, [s[0] + Math.cos(d) * r * .4, s[1] + Math.sin(d) * r * .4], [end[0], end[1] + r * .3], end];
        branch(c, 5 * k, 1.4, topic.key); a = angle(c, 1); grab += line([0, .25, .5, .75, 1].map(t => point(c, t)));
      }
      const lean = -Math.PI / 2 + (a + Math.PI / 2) * .3; // the pair of leaves points mostly upward
      fruits.push('<g class="paper" data-t="' + topic.key + '" filter="url(#grain)">' + leaf(end[0], end[1] + 2, lean + .62, 32, '', 'fruit') + leaf(end[0], end[1] + 2, lean - .62, 37, '', 'fruit') + '</g>');
      links.push('<a href="publications.html#' + paper.id + '" class="paper" data-t="' + topic.key + '" data-p="' + paper.id + '" aria-label="' + paper.name + ', ' + paper.venue + '">'
        + '<rect x="' + (end[0] - 62) + '" y="' + (end[1] - 72) + '" width="124" height="86" fill="transparent"/>'
        + '<text x="' + end[0] + '" y="' + (end[1] - 56) + '"><tspan class="name">' + paper.name + '</tspan><tspan x="' + end[0] + '" dy="17">' + paper.venue + '</tspan></text></a>');
    });
    // The topic's own leaves, drawn live in purple so they can grow when it is highlighted.
    grow.push('<g class="grow" data-state="' + topic.key + '">' + leaves.filter(l => l.includes(tag(topic.key))).join('').replaceAll(tag(topic.key), '')
      + fruits.slice(-Math.min(3, topic.papers.length)).join('').replaceAll(tag(topic.key), '').replaceAll(' class="paper"', '').replaceAll(' filter="url(#grain)"', '') + '</g>');
    const tw = Math.max(...topic.label.map(s => s.length)) * 9.5; // tap area around the label
    hits.push('<g class="topic" role="button" tabindex="0" aria-pressed="false" data-t="' + topic.key + '" aria-label="' + topic.label.join(' ') + '"><path class="grab" d="' + grab + '"/>'
      + '<rect x="' + (g.at[0] - tw * { start: 0, middle: .5, end: 1 }[g.anchor] - 6) + '" y="' + (g.at[1] - 20) + '" width="' + (tw + 12) + '" height="' + (topic.label.length * 21 + 10) + '" fill="transparent"/>'
      + '<text x="' + g.at[0] + '" y="' + g.at[1] + '" text-anchor="' + g.anchor + '">' + topic.label.map((s, i) => '<tspan x="' + g.at[0] + '" dy="' + (i ? 21 : 0) + '">' + s + '</tspan>').join('') + '</text></g>');
  });
  const cx = layout.trunk[0][0], gy = layout.ground;
  [[-1, 118, 6], [-1, 74, 13], [1, 126, 7], [1, 66, 14]].forEach(([s, l, dy]) => branch([[cx + s * 14 * k, gy - 24 * k], [cx + s * 34 * k, gy - 6 * k], [cx + s * l * .6 * k, gy - 6 * k + dy * .4], [cx + s * l * k, gy + dy * k]], 9 * k, .5, ''));
  branch(layout.trunk, 31 * k, 20 * k, '', 14 * k);

  // Grass-like hatching around the roots.
  const ground = [], spread = 180 * k;
  for (let i = 0; i < 90; i++) {
    const r = rand(-1, 1), x = cx + r * Math.abs(r) ** .3 * spread, y = gy + rand(1, 14) * (1 - Math.abs(r) * .6), l = rand(8, 30) * k;
    ground.push('<path d="M' + n(x - l) + ' ' + n(y + rand(-1, 1)) + 'Q' + n(x) + ' ' + n(y - rand(0, 3)) + ' ' + n(x + l) + ' ' + n(y) + '"/>');
  }
  const open = '<svg viewBox="0 0 ' + W + ' ' + H + '"';
  const art = open + '>'
    + '<defs><filter id="pencil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="3.5" result="d"/>'
    + '<feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.4 2.7" result="g"/><feComposite in="d" in2="g" operator="in"/></filter>'
    + '<filter id="grain" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.5" result="g"/><feComposite in="SourceGraphic" in2="g" operator="in"/></filter></defs>'
    + '<g class="outline" filter="url(#pencil)">' + outline.join('') + '</g>'
    + '<g class="fill">' + fill.join('') + '</g>'
    + '<g class="bark" filter="url(#pencil)">' + bark.join('') + '</g><g class="ground" filter="url(#pencil)">' + ground.join('') + '</g><g>' + leaves.join('') + '</g>' + fruits.join('') + '</svg>';
  const labels = open + ' role="group" aria-label="Research topics and papers drawn as a tree">' + grow.join('') + hits.join('') + links.join('') + '</svg>';
  return { art, labels };
}

if (document.querySelector('.tree-caption')) {
const box = document.querySelector('.tree'), caption = document.querySelector('.tree-caption');
const hint = caption.textContent;
let pinned = null, leaving, swapping, nextCaption;

// Fades the caption out, changes the text, and fades it back in.
function say(...nodes) {
  const text = nodes.map(n => n.textContent ?? n).join('|');
  if (text === caption.dataset.text) return;
  caption.dataset.text = text;
  nextCaption = nodes;
  caption.classList.add('swap');
  swapping ??= setTimeout(() => {
    swapping = undefined;
    caption.replaceChildren(...nextCaption);
    caption.classList.remove('swap');
  }, 170);
}
caption.dataset.text = hint;

// For example: "1 International & 2 Domestic papers, 1 Patent"
function summary({ papers, also = {} }) {
  const { domestic = 0, report = 0, patent = 0 } = also, plural = n => (n === 1 ? '' : 's');
  const kinds = [[papers.length, 'International'], [domestic, 'Domestic']].filter(([n]) => n);
  const parts = [kinds.map(([n, kind]) => n + ' ' + kind).join(' & ') + ' paper' + plural(papers.length + domestic)];
  if (report) parts.push(report + ' Report' + plural(report));
  if (patent) parts.push(patent + ' Patent' + plural(patent));
  return parts.join(', ');
}

function show(key, paperId) {
  clearTimeout(leaving);
  const topic = TOPICS.find(t => t.key === key), paper = topic && topic.papers.find(p => p.id === paperId);
  box.querySelectorAll('[data-t]').forEach(el => {
    const on = topic && el.dataset.t === key && !(paper && el.dataset.p && el.dataset.p !== paperId);
    el.classList.toggle('on', !!on);
    el.classList.toggle('off', !!topic && !on);
  });
  box.querySelectorAll('[data-state]').forEach(el => el.classList.toggle('show', !!topic && el.dataset.state === key));
  if (!topic) return say(hint);
  const strong = document.createElement('strong');
  strong.textContent = paper ? paper.title : topic.label.join(' ');
  if (paper) say(strong, ', ' + paper.venue);
  else say(strong, document.createElement('br'), summary(topic));
}
const reset = () => show(pinned);
// A short wait, so crossing a gap between branches does not flash the resting state.
const leave = () => { clearTimeout(leaving); leaving = setTimeout(reset, 120); };
function pin(key) {
  pinned = pinned === key ? null : key;
  box.querySelectorAll('.topic').forEach(el => el.setAttribute('aria-pressed', el.dataset.t === pinned));
  show(pinned);
}
const target = e => e.target.closest('.topic, .paper');
box.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const el = target(e); el ? show(el.dataset.t, el.dataset.p) : leave(); });
box.addEventListener('pointerleave', leave);
box.addEventListener('focusin', e => { const el = target(e); if (el && el.matches(':focus-visible')) show(el.dataset.t, el.dataset.p); });
box.addEventListener('focusout', reset);
box.addEventListener('click', e => { const el = e.target.closest('.topic'); if (el) pin(el.dataset.t); else if (!e.target.closest('.paper') && pinned) pin(pinned); });
box.addEventListener('keydown', e => { const el = e.target.closest('.topic'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pin(el.dataset.t); } });

const small = matchMedia('(max-width: 720px)');
const render = () => {
  const name = small.matches ? 'narrow' : 'wide', picture = state => '<img src="tree/' + name + '-' + state + '.webp?v=2" alt="" decoding="async"';
  box.innerHTML = '<div class="stage">' + picture('rest') + '>' + TOPICS.map(t => picture(t.key) + ' data-state="' + t.key + '">').join('') + drawTree(LAYOUTS[name]).labels + '</div>';
  show(pinned);
};
small.addEventListener('change', render);
render();
}
