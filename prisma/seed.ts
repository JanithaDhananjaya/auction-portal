import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    // Create Admin User if not exists
    const admin = await prisma.user.upsert({
        where: { username: 'admin' },
        update: {},
        create: {
            username: 'admin',
            password: 'password123', // In real app, hash this! keeping plain for demo as per plan or use bcrypt in auth logic
            role: 'ADMIN',
        },
    })
    console.log({ admin })

    // Create Season
    const season = await prisma.season.findFirst({
        where: { status: 'ACTIVE' }
    })

    if (!season) {
        const newSeason = await prisma.season.create({
            data: {
                name: 'Season 2025',
                year: 2025,
                status: 'ACTIVE'
            }
        })
        console.log({ newSeason })
    }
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
