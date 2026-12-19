/* ============================================================
   一页一周 · 纸感手帐
   纯前端、离线优先、数据保存在 localStorage
   ============================================================ */
const STORAGE_KEY = 'yiyizhou-v1';

const BUCKET_ITEMS = [
  '看一次日出','看一次日落','一个人去旅行','学会游泳','学一道拿手菜',
  '给父母做一顿饭','写一封信给未来的自己','读完 50 本书','学会一门乐器','看一场演唱会',
  '去一次海边','去一次雪山','看一次极光（如有机会）','养一盆植物并把它养大','养一只小动物',
  '学会骑自行车','学会一项新运动','跑一次 5 公里','跑一次半程马拉松','登一次山看日出',
  '露营一次','看一次星空','学会拍照并拍一组满意的照片','学一项手工','做一次志愿者',
  '献血一次','帮助一个陌生人','给朋友准备一次惊喜','组织一次朋友聚会','和喜欢的人看一场电影',
  '去一次游乐园','去一次博物馆','去一次美术馆','看一次话剧','看一次音乐剧',
  '看一次相声','看一次烟花','逛一次夜市','吃一次从未吃过的食物','学做一次甜点',
  '学会做咖啡','写一篇完整的小说','写一首诗','画一幅画','学会一门新语言的基础',
  '考一个专业证书','发表一篇文章','做一次公开演讲','学会一项办公软件高级技能','写一个自己的小程序',
  '做一个自己的网站','整理一份个人作品集','拍一支短片','剪辑一支视频','做一次播客',
  '学会一项理财知识','存下第一笔应急基金','做一次预算并坚持一个月','断舍离一次房间','早起一周',
  '坚持冥想一个月','坚持写日记一个月','坚持运动三个月','戒掉一个坏习惯','学会拒绝一次',
  '一个人吃一顿大餐','一个人看一场电影','一个人逛一次街','去看一次海豚/鲸鱼','去一次动物园',
  '去一次植物园','去一次古镇','坐一次绿皮火车','坐一次飞机','去一次国外旅行',
  '学会一门外语的日常对话','参加一次读书会','加入一个兴趣社团','认识一个新朋友并保持联系','和父母拍一张合照',
  '拍一张全家福','给爷爷奶奶/外公外婆打个电话','陪家人过一个小长假','学会做一道家乡菜','参加一次朋友的婚礼',
  '参加一次毕业典礼','拿到一次奖学金','完成一次实习','拿到一份心仪的 offer','第一次做项目负责人',
  '在公开场合领一次奖','写一份年度总结','做一个五年计划','完成一次 30 天挑战','体验一次盲盒/抽奖',
  '看一次流星雨','去一次温泉','体验一次滑雪','做一次全身按摩/体检','原谅自己一次'
];

const TEMPLATES = [
  {
    id: 'bucket',
    title: '人生一百件小事',
    emoji: '🌱',
    desc: '把想体验的都写下来，一件一件慢慢打勾。',
    items: BUCKET_ITEMS
  },
  {
    id: 'year',
    title: '年度愿望清单',
    emoji: '✨',
    desc: '一年十二个月，每个月做一件让自己记得住的事。',
    items: ['看一场雪', '去一次海边', '学会做一道菜', '读 12 本书', '拍一组照片', '完成一次长途旅行',
            '看一场演唱会', '学会一项新技能', '陪家人过一个节', '存下一笔钱', '坚持运动一个月', '写一份年度总结']
  },
  {
    id: 'reading',
    title: '阅读清单',
    emoji: '📚',
    desc: '不追求数量，只读真正想读的那几本。',
    items: ['一本小说', '一本传记', '一本历史', '一本哲学', '一本心理学', '一本科学', '一本诗歌',
            '一本随笔', '一本专业书', '一本一直想读却没开始的书']
  },
  {
    id: 'movie',
    title: '观影清单',
    emoji: '🎬',
    desc: '留给周末晚上的一份片单。',
    items: ['一部经典老片', '一部纪录片', '一部长篇剧集', '一部动画', '一部悬疑片', '一部喜剧',
            '一部爱情片', '一部科幻片', '一部朋友推荐的电影', '一部一直没时间看的电影']
  },
  {
    id: 'habit',
    title: '习惯打卡',
    emoji: '🌞',
    desc: '从小到不可能失败的习惯开始。',
    items: ['早起喝水', '拉伸 10 分钟', '散步 20 分钟', '睡前不刷手机', '读 5 页书',
            '写三行日记', '整理桌面', '对一个人说谢谢']
  }
];

