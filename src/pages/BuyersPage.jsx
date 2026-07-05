import React, { useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import Pagination from '../components/Pagination';
import { operationsApi, getErrorMessage } from '../lib/api';
import { formatDateTime } from '../lib/formatters';

export default function BuyersPage({ request }) {
  const [buyers, setBuyers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filter, setFilter] = useState({ city: '', page: 1, limit: 20 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async (f = filter) => {
    setLoading(true);
    setError('');
    try {
      const res = await operationsApi.listBuyers(request, f);
      setBuyers(res?.data || []);
      setPagination(res?.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = search
    ? buyers.filter((b) =>
        `${b.id} ${b.fullName} ${b.phone} ${b.operatingCity}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      )
    : buyers;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dealers</h1>
          <p className="page-sub">All registered scrap dealers (buyers)</p>
        </div>
        <button className="btn btn-ghost" onClick={() => load()} disabled={loading}>
          <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filter-bar">
        <div className="search-wrap">
          <Search size={15} />
          <input
            className="input search-input"
            type="search"
            placeholder="Search name, phone, city…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <input
          className="input select-sm"
          type="text"
          placeholder="Filter by city"
          value={filter.city}
          onChange={(e) => {
            const next = { ...filter, city: e.target.value, page: 1 };
            setFilter(next);
            load(next);
          }}
        />
        <select
          className="input select-sm"
          value={filter.limit}
          onChange={(e) => {
            const next = { ...filter, limit: Number(e.target.value), page: 1 };
            setFilter(next);
            load(next);
          }}
        >
          <option value={20}>20 / page</option>
          <option value={50}>50 / page</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>City</th>
              <th>Country</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id}>
                <td className="mono text-xs" title={b.id}>{b.id.slice(0, 8)}…</td>
                <td>{b.fullName || <span className="text-muted">Not set</span>}</td>
                <td className="mono">{b.phone}</td>
                <td>{b.operatingCity || <span className="text-muted">—</span>}</td>
                <td>{b.country || '—'}</td>
                <td className="text-muted">{formatDateTime(b.createdAt)}</td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={6} className="text-center text-muted">No dealers found.</td></tr>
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
