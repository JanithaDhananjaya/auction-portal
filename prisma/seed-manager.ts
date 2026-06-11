import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const season = await prisma.season.findFirst({ where: { status: 'ACTIVE' } })
    if (!season) throw new Error("No active season")

    // Create Manager User
    const manager = await prisma.user.upsert({
        where: { username: 'manager1' },
        update: {},
        create: {
            username: 'manager1',
            password: 'password123',
            role: 'MANAGER',
        },
    })

    // Create Team if not exists
    const team = await prisma.team.upsert({
        where: { userId: manager.id },
        update: {},
        create: {
            name: 'Mumbai Indians',
            budget: 1000,
            seasonId: season.id,
            userId: manager.id
        }
    })

    console.log({ manager, team })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
