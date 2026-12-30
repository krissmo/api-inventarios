import {
  ConflictException,
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Rol } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    const adminEmail =
      this.configService.get<string>('ADMIN_EMAIL') ?? 'admin@inventarios.com';
    const adminPassword =
      this.configService.get<string>('ADMIN_PASSWORD') ?? 'Admin1234!';
    const adminNombre =
      this.configService.get<string>('ADMIN_NOMBRE') ??
      'Administrador Principal';

    const existente = await this.prisma.usuario.findUnique({
      where: { email: adminEmail },
    });

    if (!existente) {
      const hash = await bcrypt.hash(adminPassword, 10);
      await this.prisma.usuario.create({
        data: {
          email: adminEmail,
          password: hash,
          nombre: adminNombre,
          rol: Rol.ADMIN,
        },
      });
      this.logger.log(`Usuario ADMIN inicial creado: ${adminEmail}`);
    }
  }

  async register(dto: RegisterDto) {
    const existente = await this.prisma.usuario.findUnique({
      where: { email: dto.email },
    });
    if (existente) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const usuario = await this.prisma.usuario.create({
      data: {
        email: dto.email,
        password: passwordHash,
        nombre: dto.nombre,
        rol: Rol.BODEGUERO,
      },
      select: {
        id: true,
        email: true,
        nombre: true,
        rol: true,
        activo: true,
        creadoEn: true,
      },
    });

    const accessToken = await this.generarToken(
      usuario.id,
      usuario.email,
      usuario.rol,
    );

    return {
      accessToken,
      usuario,
    };
  }

  async login(dto: LoginDto) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { email: dto.email },
    });

    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordValida = await bcrypt.compare(dto.password, usuario.password);
    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const accessToken = await this.generarToken(
      usuario.id,
      usuario.email,
      usuario.rol,
    );

    const { password: _password, ...usuarioSinPassword } = usuario;

    return {
      accessToken,
      usuario: usuarioSinPassword,
    };
  }

  async me(usuarioId: number) {
    return this.prisma.usuario.findUniqueOrThrow({
      where: { id: usuarioId },
      select: {
        id: true,
        email: true,
        nombre: true,
        rol: true,
        activo: true,
        creadoEn: true,
      },
    });
  }

  private generarToken(sub: number, email: string, rol: Rol) {
    return this.jwtService.signAsync({ sub, email, rol });
  }
}
