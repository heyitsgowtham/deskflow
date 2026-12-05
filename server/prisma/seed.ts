import { PrismaClient, Role, TicketCategory, TicketPriority, AuditAction } from "@prisma/client";
import bcrypt from "bcrypt"


const prisma = new PrismaClient()
const SLA_HOUR = {LOW: 24, MEDIUM: 8, HIGH: 4, URGENT: 1 } as const

async function main () {
    await prisma.auditLog.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.attachment.deleteMany();
    await prisma.message.deleteMany();
    await prisma.ticket.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.user.deleteMany();

    const passwordHash = await bcrypt.hash("Password@123", 10);

    const priya = await prisma.user.create({
        data: {name: "Priya Admin", email: "admin@deskflow.dev", passwordHash, role: Role.ADMIN}
    });

    const kumar = await prisma.user.create({
        data: {name: "Kumar Agent", email: "kumar@deskflow.dev", passwordHash, role: Role.AGENT}
    });

    await prisma.user.create({
    data: { name: "Suresh Agent", email: "suresh@deskflow.dev", passwordHash, role: Role.AGENT },
    });

    const ravi = await prisma.user.create({
        data: {name: "Ravi Customer", email: "ravi@deskflow.dev", passwordHash, role: Role.CUSTOMER}
    });

    const priority = TicketPriority.MEDIUM;

    const ticket = await prisma.ticket.create({
        data: {
            title: "Internet is not working since morning",
            description: "My broadband connection keeps dropping every few minutes.",
            category: TicketCategory.TECHNICAL,
            priority,
            customerId: ravi.id,
            assignedAgentId: kumar.id,
            slaDueAt: new Date(Date.now() + SLA_HOUR[priority] * 60 * 60 * 1000)
        },
    });

    await prisma.message.create({
        data: {ticketId: ticket.id, senderId: ravi.id, body: "Please help, I have a meeting at 3 PM."}
    })

     await prisma.auditLog.create({
      data: { ticketId: ticket.id, actorId: ravi.id, action: AuditAction.TICKET_CREATED },
    });
    console.log("Seed done:", priya.email, kumar.email, ravi.email);

} 

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());