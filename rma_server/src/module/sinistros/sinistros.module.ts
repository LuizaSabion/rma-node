import { CqrsModule } from '@nestjs/cqrs';
import { AbrirSinistroHandler } from './commands/abrir-sinistro.handler';
import { CorrigirDadosSinistroHandler } from './commands/corrigir-dados-sinistro.handler';
import { ExcluirSinistroHandler } from './commands/excluir-sinistro.handler';
import { EnviarLaboratorioHandler } from './commands/enviar-laboratorio.handler';
import { EmitirLaudoHandler } from './commands/emitir-laudo.handler';
import { ConcluirReparoHandler } from './commands/concluir-reparo.handler';
import { AnexarComprovanteHandler } from './commands/anexar-comprovante.handler';
import { ConferirGarantiaHandler } from './commands/conferir-garantia.handler';
import { AtribuirTecnicoHandler } from './commands/atribuir-tecnico.handler';
import { TransferirTecnicoHandler } from './commands/transferir-tecnico.handler';
import { ListarSinistrosResumoHandler } from './queries/listar-sinistros-resumo.handler';
import { BuscarSinistroPorIdHandler } from './queries/buscar-sinistro-por-id.handler';
import { ConsultarEstatisticasHandler } from './queries/consultar-estatisticas.handler';
import { Module } from '@nestjs/common';
import { PrismaModule } from '../../database/prisma.module';
// ETAPA 2 - Novo caso de uso somente para o comprovante, sem criar modulo extra.
import { ComprovanteGarantiaController } from './controllers/comprovante.garantia.controller';
// ETAPA 3 - Um unico servico de atribuicao, sem duplicar regras em controller.
import { AtribuicaoTecnicoController } from './controllers/atribuicao.tecnico.controller';
import { SINISTRO_READ_REPOSITORY } from './domain/ports/sinistro.read.repository';
import { SINISTRO_WRITE_REPOSITORY } from './domain/ports/sinistro.write.repository';
import { SinistroPrismaReadRepository } from './infrastructure/adapters/sinistro.prisma.read.repository';
import { SinistroPrismaWriteRepository } from './infrastructure/adapters/sinistro.prisma.write.repository';
import { ConcluirReparoController } from './controllers/concluir.reparo.controller';
import { CreateSinistroController } from './controllers/create.sinistro.controller';
import { DeleteSinistroController } from './controllers/delete.sinistro.controller';
import { EmitirLaudoController } from './controllers/emitir.laudo.controller';
import { EnviarLaboratorioController } from './controllers/enviar.laboratorio.controller';
import { EstatisticasSinistroController } from './controllers/estatisticas.sinistro.controller';
import { FindAllSinistroController } from './controllers/findall.sinistro.controller';
import { FindByIdSinistroController } from './controllers/findbyid.sinistro.controller';
import { UpdateSinistroController } from './controllers/update.sinistro.controller';

// estatisticas antes do findById senao da conflito com o :id
const sinistroControllers = [
  FindAllSinistroController,
  EstatisticasSinistroController,
  FindByIdSinistroController,
  CreateSinistroController,
  UpdateSinistroController,
  DeleteSinistroController,
  EnviarLaboratorioController,
  EmitirLaudoController,
  // ETAPA 1 - Rota específica para a conclusão do reparo.
  ConcluirReparoController,
  // ETAPA 2 - Rotas de upload e conferencia humana da garantia.
  ComprovanteGarantiaController,
  AtribuicaoTecnicoController,
];

const sinistroProviders = [
  AbrirSinistroHandler,
  CorrigirDadosSinistroHandler,
  ExcluirSinistroHandler,
  EnviarLaboratorioHandler,
  EmitirLaudoHandler,
  ConcluirReparoHandler,
  AnexarComprovanteHandler,
  ConferirGarantiaHandler,
  AtribuirTecnicoHandler,
  TransferirTecnicoHandler,
  ListarSinistrosResumoHandler,
  BuscarSinistroPorIdHandler,
  ConsultarEstatisticasHandler,
  { provide: SINISTRO_READ_REPOSITORY, useClass: SinistroPrismaReadRepository },
  { provide: SINISTRO_WRITE_REPOSITORY, useClass: SinistroPrismaWriteRepository },
];

@Module({
  imports: [PrismaModule, CqrsModule.forRoot()],
  controllers: [...sinistroControllers],
  providers: [...sinistroProviders],
})
export class SinistroModule {}
