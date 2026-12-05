import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AtribuirTecnicoCommand } from './atribuir-tecnico.command';
import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PerfilUsuario } from '@prisma/client';
import { PrismaService } from '../../../database/prisma.service';

@CommandHandler(AtribuirTecnicoCommand)
export class AtribuirTecnicoHandler implements ICommandHandler<AtribuirTecnicoCommand, string> {
  constructor(private readonly prisma: PrismaService) {}

  // ETAPA 3 - Atendente/admin atribui tecnico livre; tecnico so pode assumir a si proprio.
  async execute(command: AtribuirTecnicoCommand): Promise<string> {
    const { id, tecnicoId, autor } = command;
    if (autor.perfil === PerfilUsuario.TECNICO && tecnicoId !== autor.id) {
      throw new ForbiddenException('O técnico só pode assumir sinistros para si.');
    }
    const tecnico = await this.prisma.usuario.findUnique({ where: { id: tecnicoId } });
    if (!tecnico || tecnico.perfil !== PerfilUsuario.TECNICO || !tecnico.ativo) {
      throw new BadRequestException('Selecione um técnico ativo.');
    }
    await this.prisma.$transaction(async (tx) => {
      // ETAPA 3 - A condicao tecnicoResponsavelId:null evita dupla atribuicao simultanea.
      const res = await tx.sinistro.updateMany({ where: { id, tecnicoResponsavelId: null,
        status: { in: ['EM_LABORATORIO'] } }, data: { tecnicoResponsavelId: tecnicoId } });
      if (!res.count) throw new ConflictException('Sinistro indisponível, fora do laboratório ou já atribuído. Atualize a página.');
      await tx.movimentacaoTecnico.create({ data: { sinistroId: id, responsavelAnteriorId: null,
        responsavelNovoId: tecnicoId, autorId: autor.id, justificativa: 'Atribuição inicial' } });
    });
    return id;
  }
}
