/**
 * Swagger/OpenAPI DTOs for Auth endpoints.
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OtpRequestDto {
  @ApiProperty({ example: '+919876543210', description: 'Indian mobile number (normalized to E.164 +91)' })
  phone!: string;
}

export class OtpVerifyDto {
  @ApiProperty({ example: '+919876543210' })
  phone!: string;

  @ApiProperty({ example: '123456' })
  code!: string;

  @ApiPropertyOptional({ example: 'iPhone 15 / iOS 18' })
  deviceInfo?: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Opaque 256-bit refresh token' })
  refreshToken!: string;
}

export class AdminLoginDto {
  @ApiProperty({ example: 'superadmin@example.com' })
  email!: string;

  @ApiProperty({ example: 'change-me-super-admin-password', minLength: 12 })
  password!: string;
}

export class OtpRequestResponseDto {
  @ApiProperty({ example: 'OTP sent if the mobile number is valid' })
  message!: string;

  @ApiProperty({ example: 300 })
  expiresInSeconds!: number;

  @ApiProperty({ example: 30 })
  resendCooldownSeconds!: number;
}

export class AuthTokensDto {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty()
  refreshToken!: string;

  @ApiProperty({ example: 900 })
  expiresIn!: number;
}

