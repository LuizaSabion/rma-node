import { Perfis } from '../../auth/auth.roles';import { CommandBus } from '@nestjs/cqrs';
import { ExcluirSinistroCommand } from '../commands/excluir-sinistro.command';
import { Controller, Delete, HttpCode, Param } from '@nestjs/common';
// ETAPA 3 - Bloqueio RBAC no backend, nunca apenas no botao da tela.
import { PerfilUsuario } from '@prisma/client';


@Perfis(PerfilUsuario.ATENDENTE)
@Controller('sinistro')
export class DeleteSinistroController {
  constructor(private readonly commandBus: CommandBus) {}

  @Delete(':id')
  @HttpCode(204)
  async deleteSinistro(@Param('id') id: string): Promise<void> {
    await this.commandBus.execute(new ExcluirSinistroCommand(id));
  }
}
