
import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { DatabaseModule } from './database/database.module';
import { ProductosModule } from './productos/productos.module';
import { MascotasModule } from './mascotas/mascotas.module';
import { ClientesModule } from './clientes/clientes.module';
import { VentasModule } from './ventas/ventas.module';
import { AuthModule } from './auth/auth.module';
import { TrabajadoresModule } from './trabajadores/trabajadores.module';
import { FacturasModule } from './facturas/facturas.module';
import { CitasModule } from './citas/citas.module';

@Module({
  imports: [
    DatabaseModule,
    ProductosModule,
    MascotasModule,
    ClientesModule,
    VentasModule,
    AuthModule,
    FacturasModule,
    TrabajadoresModule,
    CitasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