/* ---------- 工具 ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
const pad2 = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dateKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a, b) => dateKey(a) === dateKey(b);
const getMonday = (d) => {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(startOfDay(d), diff);
};
const DAY_NAMES = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
}

/* ---------- 状态 ---------- */
function newTask(text) {
  return { id: uid(), text, done: false, doneAt: null, createdAt: Date.now() };
}

function defaultState() {
  return {
    version: 1,
    createdAt: Date.now(),
    weeks: {},
    lists: [
      {
        id: 'bucket',
        title: '人生一百件小事',
        emoji: '🌱',
        createdAt: Date.now(),
        items: BUCKET_ITEMS.map(newTask)
      }
    ],
    diaries: {}
  };
}

let state = null;
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) state = JSON.parse(raw);
} catch (e) {
  state = null;
}
if (!state || typeof state !== 'object' || !state.weeks || !Array.isArray(state.lists)) {
  state = defaultState();
}
state.diaries = state.diaries || {};
state.weeks = state.weeks || {};

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    toast('存储空间不足，建议导出备份');
  }
}

function getWeekData(wk) {
  if (!state.weeks[wk]) {
    state.weeks[wk] = { days: [[], [], [], [], [], [], []], tray: [] };
  }
  return state.weeks[wk];
}

function weekKeyOf(d) {
  return dateKey(getMonday(d));
}

function compressImage(file, maxSide = 1024, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/* ---------- 查找 ---------- */
function findWeekTask(id) {
  for (const wk in state.weeks) {
    const w = state.weeks[wk];
    for (let i = 0; i < 7; i++) {
      const idx = w.days[i].findIndex((t) => t.id === id);
      if (idx >= 0) return { task: w.days[i][idx], container: w.days[i], idx, weekKey: wk, day: i, type: 'day' };
    }
    const idx = w.tray.findIndex((t) => t.id === id);
    if (idx >= 0) return { task: w.tray[idx], container: w.tray, idx, weekKey: wk, day: null, type: 'tray' };
  }
  return null;
}

function findListTask(id) {
  for (const list of state.lists) {
    const idx = list.items.findIndex((t) => t.id === id);
    if (idx >= 0) return { list, task: list.items[idx], idx };
  }
  return null;
}

/* ---------- 渲染：周计划 ---------- */
let currentWeekStart = getMonday(new Date());
let mobilePage = 0;
let diaryDate = startOfDay(new Date());
const expandedLists = new Set();
let yearbookDate = startOfDay(new Date());

const parseDateKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

function taskHTML(t) {
  return `<div class="task ${t.done ? 'done' : ''}" data-id="${t.id}">
    <button class="task-check ${t.done ? 'on' : ''}" data-act="toggle" aria-label="完成"></button>
    <span class="task-text">${esc(t.text)}</span>
    <button class="task-del" data-act="del" aria-label="删除">×</button>
  </div>`;
}

function weekRangeLabel(start) {
  const end = addDays(start, 6);
  if (start.getMonth() === end.getMonth()) {
    return `${start.getMonth() + 1} 月 ${start.getDate()} 日 — ${end.getDate()} 日`;
  }
  return `${start.getMonth() + 1} 月 ${start.getDate()} 日 — ${end.getMonth() + 1} 月 ${end.getDate()} 日`;
}

function renderWeek() {
  const start = currentWeekStart;
  const end = addDays(start, 6);
  $('#week-range').textContent = weekRangeLabel(start);
  $('#week-sub').textContent = `${start.getFullYear()} 年 · 第 ${isoWeek(start)} 周`;
  const data = getWeekData(weekKeyOf(start));
  const dayList = $('#day-list');
  dayList.innerHTML = DAY_NAMES.map((name, i) => {
    const d = addDays(start, i);
    const tasks = data.days[i];
    return `<div class="day-row ${i >= 5 ? 'weekend' : ''}" data-drop="day-${i}">
      <div class="day-meta">
        <span class="day-name">${name}</span>
        <span class="day-date">${d.getMonth() + 1}/${d.getDate()}</span>
        <button class="day-add" data-day="${i}" aria-label="添加到${name}">＋</button>
      </div>
      <div class="day-tasks">${tasks.map(taskHTML).join('')}</div>
    </div>`;
  }).join('');
  const tray = $('#tray-list');
  tray.innerHTML = data.tray.length
    ? data.tray.map(taskHTML).join('')
    : `<div class="tray-empty">这里还空着<br>写下本周还没定时间的小事</div>`;
  applyMobilePage();
}

function applyMobilePage() {
  const single = window.innerWidth <= 760;
  const book = $('#book');
  book.classList.toggle('single', single);
  const pages = [$('#page-plan'), $('#page-tray')];
  pages.forEach((p, i) => p.classList.toggle('active', !single || i === mobilePage));
  $$('#mobile-page-tabs button').forEach((b) => b.classList.toggle('active', Number(b.dataset.mobilePage) === mobilePage));
}

function flipWeek(delta) {
  const book = $('#book');
  book.classList.remove('flipping');
  void book.offsetWidth;
  book.classList.add('flipping');
  setTimeout(() => {
    currentWeekStart = addDays(currentWeekStart, delta * 7);
    renderWeek();
  }, 180);
  setTimeout(() => book.classList.remove('flipping'), 700);
}

let touchStart = null;
function initSwipe() {
  const bind = (el, onFlip) => {
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
    }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (!touchStart) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStart.x;
      const dy = t.clientY - touchStart.y;
      if (Date.now() - touchStart.t < 600 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        onFlip(dx < 0 ? 1 : -1);
      }
      touchStart = null;
    }, { passive: true });
  };
  bind($('#book'), flipWeek);
  bind($('#yearbook-book'), flipYearbook);
}

