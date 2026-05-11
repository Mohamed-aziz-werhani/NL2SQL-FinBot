import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModuleAsyncOptions, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { BudgetEntity } from 'src/models/budget.entity';

export const ConnectionConfiguration: TypeOrmModuleAsyncOptions = {
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: async (): Promise<TypeOrmModuleOptions> => {
        return {
            type: 'mysql',
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT),
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,//
            database: process.env.DB_NAME,
            autoLoadEntities: true, 
             synchronize: true,  // ✅ dev uniquement — crée/met à jour les tables
           // logging: true,      // ✅ voir le SQL généré dans le terminal
        };
    }
}; 