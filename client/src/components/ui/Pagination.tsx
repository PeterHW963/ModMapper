import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  if (pageCount <= 1) return null;

  const buttonClass =
    "inline-flex items-center gap-1 text-accent disabled:opacity-50";

  return (
    <nav className="mt-4 flex items-center gap-4">
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
        className={buttonClass}
      >
        <ChevronLeft className="size-4 translate-y-[0.8px]" />
        <span>Prev</span>
      </button>
      <span>
        Page {page} of {pageCount}
      </span>
      <button
        type="button"
        disabled={page === pageCount}
        onClick={() => onPageChange(page + 1)}
        className={buttonClass}
      >
        <span>Next</span>
        <ChevronRight className="size-4 translate-y-[0.8px]" />
      </button>
    </nav>
  );
}