/* ---------- 渲染：清单 ---------- */
function listItemHTML(it) {
  return `<div class="list-item ${it.done ? 'done' : ''}" data-id="${it.id}" data-kind="list">
    <button class="task-check ${it.done ? 'on' : ''}" data-act="toggle" aria-label="完成"></button>
    <span class="list-item-text">${esc(it.text)}</span>
    <button class="task-del" data-act="del" aria-label="删除">×</button>
  </div>`;
}

function renderLists() {
  const container = $('#lists-container');
  if (!state.lists.length) {
    container.innerHTML = `<div class="tray-empty">还没有清单<br>去「灵感」里导入一份吧</div>`;
    return;
  }
  container.innerHTML = state.lists.map((list) => {
    const total = list.items.length;
    const done = list.items.filter((i) => i.done).length;
    const expanded = expandedLists.has(list.id) || total <= 8;
    const shown = expanded ? list.items : list.items.slice(0, 8);
    const pct = total ? Math.round((done / total) * 100) : 0;
    return `<div class="list-card" data-list-id="${list.id}">
      <div class="list-head">
        <div class="list-title-wrap">
          <span class="list-emoji">${list.emoji || '📋'}</span>
          <h3 class="list-title">${esc(list.title)}</h3>
        </div>
        <button class="list-del" data-act="del-list" aria-label="删除清单">×</button>
      </div>
      <div class="list-meta"><span>${done} / ${total} 已完成</span><span>${pct}%</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="list-items">${shown.map(listItemHTML).join('')}</div>
      ${total > 8 ? `<button class="list-more" data-act="expand-list">${expanded ? '收起' : `展开全部 ${total} 项`}</button>` : ''}
      <form class="list-add" data-list-id="${list.id}">
        <input type="text" placeholder="加一条…" maxlength="80" autocomplete="off" />
        <button type="submit" aria-label="添加">＋</button>
      </form>
    </div>`;
  }).join('');
}

