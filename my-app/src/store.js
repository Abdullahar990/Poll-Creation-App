import { configureStore } from '@reduxjs/toolkit';
import pollReducer, { POLL_MS } from './pollSlice836';
import authReducer from './authSlice';

const STORAGE_KEY = 'campus-voice-polls';

const isPoll = (p) =>
  p !== null && typeof p === 'object' &&
  Number.isFinite(p.id) &&
  typeof p.question === 'string' &&
  typeof p.category === 'string' &&
  Number.isFinite(p.totalVotes) &&
  (p.status === 'closed' || (p.status === 'active' && Number.isFinite(p.endsAt))) &&
  Array.isArray(p.options) &&
  p.options.every(o => typeof o?.id === 'string' && typeof o.label === 'string' && o.votes >= 0) &&
  p.options.reduce((sum, o) => sum + o.votes, 0) === p.totalVotes;

// undefined means "use the seed polls": nothing stored, unreadable or malformed.
function loadPolls() {
  try {
    const polls = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(polls) && polls.every(isPoll)) {
      // Restart the sample poll until the visitor votes, so a later visit still has one open.
      const [sample] = pollReducer(undefined, { type: 'init' }).polls;
      return {
        polls: polls.map(p => p.id === sample.id && p.question === sample.question && !p.votedOptionId
          ? { ...p, status: 'active', endsAt: Date.now() + POLL_MS } : p)
      };
    }
  } catch {}
  return undefined;
}

export function makeStore() {
  const saved = loadPolls();
  const store = configureStore({
    reducer: {
      polls_836: pollReducer,
      auth: authReducer
    },
    preloadedState: saved && { polls_836: saved }
  });

  let lastPolls;
  // shortcut: last write wins across open tabs, add a 'storage' listener if that matters.
  const save = () => {
    const { polls } = store.getState().polls_836;
    if (polls === lastPolls) return;
    lastPolls = polls;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(polls));
    } catch {} // blocked or full: the app keeps working in memory
  };
  save(); // so the seed poll's endsAt survives a reload before any vote
  store.subscribe(save);
  return store;
}

export const store = makeStore();
