import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function run() {
  const { verifyMailer, getMailerStatus } = await import('../src/config/mailer');
  await verifyMailer();
  const result = getMailerStatus();
  console.log('SMTP check:', JSON.stringify(result));
  if (result.status !== 'connected') process.exitCode = 1;
}
run().catch(() => { console.error('SMTP check failed'); process.exitCode = 1; });
