/**
 * Users REST controller for /users/me profile, soft delete, and FCM device tokens.
 */
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RoleName, type JwtPayload } from '@booking-platform/types';
import {
  registerDeviceTokenSchema,
  updateProfileSchema,
  type RegisterDeviceTokenInput,
  type UpdateProfileInput,
} from '@booking-platform/validation';
import { CurrentUser, Roles } from '@/common/decorators';
import { ZodValidationPipe } from '@/common/pipes';
import { RegisterDeviceTokenDto, UpdateProfileDto } from '../dto';
import { UsersService } from '../services';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all active users (Admin only)' })
  @ApiResponse({ status: 200 })
  listUsers() {
    return this.usersService.listUsers();
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile, roles, and vendor status' })
  @ApiResponse({ status: 200 })
  getMe(@CurrentUser() user: JwtPayload) {
    return this.usersService.getMe(user.sub);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiBody({ type: UpdateProfileDto })
  @ApiResponse({ status: 200 })
  updateMe(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: UpdateProfileInput,
  ) {
    return this.usersService.updateMe(user.sub, body);
  }

  @Delete('me')
  @ApiOperation({ summary: 'Soft delete current user account and revoke all refresh tokens' })
  @ApiResponse({ status: 200 })
  deleteMe(@CurrentUser() user: JwtPayload) {
    return this.usersService.softDeleteMe(user.sub);
  }

  @Post('me/device-tokens')
  @ApiOperation({ summary: 'Register or refresh an FCM device token' })
  @ApiBody({ type: RegisterDeviceTokenDto })
  @ApiResponse({ status: 201 })
  registerDeviceToken(
    @CurrentUser() user: JwtPayload,
    @Body(new ZodValidationPipe(registerDeviceTokenSchema)) body: RegisterDeviceTokenInput,
  ) {
    return this.usersService.registerDeviceToken(user.sub, body);
  }

  @Delete('me/device-tokens/:id')
  @ApiOperation({ summary: 'Remove an FCM device token' })
  @ApiResponse({ status: 200 })
  deleteDeviceToken(
    @CurrentUser() user: JwtPayload,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.usersService.deleteDeviceToken(user.sub, id);
  }
}

