import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

type MailOptions = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly isMock: boolean;

  constructor(private readonly config: ConfigService) {
    const host = config.get<string>('SMTP_HOST');
    this.isMock = !host;

    const user = config.get<string>('SMTP_USER');
    const pass = config.get<string>('SMTP_PASS');

    this.transporter = host
      ? nodemailer.createTransport({
          host,
          port: Number(config.get('SMTP_PORT') ?? 587),
          secure: config.get('SMTP_SECURE') === 'true',
          ...(user && pass && { auth: { user, pass } }),
        })
      : nodemailer.createTransport({ jsonTransport: true });
  }

  async send(options: MailOptions) {
    const info = await this.transporter.sendMail({
      from: this.config.get('MAIL_FROM') ?? 'Book Exchange <no-reply@localhost>',
      ...options,
    });
    if (this.isMock) {
      this.logger.log(`[MOCK MAIL] ${info.message}`);
    }
    return info;
  }
}