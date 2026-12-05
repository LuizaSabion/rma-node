
# RMA Zenith

Sistema de gerenciamento de garantias, sinistros e reparos de dispositivos eletrônicos.

## Quarto Trabalho Avaliativo

- Disciplina: Programação para Web II
- Tema: Resiliência de aplicações e monitoramento de erros
- Projeto: RMA Zenith

## 1. Objetivo

Implementar mecanismos de tratamento de erros utilizando Error Boundaries do Next.js e monitoramento centralizado de exceções através do GlitchTip, integrado ao SDK do Sentry.

A implementação busca preservar as funcionalidades existentes do sistema, oferecendo mensagens amigáveis ao usuário e informações técnicas aos desenvolvedores.

## 2. Tecnologias utilizadas

- Next.js 16.3.0 (App Router)
- React
- TypeScript
- Tailwind CSS
- NestJS
- Prisma
- PostgreSQL 17
- Redis 7
- Docker e Docker Compose
- WSL 2 / Ubuntu 24.04
- GlitchTip 6.2.6
- Sentry SDK 11.18.0

## 3. Estrutura do projeto

```text
rma-node/
├── infra/
│   ├── docker-compose.yml
│   ├── .env.example
│   └── .gitignore
├── rma_client/
├── rma_server/
└── README.md
```

## 4. Pré-requisitos

- Git
- Node.js e npm
- Docker
- Docker Compose
- Linux ou WSL 2 no Windows

## 5. Clonar o repositório

```bash
git clone https://github.com/LuizaSabion/rma-node.git
cd rma-node
```

## 6. Configurar o GlitchTip

Execute os comandos desta seção no terminal Linux ou WSL, dentro da pasta do repositório.

```bash
cd infra
```

Para uma instalação nova, gere o arquivo de configuração:

```bash
umask 077
printf 'GLITCHTIP_DB_PASSWORD=%s\nGLITCHTIP_SECRET_KEY=%s\n' \
  "$(openssl rand -hex 24)" \
  "$(openssl rand -hex 32)" > .env
```

Não substitua o arquivo .env de uma instalação existente.

Validar o Docker Compose:

```bash
docker compose config --quiet
```

Baixar as imagens:

```bash
docker compose pull
```

Iniciar PostgreSQL e Redis:

```bash
docker compose up -d db redis
```

Verificar os serviços:

```bash
docker compose ps
```

Após o PostgreSQL apresentar o status healthy, executar as migrações:

```bash
docker compose run --rm web ./manage.py migrate
```

Iniciar o GlitchTip:

```bash
docker compose up -d web worker
```

Verificar os containers:

```bash
docker compose ps
```

Acessar no navegador:

http://localhost:8001

A porta 8001 foi escolhida para evitar conflito com a porta 8000 utilizada pelo backend do RMA.

Não execute uma segunda instância do GlitchTip na mesma porta enquanto a primeira estiver funcionando.

## 7. Configurar o projeto no GlitchTip

1. Criar uma conta.
2. Criar uma organização chamada RMA Cloud.
3. Criar uma equipe chamada rma-dev.
4. Criar um projeto chamado rma-client.
5. Selecionar a plataforma JavaScript.
6. Copiar a DSN gerada pelo GlitchTip.

A plataforma JavaScript foi escolhida porque a opção Next.js não estava disponível na interface utilizada.

## 8. Configurar o frontend

Em um terminal na raiz do repositório:

```bash
cd rma_client
npm ci
```

Criar o arquivo .env.local dentro de rma_client:

```env
NEXT_PUBLIC_SENTRY_DSN=COLE_A_DSN_DO_GLITCHTIP
NEXT_PUBLIC_ENABLE_ERROR_TESTS=true
```

Executar a aplicação:

```bash
npm run dev -- --port 3001
```

Acessar:

http://localhost:3001

O painel de simulação de falhas pode ser executado independentemente do backend. As funcionalidades normais de autenticação e gerenciamento de sinistros dependem do backend e do banco de dados próprios do RMA.

## 9. Integração com o Sentry

Os arquivos de configuração estão localizados em rma_client/src:

- instrumentation-client.ts: inicialização do monitoramento no navegador.
- instrumentation.ts: inicialização e captura de erros no servidor.
- sentry.server.config.ts: configuração do ambiente Node.js.
- sentry.edge.config.ts: configuração do ambiente Edge.

A DSN define o destino dos eventos enviados ao GlitchTip.

