import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AgentPanel() {
  const { token } = useAuth();
  const [trackingId, setTrackingId] = useState('');
  const [parcelId, setParcelId] = useState('');
  const [currentStatus, setCurrentStatus] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  async function lookupParcel() {
    setMsg('');
    if (!trackingId) return;
    try {
      const res = await fetch(`${API}/api/v1/parcels/lookup/${trackingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) { setMsg(data.message || 'Not found'); return; }
      setParcelId(data.parcel._id);
      setCurrentStatus(data.parcel.status);
      setMsg(`Found: ${data.parcel.trackingId} — Status: ${data.parcel.status}`);
    } catch {
      setMsg('Network error');
    }
  }

  async function advanceStatus() {
    if (!parcelId) return;
    setLoading(true);
    setMsg('');
    try {
      const res = await fetch(`${API}/api/v1/parcels/${parcelId}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) { setMsg(data.message || 'Failed'); return; }
      setCurrentStatus(data.parcel.status);
      setMsg(`✅ Status updated to: ${data.parcel.status}`);
    } catch {
      setMsg('Network error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Agent Panel</h1>
        <p className="page-sub">Update parcel status for deliveries</p>
      </div>

      <div className="form-card">
        <div className="form-group">
          <label>Enter Tracking ID</label>
          <div className="input-row">
            <input
              value={trackingId}
              onChange={e => setTrackingId(e.target.value)}
              placeholder="e.g. SP1234567890"
            />
            <button className="btn-primary" onClick={lookupParcel}>Lookup</button>
          </div>
        </div>

        {msg && <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-error'}`}>{msg}</div>}

        {parcelId && (
          <div className="agent-status-wrap">
            <p>Current Status: <strong className="status-text">{currentStatus}</strong></p>
            {currentStatus !== 'delivered' && currentStatus !== 'cancelled' ? (
              <button className="btn-primary" onClick={advanceStatus} disabled={loading}>
                {loading ? 'Updating…' : 'Advance to Next Status →'}
              </button>
            ) : (
              <p className="status-final">This parcel is at its final status.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
