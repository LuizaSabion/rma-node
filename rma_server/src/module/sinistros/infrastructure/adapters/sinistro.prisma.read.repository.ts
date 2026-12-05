import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../database/prisma.service';
import { SinistroEntity } from '../../domain/entity/sinistro.entity';
import { SinistroReadRepository } from '../../domain/ports/sinistro.read.repository';
import { SinistroStatusEnum } from '../../domain/value-objects/status.value.object';
import { SinistroMapper, comprovanteResumoSelect } from '../mappers/sinistro.mappers';

@Injectable()
export class SinistroPrismaReadRepository implements SinistroReadRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findSinistroById(id: string): Promise<SinistroEntity | null> {
    const sinistro = await this.prisma.sinistro.findUnique({ where: { id }, include: { comprovante: { select: comprovanteResumoSelect } } });
    return sinistro ? SinistroMapper.toSinistroEntityFromSinistroPrisma(sinistro) : null;
  }

  countReparos(numeroSerie: string): Promise<number> {
    return this.prisma.sinistro.count({
      where: { numeroSerie, status: SinistroStatusEnum.REPARADO },
    });
  }

}
