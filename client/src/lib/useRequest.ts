import { useEffect, useState } from "react";

type Loader<T> = (signal: AbortSignal) => Promise<T>

type RequestState<T> = 
    | { status: "loading" }
    | { status: "success"; data: T }
    | { status: "error"; error: string }

type Result<T> = {
    loader: Loader<T>
    state: RequestState<T>
}

export function useRequest<T>(loader: Loader<T>): RequestState<T> {
    const [result, setResult] = useState<Result<T> | null>(null)
    useEffect(() => {
        const controller = new AbortController()
        let reqActive = true

        loader(controller.signal)
            .then((data) => {
                if (!reqActive) return

                setResult({
                    loader,
                    state: { status: 'success', data },
                })
            })
            .catch((error: unknown) => {
                if (!reqActive) return
                const message = error instanceof Error ? error.message : "Request failed"

                setResult({
                    loader,
                    state: {
                        status: "error",
                        error: message
                    }
                })
            })
        return () => {
            reqActive = false
            controller.abort()
        }

    }, [loader])
    // don't display data that belongs to a diff loader
    if (result === null || result.loader !== loader) {
        return {status: "loading"}
    }

    return result.state
}