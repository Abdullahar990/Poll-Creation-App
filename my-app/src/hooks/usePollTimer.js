import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { closePoll } from '../pollSlice836';

function usePollTimer({ id, status, endsAt }) {
  const [now, setNow] = useState(Date.now);
  const dispatch = useDispatch();
  const isActive = status === 'active';
  const timeLeft = isActive ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : 0;
  const isExpired = timeLeft <= 0;

  useEffect(() => {
    if (!isActive) return;
    if (isExpired) {
      dispatch(closePoll(id));
      return;
    }
    const interval = setInterval(() => setNow(Date.now()), 1000);

    return () => clearInterval(interval);
  }, [isActive, isExpired, id, dispatch]);

  return { timeLeft, isExpired };
}

export default usePollTimer;
