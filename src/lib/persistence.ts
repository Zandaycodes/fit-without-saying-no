import { defaults, validState, type State } from "./core";
const KEY = "fit-without-saying-no:v1";
const subscribers = new Set<() => void>();
let unavailable = false;
export const storageStatus = () => unavailable;
export const subscribeStorage = (listener: () => void) => {
  subscribers.add(listener);
  return () => {
    subscribers.delete(listener);
  };
};
function updateStatus(failed: boolean) {
  if (failed === unavailable) return;
  unavailable = failed;
  subscribers.forEach((notify) => notify());
}
export function readPlanner(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const saved = JSON.parse(raw);
    if (validState(saved)) return saved;
    // Retain an unreadable old record rather than silently destroying it.
    localStorage.setItem(KEY + ":recovery", raw);
    return defaults();
  } catch {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) localStorage.setItem(KEY + ":recovery", raw);
    } catch {
      updateStatus(true);
    }
    return defaults();
  }
}
export function persistPlanner(s: State) {
  // A partially typed out-of-range value must not damage the last valid diary.
  if (!validState(s)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    updateStatus(false);
  } catch {
    updateStatus(true);
  }
}
export function clearRecovery() {
  try {
    localStorage.removeItem(KEY + ":recovery");
  } catch {
    updateStatus(true);
  }
}
