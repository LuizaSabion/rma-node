import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PrismaService } from '../../../database/prisma.service';
import { SinistroReadDto } from '../dtos/sinistro-read.dto';
import { BuscarSinistroPorIdQuery } from './buscar-sinistro-por-id.query';
import { projetarSinistro } from './sinistro-projection';
import { comprovanteResumoSelect } from '../infrastructure/mappers/sinistro.mappers';
import { NaoEncontradoError } from '../../../shared/domain/errors/domain.errors';

@QueryHandler(BuscarSinistroPorIdQuery)
export class BuscarSinistroPorIdHandler implements IQueryHandler<BuscarSinistroPorIdQuery, SinistroReadDto> {
  constructor(private readonly prisma: PrismaService) {}
  async execute(query: BuscarSinistroPorIdQuery): Promise<SinistroReadDto> {
    const registro = await this.prisma.sinistro.findUnique({ where: { id: query.id }, include: { comprovante: { select: comprovanteResumoSelect }, tecnicoResponsavel: { select: { nome: true } } } });
    if (!registro) throw new NaoEncontradoError('Sinistro não encontrado.');
    return projetarSinistro(registro);
  }
}
