import { useState } from 'react';

const STATUS_MAP = {
  'booked':          { bg: '#dbeafe', color: '#1d4ed8', dot: '#2563eb',  label: 'Booked' },
  'checked-in':      { bg: '#ccfbf1', color: '#0f766e', dot: '#0d9488',  label: 'Checked In' },
  'in-consultation': { bg: '#ffedd5', color: '#c2410c', dot: '#ea580c',  label: 'In Consultation' },
  'completed':       { bg: '#dcfce7', color: '#15803d', dot: '#16a34a',  label: 'Completed' },
  'cancelled':       { bg: '#f1f5f9', color: '#475569', dot: '#94a3b8',  label: 'Cancelled' },
};

const formatDate = (date) => {
  const d = new Date(date);
  return `${String(d.getUTCDate()).padStart(2,'0')}/${String(d.getUTCMonth()+1).padStart(2,'0')}/${d.getUTCFullYear()}`;
};

export default function AppointmentCard({ _id, appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const s = STATUS_MAP[status] || STATUS_MAP['cancelled'];

  const handleCancel = async () => {
    if (!confirming) { setConfirming(true); return; }
    setCancelling(true);
    await onCancel(_id);
    setCancelling(false);
    setConfirming(false);
  };

  return (
    <div className="card anim-fade-up" style={{ padding: '1.25rem', marginBottom: '1rem', position: 'relative', overflow: 'hidden' }}>
      {/* left accent bar */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: s.dot, borderRadius: '12px 0 0 12px' }} />

      <div style={{ paddingLeft: '.5rem' }}>
        {/* Header row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '.75rem' }}>
          <div>
            <p style={{ fontSize: '.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em' }}>
              Appointment
            </p>
            <p style={{ fontWeight: 700, fontSize: '.95rem', color: 'var(--text)', fontFamily: 'monospace' }}>
              #{appointmentNo}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '.4rem', alignItems: 'center' }}>
            {visitType === 'video' && (
              <span className="badge" style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: '#fff' }}>
                📹 VIDEO
              </span>
            )}
            <span className="badge" style={{ background: s.bg, color: s.color }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot, display: 'inline-block', marginRight: '.35rem' }} />
              {s.label}
            </span>
          </div>
        </div>

        {/* Info grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.4rem .75rem', marginBottom: '.85rem' }}>
          {[
            ['🩺 Doctor',   doctorName],
            ['📅 Date',     formatDate(date)],
            ['🕐 Time',     timeSlot],
            ['💊 Visit',    visitType === 'video' ? 'Video Call' : 'In-Person'],
            ['💰 Fee',      `₹${fee}`],
          ].map(([label, value]) => (
            <div key={label}>
              <p style={{ fontSize: '.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</p>
              <p style={{ fontSize: '.88rem', fontWeight: 500, color: 'var(--text)' }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Cancel */}
        {status === 'booked' && (
          <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
            <button
              className={`btn btn-sm ${confirming ? 'btn-danger' : 'btn-ghost'}`}
              onClick={handleCancel}
              disabled={cancelling}
              style={{ transition: 'all .2s' }}
            >
              {cancelling ? 'Cancelling…' : confirming ? '⚠ Confirm Cancel?' : 'Cancel Appointment'}
            </button>
            {confirming && (
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>
                Keep
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
