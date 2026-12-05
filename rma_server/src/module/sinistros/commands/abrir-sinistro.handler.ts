import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AbrirSinistroCommand } from './abrir-sinistro.command';
import { Inject } from '@nestjs/common';
import { SINISTRO_WRITE_REPOSITORY, SinistroWriteRepository } from '../domain/ports/sinistro.write.repository';
import { SinistroMapper } from '../infrastructure/mappers/sinistro.mappers';

@CommandHandler(AbrirSinistroCommand)
export class AbrirSinistroHandler implements ICommandHandler<AbrirSinistroCommand, string> {
  constructor(
    @Inject(SINISTRO_WRITE_REPOSITORY)
    private readonly repository: SinistroWriteRepository,
  ) {}

  async execute(command: AbrirSinistroCommand): Promise<string> {
    const { sinistro } = command;
    let sinistroEntity = SinistroMapper.toSinistroEntityFromRequest(sinistro);
    sinistroEntity = await this.repository.createSinistro(sinistroEntity);
    return sinistroEntity.props.id;
  }
}
