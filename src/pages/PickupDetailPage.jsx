import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { adminApi, operationsApi, getErrorMessage } from '../lib/api';
import {
  ADMIN_TRANSITIONS, formatDateTime, formatStatus, getAddressText,
} from '../lib/formatters';

export default function PickupDetailPage({ request, session }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pickup, setPickup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState('');

  /* accept on behalf state */
  const [buyerId, setBuyerId] = useState('');

  /* status update state */
  const [nextStatus, setNextStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');

  /* takeover note */
  const [takeoverNote, setTakeoverNote] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await operationsApi.getPickup(request, id);
      setPickup(res?.data || res);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const act = async (label, fn) => {
    setBusy(label);
    setError('');
    setSuccess('');
    try {
      await fn();
      setSuccess(`${label} succeeded.`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy('');
    }
  };

  const handleAcceptOnBehalf = (e) => {
    e.preventDefault();
    if (!buyerId.trim()) return;
    act('Accept on behalf', () => adminApi.acceptOnBehalf(request, id, buyerId.trim()));
    setBuyerId('');
  };

  const handleTakeover = (e) => {
    e.preventDefault();
    act('Admin takeover', () => operationsApi.takeover(request, id, takeoverNote.trim() || undefined));
  };

  const handleStatusUpdate = (e) => {
    e.preventDefault();
    if (!nextStatus) return;
    act(`Update to ${nextStatus}`, () =>
      operationsApi.updateStatus(request, id, nextStatus, statusNote.trim() || undefined),
    );
    setNextStatus('');
    setStatusNote('');
  };

  if (loading) return <div className="page"><div className="loading-state">Loading pickup…</div></div>;

  const allowedTransitions = ADMIN_TRANSITIONS[pickup?.status] || [];

  return (
    <div className="page">
      <div className="page-header">
        <button className="btn btn-ghost" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        <button className="btn btn-ghost" onClick={load}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {pickup && (
        <>
          {/* Overview */}
          <div className="detail-card">
            <div className="detail-card-header">
              <div>
                <p className="detail-eyebrow">Pickup ID</p>
                <h2 className="detail-id mono">{pickup.id}</h2>
              </div>
              <StatusBadge status={pickup.status} />
            </div>

            <div className="detail-grid">
              <div className="detail-field">
                <span className="detail-label">Category</span>
                <span>{pickup.category || '—'}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Weight</span>
                <span>{pickup.weight ? `${pickup.weight} kg` : '—'}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Transport</span>
                <span>{pickup.transportMode || '—'}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">City</span>
                <span>{pickup.pickupCity || '—'}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Scheduled</span>
                <span>{formatDateTime(pickup.scheduledAt || pickup.pickupDate)}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Created</span>
                <span>{formatDateTime(pickup.createdAt)}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">User ID</span>
                <span className="mono text-xs">{pickup.userId || '—'}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Buyer ID</span>
                <span className="mono text-xs">{pickup.buyerId || 'Not accepted yet'}</span>
              </div>
              <div className="detail-field">
                <span className="detail-label">Admin Owner</span>
                <span className="mono text-xs">{pickup.adminOwnerId || 'None'}</span>
              </div>
              <div className="detail-field detail-field-wide">
                <span className="detail-label">Address</span>
                <span>{getAddressText(pickup)}</span>
              </div>
              {pickup.notes && (
                <div className="detail-field detail-field-wide">
                  <span className="detail-label">Notes</span>
                  <span>{pickup.notes}</span>
                </div>
              )}
              {pickup.cancelReason && (
                <div className="detail-field detail-field-wide">
                  <span className="detail-label">Cancel reason</span>
                  <span className="text-danger">{pickup.cancelReason}</span>
                </div>
              )}
            </div>
          </div>

          {/* Admin actions */}
          <div className="actions-row">

            {/* Accept on behalf */}
            {pickup.status === 'BOOKED' && !pickup.buyerId && (
              <div className="action-card">
                <h3 className="action-title">Accept on behalf of dealer</h3>
                <form onSubmit={handleAcceptOnBehalf} className="action-form">
                  <input
                    className="input"
                    type="text"
                    placeholder="Dealer / Buyer ID (UUID)"
                    value={buyerId}
                    onChange={(e) => setBuyerId(e.target.value)}
                  />
                  <button className="btn btn-primary" type="submit" disabled={!!busy || !buyerId.trim()}>
                    {busy === 'Accept on behalf' ? 'Accepting…' : 'Accept on behalf'}
                  </button>
                </form>
              </div>
            )}

            {/* Admin takeover */}
            {pickup.status === 'BUYER_ACCEPTED' && !pickup.adminOwnerId && (
              <div className="action-card">
                <h3 className="action-title">Admin takeover</h3>
                <form onSubmit={handleTakeover} className="action-form">
                  <input
                    className="input"
                    type="text"
                    placeholder="Note (optional)"
                    value={takeoverNote}
                    onChange={(e) => setTakeoverNote(e.target.value)}
                  />
                  <button className="btn btn-warning" type="submit" disabled={!!busy}>
                    {busy === 'Admin takeover' ? 'Taking over…' : 'Start takeover'}
                  </button>
                </form>
              </div>
            )}

            {/* Status update */}
            {allowedTransitions.length > 0 && (
              <div className="action-card">
                <h3 className="action-title">Update status</h3>
                <form onSubmit={handleStatusUpdate} className="action-form">
                  <select
                    className="input"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                  >
                    <option value="">Select next status</option>
                    {allowedTransitions.map((s) => (
                      <option key={s} value={s}>{formatStatus(s)}</option>
                    ))}
                  </select>
                  <input
                    className="input"
                    type="text"
                    placeholder="Note (optional)"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                  />
                  <button className="btn btn-primary" type="submit" disabled={!!busy || !nextStatus}>
                    {busy.startsWith('Update') ? 'Updating…' : 'Update status'}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Timeline */}
          {pickup.timeline?.length > 0 && (
            <div className="detail-card">
              <h3 className="action-title" style={{ marginBottom: '1rem' }}>Timeline</h3>
              <div className="timeline">
                {pickup.timeline.map((event, i) => (
                  <div key={event.id || i} className="timeline-item">
                    <div className="timeline-dot" />
                    <div className="timeline-body">
                      <div className="timeline-status">
                        <StatusBadge status={event.status} />
                        <span className="timeline-time">{formatDateTime(event.createdAt)}</span>
                      </div>
                      {event.note && <p className="timeline-note">{event.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
