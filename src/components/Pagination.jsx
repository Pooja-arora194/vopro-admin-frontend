import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import '../styles/AdminSharedComponents.css';

const Pagination = ({ currentPage, totalPages, onPageChange, totalItems, itemsPerPage }) => {
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, totalItems);

  const getPages = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="admsc-pagination">
      <span className="admsc-pagination-info">
        Showing <strong>{start}–{end}</strong> of <strong>{totalItems}</strong>
      </span>
      <div className="admsc-pagination-controls">
        <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="admsc-page-btn">
          <ChevronLeft size={14} />
        </button>
        {getPages().map((p, i) =>
          p === '...' ? (
            <span key={`d${i}`} className="admsc-page-ellipsis">…</span>
          ) : (
            <button key={p} onClick={() => onPageChange(p)} className={`admsc-page-btn${p === currentPage ? ' active' : ''}`}>
              {p}
            </button>
          )
        )}
        <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className="admsc-page-btn">
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
