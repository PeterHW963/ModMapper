import { useState } from "react";
import { useRequest } from "../../lib/useRequest";
import { loadUniversityOptions } from "./api";

export function UniversityDirectory() {
  const [search, setSearch] = useState("");
  const request = useRequest(loadUniversityOptions);
  const query = search.trim().toLowerCase();

  const universities = request.status === "success" ? request.data : [];
  const matches = query
    ? universities.filter(({ name }) => name.toLowerCase().includes(query))
    : universities;

  return (
    <section>
      <input
        type="search"
        placeholder="Search university"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-5 w-full border-b border-accent bg-white px-2 py-2"
      />

      {request.status === "loading" && <p>Loading universities</p>}

      {request.status === "error" && (
        <p>Could not load universities. {request.error}</p>
      )}

      {request.status === "success" &&
        (matches.length > 0 ? (
          <ul>
            {matches.map(({ id, name, country }) => (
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
    </section>
  );
}
