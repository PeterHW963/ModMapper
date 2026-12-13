import { useState } from "react";
import { useRequest } from "../../lib/useRequest";
import { loadUniversityOptions } from "./api";
import { Pagination } from "../../components/ui/Pagination";
import { SearchInput } from "../../components/ui/SearchInput";
import { Link } from "react-router";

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
      <SearchInput
        value={search}
        placeholder="Search university"
        onChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
      />

      {request.status === "loading" && <p>Loading universities</p>}

      {request.status === "error" && (
        <p>Could not load universities. {request.error}</p>
      )}

      {request.status === "success" &&
        (matches.length > 0 ? (
          <ul>
            {visibleUniversities.map(({ id, name, country, mappingCount }) => (
              <li key={id} className="mb-2">
                <Link
                  to={`/universities/${encodeURIComponent(id)}`}
                  className="text-primary underline"
                >
                  {name}
                </Link>

                <span className="text-sm text-muted">, {country}</span>
                <p className="text-sm">Mappings listed: {mappingCount}</p>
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

      <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
    </section>
  );
}
