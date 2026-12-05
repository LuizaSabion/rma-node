import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { TransferirTecnicoCommand } from './transferir-tecnico.command';
import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PerfilUsuario } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';

@CommandHandler(TransferirTecnicoCommand)
export class TransferirTecnicoHandler implements ICommandHandler<TransferirTecnicoCommand, string> {
  constructor(private readonly prisma: PrismaService) {}

  // ETAPA 3 - Apenas admin transfere; justificativa e registro sao obrigatorios.
  async execute(command: TransferirTecnicoCommand): Promise<string> {
    const { id, tecnicoId, justificativa, autor } = command;
    if (autor.perfil !== PerfilUsuario.ADMINISTRADOR) throw new ForbiddenException('Somente o administrador pode transferir.');
    if (!justificativa?.trim() || justificativa.trim().length < 10) throw new BadRequestException('Informe uma justificativa de 10 caracteres ou mais.');
    const tecnico = await this.prisma.usuario.findUnique({ where: { id: tecnicoId } });
    if (!tecnico || tecnico.perfil !== PerfilUsuario.TECNICO || !tecnico.ativo) throw new BadRequestException('Técnico de destino inválido ou inativo.');
    await this.prisma.$transaction(async (tx) => {
      const atual = await tx.sinistro.findUnique({ where: { id }, select: { tecnicoResponsavelId: true, status: true } });
      if (!atual) throw new NotFoundException('Sinistro não encontrado.');
      if (!atual.tecnicoResponsavelId) throw new BadRequestException('Sinistro sem técnico: faça a atribuição inicial.');
      if (!['EM_LABORATORIO','EM_REPARO'].includes(atual.status)) throw new BadRequestException('Transferência permitida somente durante atendimento técnico.');
      if (atual.tecnicoResponsavelId === tecnicoId) throw new BadRequestException('O técnico selecionado já é o responsável.');
      const alterado = await tx.sinistro.updateMany({ where: { id, tecnicoResponsavelId: atual.tecnicoResponsavelId }, data: { tecnicoResponsavelId: tecnicoId } });
      if (!alterado.count) throw new ConflictException('O responsável mudou. Atualize a página.');
      await tx.movimentacaoTecnico.create({ data: { sinistroId: id,
        responsavelAnteriorId: atual.tecnicoResponsavelId,
        responsavelNovoId: tecnicoId, autorId: autor.id,
        justificativa: justificativa.trim() } });
    });
    return id;
  }
}