/* ---------- 渲染：年度日记本（周书本，左右双页） ---------- */
function renderYearbook() {
  const day = yearbookDate;
  const weekStart = getMonday(day);
  const weekKey = weekKeyOf(weekStart);
  const data = getWeekData(weekKey);
  const y0 = day.getFullYear();
  $('#year-label').textContent = `${day.getMonth() + 1} 月`;
  const sel = $('#year-select');
  let years = '';
  for (let y = y0 - 5; y <= y0 + 5; y++) years += `<option value="${y}"${y === y0 ? ' selected' : ''}>${y}</option>`;
  sel.innerHTML = years;

  const left = DAY_NAMES.map((name, i) => {
    const d = addDays(weekStart, i);
    const tasks = data.days[i] || [];
    const isSel = dateKey(d) === dateKey(day);
    const isToday = dateKey(d) === dateKey(new Date());
    const shown = tasks.slice(0, 3);
    const more = tasks.length > 3 ? `<div class="yb-more">+${tasks.length - 3}</div>` : '';
    return `<div class="yb-day${isSel ? ' selected' : ''}${isToday ? ' today' : ''}" data-date="${dateKey(d)}">
      <div class="yb-day-meta"><span class="yb-day-num">${d.getDate()}</span><span class="yb-day-name">${name}</span></div>
      <div class="yb-day-tasks">${shown.map((t) => `<div class="yb-task${t.done ? ' done' : ''}"><span class="yb-dot"></span><span>${esc(t.text)}</span></div>`).join('')}${more}</div>
    </div>`;
  }).join('');

  const diary = state.diaries[dateKey(day)] || { text: '', mood: '', images: [] };
  const hasContent = (diary.text || '').trim() || (diary.images || []).length;
  const content = hasContent
    ? `${esc(diary.text || '')}${(diary.images || []).length ? `<div class="year-thumbs">${diary.images.slice(0, 6).map((src) => `<img src="${src}" alt="">`).join('')}</div>` : ''}`
    : `<div class="year-empty">还没有写下这一天<br>点击这里开始记录</div>`;

  $('#year-page-left').innerHTML = `<div class="year-page-head">
      <span class="year-month-title">${weekStart.getMonth() + 1} 月 | 第${isoWeek(weekStart)}周</span>
      <span class="year-page-count">${weekStart.getFullYear()}</span>
    </div>
    <div class="yb-days">${left}</div>`;
  $('#year-page-right').innerHTML = `<div class="yb-day-head">
      <span class="yb-day-title">${day.getDate()} | ${DAY_NAMES[(day.getDay() + 6) % 7]}</span>
      <span class="yb-day-sub">${day.getMonth() + 1} 月 ${day.getDate()} 日${diary.mood ? ' · ' + diary.mood : ''}</span>
    </div>
    <div class="yb-note">${content}</div>`;
  const book = $('#yearbook-book');
  book.classList.remove('single');
  $('#year-page-left').classList.add('active');
  $('#year-page-right').classList.add('active');
}

function flipYearbook(delta) {
  const book = $('#yearbook-book');
  book.classList.remove('flipping');
  void book.offsetWidth;
  book.classList.add('flipping');
  setTimeout(() => {
    yearbookDate = addDays(yearbookDate, delta * 7);
    renderYearbook();
  }, 180);
  setTimeout(() => book.classList.remove('flipping'), 700);
}

function setYearbookYear(year) {
  const maxDay = new Date(year, yearbookDate.getMonth() + 1, 0).getDate();
  yearbookDate = new Date(year, yearbookDate.getMonth(), Math.min(yearbookDate.getDate(), maxDay));
  renderYearbook();
}

async function shareYearbook() {
  const day = yearbookDate;
  const weekStart = getMonday(day);
  const data = getWeekData(weekKeyOf(weekStart));
  const diary = state.diaries[dateKey(day)];
  const lines = [`${day.getFullYear()} 年 ${day.getMonth() + 1} 月 ${day.getDate()} 日`];
  const tasks = data.days[(day.getDay() + 6) % 7] || [];
  if (tasks.length) lines.push('计划：' + tasks.map((t) => (t.done ? '✓ ' : '○ ') + t.text).join('；'));
  if (diary && (diary.text || '').trim()) lines.push('日记：' + diary.text.trim());
  const text = lines.join('\n');
  try {
    if (navigator.share) await navigator.share({ title: '一页一周', text });
    else { await navigator.clipboard.writeText(text); toast('已复制到剪贴板'); }
  } catch (e) {}
}

/* ---------- 渲染：日记 ---------- */
function getCompletedOn(key) {
  const cards = [];
  const check = (ts) => ts && dateKey(new Date(ts)) === key;
  for (const wk in state.weeks) {
    const w = state.weeks[wk];
    for (let i = 0; i < 7; i++) {
      for (const t of w.days[i]) {
        if (t.done && check(t.doneAt)) cards.push({ label: '周计划', text: t.text });
      }
    }
    for (const t of w.tray) {
      if (t.done && check(t.doneAt)) cards.push({ label: '待安排', text: t.text });
    }
  }
  for (const list of state.lists) {
    for (const t of list.items) {
      if (t.done && check(t.doneAt)) cards.push({ label: list.title, text: t.text });
    }
  }
  return cards;
}

