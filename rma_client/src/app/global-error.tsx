'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        Sentry.captureException(error);
    }, [error]);

    return (
        <html lang="pt-BR">
            <body style={{ margin: 0, fontFamily: 'Arial, sans-serif' }}>
                <main style={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#f9f7f4',
                }}>
                    <div style={{
                        textAlign: 'center',
                        padding: '32px',
                        maxWidth: '450px',
                    }}>
                        <h1>RMA Zenith</h1>

                        <h2>Ocorreu uma falha no sistema</h2>

                        <p>
                            Não foi possível carregar a central de
                            garantias e reparos. Tente novamente.
                        </p>

                        <button
                            onClick={() => reset()}
                            style={{
                                backgroundColor: '#ea580c',
                                color: '#ffffff',
                                padding: '12px 24px',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                            }}
                        >
                            Tentar novamente
                        </button>
                    </div>
                </main>
            </body>
        </html>
    );
}