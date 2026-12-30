import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateMovimientoDto } from './dto/create-movimiento.dto.js';
import { QueryMovimientoDto } from './dto/query-movimiento.dto.js';
import { MovimientosService } from './movimientos.service.js';

@ApiTags('Movimientos')
@Controller('movimientos')
export class MovimientosController {
  constructor(private readonly movimientosService: MovimientosService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar entrada o salida de inventario' })
  create(@Body() dto: CreateMovimientoDto) {
    return this.movimientosService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar historial de movimientos con filtros' })
  findAll(@Query() query: QueryMovimientoDto) {
    return this.movimientosService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de un movimiento por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.movimientosService.findOne(id);
  }
}
