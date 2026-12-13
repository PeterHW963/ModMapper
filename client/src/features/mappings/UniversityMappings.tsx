import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { listMappings } from "./api";
import { useRequest } from "../../lib/useRequest";
import { ArrowLeft, FileSearch } from "lucide-react";
import { MappingTable } from "./MappingTable";
import { Pagination } from "../../components/ui/Pagination";
import { SearchInput } from "../../components/ui/SearchInput";

const PAGE_SIZE = 50;

export function UniversityMappings() {
  const { id } = useParams<"id">();
  if (!id) return <Navigate to="/" replace />;
  return <MappingPage key={id} universityId={id} />;
}

function MappingPage({ universityId }: { universityId: string }) {
  // separate searchInput (what user sees) and search (to send to API)
  const [searchInput, setSearchInput] = useState("");
  const [{ search, page }, setQuery] = useState({ search: "", page: 1 });
  const offset = (page - 1) * PAGE_SIZE;

  useEffect(() => {
    // debounce 300ms before sending to API
    const nextSearch = searchInput.trim();
    if (nextSearch === search) return;

    const timer = window.setTimeout(() => {
      setQuery({ search: nextSearch, page: 1 });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput, search]);

  function changePage(nextPage: number) {
    setQuery((current) => ({ ...current, page: nextPage }));
  }

  const load = useCallback(
    (signal: AbortSignal) =>
      listMappings(universityId, signal, PAGE_SIZE, offset, search),
    [universityId, offset, search],
  );
  const request = useRequest(load);
  if (
    request.status === "error" &&
    request.httpStatus === 400 &&
    request.errorCode === "HOME_UNIVERSITY"
  ) {
    return <Navigate to="/" replace />;
  }
  return (
    <section className="mx-auto w-full max-w-6xl">
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-primary underline"
      >
        <ArrowLeft className="size-4" />
        University directory
      </Link>
      <SearchInput
        value={searchInput}
        placeholder="Search by module name or code"
        onChange={setSearchInput}
      />

      {request.status === "loading" && <p>Loading mappings…</p>}

      {request.status === "error" && (
        <p>
          {request.httpStatus === 404
            ? "University not found."
            : `Could not load mappings. ${request.error}`}
        </p>
      )}

      {request.status === "success" && (
        <>
          <header className="mb-4 flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h1 className="text-2xl font-semibold text-secondary">
                {request.data.university.name},
              </h1>
              <span className="text-sm text-muted">
                {request.data.university.country}
              </span>
            </div>

            <div>
              <button
                type="button"
                disabled
                className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                Submit mapping
              </button>
            </div>
          </header>

          {request.data.total === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-md border border-divider bg-surface px-6 py-12 text-center">
              <FileSearch className="mb-4 size-12 text-accent" />

              <h2 className="font-semibold">
                {search
                  ? "No mappings match your search"
                  : "No published mappings yet"}
              </h2>

              {search ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setQuery({ search: "", page: 1 });
                  }}
                  className="mt-1 text-sm text-accent underline"
                >
                  Clear search
                </button>
              ) : (
                <p className="mt-2 text-sm text-muted">
                  Published mappings for this university will appear here.
                </p>
              )}
            </div>
          ) : request.data.mappings.length === 0 ? (
            <div>
              <p>This page is empty.</p>
              <button
                type="button"
                onClick={() => changePage(1)}
                className="mt-2 text-accent underline"
              >
                Go to the first page
              </button>
            </div>
          ) : (
            <>
              <MappingTable mappings={request.data.mappings} />
              <Pagination
                page={page}
                pageCount={Math.ceil(request.data.total / request.data.limit)}
                onPageChange={changePage}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
