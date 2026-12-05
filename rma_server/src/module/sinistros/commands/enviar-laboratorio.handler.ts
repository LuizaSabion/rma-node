import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { EnviarLaboratorioCommand } from './enviar-laboratorio.command';
import { Inject } from '@nestjs/common';
import { NaoEncontradoError } from '../../../shared/domain/errors/domain.errors';
import { SINISTRO_READ_REPOSITORY, SinistroReadRepository } from '../domain/ports/sinistro.read.repository';
import { SINISTRO_WRITE_REPOSITORY, SinistroWriteRepository } from '../domain/ports/sinistro.write.repository';

@CommandHandler(EnviarLaboratorioCommand)
export class EnviarLaboratorioHandler implements ICommandHandler<EnviarLaboratorioCommand, string> {
  constructor(
    @Inject(SINISTRO_READ_REPOSITORY)
    private readonly readRepository: SinistroReadRepository,
    @Inject(SINISTRO_WRITE_REPOSITORY)
    private readonly writeRepository: SinistroWriteRepository,
  ) {}

  async execute(command: EnviarLaboratorioCommand): Promise<string> {
    const { id } = command;
    const sinistroEntity = await this.readRepository.findSinistroById(id);
    if (!sinistroEntity) {
      throw new NaoEncontradoError('Sinistro não encontrado.');
    }

    sinistroEntity.enviarParaLaboratorio();

    const atualizado = await this.writeRepository.updateSinistro(id, sinistroEntity);
    return atualizado.props.id;
  }
}
