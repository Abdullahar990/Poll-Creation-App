import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode";
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../authSlice';
import { LogIn } from 'lucide-react';

const LoginScreen = () => {
  const dispatch = useDispatch();
  const [error, setError] = useState('');
  const hasGoogle = Boolean(process.env.REACT_APP_GOOGLE_CLIENT_ID);

  const handleSuccess = (credentialResponse) => {
    // credentialResponse.credential is the JWT Token
    const decoded = jwtDecode(credentialResponse.credential);
    dispatch(loginSuccess({
      name: decoded.name,
      email: decoded.email,
      picture: decoded.picture,
      sub: decoded.sub
    }));
  };

  const handleError = () => {
    setError('Google login failed. Try again or continue as guest.');
  };

  return (
    <div style={{
      display: 'flex', 
      flexDirection: 'column',
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '80vh'
    }}>
      <div className="glass-panel" style={{
        padding: '3rem',
        textAlign: 'center',
        maxWidth: '450px',
        width: '100%'
      }}>
        <LogIn size={48} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>FAST Campus Voice</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
          {hasGoogle
            ? 'Log in with Google or continue as a guest to participate in the polls.'
            : 'Continue as a guest to participate in the polls.'}
        </p>

        {hasGoogle && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <GoogleLogin
              onSuccess={handleSuccess}
              onError={handleError}
              useOneTap
              shape="pill"
              theme="filled_black"
            />
          </div>
        )}

        {error && <p role="alert" className="form-error">{error}</p>}

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => dispatch(loginSuccess({ name: 'Guest' }))}
        >
          Continue as guest
        </button>
      </div>
    </div>
  );
};

export default LoginScreen;
