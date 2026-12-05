import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PrismaService } from '../../../database/prisma.service';
import { EstatisticasReadDto } from '../dtos/sinistro-read.dto';
import { ConsultarEstatisticasQuery } from './consultar-estatisticas.query';
@QueryHandler(ConsultarEstatisticasQuery)
export class ConsultarEstatisticasHandler implements IQueryHandler<ConsultarEstatisticasQuery, EstatisticasReadDto> {
  constructor(private readonly prisma: PrismaService) {}
  async execute(query: ConsultarEstatisticasQuery): Promise<EstatisticasReadDto> {
    const grupos = await this.prisma.sinistro.groupBy({ by: ['status'], _count: { _all: true } });
    const qtd = (status: string) => grupos.find(g => g.status === status)?._count._all ?? 0;
    return { total: grupos.reduce((s,g) => s + g._count._all, 0), abertos: qtd('ABERTO'), pendentes: qtd('PENDENTE_COMPROVACAO'), laboratorio: qtd('EM_LABORATORIO'), emReparo: qtd('EM_REPARO'), reparados: qtd('REPARADO'), substituidos: qtd('SUBSTITUIDO'), reprovados: qtd('REPROVADO') };
  }
}
