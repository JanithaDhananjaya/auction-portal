import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const season = await prisma.season.findFirst({ where: { isActive: true } })
    if (!season) throw new Error("No active season")

    const players = [
        { name: 'Virat Kohli', category: 'BATSMAN', basePrice: 200, seasonId: season.id },
        { name: 'Jasprit Bumrah', category: 'BOWLER', basePrice: 200, seasonId: season.id },
        { name: 'Hardik Pandya', category: 'ALL_ROUNDER', basePrice: 150, seasonId: season.id },
        { name: 'MS Dhoni', category: 'WICKET_KEEPER', basePrice: 100, seasonId: season.id },
    ]

    for (const p of players) {
        await prisma.player.create({ data: p })
    }

    console.log("Players seeded")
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
