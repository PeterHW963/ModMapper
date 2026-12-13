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
      <table className="w-full min-w-2xl table-fixed text-left text-sm">
        <caption className="sr-only">Published module mappings</caption>

        <colgroup>
          <col className="w-40" /> {/* NUS code */}
          <col /> {/* NUS title */}
          <col className="w-42" /> {/* Partner code */}
          <col /> {/* Partner title */}
          <col className="w-24" /> {/* Status */}
        </colgroup>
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
            const partnerLink = getPartnerLink(mapping.partnerModuleLink);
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
                  <td className="px-4 py-3">
                    <span className="block truncate">
                      {mapping.homeModuleTitle}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {mapping.partnerModuleCode}
                  </td>
                  <td className="px-4 py-3">
                    <span className="block truncate">
                      {mapping.partnerModuleTitle}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium">
                    <span className={approved ? "text-success" : "text-danger"}>
                      {approved ? "Approved" : "Rejected"}
                    </span>
                  </td>
                </tr>

                <tr className="bg-slate-100">
                  <td colSpan={columns.length} className="p-0">
                    <div
                      inert={!expanded}
                      className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                        expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <div className="border-t border-divider px-5 py-4">
                            <dl className="mb-4 grid gap-4 sm:grid-cols-2">
                              <div className="min-w-0">
                                <dt className="font-semibold">Home Module</dt>
                                <dd className="wrap-anywhere">
                                  {mapping.homeModuleCode} {mapping.homeModuleTitle}
                                </dd>
                              </div>
                              <div className="min-w-0">
                                <dt className="font-semibold">Partner Module</dt>
                                <dd className="wrap-anywhere">
                                  {mapping.partnerModuleCode}{" "}
                                  {mapping.partnerModuleTitle}
                                </dd>
                              </div>
                            </dl>
                            <dl className="grid grid-cols-4 gap-4">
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
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
