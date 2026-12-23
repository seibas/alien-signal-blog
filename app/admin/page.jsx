'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if already authenticated
    const auth = sessionStorage.getItem('admin_authenticated');
    if (auth === 'true') {
      router.push('/blog');
    }
  }, [router]);

  // The password is checked on the server (/api/auth/verify), never in the browser.
  // On success the server returns a login token, which admin API calls send back.
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        sessionStorage.setItem('admin_token', data.token);
        sessionStorage.setItem('admin_authenticated', 'true');
        router.push('/blog');
      } else {
        setError(data.error || 'Invalid password. Access denied.');
        setPassword('');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
      setPassword('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="container">
      <div className="auth-container">
        <div className="auth-box">
          <div className="auth-icon">🛸</div>
          <h2 className="auth-title">Admin Login</h2>
          <p className="auth-subtitle">Enter the signal password to access admin features</p>
          
          <form onSubmit={handleLogin} className="auth-form">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="auth-input"
              autoFocus
            />
            {error && <div className="auth-error">{error}</div>}
            <button type="submit" className="btn btnPrimary auth-submit" disabled={isLoading}>
              {isLoading ? 'Checking…' : '🔓 Login'}
            </button>
          </form>

        </div>
      </div>
    </section>
  );
}
