import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { EmitirLaudoCommand } from './emitir-laudo.command';
import { ForbiddenException, Inject } from '@nestjs/common';
import { NaoEncontradoError } from '../../../shared/domain/errors/domain.errors';
import { SINISTRO_READ_REPOSITORY, SinistroReadRepository } from '../domain/ports/sinistro.read.repository';
import { SINISTRO_WRITE_REPOSITORY, SinistroWriteRepository } from '../domain/ports/sinistro.write.repository';

@CommandHandler(EmitirLaudoCommand)
export class EmitirLaudoHandler implements ICommandHandler<EmitirLaudoCommand, string> {
  constructor(
    @Inject(SINISTRO_READ_REPOSITORY)
    private readonly readRepository: SinistroReadRepository,
    @Inject(SINISTRO_WRITE_REPOSITORY)
    private readonly writeRepository: SinistroWriteRepository,
  ) {}

  async execute(command: EmitirLaudoCommand): Promise<string> {
    const { id, laudo, usuarioId } = command;
    const sinistroEntity = await this.readRepository.findSinistroById(id);
    if (!sinistroEntity) {
      throw new NaoEncontradoError('Sinistro não encontrado.');
    }
    // ETAPA 3 - Conferencia no Application, alem do RBAC do controller.
    // O tecnico so pode agir sobre o sinistro que ele mesmo assumiu.
    if (sinistroEntity.props.tecnicoResponsavelId !== usuarioId) {
      throw new ForbiddenException('Somente o técnico responsável pode realizar esta ação.');
    }

    const reparos = await this.readRepository.countReparos(sinistroEntity.props.numeroSerie.value);
    sinistroEntity.emitirLaudo(laudo.decisao, laudo.laudo, reparos);

    const atualizado = await this.writeRepository.updateSinistroComoTecnico(id, sinistroEntity, usuarioId);
    return atualizado.props.id;
  }
}
