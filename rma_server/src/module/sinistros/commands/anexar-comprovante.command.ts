export type ArquivoRecebido = { originalname: string; mimetype: string; buffer: Buffer; size: number };

export class AnexarComprovanteCommand {
  constructor(public readonly id: string, public readonly arquivo: ArquivoRecebido | undefined, public readonly dataCompra: string, public readonly numeroDocumento?: string) {}
}
