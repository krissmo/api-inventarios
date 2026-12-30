import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MovimientosService } from '../movimientos/movimientos.service.js';
import { QueryMovimientoDto } from '../movimientos/dto/query-movimiento.dto.js';
import { CreateProductoDto } from './dto/create-producto.dto.js';
import { QueryProductoDto } from './dto/query-producto.dto.js';
import { UpdateProductoDto } from './dto/update-producto.dto.js';
import { ProductosService } from './productos.service.js';

@ApiTags('Productos')
@Controller('productos')
export class ProductosController {
  constructor(
    private readonly productosService: ProductosService,
    private readonly movimientosService: MovimientosService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo producto' })
  create(@Body() dto: CreateProductoDto) {
    return this.productosService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar productos con paginación y filtros' })
  findAll(@Query() query: QueryProductoDto) {
    return this.productosService.findAll(query);
  }
  @Get(':id')
  @ApiOperation({ summary: 'Obtener un producto por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productosService.findOne(id);
  }
  @Get(':id/movimientos')
  @ApiOperation({ summary: 'Obtener historial de movimientos de un producto' })
  findMovimientos(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: QueryMovimientoDto,
  ) {
    return this.movimientosService.findByProducto(id, query);
  }
  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar datos del producto (sin stockActual)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductoDto,
  ) {
    return this.productosService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un producto' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productosService.remove(id);
  }
}
