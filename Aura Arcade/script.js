// ==========================================
// 1. SYSTEM: 3D PARALLAX, CURSOR & PARTICLES
// ==========================================
const card = document.getElementById('glass-card');
const cursor = document.getElementById('custom-cursor');

// 3D Tilt Effekt
if (card) {
  document.addEventListener('mousemove', (e) => {
    card.classList.remove('resetting');
    let xAxis = (window.innerWidth / 2 - e.pageX) / 35;
    let yAxis = (window.innerHeight / 2 - e.pageY) / 35;
    card.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
  });
  
  document.addEventListener('mouseleave', () => { 
    card.classList.add('resetting');
    card.style.transform = `rotateY(0deg) rotateX(0deg)`; 
  });
}

// Custom Cursor Logic
document.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
});

// Cursor Hover-Effekt für alle interaktiven Elemente
function attachCursorHover() {
  document.querySelectorAll('button, input, #cookie, .menu-btn').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
  });
}
attachCursorHover();

// Partikel-Effekt beim Klicken
document.addEventListener('click', e => {
  for(let i=0; i<6; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 4;
    p.style.width = size + 'px'; p.style.height = size + 'px';
    p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px';
    
    // Zufällige Flugrichtung
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * 60 + 20;
    const tx = Math.cos(angle) * velocity;
    const ty = Math.sin(angle) * velocity;
    
    p.style.transform = `translate(${tx}px, ${ty}px)`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 800);
  }
});

function switchGame(gameId, clickedBtn) {
  const current = document.querySelector('.game-section.active');
  if(current) current.classList.remove('active');
  
  setTimeout(() => {
    const nextGame = document.getElementById(gameId);
    if (nextGame) nextGame.classList.add('active');
  }, 50);

  document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('active'));
  if (clickedBtn) clickedBtn.classList.add('active');
  resetReflexGame();
}

// ==========================================
// 2. GLOBALES XP & LEVEL SYSTEM (MIT AUTOSAVE)
// ==========================================
let xp = parseInt(localStorage.getItem('aura_xp')) || 0;
let level = parseInt(localStorage.getItem('aura_level')) || 1;
let score = parseInt(localStorage.getItem('aura_cookies')) || 0; // Keks Score
let upgradeCost = parseInt(localStorage.getItem('aura_upgrade')) || 20;

function initSaveData() {
  updateXPUI();
  updateClickerUI();
}

function gainXP(amount) {
  xp += amount;
  let maxXP = level * 100;
  
  if (xp >= maxXP) {
    xp = xp - maxXP;
    level++;
    triggerLevelUp();
  }
  
  localStorage.setItem('aura_xp', xp);
  localStorage.setItem('aura_level', level);
  updateXPUI();
}

function updateXPUI() {
  let maxXP = level * 100;
  document.getElementById('level-display').innerText = level;
  document.getElementById('xp-display').innerText = xp;
  document.getElementById('xp-max').innerText = maxXP;
  document.getElementById('xp-fill').style.width = `${(xp / maxXP) * 100}%`;
}

function triggerLevelUp() {
  // Generiert eine neue Theme-Farbe beim Level-Up!
  const newColor = "#" + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
  document.documentElement.style.setProperty('--accent', newColor);
  
  // Confetti-Simulation mit Partikeln in der Mitte
  for(let i=0; i<30; i++) {
    setTimeout(() => document.body.click(), i * 50);
  }
}

// Helferfunktionen
function randomChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function typeWriter(text, elementId, speed = 25) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.innerHTML = "";
  let i = 0;
  function type() {
    if (i < text.length) { el.innerHTML += text.charAt(i); i++; setTimeout(type, speed); }
  }
  type();
}

// ==========================================
// 3. DIE MINI-SPIELE (jetzt mit XP-Gain)
// ==========================================

const wer = ["Mein Router", "Ein dimensionsreisender Frosch", "Der CEO von Google", "Meine KI", "Ein Rudel Möwen"];
const was = ["hat mein Passwort", "hat meine Hausaufgaben", "hat mein Konzept", "hat mein Zeitgefühl", "hat meine Kaffeetasse"];
const warum = ["verschlüsselt.", "auf den Mond geschossen.", "in einen NFT verwandelt.", "gelöscht.", "getrunken."];
const genBtn = document.getElementById("generate-btn");
if (genBtn) {
  genBtn.addEventListener("click", () => {
    typeWriter(`${randomChoice(wer)} ${randomChoice(was)} ${randomChoice(warum)}`, "excuse-text");
    gainXP(5);
  });
}

let flips = 0;
const flipBtn = document.getElementById("flip-btn");
if (flipBtn) {
  flipBtn.addEventListener("click", function() {
    const coin = document.getElementById("coin");
    this.disabled = true; flips += 5; 
    const result = Math.random() < 0.5 ? 0 : 1; 
    const rotations = (flips * 180) + (result * 180);
    coin.style.transform = `rotateY(${rotations}deg) scale(1.5)`;
    setTimeout(() => {
      coin.style.transform = `rotateY(${rotations}deg) scale(1)`;
      this.disabled = false;
      gainXP(10);
    }, 2000);
  });
}

const sounds = {
  tada: "https://actions.google.com/sounds/v1/cartoon/cartoon_cowbell.ogg",
  airhorn: "https://www.soundjay.com/buttons/sounds/button-10.mp3", 
  fail: "https://www.soundjay.com/buttons/sounds/button-05.mp3",
  bruh: "https://www.soundjay.com/buttons/sounds/button-3.mp3"
};
function playSound(soundKey, btn) { 
  if (sounds[soundKey]) new Audio(sounds[soundKey]).play().catch(() => {});
  if (btn) {
    const circle = document.createElement("span");
    circle.classList.add("ripple");
    circle.style.left = "50%"; circle.style.top = "50%";
    circle.style.transform = "translate(-50%, -50%) scale(0)";
    btn.appendChild(circle);
    setTimeout(() => circle.remove(), 600);
  }
  gainXP(2);
}

