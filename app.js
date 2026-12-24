/* ============================================================
   一页一周 · 纸感手帐
   纯前端、离线优先；数据保存在 IndexedDB（图片 Blob），兼容旧 localStorage 迁移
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
    diaries: {},
    longTerm: [],
    fixed: []
  };
}

/* ---------- IndexedDB 存储层 ---------- */
const DB_NAME = 'yiyizhou-db';
const DB_VERSION = 1;
const STATE_KEY = 'state';
let db = null;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
      if (!d.objectStoreNames.contains('images')) d.createObjectStore('images');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('IndexedDB blocked'));
  });
}

function idbGet(store, key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbPut(store, key, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
  });
}

function idbDelete(store, key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function idbKeys(store) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAllKeys();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbCount(store) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).count();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let state = defaultState();
let saveChain = Promise.resolve();

async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return await res.blob();
}

async function normalizeState(raw) {
  const s = raw && typeof raw === 'object' ? raw : defaultState();
  s.weeks = s.weeks || {};
  s.lists = Array.isArray(s.lists) ? s.lists : [];
  s.diaries = s.diaries || {};
  s.longTerm = Array.isArray(s.longTerm) ? s.longTerm : [];
  s.fixed = Array.isArray(s.fixed) ? s.fixed : [];
  for (const key of Object.keys(s.diaries)) {
    const d = s.diaries[key] || {};
    const arr = Array.isArray(d.images) ? d.images : [];
    const out = [];
    for (const img of arr) {
      if (typeof img === 'string' && img.startsWith('data:')) {
        const blob = await dataUrlToBlob(img);
        const id = uid();
        await idbPut('images', id, { id, blob, createdAt: Date.now() });
        out.push(id);
      } else if (typeof img === 'string') {
        out.push(img);
      }
    }
    d.images = out;
    s.diaries[key] = d;
  }
  s.version = 2;
  return s;
}

function save() {
  if (!db) return Promise.resolve();
  const snapshot = JSON.parse(JSON.stringify(state));
  saveChain = saveChain.then(() => idbPut('meta', STATE_KEY, snapshot)).catch((err) => {
    console.error(err);
    toast('存储失败，请先导出备份');
  });
  return saveChain;
}

