import { SinistroEntity } from '../entity/sinistro.entity';

export const SINISTRO_READ_REPOSITORY = 'SINISTRO_READ_REPOSITORY';

export interface SinistroReadRepository {
  findSinistroById(id: string): Promise<SinistroEntity | null>;
  countReparos(numeroSerie: string): Promise<number>;
}
