import { getJSON } from "../../lib/http";
import type { DirectoryUniversity } from "./types";

const UNIVERSITY_PAGE_SIZE = 50;

export function listUniversities(
  signal: AbortSignal,
  limit = UNIVERSITY_PAGE_SIZE,
  offset = 0,
): Promise<DirectoryUniversity[]> {
  const query = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  return getJSON<DirectoryUniversity[]>(`/universities?${query}`, signal);
}

export async function loadUniversityOptions(
  signal: AbortSignal,
): Promise<DirectoryUniversity[]> {
  const universities: DirectoryUniversity[] = [];
  const limit = UNIVERSITY_PAGE_SIZE;

  for (let offset = 0; ; offset += limit) {
    // loop fetching one page of universities until return
    const page = await listUniversities(signal, limit, offset);
    universities.push(...page);
    if (page.length < limit) {
      return universities;
    }
  }
}
