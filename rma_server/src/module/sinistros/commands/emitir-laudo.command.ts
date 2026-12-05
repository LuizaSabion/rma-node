import { LaudoRequest } from '../dtos/sinistro.dto.request';

export class EmitirLaudoCommand {
  constructor(public readonly id: string, public readonly laudo: LaudoRequest, public readonly usuarioId: string) {}
}
