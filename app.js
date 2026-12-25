'use strict';

// 三张签的固定顺序为厦门、新疆、东北。每个选项同时描述一种主要和一种次要偏好。
const trips = [
  {
    name: '厦门', place: '福建 · 厦门', file: 'xiamen.webp', code: 'XIAMEN',
    persona: '海风漫游家', line: '去看海，把时间交给潮汐。',
    stops: [
      ['鼓浪屿', '拐进老别墅之间的小巷，慢慢走到海边。'],
      ['沙坡尾', '在避风坞边找间小店，尝一碗沙茶面。'],
      ['环岛路', '沿海骑一段，在白城沙滩等天色变粉。']
    ],
    meow: '下一班渡轮，一起坐吗？'
  },
  {
    name: '新疆', place: '新疆 · 伊犁', file: 'xinjiang.webp', code: 'XINJIANG',
    persona: '旷野探险家', line: '去天山脚下，追一场草原的风。',
    stops: [
      ['赛里木湖', '沿湖走走，看云影把湖水染成不同的蓝。'],
      ['伊宁', '去六星街逛彩色小院，尝一球手工冰淇淋。'],
      ['那拉提', '去草原看马群，在雪山前拍一张合照。']
    ],
    meow: '草地这么大，够我打十个滚！'
  },
  {
    name: '东北', place: '东北 · 哈尔滨＋延边', file: 'dongbei.webp', code: 'HARBIN / YANBIAN',
    persona: '街巷寻味家', line: '从哈尔滨到延边，一路逛，一路吃。',
    stops: [
      ['哈尔滨', '看圣索菲亚教堂，去中央大街散步。'],
      ['延边 · 延吉', '逛水上市场，尝打糕和延边烤肉。'],
      ['延边 · 图们', '去图们江边散步，听风吹过河岸。']
    ],
    meow: '帽子戴好，去早市啦！'
  }
];

const questions = [
  ['假期第一天，你最想怎么醒来？', [
    ['听着海浪，再赖一会儿床', 0, 1, '听着海浪赖床'],
    ['天刚亮就出门，去山顶等日出', 1, 2, '上山等日出'],
    ['循着香味，去早市吃早餐', 2, 0, '去早市吃早餐']
  ]],
  ['走到岔路口，你会跟着什么走？', [
    ['人群的笑声，过去凑个热闹', 2, 1, '去人群里凑热闹'],
    ['带路的小猫，看它去哪儿', 0, 2, '跟着小猫走'],
    ['好奇心，越陌生越想去', 1, 0, '探索陌生的地方']
  ]],
  ['胶卷只够再拍一张，你想拍下什么？', [
    ['公路尽头，连绵的雪山', 1, 0, '拍下远方的雪山'],
    ['小店老板笑着递来热汤', 2, 1, '记录小店的烟火气'],
    ['老房子墙上摇晃的树影', 0, 2, '收藏午后的树影']
  ]],
  ['朋友把下午交给你安排，你会怎么选？', [
    ['找个舒服的地方坐到日落', 0, 2, '闲坐到日落'],
    ['逛逛本地人推荐的小店', 2, 1, '探访本地小店'],
    ['租辆车，沿风景最美的路开', 1, 0, '开车兜风']
  ]],
  ['哪一顿饭最让你惦记？', [
    ['围着热锅，和朋友聊到打烊', 2, 0, '围桌畅聊'],
    ['徒步后，在草地上分一块馕', 1, 2, '在草地上分享烤馕'],
    ['海边小摊的一碗面配冰饮', 0, 1, '在海边吃面']
  ]],
  ['给未来的自己写张明信片，你会写哪句？', [
    ['愿我有勇气去更远的地方', 1, 2, '去更远的地方'],
    ['慢下来，给自己留点空白', 0, 1, '给自己留点空白'],
    ['下次见面，还要一起吃饭', 2, 0, '和朋友再聚一餐']
  ]]
];

// 每题给首选方向 3 分，次选方向 1 分。分差超过两道题的主偏好时不再参与抽签。
function distribution(answers) {
  const points = [0, 0, 0];
  const leads = [0, 0, 0];
  answers.forEach((choice, i) => {
    const [, first, second] = questions[i][1][choice];
    points[first] += 3;
    leads[first]++;
    points[second] += 1;
  });
  const best = Math.max(...points);
  const weights = points.map((score,i) => !leads[i] || best - score > 6 ? 0 : Math.exp((score - best) / 2.8));
  const total = weights.reduce((a,b) => a + b);
  return weights.map(w => w / total);
}

