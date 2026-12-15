import { PartialType } from '@nestjs/mapped-types';
import { RegisterDto } from '../../auth/dto/register.dto.js';

export class UpdateUserDto extends PartialType(RegisterDto) {}