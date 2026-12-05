import { QueryBus } from '@nestjs/cqrs';
import { ListarSinistrosResumoQuery } from '../queries/listar-sinistros-resumo.query';
import { SinistroSummaryDto } from '../dtos/sinistro-read.dto';
import { Controller, Get, Query } from '@nestjs/common';

@Controller('sinistro')
export class FindAllSinistroController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  async findAllSinistros(@Query('status') status?: string): Promise<SinistroSummaryDto[]> {
    return await this.queryBus.execute(new ListarSinistrosResumoQuery(status));
  }
}
