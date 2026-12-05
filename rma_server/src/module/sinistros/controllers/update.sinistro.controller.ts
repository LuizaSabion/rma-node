import { CommandBus } from '@nestjs/cqrs';
import { CorrigirDadosSinistroCommand } from '../commands/corrigir-dados-sinistro.command';
import { Body, Controller, Param, Put } from '@nestjs/common';
// ETAPA 3 - Bloqueio RBAC no backend, nunca apenas no botao da tela.
import { PerfilUsuario } from '@prisma/client';
import { Perfis } from '../../auth/auth.roles';
import { SinistroRequest } from '../dtos/sinistro.dto.request';

@Perfis(PerfilUsuario.ATENDENTE)
@Controller('sinistro')
export class UpdateSinistroController {
  constructor(private readonly commandBus: CommandBus) {}

  @Put(':id')
  async updateSinistro(@Param('id') id: string, @Body() updateRequest: SinistroRequest): Promise<string> {
    return await this.commandBus.execute(new CorrigirDadosSinistroCommand(id, updateRequest));
  }
}
