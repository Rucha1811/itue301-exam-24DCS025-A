import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const body = isRegister
        ? { name: form.name, email: form.email, password: form.password, phone: form.phone }
        : { email: form.email, password: form.password };

      const res = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'Something went wrong');
        return;
      }

      if (isRegister) {
        setIsRegister(false);
        setError('');
        setForm(prev => ({ ...prev, name: '', phone: '' }));
        return;
      }

      login(data.customer, data.token, data.customer.role);
      navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch {
      setError('Network error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <h1 className="hero-title">
          Send <span className="hero-title-dark">Anything.</span><br />
          <span className="hero-orange">Anywhere.</span>
        </h1>
        <p className="hero-sub">Fast, reliable, and affordable delivery for individuals and businesses.</p>
        <div className="hero-stats">
          <div className="stat"><strong>1M+</strong><span>Packages Delivered</span></div>
          <div className="stat"><strong>99%</strong><span>On-Time Delivery</span></div>
          <div className="stat"><strong>24/7</strong><span>Customer Support</span></div>
        </div>
      </div>

      <div className="auth-form-wrap">
        <div className="auth-card">
          <div className="auth-logo">swift<span className="brand-dot">.</span></div>
          <h2 className="auth-title">{isRegister ? 'Create Account' : 'Welcome back'}</h2>
          <p className="auth-sub">{isRegister ? 'Join SwiftParcel today' : 'Sign in to your account'}</p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && (
              <>
                <div className="form-group">
                  <label>Full Name</label>
                  <input name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" />
                </div>
              </>
            )}
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Please wait…' : (isRegister ? 'Create Account' : 'Log In →')}
            </button>
          </form>

          <p className="auth-toggle">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={() => { setIsRegister(v => !v); setError(''); }} className="toggle-link">
              {isRegister ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
