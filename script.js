// Game state
const board = Array(9).fill("");
let currentPlayer = 'X';
let isGameActive = true;
const winningMessage = (winner) => `Player ${winner} wins!`;
const drawMessage = `It's a draw!`;

// DOM
const cells = Array.from(document.querySelectorAll('.cell'));
const statusEl = document.getElementById('status');
const currentPlayerEl = document.getElementById('currentPlayer');
const resetBtn = document.getElementById('resetBtn');
const vsAiCheckbox = document.getElementById('vsAi');

// Winning combinations
const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8], // rows
  [0,3,6],[1,4,7],[2,5,8], // cols
  [0,4,8],[2,4,6]          // diagonals
];

function init(){
  cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
    cell.textContent = '';
    cell.className = 'cell';
  });
  resetBtn.addEventListener('click', resetGame);
  vsAiCheckbox.addEventListener('change', resetGame);
  updateStatus();
}

function handleCellClick(e){
  const index = Number(e.target.dataset.index);
  if(!isGameActive || board[index]) return;
  makeMove(index, currentPlayer);

  // After the player's move, check for win/draw
  const result = checkResult();
  if(result) return;

  // If playing vs AI, let AI make a move as 'O'
  if(vsAiCheckbox.checked){
    isGameActive = false; // prevent double clicks while AI 'thinks'
    setTimeout(()=>{
      aiMove();
      isGameActive = true;
      checkResult();
    }, 300);
  }
}

function makeMove(index, player){
  board[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add('placed');
  cell.classList.add(player.toLowerCase());
  // switch player only if next move will be made by human
  currentPlayer = (player === 'X') ? 'O' : 'X';
  updateStatus();
}

function updateStatus(text){
  if(text) statusEl.textContent = text;
  else currentPlayerEl.textContent = currentPlayer;
}

/*
Win Check Logic Explanation:
- Iterate through each predefined winning triple in `WIN_COMBOS`.
- For each triple [a,b,c], check if board[a], board[b], board[c]
  are non-empty and equal. If they are equal, that player wins.
- If a winning triple is found, highlight the three cells and stop the game.
- If no winner and there are no empty squares left, the game is a draw.
*/
function checkResult(){
  // Check for a win
  for(const combo of WIN_COMBOS){
    const [a,b,c] = combo;
    if(board[a] && board[a] === board[b] && board[a] === board[c]){
      // We have a winner
      highlightWin(combo);
      updateStatus(winningMessage(board[a]));
      isGameActive = false;
      return true;
    }
  }

  // Check for draw
  if(board.every(cell => cell)){
    updateStatus(drawMessage);
    isGameActive = false;
    return true;
  }

  // No winner or draw: continue
  return false;
}

function highlightWin(combo){
  combo.forEach(i => cells[i].classList.add('win'));
}

function resetGame(){
  board.fill('');
  isGameActive = true;
  currentPlayer = 'X';
  cells.forEach(c => { c.textContent = ''; c.className = 'cell'; });
  updateStatus();
}

// Simple AI: try to win, then block, then take center, then random
function aiMove(){
  const ai = 'O';
  const human = 'X';
  const available = board
    .map((v,i) => v ? null : i)
    .filter(v => v !== null);

  if(!available.length) return;

  // 1) Can AI win this move?
  for(const i of available){
    board[i] = ai;
    if(checkPotentialWin(ai)){
      finishAIMove(i, ai);
      return;
    }
    board[i] = '';
  }

  // 2) Can human win next? Block them.
  for(const i of available){
    board[i] = human;
    if(checkPotentialWin(human)){
      board[i] = '';
      makeMove(i, ai);
      return;
    }
    board[i] = '';
  }

  // 3) Take center if available
  if(available.includes(4)){
    makeMove(4, ai);
    return;
  }

  // 4) Else pick random available
  const choice = available[Math.floor(Math.random()*available.length)];
  makeMove(choice, ai);
}

function finishAIMove(index, ai){
  board[index] = ai;
  makeMove(index, ai);
}

// Helper to test if a player would win given the current board
function checkPotentialWin(player){
  for(const combo of WIN_COMBOS){
    const [a,b,c] = combo;
    if(board[a] && board[b] && board[c] && board[a] === player && board[b] === player && board[c] === player){
      return true;
    }
  }
  return false;
}

// Initialize on load
init();
