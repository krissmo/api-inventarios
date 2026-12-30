import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductoDto } from './dto/create-producto.dto.js';
import { QueryProductoDto } from './dto/query-producto.dto.js';
import { UpdateProductoDto } from './dto/update-producto.dto.js';

@Injectable()
export class ProductosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProductoDto) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id: dto.categoriaId },
    });
    if (!categoria) {
      throw new BadRequestException(
        `La categoría con id ${dto.categoriaId} no existe`,
      );
    }

    const { stockInicial, ...rest } = dto;
    return this.prisma.producto.create({
      data: {
        ...rest,
        stockActual: stockInicial ?? 0,
      },
      include: {
        categoria: {
          select: { id: true, nombre: true },
        },
      },
    });
  }

  async findAll(query: QueryProductoDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductoWhereInput = {};

    if (query.categoriaId !== undefined) {
      where.categoriaId = query.categoriaId;
    }

    if (query.soloActivos !== undefined) {
      where.activo = query.soloActivos;
    }

    if (query.buscar) {
      where.OR = [
        { nombre: { contains: query.buscar, mode: 'insensitive' } },
        { sku: { contains: query.buscar, mode: 'insensitive' } },
      ];
    }

    if (query.bajoStock) {
      const todos = await this.prisma.producto.findMany({
        where,
        include: {
          categoria: { select: { id: true, nombre: true } },
        },
        orderBy: { id: 'asc' },
      });
      const filtrados = todos.filter((p) => p.stockActual <= p.stockMinimo);
      const total = filtrados.length;
      const data = filtrados.slice(skip, skip + limit);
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

    const [total, data] = await Promise.all([
      this.prisma.producto.count({ where }),
      this.prisma.producto.findMany({
        where,
        include: {
          categoria: { select: { id: true, nombre: true } },
        },
        orderBy: { id: 'asc' },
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
    return this.prisma.producto.findUniqueOrThrow({
      where: { id },
      include: {
        categoria: { select: { id: true, nombre: true } },
      },
    });
  }

  async update(id: number, dto: UpdateProductoDto) {
    if (dto.categoriaId !== undefined) {
      const categoria = await this.prisma.categoria.findUnique({
        where: { id: dto.categoriaId },
      });
      if (!categoria) {
        throw new BadRequestException(
          `La categoría con id ${dto.categoriaId} no existe`,
        );
      }
    }

    return this.prisma.producto.update({
      where: { id },
      data: dto,
      include: {
        categoria: { select: { id: true, nombre: true } },
      },
    });
  }

  remove(id: number) {
    return this.prisma.producto.delete({
      where: { id },
    });
  }
}
