import { Perfis } from '../../auth/auth.roles';
import { CommandBus } from '@nestjs/cqrs';
import { EnviarLaboratorioCommand } from '../commands/enviar-laboratorio.command';
import { Controller, Param, Patch } from '@nestjs/common';
// ETAPA 3 - Bloqueio RBAC no backend, nunca apenas no botao da tela.
import { PerfilUsuario } from '@prisma/client';


@Perfis(PerfilUsuario.ATENDENTE)
@Controller('sinistro')
export class EnviarLaboratorioController {
  constructor(private readonly commandBus: CommandBus) {}

  @Patch(':id/enviar-laboratorio')
  async enviarLaboratorio(@Param('id') id: string): Promise<string> {
    return await this.commandBus.execute(new EnviarLaboratorioCommand(id));
  }
}

