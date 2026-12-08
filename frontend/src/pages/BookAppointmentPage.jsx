import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctor: '', date: '', slot: '' });
  const { token } = useAuth();

  useEffect(() => {
    axios.get('/api/doctors').then(r => setDoctors(r.data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('/api/appointments', form, { headers: { Authorization: `Bearer ${token}` } });
    alert('Appointment booked!');
  };

  return (
    <form onSubmit={handleSubmit}>
      <select value={form.doctor} onChange={e => setForm({ ...form, doctor: e.target.value })}>
        <option value="">Select Doctor</option>
        {doctors.map(d => <option key={d._id} value={d._id}>{d.user?.name} - {d.specialty}</option>)}
      </select>
      <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
      <input placeholder="Slot (e.g. 09:00)" value={form.slot} onChange={e => setForm({ ...form, slot: e.target.value })} />
      <button type="submit">Book</button>
    </form>
  );
}
