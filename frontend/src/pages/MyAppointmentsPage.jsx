import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const { token } = useAuth();

  useEffect(() => {
    axios.get('/api/appointments/my', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setAppointments(r.data));
  }, [token]);

  return (
    <div>
      <h2>My Appointments</h2>
      {appointments.map(a => <AppointmentCard key={a._id} appointment={a} />)}
    </div>
  );
}
