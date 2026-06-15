import { PartialType } from '@nestjs/swagger';
import { CriarPecaDto } from '../criar-peca/criar-peca.dto';

export class AtualizarPecaDto extends PartialType(CriarPecaDto) {}
