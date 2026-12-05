import { QueryBus } from '@nestjs/cqrs';
import { BuscarSinistroPorIdQuery } from '../queries/buscar-sinistro-por-id.query';
import { SinistroReadDto } from '../dtos/sinistro-read.dto';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('sinistro')
export class FindByIdSinistroController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get(':id')
  async findSinistroById(@Param('id') id: string): Promise<SinistroReadDto> {
    return await this.queryBus.execute(new BuscarSinistroPorIdQuery(id));
  }
}
