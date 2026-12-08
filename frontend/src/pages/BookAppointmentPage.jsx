import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors,   setDoctors]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [doctorId,  setDoctorId]  = useState('');
  const [date,      setDate]      = useState('');
  const [timeSlot,  setTimeSlot]  = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [success,   setSuccess]   = useState('');
  const [error,     setError]     = useState('');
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
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const { data } = await axios.post(
        `${API}/appointments`,
        { doctorId, date, timeSlot, visitType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(`Appointment booked! Your appointment number is ${data.data.appointmentNo}`);
      setDoctorId(''); setDate(''); setTimeSlot(''); setVisitType('in-person');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p style={{ padding: '2rem' }}>Loading doctors…</p>;

  return (
    <div style={{ maxWidth: '480px', margin: '2rem auto', padding: '2rem', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
      <h2 style={{ marginBottom: '1.25rem' }}>Book Appointment</h2>

      {success && <p style={{ color: '#16a34a', marginBottom: '0.75rem' }}>{success}</p>}
      {error   && <p style={{ color: '#dc2626', marginBottom: '0.75rem' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <select value={doctorId} onChange={e => setDoctorId(e.target.value)} required>
          <option value="">Select Doctor</option>
          {doctors.map(d => (
            <option key={d._id} value={d._id}>
              {d.name} — {d.specialization} (₹{d.consultationFee})
            </option>
          ))}
        </select>

        <input type="date" value={date} onChange={e => setDate(e.target.value)} required />

        <select value={timeSlot} onChange={e => setTimeSlot(e.target.value)} required>
          <option value="">Select Time Slot</option>
          {TIME_SLOTS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        <select value={visitType} onChange={e => setVisitType(e.target.value)}>
          <option value="in-person">In-Person</option>
          <option value="video">Video</option>
        </select>

        {payableFee !== null && (
          <p style={{ fontWeight: '600', color: '#1e40af' }}>Payable fee: ₹{payableFee}</p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Booking…' : 'Book Appointment'}
        </button>
      </form>
    </div>
  );
}