async function clearAllStorage() {
  if (!db) return;
  await new Promise((resolve, reject) => {
    const tx = db.transaction(['meta', 'images'], 'readwrite');
    tx.objectStore('meta').clear();
    tx.objectStore('images').clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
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

/* ---------- 固定任务（按版本保存：修改只影响今天及以后） ---------- */
function activeFixedDefs(key) {
  return (state.fixed || []).filter((def) => def.startDate <= key && (!def.endDate || key <= def.endDate));
}

function ensureFixedForDate(date) {
  const key = dateKey(date);
  const data = getWeekData(weekKeyOf(date));
  const idx = (date.getDay() + 6) % 7;
  const tasks = data.days[idx];
  const active = activeFixedDefs(key);
  const activeIds = new Set(active.map((d) => d.id));
  let changed = false;
  for (let i = tasks.length - 1; i >= 0; i--) {
    if (tasks[i].fixed && !activeIds.has(tasks[i].fixedId)) {
      tasks.splice(i, 1);
      changed = true;
    }
  }
  for (const def of active) {
    if (!tasks.some((t) => t.fixed && t.fixedId === def.id)) {
      tasks.push({
        id: 'fx-' + key + '-' + def.id,
        text: def.text,
        done: false,
        doneAt: null,
        createdAt: Date.now(),
        fixed: true,
        fixedId: def.id,
        fixedSeriesId: def.seriesId
      });
      changed = true;
    }
  }
  return changed;
}

function ensureFixedForWeek(weekStart) {
  let changed = false;
  for (let i = 0; i < 7; i++) {
    if (ensureFixedForDate(addDays(weekStart, i))) changed = true;
  }
  return changed;
}

function closeFixedSeries(seriesId, todayK) {
  const yesterday = dateKey(addDays(parseDateKey(todayK), -1));
  for (const def of state.fixed || []) {
    if (def.seriesId === seriesId && (!def.endDate || def.endDate >= todayK)) {
      def.endDate = yesterday;
    }
  }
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
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('图片压缩失败'));
      }, 'image/jpeg', quality);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/* ---------- 图片 Blob 渲染 ---------- */
const imageUrlCache = new Map();

function imageMarkup(id) {
  if (typeof id === 'string' && id.startsWith('data:')) return `<img src="${id}" alt="">`;
  return `<img data-img-id="${esc(id)}" alt="">`;
}

async function hydrateImages(root) {
  if (!root) return;
  const imgs = Array.from(root.querySelectorAll('img[data-img-id]'));
  for (const img of imgs) {
    const id = img.dataset.imgId;
    if (!id) continue;
    let url = imageUrlCache.get(id);
    if (!url) {
      const rec = await idbGet('images', id).catch(() => null);
      if (!rec || !rec.blob) continue;
      url = URL.createObjectURL(rec.blob);
      imageUrlCache.set(id, url);
    }
    img.src = url;
  }
}

function revokeImageUrl(id) {
  const url = imageUrlCache.get(id);
  if (url) {
    URL.revokeObjectURL(url);
    imageUrlCache.delete(id);
  }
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
    ${t.fixed ? '<span class="fixed-badge">固定</span>' : ''}
    <button class="task-menu" data-act="menu" aria-label="更多">⋯</button>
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
  if (ensureFixedForWeek(start)) save();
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
  if (tray) {
    tray.innerHTML = data.tray.length
      ? data.tray.map(taskHTML).join('')
      : `<div class="tray-empty">这里还空着<br>写下本周还没定时间的小事</div>`;
  }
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

/* ---------- 渲染：年度日记本（封面 + 本周计划 + 每日双页） ---------- */
let yearbookOpen = false;
let yearbookMode = 'month'; // 'month' 月记 | 'week' 周记 | 'day' 每天天记

function weekOfMonth(date) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  return Math.ceil((date.getDate() + offset) / 7);
}

function dayPageHTML(day, includePlan = true) {
  const key = dateKey(day);
  ensureFixedForDate(day);
  const weekStart = getMonday(day);
  const data = getWeekData(weekKeyOf(weekStart));
  const idx = (day.getDay() + 6) % 7;
  const tasks = data.days[idx] || [];
  const done = tasks.filter((t) => t.done);
  const diary = state.diaries[key] || { text: '', mood: '', weather: '', images: [] };
  const plan = includePlan && tasks.length
    ? `<div class="yb-plan"><div class="yb-section-label">计划</div><div class="yb-plan-list">${tasks.map((t) => `<div class="yb-task${t.done ? ' done' : ''}"><span class="yb-dot"></span><span>${esc(t.text)}</span></div>`).join('')}</div></div>`
    : '';
  const doneCard = done.length
    ? `<div class="yb-done-card"><div class="yb-done-title">🐻 今日完成</div>${done.map((t) => `<div class="yb-done-item">· ${esc(t.text)}</div>`).join('')}</div>`
    : '';
  const diaryText = (diary.text || '').trim();
  const images = diary.images || [];
  const diaryHTML = (diaryText || images.length)
    ? `${diaryText ? `<div class="yb-diary-text">${esc(diaryText)}</div>` : ''}${images.length ? `<div class="year-thumbs">${images.slice(0, 6).map(imageMarkup).join('')}</div>` : ''}`
    : `<div class="year-empty">还没有写下这一天<br>点击这里开始记录</div>`;
  const marks = [diary.mood, diary.weather].filter(Boolean).join(' · ');
  return `<div class="yb-day-head">
      <span class="yb-day-title">${day.getDate()} | ${DAY_NAMES[idx]}</span>
      <span class="yb-day-sub">${day.getMonth() + 1} 月 ${day.getDate()} 日${marks ? ' · ' + esc(marks) : ''}</span>
    </div>
    <div class="yb-day-body">${plan}${doneCard}${diaryHTML}</div>`;
}

function weekPageHTML(day, part = 'left') {
  const weekStart = getMonday(day);
  ensureFixedForWeek(weekStart);
  const data = getWeekData(weekKeyOf(weekStart));
  const range = part === 'left' ? [0, 1, 2, 3] : [4, 5, 6];
  const rows = range.map((i) => {
    const d = addDays(weekStart, i);
    const tasks = data.days[i] || [];
    const isSel = dateKey(d) === dateKey(day);
    const isToday = dateKey(d) === dateKey(new Date());
    return `<div class="yb-day yb-week-day${isSel ? ' selected' : ''}${isToday ? ' today' : ''}" data-date="${dateKey(d)}">
      <div class="yb-day-meta"><span class="yb-day-num">${d.getDate()}</span><span class="yb-day-name">${DAY_NAMES[i]}</span></div>
      <div class="yb-day-tasks">${tasks.map((t) => `<div class="yb-task${t.done ? ' done' : ''}"><span class="yb-dot"></span><span>${esc(t.text)}</span></div>`).join('')}</div>
    </div>`;
  }).join('');
  const total = data.days.reduce((n, arr) => n + arr.length, 0);
  const done = data.days.reduce((n, arr) => n + arr.filter((t) => t.done).length, 0);
  if (part === 'left') {
    return `<div class="year-page-head">
        <span class="year-month-title">${day.getMonth() + 1} 月 | 本月第${weekOfMonth(day)}周 · 周记</span>
        <span class="year-page-count">第${isoWeek(weekStart)}周 · ${weekStart.getFullYear()}</span>
      </div>
      <div class="yb-days">${rows}</div>`;
  }
  return `<div class="year-page-head">
      <span class="year-month-title">${weekStart.getMonth() + 1} 月 ${weekStart.getDate()} — ${addDays(weekStart, 6).getDate()} 日</span>
      <span class="year-page-count">${done}/${total} 完成</span>
    </div>
    <div class="yb-days">${rows}</div>`;
}

function monthSummaryData(day) {
  const year = day.getFullYear();
  const month = day.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const allTasks = [];
  const fixedSeries = new Map();
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const key = dateKey(date);
    ensureFixedForDate(date);
    const data = getWeekData(weekKeyOf(date));
    const tasks = data.days[(date.getDay() + 6) % 7] || [];
    for (const t of tasks) {
      if (!t.fixed) allTasks.push(t);
    }
    for (const def of activeFixedDefs(key)) {
      if (!fixedSeries.has(def.seriesId)) {
        fixedSeries.set(def.seriesId, { text: def.text, done: 0, total: 0 });
      }
      const g = fixedSeries.get(def.seriesId);
      g.text = def.text;
      g.total++;
      const inst = tasks.find((t) => t.fixed && t.fixedId === def.id);
      if (inst && inst.done) g.done++;
    }
  }
  const total = allTasks.length;
  const done = allTasks.filter((t) => t.done).length;
  const groups = new Map();
  for (const t of allTasks) {
    if (!groups.has(t.text)) groups.set(t.text, { text: t.text, done: 0, total: 0 });
    const g = groups.get(t.text);
    g.total++;
    if (t.done) g.done++;
  }
  const lowest = Array.from(groups.values()).sort((a, b) => a.done - b.done || b.total - a.total).slice(0, 3);
  const fixed = Array.from(fixedSeries.values()).sort((a, b) => (a.done / (a.total || 1)) - (b.done / (b.total || 1)));
  return { year, month, daysInMonth, total, done, lowest, fixed };
}

function monthPageHTML(day) {
  const s = monthSummaryData(day);
  const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
  const lowestHTML = s.lowest.length
    ? s.lowest.map((g) => `<div class="yb-low-item"><span>${esc(g.text)}</span><span>${g.done}/${g.total}</span></div>`).join('')
    : `<div class="year-empty small">本月还没有计划</div>`;
  const fixedHTML = s.fixed.length
    ? s.fixed.map((g) => {
      const p = g.total ? Math.round((g.done / g.total) * 100) : 0;
      return `<div class="yb-fixed-item">
        <div class="yb-fixed-head"><span>${esc(g.text)}</span><span>${g.done}/${g.total} 天</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${p}%"></div></div>
      </div>`;
    }).join('')
    : `<div class="year-empty small">还没有固定任务<br>在「待安排 → 固定任务」添加</div>`;
  return `<div class="year-page-head">
      <span class="year-month-title">${s.month + 1} 月 · 月记</span>
      <span class="year-page-count">${s.year}</span>
    </div>
    <div class="yb-month-total">
      <div class="yb-month-num">${s.done} / ${s.total}</div>
      <div class="yb-month-label">本月计划完成（不含固定任务）</div>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    <div class="yb-section-label" style="margin-top:10px">完成最少的前三个（不含固定任务）</div>
    <div class="yb-low-list">${lowestHTML}</div>
    <div class="yb-section-label" style="margin-top:10px">固定任务完成进度</div>
    <div class="yb-fixed-list">${fixedHTML}</div>`;
}

