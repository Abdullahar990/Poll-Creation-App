import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './App';
import { makeStore } from './store';
import { votePoll } from './pollSlice836';
import { loginSuccess } from './authSlice';

jest.mock('@react-oauth/google', () => ({
  GoogleOAuthProvider: ({ children }) => children,
  GoogleLogin: ({ onError }) => <button onClick={onError}>Mock Google</button>,
}));

const KEY = 'campus-voice-polls';
const poll = (id, question, votes, endsAt = Date.now() + 60000) => ({
  id,
  question,
  options: [
    { id: 'a', label: `${question} yes`, votes },
    { id: 'b', label: `${question} no`, votes: 0 },
  ],
  totalVotes: votes,
  status: 'active',
  category: 'General',
  createdAt: id,
  endsAt,
});

const click = (name) => fireEvent.click(screen.getByRole('button', { name }));
// eslint-disable-next-line testing-library/no-node-access
const section = (title) => screen.getByRole('heading', { name: title }).closest('.poll-section');

function start(store = makeStore()) {
  const view = render(<Provider store={store}><App /></Provider>);
  return { store, ...view };
}

// No login wall: rendering is entering as a guest.
const startAsGuest = start;
const show = (name) => click(new RegExp(`^${name}`, 'i'));
const openMenu = () => click(/menu/i);

beforeEach(() => localStorage.clear());
afterEach(() => {
  jest.useRealTimers();
  delete process.env.REACT_APP_GOOGLE_CLIENT_ID;
});

test('a guest sees the polls at once, without Google when no client id is set', () => {
  start();
  openMenu();
  expect(screen.queryByRole('button', { name: /mock google/i })).not.toBeInTheDocument();
  expect(screen.getByText('Guest')).toBeInTheDocument();
  expect(screen.queryByRole('img', { name: /profile/i })).not.toBeInTheDocument();
  expect(screen.getByText(/best programming language/i)).toBeInTheDocument();
});

test('a failed Google login shows a message', () => {
  process.env.REACT_APP_GOOGLE_CLIENT_ID = 'test-id';
  start();
  openMenu();
  click(/mock google/i);
  expect(screen.getByRole('alert')).toHaveTextContent(/google login failed/i);
});

test('one vote per poll, also after sort, remount and reload', () => {
  localStorage.setItem(KEY, JSON.stringify([poll(1, 'First', 0), poll(2, 'Second', 5)]));
  const { store, unmount } = startAsGuest();
  const votes = () => store.getState().polls_836.polls.find(p => p.id === 1).totalVotes;

  click(/first yes/i);
  click(/sort by popularity/i);
  expect(store.getState().polls_836.polls[0].id).toBe(2);
  act(() => { store.dispatch(loginSuccess({ name: 'Ada' })); });
  openMenu();
  click(/sign out/i);
  expect(store.getState().auth.isAuthenticated).toBe(false);
  expect(screen.getByRole('button', { name: /first no/i })).toBeDisabled();
  act(() => { store.dispatch(votePoll({ pollId: 1, optionId: 'b' })); });
  expect(votes()).toBe(1);

  unmount();
  const reloaded = startAsGuest().store;
  expect(screen.getByRole('button', { name: /first yes.*your vote/i })).toBeDisabled();
  act(() => { reloaded.dispatch(votePoll({ pollId: 1, optionId: 'b' })); });
  expect(reloaded.getState().polls_836.polls.find(p => p.id === 1).totalVotes).toBe(1);
});

test('an expired poll rejects votes and is listed as closed', () => {
  localStorage.setItem(KEY, JSON.stringify([poll(1, 'Old', 0, Date.now() - 1)]));
  const store = makeStore();
  store.dispatch(votePoll({ pollId: 1, optionId: 'a' }));
  expect(store.getState().polls_836.polls[0].totalVotes).toBe(0);

  startAsGuest(store);
  show('closed');
  expect(within(section(/closed polls/i)).getByText('Old')).toBeInTheDocument();
  click(/^old/i);
  expect(within(screen.getByRole('dialog')).getByText('Old yes')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /old yes/i })).not.toBeInTheDocument();
});

