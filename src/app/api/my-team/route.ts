import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function GET() {
    const session = await getServerSession()
    if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const user = await prisma.user.findUnique({
        where: { username: session.user.name },
        include: {
            team: {
                include: {
                    players: {
                        include: { season: true }
                    }
                }
            }
        }
    })

    if (!user?.team) return NextResponse.json({ error: 'No Team Found' }, { status: 404 })

    return NextResponse.json(user.team)
}
