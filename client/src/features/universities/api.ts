import { getJSON } from '../../lib/http'
import type { University } from './types';

const UNIVERSITY_PAGE_SIZE = 50

export function listUniversities(
    signal: AbortSignal,
    limit = UNIVERSITY_PAGE_SIZE,
    offset = 0,
): Promise<University[]> {
    const query = new URLSearchParams({
        limit: String(limit), 
        offset: String(offset)
    })

    return getJSON<University[]>(`/universities?${query}`, signal)
}

export async function loadUniversityOptions(
    signal: AbortSignal
): Promise<University[]> {
    const universities: University[] = []
    const limit = UNIVERSITY_PAGE_SIZE

    for (let offset = 0; ; offset += limit) {
        // loop fetching one page of universities until return
        const page = await listUniversities(signal, limit, offset)
        universities.push(...page)
        if (page.length < limit) {
            return universities
        }
    }
}