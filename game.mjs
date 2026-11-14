const steps = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

export const ghostLimit = 2;

export function createState(level) {
  return { turn: 0, path: [level.spawn], ghostPaths: [], won: false };
}

export function sameTile(a, b) {
  return !!a && !!b && a.row === b.row && a.col === b.col;
}

export function getPlayer(state) {
  return state.path.at(-1);
}

export function getGhosts(state) {
  return state.ghostPaths.map(path => path[Math.min(state.turn, path.length - 1)]);
}

export function getBoardState(level, state) {
  const occupants = [getPlayer(state), ...getGhosts(state)].filter(Boolean);
  const isPressed = plate => occupants.some(position => sameTile(position, plate));
  const openDoors = (level.doors || []).filter(door => door.plates.every(isPressed));
  return { isPressed, openDoors };
}

export function applyAction(level, state, action) {
  if (action === 'restart') return createState(level);
  if (state.won) return state;

  if (action === 'loop') {
    if (state.turn === 0 || state.ghostPaths.length >= ghostLimit) return state;
    return { ...createState(level), ghostPaths: [...state.ghostPaths, state.path] };
  }

  const step = Object.hasOwn(steps, action) ? steps[action] : null;
  if (!step && action !== 'wait') return state;

  let player = getPlayer(state);
  if (step) {
    const [row, col] = step;
    const target = { row: player.row + row, col: player.col + col };
    const tile = level.map[target.row]?.[target.col];
    const canEnter = tile && tile !== '#' && (
      tile !== 'D' || getBoardState(level, state).openDoors.some(door => sameTile(door, target))
    );
    if (canEnter) player = target;
  }

  return {
    ...state,
    turn: state.turn + 1,
    path: [...state.path, player],
    won: level.map[player.row][player.col] === 'E',
  };
}
