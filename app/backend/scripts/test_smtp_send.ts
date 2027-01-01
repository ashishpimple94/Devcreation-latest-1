import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function run() {
  const { verifyMailer, getMailerStatus, sendMailWithDetails } = await import('../src/config/mailer');
  const to = process.argv[2] || process.env.SMTP_USER;
  if (!to) throw new Error('Set SMTP_USER or provide a recipient');
  await verifyMailer();
  if (getMailerStatus().status !== 'connected') { process.exitCode = 1; return; }
  const result = await sendMailWithDetails({
    to,
    subject: 'Devcreation SMTP test',
    html: '<p>Devcreation SMTP test email.</p>',
    text: 'Devcreation SMTP test email.',
  });
  console.log('SMTP send:', JSON.stringify(result));
  if (!result.success) process.exitCode = 1;
}
run().catch(() => { console.error('SMTP send test failed'); process.exitCode = 1; });
