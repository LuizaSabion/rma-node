'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';

export default function Error({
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
        <div className="flex min-h-[60vh] items-center justify-center p-6">
            <div className="w-full max-w-md rounded-xl border bg-white p-6 text-center shadow-sm">

                <h2 className="mb-3 text-xl font-semibold">
                    Não foi possível carregar os sinistros
                </h2>

                <p className="mb-6 text-sm text-gray-600">
                    Ocorreu uma falha inesperada no sistema de
                    garantias e reparos. Tente novamente.
                </p>

                <button
                    onClick={() => reset()}
                    className="rounded-md bg-orange-600 px-5 py-2 text-white hover:bg-orange-700"
                >
                    Tentar novamente
                </button>

            </div>
        </div>
    );
}