function renderYearbook() {
  const day = yearbookDate;
  const y0 = day.getFullYear();
  $('#year-label').textContent = `${day.getMonth() + 1} 月`;
  const sel = $('#year-select');
  const years = new Set();
  const nowYear = new Date().getFullYear();
  for (let y = nowYear - 5; y <= nowYear + 5; y++) years.add(y);
  years.add(y0);
  sel.innerHTML = Array.from(years).sort((a, b) => b - a)
    .map((y) => `<option value="${y}"${y === y0 ? ' selected' : ''}>${y}</option>`).join('');
  $('#ybook-cover-year').textContent = y0;
  const stage = $('#yearbook-stage');
  stage.classList.toggle('is-cover', !yearbookOpen);
  stage.classList.toggle('is-open', yearbookOpen);
  $('#view-yearbook').classList.toggle('cover-mode', !yearbookOpen);
  $('#ybook-open-wrap').classList.toggle('hidden', !yearbookOpen);
  if (!yearbookOpen) {
    $('#year-page-left').innerHTML = `<div class="year-empty">点击封面翻开</div>`;
    $('#year-page-right').innerHTML = '';
  } else if (yearbookMode === 'month') {
    $('#year-page-left').innerHTML = monthPageHTML(day);
    $('#year-page-right').innerHTML = '';
  } else if (yearbookMode === 'week') {
    $('#year-page-left').innerHTML = weekPageHTML(day, 'left');
    $('#year-page-right').innerHTML = weekPageHTML(day, 'right');
  } else {
    $('#year-page-left').innerHTML = dayPageHTML(day, true);
    $('#year-page-right').innerHTML = dayPageHTML(addDays(day, 1), true);
  }
  const book = $('#yearbook-book');
  book.classList.remove('single');
  $('#year-page-left').classList.add('active');
  $('#year-page-right').classList.add('active');
  hydrateImages($('#year-page-left'));
  hydrateImages($('#year-page-right'));
  const foot = $('#year-foot');
  if (foot) {
    foot.textContent = !yearbookOpen
      ? '点击封面翻开 · 底部可切换年份'
      : (yearbookMode === 'month'
        ? '这是本月月记 · 左右滑动进入本周周记'
        : (yearbookMode === 'week'
          ? '周记：每天有哪些计划 · 左滑回月记，右滑进入每天天记'
          : '每天天记 · 左右滑动按两天翻页'));
  }
}

function openYearbook() {
  const today = new Date();
  if (yearbookDate.getFullYear() === today.getFullYear()) {
    yearbookDate = startOfDay(today);
  } else {
    const maxDay = new Date(yearbookDate.getFullYear(), today.getMonth() + 1, 0).getDate();
    yearbookDate = new Date(yearbookDate.getFullYear(), today.getMonth(), Math.min(today.getDate(), maxDay));
  }
  yearbookOpen = true;
  yearbookMode = 'month';
  renderYearbook();
}

function closeYearbook() {
  yearbookOpen = false;
  yearbookMode = 'month';
  renderYearbook();
}

let yearbookFlipAt = 0;
function flipYearbook(delta) {
  if (!yearbookOpen) return;
  yearbookFlipAt = Date.now();
  const book = $('#yearbook-book');
  book.classList.remove('flipping');
  void book.offsetWidth;
  book.classList.add('flipping');
  setTimeout(() => {
    const day = yearbookDate;
    if (yearbookMode === 'month') {
      if (delta > 0) {
        yearbookMode = 'week';
      } else {
        const pm = new Date(day.getFullYear(), day.getMonth() - 1, 1);
        const maxDay = new Date(pm.getFullYear(), pm.getMonth() + 1, 0).getDate();
        yearbookDate = new Date(pm.getFullYear(), pm.getMonth(), Math.min(day.getDate(), maxDay));
      }
    } else if (yearbookMode === 'week') {
      if (delta > 0) {
        yearbookMode = 'day';
        yearbookDate = getMonday(day);
      } else {
        yearbookMode = 'month';
      }
    } else {
      if (delta < 0 && dateKey(day) === dateKey(getMonday(day))) {
        yearbookMode = 'week';
      } else {
        const next = addDays(day, delta * 2);
        if (next.getMonth() !== day.getMonth()) {
          yearbookDate = new Date(next.getFullYear(), next.getMonth(), 1);
          yearbookMode = 'month';
        } else {
          yearbookDate = next;
        }
      }
    }
    renderYearbook();
  }, 180);
  setTimeout(() => book.classList.remove('flipping'), 700);
}

function setYearbookYear(year) {
  const maxDay = new Date(year, yearbookDate.getMonth() + 1, 0).getDate();
  yearbookDate = new Date(year, yearbookDate.getMonth(), Math.min(yearbookDate.getDate(), maxDay));
  yearbookMode = 'month';
  renderYearbook();
}

function changeYearbookMonth(delta) {
  if (!yearbookOpen) return;
  const d = yearbookDate;
  const first = new Date(d.getFullYear(), d.getMonth() + delta, 1);
  const maxDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  yearbookDate = new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), maxDay));
  yearbookMode = 'month';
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
  $('#diary-images').innerHTML = images.map((id, i) => `<div class="diary-thumb">
      ${imageMarkup(id)}
      <button type="button" data-remove-img="${i}" aria-label="删除图片">×</button>
    </div>`).join('');
  hydrateImages($('#diary-images'));
  $$('#mood-row button').forEach((b) => b.classList.toggle('active', b.dataset.mood === d.mood));
  $$('#weather-row button').forEach((b) => b.classList.toggle('active', b.dataset.weather === d.weather));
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

/* ---------- 渲染：长期计划 / 固定任务 ---------- */
function renderLongterm() {
  const el = $('#longterm-list');
  if (!el) return;
  el.innerHTML = state.longTerm.length
    ? state.longTerm.map((item) => `<div class="long-item" data-id="${item.id}">
        <span class="long-dot"></span>
        <span class="long-text">${esc(item.text)}</span>
        <button class="task-menu" data-long-act="menu" aria-label="更多">⋯</button>
      </div>`).join('')
    : `<div class="tray-empty small">写几条未来想做的计划…</div>`;
}

function renderFixed() {
  const el = $('#fixed-list');
  if (!el) return;
  const todayK = dateKey(startOfDay(new Date()));
  const defs = activeFixedDefs(todayK);
  el.innerHTML = defs.length
    ? defs.map((def) => `<div class="fixed-item" data-series="${def.seriesId}">
        <span class="fixed-dot"></span>
        <span class="fixed-text">${esc(def.text)}</span>
        <span class="fixed-tag">每天</span>
        <button class="task-menu" data-fixed-act="menu" aria-label="更多">⋯</button>
      </div>`).join('')
    : `<div class="tray-empty small">还没有固定任务，写好会从今天开始出现在每一天。</div>`;
}

