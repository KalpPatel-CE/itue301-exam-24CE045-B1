import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

const TRANSITIONS = {
  'booked':          'checked-in',
  'checked-in':      'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');

  useEffect(() => {
    axios.get(`${API}/appointments/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setAppointments(r.data.data))
      .catch(() => setError('Failed to load appointments'))
      .finally(() => setLoading(false));
  }, [token]);

  const advanceStatus = async (id, currentStatus) => {
    const nextStatus = TRANSITIONS[currentStatus];
    if (!nextStatus) return;
    try {
      const { data } = await axios.patch(
        `${API}/appointments/${id}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAppointments(prev => prev.map(a => a._id === id ? data.data : a));
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed');
    }
  };

  if (loading) return <p style={{ padding: '2rem' }}>Loading…</p>;

  return (
    <div style={{ maxWidth: '640px', margin: '2rem auto', padding: '0 1rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>Doctor Panel</h2>

      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      <section>
        <h3 style={{ marginBottom: '0.75rem', color: '#374151' }}>Today's Appointments</h3>

        {appointments.length === 0
          ? <p style={{ color: '#6b7280' }}>No appointments found.</p>
          : appointments.map(a => (
              <div key={a._id} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1rem', marginBottom: '0.75rem' }}>
                <p><strong>#{a.appointmentNo}</strong></p>
                <p>Patient: {a.patientId?.name || a.patientId}</p>
                <p>Date: {new Date(a.date).toUTCString().slice(0, 16)}</p>
                <p>Slot: {a.timeSlot} | Visit: {a.visitType} | Fee: ₹{a.fee}</p>
                <p>Status: <strong>{a.status}</strong></p>
                {TRANSITIONS[a.status] && (
                  <button
                    onClick={() => advanceStatus(a._id, a.status)}
                    style={{ marginTop: '0.5rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', padding: '4px 12px', cursor: 'pointer' }}
                  >
                    Move to "{TRANSITIONS[a.status]}"
                  </button>
                )}
              </div>
            ))
        }
      </section>
    </div>
  );
}
