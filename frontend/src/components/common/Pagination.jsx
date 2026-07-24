export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  const pageNumbers = [];
  const windowSize = 1;
  for (let i = Math.max(1, page - windowSize); i <= Math.min(pages, page + windowSize); i += 1) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-unit-xl">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="w-9 h-9 flex items-center justify-center rounded-full border border-outline-variant text-on-surface-variant disabled:opacity-40 hover:border-primary hover:text-primary transition-colors"
        aria-label="Previous page"
      >
        <span className="material-symbols-outlined text-sm">chevron_left</span>
      </button>

      {pageNumbers[0] > 1 && (
        <>
          <PageButton n={1} active={page === 1} onClick={onPageChange} />
          {pageNumbers[0] > 2 && <span className="text-on-surface-variant opacity-50">...</span>}
        </>
      )}

      {pageNumbers.map((n) => (
        <PageButton key={n} n={n} active={n === page} onClick={onPageChange} />
      ))}

      {pageNumbers[pageNumbers.length - 1] < pages && (
        <>
          {pageNumbers[pageNumbers.length - 1] < pages - 1 && (
            <span className="text-on-surface-variant opacity-50">...</span>
          )}
          <PageButton n={pages} active={page === pages} onClick={onPageChange} />
        </>
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        className="w-9 h-9 flex items-center justify-center rounded-full border border-outline-variant text-on-surface-variant disabled:opacity-40 hover:border-primary hover:text-primary transition-colors"
        aria-label="Next page"
      >
        <span className="material-symbols-outlined text-sm">chevron_right</span>
      </button>
    </div>
  );
}

function PageButton({ n, active, onClick }) {
  return (
    <button
      onClick={() => onClick(n)}
      className={`w-9 h-9 rounded-full font-label-md text-label-md transition-colors ${
        active
          ? 'shiny-gold-gradient text-white shadow-sm'
          : 'text-on-surface-variant hover:bg-surface-container-low'
      }`}
    >
      {n}
    </button>
  );
}
