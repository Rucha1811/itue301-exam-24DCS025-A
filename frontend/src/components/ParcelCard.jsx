const STATUS_COLORS = {
  booked: '#3b82f6',
  'in-transit': '#f97316',
  'out-for-delivery': '#8b5cf6',
  delivered: '#22c55e',
  cancelled: '#6b7280',
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        <div className="parcel-card-badges">
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span className="status-badge" style={{ backgroundColor: badgeColor }}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-detail">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Service</span>
          <span className="detail-value">{serviceType}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Charge</span>
          <span className="detail-value charge-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <button
            className="btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Parcel
          </button>
        </div>
      )}
    </div>
  );
}
