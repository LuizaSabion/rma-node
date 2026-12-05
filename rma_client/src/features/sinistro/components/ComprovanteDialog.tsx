'use client';

import { buscarSinistroPorId } from '../api/fetch.sinistros';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { anexarComprovante, conferirGarantia } from '../api/sinistro.actions';
import { SinistroActionDialogProps } from '../type/sinistro.type';

// ETAPA 2 - A tela distingue anexar de conferir, como definimos no fluxo de garantia.
export function ComprovanteDialog({ isOpen, onOpenChange, sinistro, onFeedback }: SinistroActionDialogProps) {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [urlPrevia, setUrlPrevia] = useState<string | null>(null);
  const [dataCompra, setDataCompra] = useState('');
  const [numeroDocumento, setNumeroDocumento] = useState('');
  const [anexado, setAnexado] = useState(false);
  const [conferido, setConferido] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  // ETAPA 2 - Previa local da nota antes de confirma-la; URL liberada ao fechar/trocar arquivo.
  useEffect(() => {
    if (!arquivo) { setUrlPrevia(null); return; }
    const url = URL.createObjectURL(arquivo);
    setUrlPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [arquivo]);

  useEffect(() => {
    if (!isOpen) return;
    setArquivo(null);
    setDataCompra(sinistro?.dataCompra?.slice(0, 10) ?? '');
    setNumeroDocumento('');
    setAnexado(Boolean(sinistro?.comprovanteAnexado));
    setConferido(Boolean(sinistro?.comprovanteConferidoEm));
  }, [isOpen, sinistro]);

  if (!sinistro) return null;

  const enviarArquivo = async () => {
    if (!arquivo || !dataCompra) {
      onFeedback({ type: 'error', message: 'Escolha um arquivo e informe a data da compra.' });
      return;
    }
    const form = new FormData();
    form.append('arquivo', arquivo);
    form.append('dataCompra', dataCompra);
    form.append('numeroDocumento', numeroDocumento);
    setEnviando(true);
    try {
      const resposta = await anexarComprovante(sinistro.id, form);
      if (resposta.success) setAnexado(true);
      onFeedback({ type: resposta.success ? 'success' : 'error', message: resposta.message ?? '' });
    } finally { setEnviando(false); }
  };

  const confirmar = async () => {
    if (!window.confirm('Voce conferiu a foto/PDF, a data da compra e o tipo de aparelho?')) return;
    setConfirmando(true);
    try {
      const resposta = await conferirGarantia(sinistro.id);
      if (resposta.success) {
        setConferido(true);
        onOpenChange(false);
      }
      const atual = resposta.success && resposta.data ? await buscarSinistroPorId(resposta.data).catch(() => null) : null;
      onFeedback({
        type: resposta.success ? 'success' : 'error',
        message: resposta.success && atual?.status === 'REPROVADO'
          ? (atual.motivoReprovacao ?? 'Garantia vencida: pedido reprovado.')
          : (resposta.success && !atual ? 'Garantia conferida. Atualize a página para verificar o resultado.' : resposta.message ?? ''),
      });
    } finally { setConfirmando(false); }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[620px]">
        <DialogHeader>
          <DialogTitle>Comprovante da garantia</DialogTitle>
          <DialogDescription>RMA #{sinistro.id.slice(0, 8).toUpperCase()} — anexe a foto ou PDF e confirme a conferencia.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Aparelho: <strong>{sinistro.dispositivo}</strong>. O calculo usa a categoria cadastrada no pedido.
          </p>
          {anexado && <p className="rounded-md bg-muted p-2 text-sm">Comprovante anexado: {sinistro.comprovanteNome ?? 'arquivo recebido nesta sessao'}</p>}
          {!conferido && (
            <>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Data da compra (no documento)</span>
                <Input type="date" value={dataCompra} onChange={(event) => { setDataCompra(event.target.value); setAnexado(false); }} />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Numero da NF (opcional para comprovante equivalente)</span>
                <Input value={numeroDocumento} maxLength={60} onChange={(event) => { setNumeroDocumento(event.target.value); setAnexado(false); }} />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Arquivo JPG, PNG ou PDF (ate 5 MB)</span>
                <Input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={(event) => { setArquivo(event.target.files?.[0] ?? null); setAnexado(false); }} />
              </label>
              {urlPrevia && (
                <a href={urlPrevia} target="_blank" rel="noopener noreferrer" className="text-sm font-medium underline">
                  Visualizar arquivo escolhido antes de confirmar
                </a>
              )}
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={enviarArquivo} disabled={enviando || confirmando}>
                  {enviando ? 'Anexando...' : 'Anexar comprovante'}
                </Button>
                <Button type="button" variant="secondary" onClick={confirmar} disabled={!anexado || enviando || confirmando}>
                  {confirmando ? 'Conferindo...' : 'Confirmar conferência e calcular garantia'}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Verifique o arquivo original ou a prévia local. A consulta posterior do documento pelo sistema depende da próxima etapa de RBAC.</p>
            </>
          )}
          {conferido && <p className="text-sm">Este comprovante ja foi conferido.</p>}
        </div>
        <DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Fechar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
