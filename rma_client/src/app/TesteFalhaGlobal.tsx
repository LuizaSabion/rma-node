'use client';

import { useEffect, useState } from 'react';

export default function TesteFalhaGlobal() {
    const [falha, setFalha] = useState(false);

    useEffect(() => {
        const parametros = new URLSearchParams(
            window.location.search
        );

        if (parametros.get('testeGlobal') === 'true') {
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