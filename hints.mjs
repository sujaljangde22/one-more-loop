import { applyAction, getPlayer, ghostLimit, sameTile } from './game.mjs';

const actions = ['up', 'down', 'left', 'right', 'wait'];
const instructions = {
  up: 'Move up one tile.',
  down: 'Move down one tile.',
  left: 'Move left one tile.',
  right: 'Move right one tile.',
  wait: 'Wait one turn.',
};

function findStep(level, state, reached, canStep = () => true) {
  const lastGhostTurn = Math.max(0, ...state.ghostPaths.map(path => path.length - 1));
  const horizon = Math.max(lastGhostTurn, level.recording?.earliestTurn ?? 0);
  const queue = [{ state, first: null }];
  const visited = new Set();
  for (const entry of queue) {
    const position = getPlayer(entry.state);
    const key = [position.row, position.col, Math.min(entry.state.turn, horizon)].join(',');
    if (visited.has(key)) continue;
    visited.add(key);
    if (reached(entry.state)) return { action: entry.first };
    if (entry.state.won) continue;

    for (const action of actions) {
      const next = applyAction(level, entry.state, action);
      if (action !== 'wait' && sameTile(position, getPlayer(next))) continue;
      if (canStep(next)) queue.push({ state: next, first: entry.first ?? action });
    }
  }
  return null;
}

export function nextMoveHint(level, state) {
  const escape = findStep(level, state, candidate => candidate.won);
  if (escape?.action) return instructions[escape.action];
  if (state.ghostPaths.length === ghostLimit) {
    return 'These recordings cannot open a path from here. Undo to try an earlier position or edit a recording.';
  }

  const lowerPlate = level.doors[0].plates[0];
  const upperPlate = level.doors[0].plates[1];
  const firstGhostEnd = state.ghostPaths[0]?.at(-1);
  if (firstGhostEnd && !level.crossingTarget && !sameTile(firstGhostEnd, lowerPlate) &&
      (level.recording || !sameTile(firstGhostEnd, upperPlate))) {
    return 'Your first ghost ends away from its plate. Undo the loop or restart and record it again.';
  }

  const target = level.crossingTarget
    ?? (firstGhostEnd ? level.recording?.finalPlate ?? (sameTile(firstGhostEnd, lowerPlate) ? upperPlate : lowerPlate) : lowerPlate);
  if (!target) return 'Undo the loop or restart to change your ghost’s route.';

  const delay = firstGhostEnd && level.recording;
  const step = findStep(level, state, candidate => sameTile(getPlayer(candidate), target), candidate =>
    !delay || !sameTile(getPlayer(candidate), delay.delayPlate) || candidate.turn >= delay.earliestTurn
  );
  if (step?.action) return instructions[step.action];
  if (step) {
    const recorded = applyAction(level, state, 'loop');
    if (recorded !== state && findStep(level, recorded, candidate => candidate.won)) {
      return 'Choose Start Loop, then take the corridor to the exit.';
    }
    if (level.doors[0].plates.length === 2 && state.ghostPaths.length === 0) {
      return 'Choose Start Loop to leave a ghost on this plate.';
    }
  }
  return 'Undo part of this recording and try a different route or timing.';
}
