import { UsuarioAutenticado } from '../../auth/auth.roles';

export class AtribuirTecnicoCommand {
  constructor(public readonly id: string, public readonly tecnicoId: string, public readonly autor: UsuarioAutenticado) {}
}
