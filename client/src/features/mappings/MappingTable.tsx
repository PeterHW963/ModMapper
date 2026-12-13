import { Fragment, useState } from "react";
import type { Mapping } from "./types";
import { ChevronDown, ChevronRight } from "lucide-react";

const columns = [
  "NUS module code",
  "NUS module name",
  "Partner module code",
  "Partner module name",
  "Status",
];

function getPartnerLink(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

type MappingsTableProps = {
  mappings: Mapping[];
};

export function MappingTable({ mappings }: MappingsTableProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  function toggleRow(id: string) {
    setExpandedIds((curr) => {
      const next = new Set(curr);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <div className="overflow-x-auto rounded-md border border-divider">
      <table className="w-full min-w-2xl text-left text-sm">
        <caption className="sr-only">Published module mappings</caption>
        <thead className="bg-primary text-white">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {mappings.map((mapping, index) => {
            const expanded = expandedIds.has(mapping.id);
            const approved = mapping.universityDecision === "approved";
            const partnerLink = expanded
              ? getPartnerLink(mapping.partnerModuleLink)
              : null;
            const rowBackground = index % 2 === 0 ? "bg-white" : "bg-surface";

            return (
              <Fragment key={mapping.id}>
                <tr className={`border-t border-divider ${rowBackground}`}>
                  <td className="whitespace-nowrap px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleRow(mapping.id)}
                      className="inline-flex items-center gap-2 font-semibold text-accent"
                    >
                      {expanded ? (
                        <ChevronDown className="size-4" />
                      ) : (
                        <ChevronRight className="size-4" />
                      )}
                      {mapping.homeModuleCode}
                    </button>
                  </td>
                  <td className="px-4 py-3">{mapping.homeModuleTitle}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {mapping.partnerModuleCode}
                  </td>
                  <td className="px-4 py-3">{mapping.partnerModuleTitle}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium">
                    <span className={approved ? "text-success" : "text-danger"}>
                      {approved ? "Approved" : "Rejected"}
                    </span>
                  </td>
                </tr>

                {expanded && (
                  <tr className="border-t border-divider bg-slate-100">
                    <td colSpan={columns.length} className="px-5 py-4">
                      <dl className="flex flex-wrap gap-x-8 gap-y-3">
                        <div>
                          <dt className="font-semibold">Academic year</dt>
                          <dd>
                            {mapping.academicYear}/{mapping.academicYear + 1}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold">Semester</dt>
                          <dd>{mapping.semester}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold">Decision</dt>
                          <dd
                            className={
                              approved ? "text-success" : "text-danger"
                            }
                          >
                            {approved ? "Approved" : "Rejected"}
                          </dd>
                        </div>
                      </dl>

                      {mapping.partnerModuleDesc && (
                        <p className="mt-3">{mapping.partnerModuleDesc}</p>
                      )}
                      {partnerLink && (
                        <a
                          href={partnerLink}
                          className="mt-3 inline-block text-accent underline"
                        >
                          View partner module
                        </a>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
