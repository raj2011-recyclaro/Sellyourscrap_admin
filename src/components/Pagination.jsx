import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.total <= pagination.limit) return null;
  const totalPages = Math.max(1, Math.ceil(pagination.total / pagination.limit));

  return (
    <div className="pagination">
      <button
        className="btn btn-ghost"
        disabled={pagination.page <= 1}
        onClick={() => onChange(pagination.page - 1)}
      >
        <ChevronLeft size={16} /> Prev
      </button>
      <span className="page-info">Page {pagination.page} of {totalPages} · {pagination.total} total</span>
      <button
        className="btn btn-ghost"
        disabled={pagination.page >= totalPages}
        onClick={() => onChange(pagination.page + 1)}
      >
        Next <ChevronRight size={16} />
      </button>
    </div>
  );
}