/* ---------- 渲染：总入口 ---------- */
function renderAll() {
  renderWeek();
  renderLongterm();
  renderFixed();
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

/* ---------- 日历：长按任务后分配到任意日期 ---------- */
let calendarState = null;
let calSwipeStart = null;

function tasksOnDate(key) {
  const date = parseDateKey(key);
  const data = getWeekData(weekKeyOf(date));
  return data.days[(date.getDay() + 6) % 7] || [];
}

function openCalendarForTask(taskId) {
  const info = findWeekTask(taskId);
  if (!info) return;
  const today = new Date();
  calendarState = {
    taskId,
    year: today.getFullYear(),
    month: today.getMonth(),
    selected: dateKey(today)
  };
  drawCalendarModal();
}

function changeCalendarMonth(delta) {
  if (!calendarState) return;
  let m = calendarState.month + delta;
  let y = calendarState.year;
  while (m < 0) { m += 12; y--; }
  while (m > 11) { m -= 12; y++; }
  calendarState.month = m;
  calendarState.year = y;
  drawCalendarModal();
}

function drawCalendarModal() {
  const st = calendarState;
  if (!st) return;
  const info = findWeekTask(st.taskId);
  if (!info) { hideModal(); return; }
  const first = new Date(st.year, st.month, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(st.year, st.month + 1, 0).getDate();
  const todayKey = dateKey(new Date());
  let cells = '';
  for (let i = 0; i < offset; i++) cells += '<div class="cal-cell empty"></div>';
  for (let d = 1; d <= days; d++) {
    const date = new Date(st.year, st.month, d);
    const key = dateKey(date);
    const taskCount = tasksOnDate(key).length;
    const dots = taskCount ? `<i class="cal-dots">${'•'.repeat(Math.min(taskCount, 3))}</i>` : '';
    cells += `<button type="button" class="cal-cell${key === st.selected ? ' selected' : ''}${key === todayKey ? ' today' : ''}" data-date="${key}"><span>${d}</span>${dots}</button>`;
  }
  const html = `<h3>选择日期</h3>
    <p class="muted">把「${esc(info.task.text)}」放进某一天；也可以滑动切换月份。</p>
    <div class="cal-head">
      <button type="button" id="cal-prev" aria-label="上一月">‹</button>
      <span id="cal-title">${st.year} 年 ${st.month + 1} 月</span>
      <button type="button" id="cal-next" aria-label="下一月">›</button>
    </div>
    <div class="cal-weekdays">${DAY_NAMES.map((n) => `<span>${n.replace('周', '')}</span>`).join('')}</div>
    <div class="cal-grid" id="cal-grid">${cells}</div>
    <div class="cal-selected">已选：${esc(st.selected)}</div>
    <div class="cal-new">
      <input id="cal-new-input" type="text" placeholder="或新建一条任务放进这一天…" maxlength="80" autocomplete="off" />
      <button type="button" id="cal-new-add" aria-label="新建任务">＋</button>
    </div>
    <div class="modal-actions">
      <button type="button" data-close>取消</button>
      <button type="button" class="primary" id="cal-apply">移到这一天</button>
    </div>`;
  showModal(html, (modal) => {
    modal.querySelector('#cal-prev').addEventListener('click', () => changeCalendarMonth(-1));
    modal.querySelector('#cal-next').addEventListener('click', () => changeCalendarMonth(1));
    modal.querySelector('#cal-grid').addEventListener('click', (ev) => {
      const cell = ev.target.closest('.cal-cell[data-date]');
      if (!cell) return;
      calendarState.selected = cell.dataset.date;
      drawCalendarModal();
    });
    const grid = modal.querySelector('#cal-grid');
    grid.addEventListener('pointerdown', (ev) => {
      calSwipeStart = { x: ev.clientX, y: ev.clientY };
    });
    grid.addEventListener('pointerup', (ev) => {
      if (!calSwipeStart) return;
      const dx = ev.clientX - calSwipeStart.x;
      const dy = ev.clientY - calSwipeStart.y;
      calSwipeStart = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) changeCalendarMonth(dx < 0 ? 1 : -1);
    });
    modal.querySelector('#cal-apply').addEventListener('click', () => {
      const date = parseDateKey(calendarState.selected);
      const targetData = getWeekData(weekKeyOf(date));
      const targetDay = (date.getDay() + 6) % 7;
      info.container.splice(info.idx, 1);
      targetData.days[targetDay].push(info.task);
      save();
      hideModal();
      renderAll();
      toast(`已放到 ${calendarState.selected}`);
    });
    modal.querySelector('#cal-new-add').addEventListener('click', () => {
      const input = modal.querySelector('#cal-new-input');
      const text = input.value.trim();
      if (!text) return;
      const date = parseDateKey(calendarState.selected);
      getWeekData(weekKeyOf(date)).days[(date.getDay() + 6) % 7].push(newTask(text));
      save();
      hideModal();
      renderAll();
      toast('已添加任务');
    });
    modal.querySelector('[data-close]').addEventListener('click', hideModal);
  });
}

function drawReorderModal(taskId) {
  const info = findWeekTask(taskId);
  if (!info) { hideModal(); return; }
  const container = info.container;
  const items = container.map((t, i) => `<div class="reorder-item${t.id === taskId ? ' current' : ''}">
      <span class="reorder-index">${i + 1}</span>
      <span class="reorder-text">${esc(t.text)}</span>
      <button type="button" data-move-up="${t.id}" aria-label="上移" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button type="button" data-move-down="${t.id}" aria-label="下移" ${i === container.length - 1 ? 'disabled' : ''}>↓</button>
    </div>`).join('');
  showModal(`<h3>调整顺序</h3>
    <p class="muted">长按任务进入这里，用 ↑ ↓ 调整同一天内的先后顺序。</p>
    <div class="reorder-list">${items}</div>
    <div class="modal-actions"><button type="button" class="primary" data-close>完成</button></div>`, (modal) => {
    modal.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-move-up],button[data-move-down]');
      if (!b) return;
      const up = b.dataset.moveUp !== undefined;
      const id = up ? b.dataset.moveUp : b.dataset.moveDown;
      const f = findWeekTask(id);
      if (!f) return;
      const swap = up ? f.idx - 1 : f.idx + 1;
      if (swap < 0 || swap >= f.container.length) return;
      [f.container[f.idx], f.container[swap]] = [f.container[swap], f.container[f.idx]];
      save();
      renderAll();
      drawReorderModal(taskId);
    });
    modal.querySelector('[data-close]').addEventListener('click', hideModal);
  });
}

let longPressTimer = null;
let longPressStart = null;
let longPressFiredAt = 0;

