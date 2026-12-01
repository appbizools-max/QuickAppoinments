/**
 * Global JWT authentication guard (deny by default unless @Public()).
 * Verifies mobile tokens with JWT_ACCESS_SECRET and admin tokens with JWT_ADMIN_ACCESS_SECRET,
 * and rejects suspended, deactivated, or soft-deleted users.
 */
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { JwtPayload } from '@booking-platform/types';
import { PrismaService } from '@/database/prisma.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      user?: JwtPayload;
    }>();

    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid authorization header');
    }

    const token = authHeader.slice(7).trim();
    const payload = await this.verifyToken(token);

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { isActive: true, deletedAt: true },
    });

    if (!user || !user.isActive || user.deletedAt !== null) {
      throw new UnauthorizedException('Account is inactive or suspended');
    }

    request.user = payload;
    return true;
  }

  private async verifyToken(token: string): Promise<JwtPayload> {
    const mobileSecret = this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');
    const adminSecret = this.configService.getOrThrow<string>('JWT_ADMIN_ACCESS_SECRET');

    try {
      return await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: mobileSecret,
        audience: 'mobile',
      });
    } catch {
      try {
        return await this.jwtService.verifyAsync<JwtPayload>(token, {
          secret: adminSecret,
          audience: 'admin',
        });
      } catch {
        throw new UnauthorizedException('Invalid or expired access token');
      }
    }
  }
}

