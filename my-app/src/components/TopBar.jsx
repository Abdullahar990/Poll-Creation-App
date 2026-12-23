import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { LogOut, Plus, SlidersHorizontal, User, Vote } from 'lucide-react';
import { loginSuccess, logout } from '../authSlice';
import { isDark, setTheme, watchTheme } from '../theme';

function Account() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const [error, setError] = useState('');
  const hasGoogle = Boolean(process.env.REACT_APP_GOOGLE_CLIENT_ID);

  return (
    <>
      <div className="row account">
        {user?.picture
          ? <img src={user.picture} alt="Profile" referrerPolicy="no-referrer" />
          : <User className="icon" aria-hidden="true" />}
        <span>{user ? user.name : 'Guest'}</span>
      </div>
      {user && (
        <button type="button" className="row" onClick={() => dispatch(logout())}>
          Sign out <LogOut className="icon" aria-hidden="true" />
        </button>
      )}
      {!user && hasGoogle && (
        <div className="google">
          <GoogleLogin
            onSuccess={({ credential }) => {
              const { name, email, picture, sub } = jwtDecode(credential);
              setError('');
              dispatch(loginSuccess({ name, email, picture, sub }));
            }}
            onError={() => setError('Google login failed. You can keep voting as a guest.')}
            shape="pill"
          />
        </div>
      )}
      {error && !user && <p role="alert" className="menu-error">{error}</p>}
    </>
  );
}

// The floating bar and its menu (a sibling, so glass is never inside glass).
export default function TopBar({ onCreate }) {
  const [open, setOpen] = useState(false);
  const dark = useSyncExternalStore(watchTheme, isDark);
  const menu = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    menu.current.querySelector('input').focus();
    const outside = (e) => { if (!menu.current.contains(e.target) && !button.current.contains(e.target)) setOpen(false); };
    const escape = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="top-wrap">
      <header className="top glass" data-refract>
        <span className="brand"><Vote className="icon" aria-hidden="true" />Campus Polls</span>
        <button type="button" className="btn btn-primary top-create" aria-haspopup="dialog" onClick={onCreate}>
          <Plus className="icon" aria-hidden="true" />New poll
        </button>
        <button ref={button} type="button" className="icon-btn" aria-label="Menu" aria-expanded={open} aria-controls="app-menu" onClick={() => setOpen(!open)}>
          <SlidersHorizontal className="icon" aria-hidden="true" />
        </button>
      </header>
      <div ref={menu} id="app-menu" className="menu glass" data-refract hidden={!open}>
        <label className="row">Dark appearance
          <input className="switch" type="checkbox" role="switch" checked={dark} onChange={(e) => setTheme(e.target.checked)} />
        </label>
        {/* Mounted only while open, so Google loads nothing on the page until asked. */}
        {open && <Account />}
      </div>
    </div>
  );
}
