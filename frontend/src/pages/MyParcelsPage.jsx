import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    async function fetchParcels() {
      try {
        const res = await fetch(`${API}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) { logout(); navigate('/'); return; }
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed');
        setParcels(data.parcels || []);
      } catch {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchParcels();
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    const parcel = parcels.find(p => p.trackingId === trackingId);
    if (!parcel) return;
    try {
      const res = await fetch(`${API}/api/v1/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) { logout(); navigate('/'); return; }
      const data = await res.json();
      if (!res.ok) { alert(data.message || 'Cancel failed'); return; }
      setParcels(prev => prev.map(p => p._id === parcel._id ? data.parcel : p));
    } catch {
      alert('Network error');
    }
  }

  const filtered = filter === 'All' ? parcels : parcels.filter(p => p.status === filter);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-wrap">
          <div className="spinner"></div>
          <p>Loading your parcels…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Parcels</h1>
        <p className="page-sub">{parcels.length} parcel{parcels.length !== 1 ? 's' : ''} total</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filter-bar">
        <span className="filter-label">Filter by status:</span>
        <div className="filter-options">
          {STATUS_OPTIONS.map(s => (
            <button
              key={s}
              className={`filter-btn ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>{filter === 'All' ? 'No parcels yet.' : `No parcels with status "${filter}".`}</p>
          {filter === 'All' && (
            <button className="btn-primary" onClick={() => navigate('/book')}>Book your first parcel →</button>
          )}
        </div>
      ) : (
        <div className="parcels-grid">
          {filtered.map(p => (
            <ParcelCard
              key={p._id}
              trackingId={p.trackingId}
              destinationCity={p.destinationCity}
              weightKg={p.weightKg}
              serviceType={p.serviceType}
              status={p.status}
              charge={p.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
