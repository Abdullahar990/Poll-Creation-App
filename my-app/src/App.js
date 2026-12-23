import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ArrowUpDown, Plus } from 'lucide-react';
import { sortPolls } from './pollSlice836';
import { initRefraction } from './kit/glass';
import TopBar from './components/TopBar';
import PollCard from './components/PollCard';
import ClosedPolls from './components/ClosedPolls';
import PollCreator from './components/PollCreator';

const onScroll = (changed) => {
  window.addEventListener('scroll', changed, { passive: true });
  return () => window.removeEventListener('scroll', changed);
};
const isScrolled = () => window.scrollY > 8;

function App() {
  const dispatch = useDispatch();
  const polls = useSelector((state) => state.polls_836.polls);
  const [view, setView] = useState('open');
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(null);
  const scrolled = useSyncExternalStore(onScroll, isScrolled);
  const revealed = useCallback(() => setCreated(null), []);
  const open = polls.filter((p) => p.status === 'active');
  const closed = polls.filter((p) => p.status === 'closed');
  const [hero, ...rest] = open;
  const card = (poll, isHero) => (
    <PollCard key={poll.id} poll={poll} hero={isHero} reveal={poll.id === created} onRevealed={revealed} />
  );

  useEffect(() => initRefraction(), []);

  const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

  const content = (
    <>
      <TopBar onCreate={() => setCreating(true)} />
      <main className="page">
        <h1 className="sr-only">Campus Polls</h1>
        <div className="filter">
          <div className="segmented glass" role="group" aria-label="Show">
            <span className="thumb" data-view={view} aria-hidden="true" />
            {[['open', 'Open', open.length], ['closed', 'Closed', closed.length]].map(([key, label, count]) => (
              <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>
                {label} <span className="count">{count}</span>
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-plain" onClick={() => dispatch(sortPolls())}>
            <ArrowUpDown className="icon" aria-hidden="true" />
            <span className="sort-label">Sort by popularity</span>
          </button>
        </div>

        {/* Both stay mounted: each open card runs the timer that closes its poll. */}
        <section className="poll-section" hidden={view !== 'open'}>
          {!hero && (
            <div className="empty">
              <p>No open polls right now.</p>
              <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>Create a poll</button>
            </div>
          )}
          {hero && card(hero, true)}
          {rest.length > 0 && (
            <>
              <h2 className="more">More open polls</h2>
              <div className="grid">{rest.map((poll) => card(poll))}</div>
            </>
          )}
        </section>
        <section className="poll-section" hidden={view !== 'closed'}>
          <h2 className="sr-only">Closed polls</h2>
          <ClosedPolls polls={closed} />
        </section>
      </main>
      <footer className="app-footer">
        <p>
          Student demo. Polls and votes are stored only in this browser.{' '}
          <a href="https://github.com/Abdullahar990/Poll-Creation-App">Source on GitHub</a>
        </p>
      </footer>
      <button type="button" className={`btn btn-primary fab${scrolled ? ' round' : ''}`} aria-haspopup="dialog" onClick={() => setCreating(true)}>
        <Plus className="icon" aria-hidden="true" /><span>New poll</span>
      </button>
      {creating && (
        <PollCreator
          onClose={() => setCreating(false)}
          onCreated={(id) => { setCreating(false); setView('open'); setCreated(id); }}
        />
      )}
    </>
  );

  return clientId ? <GoogleOAuthProvider clientId={clientId}>{content}</GoogleOAuthProvider> : content;
}

export default App;
