import { levels } from './levels.mjs';
import { nextMoveHint } from './hints.mjs';
import { completedRooms, saveCompletion } from './progress.mjs';
import { applyAction, createState, getBoardState, getGhosts, getPlayer, ghostLimit, sameTile } from './game.mjs';
import {
  isSoundEnabled,
  soundBlocked,
  soundDoor,
  soundLoop,
  soundMove,
  soundWait,
  soundWin,
  toggleSound,
} from './audio.mjs';

const board = document.querySelector('#board');
const chamber = board.parentElement;
const turn = document.querySelector('#turn');
const ghostCount = document.querySelector('#ghost-count');
const roomProgression = document.querySelector('#room-progression');
const doorState = document.querySelector('#door-state');
const plateState = document.querySelector('#plate-state');
const ghostPreview = document.querySelector('#ghost-preview');
const undoButton = document.querySelector('[data-action="undo"]');
const feedback = document.querySelector('#feedback');
const controls = document.querySelector('#controls');
const completion = document.querySelector('#completion');
const completionTitle = document.querySelector('#completion-title');
const completionDesc = document.querySelector('#completion-desc');
const nextRoomBtn = document.querySelector('#next-room-btn');
const playAgainBtn = document.querySelector('#play-again-btn');
const title = document.querySelector('#room-title');
const roomGoal = document.querySelector('#room-goal');
const help = document.querySelector('#help');
const hintButton = document.querySelector('#hint-button');
const suggestButton = document.querySelector('#suggest-button');
const hintPanel = document.querySelector('#hint-panel');
const hintText = document.querySelector('#hint-text');
const roomMenu = document.querySelector('#room-menu');
const roomPicker = document.querySelector('#room-picker');
const replayRooms = document.querySelector('#replay-rooms');
const continueButton = document.querySelector('[data-action="continue"]');
const soundBtn = document.querySelector('#sound-btn');
const soundIcon = document.querySelector('#sound-icon');

let currentLevelIndex = 0;
let level = levels[currentLevelIndex];
let state = createState(level);
let tiles = [];
let wires = [];
let playerActor = null;
let ghostActors = [];
let history = [];
let hintStage = 0;
const completed = completedRooms(levels);

function renderRoomMenu() {
  const next = levels.find(entry => !completed.has(entry.id));
  roomMenu.hidden = completed.size === 0;
  continueButton.hidden = !next || next === level;
  if (next) continueButton.textContent = `Continue to ${next.title}`;
  replayRooms.replaceChildren();
  for (const entry of levels.filter(entry => completed.has(entry.id))) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = entry.title;
    button.dataset.action = 'replay-room';
    button.dataset.room = entry.id;
    item.append(button);
    replayRooms.append(item);
  }
}

function updateSoundUI() {
  if (soundIcon) {
    soundIcon.textContent = isSoundEnabled() ? '🔊' : '🔇';
  }
}

if (soundBtn) {
  soundBtn.addEventListener('click', () => {
    toggleSound();
    updateSoundUI();
  });
  updateSoundUI();
}

function makeActor(type) {
  const actor = document.createElement('div');
  actor.className = `actor ${type}`;
  actor.setAttribute('aria-hidden', 'true');
  actor.append(document.createElement('span'));
  board.append(actor);
  return actor;
}

