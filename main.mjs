import { firstEcho as level } from './levels.mjs';
import { applyAction, createState, getBoardState, getGhosts, getPlayer, ghostLimit, sameTile } from './game.mjs';

const board = document.querySelector('#board');
const chamber = board.parentElement;
const turn = document.querySelector('#turn');
const ghostCount = document.querySelector('#ghost-count');
const doorState = document.querySelector('#door-state');
const plateState = document.querySelector('#plate-state');
const feedback = document.querySelector('#feedback');
const controls = document.querySelector('#controls');
const completion = document.querySelector('#completion');
const title = document.querySelector('#room-title');
const tiles = [];

title.textContent = level.title;
document.querySelector('#hint').textContent = level.hint;
board.style.setProperty('--columns', level.map[0].length);
board.style.setProperty('--rows', level.map.length);

const tileNames = { '#': 'wall', '.': 'floor', S: 'spawn', P: 'plate', D: 'door', E: 'exit' };
for (const [row, line] of level.map.entries()) {
  for (const [col, symbol] of [...line].entries()) {
    const tile = document.createElement('div');
    tile.className = `tile ${tileNames[symbol]}`;
    tile.setAttribute('aria-hidden', 'true');
    const detail = document.createElement('span');
    detail.className = 'tile-detail';
    tile.append(detail);
    board.append(tile);
    tiles.push({ row, col, symbol, tile });
  }
}

const circuit = document.createElement('div');
circuit.className = 'circuit';
circuit.setAttribute('aria-hidden', 'true');
board.append(circuit);

function makeActor(type) {
  const actor = document.createElement('div');
  actor.className = `actor ${type}`;
  actor.setAttribute('aria-hidden', 'true');
  actor.append(document.createElement('span'));
  board.append(actor);
  return actor;
}

const playerActor = makeActor('player');
const ghostActors = Array.from({ length: ghostLimit }, () => makeActor('ghost'));
let state = createState(level);

function placeActor(actor, position) {
  actor.hidden = !position;
  if (!position) return;
  actor.style.setProperty('--row', position.row);
  actor.style.setProperty('--col', position.col);
}

function render(resetMotion = false) {
  const player = getPlayer(state);
  const ghosts = getGhosts(state);
  const { isPressed, openDoors } = getBoardState(level, state);
  const doorOpen = openDoors.length > 0;
  const plate = level.doors[0].plates[0];
  const ghostOnPlate = ghosts.some(ghost => sameTile(ghost, plate));

  for (const position of tiles) {
    const { tile, symbol } = position;
    if (symbol === 'P') tile.classList.toggle('pressed', isPressed(position));
    if (symbol === 'D') tile.classList.toggle('open', openDoors.some(door => sameTile(door, position)));
  }

  board.classList.toggle('powered', doorOpen);
  board.classList.toggle('reset-motion', resetMotion);
  placeActor(playerActor, player);
  for (const [index, actor] of ghostActors.entries()) {
    placeActor(actor, ghosts[index]);
    actor.classList.toggle('overlap', !!ghosts[index] && sameTile(player, ghosts[index]));
    actor.classList.toggle('stacked', index > 0 && !!ghosts[index] && sameTile(ghosts[0], ghosts[index]));
  }

  chamber.classList.toggle('powered', doorOpen);
  turn.textContent = String(state.turn).padStart(2, '0');
  ghostCount.textContent = `${ghosts.length}/${ghostLimit}`;
  doorState.textContent = doorOpen ? 'Door open' : 'Door closed';
  plateState.textContent = ghostOnPlate ? 'Ghost holding plate' : isPressed(plate) ? 'Plate pressed' : 'Plate empty';
  board.setAttribute('aria-label', `${level.title} puzzle board. You are at row ${player.row + 1}, column ${player.col + 1}. ${doorState.textContent}. ${plateState.textContent}.`);
  controls.hidden = state.won;
  completion.hidden = !state.won;
}

function dispatch(action) {
  if (state.won && action !== 'restart') return;

  const previous = state;
  state = applyAction(level, state, action);
  if (action === 'loop' && state === previous) {
    feedback.textContent = state.ghostPaths.length >= ghostLimit
      ? 'Both ghost slots are full. Restart Level to clear them.'
      : 'Take a step or wait before starting a new loop.';
    return;
  }

  render(action === 'loop' || action === 'restart');
  feedback.textContent = '';
  if (action === 'restart') {
    feedback.textContent = 'Level restarted.';
    if (previous.won) document.querySelector('.restart').focus();
  } else if (action === 'loop') {
    feedback.textContent = 'Loop started. Your ghost is replaying your steps.';
  } else if (state.won) {
    document.querySelector('#completion-title').focus();
  } else if (action !== 'wait' && sameTile(getPlayer(previous), getPlayer(state))) {
    feedback.textContent = 'Move blocked. One turn used.';
  }
}

const keyboardActions = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ' ': 'wait',
  r: 'loop',
  R: 'loop',
};

document.addEventListener('keydown', event => {
  const action = keyboardActions[event.key];
  if (!Object.hasOwn(keyboardActions, event.key) || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  if (!event.repeat) dispatch(action);
});

document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('click', () => {
    dispatch(button.dataset.action);
  });
});

render(true);
