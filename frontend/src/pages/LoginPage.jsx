import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const url     = isRegister ? `${API}/auth/register` : `${API}/auth/login`;
      const payload = isRegister
        ? { name: form.name, email: form.email, password: form.password, phone: form.phone }
        : { email: form.email, password: form.password };
      const { data } = await axios.post(url, payload);
      login(data);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 60px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #eff6ff 0%, #f5f3ff 50%, #fdf2f8 100%)',
      padding: '2rem 1rem',
    }}>
      {/* Decorative blobs */}
      <div style={{ position: 'fixed', top: '10%', left: '5%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(37,99,235,.07)', filter: 'blur(60px)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '10%', right: '5%', width: 250, height: 250, borderRadius: '50%', background: 'rgba(124,58,237,.07)', filter: 'blur(60px)', pointerEvents: 'none' }} />

      <div className="anim-scale-in" style={{ width: '100%', maxWidth: 420 }}>
        {/* Brand header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '18px', margin: '0 auto .75rem',
            background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.8rem', boxShadow: '0 8px 24px rgba(37,99,235,.35)',
          }}>🏥</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-.03em' }}>MediSlot</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '.9rem', marginTop: '.25rem' }}>Clinic Appointment Booking</p>
        </div>

        <div className="card" style={{ padding: '2rem' }}>
          {/* Toggle tabs */}
          <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '10px', padding: '4px', marginBottom: '1.5rem' }}>
            {['Sign In', 'Register'].map((label, i) => {
              const active = isRegister === (i === 1);
              return (
                <button key={label} onClick={() => { setIsRegister(i === 1); setError(''); }}
                  style={{
                    flex: 1, padding: '.5rem', border: 'none', borderRadius: '8px', cursor: 'pointer',
                    fontWeight: 600, fontSize: '.875rem', fontFamily: 'inherit', transition: 'all .2s',
                    background: active ? '#fff' : 'transparent',
                    color: active ? 'var(--brand)' : 'var(--text-muted)',
                    boxShadow: active ? 'var(--shadow-sm)' : 'none',
                  }}
                >{label}</button>
              );
            })}
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>⚠ {error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {isRegister && (
              <>
                <div className="field">
                  <label>Full Name</label>
                  <input className="input" placeholder="John Doe" value={form.name} onChange={set('name')} required />
                </div>
                <div className="field">
                  <label>Phone</label>
                  <input className="input" placeholder="10-digit number" value={form.phone} onChange={set('phone')} required />
                </div>
              </>
            )}
            <div className="field">
              <label>Email</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} required />
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}
              style={{ marginTop: '.25rem', padding: '.75rem', fontSize: '.95rem', animation: loading ? 'none' : undefined }}>
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .6s linear infinite', display: 'inline-block' }} />
                    {isRegister ? 'Creating account…' : 'Signing in…'}
                  </span>
                : isRegister ? '🚀 Create Account' : '→ Sign In'
              }
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '.82rem', color: 'var(--text-muted)' }}>
          Secure · HIPAA-aware · Encrypted
        </p>
      </div>
    </div>
  );
}
