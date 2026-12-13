const photo = document.getElementById("photo");
const wrapper = document.getElementById("photo-wrapper");
const targetBox = document.getElementById("target-box");
const menu = document.getElementById("menu");
const timerEl = document.getElementById("timer");
const messageEl = document.getElementById("message");
const characterListEl = document.getElementById("character-list");
const scoresEl = document.getElementById("scores");
const restartButton = document.getElementById("restart");

const dialog = document.getElementById("end-dialog");
const finalTimeEl = document.getElementById("final-time");
const scoreForm = document.getElementById("score-form");
const playerNameInput = document.getElementById("player-name");
const scoreError = document.getElementById("score-error");
const closeDialogButton = document.getElementById("close-dialog");

let gameId = null;
let characters = [];
let foundIds = [];
let clickPosition = null;
let startTime = null;
let timerId = null;
let gameOver = false;
let messageTimeoutId = null;

// ---------- Helpers ----------

// Talks to the server and turns the answer into a JavaScript object
async function api(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }
  return data;
}

function postJson(url, body) {
  return api(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = type;
  clearTimeout(messageTimeoutId);
  messageTimeoutId = setTimeout(() => {
    messageEl.textContent = "";
    messageEl.className = "";
  }, 2500);
}

function imageReady() {
  if (photo.complete && photo.naturalWidth > 0) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    photo.addEventListener("load", resolve, { once: true });
    photo.addEventListener(
      "error",
      () => reject(new Error("The image failed to load")),
      { once: true }
    );
  });
}

// ---------- Timer (display only; the server keeps the real time) ----------

function updateTimer() {
  const seconds = (Date.now() - startTime) / 1000;
  timerEl.textContent = seconds.toFixed(1) + "s";
}

// ---------- Drawing things on the page ----------

function renderCharacterList() {
  characterListEl.innerHTML = "";
  characters.forEach((character) => {
    const li = document.createElement("li");
    li.textContent = character.name;
    li.classList.toggle("found", foundIds.includes(character.id));
    characterListEl.appendChild(li);
  });
}

function addMarker(x, y) {
  const marker = document.createElement("div");
  marker.className = "marker";
  marker.style.left = x + "%";
  marker.style.top = y + "%";
  wrapper.appendChild(marker);
}

function showTarget(x, y) {
  targetBox.style.left = x + "%";
  targetBox.style.top = y + "%";
  targetBox.hidden = false;

  menu.classList.toggle("flip", x > 70);
  menu.classList.toggle("flip-up", y > 80);

  menu.innerHTML = "";
  characters
    .filter((character) => !foundIds.includes(character.id))
    .forEach((character) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = character.name;
      button.addEventListener("click", () => makeGuess(character));
      menu.appendChild(button);
    });
}

function hideTarget() {
  targetBox.hidden = true;
}

// ---------- Game actions ----------

async function makeGuess(character) {
  const position = clickPosition;
  hideTarget(); // remove the box whether right or wrong

  try {
    const result = await postJson(`/api/games/${gameId}/guess`, {
      characterId: character.id,
      x: position.x,
      y: position.y,
    });

    foundIds = result.foundIds;
    renderCharacterList();

    if (result.correct) {
      addMarker(result.character.x, result.character.y);
      showMessage(`You found ${character.name}!`, "good");
    } else {
      showMessage(`That's not ${character.name}. Try again!`, "bad");
    }

    if (result.finished) {
      endGame(result.timeMs);
    }
  } catch (error) {
    showMessage(error.message, "bad");
  }
}

function endGame(timeMs) {
  gameOver = true;
  clearInterval(timerId);
  const seconds = (timeMs / 1000).toFixed(2);
  timerEl.textContent = seconds + "s";
  finalTimeEl.textContent = seconds + " seconds";
  scoreError.textContent = "";
  dialog.showModal();
}

async function loadScores() {
  try {
    const scores = await api("/api/scores");
    scoresEl.innerHTML = "";
    if (scores.length === 0) {
      scoresEl.innerHTML = "<li>No scores yet. Be the first!</li>";
      return;
    }
    scores.forEach((score) => {
      const li = document.createElement("li");
      li.textContent = `${score.playerName} - ${(score.timeMs / 1000).toFixed(2)}s`;
      scoresEl.appendChild(li);
    });
  } catch (error) {
    scoresEl.innerHTML = "<li>Could not load scores.</li>";
  }
}

async function startGame() {
  try {
    characters = await api("/api/characters");
    renderCharacterList();
    await imageReady(); // the timer begins only after the photo is visible
    const game = await postJson("/api/games", {});
    gameId = game.gameId;
    startTime = Date.now();
    timerId = setInterval(updateTimer, 100);
  } catch (error) {
    showMessage(error.message, "bad");
  }
}

// ---------- Events ----------

photo.addEventListener("click", (event) => {
  if (!gameId || gameOver) return;

  const rect = photo.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;

  clickPosition = { x, y };
  showTarget(x, y);
});

document.addEventListener("click", (event) => {
  if (!wrapper.contains(event.target)) {
    hideTarget();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideTarget();
  }
});

scoreForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading
  scoreError.textContent = "";
  try {
    await postJson(`/api/games/${gameId}/score`, {
      name: playerNameInput.value,
    });
    dialog.close();
    showMessage("Score saved!", "good");
    loadScores();
  } catch (error) {
    scoreError.textContent = error.message;
  }
});

closeDialogButton.addEventListener("click", () => dialog.close());
restartButton.addEventListener("click", () => window.location.reload());

// ---------- Go! ----------

loadScores();
startGame();