O ambiente de execução é identificado através de process.env.NODE_ENV.

## 10. Tratamento de erros

### Error Boundary específico

Arquivo:

src/app/sinistro/error.tsx

Responsável por interceptar falhas durante a renderização do segmento de sinistros, apresentar uma mensagem amigável e encaminhar a exceção ao GlitchTip.

O botão Tentar novamente utiliza a função reset() para tentar recuperar a renderização.

### Error Boundary global

Arquivo:

src/app/global-error.tsx

Responsável pelo tratamento de falhas críticas relacionadas ao layout principal.

Possui as tags html e body, permitindo substituir o layout principal durante uma falha.

Também utiliza Sentry.captureException(error) para registrar a exceção.

## 11. Cenários de testes

Com NEXT_PUBLIC_ENABLE_ERROR_TESTS=true, acessar:

http://localhost:3001/sinistro/testes

### Teste 1 - Erro no cliente

Simula uma falha durante a renderização de um formulário de sinistro.

Resultado esperado:

- Exibição do Error Boundary específico.
- Registro do erro no GlitchTip.
- Recuperação através do botão Tentar novamente.

### Teste 2 - Erro no servidor

Simula uma falha assíncrona durante uma consulta de sinistros.

Resultado esperado:

- Captura da exceção do Server Component.
- Exibição de uma mensagem amigável.
- Registro dos detalhes técnicos no GlitchTip.

A falha é intencional e não utiliza nem desliga o banco de dados real. Enquanto essa rota for renderizada com os testes habilitados, a falha poderá ocorrer novamente.

### Teste 3 - Erro crítico global

Simula uma exceção em um componente conectado ao layout principal.

Resultado esperado:

- Substituição do layout pelo global-error.tsx.
- Registro da falha no GlitchTip.
- Recuperação da aplicação através do botão Tentar novamente.

No modo de desenvolvimento, o Next.js também pode apresentar seu painel de diagnóstico.

## 12. Desabilitar os testes

Alterar o arquivo .env.local:

```env
NEXT_PUBLIC_ENABLE_ERROR_TESTS=false
```

Reiniciar o Next.js.

As páginas de testes deverão apresentar a interface de página não encontrada (404).

Essa configuração é destinada ao controle das simulações locais e não substitui mecanismos de autenticação ou autorização.

## 13. Validação dos resultados

Os três cenários foram executados no ambiente local.

Foram observados no GlitchTip:

- Mensagens de erro.
- Stack traces.
- Ambiente de execução development.
- Identificação dos eventos.
- Breadcrumbs e metadados.
- Informações sobre a origem das exceções.

A recuperação das falhas de cliente e de layout global foi validada através da função reset().

## 14. Evidências

As capturas de tela dos testes e dos eventos registrados no GlitchTip serão disponibilizadas na pasta docs do repositório.

## 15. Segurança e preservação do sistema

- Senhas e chaves secretas são configuradas por variáveis de ambiente.
- Os arquivos reais .env e .env.local não devem ser versionados.
- As simulações não modificam os dados reais do sistema.
- As funcionalidades e regras de negócio existentes foram preservadas intencionalmente.

## 16. Encerrar o GlitchTip

No terminal Linux ou WSL, dentro da pasta infra:

```bash
docker compose stop
```

Para iniciar novamente:

```bash
docker compose start
```

Os volumes persistentes preservam os dados da instalação.

## Considerações finais

A integração entre Next.js, Sentry e GlitchTip permite identificar falhas, investigar suas causas e oferecer uma experiência de recuperação mais amigável ao usuário.

## Último trabalho avaliativo — CQRS

O módulo principal `rma_server/src/module/sinistros` foi refatorado com `@nestjs/cqrs` para separar escrita de leitura. As URLs, regras de domínio, permissões, esquema Prisma e componentes visuais existentes foram preservados na refatoração. Não há necessidade de um segundo banco nem de Event Sourcing.

```text
sinistros/
├── commands/       # 10 contratos de entrada e respectivos handlers
├── queries/        # 3 contratos de consulta, handlers e projeção
├── dtos/           # contratos HTTP de entrada e modelos de leitura
├── controllers/    # encaminham para CommandBus ou QueryBus
├── domain/         # entidades, portas e objetos de valor
├── infrastructure/# persistência e mapeamento de domínio
└── sinistros.module.ts
```

### Fluxo de escrita

