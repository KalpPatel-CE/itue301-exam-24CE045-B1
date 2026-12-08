import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function DoctorPanel() {
  const [appointments, setAppointments] = useState([]);
  const { token } = useAuth();

  useEffect(() => {
    axios.get('/api/appointments/doctor', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setAppointments(r.data));
  }, [token]);

  const updateStatus = async (id, status) => {
    await axios.patch(`/api/appointments/${id}/status`, { status }, { headers: { Authorization: `Bearer ${token}` } });
    setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
  };

  return (
    <div>
      <h2>Doctor Panel</h2>
      {appointments.map(a => (
        <div key={a._id}>
          <AppointmentCard appointment={a} />
          <p>Patient: {a.patient?.name}</p>
          <button onClick={() => updateStatus(a._id, 'confirmed')}>Confirm</button>
          <button onClick={() => updateStatus(a._id, 'cancelled')}>Cancel</button>
        </div>
      ))}
    </div>
  );
}