function draw(answers, slot, random = Math.random()) {
  const probs = distribution(answers);
  // 同一轮牌里，不同的位置使用随机区间中相隔 1/3 的点，保持相同的边际概率。
  let u = (random + slot / 3) % 1;
  for (let i=0; i<probs.length; i++) {
    if (u < probs[i]) return i;
    u -= probs[i];
  }
  return probs.lastIndexOf(Math.max(...probs));
}

function describe(answers, result) {
  const likes = answers.map((a,i) => questions[i][1][a]).filter(option => option[1] === result);
  const first = likes[0][3];
  const last = likes[likes.length - 1][3];
  const clue = likes.length > 1 ? '你想' + first + '，也想' + last + '。' : '你选了「' + first + '」。';
  return clue + [
    '在厦门，留半天给海边，连发呆都算行程。',
    '把新疆的湖泊、草原和雪山，串成一趟公路旅行吧。',
    '从哈尔滨的老街逛到延边的早市，跟着香味走就好。'
  ][result];
}

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon = (id, cls='') => '<svg class="icon ' + cls + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
const two = n => String(n).padStart(2,'0');
const home = $('#home'), play = $('#play'), modal = $('#modal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const portrait = window.matchMedia('(max-aspect-ratio:4/5)');
let scene = 0, step = 0, answers = [], winner = null, state = 'home', seed;
let busy = false, catTimer, toastTimer, cueTimer, resultTimer, nextTimer;
let audioCtx, sound = true;
try { sound = localStorage.getItem('trip-effects') !== 'off'; } catch {}
function updateSound() {
  const btn = $('.sound');
  btn.setAttribute('aria-pressed',String(sound));
  btn.title = sound ? '关闭音效' : '开启音效';
  btn.setAttribute('aria-label',btn.title);
  btn.innerHTML = icon(sound ? 'sound-on' : 'sound-off');
}
updateSound();

// 短促的点击、纸签滑动和揭晓提示音，只有用户开始操作后才启用。
function fx(type='tap') {
  if (!sound) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(()=>{});
    const ctx = audioCtx;
    const tone = (f,end,life,amp,offset=0) => {
      const osc=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime+offset;
      osc.frequency.setValueAtTime(f,t);
      osc.frequency.exponentialRampToValueAtTime(end,t+life*.58);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(amp,t+.014);
      gain.gain.exponentialRampToValueAtTime(.0001,t+life);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t); osc.stop(t+life+.01);
    };
    if(type==='win') {tone(995,990,1,.066);tone(2020,2002,.62,.036);tone(3010,3010,.4,.012);}
    else if(type==='turn') {tone(170,630,.32,.054);tone(195,790,.28,.036,.12);}
    else if(type==='cat') {tone(620,990,.16,.036);tone(1000,550,.25,.04,.085);}
    else tone(420,685,.12,.055);
  } catch { /* 无声环境也可正常抽签。 */ }
}

function glints() {
  $('.glints').innerHTML = Array.from({length:16},(_,i) => {
    const x = portrait.matches ? 4 + i*3.5 : 24 + i*2.7;
    const y = (portrait.matches ? 72 : 68) + (i*13 % 9);
    return '<i style="left:'+x+'%;top:'+y+'%;--w:'+(5 + i%4*3)+'px;animation-delay:-'+(i*1.4%3.7)+'s"></i>';
  }).join('');
}
glints();
portrait.addEventListener?.('change',glints);

function showScene(index) {
  scene = (index+trips.length)%trips.length;
  $$('.land').forEach((el,i)=>el.classList.toggle('active',scene===i));
  $$('.pips i').forEach((el,i)=>el.classList.toggle('current',scene===i));
  $('#place').textContent = trips[scene].place;
  $('.hello span').hidden = true;
}

function focusAt(el) {
  window.scrollTo(0,0);
  el?.focus({preventScroll:true});
}
function setStage(next, html) {
  clearTimeout(nextTimer); clearTimeout(cueTimer); clearTimeout(resultTimer);
  busy = false;
  state = next;
  const atHome = next === 'home';
  document.body.classList.toggle('playing', !atHome);
  home.hidden = !atHome;
  play.hidden = atHome;
  play.innerHTML = html || '';
  if(atHome) {
    answers = [];
    winner = null;
    $('.hello span').hidden = true;
    $('#celebrate').replaceChildren();
    focusAt($('#headline'));
  } else {
    focusAt(play.querySelector('h2'));
  }
}

