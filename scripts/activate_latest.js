const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
    try {
        await prisma.season.updateMany({ data: { status: 'COMPLETED' } });
        const latest = await prisma.season.findFirst({ orderBy: { createdAt: 'desc' } });
        if (latest) {
            await prisma.season.update({ where: { id: latest.id }, data: { status: 'ACTIVE' } });
            console.log(`Successfully activated: ${latest.name}`);
        } else {
            console.log('No seasons found to activate.');
        }
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}
run();