let dragSort = null;

function dragKindFor(el) {
  if (!el) return null;
  if (el.closest('.longterm-list')) return 'long';
  if (el.closest('.day-tasks')) return 'day';
  return null;
}

function startDragCandidate(el, x, y, source) {
  const kind = dragKindFor(el);
  if (!kind) return;
  const container = kind === 'long' ? el.closest('.longterm-list') : el.closest('.day-tasks');
  clearTimeout(dragSort && dragSort.timer);
  dragSort = {
    el, container, kind, source,
    startX: x, startY: y, lastX: x, lastY: y,
    active: false, moved: false, ghost: null, timer: null, offsetX: 0, offsetY: 0
  };
  dragSort.timer = setTimeout(() => activateDragSort(), 520);
}

function activateDragSort() {
  if (!dragSort || dragSort.active) return;
  const { el, lastX, lastY } = dragSort;
  const rect = el.getBoundingClientRect();
  dragSort.active = true;
  dragSort.offsetX = lastX - rect.left;
  dragSort.offsetY = lastY - rect.top;
  const ghost = el.cloneNode(true);
  ghost.classList.add('drag-ghost');
  ghost.style.width = rect.width + 'px';
  ghost.style.height = rect.height + 'px';
  ghost.style.left = rect.left + 'px';
  ghost.style.top = rect.top + 'px';
  document.body.appendChild(ghost);
  dragSort.ghost = ghost;
  el.style.visibility = 'hidden';
  el.classList.add('drag-origin');
  if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
}

function moveDragSort(x, y) {
  if (!dragSort || !dragSort.active) return;
  dragSort.lastX = x;
  dragSort.lastY = y;
  const ghost = dragSort.ghost;
  if (ghost) {
    ghost.style.left = (x - dragSort.offsetX) + 'px';
    ghost.style.top = (y - dragSort.offsetY) + 'px';
  }
  const selector = dragSort.kind === 'long' ? '.long-item' : '.task';
  const under = document.elementFromPoint(x, y);
  const target = under && under.closest(selector);
  if (!target || target === dragSort.el || target.closest('.longterm-list, .day-tasks') !== dragSort.container) return;
  const rect = target.getBoundingClientRect();
  const before = y < rect.top + rect.height / 2;
  if (before) dragSort.container.insertBefore(dragSort.el, target);
  else dragSort.container.insertBefore(dragSort.el, target.nextSibling);
  dragSort.moved = true;
}

function saveDragOrder(container) {
  if (!container) return false;
  if (container.classList.contains('longterm-list')) {
    const ids = Array.from(container.querySelectorAll('.long-item')).map((e) => e.dataset.id);
    const map = new Map(state.longTerm.map((x) => [x.id, x]));
    state.longTerm = ids.map((id) => map.get(id)).filter(Boolean);
    return true;
  }
  const dayRow = container.closest('.day-row');
  const drop = dayRow && dayRow.dataset.drop;
  if (!drop) return false;
  const idx = Number(drop.split('-')[1]);
  const data = getWeekData(weekKeyOf(currentWeekStart));
  const ids = Array.from(container.querySelectorAll('.task')).map((e) => e.dataset.id);
  const map = new Map(data.days[idx].map((t) => [t.id, t]));
  data.days[idx] = ids.map((id) => map.get(id)).filter(Boolean);
  return true;
}

function finishDragSort(commit) {
  if (!dragSort) return;
  clearTimeout(dragSort.timer);
  const { el, ghost, active, container, moved } = dragSort;
  if (ghost) ghost.remove();
  if (el) {
    el.style.visibility = '';
    el.classList.remove('drag-origin');
  }
  if (active) {
    longPressFiredAt = Date.now();
    if (commit && moved) {
      const changed = saveDragOrder(container);
      if (changed) {
        save();
        renderAll();
        toast('已调整顺序');
      }
    } else if (!commit) {
      renderAll();
    }
  }
  dragSort = null;
}

function initLongPress() {
  // 触摸：长按 0.52 秒后进入拖动排序，移动时阻止页面滚动
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    const el = e.target.closest('.task, .long-item');
    if (!el || e.target.closest('button')) return;
    const t = e.touches[0];
    startDragCandidate(el, t.clientX, t.clientY, 'touch');
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!dragSort || dragSort.source !== 'touch') return;
    const t = e.touches[0];
    if (!dragSort.active) {
      if (Math.hypot(t.clientX - dragSort.startX, t.clientY - dragSort.startY) > 10) {
        clearTimeout(dragSort.timer);
        dragSort = null;
      }
      return;
    }
    e.preventDefault();
    moveDragSort(t.clientX, t.clientY);
  }, { passive: false });
  document.addEventListener('touchend', (e) => {
    if (!dragSort || dragSort.source !== 'touch') return;
    if (dragSort.active) {
      e.preventDefault();
      finishDragSort(true);
    } else {
      clearTimeout(dragSort.timer);
      dragSort = null;
    }
  }, { passive: false });
  document.addEventListener('touchcancel', () => {
    if (dragSort && dragSort.source === 'touch') finishDragSort(false);
  });

  // 鼠标：桌面端也支持长按拖动
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest('.task, .long-item');
    if (!el || e.target.closest('button')) return;
    startDragCandidate(el, e.clientX, e.clientY, 'mouse');
  });
  document.addEventListener('pointermove', (e) => {
    if (!dragSort || dragSort.source !== 'mouse') return;
    if (!dragSort.active) {
      if (Math.hypot(e.clientX - dragSort.startX, e.clientY - dragSort.startY) > 10) {
        clearTimeout(dragSort.timer);
        dragSort = null;
      }
      return;
    }
    moveDragSort(e.clientX, e.clientY);
  });
  document.addEventListener('pointerup', (e) => {
    if (!dragSort || dragSort.source !== 'mouse') return;
    if (dragSort.active) finishDragSort(true);
    else { clearTimeout(dragSort.timer); dragSort = null; }
  });
}