function renderQuestion(n) {
  step = n;
  const [title, choices] = questions[step];
  const options = choices.map(([label],i) => {
    const checked = answers[step] === i;
    return '<button type="button" class="option'+(checked?' selected':'')+'" data-action="choose" data-i="'+i+'" aria-pressed="'+checked+'"><b>'+ 'ABC'[i] +'</b><span>'+label+'</span>'+icon(checked?'check':'chev')+'</button>';
  }).join('');
  setStage('quiz',`
    <article class="paper quiz">
      <div class="q-top"><span>${icon('ticket')} 旅行性格测试</span><span class="count"><b>${two(n+1)}</b> / ${two(questions.length)}</span></div>
      <div class="progress" aria-hidden="true"><div style="width:${(n+1)/questions.length*100}%">${icon('plane')}</div></div>
      <div class="page-in">
        <h2 tabindex="-1"><span class="sr">第 ${n+1} 题，</span>${title}</h2>
        <div class="options">${options}</div>
      </div>
      <div class="q-bottom">
        <button class="quiet" data-action="back">${icon('arrow','reverse')}${n?'上一题':'返回首页'}</button>
        <span>凭第一感觉选就好</span>
      </div>
    </article>`);
}

function choose(btn, i) {
  if (state!=='quiz' || busy) return;
  busy = true;
  fx();
  answers[step] = i;
  $$('.option').forEach((node,j)=>{
    node.classList.toggle('selected',j===i);
    node.setAttribute('aria-pressed', String(j===i));
    node.querySelector('svg use').setAttribute('href',j===i?'#check':'#chev');
  });
  btn.classList.add('chosen');
  nextTimer = setTimeout(() => {
    if (step+1 === questions.length) showDeck();
    else renderQuestion(step+1);
  },reduceMotion.matches ? 60 : 275);
}

function showDeck() {
  seed = Math.random();
  const cards = [0,1,2].map(i=>`
    <button type="button" class="card" style="--i:${i-1}" data-action="pick" data-i="${i}" aria-label="抽第${'一二三'[i]}张旅行签">
      <span class="flipper">
        <span class="cover" aria-hidden="true">
          <span class="compass">${icon('spark')}<img src="cat.svg" alt="">${icon('spark')}</span>
          <b>旅行签</b><small>TRAVEL PASS</small>
        </span>
        <span class="front" aria-hidden="true"></span>
      </span>
    </button>`).join('');
  setStage('deck',`
    <article class="lottery">
      <h2 tabindex="-1">凭直觉，抽一张旅行签</h2>
      <p>你的 6 个答案，已经藏在签里啦</p>
      <div class="deck">${cards}</div>
      <button class="quiet revise" data-action="back">${icon('arrow','reverse')}返回修改答案</button>
      <button class="quiet skip" data-action="skip" hidden>跳过动画 ${icon('arrow')}</button>
    </article>`);
  fx('turn');
}

function pick(btn, i) {
  if(state!=='deck' || busy) return;
  busy = true;
  state = 'drawing';
  winner = draw(answers,i,seed);
  const trip = trips[winner];
  btn.querySelector('.front').innerHTML = `<img src="${trip.file}" alt=""><small>你的下一站</small><b>${trip.name}</b>${winner===2?'<em>哈尔滨 ＋ 延边</em>':''}`;
  $('.revise').hidden = true;
  btn.classList.add('picked');
  $('.lottery').classList.add('drawing');
  $$('.card').forEach(el=>{el.disabled=true});
  $('.skip').hidden = false;
  $('.skip').focus({preventScroll:true});
  fx('turn');
  if(reduceMotion.matches){ reveal(); return; }
  cueTimer = setTimeout(()=>{ showScene(winner); fx('win'); celebrate(); }, 950);
  resultTimer = setTimeout(reveal, 2550);
}

function celebrate() {
  if(reduceMotion.matches) return;
  const colors = ['#ffcc3e','#ff8361','#56b7ef','#fffcdf','#54d1b7'];
  const layer = $('#celebrate');
  layer.replaceChildren();
  for(let i=0; i<68; i++){
    const dot = document.createElement('i');
    const angle = Math.random()*6.2832, len = 18 + Math.random()*56;
    dot.style.cssText = '--dx:'+ Math.cos(angle)*len+'vmin;--dy:'+(Math.sin(angle)*len-11)+'vmin;--rot:'+Math.random()*640+'deg;background:'+colors[i%5]+';animation-delay:'+Math.random()*.25+'s';
    layer.append(dot);
  }
  setTimeout(()=>layer.replaceChildren(),2600);
}

