import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Search } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import { operationsApi, getErrorMessage } from '../lib/api';
import { formatDateTime, getAddressText } from '../lib/formatters';

const STATUSES = ['BOOKED', 'BUYER_ACCEPTED', 'ADMIN_IN_PROGRESS', 'PICKUP_COMPLETED', 'PAYMENT_CREDITED', 'CANCELLED'];

const defaultFilter = { status: '', city: '', scope: 'all', page: 1, limit: 20 };

export default function PickupsPage({ request }) {
  const [pickups, setPickups] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filter, setFilter] = useState(defaultFilter);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async (f = filter) => {
    setLoading(true);
    setError('');
    try {
      const res = await operationsApi.listPickups(request, f);
      setPickups(res?.data || []);
      setPagination(res?.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const applyFilter = (patch) => {
    const next = { ...filter, ...patch, page: 1 };
    setFilter(next);
    load(next);
  };

  const filtered = search
    ? pickups.filter((p) =>
        `${p.id} ${p.category} ${p.pickupCity} ${getAddressText(p)}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      )
    : pickups;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Pickups</h1>
          <p className="page-sub">Manage all pickup requests</p>
        </div>
        <button className="btn btn-ghost" onClick={() => load()} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filter-bar">
        <div className="search-wrap">
          <Search size={15} />
          <input
            className="input search-input"
            type="search"
            placeholder="Search ID, category, city…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select className="input select-sm" value={filter.status} onChange={(e) => applyFilter({ status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>

        <input
          className="input select-sm"
          type="text"
          placeholder="City filter"
          value={filter.city}
          onChange={(e) => applyFilter({ city: e.target.value })}
        />

        <select className="input select-sm" value={filter.limit} onChange={(e) => applyFilter({ limit: Number(e.target.value) })}>
          <option value={20}>20 / page</option>
          <option value={50}>50 / page</option>
          <option value={100}>100 / page</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Category</th>
              <th>Weight</th>
              <th>City</th>
              <th>Status</th>
              <th>Scheduled</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="mono text-xs" title={p.id}>{p.id.slice(0, 8)}…</td>
                <td>{p.category || '—'}</td>
                <td>{p.weight ? `${p.weight} kg` : '—'}</td>
                <td>{p.pickupCity || '—'}</td>
                <td><StatusBadge status={p.status} /></td>
                <td className="text-muted">{formatDateTime(p.scheduledAt || p.pickupDate)}</td>
                <td className="text-muted">{formatDateTime(p.createdAt)}</td>
                <td>
                  <Link to={`/pickups/${p.id}`} className="btn btn-ghost btn-sm">Open →</Link>
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={8} className="text-center text-muted">No pickups found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        pagination={pagination}
        onChange={(page) => {
          const next = { ...filter, page };
          setFilter(next);
          load(next);
        }}
      />
    </div>
  );
}
