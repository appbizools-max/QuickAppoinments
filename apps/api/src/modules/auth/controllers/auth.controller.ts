/**
 * Authentication REST controller for mobile (OTP) and admin (email + password) flows.
 */
import { Body, Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { JwtPayload } from '@booking-platform/types';
import {
  adminLoginSchema,
  otpRequestSchema,
  otpVerifySchema,
  refreshTokenSchema,
  type AdminLoginInput,
  type OtpRequestInput,
  type OtpVerifyInput,
  type RefreshTokenInput,
} from '@booking-platform/validation';
import { CurrentUser, Public } from '@/common/decorators';
import { ZodValidationPipe } from '@/common/pipes';
import {
  AdminLoginDto,
  AuthTokensDto,
  OtpRequestDto,
  OtpRequestResponseDto,
  OtpVerifyDto,
  RefreshTokenDto,
} from '../dto';
import { AuthService } from '../services';

interface RequestWithIp {
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
}

function extractClientIp(req: RequestWithIp): string | undefined {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0]?.trim();
  }
  return req.ip;
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('otp/request')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a 6-digit login OTP for an Indian mobile number' })
  @ApiBody({ type: OtpRequestDto })
  @ApiResponse({ status: 200, type: OtpRequestResponseDto })
  requestOtp(
    @Body(new ZodValidationPipe(otpRequestSchema)) body: OtpRequestInput,
    @Req() req: RequestWithIp,
  ) {
    return this.authService.requestOtp(body.phone, extractClientIp(req), body.mode);
  }

  @Public()
  @Post('otp/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify OTP and receive mobile access/refresh tokens + user profile' })
  @ApiBody({ type: OtpVerifyDto })
  @ApiResponse({ status: 200, description: 'Authenticated successfully' })
  verifyOtp(@Body(new ZodValidationPipe(otpVerifySchema)) body: OtpVerifyInput) {
    return this.authService.verifyOtp(body.phone, body.code, body.deviceInfo);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate mobile refresh token and issue new access token' })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({ status: 200, type: AuthTokensDto })
  refresh(@Body(new ZodValidationPipe(refreshTokenSchema)) body: RefreshTokenInput) {
    return this.authService.refreshMobile(body.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke the current mobile refresh token' })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({ status: 200 })
  logout(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(refreshTokenSchema)) body: RefreshTokenInput,
  ) {
    return this.authService.logout(user.sub, body.refreshToken);
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke all active refresh tokens for the authenticated user' })
  @ApiResponse({ status: 200 })
  logoutAll(@CurrentUser() user: JwtPayload) {
    return this.authService.logoutAll(user.sub);
  }

  @Public()
  @Post('admin/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin login with email and password' })
  @ApiBody({ type: AdminLoginDto })
  @ApiResponse({ status: 200, description: 'Admin authenticated successfully' })
  adminLogin(
    @Body(new ZodValidationPipe(adminLoginSchema)) body: AdminLoginInput,
    @Req() req: RequestWithIp,
  ) {
    return this.authService.adminLogin(body.email, body.password, extractClientIp(req));
  }

  @Public()
  @Post('admin/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate admin refresh token (8-hour session)' })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({ status: 200, type: AuthTokensDto })
  adminRefresh(@Body(new ZodValidationPipe(refreshTokenSchema)) body: RefreshTokenInput) {
    return this.authService.refreshAdmin(body.refreshToken);
  }

  @Post('admin/logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke the current admin refresh token' })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({ status: 200 })
  adminLogout(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(refreshTokenSchema)) body: RefreshTokenInput,
  ) {
    return this.authService.logout(user.sub, body.refreshToken);
  }
}

