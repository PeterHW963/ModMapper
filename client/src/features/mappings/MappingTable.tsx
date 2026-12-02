import { useState } from "react";
import type { Mapping } from "./types";

const columns = [
  "NUS module code",
  "NUS module name",
  "Partner module code",
  "Partner module name",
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
    <div className="overflow-x-auto rounded-md border border-divider"></div>
  );
}
