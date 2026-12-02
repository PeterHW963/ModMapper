import { getJSON } from "../../lib/http";
import type { MappingPageResponse } from "./types";

export function listMappings(
  universityId: string,
  signal: AbortSignal,
  limit: number,
  offset: number,
) {
  const query = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  return getJSON<MappingPageResponse>(
    `/universities/${encodeURIComponent(universityId)}/mappings?${query}`,
    signal,
  );
}
