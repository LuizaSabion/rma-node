import { SinistroRequest } from '../dtos/sinistro.dto.request';

export class AbrirSinistroCommand {
  constructor(public readonly sinistro: SinistroRequest) {}
}
