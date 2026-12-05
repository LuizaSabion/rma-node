import { QueryBus } from '@nestjs/cqrs';
import { ConsultarEstatisticasQuery } from '../queries/consultar-estatisticas.query';
import { EstatisticasReadDto } from '../dtos/sinistro-read.dto';
import { Controller, Get } from '@nestjs/common';

@Controller('sinistro')
export class EstatisticasSinistroController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('estatisticas')
  async estatisticas(): Promise<EstatisticasReadDto> {
    return await this.queryBus.execute(new ConsultarEstatisticasQuery());
  }
}