function renderDiary() {
  const key = dateKey(diaryDate);
  $('#diary-date').textContent = `${diaryDate.getFullYear()} 年 ${diaryDate.getMonth() + 1} 月 ${diaryDate.getDate()} 日`;
  $('#diary-weekday').textContent = new Intl.DateTimeFormat('zh-CN', { weekday: 'long' }).format(diaryDate);
  const d = state.diaries[key] || { text: '', mood: '' };
  const ta = $('#diary-text');
  if (ta.value !== (d.text || '')) ta.value = d.text || '';
  const images = d.images || [];
  $('#diary-images').innerHTML = images.map((src, i) => `<div class="diary-thumb">
      <img src="${src}" alt="">
      <button type="button" data-remove-img="${i}" aria-label="删除图片">×</button>
    </div>`).join('');
  $$('#mood-row button').forEach((b) => b.classList.toggle('active', b.dataset.mood === d.mood));
  const cards = getCompletedOn(key);
  $('#auto-cards').innerHTML = `<div class="auto-cards-title">今日完成 · ${cards.length}</div>` +
    (cards.length
      ? cards.map((c) => `<div class="auto-card"><span class="ac-label">${esc(c.label)}</span>${esc(c.text)}</div>`).join('')
      : `<div class="auto-empty">今天还没有完成的事项。<br>做完了，会自动出现在这里。</div>`);
}

/* ---------- 渲染：灵感 ---------- */
function renderInspiration() {
  $('#inspo-grid').innerHTML = TEMPLATES.map((t) => `<div class="inspo-card" data-template="${t.id}">
    <div class="inspo-top"><span class="inspo-emoji">${t.emoji}</span><h3 class="inspo-title">${esc(t.title)}</h3></div>
    <p class="inspo-desc">${esc(t.desc)}</p>
    <div class="inspo-preview">
      ${t.items.slice(0, 3).map((x) => `<span>· ${esc(x)}</span>`).join('')}
      <span>… 共 ${t.items.length} 项</span>
    </div>
    <button class="inspo-btn" data-import="${t.id}">导入为我的清单</button>
  </div>`).join('');
}

/* ---------- 渲染：总入口 ---------- */
function renderAll() {
  renderWeek();
  renderLists();
  renderDiary();
  renderYearbook();
  renderInspiration();
}

/* ---------- 弹层 ---------- */
function showModal(html, onMount) {
  const backdrop = $('#modal-backdrop');
  const modal = $('#modal');
  modal.innerHTML = html;
  backdrop.classList.remove('hidden');
  backdrop.setAttribute('aria-hidden', 'false');
  if (onMount) onMount(modal);
}

function hideModal() {
  const backdrop = $('#modal-backdrop');
  backdrop.classList.add('hidden');
  backdrop.setAttribute('aria-hidden', 'true');
  $('#modal').innerHTML = '';
}

function promptModal(title, initial, placeholder, onSave) {
  showModal(`<h3>${esc(title)}</h3>
    <p class="muted">写在纸上之前，先放进脑子里。</p>
    <input class="modal-input" id="prompt-input" value="${esc(initial || '')}" placeholder="${esc(placeholder || '')}" maxlength="80" autocomplete="off" />
    <div class="modal-actions">
      <button data-close>取消</button>
      <button class="primary" id="prompt-save">确定</button>
    </div>`, (modal) => {
    const input = modal.querySelector('#prompt-input');
    input.focus();
    try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) {}
    const save = () => {
      const v = input.value.trim();
      if (!v) return;
      hideModal();
      onSave(v);
    };
    modal.querySelector('#prompt-save').addEventListener('click', save);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    modal.querySelector('[data-close]').addEventListener('click', hideModal);
  });
}

function confirmModal(title, text, onConfirm) {
  showModal(`<h3>${esc(title)}</h3>
    <p class="muted">${esc(text)}</p>
    <div class="modal-actions">
      <button data-close>取消</button>
      <button class="danger" id="confirm-ok">确定</button>
    </div>`, (modal) => {
    modal.querySelector('[data-close]').addEventListener('click', hideModal);
    modal.querySelector('#confirm-ok').addEventListener('click', () => { hideModal(); onConfirm(); });
  });
}

