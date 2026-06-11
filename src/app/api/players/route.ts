import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function GET() {
    const players = await prisma.player.findMany({
        include: { season: true, team: true }
    })
    return NextResponse.json(players)
}

export async function POST(req: Request) {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { name, category, basePrice, seasonId, isInAuctionPool } = body

    if (!name || !category || !basePrice || !seasonId) {
        return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    try {
        const player = await prisma.player.create({
            data: {
                name,
                category,
                basePrice: parseFloat(basePrice),
                seasonId,
                isInAuctionPool: isInAuctionPool !== undefined ? isInAuctionPool : true
            }
        })
        return NextResponse.json(player)
    } catch (e) {
        return NextResponse.json({ error: 'Error creating player' }, { status: 500 })
    }
}
