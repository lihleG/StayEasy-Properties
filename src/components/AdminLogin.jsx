import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

const GOOGLE_AUTH_URL = 'http://localhost:5100/auth/google';

const AdminLogin = ({ onClose }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await response.json().catch(() => null);

      if (response.ok && data?.token) {
        localStorage.setItem('token', data.token);
        navigate('/admin/dashboard');
        return;
      }

      setError(
        [400, 401, 403].includes(response.status)
          ? 'Invalid username or password'
          : 'Something went wrong on our side. Please try again.'
      );
    } catch (err) {
      console.error('Login failed:', err);
      setError("Couldn't reach the server. Please try again.");
    }
    setIsLoading(false);
  };

  // Capture the token after Google sign-in
  useEffect(() => {
    const url = new URL(window.location.href);
    const token = url.searchParams.get('token');
    if (!token) return;

    localStorage.setItem('token', token);
    // Remove the token from the address bar and browser history
    url.searchParams.delete('token');
    window.history.replaceState(window.history.state, '', url);
    navigate('/admin/dashboard', { replace: true });
  }, [navigate]);

  // Close the modal with the Escape key
  useEffect(() => {
    const handleKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="login-modal" role="dialog" aria-modal="true" aria-labelledby="admin-login-title">
      <div className="login-content">
        <button type="button" className="close-button" onClick={onClose} aria-label="Close">
          ×
        </button>
        <h2 id="admin-login-title">Admin Login</h2>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Username"
            aria-label="Username"
            autoComplete="username"
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Logging in…' : 'Login'}
          </button>
        </form>
        <button
          type="button"
          onClick={() => window.location.assign(GOOGLE_AUTH_URL)}
          className="google-login-button"
        >
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg"
            alt=""
            className="google-logo"
          />
          Sign in with Google
        </button>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </div>
  );
};

export default AdminLogin;
