/* Theme toggle, PT/EN switch and the inline-SVG charts. No build step, no dependencies. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  // ---- theme: follows the OS until the visitor picks one ----
  const root = document.documentElement;
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  $('#theme').addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });

  // ---- mobile menu ----
  const top = $('#top'), menuBtn = $('#menu');
  const setMenu = open => { top.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.addEventListener('click', () => setMenu(!top.classList.contains('open')));
  document.addEventListener('click', ev => { if (top.classList.contains('open') && !ev.target.closest('#nav') && !ev.target.closest('#menu')) setMenu(false); });
  $('#nav').addEventListener('click', ev => { if (ev.target.closest('a')) setMenu(false); });

  // ---- i18n: the HTML is Portuguese; English comes from this table ----
  const EN = {
    skip: 'Skip to content', nav_problem: 'Problem', nav_how: 'How it works', nav_results: 'Results', nav_challenges: 'Challenges', nav_tasks: 'Activities', nav_team: 'Team',
    hero_kick: 'Applied AI Laboratory · UNIPAMPA · 2026',
    hero_h1: 'From the scanner PDF to structured data, with the model inside the organization.',
    hero_lead: 'MulitaMiner reads PDF reports from vulnerability scanners and returns one record per finding, in a single schema. The language model that does the extraction runs locally, fine-tuned on data from the scanner itself.',
    hero_cta: 'See the results', hero_cta2: 'How it works',
    st_scanners: 'scanners supported', st_train: 'training examples, no manual labelling', st_test: 'vulnerabilities in the test set, 8 reports', st_recall: 'found by the fine-tuned local model (recall)',
    pb_kick: 'The problem', pb_h2: 'The report arrives as text, not as data.',
    pb1_h: 'One format per tool', pb1_p: 'Summary in OpenVAS, Synopsis in Nessus. Same information, different names and layouts.',
    pb2_h: 'Triage is manual reading', pb2_p: 'Consolidating, comparing and prioritising means transcribing findings by hand, report by report.',
    pb3_h: 'The cloud is no easy way out', pb3_p: 'The report is the map of the attack surface: hosts, ports and flaws. Sending it out is a risk (Brazilian data protection law, art. 46).',
    ob_kick: 'Goal', ob_h: 'One PDF in. One schema out.', ob_p: 'Ten fields shared by every scanner, filled by the model from the report text.',
    f_name: 'name', f_sev: 'severity', f_port: 'port', f_proto: 'protocol', f_desc: 'description', f_sol: 'solution', f_imp: 'impact', f_ref: 'references', f_src: 'source',
    ob_cap: 'Different formats in, the same fields out. A real example from both scanners on the same service.',
    how_kick: 'How it works', how_h2: 'Fixed pipeline, swappable model.',
    how_sub: 'Five stages. The finding count is fixed before any call to the model, and only one stage uses AI.',
    s1_h: 'Read', s1_p: 'Text comes out of the PDF without OCR (pypdfium2). Page headers and breaks are removed before the model sees anything.',
    s2_h: 'Segment', s2_p: 'One regular expression per scanner finds the line that opens each finding. One block per finding, with a fixed id: 34 blocks in the PDF, 34 rows in the scanner\'s spreadsheet.',
    s3_h: 'Extract', s3_p: 'Whole blocks go to the model in batches, with a JSON schema. Block 21 comes back as block 21, or the answer is rejected and redone in smaller batches.',
    s4_h: 'Consolidate', s4_p: 'Severity and CVSS normalised, duplicates merged. Host, port and protocol come from rules, not from the model.',
    s5_h: 'Export', s5_p: 'One record per finding, as JSON, XLSX, CSV, SARIF, CSAF or DefectDojo. Switching models is switching one argument.',
    how_note_b: 'A new scanner:', how_note: 'one JSON configuration file and one prompt, no code changes.',
    vi_kick: 'Video', vi_h2: 'MulitaMiner in three minutes.',
    vi_sub: 'A short story introducing MulitaMiner and demonstrating how it works, from processing security reports to generating structured results. Audio in English, with Portuguese subtitles.',
    me_kick: 'Method', me_h2: 'The ground truth comes from the tool itself.',
    me_sub: 'The scanner exports the PDF and the spreadsheet of the same scan. Pairing the two by host and finding id turns every vulnerability into a question-and-answer pair, with no manual labelling.',
    me_data_h: 'Training data', me_t1: 'reports: PDF + machine export', me_t2: 'examples · 90% train / 10% validation',
    ch_train_t: 'Training examples per scanner',
    me_cap: '76% is OpenVAS: that is why evaluation is reported per scanner, not only in aggregate. Tenable VM comes in as a synthetic version of private reports.',
    me_models_h: 'Three models, the same test',
    m_local: 'Local', m_local_p: 'Qwen2.5 1.5B, no training. Runs on a GPU inside the organization; it only gets examples in the prompt.',
    m_tuned: 'Fine-tuned', m_tuned_p: 'The same Qwen2.5 1.5B, fine-tuned with 4-bit QLoRA on the 7,536 examples and published as Mulita-Extractor. The proposed system.',
    m_cloud: 'Cloud', m_cloud_p: 'DeepSeek V4.1 Flash through the API, few-shot, with reasoning mode off. The quality reference, at the cost of the report leaving the organization.',
    me_test: 'Test: 8 unseen reports, held out of training, with 1,028 vulnerabilities. OpenVAS 318 (3 reports), Nessus 268 (1), Qualys 419 (1), ZAP 23 (3).',
    re_kick: 'Results', re_h2: 'On par with the cloud, ahead on text, without the report leaving.',
    re_sub: 'One run of each model over the 8 test reports; both local models with every schema field required. Fine-tuning closes the gap to the cloud: the same 1,028 vulnerabilities, with descriptions closer to the report.',
    cmp_t: 'The three side by side', cmp_s: '8 test reports · one run', cmp_tag: 'proposed system',
    c_found: 'Vulnerabilities found (recall)', c_invented: 'Vulnerabilities invented', c_blank: 'Blank fields', c_time: 'Time for the 8 reports', c_cost: 'API cost', c_inside: 'Inside the organization', yes: 'yes', no: 'no', cost_cloud: 'US$ 0.44', notmeasured: 'not measured',
    cmp_note: 'Blank fields: fields the ground truth fills and the model left empty. The fine-tuned model\'s time comes from a run alone on an RTX 5080; the local one was not measured that way, because its runs shared the GPU with other tests.',
    ch_recall_t: 'Vulnerabilities found, per scanner', ch_recall_s: 'Recall: findings in the ground truth that became a record, in percent.',
    ch_text_t: 'Description: how closely the text matches', ch_text_s: 'ROUGE-L between the extracted description and the one in the scanner report, from 0 to 1: word-level overlap.',
    tb_short_t: 'Short fields: exact match', tb_short_s: 'Equal to the ground truth or wrong. A dash: the scanner has no such field.',
    tb_field: 'Field', f_sev_c: 'Severity', f_port_c: 'Port', f_id_c: 'Test id', na: 'not applicable',
    tb_err_t: 'Where each text item comes from', tb_err_s: 'Every extracted paragraph, line or reference, compared with the ground truth and with the report text. Share of the items across the 8 reports.',
    tb_type: 'Type', e_correct: 'Correct', e_copied: 'Copied from another section', e_label: 'Label not removed', e_para: 'Paraphrase', e_inv: 'Invented', e_omit: 'Omitted',
    fd1_b: 'Where the cloud fails.', fd1: 'DeepSeek neither misses nor invents vulnerabilities, but it carries text from other sections of the report into the fields in 8.6% of the items, against 0.2% for the fine-tuned model.',
    fd2_b: 'What fine-tuning fixes.', fd2: 'Without fine-tuning, even with every field required, Qwen2.5 leaves out 39% of the items and gets the severity wrong in almost half of the Qualys findings. The fine-tuned model finds all 1,028 vulnerabilities and gets 99% of the items right.',
    ch_kick: 'Technical challenges',
    ch_h2: 'What went wrong, and what carries over to other projects.',
    ch_sub: 'Eight problems that cost us time. Each one comes with the number that exposed it and the lesson, which applies to any project that trains or evaluates a model.',
    ch_tag_data: 'Data',
    ch_tag_eval: 'Evaluation',
    ch_tag_train: 'Training',
    ch_tag_inf: 'Inference',
    ch_learn: 'Lesson:',
    ch1_h: 'An automatic ground truth is only as good as the pairing.',
    ch1_p: 'The PDF wraps long titles onto two lines, and the dataset builder read only the first. The key matched no row of the export, and 370 of 6,343 OpenVAS findings (5.8%) were dropped in silence. The verifier read the whole title and reported everything perfect: they were two different readers.',
    ch1_l: 'Builder and verifier share the same reading code, and what goes in and what comes out is counted. A ground truth without manual labelling still needs an audit.',
    ch2_h: 'Splitting by file is not enough.',
    ch2_p: 'Keeping the test reports out of training was the obvious part. But juice-shop also shows up in ZAP and Tenable, and the model could learn the same application through another tool. The test hosts were denied in every scanner, and the guard discarded 1,473 examples (1,274 by report, 199 by host).',
    ch2_l: 'Split training and test by entity (host, application, patient), not by file. And make the guard log what it rejected: that is the proof it ran.',
    ch3_h: 'Repeating runs measured nothing.',
    ch3_p: 'Ten passes of the local model over the 8 reports (80 executions) gave byte-identical results, and so did five passes reloading the model in between. Changing only the server version (Ollama 0.32.15 to 0.34.0), with the same weights, moved instances by +0.079.',
    ch3_l: 'Measure the variance before planning repetitions. At temperature 0, what moves the result is the environment, which has to be pinned and declared with every table.',
    ch4_h: 'The shape of training trades one field for another.',
    ch4_p: 'Same data, only the shape of the example changes. With one finding per example (v1), the model writes the prose well (description 0.755) and misses the structured fields (cvss 0.346, instances 0.423). With batches of findings (v2), it flips: cvss 0.790, instances 0.840, description 0.585. The mix of both shapes (v4) kept the prose and gave up part of the structure. Shuffling the block order (v5) raised instances and dropped insight from 0.655 to 0.255.',
    ch4_l: 'The pattern is known: in multi-task learning as the "seesaw phenomenon" (<a href="https://doi.org/10.1145/3383313.3412236" target="_blank" rel="noopener">Tang et al., 2020</a>); in LLM fine-tuning as ability conflicts caused by data composition (<a href="https://arxiv.org/abs/2310.05492" target="_blank" rel="noopener">Dong et al., 2024</a>). No version wins everywhere: choose by the fields that matter and declare the cost on the others.',
    ch5_h: 'The lowest loss gave zero records.',
    ch5_p: 'Among three models trained on the same data (v4 and two v5 variants), the one with the lowest validation loss (0.00064) returned zero records on the 8 test reports: about 19 tokens per call, an empty list, against some 4,500 for the sibling variant.',
    ch5_l: 'Loss measures how well the model imitates the next validation token, not whether it does the task. Pick the model by the task metric, run through the real pipeline.',
    ch6_h: 'One sentence in the prompt moved six fields.',
    ch6_p: 'One extra sentence in the OpenVAS prompt, meant to prevent an error in the finding name, fixed no case in any report. And it dropped solution (−0.252), references (−0.235) and description (−0.225), while raising cvss (+0.186). The sentence was reverted.',
    ch6_l: 'In a fine-tuned model the system prompt is part of the model: it was trained on that exact text. Version the prompt with the weights and treat any change as a new model that has to be measured again.',
    ch7_h: 'The JSON schema made the model skip fields.',
    ch7_p: 'With the schema in constrained decoding, the server (llama.cpp, through Ollama) only accepts optional keys in schema order, always moving forward. The base Qwen2.5 followed the key order of the prompt example; when it tried a key already left behind, the key was blocked and the field came out empty. The result: a score of 0 on 7 of the 11 Nessus fields, 4 of the 13 OpenVAS fields and 4 of the 9 Qualys fields, and 72.9% of the items omitted. With every key marked as required, none of those fields dropped to zero and omission fell to 39.3%, with no change to the model or the prompt.',
    ch7_l: 'Constrained decoding guarantees the shape, not the content, and the schema itself decides what the model can write. When comparing models on structured output, check that the schema is not choosing for them.',
    ch8_h: 'A low score is not always an error.',
    ch8_p: 'On OpenVAS, DeepSeek scored 0.65 on detection_method, against 0.98 for the fine-tuned model; on juice-shop, where 14 of the 18 findings are of type Log, it fell to 0.22. For those findings the PDF labels the section "Log Method", and DeepSeek put it in log_method, as the prompt says. The ground truth comes from the spreadsheet, which keeps the same text under detection_method, and the fine-tuned model learned that convention in training.',
    ch8_l: 'A ground truth built from the export carries the export\'s conventions. Before calling a low score an error, compare the output with the document: sometimes what differs is the label, not the extraction.',
    ph_prop: 'Proposal', ph_build: 'Build', ph_res: 'Results',
    at_kick: 'Activities', at_h2: 'The project, task by task.', at_sub: 'The course deliverables, in order: documents, presentations and code.',
    t1_h: 'Ideation with AI', t1_p: 'Choosing the topic and the first proposal, using AI tools to explore problems and solutions.',
    t2_h: 'Investigation and feasibility', t2_p: 'Problem, data, AI approach, related work and feasibility: the revised proposal.',
    t3_h: 'Specification and plan', t3_p: 'Problem specification, data, architecture, MVP, experimental plan, success criteria, schedule and risks.',
    t4_h: 'Proposal', t4_p: 'Problem, goal, architecture, AI decisions, data and an eight-step experimental plan.',
    t5_h: 'Initial development', t5_p: 'The first working version of the tool, delivered as a code repository.',
    t6_h: 'Context', t6_p: 'What a vulnerability scanner is and why its reports became a problem.',
    t7_h: 'How it works', t7_p: 'How a PDF becomes data, stage by stage, following one real finding, and how we will measure it.',
    t8_h: 'Results with a cloud model', t8_p: 'DeepSeek V4.1 Flash on the 8 test reports: the quality reference.',
    t9_h: 'Results with a local model', t9_p: 'Qwen2.5 1.5B without training: the same test, without the report leaving the organization.',
    t10_h: 'Results with the fine-tuned model', t10_p: 'The local model trained on the ground truth, and the three side by side.',
    tm_kick: 'Team', tm_h2: 'Who made it.',
    tm_cap: 'Applied AI Laboratory course, Federal University of Pampa, 2026. MulitaMiner is also a research project of the group; the code and the model are public.',
    lk_demo: 'Try the demo ↗', hero_demo: 'Try the demo ↗',
    lk_code: 'Code on GitHub ↗', lk_model: 'Model on Hugging Face ↗',
    ft: 'Applied AI Laboratory · UNIPAMPA · 2026', ft_fine: 'Beatriz Machado, Cristhian Kapelinski and Guilherme Klauberg',
    title: 'MulitaMiner · Applied AI Laboratory', table: 'Table', chart: 'Chart', slides: 'slides', pages: 'pages',
  };
  // Portuguese strings that live only in the script (everything else is read from the HTML).
  const PT = { title: document.title, table: 'Tabela', chart: 'Gráfico', slides: 'slides', pages: 'páginas', ch_train_t: 'Exemplos de treino por scanner',
    tb_field: 'Campo', f_sev_c: 'Severidade', f_port_c: 'Porta', f_id_c: 'Id do teste', na: 'não se aplica' };
  $$('[data-i18n]').forEach(el => { PT[el.dataset.i18n] = el.innerHTML; });
  let lang = root.lang === 'en' ? 'en' : 'pt-BR';
  const t = key => (lang === 'en' ? EN : PT)[key] ?? PT[key] ?? key;
  function fmt(v, d) { return v.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  const applyLang = () => {
    root.lang = lang;
    document.title = t('title');
    $$('[data-i18n]').forEach(el => { const v = t(el.dataset.i18n); if (v !== undefined) el.innerHTML = v; });
    $$('.task .meta').forEach(el => { el.textContent = el.textContent.replace(/slides|pages/, t('slides')).replace(/páginas|pages/, t('pages')); });
    $$('[data-num]').forEach(el => { el.textContent = fmt(+el.dataset.num); });
    $$('[data-pct]').forEach(el => { const v = +el.dataset.pct; el.textContent = (v > 0 && v < 0.05 ? '<' + fmt(0.1, 1) : fmt(v, 1)) + '%'; });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    // model name over each cell when the comparison table stacks on narrow screens
    $$('.cmp tbody tr').forEach(tr => $$('td', tr).forEach((td, k) => { td.dataset.model = SERIES[k].name(); }));
    drawCharts();
  };
  $$('.lang button').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang; try { localStorage.setItem('lang', lang === 'en' ? 'en' : 'pt'); } catch (e) {}
    applyLang();
  }));

  // ---- charts: thin grouped columns, 4px rounded caps, hairline grid, legend, hover tooltip, table twin ----
  const SERIES = [
    { key: 'local', name: () => t('m_local') },
    { key: 'tuned', name: () => t('m_tuned') },
    { key: 'cloud', name: () => t('m_cloud') },
  ];
  const SCANNERS = ['OpenVAS', 'Nessus', 'Qualys', 'ZAP'];
  const DATA = {
    recall: { cats: SCANNERS, max: 100, step: 25, unit: '%', dec: 1,
      values: { local: [83.0, 99.6, 95.9, 91.3], tuned: [100, 100, 100, 100], cloud: [100, 100, 100, 100] } },
    text: { cats: SCANNERS, max: 1, step: 0.25, unit: '', dec: 2,
      values: { local: [0.76, 0.62, 0.75, 0.33], tuned: [1.00, 1.00, 0.97, 1.00], cloud: [0.82, 1.00, 0.98, 1.00] } },
    train: { cats: ['OpenVAS', 'Qualys', 'Tenable VM', 'Nessus', 'ZAP'], max: 6000, step: 2000, unit: '', dec: 0, single: true,
      values: { tuned: [5763, 910, 391, 383, 89] } },
  };
  // Short fields, exact match per scanner; null = the scanner has no such field.
  const SHORT = [
    { g: 'f_sev_c', values: { local: [95, 96, 54, 100], tuned: [100, 100, 97, 100], cloud: [100, 100, 100, 100] } },
    { g: 'f_port_c', values: { local: [92, 99, 86, null], tuned: [100, 99, 100, null], cloud: [99, 100, 100, null] } },
    { g: 'f_id_c', values: { local: [null, 82, 98, 91], tuned: [null, 100, 100, 100], cloud: [null, 100, 100, 100] } },
  ];
  const tip = $('#tip');
  const showTip = (ev, text) => { tip.textContent = text; tip.hidden = false; moveTip(ev); };
  const moveTip = ev => { tip.style.left = (ev.clientX + 12) + 'px'; tip.style.top = (ev.clientY - 30) + 'px'; };
  const hideTip = () => { tip.hidden = true; };

  // Column with a 4px rounded top, square at the baseline.
  const bar = (x, y, w, h, cls) => {
    if (h <= 0) return '';
    const r = Math.min(4, w / 2, h);
    return `<path class="bar ${cls}" d="M${x} ${y + h} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h} Z"/>`;
  };
  const width = el => Math.max(300, Math.min(560, el.clientWidth || 560));

  // One grouped-column plot. Returns the SVG markup and the hover targets.
  function plot(spec, W, H, series) {
    const padL = 44, padR = 8, padT = 16, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const slot = plotW / spec.cats.length;
    const gap = 2, barW = Math.min(24, (slot * 0.62 - gap * (series.length - 1)) / series.length);
    const groupW = barW * series.length + gap * (series.length - 1);
    const y = v => padT + plotH - (v / spec.max) * plotH;
    let g = '<g class="grid">';
    for (let v = 0; v <= spec.max + 1e-9; v += spec.step) g += `<line x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}"/><text x="${padL - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v, spec.max <= 1 ? 2 : 0)}${spec.unit}</text>`;
    g += '</g>';
    let bars = '', labels = '', cats = '';
    const hits = [];
    spec.cats.forEach((c, i) => {
      const gx = padL + slot * i + (slot - groupW) / 2, cx = padL + slot * i + slot / 2;
      cats += `<text class="cat" x="${cx}" y="${H - 8}" text-anchor="middle">${c}</text>`;
      if (series.every(s => spec.values[s.key][i] == null)) {   // the scanner has no such field
        labels += `<text class="na" x="${cx}" y="${y(0) - 8}" text-anchor="middle">—</text>`;
        hits.push({ x: gx - gap, w: groupW + gap * 2, text: `${c}: ${t('na')}` });
        return;
      }
      const parts = [];
      series.forEach((s, k) => {
        const v = spec.values[s.key][i], x = gx + k * (barW + gap);
        if (v == null) return;
        const tp = y(v);
        bars += bar(x, tp, barW, padT + plotH - tp, s.key);
        if (spec.single || s.key === 'tuned' || v === 0) labels += `<text class="val" x="${x + barW / 2}" y="${tp - 5}" text-anchor="middle">${fmt(v, spec.dec)}${spec.unit}</text>`;
        parts.push(`${s.name()} ${fmt(v, spec.dec)}${spec.unit}`);
      });
      hits.push({ x: gx - gap, w: groupW + gap * 2, text: `${c}: ${spec.single ? parts[0].replace(/^\S+ /, '') : parts.join(' · ')}` });
    });
    const hitRects = hits.map((h, i) => `<rect class="hit" data-i="${i}" x="${h.x}" y="${padT}" width="${h.w}" height="${plotH}" tabindex="0"><title>${h.text}</title></rect>`).join('');
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img">${g}<g class="axis"><line x1="${padL}" x2="${W - padR}" y1="${y(0)}" y2="${y(0)}"/></g>${bars}${labels}${cats}${hitRects}</svg>`;
    return { svg, hits };
  }
  const legendOf = series => `<div class="legend">${series.map(s => `<span><i class="sw ${s.key}"></i>${s.name()}</span>`).join('')}</div>`;
  const cell = (v, spec) => v == null ? '—' : fmt(v, spec.dec) + spec.unit;
  function wire(el, hitsBySvg) {
    $$('svg', el).forEach((svg, n) => {
      svg.addEventListener('mousemove', ev => { const r = ev.target.closest('.hit'); if (r) showTip(ev, hitsBySvg[n][+r.dataset.i].text); else hideTip(); });
      svg.addEventListener('mouseleave', hideTip);
    });
    const table = $('table.twin', el), toggle = $('.toggle', el), plots = $('.plots', el);
    toggle.addEventListener('click', () => { table.hidden = !table.hidden; plots.hidden = !table.hidden; toggle.textContent = table.hidden ? t('table') : t('chart'); });
  }

  function drawChart(el, spec) {
    const series = spec.single ? [SERIES[1]] : SERIES;
    const { svg, hits } = plot(spec, width(el), 260, series);
    const title = el.dataset.titleKey ? `<div class="kick" style="margin:0 0 .5rem">${t(el.dataset.titleKey)}</div>` : '';
    const twin = `<table class="twin" hidden><thead><tr><th></th>${series.map(s => `<th>${spec.single ? t('ch_train_t') : s.name()}</th>`).join('')}</tr></thead><tbody>${spec.cats.map((c, i) => `<tr><th>${c}</th>${series.map(s => `<td>${cell(spec.values[s.key][i], spec)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    el.innerHTML = `${title}${spec.single ? '' : legendOf(series)}<div class="plots">${svg}</div><button type="button" class="toggle">${t('table')}</button>${twin}`;
    wire(el, [hits]);
  }

  // Short fields: three small multiples (one per field), same scale and legend.
  function drawMultiples(el) {
    const hitsBySvg = [];
    const plots = SHORT.map(f => {
      const spec = { cats: SCANNERS, max: 100, step: 50, unit: '%', dec: 0, values: f.values };
      const { svg, hits } = plot(spec, width(el), 150, SERIES);
      hitsBySvg.push(hits);
      return `<div class="multi"><div class="kick">${t(f.g)}</div>${svg}</div>`;
    }).join('');
    const spec = { unit: '%', dec: 0 };
    const twin = `<table class="twin" hidden><thead><tr><th>${t('tb_field')}</th><th>Scanner</th>${SERIES.map(s => `<th>${s.name()}</th>`).join('')}</tr></thead><tbody>${SHORT.map(f => SCANNERS.map((c, i) => `<tr><th>${i === 0 ? t(f.g) : ''}</th><td style="text-align:left">${c}</td>${SERIES.map(s => `<td>${cell(f.values[s.key][i], spec)}</td>`).join('')}</tr>`).join('')).join('')}</tbody></table>`;
    el.innerHTML = `${legendOf(SERIES)}<div class="plots">${plots}</div><button type="button" class="toggle">${t('table')}</button>${twin}`;
    wire(el, hitsBySvg);
  }

  function drawCharts() {
    drawChart($('#chart-train'), DATA.train);
    drawChart($('#chart-recall'), DATA.recall);
    drawChart($('#chart-text'), DATA.text);
    drawMultiples($('#chart-short'));
  }
  // Activities strip: arrows move one card; the right-edge fade goes away at the end.
  const strip = $('#tasks'), prev = $('#tasks-prev'), next = $('#tasks-next');
  const stepOf = () => { const c = strip.querySelector('.task'); return c ? c.getBoundingClientRect().width + 16 : 300; };
  const syncStrip = () => {
    const max = strip.scrollWidth - strip.clientWidth - 1;
    prev.disabled = strip.scrollLeft <= 0; next.disabled = strip.scrollLeft >= max;
    strip.classList.toggle('at-end', strip.scrollLeft >= max);
  };
  prev.addEventListener('click', () => strip.scrollBy({ left: -stepOf(), behavior: 'smooth' }));
  next.addEventListener('click', () => strip.scrollBy({ left: stepOf(), behavior: 'smooth' }));
  strip.addEventListener('scroll', syncStrip, { passive: true });
  addEventListener('resize', syncStrip);
  syncStrip();

  let resizeTimer;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(drawCharts, 150); });
  applyLang();
})();
