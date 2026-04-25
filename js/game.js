// ──────────────────────────────────────────────
//  STATE
// ──────────────────────────────────────────────
const SIZE = 4;
const WIN  = 4;

let board       = Array(16).fill(null);
let currentTurn = 'X';
let humanRole   = 'X';
let aiRole      = 'O';
let algorithm   = 'minimax';
let maxDepth    = 4;
let gameOver    = false;
let scores      = { X: 0, O: 0, D: 0 };
let moveCount   = 0;
let lastMM      = 0;
let lastAB      = 0;
let lastHeuristic = { own: 0, block: 0, center: 0, total: 0 };

// ──────────────────────────────────────────────
//  LINES — all winning lines for 4×4 board
// ──────────────────────────────────────────────
function buildLines() {
  const lines = [];
  // rows
  for (let r = 0; r < SIZE; r++) {
    const row = [];
    for (let c = 0; c < SIZE; c++) row.push(r * SIZE + c);
    lines.push(row);
  }
  // cols
  for (let c = 0; c < SIZE; c++) {
    const col = [];
    for (let r = 0; r < SIZE; r++) col.push(r * SIZE + c);
    lines.push(col);
  }
  // diag principal
  lines.push([0, 5, 10, 15]);
  // diag anti
  lines.push([3, 6, 9, 12]);
  return lines;
}
const ALL_LINES = buildLines();

// ──────────────────────────────────────────────
//  GAME LOGIC
// ──────────────────────────────────────────────
function checkWinner(b) {
  for (const line of ALL_LINES) {
    const [a, c, d, e] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d] && b[a] === b[e])
      return { winner: b[a], line };
  }
  return null;
}

function isBoardFull(b) {
  return b.every(c => c !== null);
}

function getEmptyCells(b) {
  const r = [];
  for (let i = 0; i < 16; i++) if (!b[i]) r.push(i);
  return r;
}

// ──────────────────────────────────────────────
//  HEURISTIC
//  Criterios:
//  1. Fichas propias en líneas abiertas
//  2. Bloqueo de líneas del oponente con 3 fichas
//  3. Control del centro (celdas 5,6,9,10)
// ──────────────────────────────────────────────
const CENTER_CELLS = [5, 6, 9, 10];

function heuristic(b, aiMark, humanMark) {
  const result = checkWinner(b);
  if (result) return result.winner === aiMark ? 10000 : -10000;
  if (isBoardFull(b)) return 0;

  let ownLines = 0, blockScore = 0, centerBonus = 0;

  for (const line of ALL_LINES) {
    const cells     = line.map(i => b[i]);
    const aiCount   = cells.filter(c => c === aiMark).length;
    const humanCount= cells.filter(c => c === humanMark).length;
    const empty     = cells.filter(c => c === null).length;

    // 1. Líneas abiertas propias (sin piezas del oponente bloqueando)
    if (humanCount === 0 && aiCount > 0) {
      if      (aiCount === 3) ownLines += 50;
      else if (aiCount === 2) ownLines += 10;
      else                    ownLines += 2;
    }

    // 2. Bloqueo de líneas del oponente con 3 fichas
    if (aiCount === 0 && humanCount === 3 && empty === 1) {
      blockScore += 200;
    } else if (aiCount === 0 && humanCount === 2 && empty === 2) {
      blockScore += 20;
    }
  }

  // 3. Control del centro
  for (const idx of CENTER_CELLS) {
    if      (b[idx] === aiMark)    centerBonus += 15;
    else if (b[idx] === humanMark) centerBonus -= 10;
  }

  lastHeuristic = {
    own: ownLines,
    block: blockScore,
    center: centerBonus,
    total: ownLines + blockScore + centerBonus
  };

  return ownLines + blockScore + centerBonus;
}

// ──────────────────────────────────────────────
//  MINIMAX (estándar)
// ──────────────────────────────────────────────
let nodesMM = 0;

