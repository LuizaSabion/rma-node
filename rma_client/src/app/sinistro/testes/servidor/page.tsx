import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function TesteServidorPage() {
    if (process.env.NEXT_PUBLIC_ENABLE_ERROR_TESTS !== 'true') {
        notFound();
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));

    throw new Error(
        'Falha no servidor: banco de dados indisponivel ao consultar sinistros'
    );
}