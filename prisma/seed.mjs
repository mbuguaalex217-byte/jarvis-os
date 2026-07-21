// Seeds an admin user and a few sample emails for the local email provider.
// Run with: npm run db:seed
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const admin = await prisma.user.upsert({
  where: { email: "admin@jarvis.local" },
  update: {},
  create: {
    email: "admin@jarvis.local",
    name: "Administrator",
    passwordHash: bcrypt.hashSync("admin1234", 10),
    role: "ADMIN",
  },
});

const user = await prisma.user.upsert({
  where: { email: "demo@jarvis.local" },
  update: {},
  create: {
    email: "demo@jarvis.local",
    name: "Demo User",
    passwordHash: bcrypt.hashSync("demo1234", 10),
    role: "USER",
  },
});

const samples = [
  ["billing@cloudhost.io", "Your July invoice is ready", "Invoice #4821 for $12.00 is attached. Payment due in 14 days."],
  ["team@openhire.dev", "Interview confirmed for Tuesday", "Your technical interview is scheduled for Tuesday 10:00 AM EAT."],
  ["no-reply@parcels.co.ke", "Package out for delivery", "Your package TRK-99213 is out for delivery today before 6 PM."],
];
for (const [sender, subject, snippet] of samples) {
  await prisma.emailMessage.create({ data: { userId: user.id, sender, subject, snippet } });
}

console.log("Seeded:");
console.log("  Admin -> admin@jarvis.local / admin1234");
console.log("  User  -> demo@jarvis.local / demo1234");
await prisma.$disconnect();