function minimax(b, depth, isMax, aiMark, humanMark) {
  nodesMM++;
  const result = checkWinner(b);
  if (result) return result.winner === aiMark ? 10000 + depth : -10000 - depth;
  if (depth === 0 || isBoardFull(b)) return heuristic(b, aiMark, humanMark);

  const empties = getEmptyCells(b);

  if (isMax) {
    let best = -Infinity;
    for (const i of empties) {
      b[i] = aiMark;
      best = Math.max(best, minimax(b, depth - 1, false, aiMark, humanMark));
      b[i] = null;
    }
    return best;
  } else {
    let best = Infinity;
    for (const i of empties) {
      b[i] = humanMark;
      best = Math.min(best, minimax(b, depth - 1, true, aiMark, humanMark));
      b[i] = null;
    }
    return best;
  }
}

function bestMoveMinimax(b, aiMark, humanMark) {
  nodesMM = 0;
  let bestVal = -Infinity, bestMove = -1;
  for (const i of getEmptyCells(b)) {
    b[i] = aiMark;
    const val = minimax(b, maxDepth - 1, false, aiMark, humanMark);
    b[i] = null;
    if (val > bestVal) { bestVal = val; bestMove = i; }
  }
  return { move: bestMove, nodes: nodesMM };
}

// ──────────────────────────────────────────────
//  MINIMAX + ALPHA-BETA PRUNING
// ──────────────────────────────────────────────
let nodesAB = 0;

function alphaBeta(b, depth, alpha, beta, isMax, aiMark, humanMark) {
  nodesAB++;
  const result = checkWinner(b);
  if (result) return result.winner === aiMark ? 10000 + depth : -10000 - depth;
  if (depth === 0 || isBoardFull(b)) return heuristic(b, aiMark, humanMark);

  const empties = getEmptyCells(b);

  if (isMax) {
    let best = -Infinity;
    for (const i of empties) {
      b[i] = aiMark;
      best = Math.max(best, alphaBeta(b, depth - 1, alpha, beta, false, aiMark, humanMark));
      b[i] = null;
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break; // ← poda alfa-beta
    }
    return best;
  } else {
    let best = Infinity;
    for (const i of empties) {
      b[i] = humanMark;
      best = Math.min(best, alphaBeta(b, depth - 1, alpha, beta, true, aiMark, humanMark));
      b[i] = null;
      beta = Math.min(beta, best);
      if (beta <= alpha) break; // ← poda alfa-beta
    }
    return best;
  }
}

function bestMoveAlphaBeta(b, aiMark, humanMark) {
  nodesAB = 0;
  let bestVal = -Infinity, bestMove = -1;
  for (const i of getEmptyCells(b)) {
    b[i] = aiMark;
    const val = alphaBeta(b, maxDepth - 1, -Infinity, Infinity, false, aiMark, humanMark);
    b[i] = null;
    if (val > bestVal) { bestVal = val; bestMove = i; }
  }
  return { move: bestMove, nodes: nodesAB };
}

// ──────────────────────────────────────────────
//  UI — RENDER
// ──────────────────────────────────────────────
function renderBoard(winLine) {
  const boardEl = document.getElementById('board');
  [...boardEl.querySelectorAll('.cell')].forEach(c => c.remove());

  for (let i = 0; i < 16; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';

    if (board[i]) {
      cell.classList.add('filled', board[i].toLowerCase() + '-cell');
      cell.textContent = board[i];
    }
    if (winLine && winLine.includes(i)) cell.classList.add('win-cell');
    if (gameOver || board[i])           cell.classList.add('disabled');

    cell.addEventListener('click', () => onCellClick(i));
    boardEl.appendChild(cell);
  }
}

function setStatus(msg, cls) {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.className = 'status-bar ' + (cls || '');
}

function updateNodeUI() {
  document.getElementById('nodes-mm').textContent = lastMM.toLocaleString();
  document.getElementById('nodes-ab').textContent = lastAB.toLocaleString();

  const max = Math.max(lastMM, lastAB, 1);
  document.getElementById('bar-mm').style.width = (lastMM / max * 100) + '%';
  document.getElementById('bar-ab').style.width = (lastAB / max * 100) + '%';

  const pct = lastMM > 0
    ? (((lastMM - lastAB) / lastMM) * 100).toFixed(1) + '%'
    : '—';
  document.getElementById('reduction').textContent = pct;
}

function updateHeuristicUI() {
  document.getElementById('h-own').textContent    = lastHeuristic.own;
  document.getElementById('h-block').textContent  = lastHeuristic.block;
  document.getElementById('h-center').textContent = lastHeuristic.center;
  document.getElementById('h-total').textContent  = lastHeuristic.total;
}

