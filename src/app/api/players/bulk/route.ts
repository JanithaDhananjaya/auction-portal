import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function POST(req: Request) {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const body = await req.json()
        const { players, seasonId } = body

        if (!players || !Array.isArray(players) || !seasonId) {
            return NextResponse.json({ error: 'Invalid data' }, { status: 400 })
        }

        const createdPlayers = await Promise.all(
            players.map((p: any) =>
                prisma.player.create({
                    data: {
                        name: p.name,
                        category: p.category,
                        basePrice: parseFloat(p.basePrice),
                        seasonId: seasonId,
                        status: 'UNSOLD'
                    }
                })
            )
        )

        return NextResponse.json({ success: true, count: createdPlayers.length })
    } catch (e) {
        console.error(e)
        return NextResponse.json({ error: 'Error importing players' }, { status: 500 })
    }
}
