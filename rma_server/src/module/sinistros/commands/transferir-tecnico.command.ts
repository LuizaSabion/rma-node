import { UsuarioAutenticado } from '../../auth/auth.roles';

export class TransferirTecnicoCommand {
  constructor(public readonly id: string, public readonly tecnicoId: string, public readonly justificativa: string, public readonly autor: UsuarioAutenticado) {}
}