```mermaid
flowchart TD
    A[Next.js: ação de escrita] --> B[Controller e autorização]
    B --> C[CommandBus]
    C --> D[Command Handler]
    D --> E[Validação de domínio e persistência]
    E --> F[Prisma e PostgreSQL]
    F --> G[Retorno ID ou void]
    G --> H[Next.js: revalidação e consulta separada]
```

### Fluxo de leitura

```mermaid
flowchart TD
    A[Next.js: consulta] --> B[Controller GET]
    B --> C[QueryBus]
    C --> D[Query Handler]
    D --> E[Prisma: consulta ou agregação]
    E --> F[Projeção Read DTO]
    F --> G[Next.js: exibição]
```

| Command | Método e rota relativa a `/v1/sinistro` | Retorno |
| --- | --- | --- |
| AbrirSinistro | POST / | ID |
| CorrigirDadosSinistro | PUT /:id | ID |
| ExcluirSinistro | DELETE /:id | 204 sem corpo |
| EnviarLaboratorio | PATCH /:id/enviar-laboratorio | ID |
| EmitirLaudo | PATCH /:id/laudo | ID |
| ConcluirReparo | PATCH /:id/concluir-reparo | ID |
| AnexarComprovante | POST /:id/comprovante | ID |
| ConferirGarantia | PATCH /:id/conferir-garantia | ID |
| AtribuirTecnico | POST /:id/atribuir-tecnico | ID |
| TransferirTecnico | POST /:id/transferir-tecnico | ID |

| Query | Rota GET | Projeção |
| --- | --- | --- |
| ListarSinistrosResumo | / | SinistroSummaryDto[] |
| BuscarSinistroPorId | /:id | SinistroReadDto |
| ConsultarEstatisticas | /estatisticas | EstatisticasReadDto |

Os IDs são strings no corpo da resposta HTTP. As consultas projetam os campos explicitamente, sem reconstruir a entidade de domínio ou expor bytes dos comprovantes. A listagem mantém os campos usados pelos diálogos já existentes, por isso o DTO de resumo possui a mesma forma do DTO detalhado nesta versão. O repositório de leitura do domínio continua sendo usado pelos comandos para validar invariantes; as consultas de tela utilizam Prisma diretamente. Os antigos services e use cases do módulo foram removidos. No Next.js, `sinistro.actions.ts` retorna `ActionState<SinistroCommandResult>` e `fetch.sinistros.ts` contém as consultas separadas. Após laudo ou conferência, uma nova consulta recupera o status para exibir a mensagem adequada.

### Instalação e verificação

Na pasta `rma_server`, execute `npm install` (necessário para instalar CQRS e atualizar o lockfile), `npx prisma generate` e `npm run build`. Configure o `.env` local conforme a documentação existente e inicie com `npm run dev`. Na pasta `rma_client`, execute `npm install`, `npm run build` e `npm run dev`. Não copie credenciais para o Git.

### Roteiro de testes manuais

- Atendente: cadastrar pedido; verificar retorno ID e GET de detalhe; corrigir dados; enviar comprovante válido; rejeitar arquivo inválido; conferir garantia válida e vencida; enviar ao laboratório apenas quando permitido.
- Técnico: assumir chamado; impedir emissão de laudo por terceiro; emitir laudo; verificar aviso de substituição automática; concluir reparo; impedir transições inválidas.
- Administrador: transferir responsável com justificativa; verificar registro de movimentação; impedir transferências indevidas.
- Consultas: comparar listagem, detalhe e estatísticas; conferir filtros, autenticação e ausência de bytes de comprovante; verificar que GET não modifica o banco.
- Regressão: testar exclusão permitida e bloqueada, atualização de tela, mensagens de erro e integração GlitchTip existente.

Verificação realizada na preparação do ZIP: análise sintática TypeScript/TSX e resolução de imports relativos (114 arquivos). Instalação de dependências, compilação completa, testes com PostgreSQL e GlitchTip ainda precisam ser executados: o acesso ao registry npm não estava disponível e o lockfile do servidor não pôde ser atualizado neste ambiente.

### Entrega no GitHub

Na cópia Git original, crie a branch `refactor/cqrs`, aplique os arquivos desta versão (incluindo remoção das pastas antigas), instale as dependências e faça os testes. Depois revise `git status`, faça commit e envie `git push -u origin refactor/cqrs`. O ZIP não contém metadados Git e não cria a branch remotamente.
