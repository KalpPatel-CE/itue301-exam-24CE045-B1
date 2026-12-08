import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const url = isRegister ? `${API}/auth/register` : `${API}/auth/login`;
      const payload = isRegister
        ? { name: form.name, email: form.email, password: form.password, phone: form.phone }
        : { email: form.email, password: form.password };

      const { data } = await axios.post(url, payload);
      login(data);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div style={{ maxWidth: '380px', margin: '4rem auto', padding: '2rem', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
      <h2 style={{ marginBottom: '1.25rem' }}>{isRegister ? 'Create Account' : 'Sign In'}</h2>

      {error && <p style={{ color: '#dc2626', marginBottom: '0.75rem' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {isRegister && (
          <>
            <input placeholder="Full Name" value={form.name} onChange={set('name')} required />
            <input placeholder="Phone (10 digits)" value={form.phone} onChange={set('phone')} required />
          </>
        )}
        <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        <input type="password" placeholder="Password" value={form.password} onChange={set('password')} required />
        <button type="submit">{isRegister ? 'Register' : 'Login'}</button>
      </form>

      <p style={{ marginTop: '1rem', fontSize: '0.875rem' }}>
        {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button
          onClick={() => { setIsRegister((v) => !v); setError(''); }}
          style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', padding: 0 }}
        >
          {isRegister ? 'Sign In' : 'Register'}
        </button>
      </p>
    </div>
  );
}
