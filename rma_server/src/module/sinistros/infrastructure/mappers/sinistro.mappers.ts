import { Sinistro as PrismaSinistro } from '@prisma/client';
import { SinistroRequest } from '../../dtos/sinistro.dto.request';
import { ComprovanteResumo, SinistroEntity } from '../../domain/entity/sinistro.entity';

// ETAPA 2 - A consulta traz apenas metadados do documento (nunca o arquivo binario).
export type SinistroComResumoComprovante = PrismaSinistro & {
  comprovante?: ComprovanteResumo | null;
  // ETAPA 3 - Nome apresentado ao usuario, sem carregar hashes ou sessoes.
  tecnicoResponsavel?: { nome: string } | null;
};

// ETAPA 2 - Seleciona somente metadados do comprovante, nunca o bytea.
export const comprovanteResumoSelect = {
  nomeArquivo: true,
  dataCompra: true,
  numeroDocumento: true,
  prazoGarantiaMeses: true,
  dataVencimento: true,
  confirmadoEm: true,
} as const;

export class SinistroMapper {
  static toSinistroEntityFromRequest(request: SinistroRequest) {
    return SinistroEntity.createSinistro({
      cliente: request.cliente,
      dispositivo: request.dispositivo,
      tipoDispositivo: request.tipoDispositivo,
      numeroSerie: request.numeroSerie,
      tipoDefeito: request.tipoDefeito,
      descricaoDefeito: request.descricaoDefeito,
      severidade: request.severidade,
    });
  }

  static toSinistroEntityFromSinistroPrisma(raw: SinistroComResumoComprovante) {
    return SinistroEntity.restoreSinistro(
      raw.id,
      raw.cliente,
      raw.dispositivo,
      raw.numeroSerie,
      raw.tipoDefeito,
      raw.descricaoDefeito,
      raw.severidade,
      raw.status,
      raw.laudo,
      raw.createdAt,
      raw.updatedAt,
      raw.tipoDispositivo,
      raw.comprovante ?? null,
      raw.motivoReprovacao,
      raw.tecnicoResponsavelId,
      raw.tecnicoResponsavel?.nome ?? null,
    );
  }

  static toSinistroFromSinistroEntity(sinistroEntity: SinistroEntity) {
    return {
      id: sinistroEntity.props.id,
      cliente: sinistroEntity.props.cliente,
      dispositivo: sinistroEntity.props.dispositivo,
      tipoDispositivo: sinistroEntity.props.tipoDispositivo,
      motivoReprovacao: sinistroEntity.props.motivoReprovacao,
      numeroSerie: sinistroEntity.props.numeroSerie.value,
      tipoDefeito: sinistroEntity.props.tipoDefeito.value,
      descricaoDefeito: sinistroEntity.props.descricaoDefeito,
      severidade: sinistroEntity.props.severidade.value,
      status: sinistroEntity.props.status.value,
      laudo: sinistroEntity.props.laudo ?? null,
    };
  }

}
