// ===============================
// PUZZLE CONFIG
// ===============================

const START = [5, 8, 2, 7, 3, 6, 0, 1, 4];
const GOAL  = [1, 2, 3, 4, 5, 6, 7, 8, 0];

// ===============================
// STATE
// ===============================

let selectedAlgo = 'BFS';
let animTimer = null;
let stepIndex = 0;
let currentPath = [];
const results = {};

const speeds = [600, 300, 150, 60, 20]; // ms per step per level

// ===============================
// INIT
// ===============================

window.addEventListener('DOMContentLoaded', () => {
  renderGrid('start-grid', START);
  renderGrid('goal-grid', GOAL);
  renderGrid('current-grid', START);

  document.getElementById('speed-slider').addEventListener('input', function () {
    document.getElementById('speed-label').textContent = this.value + '×';
  });
});

// ===============================
// GRID RENDERING
// ===============================

function renderGrid(id, state, highlightIdx) {
  const grid = document.getElementById(id);
  grid.innerHTML = '';
  state.forEach((val, i) => {
    const cell = document.createElement('div');
    cell.className = 'cell' +
      (val === 0 ? ' empty' : '') +
      (highlightIdx === i ? ' highlight' : '');
    cell.textContent = val === 0 ? '' : val;
    grid.appendChild(cell);
  });
}

// ===============================
// ALGORITHM SELECTION
// ===============================

function selectAlgo(name, btn) {
  selectedAlgo = name;
  document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('stat-algo').textContent = name;
}

// ===============================
// LOGGING
// ===============================

function log(msg, cls = '') {
  const box = document.getElementById('log-box');
  const line = document.createElement('div');
  line.className = 'log-line ' + cls;
  line.textContent = '> ' + msg;
  box.appendChild(line);
  box.scrollTop = box.scrollHeight;
}

function clearLog() {
  document.getElementById('log-box').innerHTML = '';
}

// ===============================
// PUZZLE HELPERS
// ===============================

function key(state) {
  return state.join(',');
}

function getNeighbors(state) {
  const neighbors = [];
  const i = state.indexOf(0);
  const r = Math.floor(i / 3), c = i % 3;
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
      const j = nr * 3 + nc;
      const ns = [...state];
      [ns[i], ns[j]] = [ns[j], ns[i]];
      neighbors.push(ns);
    }
  }
  return neighbors;
}

function heuristic(state) {
  let h = 0;
  for (let i = 0; i < 9; i++) {
    if (state[i] !== 0) {
      const g = state[i] - 1;
      h += Math.abs(Math.floor(i / 3) - Math.floor(g / 3)) + Math.abs(i % 3 - g % 3);
    }
  }
  return h;
}

// ===============================
// BFS
// ===============================

function bfs(start, goal) {
  const gk = key(goal);
  const queue = [{ state: start, path: [start] }];
  const visited = new Set([key(start)]);
  let nodes = 0;

  while (queue.length) {
    const { state, path } = queue.shift();
    nodes++;
    if (key(state) === gk) return { path, nodes };
    for (const ns of getNeighbors(state)) {
      const k = key(ns);
      if (!visited.has(k)) {
        visited.add(k);
        queue.push({ state: ns, path: [...path, ns] });
      }
    }
  }
  return null;
}

// ===============================
// DFS
// ===============================

function dfs(start, goal) {
  const gk = key(goal);
  const stack = [{ state: start, path: [start] }];
  const visited = new Set([key(start)]);
  let nodes = 0;

  while (stack.length) {
    const { state, path } = stack.pop();
    nodes++;
    if (key(state) === gk) return { path, nodes };
    for (const ns of getNeighbors(state)) {
      const k = key(ns);
      if (!visited.has(k)) {
        visited.add(k);
        stack.push({ state: ns, path: [...path, ns] });
      }
    }
  }
  return null;
}

// ===============================
// A*
// ===============================

