'use server';

import { Estatisticas, SinistroRead, SinistroSummary } from '../type/sinistro.type';
import { apiAutenticada } from '@/features/auth/api/auth.http';

// ETAPA 3 - Consultas do Next sempre enviam a sessao validada; sem acesso anonimo.
export async function fetchSinistros(): Promise<SinistroSummary[]> {
  const resposta = await apiAutenticada('/sinistro');
  if (!resposta.ok) throw new Error('Falha ao carregar sinistros.');
  return resposta.json() as Promise<SinistroSummary[]>;
}

export async function fetchEstatisticas(): Promise<Estatisticas> {
  const resposta = await apiAutenticada('/sinistro/estatisticas');
  if (!resposta.ok) throw new Error('Falha ao carregar estatísticas.');
  return resposta.json() as Promise<Estatisticas>;
}

export async function buscarSinistroPorId(id: string): Promise<SinistroRead> {
  const resposta = await apiAutenticada(`/sinistro/${encodeURIComponent(id)}`);
  if (!resposta.ok) throw new Error('Falha ao consultar sinistro.');
  return resposta.json() as Promise<SinistroRead>;
}
