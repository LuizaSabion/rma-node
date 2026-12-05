import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConferirGarantiaCommand } from './conferir-garantia.command';
import { Inject } from '@nestjs/common';
import { NaoEncontradoError } from '../../../shared/domain/errors/domain.errors';
import { validarDataCompra } from '../domain/value-objects/garantia.value.object';
import { SINISTRO_READ_REPOSITORY, SinistroReadRepository } from '../domain/ports/sinistro.read.repository';
import { SINISTRO_WRITE_REPOSITORY, SinistroWriteRepository } from '../domain/ports/sinistro.write.repository';


@CommandHandler(ConferirGarantiaCommand)
export class ConferirGarantiaHandler implements ICommandHandler<ConferirGarantiaCommand, string> {
  constructor(
    @Inject(SINISTRO_READ_REPOSITORY) private readonly leitura: SinistroReadRepository,
    @Inject(SINISTRO_WRITE_REPOSITORY) private readonly escrita: SinistroWriteRepository,
  ) {}

  // ETAPA 2 - O backend calcula o prazo apos o atendente conferir os dados.
  async execute(command: ConferirGarantiaCommand): Promise<string> {
    const { id } = command;
    const entidade = await this.leitura.findSinistroById(id);
    if (!entidade) throw new NaoEncontradoError('Sinistro nao encontrado.');
    entidade.conferirGarantia();
    const salvo = await this.escrita.confirmarGarantia(id, entidade);
    return salvo.props.id;
  }
}
