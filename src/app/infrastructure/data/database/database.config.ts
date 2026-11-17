import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DbConnectionName } from './database.constants';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions.js';

const commonConfig = (config: ConfigService) => ({
  type: 'postgres' as const,
  host: config.getOrThrow<string>('DB_HOST'),
  port: Number(config.getOrThrow('DB_PORT')),
  database: config.getOrThrow<string>('DB_NAME'),
  synchronize: false,
});

const nestCommonConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  ...commonConfig(config),
  autoLoadEntities: true,
});

const credentials = (
  config: ConfigService,
  userKey: string,
  passwordKey: string,
) => ({
  username: config.getOrThrow<string>(userKey),
  password: config.getOrThrow<string>(passwordKey),
});

export const editorConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  ...nestCommonConfig(config),
  name: DbConnectionName.EDITOR,
  ...credentials(config, 'DB_EDITOR', 'DB_EDITOR_PASSWORD'),
});

export const readerConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  ...nestCommonConfig(config),
  name: DbConnectionName.READER,
  ...credentials(config, 'DB_READER', 'DB_READER_PASSWORD'),
});

export const migrationConfig = (
  config: ConfigService,
): PostgresConnectionOptions => ({
  ...commonConfig(config),
  schema: 'public',
  ...credentials(config, 'DB_OWNER', 'DB_OWNER_PASSWORD'),
  entities: [
    'src/**/*.orm-entity.ts',
    // 'dist/**/*.orm-entity.js'
  ],
  migrations: [
    'src/**/migrations/*.ts',
    // 'dist/**/migrations/*.js'
  ],
});
