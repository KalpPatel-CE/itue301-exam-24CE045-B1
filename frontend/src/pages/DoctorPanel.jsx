import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

const TRANSITIONS = {
  'booked':          'checked-in',
  'checked-in':      'in-consultation',
  'in-consultation': 'completed',
};

const STATUS_STYLE = {
  'booked':          { bg: '#dbeafe', color: '#1d4ed8', icon: '📋' },
  'checked-in':      { bg: '#ccfbf1', color: '#0f766e', icon: '✅' },
  'in-consultation': { bg: '#ffedd5', color: '#c2410c', icon: '🩺' },
  'completed':       { bg: '#dcfce7', color: '#15803d', icon: '🎉' },
  'cancelled':       { bg: '#f1f5f9', color: '#475569', icon: '❌' },
};

const NEXT_LABEL = {
  'booked':          '→ Check In',
  'checked-in':      '→ Start Consultation',
  'in-consultation': '→ Mark Completed',
};

const formatDate = (date) => {
  const d = new Date(date);
  return `${String(d.getUTCDate()).padStart(2,'0')}/${String(d.getUTCMonth()+1).padStart(2,'0')}/${d.getUTCFullYear()}`;
};

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [advancing,    setAdvancing]    = useState(null);

  useEffect(() => {
    axios.get(`${API}/appointments/doctor`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setAppointments(r.data.data))
      .catch(() => setError('Failed to load appointments'))
      .finally(() => setLoading(false));
  }, [token]);

  const advanceStatus = async (id, currentStatus) => {
    const nextStatus = TRANSITIONS[currentStatus];
    if (!nextStatus) return;
    setAdvancing(id);
    try {
      const { data } = await axios.patch(
        `${API}/appointments/${id}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAppointments(prev => prev.map(a => a._id === id ? data.data : a));
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed');
    } finally { setAdvancing(null); }
  };

  if (loading) return (
    <div style={{ minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="spinner" />
    </div>
  );

  // Stats
  const stats = ['booked','checked-in','in-consultation','completed'].map(s => ({
    status: s, count: appointments.filter(a => a.status === s).length, ...STATUS_STYLE[s],
  }));

  return (
    <div className="page-wide" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      {/* Header */}
      <div className="anim-fade-up" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-.03em' }}>🩺 Doctor Panel</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '.25rem' }}>Manage patient visit statuses</p>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>{error}</div>}

      {/* Stats row */}
      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {stats.map(({ status, count, bg, color, icon }) => (
          <div key={status} className="card anim-fade-up" style={{ padding: '1rem 1.25rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '.35rem' }}>{icon}</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color }}>{count}</div>
            <div style={{ fontSize: '.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.05em', marginTop: '.2rem' }}>
              {status}
            </div>
          </div>
        ))}
      </div>

      {/* Appointment list */}
      {appointments.length === 0 ? (
        <div className="anim-fade-in" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
          <p style={{ fontWeight: 600, color: 'var(--text)' }}>No appointments yet</p>
        </div>
      ) : (
        <div className="stagger">
          {appointments.map(a => {
            const s = STATUS_STYLE[a.status] || STATUS_STYLE['cancelled'];
            const nextLabel = NEXT_LABEL[a.status];
            const isAdvancing = advancing === a._id;

            return (
              <div key={a._id} className="card anim-fade-up" style={{ padding: '1.25rem', marginBottom: '1rem', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: s.color, borderRadius: '12px 0 0 12px' }} />

                <div style={{ paddingLeft: '.5rem', display: 'flex', gap: '1.25rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  {/* Left info */}
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginBottom: '.6rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '.9rem' }}>#{a.appointmentNo}</span>
                      <span className="badge" style={{ background: s.bg, color: s.color }}>
                        {s.icon} {a.status}
                      </span>
                      {a.visitType === 'video' && (
                        <span className="badge" style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff' }}>📹 Video</span>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.3rem .75rem' }}>
                      {[
                        ['👤 Patient', a.patientId?.name || '—'],
                        ['📅 Date',    formatDate(a.date)],
                        ['🕐 Slot',    a.timeSlot],
                        ['💰 Fee',     `₹${a.fee}`],
                      ].map(([lbl, val]) => (
                        <div key={lbl}>
                          <p style={{ fontSize: '.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>{lbl}</p>
                          <p style={{ fontSize: '.875rem', fontWeight: 500 }}>{val}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action */}
                  {nextLabel && (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => advanceStatus(a._id, a.status)}
                        disabled={isAdvancing}
                        style={{ whiteSpace: 'nowrap' }}
                      >
                        {isAdvancing
                          ? <span style={{ display: 'flex', alignItems: 'center', gap: '.4rem' }}>
                              <span style={{ width: 13, height: 13, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .6s linear infinite', display: 'inline-block' }} />
                              Updating…
                            </span>
                          : nextLabel
                        }
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
