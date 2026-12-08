import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API = import.meta.env.VITE_API_URL;
const STATUSES  = ['All','booked','checked-in','in-consultation','completed','cancelled'];
const VISITS    = ['All','in-person','video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterVisit,  setFilterVisit]  = useState('All');

  useEffect(() => {
    setLoading(true);
    axios.get(`${API}/appointments/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setAppointments(r.data.data))
      .catch(err => {
        if (err.response?.status === 401) { logout(); navigate('/'); return; }
        setError('Unable to load your appointments. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleCancel = async (id) => {
    const { data } = await axios.patch(
      `${API}/appointments/${id}/cancel`, {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setAppointments(prev => prev.map(a => a._id === id ? data.data : a));
  };

  const filtered = appointments.filter(a =>
    (filterStatus === 'All' || a.status === filterStatus) &&
    (filterVisit  === 'All' || a.visitType === filterVisit)
  );

  if (loading) return (
    <div style={{ minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div className="page" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      {/* Header */}
      <div className="anim-fade-up" style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-.03em' }}>My Appointments</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '.25rem' }}>
          {appointments.length} total · {filtered.length} shown
        </p>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>{error}</div>}

      {/* Filter bar */}
      <div className="anim-fade-up card" style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem', animationDelay: '.05s' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.75rem', alignItems: 'center' }}>
          <span style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.05em' }}>
            Filter:
          </span>

          {/* Status pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem' }}>
            {STATUSES.map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                style={{
                  padding: '.3rem .75rem', border: '1.5px solid',
                  borderColor: filterStatus === s ? 'var(--brand)' : 'var(--border)',
                  borderRadius: '999px', background: filterStatus === s ? 'var(--brand)' : 'transparent',
                  color: filterStatus === s ? '#fff' : 'var(--text-muted)',
                  fontSize: '.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all .15s', fontFamily: 'inherit',
                }}
              >{s}</button>
            ))}
          </div>

          <div style={{ width: '1px', height: '20px', background: 'var(--border)' }} />

          {/* Visit type pills */}
          <div style={{ display: 'flex', gap: '.4rem' }}>
            {VISITS.map(v => (
              <button key={v} onClick={() => setFilterVisit(v)}
                style={{
                  padding: '.3rem .75rem', border: '1.5px solid',
                  borderColor: filterVisit === v ? 'var(--accent)' : 'var(--border)',
                  borderRadius: '999px', background: filterVisit === v ? 'var(--accent)' : 'transparent',
                  color: filterVisit === v ? '#fff' : 'var(--text-muted)',
                  fontSize: '.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all .15s', fontFamily: 'inherit',
                }}
              >{v}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="anim-fade-in" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
          <p style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '.5rem' }}>No appointments found</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '.875rem' }}>Try adjusting your filters</p>
        </div>
      ) : (
        <div className="stagger">
          {filtered.map(a => (
            <AppointmentCard
              key={a._id}
              className="anim-fade-up"
              _id={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name || '—'}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
