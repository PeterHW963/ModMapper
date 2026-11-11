// A shared HTTP helper for sending requests to Go
const configuredBaseURL = import.meta.env.VITE_API_BASE_URL

if (
    typeof configuredBaseURL !== 'string' ||
    configuredBaseURL.trim() === ''
) {
    throw new Error('VITE_API_BASE_URL must be configured')
}

const apiBaseURL = configuredBaseURL.trim().replace(/\/+$/, '')

export async function getJSON<T> (
    path: string, signal: AbortSignal,
): Promise<T> {
    const response = await fetch(`${apiBaseURL}${path}`, {
        signal, headers: {
            Accept: 'application/json'
        }
    })

    if (!response.ok) {
        let message = `Request failed (${response.status})`

        try {
            const body: unknown = await response.json()

            if (
                typeof body === 'object' &&
                body !== null &&
                'error' in body &&
                typeof body.error === 'string'
            ) {
                message = body.error
            }
        } catch {
            // Keeps the fallback message for non-JSON errors.
        }

        throw new Error(message)
    }

    return response.json() as Promise<T>
}
