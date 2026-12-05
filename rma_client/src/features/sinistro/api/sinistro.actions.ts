'use server';

import { revalidatePath } from 'next/cache';
// ETAPA 3 - Reutilizamos o mesmo transporte autenticado, inclusive nos uploads.
import { apiAutenticada } from '@/features/auth/api/auth.http';
import { LaudoFormData, SinistroFormData } from '../schema/sinistro.schema';
import { ActionState, SinistroCommandResult } from '../type/sinistro.type';

const API_URL = 'http://localhost:8000/v1/sinistro';

async function enviar(url: string, method: string, mensagemOk: string, body?: unknown): Promise<ActionState<SinistroCommandResult>> {
  try {
    const response = await apiAutenticada(url.replace('http://localhost:8000/v1', ''), {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });

    // delete volta 204 sem body
    const data = response.ok ? (response.status === 204 ? undefined : await response.text()) : await response.json();

    if (!response.ok) {
      return {
        success: false,
        state: response.status,
        message: Array.isArray(data?.message) ? data.message.join(', ') : data?.message || 'Erro ao gravar',
      };
    }

    revalidatePath('/sinistro');

    return { success: true, state: response.status, message: mensagemOk, data: data ?? undefined };
  } catch (error: any) {
    console.error('ERRO DETALHADO DO FETCH:', error.cause || error);
    return {
      success: false,
      message: 'falha na conexÃ£o com o servidor',
    };
  }
}

function montarCorpo(sinistro: SinistroFormData) {
  const { severidade, ...resto } = sinistro;
  return severidade ? { ...resto, severidade } : resto;
}

export async function createSinistro(
  prevState: ActionState,
  sinistro: SinistroFormData,
): Promise<ActionState<SinistroCommandResult>> {
  return enviar(API_URL, 'POST', 'Pedido de garantia aberto com sucesso', montarCorpo(sinistro));
}

export async function updateSinistro(
  prevState: ActionState,
  payload: { id: string; sinistro: SinistroFormData },
): Promise<ActionState<SinistroCommandResult>> {
  return enviar(`${API_URL}/${payload.id}`, 'PUT', 'Sinistro alterado com sucesso', montarCorpo(payload.sinistro));
}

export async function deleteSinistro(prevState: ActionState, id: string): Promise<ActionState<SinistroCommandResult>> {
  return enviar(`${API_URL}/${id}`, 'DELETE', 'Sinistro excluÃ­do');
}

export async function enviarLaboratorio(prevState: ActionState, id: string): Promise<ActionState<SinistroCommandResult>> {
  return enviar(`${API_URL}/${id}/enviar-laboratorio`, 'PATCH', 'Aparelho enviado ao laboratÃ³rio');
}

// ETAPA 1 - A conclusÃ£o possui uma aÃ§Ã£o prÃ³pria, sem enviar status arbitrÃ¡rio.
export async function concluirReparo(prevState: ActionState, id: string): Promise<ActionState<SinistroCommandResult>> {
  return enviar(`${API_URL}/${id}/concluir-reparo`, 'PATCH', 'Reparo concluÃ­do com sucesso');
}

export async function emitirLaudo(
  prevState: ActionState,
  payload: { id: string; laudo: LaudoFormData },
): Promise<ActionState<SinistroCommandResult>> {
  return enviar(`${API_URL}/${payload.id}/laudo`, 'PATCH', 'Laudo emitido', payload.laudo);
}

// ETAPA 2 - FormData e enviado SEM Content-Type manual; o fetch monta o boundary.
export async function anexarComprovante(id: string, form: FormData): Promise<ActionState<SinistroCommandResult>> {
  try {
    const resposta = await apiAutenticada(`/sinistro/${id}/comprovante`, { method: 'POST', body: form });
    const dados = resposta.ok ? await resposta.text() : await resposta.json();
    if (!resposta.ok) return { success: false, state: resposta.status, message: dados?.message ?? 'Erro ao anexar comprovante' };
    revalidatePath('/sinistro');
    return { success: true, state: resposta.status, message: 'Comprovante anexado. Confira os dados e confirme a garantia.', data: dados };
  } catch {
    return { success: false, message: 'Nao foi possivel enviar o arquivo ao backend.' };
  }
}

// ETAPA 2 - A conferÃªncia Ã© uma aÃ§Ã£o separada para nÃ£o aprovar NF automaticamente.
export async function conferirGarantia(id: string): Promise<ActionState<SinistroCommandResult>> {
  return enviar(`${API_URL}/${id}/conferir-garantia`, 'PATCH', 'Garantia conferida.');
}

// ETAPA 3 - Atribuicao ou transferencia com checagem RBAC no servidor.
export async function atribuirTecnico(id: string, tecnicoId: string): Promise<ActionState<SinistroCommandResult>> {
  return enviar(`${API_URL}/${id}/atribuir-tecnico`, 'POST', 'ResponsÃ¡vel tÃ©cnico atribuÃ­do.', { tecnicoId });
}

export async function transferirTecnico(id: string, tecnicoId: string, justificativa: string): Promise<ActionState<SinistroCommandResult>> {
  return enviar(`${API_URL}/${id}/transferir-tecnico`, 'POST', 'ResponsÃ¡vel tÃ©cnico transferido.', { tecnicoId, justificativa });
}

