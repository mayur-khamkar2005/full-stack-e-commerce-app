const Pagination = ({ page, pages, onChange }) => {
  if (!pages || pages <= 1) {
    return null;
  }

  const visiblePages = Array.from({ length: pages }, (_, index) => index + 1).filter(
    (item) => item === 1 || item === pages || Math.abs(item - page) <= 1
  );

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button className="btn-secondary" disabled={page === 1} onClick={() => onChange(page - 1)} type="button">
        Previous
      </button>
      {visiblePages.map((item, index) => {
        const previous = visiblePages[index - 1];
        const showDots = previous && item - previous > 1;

        return (
          <div key={item} className="flex items-center gap-2">
            {showDots ? <span className="px-1 muted">...</span> : null}
            <button
              className={item === page ? "btn-primary h-11 min-w-11 px-0" : "btn-secondary h-11 min-w-11 px-0"}
              onClick={() => onChange(item)}
              type="button"
            >
              {item}
            </button>
          </div>
        );
      })}
      <button className="btn-secondary" disabled={page === pages} onClick={() => onChange(page + 1)} type="button">
        Next
      </button>
    </div>
  );
};

export default Pagination;

