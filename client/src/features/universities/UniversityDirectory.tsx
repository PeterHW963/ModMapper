import { useState } from "react";
import { useRequest } from "../../lib/useRequest";
import { loadUniversityOptions } from "./api";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

const PAGESIZE = 50;

export function UniversityDirectory() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const request = useRequest(loadUniversityOptions);
  const query = search.trim().toLowerCase();

  const universities = request.status === "success" ? request.data : [];
  const matches = query
    ? universities.filter(({ name }) => name.toLowerCase().includes(query))
    : universities;

  // calculate matches
  const pageCount = Math.ceil(matches.length / PAGESIZE);
  const start = (page - 1) * PAGESIZE;
  const visibleUniversities = matches.slice(start, start + PAGESIZE);

  return (
    <section>
      <div className="mb-5 flex items-center gap-2 border-b border-accent bg-white px-2">
        <Search className="size-4 shrink-0" />
        <input
          type="search"
          placeholder="Search university"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="min-w-0 flex-1 py-2 outline-hidden"
        />
      </div>

      {request.status === "loading" && <p>Loading universities</p>}

      {request.status === "error" && (
        <p>Could not load universities. {request.error}</p>
      )}

      {request.status === "success" &&
        (matches.length > 0 ? (
          <ul>
            {visibleUniversities.map(({ id, name, country }) => (
              <li key={id} className="mb-2">
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="text-primary underline"
                >
                  {name}
                </a>
                <span className="text-sm text-muted">, {country}</span>
                <p className="text-sm">Mappings listed: 0</p>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            {universities.length === 0
              ? "No universities available."
              : "No matching result."}
          </p>
        ))}

      {pageCount > 1 && (
        <nav className="mt-4 flex items-center gap-4">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="inline-flex items-center gap-1 text-accent disabled:opacity-50"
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
            onClick={() => setPage(page + 1)}
            className="inline-flex items-center gap-1 text-accent disabled:opacity-50"
          >
            <span>Next</span>
            <ChevronRight className="size-4 translate-y-[0.8px]" />
          </button>
        </nav>
      )}
    </section>
  );
}