/* ---------- 任务操作 ---------- */
function toggleTask(id, isList) {
  if (isList) {
    const f = findListTask(id);
    if (!f) return;
    f.task.done = !f.task.done;
    f.task.doneAt = f.task.done ? Date.now() : null;
  } else {
    const f = findWeekTask(id);
    if (!f) return;
    f.task.done = !f.task.done;
    f.task.doneAt = f.task.done ? Date.now() : null;
  }
  save();
  renderAll();
}

function deleteTask(id, isList) {
  if (isList) {
    const f = findListTask(id);
    if (!f) return;
    f.list.items.splice(f.idx, 1);
  } else {
    const f = findWeekTask(id);
    if (!f) return;
    f.container.splice(f.idx, 1);
  }
  save();
  renderAll();
}

function moveTask(id, target) {
  const info = findWeekTask(id);
  if (!info) return;
  const data = getWeekData(info.weekKey);
  if (info.type === 'day' && target === info.day) return;
  if (info.type === 'tray' && target === 'tray') return;
  info.container.splice(info.idx, 1);
  if (target === 'tray') data.tray.push(info.task);
  else data.days[Number(target)].push(info.task);
  save();
  renderAll();
  toast(target === 'tray' ? '已移到待安排' : `已移到${DAY_NAMES[Number(target)]}`);
}

function addTaskToDay(day) {
  promptModal(`添加到${DAY_NAMES[day]}`, '', '写一件具体的小事…', (text) => {
    const data = getWeekData(weekKeyOf(currentWeekStart));
    data.days[day].push(newTask(text));
    save();
    renderAll();
  });
}

function openWeekTaskSheet(id) {
  const info = findWeekTask(id);
  if (!info) return;
  const html = `<h3>${esc(info.task.text)}</h3>
    <p class="muted">点击选择要放到的位置。</p>
    <div class="sheet-list">
      ${info.type === 'day' ? '<button data-move="tray">移到「待安排」</button>' : ''}
      ${DAY_NAMES.map((n, i) => `<button data-move="${i}" class="${info.type === 'day' && info.day === i ? 'chosen' : ''}">${info.type === 'day' && info.day === i ? '✓ ' : ''}${n}</button>`).join('')}
      <button data-edit="1">编辑文字</button>
      <button data-toggle="1">${info.task.done ? '取消完成' : '标记完成'}</button>
      <button class="danger" data-del="1">删除</button>
    </div>`;
  showModal(html, (modal) => {
    modal.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.move !== undefined) {
        hideModal();
        moveTask(id, b.dataset.move === 'tray' ? 'tray' : Number(b.dataset.move));
      } else if (b.dataset.edit) {
        hideModal();
        promptModal('编辑任务', info.task.text, '', (v) => {
          info.task.text = v;
          save();
          renderAll();
        });
      } else if (b.dataset.toggle) {
        hideModal();
        toggleTask(id, false);
      } else if (b.dataset.del) {
        hideModal();
        deleteTask(id, false);
      }
    });
  });
}

function openListTaskSheet(id) {
  const f = findListTask(id);
  if (!f) return;
  showModal(`<h3>${esc(f.task.text)}</h3>
    <div class="sheet-list">
      <button data-edit="1">编辑文字</button>
      <button data-toggle="1">${f.task.done ? '取消完成' : '标记完成'}</button>
      <button class="danger" data-del="1">删除</button>
    </div>`, (modal) => {
    modal.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.edit) {
        hideModal();
        promptModal('编辑条目', f.task.text, '', (v) => {
          f.task.text = v;
          save();
          renderAll();
        });
      } else if (b.dataset.toggle) {
        hideModal();
        toggleTask(id, true);
      } else if (b.dataset.del) {
        hideModal();
        deleteTask(id, true);
      }
    });
  });
}

/* ---------- 清单 / 模板操作 ---------- */
function importTemplate(templateId) {
  const t = TEMPLATES.find((x) => x.id === templateId);
  if (!t) return;
  const existing = state.lists.filter((l) => l.title === t.title).length;
  const title = existing ? `${t.title}（${existing + 1}）` : t.title;
  const list = {
    id: uid(),
    title,
    emoji: t.emoji,
    createdAt: Date.now(),
    items: t.items.map(newTask)
  };
  state.lists.push(list);
  save();
  switchTab('lists');
  toast(`已导入「${title}」`);
}

