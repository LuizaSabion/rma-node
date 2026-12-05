import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConcluirReparoCommand } from './concluir-reparo.command';
import { ForbiddenException, Inject } from '@nestjs/common';
import { NaoEncontradoError } from '../../../shared/domain/errors/domain.errors';
import { SINISTRO_READ_REPOSITORY, SinistroReadRepository } from '../domain/ports/sinistro.read.repository';
import { SINISTRO_WRITE_REPOSITORY, SinistroWriteRepository } from '../domain/ports/sinistro.write.repository';

@CommandHandler(ConcluirReparoCommand)
export class ConcluirReparoHandler implements ICommandHandler<ConcluirReparoCommand, string> {
  constructor(
    @Inject(SINISTRO_READ_REPOSITORY)
    private readonly readRepository: SinistroReadRepository,
    @Inject(SINISTRO_WRITE_REPOSITORY)
    private readonly writeRepository: SinistroWriteRepository,
  ) {}

  async execute(command: ConcluirReparoCommand): Promise<string> {
    const { id, usuarioId } = command;
    const sinistroEntity = await this.readRepository.findSinistroById(id);
    if (!sinistroEntity) {
      throw new NaoEncontradoError('Sinistro não encontrado.');
    }
    // ETAPA 3 - Conferencia no Application, alem do RBAC do controller.
    // O tecnico so pode agir sobre o sinistro que ele mesmo assumiu.
    if (sinistroEntity.props.tecnicoResponsavelId !== usuarioId) {
      throw new ForbiddenException('Somente o técnico responsável pode realizar esta ação.');
    }

    // ETAPA 1 - O Domain valida a transição EM_REPARO -> REPARADO e o laudo.
    sinistroEntity.concluirReparo();
    const atualizado = await this.writeRepository.updateSinistroComoTecnico(id, sinistroEntity, usuarioId);
    return atualizado.props.id;
  }
}