function astar(start, goal) {
  const gk = key(goal);
  const pq = [{ f: 0, g: 0, state: start, path: [start] }];
  const cost = new Map([[key(start), 0]]);
  let nodes = 0;

  while (pq.length) {
    pq.sort((a, b) => a.f - b.f);
    const { g, state, path } = pq.shift();
    nodes++;
    if (key(state) === gk) return { path, nodes };
    for (const ns of getNeighbors(state)) {
      const k = key(ns);
      const ng = g + 1;
      if (!cost.has(k) || ng < cost.get(k)) {
        cost.set(k, ng);
        pq.push({ f: ng + heuristic(ns), g: ng, state: ns, path: [...path, ns] });
      }
    }
  }
  return null;
}

// ===============================
// RUN SOLVER
// ===============================

function runSolver() {
  if (animTimer) clearTimeout(animTimer);
  clearLog();
  document.getElementById('run-btn').disabled = true;

  const algo = selectedAlgo;
  log(`Running ${algo}...`, 'info');

  const t0 = performance.now();
  let res;
  if (algo === 'BFS')      res = bfs(START, GOAL);
  else if (algo === 'DFS') res = dfs(START, GOAL);
  else                     res = astar(START, GOAL);
  const elapsed = performance.now() - t0;

  if (!res) {
    log('No solution found.');
    document.getElementById('run-btn').disabled = false;
    return;
  }

  const { path, nodes } = res;
  const steps = path.length - 1;
  currentPath = path;
  stepIndex = 0;

  document.getElementById('stat-steps').textContent = steps;
  document.getElementById('stat-nodes').textContent = nodes;
  document.getElementById('stat-time').textContent = elapsed.toFixed(1);
  document.getElementById('stat-algo').textContent = algo;

  updateComparison(algo, steps, nodes, elapsed);
  log(`Solution: ${steps} steps, ${nodes} nodes explored, ${elapsed.toFixed(1)}ms`, 'ok');

  const spd = speeds[parseInt(document.getElementById('speed-slider').value) - 1];
  animateStep(spd, steps);
}

// ===============================
// ANIMATION
// ===============================

function animateStep(spd, total) {
  if (stepIndex >= currentPath.length) {
    document.getElementById('progress').style.width = '100%';
    log('Goal state reached!', 'ok');
    document.getElementById('run-btn').disabled = false;
    return;
  }
  const state = currentPath[stepIndex];
  renderGrid('current-grid', state);
  const pct = Math.round((stepIndex / total) * 100);
  document.getElementById('progress').style.width = pct + '%';
  stepIndex++;
  animTimer = setTimeout(() => animateStep(spd, total), spd);
}

// ===============================
// RESET
// ===============================

function resetAll() {
  if (animTimer) clearTimeout(animTimer);
  stepIndex = 0;
  currentPath = [];
  document.getElementById('stat-steps').textContent = '—';
  document.getElementById('stat-nodes').textContent = '—';
  document.getElementById('stat-time').textContent = '—';
  document.getElementById('stat-algo').textContent = selectedAlgo;
  document.getElementById('progress').style.width = '0%';
  clearLog();
  log('Ready — select an algorithm and press Run.', 'info');
  renderGrid('current-grid', START);
  document.getElementById('run-btn').disabled = false;
}

// ===============================
// COMPARISON TABLE
// ===============================

function updateComparison(algo, steps, nodes, time) {
  const id = algo === 'A*' ? 'astar' : algo.toLowerCase();
  document.getElementById(`c-${id}-steps`).textContent = steps;
  document.getElementById(`c-${id}-nodes`).textContent = nodes;
  document.getElementById(`c-${id}-time`).textContent = time.toFixed(1);
  results[algo] = { steps, nodes, time };
  highlightBest();
}

function highlightBest() {
  const map = { 'BFS': 'bfs', 'DFS': 'dfs', 'A*': 'astar' };
  const vals = Object.entries(results).filter(([, v]) => typeof v.steps === 'number');
  if (vals.length < 1) return;

  // Clear previous highlights
  Object.values(map).forEach(id => {
    const el = document.getElementById(`c-${id}-steps`);
    if (el) el.className = '';
  });

  vals.sort((a, b) => a[1].steps - b[1].steps);
  const best = vals[0][0];
  const worst = vals[vals.length - 1][0];

  const bestEl = document.getElementById(`c-${map[best]}-steps`);
  if (bestEl) bestEl.className = 'best';
  if (best !== worst) {
    const worstEl = document.getElementById(`c-${map[worst]}-steps`);
    if (worstEl) worstEl.className = 'worst';
  }
}
