/**
 * Auth feature module: mobile OTP login, token rotation, and admin login.
 */
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './controllers';
import {
  AuthService,
  ConsoleSmsProvider,
  Msg91SmsProvider,
  SMS_PROVIDER,
  TokenService,
} from './services';

@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokenService,
    ConsoleSmsProvider,
    Msg91SmsProvider,
    {
      provide: SMS_PROVIDER,
      inject: [ConfigService, ConsoleSmsProvider, Msg91SmsProvider],
      useFactory: (
        configService: ConfigService,
        consoleProvider: ConsoleSmsProvider,
        msg91Provider: Msg91SmsProvider,
      ) => {
        const provider = configService.get<string>('SMS_PROVIDER');
        return provider === 'msg91' ? msg91Provider : consoleProvider;
      },
    },
  ],
  exports: [AuthService, TokenService, JwtModule],
})
export class AuthModule {}
