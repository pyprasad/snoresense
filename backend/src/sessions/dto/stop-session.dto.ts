import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber } from 'class-validator';

export class StopSessionDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  audioFileUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  audioFileSize?: number;
}