function deleteList(listId) {
  state.lists = state.lists.filter((l) => l.id !== listId);
  expandedLists.delete(listId);
  save();
  renderAll();
}

/* ---------- 标签页 ---------- */
function switchTab(tab) {
  $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${tab}`));
  $$('#bottom-nav button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  try { history.replaceState(null, '', '#' + tab); } catch (e) {}
  if (tab === 'week') renderWeek();
  if (tab === 'lists') renderLists();
  if (tab === 'diary') renderDiary();
  if (tab === 'yearbook') renderYearbook();
  if (tab === 'inspiration') renderInspiration();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- 设置 / 数据 ---------- */
function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `yiyizhou-backup-${dateKey(new Date())}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('已导出备份');
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || typeof data !== 'object' || !data.weeks || !Array.isArray(data.lists)) {
        throw new Error('文件格式不对');
      }
      data.diaries = data.diaries || {};
      state = data;
      save();
      hideModal();
      currentWeekStart = getMonday(new Date());
      renderAll();
      toast('导入成功');
    } catch (err) {
      alert('导入失败：' + err.message);
    }
  };
  reader.readAsText(file);
}

function openSettings() {
  showModal(`<h3>设置与数据</h3>
    <p class="muted">所有内容只保存在这台设备的浏览器里。换手机或清缓存前，记得先导出备份。</p>
    <div class="setting-item"><div><b>导出备份</b><small>下载一个 JSON 文件</small></div><button class="primary" id="btn-export">导出</button></div>
    <div class="setting-item"><div><b>导入备份</b><small>选择之前导出的 JSON</small></div><button id="btn-import">导入</button></div>
    <input type="file" id="import-file" accept="application/json,.json" style="display:none" />
    <div class="setting-item"><div><b>安装到主屏幕</b><small>手机浏览器菜单 → 添加到主屏幕</small></div></div>
    <div class="setting-item"><div><b>清空所有数据</b><small>无法恢复，请先导出备份</small></div><button class="danger" id="btn-reset">清空</button></div>`, (modal) => {
    modal.querySelector('#btn-export').addEventListener('click', exportData);
    modal.querySelector('#btn-import').addEventListener('click', () => modal.querySelector('#import-file').click());
    modal.querySelector('#import-file').addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) importData(e.target.files[0]);
    });
    modal.querySelector('#btn-reset').addEventListener('click', () => {
      hideModal();
      confirmModal('清空所有数据？', '周计划、清单、日记都会消失，且无法恢复。', () => {
        state = defaultState();
        save();
        currentWeekStart = getMonday(new Date());
        renderAll();
        toast('已清空');
      });
    });
  });
}

/* ---------- Toast ---------- */
let toastTimer = null;
function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
}

