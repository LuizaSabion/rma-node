export const dynamic = 'force-dynamic';

export default async function TesteServidorPage() {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    throw new Error(
        'Falha no servidor: banco de dados indisponivel ao consultar sinistros'
    );
}