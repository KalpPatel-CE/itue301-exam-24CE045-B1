const STATUS_COLORS = {
  'booked':          { background: '#2563eb', color: '#fff' },
  'checked-in':      { background: '#0d9488', color: '#fff' },
  'in-consultation': { background: '#ea580c', color: '#fff' },
  'completed':       { background: '#16a34a', color: '#fff' },
  'cancelled':       { background: '#6b7280', color: '#fff' },
};

const formatDate = (date) => {
  const d = new Date(date);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

export default function AppointmentCard({
  _id, appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel,
}) {
  const pillStyle = STATUS_COLORS[status] || { background: '#6b7280', color: '#fff' };

  return (
    <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1rem', marginBottom: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <span style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#374151' }}>#{appointmentNo}</span>
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          {visitType === 'video' && (
            <span style={{ background: '#7c3aed', color: '#fff', borderRadius: '4px', padding: '2px 8px', fontSize: '0.75rem', fontWeight: 'bold' }}>
              VIDEO
            </span>
          )}
          <span style={{ ...pillStyle, borderRadius: '12px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: '600' }}>
            {status}
          </span>
        </div>
      </div>

      <p style={{ margin: '0.2rem 0' }}><strong>Doctor:</strong> {doctorName}</p>
      <p style={{ margin: '0.2rem 0' }}><strong>Date:</strong> {formatDate(date)}</p>
      <p style={{ margin: '0.2rem 0' }}><strong>Time:</strong> {timeSlot}</p>
      <p style={{ margin: '0.2rem 0' }}><strong>Visit:</strong> {visitType}</p>
      <p style={{ margin: '0.2rem 0' }}><strong>Fee:</strong> ₹{fee}</p>

      {status === 'booked' && (
        <button
          onClick={() => onCancel(_id)}
          style={{ marginTop: '0.5rem', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', padding: '4px 12px', cursor: 'pointer' }}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
