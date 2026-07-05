import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart2, CheckCircle, Package, RefreshCw, Store, Users, XCircle,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { adminApi, operationsApi, getErrorMessage } from '../lib/api';
import { STATUS_COLOR, formatStatus, formatDateTime, getAddressText } from '../lib/formatters';

export default function DashboardPage({ request }) {
  const [stats, setStats] = useState(null);
  const [recentPickups, setRecentPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, pickupsRes] = await Promise.all([
        adminApi.stats(request),
        operationsApi.listPickups(request, { scope: 'all', limit: 8, page: 1 }),
      ]);
      setStats(statsRes?.data || statsRes);
      setRecentPickups(pickupsRes?.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const pickupStats = stats?.pickups || {};
  const userStats = stats?.users || {};

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Platform overview at a glance</p>
        </div>
        <button className="btn btn-ghost" onClick={load} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Pickup stats */}
      <section className="section">
        <h2 className="section-title">Pickups</h2>
        <div className="stat-grid">
          <StatCard label="Total" value={pickupStats.total} icon={Package} />
          <StatCard label="Booked" value={pickupStats.byStatus?.BOOKED} accent={STATUS_COLOR.BOOKED} icon={Package} />
          <StatCard label="Dealer Accepted" value={pickupStats.byStatus?.BUYER_ACCEPTED} accent={STATUS_COLOR.BUYER_ACCEPTED} icon={Store} />
          <StatCard label="Admin In Progress" value={pickupStats.byStatus?.ADMIN_IN_PROGRESS} accent={STATUS_COLOR.ADMIN_IN_PROGRESS} icon={RefreshCw} />
          <StatCard label="Completed" value={pickupStats.byStatus?.PICKUP_COMPLETED} accent={STATUS_COLOR.PICKUP_COMPLETED} icon={CheckCircle} />
          <StatCard label="Payment Credited" value={pickupStats.byStatus?.PAYMENT_CREDITED} accent={STATUS_COLOR.PAYMENT_CREDITED} icon={CheckCircle} />
          <StatCard label="Cancelled" value={pickupStats.byStatus?.CANCELLED} accent={STATUS_COLOR.CANCELLED} icon={XCircle} />
          <StatCard label="Total Completed + Paid" value={pickupStats.completedCount} accent="#059669" icon={CheckCircle} />
        </div>
      </section>

      {/* User stats */}
      <section className="section">
        <h2 className="section-title">Users</h2>
        <div className="stat-grid">
          <StatCard label="Sellers (user)" value={userStats.user} icon={Users} />
          <StatCard label="Dealers (buyer)" value={userStats.buyer} accent="#3b82f6" icon={Store} />
          <StatCard label="Admins" value={userStats.admin} accent="#8b5cf6" icon={BarChart2} />
        </div>
      </section>

      {/* Recent pickups */}
      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Recent Pickups</h2>
          <Link to="/pickups" className="btn btn-ghost">View all</Link>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Category</th>
                <th>City</th>
                <th>Status</th>
                <th>Scheduled</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recentPickups.map((p) => (
                <tr key={p.id}>
                  <td className="mono text-xs">{p.id.slice(0, 8)}…</td>
                  <td>{p.category || '—'}</td>
                  <td>{p.pickupCity || '—'}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td className="text-muted">{formatDateTime(p.scheduledAt || p.pickupDate)}</td>
                  <td>
                    <Link to={`/pickups/${p.id}`} className="btn btn-ghost btn-sm">Open</Link>
                  </td>
                </tr>
              ))}
              {!loading && recentPickups.length === 0 && (
                <tr><td colSpan={6} className="text-center text-muted">No pickups found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