test('the timer counts down to endsAt and does not restart on reload', () => {
  jest.useFakeTimers();
  localStorage.setItem(KEY, JSON.stringify([poll(1, 'Timed', 0, Date.now() + 100000)]));
  const { unmount } = startAsGuest();
  act(() => { jest.advanceTimersByTime(40000); });
  expect(screen.getByText('01:00 left')).toBeInTheDocument();

  unmount();
  startAsGuest();
  expect(screen.getByText('01:00 left')).toBeInTheDocument();
  act(() => { jest.advanceTimersByTime(61000); });
  show('closed');
  expect(within(section(/closed polls/i)).getByText('Timed')).toBeInTheDocument();
});

test('the sample poll reopens on a later visit until the visitor votes', () => {
  jest.useFakeTimers();
  makeStore();
  jest.advanceTimersByTime(10 * 60 * 1000);
  const later = makeStore();
  const sample = () => later.getState().polls_836.polls[0];
  expect(sample().status).toBe('active');
  expect(sample().endsAt).toBeGreaterThan(Date.now());

  later.dispatch(votePoll({ pollId: 1, optionId: 'a' }));
  const { endsAt } = sample();
  jest.advanceTimersByTime(1000);
  expect(makeStore().getState().polls_836.polls[0].endsAt).toBe(endsAt);
});

test('stored polls whose totals do not add up fall back to the samples', () => {
  localStorage.setItem(KEY, JSON.stringify([{ ...poll(1, 'Broken', 50), totalVotes: 1 }]));
  expect(makeStore().getState().polls_836.polls).toHaveLength(2);
});

test('creator rejects empty and duplicate options and trims input', () => {
  const { store } = startAsGuest();
  const count = () => store.getState().polls_836.polls.length;
  const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

  fireEvent.click(screen.getAllByRole('button', { name: /new poll/i })[0]); // top bar; CSS hides the phone copy
  click(/create poll/i);
  expect(screen.getByRole('alert')).toHaveTextContent(/enter a question/i);

  type('Poll Question', '  Lunch?  ');
  click(/create poll/i);
  expect(screen.getByRole('alert')).toHaveTextContent(/all 4 options/i);

  ['Rice', ' rice ', 'Soup', 'Salad'].forEach((v, i) => type(`Option ${i + 1}`, v));
  click(/create poll/i);
  expect(screen.getByRole('alert')).toHaveTextContent(/different/i);
  expect(count()).toBe(2);

  type('Option 2', ' Bread ');
  click(/create poll/i);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  const created = store.getState().polls_836.polls[2];
  expect(created.question).toBe('Lunch?');
  expect(created.options[1].label).toBe('Bread');
  expect(created.endsAt - created.createdAt).toBe(300000);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Lunch?' })).toHaveFocus();
});

test('restores polls, but not the profile, from localStorage', () => {
  localStorage.setItem(KEY, JSON.stringify([poll(7, 'Saved', 3)]));
  const { store } = start();
  expect(store.getState().auth.isAuthenticated).toBe(false);
  expect(screen.getByText('Saved')).toBeInTheDocument();
  expect(localStorage.getItem(KEY)).not.toMatch(/Guest/);
});

test.each(['not json', '{"a":1}', 'null', '[{"id":1}]', '[null]'])(
  'malformed stored data %s falls back to the seed polls',
  (stored) => {
    localStorage.setItem(KEY, stored);
    expect(makeStore().getState().polls_836.polls.map(p => p.id)).toEqual([1, 2]);
  }
);

test('works when localStorage is blocked', () => {
  const blocked = () => { throw new Error('blocked'); };
  const get = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
  const set = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
  startAsGuest();
  click(/javascript/i);
  expect(screen.getByText('44 votes')).toBeInTheDocument();
  get.mockRestore();
  set.mockRestore();
});
