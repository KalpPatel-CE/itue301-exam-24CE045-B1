import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API = import.meta.env.VITE_API_URL;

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
    try {
      const { data } = await axios.patch(
        `${API}/appointments/${id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAppointments(prev => prev.map(a => a._id === id ? data.data : a));
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel failed');
    }
  };

  const filtered = appointments.filter(a => {
    const statusOk = filterStatus === 'All' || a.status === filterStatus;
    const visitOk  = filterVisit  === 'All' || a.visitType === filterVisit;
    return statusOk && visitOk;
  });

  if (loading) return <p style={{ padding: '2rem' }}>Loading…</p>;

  return (
    <div style={{ maxWidth: '640px', margin: '2rem auto', padding: '0 1rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>My Appointments</h2>

      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select value={filterVisit} onChange={e => setFilterVisit(e.target.value)}>
          {['All', 'in-person', 'video'].map(v => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0
        ? <p style={{ color: '#6b7280' }}>No appointments found.</p>
        : filtered.map(a => (
            <AppointmentCard
              key={a._id}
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
          ))
      }
    </div>
  );
}
