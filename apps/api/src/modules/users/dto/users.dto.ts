/**
 * Swagger/OpenAPI DTOs for Users endpoints.
 */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Aarav Sharma' })
  fullName?: string;

  @ApiPropertyOptional({ example: 'aarav@example.com', nullable: true })
  email?: string | null;

  @ApiPropertyOptional({ example: 'male', nullable: true })
  gender?: string | null;

  @ApiPropertyOptional({ example: '1995-08-15', nullable: true })
  dob?: string | null;

  @ApiPropertyOptional({ example: 'en' })
  preferredLanguage?: string;

  @ApiPropertyOptional({ example: 'https://example.com/avatar.jpg', nullable: true })
  avatarUrl?: string | null;
}

export class RegisterDeviceTokenDto {
  @ApiProperty({ example: 'fcm-device-token-string' })
  fcmToken!: string;

  @ApiProperty({ enum: ['android', 'ios', 'web'], example: 'android' })
  platform!: 'android' | 'ios' | 'web';
}

