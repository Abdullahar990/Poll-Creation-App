import React from 'react';
import { useSelector } from 'react-redux';
import { GoogleOAuthProvider } from '@react-oauth/google';
import StatisticsDashboard from './components/StatisticsDashboard';
import PollCreator from './components/PollCreator';
import PollList from './components/PollList';
import LoginScreen from './components/LoginScreen';
import Navbar from './components/Navbar';
import './index.css';

function App() {
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated);

  const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

  const content = (
    <div className="app-container">
      {isAuthenticated ? (
        <>
          <Navbar />
          <StatisticsDashboard />
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <PollCreator />
          </div>
          <PollList status="active" title="Active Polls ⚡" />
          <PollList status="closed" title="Closed Polls 🏁" />
        </>
      ) : (
        <LoginScreen />
      )}
      <footer className="app-footer">
        Student demo. Polls and votes are stored only in this browser.{' '}
        <a href="https://github.com/Abdullahar990/Poll-Creation-App">Source on GitHub</a>
      </footer>
    </div>
  );

  return clientId ? <GoogleOAuthProvider clientId={clientId}>{content}</GoogleOAuthProvider> : content;
}

export default App;
