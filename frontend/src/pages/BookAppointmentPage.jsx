import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;
const TIME_SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];

const SPEC_ICONS = { Cardiology:'❤️', Dermatology:'✨', Orthopedics:'🦴', Neurology:'🧠', Ophthalmology:'👁️', General:'🩺' };

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors,    setDoctors]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [doctorId,   setDoctorId]   = useState('');
  const [date,       setDate]       = useState('');
  const [timeSlot,   setTimeSlot]   = useState('');
  const [visitType,  setVisitType]  = useState('in-person');
  const [success,    setSuccess]    = useState('');
  const [error,      setError]      = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get(`${API}/doctors`)
      .then(r => setDoctors(r.data.data.filter(d => d.isAvailable)))
      .catch(() => setError('Failed to load doctors'))
      .finally(() => setLoading(false));
  }, []);

  const selectedDoctor = doctors.find(d => d._id === doctorId);
  const payableFee = selectedDoctor
    ? (visitType === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee)
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setSubmitting(true);
    try {
      const { data } = await axios.post(
        `${API}/appointments`,
        { doctorId, date, timeSlot, visitType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(data.data.appointmentNo);
      setDoctorId(''); setDate(''); setTimeSlot(''); setVisitType('in-person');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally { setSubmitting(false); }
  };

  const today = new Date().toISOString().split('T')[0];

  if (loading) return (
    <div style={{ minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div className="page" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      {/* Page header */}
      <div className="anim-fade-up" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-.03em' }}>Book Appointment</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '.25rem' }}>Choose a doctor and pick your preferred slot</p>
      </div>

      {success && (
        <div className="anim-scale-in" style={{
          background: 'linear-gradient(135deg,#f0fdf4,#dcfce7)', border: '1px solid #86efac',
          borderRadius: 'var(--radius)', padding: '1.25rem 1.5rem', marginBottom: '1.5rem',
          display: 'flex', alignItems: 'center', gap: '1rem',
        }}>
          <span style={{ fontSize: '2rem' }}>🎉</span>
          <div>
            <p style={{ fontWeight: 700, color: '#15803d' }}>Appointment Confirmed!</p>
            <p style={{ fontSize: '.875rem', color: '#166534', fontFamily: 'monospace', marginTop: '.2rem' }}>
              #{success}
            </p>
          </div>
        </div>
      )}

      {error && <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>⚠ {error}</div>}

      <div className="card anim-fade-up" style={{ padding: '1.75rem', animationDelay: '.1s' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Doctor picker */}
          <div className="field">
            <label>Select Doctor</label>
            <select className="select" value={doctorId} onChange={e => setDoctorId(e.target.value)} required>
              <option value="">— Choose a doctor —</option>
              {doctors.map(d => (
                <option key={d._id} value={d._id}>
                  {SPEC_ICONS[d.specialization] || '🩺'} {d.name} · {d.specialization} · ₹{d.consultationFee}
                </option>
              ))}
            </select>
          </div>

          {/* Selected doctor card */}
          {selectedDoctor && (
            <div className="anim-slide-down" style={{
              background: 'var(--brand-light)', border: '1.5px solid #bfdbfe',
              borderRadius: 'var(--radius-sm)', padding: '1rem',
              display: 'flex', alignItems: 'center', gap: '1rem',
            }}>
              <div style={{
                width: 48, height: 48, borderRadius: '12px',
                background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.4rem', flexShrink: 0,
              }}>
                {SPEC_ICONS[selectedDoctor.specialization] || '🩺'}
              </div>
              <div>
                <p style={{ fontWeight: 700, color: 'var(--text)' }}>{selectedDoctor.name}</p>
                <p style={{ fontSize: '.82rem', color: 'var(--text-muted)' }}>{selectedDoctor.specialization}</p>
              </div>
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <p style={{ fontSize: '.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Consultation</p>
                <p style={{ fontWeight: 700, color: 'var(--brand)' }}>₹{selectedDoctor.consultationFee}</p>
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="field">
              <label>Date</label>
              <input className="input" type="date" value={date} min={today} onChange={e => setDate(e.target.value)} required />
            </div>
            <div className="field">
              <label>Time Slot</label>
              <select className="select" value={timeSlot} onChange={e => setTimeSlot(e.target.value)} required>
                <option value="">— Pick a slot —</option>
                {TIME_SLOTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Visit type toggle */}
          <div className="field">
            <label>Visit Type</label>
            <div style={{ display: 'flex', gap: '.75rem' }}>
              {[['in-person','🏥 In-Person'],['video','📹 Video Call']].map(([val, lbl]) => (
                <button key={val} type="button" onClick={() => setVisitType(val)}
                  style={{
                    flex: 1, padding: '.65rem', border: '1.5px solid',
                    borderColor: visitType === val ? 'var(--brand)' : 'var(--border)',
                    borderRadius: 'var(--radius-sm)', background: visitType === val ? 'var(--brand-light)' : 'var(--surface)',
                    color: visitType === val ? 'var(--brand)' : 'var(--text-muted)',
                    fontWeight: 600, fontSize: '.875rem', cursor: 'pointer', transition: 'all .2s', fontFamily: 'inherit',
                  }}
                >{lbl}</button>
              ))}
            </div>
          </div>

          {/* Fee preview */}
          {payableFee !== null && (
            <div className="anim-slide-down" style={{
              background: 'linear-gradient(135deg,#fefce8,#fef9c3)', border: '1px solid #fde68a',
              borderRadius: 'var(--radius-sm)', padding: '.85rem 1rem',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ fontWeight: 600, color: '#92400e' }}>
                💰 Payable Fee {visitType === 'video' ? '(20% video discount)' : ''}
              </span>
              <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#78350f' }}>₹{payableFee}</span>
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={submitting}
            style={{ padding: '.8rem', fontSize: '.95rem', marginTop: '.25rem' }}>
            {submitting
              ? <span style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                  <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .6s linear infinite', display: 'inline-block' }} />
                  Booking…
                </span>
              : '✓ Confirm Appointment'
            }
          </button>
        </form>
      </div>
    </div>
  );
}
