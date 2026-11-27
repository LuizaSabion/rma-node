'use client';

import { useEffect, useState } from 'react';

export default function TesteFalhaGlobal() {
    const [falha, setFalha] = useState(false);

    useEffect(() => {
        const url = new URL(window.location.href);

        if (
            process.env.NEXT_PUBLIC_ENABLE_ERROR_TESTS === 'true' &&
            url.pathname === '/sinistro/testes' &&
            url.searchParams.get('testeGlobal') === 'true'
        ) {
            url.searchParams.delete('testeGlobal');
            window.history.replaceState(null, '', url.toString());

            setFalha(true);
        }
    }, []);

    if (falha) {
        throw new Error(
            'Falha critica no layout principal do RMA Zenith'
        );
    }

    return null;
}