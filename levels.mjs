export const firstEcho = {
  id: 'first-echo',
  title: 'First Echo',
  goal: 'Reach the green exit beyond the locked door.',
  hint: 'End a loop on the amber plate. Your ghost will stay there after replaying your moves.',
  map: [
    '#########',
    '#S.P#####',
    '#.#######',
    '#...D..E#',
    '#########',
  ],
  spawn: { row: 1, col: 1 },
  doors: [{ row: 3, col: 4, plates: [{ row: 1, col: 3 }] }],
};

export const theCrossing = {
  id: 'the-crossing',
  title: 'The Crossing',
  goal: 'Take the lower corridor to the exit while your ghost works the door.',
  hint: 'Walk across the plate and stop on the tile beyond it. Start a loop, take the lower path, and Wait by the door until it opens.',
  crossingTarget: { row: 1, col: 6 },
  map: [
    '#########',
    '#S...P.##',
    '#.#######',
    '#..D...E#',
    '#########',
  ],
  spawn: { row: 1, col: 1 },
  doors: [
    { row: 3, col: 3, plates: [{ row: 1, col: 5 }] },
  ],
};

export const twoEchoes = {
  id: 'two-echoes',
  title: 'Two Echoes',
  goal: 'Open the middle door by powering both plates at once.',
  hint: 'The door needs both plates. End one loop on the upper plate and another on the lower plate, then take the middle path.',
  map: [
    '##########',
    '#...P#####',
    '#.########',
    '#S.....DE#',
    '#.########',
    '#..P######',
    '##########',
  ],
  spawn: { row: 3, col: 1 },
  doors: [
    {
      row: 3,
      col: 7,
      plates: [
        { row: 1, col: 4 },
        { row: 5, col: 3 },
      ],
    },
  ],
};

export const theLastDoor = {
  id: 'the-last-door',
  title: 'The Last Door',
  goal: 'Cross both doors using a ghost that holds a plate and a ghost that moves between plates.',
  hint: 'Record a ghost on the lower plate first. Both doors need it held. In your second recording, delay before reaching the first upper plate so the door stays open until you get there.',
  recording: { delayPlate: { row: 1, col: 2 }, earliestTurn: 5, finalPlate: { row: 1, col: 4 } },
  map: [
    '###########',
    '#.P.P######',
    '#.#########',
    '#S....D.DE#',
    '#.#########',
    '#.P########',
    '###########',
  ],
  spawn: { row: 3, col: 1 },
  doors: [
    { row: 3, col: 6, plates: [{ row: 5, col: 2 }, { row: 1, col: 2 }] },
    { row: 3, col: 8, plates: [{ row: 5, col: 2 }, { row: 1, col: 4 }] },
  ],
};

export const levels = [firstEcho, theCrossing, twoEchoes, theLastDoor];
