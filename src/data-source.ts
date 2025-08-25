// src/data-source.ts
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { Provider } from './providers/providers.entity'; // adjust path
import { NluIntent } from './nlu/entities/intent.entity';
import { NluPattern } from './nlu/entities/pattern.entity';
import { NluResponse } from './nlu/entities/response.entity';

const ds = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: +(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [Provider, NluIntent, NluPattern, NluResponse],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
});

export default ds;
