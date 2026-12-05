import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PrismaService } from '../../../database/prisma.service';
import { SinistroSummaryDto } from '../dtos/sinistro-read.dto';
import { ListarSinistrosResumoQuery } from './listar-sinistros-resumo.query';
import { projetarSinistro } from './sinistro-projection';
import { comprovanteResumoSelect } from '../infrastructure/mappers/sinistro.mappers';
import { RegraNegocioError } from '../../../shared/domain/errors/domain.errors';
import { SinistroStatusEnum } from '../domain/value-objects/status.value.object';
@QueryHandler(ListarSinistrosResumoQuery)
export class ListarSinistrosResumoHandler implements IQueryHandler<ListarSinistrosResumoQuery, SinistroSummaryDto[]> {
  constructor(private readonly prisma: PrismaService) {}
  async execute(query: ListarSinistrosResumoQuery): Promise<SinistroSummaryDto[]> {
    const filtro = query.status?.trim().toUpperCase() as SinistroStatusEnum | undefined;
    if (query.status && (!filtro || !Object.values(SinistroStatusEnum).includes(filtro))) throw new RegraNegocioError('Status inválido.');
    const registros = await this.prisma.sinistro.findMany({ where: filtro ? { status: filtro } : {}, include: { comprovante: { select: comprovanteResumoSelect }, tecnicoResponsavel: { select: { nome: true } } }, orderBy: [{ severidade: 'asc' }, { createdAt: 'asc' }] });
    return registros.map(projetarSinistro);
  }
}
