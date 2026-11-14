const keyFor = id => `one-more-loop.progress.v1.${id}`;

export function completedRooms(levels) {
  const completed = new Set();
  try {
    for (const { id } of levels) {
      if (localStorage.getItem(keyFor(id)) === 'complete') completed.add(id);
    }
  } catch {
    // The game can still run when the browser blocks storage.
  }
  return completed;
}

export function saveCompletion(id) {
  try {
    localStorage.setItem(keyFor(id), 'complete');
    return true;
  } catch {
    return false;
  }
}
