/* Emergency password reset when email reset is not available.
   Run on the server:  docker compose exec -e RESET_EMAIL=you@x.com -e RESET_PASSWORD='new-long-password' backend npm run admin:reset
   Signs the user out everywhere. */
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const db = new PrismaClient();
async function main() {
  const email = process.env.RESET_EMAIL?.toLowerCase(); const pw = process.env.RESET_PASSWORD;
  if (!email || !pw) throw new Error('Set RESET_EMAIL and RESET_PASSWORD');
  if (pw.length < 12) throw new Error('RESET_PASSWORD must be at least 12 characters');
  const u = await db.user.findUnique({ where: { email } });
  if (!u) throw new Error('No user with that email');
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await argon2.hash(pw, { type: argon2.argon2id }) } });
  await db.refreshToken.updateMany({ where: { userId: u.id, revokedAt: null }, data: { revokedAt: new Date() } });
  console.log('Password updated and all sessions revoked.');
}
main().finally(() => db.$disconnect());