function buildBoard() {
  board.innerHTML = '';
  tiles = [];
  wires = [];

  title.textContent = level.title;
  roomGoal.textContent = level.goal;
  if (roomProgression) {
    roomProgression.textContent = `${currentLevelIndex + 1}/${levels.length}`;
  }

  const cols = level.map[0].length;
  const rows = level.map.length;
  board.style.setProperty('--columns', cols);
  board.style.setProperty('--rows', rows);

  const tileNames = { '#': 'wall', '.': 'floor', S: 'spawn', P: 'plate', D: 'door', E: 'exit' };
  for (const [row, line] of level.map.entries()) {
    for (const [col, symbol] of [...line].entries()) {
      const tile = document.createElement('div');
      tile.className = `tile ${tileNames[symbol] || 'floor'}`;
      tile.setAttribute('aria-hidden', 'true');
      const detail = document.createElement('span');
      detail.className = 'tile-detail';
      tile.append(detail);
      board.append(tile);
      tiles.push({ row, col, symbol, tile });
    }
  }

  // Dynamic SVG overlay for circuit wires between plates and doors
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'circuits-overlay');
  svg.setAttribute('viewBox', `0 0 ${cols} ${rows}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');

  for (const door of level.doors || []) {
    for (const plate of door.plates || []) {
      const path = document.createElementNS(svgNS, 'path');
      const x1 = plate.col + 0.5;
      const y1 = plate.row + 0.5;
      const x2 = door.col + 0.5;
      const y2 = door.row + 0.5;
      const d = `M ${x1} ${y1} H ${x2} V ${y2}`;
      path.setAttribute('d', d);
      path.setAttribute('class', 'circuit-wire');
      svg.append(path);
      wires.push({ element: path, plate, door });
    }
  }
  board.append(svg);

  playerActor = makeActor('player');
  ghostActors = Array.from({ length: ghostLimit }, () => makeActor('ghost'));
}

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
  const anyDoorOpen = openDoors.length > 0;
  const afterWait = applyAction(level, state, 'wait');
  const nextGhosts = getGhosts(afterWait);

  for (const position of tiles) {
    const { tile, symbol } = position;
    if (symbol === 'P') tile.classList.toggle('pressed', isPressed(position));
    if (symbol === 'D') tile.classList.toggle('open', openDoors.some(door => sameTile(door, position)));
    tile.classList.toggle('ghost-next', nextGhosts.some((ghost, index) =>
      !sameTile(ghost, ghosts[index]) && sameTile(ghost, position)
    ));
  }

  for (const wire of wires) {
    wire.element.classList.toggle('powered', isPressed(wire.plate));
  }

  board.classList.toggle('powered', anyDoorOpen);
  board.classList.toggle('reset-motion', resetMotion);
  placeActor(playerActor, player);

  for (const [index, actor] of ghostActors.entries()) {
    placeActor(actor, ghosts[index]);
    actor.classList.toggle('overlap', !!ghosts[index] && sameTile(player, ghosts[index]));
    actor.classList.toggle('stacked', index > 0 && !!ghosts[index] && sameTile(ghosts[0], ghosts[index]));
  }

  chamber.classList.toggle('powered', anyDoorOpen);
  turn.textContent = String(state.turn).padStart(2, '0');
  ghostCount.textContent = `${ghosts.length}/${ghostLimit}`;

  // Aggregate door & plate HUD text
  const totalDoors = level.doors?.length || 0;
  if (totalDoors === 0) {
    doorState.textContent = 'No doors';
  } else if (totalDoors === 1) {
    doorState.textContent = anyDoorOpen ? 'Door open' : 'Door closed';
  } else {
    doorState.textContent = `Doors open: ${openDoors.length}/${totalDoors}`;
  }

  const allPlates = tiles.filter(tile => tile.symbol === 'P');
  const pressedCount = allPlates.filter(isPressed).length;
  if (allPlates.length === 0) {
    plateState.textContent = '';
  } else if (allPlates.length === 1) {
    const plate = allPlates[0];
    const ghostOnPlate = ghosts.some(g => sameTile(g, plate));
    plateState.textContent = ghostOnPlate
      ? 'Ghost holding plate'
      : isPressed(plate)
      ? 'Plate pressed'
      : 'Plate empty';
  } else {
    plateState.textContent = `Plates active: ${pressedCount}/${allPlates.length}`;
  }

  board.setAttribute(
    'aria-label',
    `${level.title} puzzle board. You are at row ${player.row + 1}, column ${player.col + 1}. ${doorState.textContent}. ${plateState.textContent}.`
  );

  const { openDoors: doorsAfterWait } = getBoardState(level, afterWait);
  const changes = level.doors.flatMap((door, index) => {
    const opens = doorsAfterWait.includes(door);
    if (opens === openDoors.includes(door)) return [];
    const name = level.doors.length === 1 ? 'the door' : `door ${index + 1}`;
    return [`${name} will ${opens ? 'open' : 'close'}`];
  });
  ghostPreview.hidden = state.won || ghosts.length === 0;
  ghostPreview.textContent = changes.length
    ? `If you wait, ${changes.join(' and ')}.`
    : nextGhosts.some((ghost, index) => !sameTile(ghost, ghosts[index]))
      ? 'Dashed outlines show where ghosts move next.'
      : 'Ghosts stay on their tiles next turn.';
  undoButton.disabled = history.length === 0;
  controls.hidden = state.won;
  completion.hidden = !state.won;
  help.hidden = state.won;
  hintPanel.hidden = hintStage === 0;
  suggestButton.hidden = hintPanel.hidden;
  hintButton.setAttribute('aria-expanded', String(!hintPanel.hidden));
  hintButton.textContent = hintPanel.hidden ? 'Show hint' : 'Hide hint';
  suggestButton.setAttribute('aria-pressed', String(hintStage === 2));
  if (!help.hidden && !hintPanel.hidden) {
    const guidance = hintStage === 2 ? nextMoveHint(level, state) : level.hint;
    if (hintText.textContent !== guidance) hintText.textContent = guidance;
  }

  if (state.won) {
    const isFinalRoom = currentLevelIndex === levels.length - 1;
    if (isFinalRoom) {
      completionTitle.textContent = 'Escape Complete!';
      completionDesc.textContent = 'Congratulations! You mastered every time loop and escaped all chambers.';
      nextRoomBtn.textContent = 'Play from Beginning';
      playAgainBtn.textContent = 'Replay Chamber';
    } else {
      completionTitle.textContent = `${level.title} Complete`;
      completionDesc.textContent = 'You reached the exit.';
      nextRoomBtn.textContent = 'Next Room';
      playAgainBtn.textContent = 'Play Again';
    }
  }
}

function loadLevel(index) {
  currentLevelIndex = index % levels.length;
  level = levels[currentLevelIndex];
  state = createState(level);
  history = [];
  hintStage = 0;
  buildBoard();
  render(true);
  renderRoomMenu();
  feedback.textContent = `Loaded ${level.title}.`;
}

function dispatch(action, roomId) {
  if (action === 'continue' || action === 'replay-room') {
    const index = levels.findIndex(entry => action === 'continue'
      ? !completed.has(entry.id)
      : entry.id === roomId && completed.has(entry.id));
    if (index === -1) return;
    roomPicker.open = false;
    loadLevel(index);
    title.focus();
    return;
  }

  if (action === 'hint' || action === 'suggest') {
    if (state.won) return;
    hintStage = action === 'hint' ? (hintStage === 0 ? 1 : 0) : (hintStage === 2 ? 1 : 2);
    render();
    if (hintStage === 0 || action === 'suggest') title.focus({ preventScroll: true });
    return;
  }

  if (action === 'next-room') {
    if (!state.won) return;
    const nextIdx = (currentLevelIndex + 1) % levels.length;
    loadLevel(nextIdx);
    title.focus();
    return;
  }

  if (action === 'undo') {
    if (history.length > 0) {
      const previous = state;
      state = history.pop();
      const removedGhost = state.ghostPaths.length < previous.ghostPaths.length;
      const undoHadFocus = document.activeElement === undoButton;
      render(removedGhost);
      if (previous.won || (undoHadFocus && undoButton.disabled)) title.focus({ preventScroll: true });
      feedback.textContent = removedGhost ? 'Loop undone. Your recording is ready to edit.' : 'Turn undone.';
      soundWait();
    } else {
      feedback.textContent = 'Nothing to undo in this loop.';
    }
    return;
  }

  if (state.won && action !== 'restart') return;

  const previous = state;
  const prevDoors = getBoardState(level, previous).openDoors.length;

  state = applyAction(level, state, action);

  if (action === 'loop' && state === previous) {
    feedback.textContent =
      state.ghostPaths.length >= ghostLimit
        ? 'Both ghost slots are full. Undo to revise a loop, or restart the room.'
        : 'Take a step or wait before starting a new loop.';
    soundBlocked();
    return;
  }

  if (action === 'restart') {
    history = [];
  } else if (state !== previous) {
    history.push(previous);
  }

  render(action === 'loop' || action === 'restart');
  feedback.textContent = '';

  const newDoors = getBoardState(level, state).openDoors.length;

  if (action === 'restart') {
    feedback.textContent = 'Level restarted.';
    soundLoop();
    if (previous.won) document.querySelector('.restart').focus();
  } else if (action === 'loop') {
    feedback.textContent = 'Loop started. Your ghost is replaying your steps.';
    soundLoop();
  } else if (state.won) {
    if (!completed.has(level.id)) {
      completed.add(level.id);
      if (!saveCompletion(level.id)) feedback.textContent = 'Progress is available until you close this page.';
      renderRoomMenu();
    }
    soundWin();
    document.querySelector('#completion-title').focus();
  } else if (action !== 'wait' && sameTile(getPlayer(previous), getPlayer(state))) {
    feedback.textContent = 'Move blocked. Undo to take back the turn.';
    soundBlocked();
  } else {
    if (newDoors > prevDoors) {
      soundDoor();
    } else {
      action === 'wait' ? soundWait() : soundMove();
    }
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
  z: 'undo',
  Z: 'undo',
  Backspace: 'undo',
};

document.addEventListener('keydown', event => {
  if (event.key === ' ' && event.target.closest('#room-menu, #help')) return;
  const action = keyboardActions[event.key];
  if (!Object.hasOwn(keyboardActions, event.key) || event.ctrlKey || event.metaKey || event.altKey) return;
  if (action === 'wait' && state.won && event.target instanceof HTMLButtonElement) return;
  event.preventDefault();
  if (!event.repeat) dispatch(action);
});

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (button) {
    dispatch(button.dataset.action, button.dataset.room);
  }
});

buildBoard();
render(true);
renderRoomMenu();
