import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

// CHECK THESE against your backend routes
const LOGIN_URL = `${API_URL}/api/auth/login`;
const SIGNUP_URL = `${API_URL}/api/auth/register`;
const GOOGLE_AUTH_URL = 'http://localhost:5100/auth/google';

const EMPTY_FORM = { name: '', email: '', password: '' };

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const switchMode = () => {
    setIsLogin((prev) => !prev);
    setForm((prev) => ({ ...prev, password: '' }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const email = form.email.trim();
    const body = isLogin
      ? { email, password: form.password }
      : { name: form.name.trim(), email, password: form.password };

    try {
      const response = await fetch(isLogin ? LOGIN_URL : SIGNUP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.message || (isLogin ? 'Invalid email or password' : "Couldn't create your account"));
      } else if (data?.token) {
        // Kept separate from the admin "token" key
        localStorage.setItem('userToken', data.token);
        navigate('/');
        return;
      } else if (!isLogin) {
        setIsLogin(true);
        setForm((prev) => ({ ...prev, password: '' }));
        setError('Account created. Please log in.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch (err) {
      console.error('Authentication failed:', err);
      setError("Couldn't reach the server. Please try again.");
    }
    setIsLoading(false);
  };

  return (
    <div className="auth-page">
      <h2>{isLogin ? 'Login' : 'Sign Up'}</h2>
      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <input name="name" type="text" placeholder="Full Name" aria-label="Full name" autoComplete="name" value={form.name} onChange={handleChange} required />
        )}
        <input name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="email" value={form.email} onChange={handleChange} required />
        <input
          name="password"
          type="password"
          placeholder="Password"
          aria-label="Password"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          minLength={isLogin ? undefined : 8}
          value={form.password}
          onChange={handleChange}
          required
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Please wait…' : isLogin ? 'Login' : 'Sign Up'}
        </button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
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
        {isLogin ? 'Sign in with Google' : 'Sign up with Google'}
      </button>
      <p>
        {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
        <button type="button" onClick={switchMode}>
          {isLogin ? 'Sign up' : 'Login'}
        </button>
      </p>
    </div>
  );
};

export default AuthPage;
