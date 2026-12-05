import { CommandBus } from '@nestjs/cqrs';
import { EmitirLaudoCommand } from '../commands/emitir-laudo.command';
import { Body, Controller, Param, Patch } from '@nestjs/common';
// ETAPA 3 - Bloqueio RBAC no backend, nunca apenas no botao da tela.
import { PerfilUsuario } from '@prisma/client';
import { Perfis, UsuarioAtual, UsuarioAutenticado } from '../../auth/auth.roles';
import { LaudoRequest } from '../dtos/sinistro.dto.request';

@Perfis(PerfilUsuario.TECNICO)
@Controller('sinistro')
export class EmitirLaudoController {
  constructor(private readonly commandBus: CommandBus) {}

  @Patch(':id/laudo')
  async emitirLaudo(@Param('id') id: string, @Body() laudoRequest: LaudoRequest, @UsuarioAtual() autor: UsuarioAutenticado): Promise<string> {
    return await this.commandBus.execute(new EmitirLaudoCommand(id, laudoRequest, autor.id));
  }
}
