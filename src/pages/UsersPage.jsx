import React, { useEffect, useState } from 'react';
import { RefreshCw, Search, ShieldCheck, Store, User2 } from 'lucide-react';
import Pagination from '../components/Pagination';
import { adminApi, getErrorMessage } from '../lib/api';
import { formatDateTime, USER_TYPE_LABEL } from '../lib/formatters';

const TYPE_ICON = { admin: ShieldCheck, buyer: Store, user: User2 };
const TYPE_COLOR = { admin: '#8b5cf6', buyer: '#3b82f6', user: '#10b981' };

export default function UsersPage({ request }) {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [filter, setFilter] = useState({ userType: '', page: 1, limit: 20 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async (f = filter) => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listUsers(request, f);
      setUsers(res?.data || []);
      setPagination(res?.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = search
    ? users.filter((u) =>
        `${u.id} ${u.fullName} ${u.phone} ${u.operatingCity} ${u.userType}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      )
    : users;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Users</h1>
          <p className="page-sub">Every account registered on the platform</p>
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
            placeholder="Search name, phone, ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input select-sm"
          value={filter.userType}
          onChange={(e) => {
            const next = { ...filter, userType: e.target.value, page: 1 };
            setFilter(next);
            load(next);
          }}
        >
          <option value="">All types</option>
          <option value="user">Sellers</option>
          <option value="buyer">Dealers</option>
          <option value="admin">Admins</option>
        </select>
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
          <option value={100}>100 / page</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Name</th>
              <th>Phone</th>
              <th>City</th>
              <th>Country</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const Icon = TYPE_ICON[u.userType] || User2;
              const color = TYPE_COLOR[u.userType] || '#6b7280';
              return (
                <tr key={u.id}>
                  <td className="mono text-xs" title={u.id}>{u.id.slice(0, 8)}…</td>
                  <td>
                    <span className="user-type-badge" style={{ color, background: color + '18' }}>
                      <Icon size={12} />
                      {USER_TYPE_LABEL[u.userType] || u.userType}
                    </span>
                  </td>
                  <td>{u.fullName || <span className="text-muted">Not set</span>}</td>
                  <td className="mono">{u.phone}</td>
                  <td>{u.operatingCity || <span className="text-muted">—</span>}</td>
                  <td>{u.country || '—'}</td>
                  <td className="text-muted">{formatDateTime(u.createdAt)}</td>
                </tr>
              );
            })}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={7} className="text-center text-muted">No users found.</td></tr>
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
