const choices = {
  rock: { icon: '✊', label: 'Rock' },
  paper: { icon: '✋', label: 'Paper' },
  scissors: { icon: '✌️', label: 'Scissors' }
};

const winningMoves = {
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper'
};

const elements = {
  playerScore: document.querySelector('#playerScore'),
  cpuScore: document.querySelector('#cpuScore'),
  roundLabel: document.querySelector('#roundLabel'),
  playerPick: document.querySelector('#playerPick'),
  cpuPick: document.querySelector('#cpuPick'),
  resultText: document.querySelector('#resultText'),
  resultSubtext: document.querySelector('#resultSubtext'),
  history: document.querySelector('#history'),
  resetBtn: document.querySelector('#resetBtn'),
  clearHistoryBtn: document.querySelector('#clearHistoryBtn'),
  overlay: document.querySelector('#gameOverlay'),
  overlayTitle: document.querySelector('#overlayTitle'),
  overlayEmoji: document.querySelector('#overlayEmoji'),
  playAgainBtn: document.querySelector('#playAgainBtn'),
  statusDots: document.querySelectorAll('.status-dots i')
};

let playerScore = 0;
let cpuScore = 0;
let round = 1;
let matchOver = false;
const historyItems = [];

function getCpuChoice() {
  const moveList = Object.keys(choices);
  return moveList[Math.floor(Math.random() * moveList.length)];
}

function animatePick(element, icon) {
  element.classList.remove('reveal', 'winner');
  void element.offsetWidth;
  element.innerHTML = icon;
  element.classList.add('reveal');
}

function determineWinner(player, cpu) {
  if (player === cpu) return 'draw';
  return winningMoves[player] === cpu ? 'win' : 'loss';
}

function playRound(playerChoice) {
  if (matchOver) return;

  document.querySelectorAll('.choice').forEach((button) => {
    button.classList.toggle('selected', button.dataset.choice === playerChoice);
  });

  const cpuChoice = getCpuChoice();
  const outcome = determineWinner(playerChoice, cpuChoice);

  animatePick(elements.playerPick, choices[playerChoice].icon);
  animatePick(elements.cpuPick, choices[cpuChoice].icon);

  elements.playerPick.classList.remove('winner');
  elements.cpuPick.classList.remove('winner');

  if (outcome === 'win') {
    playerScore++;
    elements.resultText.textContent = 'You win the round!';
    elements.resultText.style.color = '#62d9a8';
    elements.resultSubtext.textContent = `${choices[playerChoice].label} beats ${choices[cpuChoice].label}`;
    elements.playerPick.classList.add('winner');
  } else if (outcome === 'loss') {
    cpuScore++;
    elements.resultText.textContent = 'CPU wins the round';
    elements.resultText.style.color = '#ff6ca8';
    elements.resultSubtext.textContent = `${choices[cpuChoice].label} beats ${choices[playerChoice].label}`;
    elements.cpuPick.classList.add('winner');
  } else {
    elements.resultText.textContent = "It's a draw";
    elements.resultText.style.color = '#57d7ef';
    elements.resultSubtext.textContent = `Both chose ${choices[playerChoice].label}`;
  }

  elements.playerScore.textContent = playerScore;
  elements.cpuScore.textContent = cpuScore;
  elements.statusDots.forEach((dot, index) => dot.classList.toggle('active', index < round % 4));

  historyItems.unshift({ playerChoice, cpuChoice, outcome });
  historyItems.splice(8);
  renderHistory();

  if (playerScore === 5 || cpuScore === 5) {
    endMatch();
  } else {
    round++;
    elements.roundLabel.textContent = `ROUND ${round}`;
  }
}

function renderHistory() {
  if (!historyItems.length) {
    elements.history.className = 'history-empty';
    elements.history.textContent = 'No moves yet';
    return;
  }

  elements.history.className = 'history-list';
  elements.history.innerHTML = historyItems.map((item) => {
    const outcomeLabel = item.outcome === 'win' ? 'W' : item.outcome === 'loss' ? 'L' : 'D';
    return `<div class="history-item ${item.outcome === 'win' ? 'win' : item.outcome === 'loss' ? 'loss' : ''}" title="You: ${choices[item.playerChoice].label}, CPU: ${choices[item.cpuChoice].label}">
      ${choices[item.playerChoice].icon} ${outcomeLabel} ${choices[item.cpuChoice].icon}
    </div>`;
  }).join('');
}

function endMatch() {
  matchOver = true;
  const playerWon = playerScore > cpuScore;
  elements.overlayEmoji.textContent = playerWon ? '🏆' : '🤖';
  elements.overlayTitle.textContent = playerWon ? 'You win!' : 'CPU wins!';
  elements.resultText.textContent = 'Match complete';
  elements.resultSubtext.textContent = `Final score: ${playerScore} – ${cpuScore}`;

  window.setTimeout(() => {
    elements.overlay.hidden = false;
  }, 500);
}

function resetGame() {
  playerScore = 0;
  cpuScore = 0;
  round = 1;
  matchOver = false;
  historyItems.length = 0;

  elements.playerScore.textContent = '0';
  elements.cpuScore.textContent = '0';
  elements.roundLabel.textContent = 'ROUND 1';
  elements.resultText.textContent = 'Choose your move';
  elements.resultText.style.color = '';
  elements.resultSubtext.textContent = 'First to 5 wins';
  elements.playerPick.innerHTML = '<span class="question">?</span>';
  elements.cpuPick.innerHTML = '<span class="question">?</span>';
  elements.playerPick.classList.remove('reveal', 'winner');
  elements.cpuPick.classList.remove('reveal', 'winner');
  elements.overlay.hidden = true;
  elements.statusDots.forEach((dot) => dot.classList.remove('active'));
  document.querySelectorAll('.choice').forEach((button) => button.classList.remove('selected'));
  renderHistory();
}

document.querySelectorAll('.choice').forEach((button) => {
  button.addEventListener('click', () => playRound(button.dataset.choice));
});

elements.resetBtn.addEventListener('click', resetGame);
elements.playAgainBtn.addEventListener('click', resetGame);
elements.clearHistoryBtn.addEventListener('click', () => {
  historyItems.length = 0;
  renderHistory();
});

document.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const keyChoices = { '1': 'rock', '2': 'paper', '3': 'scissors' };
  if (keyChoices[event.key]) playRound(keyChoices[event.key]);
  if (event.key === 'Escape') resetGame();
});