function clickCookie(e) {
  score++; 
  updateClickerUI();
  gainXP(1);
  if (e && e.clientX) {
    const floatText = document.createElement("div");
    floatText.innerText = "+1"; floatText.classList.add("floating-text");
    floatText.style.left = `${e.clientX + (Math.random() - 0.5) * 40}px`;
    floatText.style.top = `${e.clientY - 20}px`;
    document.body.appendChild(floatText);
    setTimeout(() => floatText.remove(), 800);
  }
}
function buyUpgrade() {
  if (score >= upgradeCost) { 
    score -= upgradeCost; upgradeCost = Math.round(upgradeCost * 1.5); 
    updateClickerUI(); gainXP(25);
  }
}
function updateClickerUI() {
  document.getElementById("score-val").innerText = score;
  const btn = document.getElementById("upgrade-btn");
  if (btn) { btn.innerText = `Upgrade (${upgradeCost})`; btn.disabled = score < upgradeCost; }
  localStorage.setItem('aura_cookies', score);
  localStorage.setItem('aura_upgrade', upgradeCost);
}

const answers = ["Absolut.", "Negativ.", "Die Sterne sagen Ja.", "Frag nicht.", "Wahrscheinlich.", "Zu 100%."];
function askEightBall() {
  document.getElementById("ball-text").innerText = "...";
  setTimeout(() => { typeWriter(randomChoice(answers), "ball-text", 40); gainXP(5); }, 500);
}

let secret = Math.floor(Math.random() * 20) + 1;
function checkGuess() {
  const input = document.getElementById("guess-input"); const msg = document.getElementById("guess-message");
  const guess = parseInt(input.value);
  if (guess === secret) { 
    msg.style.color = "var(--success)"; msg.innerText = "Korrekt! +50 XP"; 
    secret = Math.floor(Math.random() * 20) + 1; gainXP(50);
  } else { 
    msg.style.color = "var(--danger)"; msg.innerText = guess > secret ? "Zu hoch." : "Zu niedrig."; 
    gainXP(1);
  }
}

function generateColor() {
  const hex = "#" + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0').toUpperCase();
  const box = document.getElementById("color-box");
  box.style.background = hex; box.innerText = hex;
  box.style.color = parseInt(hex.replace('#',''), 16) > 0xffffff/2 ? '#000' : '#fff';
  gainXP(5);
}

let reflexTimeout; let startT; let active = false;
function resetReflexGame() { 
  clearTimeout(reflexTimeout); active = false; 
  const rBtn = document.getElementById("reflex-btn");
  if(rBtn){ rBtn.style.background = "#fff"; rBtn.style.color = "#000"; rBtn.innerText = "Initialisieren"; } 
}
function clickReflex() {
  const rBtn = document.getElementById("reflex-btn"); const rTime = document.getElementById("reflex-time");
  if (!active) {
    active = true; rBtn.innerText = "Warte..."; rBtn.style.background = "#ff4757"; rBtn.style.color = "#fff";
    reflexTimeout = setTimeout(() => { rBtn.style.background = "#2ecc71"; rBtn.innerText = "KLICK!"; startT = Date.now(); }, Math.random() * 2000 + 1000);
  } else if (rBtn.style.background === "rgb(46, 204, 113)" || rBtn.style.background === "#2ecc71") {
    const diff = Date.now() - startT; rTime.innerText = `${diff}ms Reaktionszeit.`; 
    gainXP(Math.max(10, 100 - Math.floor(diff/10))); // Schneller = Mehr XP
    resetReflexGame();
  } else { rTime.innerText = "Zu früh."; resetReflexGame(); }
}

const i1 = ["Du gewöhnlicher", "Du absurder", "Du prätentiöser"];
const i2 = ["Pixel-schubsender", "Koffein-abhängiger", "Syntax-zerstörender"];
const i3 = ["Amateur.", "Bananenbieger.", "Schleifenzähler."];
function generateInsult() {
  typeWriter(`${randomChoice(i1)} ${randomChoice(i2)} ${randomChoice(i3)}`, "insult-text", 30);
  gainXP(5);
}

const icons = ["🍒", "🍋", "🍇", "💎", "7️⃣"];
function spinSlot() {
  const btn = document.getElementById("slot-btn"); btn.disabled = true;
  const s = [document.getElementById("slot1"), document.getElementById("slot2"), document.getElementById("slot3")];
  let spins = 0;
  let interval = setInterval(() => {
    s.forEach(slot => { slot.innerText = randomChoice(icons); slot.style.transform = `translateY(${Math.random()*10 - 5}px)`; });
    spins++;
    if(spins > 20) {
      clearInterval(interval);
      const res = [randomChoice(icons), randomChoice(icons), randomChoice(icons)];
      s.forEach((slot, idx) => { slot.innerText = res[idx]; slot.style.transform = "translateY(0)"; });
      const msg = document.getElementById("slot-message");
      if(res[0] === res[1] && res[1] === res[2]) { msg.style.color = "var(--success)"; msg.innerText = "JACKPOT! +100 XP"; gainXP(100); }
      else { msg.style.color = "var(--text-muted)"; msg.innerText = "Versuch's nochmal."; gainXP(5); }
      btn.disabled = false;
    }
  }, 50);
}

// Initiale Daten laden
initSaveData();