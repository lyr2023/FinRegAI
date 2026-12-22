import { useRef, useState, useCallback, useEffect } from 'react';

type SSEOptions = {
    onMessage: (text: string) => void;
    onDone: () => void;
    onError: (err: Event) => void;
};

export function useSSE() {
    const [loading, setLoading] = useState(false);
    const eventSourceRef = useRef<EventSource | null>(null);

    const closeSSE = useCallback(() => {
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
            eventSourceRef.current = null;
        }
        setLoading(false);
    }, [])

    const startStream = useCallback(async (url: string, body: unknown, opts: SSEOptions) => {
        setLoading(true);
        closeSSE();

        try {
            // EventSource 原生不支持 POST，这里用 fetch + Readable 方案更适合我们
            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            });

            if (!res.ok || !res.body) {
                throw new Error('stream response error');
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder('utf-8');

            const read = async () => {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) {
                        opts.onDone();
                        setLoading(false);
                        return;
                    }
                    const chunk = decoder.decode(value, { stream: true });
                    opts.onMessage(chunk);
                }
            };
            read().catch((e) => {
                opts.onError(e);
                setLoading(false);
            });
        } catch (e) {
            opts.onError(e as Event);
            setLoading(false);
        }
    },
        [closeSSE]
    );

    useEffect(() => {
        return () => closeSSE();
    }, [closeSSE]);

    return { loading, startStream, closeSSE };
}