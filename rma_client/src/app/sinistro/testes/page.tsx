'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function TestesPage() {
    const [falha, setFalha] = useState(false);

    if (falha) {
        throw new Error(
            'Falha ao processar formulario de sinistro no client'
        );
    }

    return (
        <main className="mx-auto max-w-3xl p-6">
            <h1 className="mb-4 text-2xl font-bold">
                Painel de testes - RMA Zenith
            </h1>

            <p className="mb-6 text-gray-600">
                Ambiente de simulação de falhas para
                validar o monitoramento pelo GlitchTip.
            </p>

            <div className="space-y-4">

                {/* Teste 1 - Cliente */}
                <div className="rounded-lg border bg-white p-6">
                    <h2 className="mb-2 text-lg font-semibold">
                        Teste 1 - Erro no cliente
                    </h2>

                    <p className="mb-4 text-sm text-gray-600">
                        Simula uma falha durante o processamento
                        de um formulário de sinistro.
                    </p>

                    <button
                        onClick={() => setFalha(true)}
                        className="rounded-md bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
                    >
                        Simular erro no cliente
                    </button>
                </div>

                {/* Teste 2 - Servidor */}
                <div className="rounded-lg border bg-white p-6">
                    <h2 className="mb-2 text-lg font-semibold">
                        Teste 2 - Erro no servidor
                    </h2>

                    <p className="mb-4 text-sm text-gray-600">
                        Simula uma falha de conexão com o banco
                        de dados ao consultar sinistros.
                    </p>

                    <Link
                        href="/sinistro/testes/servidor"
                        prefetch={false}
                        className="inline-block rounded-md bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
                    >
                        Simular erro no servidor
                    </Link>
                </div>

                {/* Teste 3 - Global */}
                {process.env.NEXT_PUBLIC_ENABLE_ERROR_TESTS === 'true' && (
                    <div className="rounded-lg border bg-white p-6">
                        <h2 className="mb-2 text-lg font-semibold">
                            Teste 3 - Erro crítico global
                        </h2>

                        <p className="mb-4 text-sm text-gray-600">
                            Simula uma falha crítica no layout
                            principal do RMA Zenith.
                        </p>

                        <button
                            onClick={() => {
                                window.location.href =
                                    '/sinistro/testes?testeGlobal=true';
                            }}
                            className="rounded-md bg-orange-600 px-4 py-2 text-white hover:bg-orange-700"
                        >
                            Simular erro global
                        </button>
                    </div>
                )}

            </div>
        </main>
    );
}