function reveal() {
  if(state!=='drawing') return;
  const trip = trips[winner];
  showScene(winner);
  const route = trip.stops.map(([place,plan])=>`<li><strong>${place}</strong><span>${plan}</span></li>`).join('');
  setStage('result',`
    <article class="paper result page-in">
      <div class="postcard">
        <img src="${trip.file}" alt="${trip.place}旅行插画">
        <span class="stamp">${icon('plane')}<b>已抽中</b></span>
      </div>
      <div class="result-body">
        <div class="destination">
          <div><small>你的下一站</small>
          <h2 tabindex="-1">${winner===0?'福建 · 厦门':trip.name}${winner===2?'<span>哈尔滨 ＋ 延边</span>':''}</h2></div>
          <span class="tag">${trip.persona}</span>
        </div>
        <p>${describe(answers,winner)}</p>
        <div class="perforation"></div>
        <h3>${icon('map-pin')} 推荐三站</h3>
        <ol>${route}</ol>
        <div class="actions">
          <button class="primary" data-action="save">${icon('save')}保存旅行签</button>
          <button class="outline-btn" data-action="redraw">${icon('retry')}再抽一次</button>
        </div>
        <button class="quiet redo" data-action="start">重新测试</button>
      </div>
    </article>`);
}

function openDialog(html, cls='') {
  modal.className = cls;
  $('#modalContent').innerHTML = html;
  if(!modal.open) modal.showModal();
}

function rules(){
  openDialog(`
    <img class="mini-logo" src="cat.svg" alt="">
    <h2 id="modalTitle">怎么玩？</h2>
    <ol class="rules">
      <li><b>跟着直觉答 6 道题</b><p>每题选一个最像你的答案，选好后自动进入下一题。想改答案，可以点「上一题」。</p></li>
      <li><b>亲手抽一张签</b><p>厦门、新疆、东北，共三条路线。哈尔滨和延边在同一张东北签里。首页切换风景不影响结果。</p></li>
      <li><b>把下一站装进口袋</b><p>翻开旅行签，看看推荐的三个去处。可以保存图片，也可以用同一组答案再抽一次。</p></li>
    </ol>
    <details><summary>答题会怎样影响抽签？</summary>
    <p>每题给主偏好路线加 3 分，次偏好路线加 1 分。有过主偏好、且距最高分不超过 6 分的路线才会入选。分数越高，抽中机会越大。只有一条入选时就会直接抽中它。</p>
    <p>三张牌代表三次抽签机会，背后可能是同一条路线。答案只在本页计算，不会上传。</p></details>
    <button class="primary full" data-action="close">知道啦</button>`);
}

function message(text){
  const toast = $('#toast');
  clearTimeout(toastTimer);
  toast.hidden=false;
  toast.textContent=text;
  toastTimer=setTimeout(()=>{toast.hidden=true},2500);
}

// 在本机绘制旅行签。图片里只保留目的地和游玩建议，不包含问卷的具体答案。
async function postcard(){
  const trip=trips[winner];
  const art=$('.postcard img');
  if(!art.complete) await art.decode();
  const paper=document.createElement('canvas');
  paper.width=1080;paper.height=1440;
  const ctx=paper.getContext('2d');
  const ink='#143456', blue='#37779d', cream='#fffcf1';
  function write(str,x,y,px,weight=600,color=ink,align='left',max=930){
    ctx.font=weight+' '+px+'px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle=color;
    ctx.textAlign=align;
    ctx.fillText(str,x,y,max);
  }
  function line(y){
    ctx.beginPath();ctx.moveTo(64,y);ctx.lineTo(1016,y);
    ctx.strokeStyle='#88a5b6';ctx.lineWidth=3;ctx.setLineDash([11,11]);ctx.stroke();ctx.setLineDash([]);
  }
  ctx.fillStyle=cream;ctx.fillRect(0,0,1080,1440);
  ctx.drawImage(art,0,0,1080,608);
  write('旅 行 抽 签 局',56,83,34,800);
  ctx.fillStyle=cream;
  ctx.fillRect(698,36,336,70);
  write('TRAVEL PASS   /   0'+(winner+1),866,82,28,700,ink,'center');
  write('我的下一站',68,705,39,650,blue);
  write(winner===0?'福建 · 厦门':trip.name,60,827,110,900);
  if(winner===2)write('哈尔滨 ＋ 延边',315,815,43,750);
  ctx.save();ctx.translate(837,750);ctx.rotate(-.1);
  ctx.strokeStyle='#dc5a3b';ctx.lineWidth=5;ctx.strokeRect(-157,-54,314,108);
  ctx.lineWidth=2;ctx.strokeRect(-147,-44,294,88);
  write(trip.persona,0,15,44,750,'#dc5a3b','center');
  ctx.restore();
  write(trip.line,68,913,44);
  line(969);
  trip.stops.forEach(([place,plan],i)=>{
    const y=1059+i*104;
    write('0'+(i+1),69,y,33,800,blue);
    write(place,141,y,37,800,ink,'left',217);
    write(plan,375,y,32,500,ink,'left',643);
  });
  line(1324);
  write('下一站，去哪儿？',64,1395,34,800);
  write(trip.code,1016,1395,30,700,blue,'right');
  return paper.toDataURL('image/png');
}

