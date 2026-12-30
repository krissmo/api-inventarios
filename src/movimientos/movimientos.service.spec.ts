import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { TipoMovimiento } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { MovimientosService } from './movimientos.service.js';

describe('MovimientosService', () => {
  let service: MovimientosService;
  let txMock: {
    producto: {
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      updateMany: ReturnType<typeof vi.fn>;
    };
    movimiento: {
      create: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    txMock = {
      producto: {
        findUnique: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
      },
      movimiento: {
        create: vi.fn(),
      },
    };

    const prismaMock = {
      $transaction: vi.fn((cb: (tx: typeof txMock) => unknown) => cb(txMock)),
    } as unknown as PrismaService;

    service = new MovimientosService(prismaMock);
  });

  it('debe lanzar NotFoundException si el producto no existe', async () => {
    txMock.producto.findUnique.mockResolvedValue(null);

    await expect(
      service.create({
        productoId: 999,
        tipo: TipoMovimiento.ENTRADA,
        cantidad: 5,
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('debe lanzar BadRequestException si el producto está inactivo', async () => {
    txMock.producto.findUnique.mockResolvedValue({
      id: 1,
      activo: false,
      stockActual: 10,
    });

    await expect(
      service.create({
        productoId: 1,
        tipo: TipoMovimiento.ENTRADA,
        cantidad: 5,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('debe incrementar el stock en una ENTRADA', async () => {
    txMock.producto.findUnique.mockResolvedValue({
      id: 1,
      activo: true,
      stockActual: 10,
    });
    txMock.producto.update.mockResolvedValue({ id: 1, stockActual: 15 });
    txMock.movimiento.create.mockResolvedValue({
      id: 1,
      tipo: TipoMovimiento.ENTRADA,
      cantidad: 5,
    });

    const result = await service.create({
      productoId: 1,
      tipo: TipoMovimiento.ENTRADA,
      cantidad: 5,
    });

    expect(txMock.producto.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { stockActual: { increment: 5 } },
    });
    expect(result.cantidad).toBe(5);
  });

  it('debe lanzar ConflictException si el stock es insuficiente en una SALIDA', async () => {
    txMock.producto.findUnique.mockResolvedValue({
      id: 1,
      activo: true,
      stockActual: 2,
    });
    txMock.producto.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      service.create({
        productoId: 1,
        tipo: TipoMovimiento.SALIDA,
        cantidad: 5,
      }),
    ).rejects.toThrow(ConflictException);
  });
});
