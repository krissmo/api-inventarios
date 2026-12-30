import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TipoMovimiento } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateMovimientoDto } from './dto/create-movimiento.dto.js';
import { QueryMovimientoDto } from './dto/query-movimiento.dto.js';
@Injectable()
export class MovimientosService {
  constructor(private readonly prisma: PrismaService) {}
  async create(dto: CreateMovimientoDto, usuarioId?: number) {
    return this.prisma.$transaction(async (tx) => {
      const producto = await tx.producto.findUnique({
        where: { id: dto.productoId },
      });
      if (!producto) {
        throw new NotFoundException(
          `El producto con id ${dto.productoId} no existe`,
        );
      }
      if (!producto.activo) {
        throw new BadRequestException(
          'No se pueden registrar movimientos en un producto inactivo',
        );
      }
      if (dto.tipo === TipoMovimiento.ENTRADA) {
        await tx.producto.update({
          where: { id: dto.productoId },
          data: { stockActual: { increment: dto.cantidad } },
        });
      } else {
        const result = await tx.producto.updateMany({
          where: {
            id: dto.productoId,
            stockActual: { gte: dto.cantidad },
          },
          data: {
            stockActual: { decrement: dto.cantidad },
          },
        });
        if (result.count === 0) {
          throw new ConflictException(
            'Stock insuficiente para realizar la salida',
          );
        }
      }
      return tx.movimiento.create({
        data: {
          productoId: dto.productoId,
          tipo: dto.tipo,
          cantidad: dto.cantidad,
          motivo: dto.motivo,
          usuarioId,
        },
        include: {
          producto: {
            select: {
              id: true,
              sku: true,
              nombre: true,
              stockActual: true,
            },
          },
          usuario: {
            select: {
              id: true,
              nombre: true,
              email: true,
            },
          },
        },
      });
    });
  }
  async findAll(query: QueryMovimientoDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const where: Prisma.MovimientoWhereInput = {};

    if (query.productoId !== undefined) {
      where.productoId = query.productoId;
    }
    if (query.tipo !== undefined) {
      where.tipo = query.tipo;
    }
    if (query.desde || query.hasta) {
      where.creadoEn = {};
      if (query.desde) {
        where.creadoEn.gte = new Date(query.desde);
      }
      if (query.hasta) {
        where.creadoEn.lte = new Date(query.hasta);
      }
    }
    const [total, data] = await Promise.all([
      this.prisma.movimiento.count({ where }),
      this.prisma.movimiento.findMany({
        where,
        include: {
          producto: {
            select: {
              id: true,
              sku: true,
              nombre: true,
            },
          },
          usuario: {
            select: {
              id: true,
              nombre: true,
              email: true,
            },
          },
        },
        orderBy: { creadoEn: 'desc' },
        skip,
        take: limit,
      }),
    ]);
    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }
  findOne(id: number) {
    return this.prisma.movimiento.findUniqueOrThrow({
      where: { id },
      include: {
        producto: {
          select: {
            id: true,
            sku: true,
            nombre: true,
            stockActual: true,
          },
        },
        usuario: {
          select: {
            id: true,
            nombre: true,
            email: true,
          },
        },
      },
    });
  }
  async findByProducto(productoId: number, query: QueryMovimientoDto) {
    const producto = await this.prisma.producto.findUnique({
      where: { id: productoId },
    });
    if (!producto) {
      throw new NotFoundException(`El producto con id ${productoId} no existe`);
    }
    return this.findAll({ ...query, productoId });
  }
}
