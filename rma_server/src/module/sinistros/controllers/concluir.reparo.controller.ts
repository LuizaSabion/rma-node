import { CommandBus } from '@nestjs/cqrs';
import { ConcluirReparoCommand } from '../commands/concluir-reparo.command';
import { Controller, Param, Patch } from '@nestjs/common';
// ETAPA 3 - Bloqueio RBAC no backend, nunca apenas no botao da tela.
import { PerfilUsuario } from '@prisma/client';
import { Perfis, UsuarioAtual, UsuarioAutenticado } from '../../auth/auth.roles';

// ETAPA 1 - Endpoint de ação: não recebe um status escolhido livremente.
@Perfis(PerfilUsuario.TECNICO)
@Controller('sinistro')
export class ConcluirReparoController {
  constructor(private readonly commandBus: CommandBus) {}

  @Patch(':id/concluir-reparo')
  async concluirReparo(@Param('id') id: string, @UsuarioAtual() autor: UsuarioAutenticado): Promise<string> {
    return this.commandBus.execute(new ConcluirReparoCommand(id, autor.id));
  }
}
