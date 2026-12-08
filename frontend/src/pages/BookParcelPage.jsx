import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function computeCharge(weightKg, serviceType) {
  const w = parseFloat(weightKg);
  if (!w || w <= 0) return 0;
  let charge = 50 + 20 * w;
  if (serviceType === 'express') charge *= 1.5;
  return Math.round(charge);
}

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successTracking, setSuccessTracking] = useState('');

  const estimate = computeCharge(form.weightKg, form.serviceType);

  useEffect(() => {
    fetch(`${API}/api/v1/hubs`)
      .then(r => r.json())
      .then(d => setHubs(d.hubs || []))
      .catch(() => setHubs([]));
  }, []);

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessTracking('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId: form.originHubId,
          destinationCity: form.destinationCity,
          weightKg: parseFloat(form.weightKg),
          serviceType: form.serviceType,
        }),
      });
      const data = await res.json();
      if (res.status === 401) { logout(); navigate('/'); return; }
      if (!res.ok) { setError(data.message || 'Booking failed'); return; }
      setSuccessTracking(data.parcel.trackingId);
      setForm({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Book a Parcel</h1>
        <p className="page-sub">Fill in the details to book your shipment</p>
      </div>

      <div className="form-card">
        {error && <div className="alert alert-error">{error}</div>}
        {successTracking && (
          <div className="alert alert-success">
            🎉 Parcel booked! Tracking ID: <strong>{successTracking}</strong>
            <button className="btn-link" onClick={() => navigate('/my-parcels')}>View My Parcels →</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-group">
            <label>Origin Hub</label>
            <select name="originHubId" value={form.originHubId} onChange={handleChange} required>
              <option value="">Select a hub</option>
              {hubs.filter(h => h.isOperational).map(h => (
                <option key={h._id} value={h._id}>{h.name} — {h.city}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Destination City</label>
            <input
              name="destinationCity"
              value={form.destinationCity}
              onChange={handleChange}
              placeholder="e.g. Mumbai"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Weight (kg)</label>
              <input
                type="number"
                name="weightKg"
                value={form.weightKg}
                onChange={handleChange}
                placeholder="e.g. 2.5"
                min="0.1"
                max="30"
                step="0.1"
                required
              />
            </div>
            <div className="form-group">
              <label>Service Type</label>
              <select name="serviceType" value={form.serviceType} onChange={handleChange}>
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </div>
          </div>

          <div className="charge-estimate">
            <span className="charge-label">Estimated charge:</span>
            <span className="charge-amount">₹{estimate > 0 ? estimate : '---'}</span>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Booking…' : 'Book Now →'}
          </button>
        </form>
      </div>
    </div>
  );
}
