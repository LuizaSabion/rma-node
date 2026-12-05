import { CommandBus } from '@nestjs/cqrs';
import { ConferirGarantiaCommand } from '../commands/conferir-garantia.command';
import { AnexarComprovanteCommand, ArquivoRecebido } from '../commands/anexar-comprovante.command';
import { Body, Controller, Param, Patch, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
// ETAPA 3 - Bloqueio RBAC no backend, nunca apenas no botao da tela.
import { PerfilUsuario } from '@prisma/client';
import { Perfis } from '../../auth/auth.roles';
import { FileInterceptor } from '@nestjs/platform-express';

@Perfis(PerfilUsuario.ATENDENTE)
@Controller('sinistro')
export class ComprovanteGarantiaController {
  constructor(private readonly commandBus: CommandBus) {}

  // ETAPA 2 - multipart/form-data: arquivo, dataCompra e numeroDocumento opcional.
  // Arquivo limitado a 5 MB e guardado diretamente no PostgreSQL.
  @Post(':id/comprovante')
  @UseInterceptors(FileInterceptor('arquivo', { limits: { fileSize: 5 * 1024 * 1024 } }))
  anexar(
    @Param('id') id: string,
    @UploadedFile() arquivo: ArquivoRecebido | undefined,
    @Body('dataCompra') dataCompra: string,
    @Body('numeroDocumento') numeroDocumento?: string,
  ): Promise<string> {
    return this.commandBus.execute(new AnexarComprovanteCommand(id, arquivo, dataCompra, numeroDocumento));
  }

  // ETAPA 2 - Acao manual de conferencia; NAO valida automaticamente ao anexar.
  @Patch(':id/conferir-garantia')
  confirmar(@Param('id') id: string): Promise<string> {
    return this.commandBus.execute(new ConferirGarantiaCommand(id));
  }
}