/* ---------- 事件绑定 ---------- */
function bindEvents() {
  $('#prev-week').addEventListener('click', () => flipWeek(-1));
  $('#next-week').addEventListener('click', () => flipWeek(1));
  $('#diary-prev').addEventListener('click', () => {
    diaryDate = addDays(diaryDate, -1);
    renderDiary();
  });
  $('#diary-next').addEventListener('click', () => {
    diaryDate = addDays(diaryDate, 1);
    renderDiary();
  });

  $('#year-prev').addEventListener('click', () => flipYearbook(-1));
  $('#year-next').addEventListener('click', () => flipYearbook(1));
  $('#year-select').addEventListener('change', (e) => setYearbookYear(Number(e.target.value)));
  $('#year-share').addEventListener('click', shareYearbook);
  $('#year-back').addEventListener('click', () => {
    currentWeekStart = getMonday(new Date());
    switchTab('week');
  });
  $('#yearbook-book').addEventListener('click', (e) => {
    const dayEl = e.target.closest('.yb-day');
    if (dayEl && dayEl.dataset.date) {
      yearbookDate = parseDateKey(dayEl.dataset.date);
      renderYearbook();
      return;
    }
    if (e.target.closest('#year-page-right')) {
      diaryDate = yearbookDate;
      switchTab('diary');
    }
  });

  $('#bottom-nav').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (b) switchTab(b.dataset.tab);
  });

  $('#mobile-page-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-mobile-page]');
    if (!b) return;
    mobilePage = Number(b.dataset.mobilePage);
    const book = $('#book');
    book.classList.remove('flipping');
    void book.offsetWidth;
    book.classList.add('flipping');
    applyMobilePage();
    setTimeout(() => book.classList.remove('flipping'), 700);
  });

  $('#tray-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#tray-input');
    const text = input.value.trim();
    if (!text) return;
    getWeekData(weekKeyOf(currentWeekStart)).tray.push(newTask(text));
    input.value = '';
    save();
    renderWeek();
    input.focus();
  });

  $('#lists-container').addEventListener('submit', (e) => {
    const form = e.target.closest('.list-add');
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector('input');
    const text = input.value.trim();
    if (!text) return;
    const list = state.lists.find((l) => l.id === form.dataset.listId);
    if (!list) return;
    list.items.push(newTask(text));
    expandedLists.add(list.id);
    input.value = '';
    save();
    renderLists();
    renderDiary();
    toast('已加入清单');
  });

  $('#inspo-grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-import]');
    if (b) importTemplate(b.dataset.import);
  });

  $('#diary-text').addEventListener('input', (e) => {
    const key = dateKey(diaryDate);
    if (!state.diaries[key]) state.diaries[key] = { text: '', mood: '', images: [] };
    state.diaries[key].text = e.target.value;
    clearTimeout(window.__diaryTimer);
    window.__diaryTimer = setTimeout(save, 350);
  });

  $('#diary-image-input').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const key = dateKey(diaryDate);
    if (!state.diaries[key]) state.diaries[key] = { text: '', mood: '', images: [] };
    if (!state.diaries[key].images) state.diaries[key].images = [];
    for (const file of files) {
      try {
        const dataUrl = await compressImage(file);
        state.diaries[key].images.push(dataUrl);
      } catch (err) {
        console.error(err);
      }
    }
    save();
    renderDiary();
    e.target.value = '';
    toast('已添加图片');
  });

  $('#diary-images').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-img]');
    if (!btn) return;
    const key = dateKey(diaryDate);
    const d = state.diaries[key];
    if (!d || !Array.isArray(d.images)) return;
    d.images.splice(Number(btn.dataset.removeImg), 1);
    save();
    renderDiary();
  });

  $('#mood-row').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-mood]');
    if (!b) return;
    const key = dateKey(diaryDate);
    if (!state.diaries[key]) state.diaries[key] = { text: '', mood: '' };
    state.diaries[key].mood = state.diaries[key].mood === b.dataset.mood ? '' : b.dataset.mood;
    save();
    renderDiary();
  });

  $('#btn-settings').addEventListener('click', openSettings);

  document.addEventListener('click', (e) => {
    const dayAdd = e.target.closest('.day-add');
    if (dayAdd) {
      addTaskToDay(Number(dayAdd.dataset.day));
      return;
    }

    const actBtn = e.target.closest('[data-act]');
    if (actBtn) {
      const act = actBtn.dataset.act;
      const card = actBtn.closest('.list-card');
      if (act === 'del-list' && card) {
        confirmModal('删除这份清单？', '清单里的条目会一起被删除。', () => deleteList(card.dataset.listId));
        return;
      }
      if (act === 'expand-list' && card) {
        const id = card.dataset.listId;
        if (expandedLists.has(id)) expandedLists.delete(id); else expandedLists.add(id);
        renderLists();
        return;
      }
      const taskEl = actBtn.closest('.task, .list-item');
      if (!taskEl) return;
      const id = taskEl.dataset.id;
      const isList = taskEl.dataset.kind === 'list';
      if (act === 'toggle') toggleTask(id, isList);
      else if (act === 'del') deleteTask(id, isList);
      return;
    }

    const taskEl = e.target.closest('.task, .list-item');
    if (taskEl) {
      if (taskEl.dataset.kind === 'list') openListTaskSheet(taskEl.dataset.id);
      else openWeekTaskSheet(taskEl.dataset.id);
    }
  });

  $('#modal-backdrop').addEventListener('click', (e) => {
    if (e.target === $('#modal-backdrop')) hideModal();
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    applyMobilePage();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderYearbook, 150);
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideModal(); });
}

/* ---------- 启动 ---------- */
function init() {
  bindEvents();
  initSwipe();
  renderAll();
  const hash = (location.hash || '').replace('#', '');
  if (['week', 'lists', 'diary', 'yearbook', 'inspiration'].includes(hash)) switchTab(hash);
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
}

document.addEventListener('DOMContentLoaded', init);
