import { CommandBus } from '@nestjs/cqrs';
import { AbrirSinistroCommand } from '../commands/abrir-sinistro.command';
import { Body, Controller, Post } from '@nestjs/common';
// ETAPA 3 - Bloqueio RBAC no backend, nunca apenas no botao da tela.
import { PerfilUsuario } from '@prisma/client';
import { Perfis } from '../../auth/auth.roles';
import { SinistroRequest } from '../dtos/sinistro.dto.request';

@Perfis(PerfilUsuario.ATENDENTE)
@Controller('sinistro')
export class CreateSinistroController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  async createSinistro(@Body() createRequest: SinistroRequest): Promise<string> {
    return await this.commandBus.execute(new AbrirSinistroCommand(createRequest));
  }
}
