// 검정 단계 HEX (48개)
const BLACK_HEX = [
  "#000000","#050505","#0A0A0A","#0F0F0F","#141414","#191919","#1E1E1E","#232323",
  "#282828","#2D2D2D","#323232","#373737","#3C3C3C","#414141","#464646","#4B4B4B",
  "#505050","#555555","#5A5A5A","#5F5F5F","#646464","#696969","#6E6E6E","#737373",
  "#787878","#7D7D7D","#828282","#878787","#8C8C8C","#919191","#969696","#9B9B9B",
  "#A0A0A0","#A5A5A5","#AAAAAA","#AFAFAF","#B4B4B4","#B9B9B9","#BEBEBE","#C3C3C3",
  "#CDCDCD","#D2D2D2","#D7D7D7","#DCDCDC","#E1E1E1","#E6E6E6","#EBEBEB"
];

const SUBTITLE = {
  before: "아무에게도 말하지 못하게 혼합된 색",
  after:  "이제는 누군가에게나 말할 수 있게 혼합된 색"
};

// ====== 저장 키 ======
const KEY_READ = "black_read";          // 읽은 글 목록
const KEY_UNLOCKED = "unlocked_black";  // 검정 열쇠 해금 여부
const KEY_MODE = "black_key_mode";      // before/after 토글 상태

// ====== 읽음 ======
function getRead(){
  return JSON.parse(localStorage.getItem(KEY_READ) || "[]");
}

function markRead(id){
  const read = getRead();
  if(!read.includes(id)){
    read.push(id);
    localStorage.setItem(KEY_READ, JSON.stringify(read));
  }
}

// ====== 열쇠 ======
function isBlackUnlocked(){
  return localStorage.getItem(KEY_UNLOCKED) === "true";
}
function unlockBlack(){
  localStorage.setItem(KEY_UNLOCKED, "true");
}
function getBlackMode(){
  return localStorage.getItem(KEY_MODE) || "before";
}
function setBlackMode(mode){
  localStorage.setItem(KEY_MODE, mode);
}

// ====== UI ======
function isBright(hex){
  const c = hex.slice(1);
  const r = parseInt(c.slice(0,2),16);
  const g = parseInt(c.slice(2,4),16);
  const b = parseInt(c.slice(4,6),16);
  return (0.2126*r + 0.7152*g + 0.0722*b) > 140;
}

function applySubtitleText(){
  const subtitleEl = document.getElementById("black-subtitle");
  if(!subtitleEl) return;
  subtitleEl.textContent = (getBlackMode() === "after") ? SUBTITLE.after : SUBTITLE.before;
}

function applyBlackTheme(){
  const card = document.getElementById("black-subtitle-card");
  if(!card) return;

  if(getBlackMode() === "after" && isBlackUnlocked()){
    card.style.background = "#fff";
    card.style.color = "#000";
    return;
  }

  const count = getRead().length;
  const idx = Math.min(count, BLACK_HEX.length - 1);
  const bg = BLACK_HEX[idx];

  card.style.background = bg;
  card.style.color = isBright(bg) ? "#000" : "#fff";
}

function checkUnlock(){
  const count = getRead().length;
  if(count >= 48 && !isBlackUnlocked()){
    unlockBlack();
  }
}

function renderKeys(){
  const keysEl = document.getElementById("keys");
  if(!keysEl) return;

  const unlocked = isBlackUnlocked();
  const active = (getBlackMode() === "after") && unlocked;

  if(!unlocked){
    keysEl.innerHTML = `<button class="locked" disabled>🔒 검정색</button>`;
    return;
  }

  keysEl.innerHTML = `
    <button id="blackKeyBtn" class="${active ? "active" : ""}">
      ${active ? "🗝✨" : "🗝"} 검정색
    </button>
  `;

  document.getElementById("blackKeyBtn").addEventListener("click", ()=>{
    const next = (getBlackMode() === "after") ? "before" : "after";
    setBlackMode(next);
    applySubtitleText();
    applyBlackTheme();
    renderKeys();
  });
}

// ====== 진행도 (0/48) ======
function updateProgress(){
  const el = document.getElementById("progress");
  if(!el) return;
  el.textContent = `${getRead().length} / 48`;
}

// ====== (읽음) 표시 ======
function initOriginalTitles(){
  document.querySelectorAll(".post").forEach(post=>{
    const h2 = post.querySelector("h2");
    if(h2 && !post.dataset.title){
    post.dataset.title = h2.textContent.replace(" ·", "").replace(" (읽음)", "");
    }
  });
}

function markReadUI(){
  const read = getRead();
  document.querySelectorAll(".post").forEach(post=>{
    const id = post.dataset.id;
    const h2 = post.querySelector("h2");
    if(!h2) return;

    const base = post.dataset.title || h2.textContent.replace(" (읽음)", "");
    if(read.includes(id)){
      h2.textContent = `${base} ·`;
    } else {
      h2.textContent = base;
    }
  });
}

// ====== 글 펼침/접힘 ======
function togglePost(post){
  post.classList.toggle("open");
}

// ====== 클릭 이벤트 ======
document.querySelectorAll(".post").forEach(post=>{
  post.addEventListener("click", ()=>{
    // 펼침/접힘
    togglePost(post);

    // '열렸을 때만' 읽음 처리 (원하면 이게 더 자연스러움)
    if(post.classList.contains("open")){
      markRead(post.dataset.id);
    }

    checkUnlock();
    applySubtitleText();
    applyBlackTheme();
    renderKeys();
    updateProgress();
    markReadUI();
  });
});

// ====== 초기 렌더 ======
initOriginalTitles();
checkUnlock();
applySubtitleText();
applyBlackTheme();
renderKeys();
updateProgress();
markReadUI();
const resetBtn = document.getElementById("resetBtn");
if(resetBtn){
  resetBtn.addEventListener("click", ()=>{
    localStorage.removeItem("black_read");
    localStorage.removeItem("unlocked_black");
    localStorage.removeItem("black_key_mode");
    location.reload();
  });
}
function hardReset(){
  localStorage.removeItem("black_read");
  localStorage.removeItem("unlocked_black");
  localStorage.removeItem("black_key_mode");
  location.reload();
}

// 버튼으로 초기화
document.addEventListener("DOMContentLoaded", ()=>{
  const btn = document.getElementById("resetBtn");
  if(btn){
    btn.addEventListener("click", hardReset);
  }
});

// 콘솔에서도 초기화 가능
window.resetBlack = hardReset;
