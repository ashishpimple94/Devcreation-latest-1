import nodemailer from 'nodemailer';
import { env } from '@/config/env';
import { logger } from '@/utils/logger';

const host = env.SMTP_HOST.trim();
const user = env.SMTP_USER.trim();
// Google displays app passwords in groups separated by spaces.
const pass = host.toLowerCase() === 'smtp.gmail.com'
  ? env.SMTP_PASS.replace(/\s/g, '')
  : env.SMTP_PASS;
const configured = Boolean(host && user && pass);
const primaryPort = env.SMTP_PORT;
const fallbackPort = primaryPort === 465 ? 587 : 465;
const ports = [primaryPort, ...(primaryPort === 465 || primaryPort === 587 ? [fallbackPort] : [])];

function createTransport(port: number) {
  const secure = port === 465 || (port !== 587 && env.SMTP_SECURE);
  return nodemailer.createTransport({
    host, port, secure, requireTLS: !secure,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

let workingPort: number | undefined;
let status: 'not_configured' | 'pending' | 'connected' | 'failed' = configured ? 'pending' : 'not_configured';
let lastErrorCode: string | undefined;

function errorDetails(error: unknown) {
  const err = error as { message?: string; code?: string; responseCode?: number };
  const message = err?.message || String(error);
  return {
    code: err?.code || 'SMTP_ERROR',
    responseCode: err?.responseCode,
    message: pass ? message.split(pass).join('[redacted]') : message,
  };
}

export function getMailerStatus() {
  return { status, port: workingPort, errorCode: lastErrorCode };
}

export async function verifyMailer(): Promise<void> {
  if (!configured) {
    logger.warn('SMTP not configured: set SMTP_HOST, SMTP_USER and SMTP_PASS');
    return;
  }
  for (const port of ports) {
    const transport = createTransport(port);
    try {
      await transport.verify();
      workingPort = port;
      status = 'connected';
      lastErrorCode = undefined;
      logger.info('SMTP authentication successful', { host, port });
      return;
    } catch (error) {
      const details = errorDetails(error);
      lastErrorCode = details.code;
      logger.warn('SMTP verification failed', { host, port, ...details });
      // Invalid credentials will not be fixed by switching ports.
      if (details.code === 'EAUTH') break;
    } finally {
      transport.close();
    }
  }
  status = 'failed';
  workingPort = undefined;
}

export interface MailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
  cid?: string;
}

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
  attachments?: MailAttachment[];
}

export interface SendMailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  code?: string;
  portUsed?: number;
}

export function resolveFromAddress(): string {
  const from = env.EMAIL_FROM.trim();
  // Gmail requires the authenticated address or a configured Gmail alias.
  if (!from || !from.includes('@') || from.includes('.example') || from.includes('localhost')) {
    return `"Dev Creation" <${user}>`;
  }
  return from;
}

export async function sendMailWithDetails(input: SendMailInput): Promise<SendMailResult> {
  if (!configured) return { success: false, code: 'SMTP_NOT_CONFIGURED', error: 'Set SMTP_HOST, SMTP_USER and SMTP_PASS' };
  const orderedPorts = workingPort ? [workingPort, ...ports.filter(port => port !== workingPort)] : ports;
  let failure: SendMailResult = { success: false, code: 'SMTP_ERROR' };
  for (const port of orderedPorts) {
    const transport = createTransport(port);
    try {
      const info = await transport.sendMail({ ...input, from: resolveFromAddress() });
      workingPort = port;
      status = 'connected';
      lastErrorCode = undefined;
      logger.info('Email accepted by SMTP server', { port, messageId: info.messageId });
      return { success: true, messageId: info.messageId, portUsed: port };
    } catch (error) {
      const details = errorDetails(error);
      lastErrorCode = details.code;
      failure = { success: false, code: details.code, error: details.message };
      logger.warn('SMTP delivery failed', { port, ...details });
      // Only fail over for connection or greeting errors. Do not resend a message
      // after an ambiguous delivery failure or authentication/envelope rejection.
      if (!['ECONNECTION', 'EDNS', 'ETIMEDOUT', 'ESOCKET'].includes(details.code)
        || (error as { command?: string })?.command !== 'CONN') break;
    } finally {
      transport.close();
    }
  }
  return failure;
}

export async function sendMail(input: SendMailInput): Promise<boolean> {
  return (await sendMailWithDetails(input)).success;
}
