import { getJSON } from "../../lib/http";
import type { MappingPageResponse } from "./types";

export function listMappings(
  universityId: string,
  signal: AbortSignal,
  limit: number,
  offset: number,
  search = "",
): Promise<MappingPageResponse> {
  const query = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  const searchTerm = search.trim();
  if (searchTerm) {
    query.set("q", searchTerm);
  }

  return getJSON<MappingPageResponse>(
    `/universities/${encodeURIComponent(universityId)}/mappings?${query}`,
    signal,
  );
}
