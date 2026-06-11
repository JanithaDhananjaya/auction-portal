import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function POST(req: Request) {
    const session = await getServerSession()
    // Basic Admin Check (Better to check DB role, but session role is from token)
    if (session?.user?.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { userId, status } = await req.json() // status: 'APPROVED' | 'REJECTED'

        if (!userId || !status) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { status }
        })

        // If approved, maybe create a default empty team for them?
        if (status === 'APPROVED') {
            const season = await prisma.season.findFirst({ where: { status: 'ACTIVE' } })
            if (season) {
                // Check if team exists
                const team = await prisma.team.findUnique({ where: { userId } })
                if (!team) {
                    await prisma.team.create({
                        data: {
                            name: `${updatedUser.username}'s Team`,
                            budget: 1000, // Default budget
                            seasonId: season.id,
                            userId: updatedUser.id
                        }
                    })
                }
            }
        }

        return NextResponse.json({ success: true, user: updatedUser })

    } catch (e) {
        console.error(e)
        return NextResponse.json({ error: 'Action failed' }, { status: 500 })
    }
}
