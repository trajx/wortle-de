const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const VALID_WORDS = new Set(WORD_LIST);

const KEY_ROWS = [
  ["Q","W","E","R","T","Z","U","I","O","P"],
  ["A","S","D","F","G","H","J","K","L"],
  ["ENTER","Y","X","C","V","B","N","M","BACK"],
];

let solution = "";
let currentGuess = "";
let guesses = [];
let gameOver = false;
let keyStates = {};

const boardEl = document.getElementById("board");
const keyboardEl = document.getElementById("keyboard");
const messageEl = document.getElementById("message");
const helpModal = document.getElementById("help-modal");

function pickSolution() {
  return WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
}

function buildBoard() {
  boardEl.innerHTML = "";
  for (let r = 0; r < MAX_GUESSES; r++) {
    const row = document.createElement("div");
    row.className = "row";
    row.id = `row-${r}`;
    for (let c = 0; c < WORD_LENGTH; c++) {
      const tile = document.createElement("div");
      tile.className = "tile";
      tile.id = `tile-${r}-${c}`;
      row.appendChild(tile);
    }
    boardEl.appendChild(row);
  }
}

function buildKeyboard() {
  keyboardEl.innerHTML = "";
  KEY_ROWS.forEach(rowKeys => {
    const row = document.createElement("div");
    row.className = "kb-row";
    rowKeys.forEach(k => {
      const btn = document.createElement("button");
      btn.className = "key" + (k === "ENTER" || k === "BACK" ? " wide" : "");
      btn.textContent = k === "BACK" ? "⌫" : (k === "ENTER" ? "OK" : k);
      btn.dataset.key = k;
      btn.addEventListener("click", () => handleKey(k));
      row.appendChild(btn);
    });
    keyboardEl.appendChild(row);
  });
}

function showMessage(text, duration = 1500) {
  messageEl.textContent = text;
  messageEl.classList.add("show");
  if (duration > 0) {
    setTimeout(() => {
      messageEl.classList.remove("show");
      messageEl.textContent = "";
    }, duration);
  }
}

function handleKey(key) {
  if (gameOver) return;
  if (key === "ENTER") {
    submitGuess();
  } else if (key === "BACK") {
    currentGuess = currentGuess.slice(0, -1);
    renderCurrentRow();
  } else if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
    currentGuess += key;
    renderCurrentRow();
  }
}

function renderCurrentRow() {
  const r = guesses.length;
  for (let c = 0; c < WORD_LENGTH; c++) {
    const tile = document.getElementById(`tile-${r}-${c}`);
    const letter = currentGuess[c] || "";
    tile.textContent = letter;
    tile.classList.toggle("filled", !!letter);
  }
}

function shakeRow() {
  const row = document.getElementById(`row-${guesses.length}`);
  row.classList.add("shake");
  setTimeout(() => row.classList.remove("shake"), 400);
}

function submitGuess() {
  if (currentGuess.length !== WORD_LENGTH) {
    showMessage("Zu wenige Buchstaben");
    shakeRow();
    return;
  }
  if (!VALID_WORDS.has(currentGuess)) {
    showMessage("Nicht in der Wortliste");
    shakeRow();
    return;
  }

  const result = scoreGuess(currentGuess, solution);
  const r = guesses.length;

  result.forEach((state, c) => {
    const tile = document.getElementById(`tile-${r}-${c}`);
    setTimeout(() => {
      tile.classList.add("flip");
      setTimeout(() => tile.classList.add(state), 250);
    }, c * 300);
    updateKeyState(currentGuess[c], state);
  });

  guesses.push(currentGuess);

  setTimeout(() => {
    renderKeyboardStates();
    if (currentGuess === solution) {
      gameOver = true;
      showMessage(pickWinMessage(guesses.length), 4000);
    } else if (guesses.length === MAX_GUESSES) {
      gameOver = true;
      showMessage(`Verloren! Das Wort war ${solution}`, 5000);
    }
    currentGuess = "";
  }, WORD_LENGTH * 300 + 300);
}

function scoreGuess(guess, target) {
  const result = new Array(WORD_LENGTH).fill("absent");
  const targetLetters = target.split("");
  const used = new Array(WORD_LENGTH).fill(false);

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === targetLetters[i]) {
      result[i] = "correct";
      used[i] = true;
      targetLetters[i] = null;
    }
  }
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === "correct") continue;
    const idx = targetLetters.indexOf(guess[i]);
    if (idx !== -1) {
      result[i] = "present";
      targetLetters[idx] = null;
    }
  }
  return result;
}

function updateKeyState(letter, state) {
  const rank = { absent: 0, present: 1, correct: 2 };
  const current = keyStates[letter];
  if (!current || rank[state] > rank[current]) {
    keyStates[letter] = state;
  }
}

function renderKeyboardStates() {
  document.querySelectorAll(".key").forEach(btn => {
    const k = btn.dataset.key;
    const state = keyStates[k];
    btn.classList.remove("correct", "present", "absent");
    if (state) btn.classList.add(state);
  });
}

function pickWinMessage(tries) {
  const messages = ["Genial!", "Super!", "Klasse!", "Gut gemacht!", "Geschafft!", "Puh, gerade so!"];
  return messages[tries - 1] || "Gewonnen!";
}

function newGame() {
  solution = pickSolution();
  currentGuess = "";
  guesses = [];
  gameOver = false;
  keyStates = {};
  buildBoard();
  buildKeyboard();
  messageEl.textContent = "";
  messageEl.classList.remove("show");
}

document.addEventListener("keydown", (e) => {
  if (!helpModal.classList.contains("hidden")) return;
  const key = e.key.toUpperCase();
  if (key === "ENTER") handleKey("ENTER");
  else if (key === "BACKSPACE") handleKey("BACK");
  else if (/^[A-Z]$/.test(key)) handleKey(key);
});

document.getElementById("new-btn").addEventListener("click", newGame);
document.getElementById("help-btn").addEventListener("click", () => helpModal.classList.remove("hidden"));
document.getElementById("close-help").addEventListener("click", () => {
  helpModal.classList.add("hidden");
  localStorage.setItem("wortleHelpSeen", "1");
});

newGame();

if (!localStorage.getItem("wortleHelpSeen")) {
  helpModal.classList.remove("hidden");
}
