import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { CreateMovimientoDto } from './dto/create-movimiento.dto.js';
import { QueryMovimientoDto } from './dto/query-movimiento.dto.js';
import { MovimientosService } from './movimientos.service.js';
@ApiTags('Movimientos')
@ApiBearerAuth()
@Controller('movimientos')
export class MovimientosController {
  constructor(private readonly movimientosService: MovimientosService) {}
  @Post()
  @ApiOperation({ summary: 'Registrar entrada o salida de inventario' })
  create(
    @Body() dto: CreateMovimientoDto,
    @CurrentUser() user?: { id: number },
  ) {
    return this.movimientosService.create(dto, user?.id);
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
