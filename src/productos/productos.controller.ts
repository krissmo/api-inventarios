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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Rol } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { QueryMovimientoDto } from '../movimientos/dto/query-movimiento.dto.js';
import { MovimientosService } from '../movimientos/movimientos.service.js';
import { CreateProductoDto } from './dto/create-producto.dto.js';
import { QueryProductoDto } from './dto/query-producto.dto.js';
import { UpdateProductoDto } from './dto/update-producto.dto.js';
import { ProductosService } from './productos.service.js';
@ApiTags('Productos')
@ApiBearerAuth()
@Controller('productos')
export class ProductosController {
  constructor(
    private readonly productosService: ProductosService,
    private readonly movimientosService: MovimientosService,
  ) {}
  @Post()
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Crear un nuevo producto (solo ADMIN)' })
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
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Actualizar datos del producto (solo ADMIN)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductoDto,
  ) {
    return this.productosService.update(id, dto);
  }
  @Delete(':id')
  @Roles(Rol.ADMIN)
  @ApiOperation({ summary: 'Eliminar un producto (solo ADMIN)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productosService.remove(id);
  }
}
