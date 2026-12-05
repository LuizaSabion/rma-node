import { SinistroComResumoComprovante } from '../infrastructure/mappers/sinistro.mappers';
import { SinistroReadDto } from '../dtos/sinistro-read.dto';
import { TipoDefeitoEnum } from '../domain/value-objects/tipo-defeito.value.object';
import { SinistroStatusEnum } from '../domain/value-objects/status.value.object';
import { NivelSeveridade } from '../domain/value-objects/severidade.value.object';
const nomes = { TELA: 'Tela / display', BATERIA: 'Bateria', PLACA: 'Placa-mãe', CONECTOR: 'Conector / porta de carga', SOFTWARE: 'Software / firmware' };
export function projetarSinistro(raw: SinistroComResumoComprovante): SinistroReadDto {
  return { id: raw.id, cliente: raw.cliente, dispositivo: raw.dispositivo,
    tipoDispositivo: raw.tipoDispositivo, motivoReprovacao: raw.motivoReprovacao,
    numeroSerie: raw.numeroSerie, tipoDefeito: raw.tipoDefeito as TipoDefeitoEnum,
    tipoDefeitoNome: nomes[raw.tipoDefeito], descricaoDefeito: raw.descricaoDefeito,
    severidade: raw.severidade as NivelSeveridade, status: raw.status as SinistroStatusEnum,
    tecnicoResponsavelId: raw.tecnicoResponsavelId, tecnicoResponsavelNome: raw.tecnicoResponsavel?.nome ?? null,
    comprovanteAnexado: Boolean(raw.comprovante), comprovanteNome: raw.comprovante?.nomeArquivo ?? null,
    comprovanteConferidoEm: raw.comprovante?.confirmadoEm ?? null, dataCompra: raw.comprovante?.dataCompra ?? null,
    dataVencimento: raw.comprovante?.dataVencimento ?? null, prazoGarantiaMeses: raw.comprovante?.prazoGarantiaMeses ?? null,
    laudo: raw.laudo ?? '', createdAt: raw.createdAt, updateAt: raw.updatedAt };
}
