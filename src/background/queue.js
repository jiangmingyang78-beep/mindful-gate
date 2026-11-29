// Runs async tasks one at a time.
//
// Every write follows "read storage → modify → save". If two of those ran at
// the same time, one could overwrite the other's save. Funnelling all writes
// through serialized() makes them take turns.

let tail = Promise.resolve();

export function serialized(task) {
  const run = tail.then(task);
  tail = run.catch(() => {});   // a failed task must not block the ones after it
  return run;
}
