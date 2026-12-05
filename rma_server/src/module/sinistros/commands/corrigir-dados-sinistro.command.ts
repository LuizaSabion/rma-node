import { SinistroRequest } from '../dtos/sinistro.dto.request';

export class CorrigirDadosSinistroCommand {
  constructor(public readonly id: string, public readonly sinistro: SinistroRequest) {}
}
