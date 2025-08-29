import 'dotenv/config';
console.log('🔍 DATABASE_URL:', process.env.DATABASE_URL);
import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: "postgresql://postgres:12345678@localhost:5432/nextjs-blog",
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : false,
});
