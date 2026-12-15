
import { Global, Module } from '@nestjs/common';
import { createPool } from 'mysql2/promise';

export const MYSQL_POOL = 'MYSQL_POOL';

@Global()
@Module({
  providers: [
    {
      provide: MYSQL_POOL,
      useFactory: async () => {
        const pool = createPool({
          host: process.env.DB_HOST || 'localhost',
          port: Number(process.env.DB_PORT || 3306),
          user: process.env.DB_USER || 'root',
          password: process.env.DB_PASSWORD || '',
          database: process.env.DB_NAME || 'mundipets',
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0,

          // SSL para TiDB Cloud
          ...(process.env.DB_SSL_CA
            ? {
                ssl: {
                  ca: process.env.DB_SSL_CA,
                  rejectUnauthorized: true,
                },
              }
            : {}),
        });

        try {
          const connection = await pool.getConnection();
          connection.release();

          console.log('Base de datos conectada correctamente a MundiPets');

          return pool;
        } catch (error) {
          await pool.end();
          throw error;
        }
      },
    },
  ],
  exports: [MYSQL_POOL],
})
export class DatabaseModule {}