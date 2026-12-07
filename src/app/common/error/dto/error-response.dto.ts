import { ApiProperty } from '@nestjs/swagger';
import { ERROR_CATALOG, type AppErrorCode } from '../error.catalog';

export class ErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode!: number;

  @ApiProperty({
    enum: Object.keys(ERROR_CATALOG),
    enumName: 'AppErrorCode',
    example: 'USER_NOT_FOUND',
  })
  code!: AppErrorCode;

  @ApiProperty({ example: 'User not found' })
  message!: string;

  @ApiProperty({ example: '/users/123' })
  path!: string;

  @ApiProperty({ example: '2026-06-22T08:00:00.000Z' })
  timestamp!: string;
}
