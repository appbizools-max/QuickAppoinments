/**
 * SMS provider abstraction and implementations (ConsoleSmsProvider for dev, Msg91SmsProvider stub).
 */
import { Injectable, Logger } from '@nestjs/common';

export const SMS_PROVIDER = Symbol('SMS_PROVIDER');

export interface SmsProvider {
  sendOtp(phone: string, code: string): Promise<void>;
}

@Injectable()
export class ConsoleSmsProvider implements SmsProvider {
  private readonly logger = new Logger(ConsoleSmsProvider.name);

  async sendOtp(phone: string, code: string): Promise<void> {
    this.logger.log(`[DEV SMS] OTP for ${phone}: ${code}`);
  }
}

@Injectable()
export class Msg91SmsProvider implements SmsProvider {
  private readonly logger = new Logger(Msg91SmsProvider.name);

  async sendOtp(phone: string, _code: string): Promise<void> {
    // TODO: Integrate MSG91 Flow API using MSG91_AUTH_KEY and MSG91_TEMPLATE_ID.
    this.logger.warn(`Msg91SmsProvider stub invoked for ${phone}; SMS not sent.`);
  }
}

