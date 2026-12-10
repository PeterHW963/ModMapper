import { useCallback, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { listMappings } from "./api";
import { useRequest } from "../../lib/useRequest";
import { ArrowLeft, FileSearch } from "lucide-react";
import { MappingTable } from "./MappingTable";
import { Pagination } from "../../components/ui/Pagination";

const PAGE_SIZE = 50;

export function UniversityMappings() {
  const { id } = useParams<"id">();
  if (!id) return <Navigate to="/" replace />;
  return <MappingPage key={id} universityId={id} />;
}

function MappingPage({ universityId }: { universityId: string }) {
  const [page, setPage] = useState(1);
  const offset = (page - 1) * PAGE_SIZE;

  const load = useCallback(
    (signal: AbortSignal) =>
      listMappings(universityId, signal, PAGE_SIZE, offset),
    [universityId, offset],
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
          <header className="mb-6">
            <h1 className="text-2xl font-semibold text-secondary">
              {request.data.university.name}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {request.data.university.country}
            </p>
          </header>

          {request.data.total === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-md border border-divider bg-surface px-6 py-12 text-center">
              <FileSearch className="mb-4 size-12 text-accent" />
              <h2 className="font-semibold">No published mappings yet</h2>
              <p className="mt-2 text-sm text-muted">
                Published mappings for this university will appear here.
              </p>
            </div>
          ) : request.data.mappings.length === 0 ? (
            <div>
              <p>This page is empty.</p>
              <button
                type="button"
                onClick={() => setPage(1)}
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
                onPageChange={setPage}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
