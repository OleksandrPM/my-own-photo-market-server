import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DbConnectionName } from './database.constants';

const commonConfig = (config: ConfigService) => ({
  type: 'postgres' as const,
  host: config.getOrThrow<string>('DB_HOST'),
  port: config.get<number>('DB_PORT', 5432),
  database: config.getOrThrow<string>('DB_NAME'),
  autoLoadEntities: true,
  synchronize: false,
});

export const editorConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  ...commonConfig(config),
  name: DbConnectionName.EDITOR,
  username: config.getOrThrow<string>('DB_EDITOR'),
  password: config.getOrThrow<string>('DB_EDITOR_PASSWORD'),
});

export const readerConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  ...commonConfig(config),
  name: DbConnectionName.READER,
  username: config.getOrThrow<string>('DB_READER'),
  password: config.getOrThrow<string>('DB_READER_PASSWORD'),
});