async function save(){
  if(state!=='result' || busy) return;
  busy=true;
  try {
    const url=await postcard();
    if(state!=='result') return;
    openDialog(`<h2 id="modalTitle">收好你的旅行签</h2>
      <img class="saved-image" src="${url}" alt="${trips[winner].place}旅行签">
      <p>手机上也可以长按图片保存</p>
      <a class="primary full" href="${url}" download="旅行签-${trips[winner].name}.png">${icon('save')}下载图片</a>`, 'poster');
  } catch {
    message('图片还没准备好，请稍后重试或截屏保存');
  } finally { busy=false; }
}

function goHome() {
  if(busy || state==='drawing') return;
  if(state==='home' || state==='result' || !answers.length) setStage('home');
  else openDialog(`<h2 id="modalTitle">要回首页吗？</h2><p>这次的答案会清空，可以重新开始测试。</p>
    <div class="actions"><button class="outline-btn" data-action="reset">回到首页</button>
    <button class="primary" data-action="close">继续测试</button></div>`,'confirm');
}
function back(){
  if (busy) return;
  if (state==='deck') renderQuestion(questions.length-1);
  else if (state==='quiz' && step>0) renderQuestion(step-1);
  else if (state==='quiz') goHome();
}

document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-action]');
  if(!btn || btn.disabled) return;
  const action=btn.dataset.action;
  const i=Number(btn.dataset.i);
  if(action==='sound') {
    sound=!sound;
    try{ localStorage.setItem('trip-effects',sound?'on':'off'); }catch{}
    if(!sound && audioCtx) audioCtx.suspend().catch(()=>{});
    updateSound(); fx(); message(sound?'音效已开启':'音效已关闭');
  } else if(action==='rules') rules();
  else if(action==='close') modal.close();
  else if(action==='home') goHome();
  else if(action==='reset'){ modal.close();setStage('home'); }
  else if(action==='start'){
    fx(); answers=[]; winner=null; renderQuestion(0);
    if (portrait.matches) trips.forEach(t=>{const img=new Image();img.src=t.file;});
  } else if(action==='prev-scene' || action==='next-scene'){
    showScene(scene+(action==='prev-scene'?-1:1)); fx('turn');
  } else if(action==='cat'){
    const bubble=$('.hello span');
    bubble.textContent=trips[scene].meow;
    bubble.hidden=false; fx('cat');
    clearTimeout(catTimer);
    catTimer=setTimeout(()=>{bubble.hidden=true},2200);
  } else if(action==='choose') choose(btn,i);
  else if(action==='back') back();
  else if(action==='pick') pick(btn,i);
  else if(action==='skip') reveal();
  else if(action==='save') save();
  else if(action==='redraw') showDeck();
});
modal.addEventListener('click',e=>{
  if(e.target!==modal) return;
  const rect=modal.getBoundingClientRect();
  if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) modal.close();
});
modal.addEventListener('close',()=>{ $('#modalContent').replaceChildren(); });

document.addEventListener('keydown', e=>{
  if (modal.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  const n='abc'.indexOf(e.key.toLowerCase());
  if (state==='home' && ['ArrowLeft','ArrowRight'].includes(e.key)) {
    showScene(scene+(e.key==='ArrowLeft'?-1:1));
  } else if (state==='quiz' && n>=0) choose($$('.option')[n],n);
  else if (state==='deck' && ['1','2','3'].includes(e.key)) $$('.card')[Number(e.key)-1].click();
  else if (e.key==='Escape') back();
});
let startX=0,startY=0;
home.addEventListener('touchstart',e=>{
  startX=e.touches[0].clientX;
  startY=e.touches[0].clientY;
},{passive:true});
home.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-startX, dy=e.changedTouches[0].clientY-startY;
  if(Math.abs(dx)>60 && Math.abs(dx)>1.6*Math.abs(dy)) showScene(scene + (dx<0?1:-1));
},{passive:true});