function openWeekTaskSheet(id) {
  const info = findWeekTask(id);
  if (!info) return;
  if (info.task.fixed) {
    showModal(`<h3>${esc(info.task.text)}</h3>
      <p class="muted">这是固定任务，每天自动出现；修改或删除请在「待安排 → 固定任务」里操作。</p>
      <div class="sheet-list">
        <button data-toggle="1">${info.task.done ? '取消完成' : '标记完成'}</button>
      </div>`, (modal) => {
      modal.addEventListener('click', (ev) => {
        const b = ev.target.closest('button[data-toggle]');
        if (!b) return;
        hideModal();
        toggleTask(id, false);
      });
    });
    return;
  }
  const html = `<h3>${esc(info.task.text)}</h3>
    <p class="muted">点击选择要放到的位置。</p>
    <div class="sheet-list">
      ${info.type === 'day' ? '<button data-move="tray">移到「待安排」</button>' : ''}
      ${DAY_NAMES.map((n, i) => `<button data-move="${i}" class="${info.type === 'day' && info.day === i ? 'chosen' : ''}">${info.type === 'day' && info.day === i ? '✓ ' : ''}${n}</button>`).join('')}
      <button data-cal="1">选择日期…</button>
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
      } else if (b.dataset.cal) {
        hideModal();
        openCalendarForTask(id);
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
function openLongtermSheet(id) {
  const item = state.longTerm.find((x) => x.id === id);
  if (!item) return;
  showModal(`<h3>${esc(item.text)}</h3>
    <div class="sheet-list">
      <button data-edit="1">编辑文字</button>
      <button class="danger" data-del="1">删除</button>
    </div>`, (modal) => {
    modal.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.edit) {
        hideModal();
        promptModal('编辑长期计划', item.text, '', (text) => {
          item.text = text;
          save();
          renderLongterm();
        });
      } else if (b.dataset.del) {
        hideModal();
        state.longTerm = state.longTerm.filter((x) => x.id !== id);
        save();
        renderLongterm();
      }
    });
  });
}

function drawLongtermReorderModal(id) {
  const idx = state.longTerm.findIndex((x) => x.id === id);
  if (idx < 0) { hideModal(); return; }
  const items = state.longTerm.map((item, i) => `<div class="reorder-item${i === idx ? ' current' : ''}">
      <span class="reorder-index">${i + 1}</span>
      <span class="reorder-text">${esc(item.text)}</span>
      <button type="button" data-move-up="${item.id}" aria-label="上移" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button type="button" data-move-down="${item.id}" aria-label="下移" ${i === state.longTerm.length - 1 ? 'disabled' : ''}>↓</button>
    </div>`).join('');
  showModal(`<h3>调整长期计划顺序</h3>
    <p class="muted">用 ↑ ↓ 调整先后顺序。</p>
    <div class="reorder-list">${items}</div>
    <div class="modal-actions"><button type="button" class="primary" data-close>完成</button></div>`, (modal) => {
    modal.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-move-up],button[data-move-down]');
      if (!b) return;
      const up = b.dataset.moveUp !== undefined;
      const itemId = up ? b.dataset.moveUp : b.dataset.moveDown;
      const i = state.longTerm.findIndex((x) => x.id === itemId);
      if (i < 0) return;
      const swap = up ? i - 1 : i + 1;
      if (swap < 0 || swap >= state.longTerm.length) return;
      [state.longTerm[i], state.longTerm[swap]] = [state.longTerm[swap], state.longTerm[i]];
      save();
      renderLongterm();
      drawLongtermReorderModal(id);
    });
    modal.querySelector('[data-close]').addEventListener('click', hideModal);
  });
}

function openFixedSheet(seriesId) {
  const todayK = dateKey(startOfDay(new Date()));
  const def = activeFixedDefs(todayK).find((d) => d.seriesId === seriesId);
  if (!def) return;
  showModal(`<h3>${esc(def.text)}</h3>
    <p class="muted">固定任务每天自动出现；修改或删除只影响今天及以后的日期。</p>
    <div class="sheet-list">
      <button data-edit="1">编辑（今天及以后）</button>
      <button class="danger" data-del="1">删除（今天及以后）</button>
    </div>`, (modal) => {
    modal.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      const finish = () => {
        save();
        ensureFixedForWeek(getMonday(new Date()));
        renderAll();
      };
      if (b.dataset.edit) {
        hideModal();
        promptModal('编辑固定任务', def.text, '', (text) => {
          closeFixedSeries(seriesId, todayK);
          state.fixed.push({
            id: uid(), seriesId, text,
            startDate: todayK, endDate: null, createdAt: Date.now()
          });
          finish();
        });
      } else if (b.dataset.del) {
        hideModal();
        closeFixedSeries(seriesId, todayK);
        finish();
      }
    });
  });
}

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
  if (tab === 'yearbook') {
    yearbookOpen = false;
    yearbookMode = 'month';
    yearbookDate = startOfDay(new Date());
    renderYearbook();
  }
  if (tab === 'inspiration') renderInspiration();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- 设置 / 数据（ZIP 备份） ---------- */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function createZip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const now = new Date();
  const time = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((Math.floor(now.getSeconds() / 2)) & 31);
  const date = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const data = f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data);
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, time, true);
    lv.setUint16(12, date, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    parts.push(local, data);
    const cd = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, date, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cd.set(nameBytes, 46);
    central.push(cd);
    offset += local.length + data.length;
  }
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);
  return new Blob([...parts, ...central, end], { type: 'application/zip' });
}

async function readZip(buffer) {
  const bytes = new Uint8Array(buffer);
  const dv = new DataView(buffer);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('不是有效的 ZIP');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const map = new Map();
  for (let i = 0; i < count; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('ZIP 目录损坏');
    const method = dv.getUint16(p + 10, true);
    const compSize = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true);
    const extraLen = dv.getUint16(p + 30, true);
    const commentLen = dv.getUint16(p + 32, true);
    const localOffset = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLen)).replace(/\\/g, '/');
    const lNameLen = dv.getUint16(localOffset + 26, true);
    const lExtraLen = dv.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const comp = bytes.subarray(dataStart, dataStart + compSize);
    let data;
    if (method === 0) data = comp;
    else if (method === 8 && 'DecompressionStream' in window) {
      const ds = new DecompressionStream('deflate-raw');
      const res = new Response(new Blob([comp]).stream().pipeThrough(ds));
      data = new Uint8Array(await res.arrayBuffer());
    } else {
      throw new Error('不支持的 ZIP 压缩方式');
    }
    map.set(name, data);
    p += 46 + nameLen + extraLen + commentLen;
  }
  return map;
}

async function saveOrShare(blob, name, share) {
  if (share && navigator.share) {
    try {
      const file = new File([blob], name, { type: blob.type || 'application/zip' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  toast('已导出，请在浏览器“下载”里查看');
}

function filterStateForYear(year) {
  const data = JSON.parse(JSON.stringify(state));
  if (year) {
    data.weeks = Object.fromEntries(Object.entries(data.weeks).filter(([k]) => k.startsWith(`${year}-`)));
    data.diaries = Object.fromEntries(Object.entries(data.diaries).filter(([k]) => k.startsWith(`${year}-`)));
  }
  return data;
}

async function exportBackupZip(year, share = false) {
  try {
    const data = filterStateForYear(year);
    const files = [];
    const added = new Set();
    for (const key of Object.keys(data.diaries)) {
      const d = data.diaries[key];
      const out = [];
      for (const id of d.images || []) {
        let blob = null;
        let ext = 'jpg';
        if (typeof id === 'string' && id.startsWith('data:')) {
          blob = await dataUrlToBlob(id);
          ext = blob.type.includes('png') ? 'png' : 'jpg';
          const name = `images/${uid()}.${ext}`;
          files.push({ name, data: new Uint8Array(await blob.arrayBuffer()) });
          out.push(name);
          continue;
        }
        if (typeof id === 'string') {
          const rec = await idbGet('images', id).catch(() => null);
          if (rec && rec.blob) {
            blob = rec.blob;
            ext = blob.type.includes('png') ? 'png' : 'jpg';
            const name = `images/${id}.${ext}`;
            if (!added.has(name)) {
              added.add(name);
              files.push({ name, data: new Uint8Array(await blob.arrayBuffer()) });
            }
            out.push(name);
          }
        }
      }
      d.images = out;
    }
    files.unshift({ name: 'data.json', data: new TextEncoder().encode(JSON.stringify(data, null, 2)) });
    const zip = createZip(files);
    const name = `yiyizhou-${year || 'all'}-${dateKey(new Date())}.zip`;
    await saveOrShare(zip, name, share);
  } catch (err) {
    console.error(err);
    alert('导出失败：' + err.message);
  }
}

async function cleanupOrphanImages() {
  try {
    const referenced = new Set();
    for (const key of Object.keys(state.diaries || {})) {
      const d = state.diaries[key];
      for (const id of d.images || []) if (typeof id === 'string') referenced.add(id);
    }
    const keys = await idbKeys('images');
    for (const id of keys) {
      if (!referenced.has(id)) {
        revokeImageUrl(id);
        await idbDelete('images', id);
      }
    }
  } catch (e) { console.error(e); }
}

async function importData(file) {
  try {
    const buf = await file.arrayBuffer();
    const head = new Uint8Array(buf.slice(0, 2));
    let data;
    let zipMap = null;
    if (head[0] === 0x50 && head[1] === 0x4B) {
      zipMap = await readZip(buf);
      const dataBytes = zipMap.get('data.json');
      if (!dataBytes) throw new Error('ZIP 里没有 data.json');
      data = JSON.parse(new TextDecoder().decode(dataBytes));
    } else {
      data = JSON.parse(new TextDecoder().decode(buf));
    }
    if (!data || typeof data !== 'object' || !data.weeks || !Array.isArray(data.lists)) {
      throw new Error('文件格式不对');
    }
    data.diaries = data.diaries || {};
    for (const key of Object.keys(data.diaries)) {
      const d = data.diaries[key] || {};
      const arr = Array.isArray(d.images) ? d.images : [];
      const out = [];
      for (const val of arr) {
        let blob = null;
        if (typeof val === 'string' && val.startsWith('data:')) {
          blob = await dataUrlToBlob(val);
        } else if (zipMap && typeof val === 'string' && zipMap.has(val)) {
          const bytes = zipMap.get(val);
          blob = new Blob([bytes], { type: val.endsWith('.png') ? 'image/png' : 'image/jpeg' });
        }
        if (blob) {
          const id = uid();
          await idbPut('images', id, { id, blob, createdAt: Date.now() });
          out.push(id);
        } else if (typeof val === 'string' && !val.startsWith('data:') && !val.startsWith('images/')) {
          out.push(val);
        }
      }
      d.images = out;
      data.diaries[key] = d;
    }
    data.version = 2;
    state = data;
    await save();
    await cleanupOrphanImages();
    hideModal();
    currentWeekStart = getMonday(new Date());
    renderAll();
    toast('导入成功');
  } catch (err) {
    alert('导入失败：' + err.message);
  }
}

function formatBytes(n) {
  if (!Number.isFinite(n)) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

async function updateStorageInfo(el) {
  try {
    const count = await idbCount('images');
    let est = null;
    if (navigator.storage && navigator.storage.estimate) est = await navigator.storage.estimate();
    const used = est && Number.isFinite(est.usage) ? formatBytes(est.usage) : '—';
    const quota = est && Number.isFinite(est.quota) ? formatBytes(est.quota) : '—';
    el.textContent = `图片 ${count} 张 · 已用约 ${used} / 浏览器配额 ${quota}`;
  } catch (e) {
    el.textContent = '无法读取存储用量';
  }
}

function openSettings() {
  const currentYear = new Date().getFullYear();
  const years = new Set([currentYear]);
  for (const k of Object.keys(state.diaries)) years.add(Number(k.slice(0, 4)));
  for (const k of Object.keys(state.weeks)) years.add(Number(k.slice(0, 4)));
  const yearOptions = Array.from(years).filter((y) => y > 0).sort((a, b) => b - a)
    .map((y) => `<option value="${y}"${y === currentYear ? ' selected' : ''}>${y} 年</option>`).join('');
  showModal(`<h3>设置与数据</h3>
    <p class="muted">数据保存在这台设备的 IndexedDB 里（图片以 Blob 保存），不会上传服务器。换手机或清站点数据前，请先导出备份。</p>
    <div class="setting-item"><div><b>存储用量</b><small id="storage-info">计算中…</small></div><button id="btn-persist" title="申请浏览器不要自动清理">申请持久存储</button></div>
    <div class="setting-item"><div><b>导出年度备份</b><small>ZIP，含该年图片</small></div><div class="inline"><select id="export-year">${yearOptions}</select><button class="primary" id="btn-export-year">下载</button><button id="btn-share-year">分享</button></div></div>
    <div class="setting-item"><div><b>导出全部备份</b><small>ZIP，含所有年份图片，文件可能较大</small></div><div class="inline"><button id="btn-export-all">下载</button><button id="btn-share-all">分享</button></div></div>
    <div class="setting-item"><div><b>导入备份</b><small>支持 .zip 或 .json</small></div><button id="btn-import">导入</button></div>
    <input type="file" id="import-file" accept=".zip,.json,application/zip,application/json" style="display:none" />
    <div class="setting-item"><div><b>清空所有数据</b><small>无法恢复，请先导出备份</small></div><button class="danger" id="btn-reset">清空</button></div>`, (modal) => {
    updateStorageInfo(modal.querySelector('#storage-info'));
    modal.querySelector('#btn-persist').addEventListener('click', async () => {
      try {
        const ok = navigator.storage && navigator.storage.persist ? await navigator.storage.persist() : false;
        toast(ok ? '已申请持久存储' : '浏览器未授予持久存储');
      } catch (e) { toast('浏览器不支持持久存储'); }
    });
    const exportYear = () => {
      const y = Number(modal.querySelector('#export-year').value);
      return exportBackupZip(y, false);
    };
    const shareYear = () => {
      const y = Number(modal.querySelector('#export-year').value);
      return exportBackupZip(y, true);
    };
    modal.querySelector('#btn-export-year').addEventListener('click', exportYear);
    modal.querySelector('#btn-share-year').addEventListener('click', shareYear);
    modal.querySelector('#btn-export-all').addEventListener('click', () => exportBackupZip(null, false));
    modal.querySelector('#btn-share-all').addEventListener('click', () => exportBackupZip(null, true));
    modal.querySelector('#btn-import').addEventListener('click', () => modal.querySelector('#import-file').click());
    modal.querySelector('#import-file').addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) importData(e.target.files[0]);
    });
    modal.querySelector('#btn-reset').addEventListener('click', () => {
      hideModal();
      confirmModal('清空所有数据？', '周计划、清单、日记都会消失，且无法恢复。', async () => {
        for (const url of imageUrlCache.values()) URL.revokeObjectURL(url);
        imageUrlCache.clear();
        await clearAllStorage();
        state = defaultState();
        await save();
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

  $('#year-prev').addEventListener('click', () => changeYearbookMonth(-1));
  $('#year-next').addEventListener('click', () => changeYearbookMonth(1));
  $('#year-select').addEventListener('change', (e) => setYearbookYear(Number(e.target.value)));
  $('#year-share').addEventListener('click', shareYearbook);
  $('#year-back').addEventListener('click', () => {
    if (yearbookOpen) closeYearbook();
    else { currentWeekStart = getMonday(new Date()); switchTab('week'); }
  });
  $('#ybook-cover').addEventListener('click', openYearbook);
  $('#ybook-cover').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openYearbook(); }
  });
  $('#yearbook-book').addEventListener('click', (e) => {
    if (Date.now() - yearbookFlipAt < 600) return;
    if (yearbookMode === 'month') return;
    if (yearbookMode === 'week') {
      const dayEl = e.target.closest('.yb-week-day');
      if (dayEl && dayEl.dataset.date) {
        yearbookMode = 'day';
        yearbookDate = parseDateKey(dayEl.dataset.date);
        renderYearbook();
      }
      return;
    }
    if (e.target.closest('#year-page-right')) {
      diaryDate = addDays(yearbookDate, 1);
      switchTab('diary');
      return;
    }
    if (e.target.closest('#year-page-left')) {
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

  const trayForm = $('#tray-form');
  if (trayForm) {
    trayForm.addEventListener('submit', (e) => {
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
  }

  $('#longterm-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#longterm-input');
    const text = input.value.trim();
    if (!text) return;
    state.longTerm.push({ id: uid(), text, createdAt: Date.now() });
    input.value = '';
    save();
    renderLongterm();
    input.focus();
  });

  $('#fixed-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#fixed-input');
    const text = input.value.trim();
    if (!text) return;
    const todayK = dateKey(startOfDay(new Date()));
    state.fixed.push({
      id: uid(), seriesId: uid(), text,
      startDate: todayK, endDate: null, createdAt: Date.now()
    });
    input.value = '';
    save();
    ensureFixedForWeek(getMonday(new Date()));
    renderAll();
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
        const blob = await compressImage(file);
        const imgId = uid();
        await idbPut('images', imgId, { id: imgId, blob, createdAt: Date.now() });
        state.diaries[key].images.push(imgId);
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
    const idx = Number(btn.dataset.removeImg);
    const imgId = d.images[idx];
    d.images.splice(idx, 1);
    if (typeof imgId === 'string' && !imgId.startsWith('data:')) {
      revokeImageUrl(imgId);
      idbDelete('images', imgId).catch(() => {});
    }
    save();
    renderDiary();
  });

  $('#mood-row').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-mood]');
    if (!b) return;
    const key = dateKey(diaryDate);
    if (!state.diaries[key]) state.diaries[key] = { text: '', mood: '', weather: '', images: [] };
    state.diaries[key].mood = state.diaries[key].mood === b.dataset.mood ? '' : b.dataset.mood;
    save();
    renderDiary();
  });

  $('#weather-row').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-weather]');
    if (!b) return;
    const key = dateKey(diaryDate);
    if (!state.diaries[key]) state.diaries[key] = { text: '', mood: '', weather: '', images: [] };
    state.diaries[key].weather = state.diaries[key].weather === b.dataset.weather ? '' : b.dataset.weather;
    save();
    renderDiary();
  });

  $('#btn-settings').addEventListener('click', openSettings);

  document.addEventListener('click', (e) => {
    if (longPressFiredAt && Date.now() - longPressFiredAt < 700) {
      e.preventDefault();
      e.stopPropagation();
      longPressFiredAt = 0;
      return;
    }
    const dayAdd = e.target.closest('.day-add');
    if (dayAdd) {
      addTaskToDay(Number(dayAdd.dataset.day));
      return;
    }

    const longMenu = e.target.closest('[data-long-act="menu"]');
    if (longMenu) {
      const item = longMenu.closest('.long-item');
      if (item) openLongtermSheet(item.dataset.id);
      return;
    }
    const fixedMenu = e.target.closest('[data-fixed-act="menu"]');
    if (fixedMenu) {
      const item = fixedMenu.closest('.fixed-item');
      if (item) openFixedSheet(item.dataset.series);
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
      else if (act === 'menu') openWeekTaskSheet(id);
      return;
    }

    const taskEl = e.target.closest('.task, .list-item');
    if (taskEl) {
      if (taskEl.dataset.kind === 'list') openListTaskSheet(taskEl.dataset.id);
      else toggleTask(taskEl.dataset.id, false);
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
async function initStorage() {
  db = await openDB();
  let stored = await idbGet('meta', STATE_KEY).catch(() => null);
  let migrated = false;
  if (!stored) {
    let raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (raw) {
      try {
        stored = JSON.parse(raw);
        migrated = true;
      } catch (e) { stored = null; }
    }
  }
  state = await normalizeState(stored || defaultState());
  await idbPut('meta', STATE_KEY, JSON.parse(JSON.stringify(state)));
  if (migrated) {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }
}

async function init() {
  bindEvents();
  initSwipe();
  initLongPress();
  try {
    await initStorage();
  } catch (err) {
    console.error(err);
    try { state = await normalizeState(defaultState()); } catch (e) { state = defaultState(); }
  }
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
