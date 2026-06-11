import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function POST(req: Request) {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const body = await req.json()
        const { playerId, teamId } = body

        if (!playerId || !teamId) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
        }

        // Check if player is in auction pool
        const player = await prisma.player.findUnique({
            where: { id: playerId }
        })

        if (!player) {
            return NextResponse.json({ error: 'Player not found' }, { status: 404 })
        }

        if (player.isInAuctionPool) {
            return NextResponse.json({
                error: 'Cannot directly assign auction pool players. They must be acquired through bidding.'
            }, { status: 400 })
        }

        // Assign player to team
        const updatedPlayer = await prisma.player.update({
            where: { id: playerId },
            data: {
                teamId,
                status: 'SOLD',
                soldPrice: player.basePrice // Use base price for direct assignments
            }
        })

        return NextResponse.json(updatedPlayer)
    } catch (e) {
        console.error(e)
        return NextResponse.json({ error: 'Error assigning player' }, { status: 500 })
    }
}
