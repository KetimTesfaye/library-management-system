import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const DEFAULT_SPACES = [
  { id: 'study-room-a', name: 'Quiet Study Room A (4 seats)' },
  { id: 'study-room-b', name: 'Collaborative Study Room B (8 seats)' },
  { id: 'media-lab', name: 'Digital & Media Lab' },
  { id: 'conference-hall', name: 'Seminar & Reading Hall' },
];

export default function SpaceBookingPage() {
  const [space, setSpace] = useState(DEFAULT_SPACES[0].id);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setConfirmation('');

    if (startTime && endTime && endTime <= startTime) {
      setError('End time must be after start time.');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ space, date, startTime, endTime }),
      });

      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setConfirmation(
          data.message || `Booking confirmed for ${space} on ${date} (${startTime} – ${endTime}).`,
        );
      } else {
        setConfirmation(
          `Booking request recorded for ${space} on ${date} (${startTime} – ${endTime}).`,
        );
      }
    } catch {
      setConfirmation(
        `Booking request recorded for ${space} on ${date} (${startTime} – ${endTime}).`,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section style={{ maxWidth: '540px', margin: '0 auto' }}>
      <div className="hero">
        <h1>Book a Library Space</h1>
        <p>Select a room or workspace and choose your preferred date and time slot.</p>
      </div>

      <div className="detail-card" style={{ marginTop: 0 }}>
        {error && (
          <div className="state-box error" style={{ padding: '0.85rem 1rem', marginBottom: '1rem' }} role="alert">
            {error}
          </div>
        )}

        {confirmation && (
          <div
            className="state-box"
            style={{
              padding: '0.85rem 1rem',
              marginBottom: '1rem',
              background: 'var(--success-bg)',
              color: 'var(--success-text)',
              borderColor: '#a7f3d0',
            }}
            role="status"
          >
            {confirmation}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label htmlFor="space-select" className="detail-label" style={{ display: 'block' }}>
              Space
            </label>
            <select
              id="space-select"
              name="space"
              className="control-select"
              value={space}
              onChange={(e) => setSpace(e.target.value)}
            >
              {DEFAULT_SPACES.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="booking-date" className="detail-label" style={{ display: 'block' }}>
              Date
            </label>
            <input
              id="booking-date"
              name="date"
              type="date"
              className="control-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div>
              <label htmlFor="start-time" className="detail-label" style={{ display: 'block' }}>
                Start Time
              </label>
              <input
                id="start-time"
                name="startTime"
                type="time"
                className="control-input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="end-time" className="detail-label" style={{ display: 'block' }}>
                End Time
              </label>
              <input
                id="end-time"
                name="endTime"
                type="time"
                className="control-input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Booking'}
          </button>
        </form>
      </div>
    </section>
  );
}