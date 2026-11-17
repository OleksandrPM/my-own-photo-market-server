import 'dotenv/config';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { migrationConfig } from './database.config';

console.log('Loading DataSource...');

const config = new ConfigService();

console.log(config.get('DB_HOST'), config.get('DB_NAME'));

export default new DataSource(migrationConfig(config));
