import { Module } from '@nestjs/common';
import { MovimientosModule } from '../movimientos/movimientos.module.js';
import { ProductosController } from './productos.controller.js';
import { ProductosService } from './productos.service.js';
@Module({
  imports: [MovimientosModule],
  controllers: [ProductosController],
  providers: [ProductosService],
  exports: [ProductosService],
})
export class ProductosModule {}
