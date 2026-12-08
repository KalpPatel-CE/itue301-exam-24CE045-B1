export default function AppointmentCard({ appointment }) {
  return (
    <div>
      <p>Date: {new Date(appointment.date).toLocaleDateString()}</p>
      <p>Slot: {appointment.slot}</p>
      <p>Status: {appointment.status}</p>
    </div>
  );
}