function updateScores() {
  document.getElementById('sc-x').textContent = scores.X;
  document.getElementById('sc-o').textContent = scores.O;
  document.getElementById('sc-d').textContent = scores.D;
}

function addHistory(mark, idx) {
  moveCount++;
  const r = Math.floor(idx / SIZE) + 1;
  const c = (idx % SIZE) + 1;
  const entry = document.createElement('div');
  entry.className = 'history-entry';
  const who = mark === humanRole ? 'HUMANO' : 'IA    ';
  entry.innerHTML = `#${String(moveCount).padStart(2, '0')} <span>${mark} [${who}]</span> → fila ${r}, col ${c}`;
  const list = document.getElementById('history');
  list.appendChild(entry);
  list.scrollTop = list.scrollHeight;
}

function showThinking(visible) {
  document.getElementById('thinking').classList.toggle('visible', visible);
}

// ──────────────────────────────────────────────
//  GAME FLOW
// ──────────────────────────────────────────────
function onCellClick(idx) {
  if (gameOver || board[idx] || currentTurn !== humanRole) return;
  makeMove(idx, humanRole);
}

function makeMove(idx, mark) {
  board[idx] = mark;
  addHistory(mark, idx);

  const result = checkWinner(board);
  if (result) {
    renderBoard(result.line);
    endGame(result.winner);
    return;
  }
  if (isBoardFull(board)) {
    renderBoard(null);
    endGame(null);
    return;
  }

  currentTurn = mark === 'X' ? 'O' : 'X';
  renderBoard(null);

  if (currentTurn === aiRole) {
    setStatus('IA CALCULANDO…');
    showThinking(true);
    setTimeout(aiMove, 60);
  } else {
    setStatus('TU TURNO — ELIGE UNA CELDA');
  }
}

function aiMove() {
  // Ambos algoritmos corren siempre para poder comparar nodos
  const mmResult = bestMoveMinimax([...board], aiRole, humanRole);
  lastMM = mmResult.nodes;

  const abResult = bestMoveAlphaBeta([...board], aiRole, humanRole);
  lastAB = abResult.nodes;

  // El movimiento ejecutado depende del algoritmo seleccionado
  const chosenMove = algorithm === 'alphabeta' ? abResult.move : mmResult.move;

  updateNodeUI();
  updateHeuristicUI();
  showThinking(false);

  makeMove(chosenMove, aiRole);
}

function endGame(winner) {
  gameOver = true;
  if (winner) {
    scores[winner]++;
    const isHuman = winner === humanRole;
    setStatus(
      isHuman ? `¡GANASTE! JUGADOR ${winner}` : `IA GANA — JUGADOR ${winner}`,
      'win-' + winner.toLowerCase()
    );
  } else {
    scores.D++;
    setStatus('EMPATE — TABLERO LLENO', 'draw');
  }
  updateScores();
}

// ──────────────────────────────────────────────
//  CONTROLS
// ──────────────────────────────────────────────
function newGame() {
  board         = Array(16).fill(null);
  currentTurn   = 'X';
  gameOver      = false;
  moveCount     = 0;
  lastHeuristic = { own: 0, block: 0, center: 0, total: 0 };

  document.getElementById('history').innerHTML = '';
  renderBoard(null);

  if (humanRole === 'O') {
    setStatus('IA CALCULANDO…');
    showThinking(true);
    setTimeout(aiMove, 80);
  } else {
    setStatus('TU TURNO — ELIGE UNA CELDA');
  }
}

function setAlgo(algo) {
  algorithm = algo;
  document.getElementById('btn-mm').classList.toggle('active', algo === 'minimax');
  document.getElementById('btn-ab').classList.toggle('active', algo === 'alphabeta');
}

function setRole(role) {
  humanRole = role;
  aiRole    = role === 'X' ? 'O' : 'X';
  document.getElementById('btn-x').classList.toggle('active', role === 'X');
  document.getElementById('btn-o').classList.toggle('active', role === 'O');
  newGame();
}

function updateDepth(val) {
  maxDepth = parseInt(val);
  document.getElementById('depth-display').textContent = val;
}

function resetScores() {
  scores = { X: 0, O: 0, D: 0 };
  updateScores();
}

// ──────────────────────────────────────────────
//  INIT
// ──────────────────────────────────────────────
newGame();
updateScores();
