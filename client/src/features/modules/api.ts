import { getJSON } from "../../lib/http";
import type { Module } from "./types";

export const MODULE_PAGE_SIZE = 50

export function listModules(
    universityId: string, 
    search: string, 
    signal: AbortSignal,
    offset = 0
): Promise<Module[]> {
    const query = new URLSearchParams({
        q: search.trim(),
        limit: String(MODULE_PAGE_SIZE),
        offset: String(offset)
    })

    return getJSON<Module[]>(
        `/universities/${encodeURIComponent(universityId)}/modules?${query}`, 
        signal,
    )
}