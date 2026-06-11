import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function GET() {
    // Only allow if there's an active season
    const activeSeason = await prisma.season.findFirst({ where: { status: 'ACTIVE' } })
    if (!activeSeason) return NextResponse.json({ currentPlayer: null, message: 'No active auction' })

    // Find player currently on auction for this season
    const currentPlayer = await prisma.player.findFirst({
        where: {
            status: 'ON_AUCTION',
            seasonId: activeSeason.id
        },
        include: {
            bids: {
                orderBy: { amount: 'desc' },
                take: 1,
                include: { team: true }
            },
            season: true
        }
    })

    return NextResponse.json({ currentPlayer })
}

export async function POST(req: Request) {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { action, playerId, amount } = body
    // action: 'NEXT', 'BID', 'SELL'

    if (action === 'NEXT') {
        // Admin Only
        // Set current ON_AUCTION to UNSOLD (if skipped) or SOLD? 
        // Usually 'NEXT' picks a new player. The previous one must be dealt with (SOLD or UNSOLD).
        // For simplicity: NEXT picks a random UNSOLD player and sets status=ON_AUCTION.
        // Ensure no other player is ON_AUCTION.

        // reset current
        await prisma.player.updateMany({
            where: { status: 'ON_AUCTION' },
            data: { status: 'UNSOLD' } // fallback if not sold
        })

        const nextPlayer = await prisma.player.findFirst({
            where: { status: 'UNSOLD' },
            // random? or order by id
        })

        if (!nextPlayer) return NextResponse.json({ message: 'No players left' })

        const updated = await prisma.player.update({
            where: { id: nextPlayer.id },
            data: { status: 'ON_AUCTION' }
        })
        return NextResponse.json({ player: updated })
    }

    if (action === 'BID') {
        // Manager Only
        // Check if team has budget
        const user = await prisma.user.findUnique({
            where: { username: session.user?.name || '' },
            include: { team: true }
        })

        if (!user?.team) return NextResponse.json({ error: 'No Team Assigned' }, { status: 400 })

        // Check if bid > current max
        const player = await prisma.player.findUnique({
            where: { id: playerId },
            include: { bids: { orderBy: { amount: 'desc' }, take: 1 } }
        })

        if (player?.status !== 'ON_AUCTION') return NextResponse.json({ error: 'Player not on auction' }, { status: 400 })

        const currentMax = player.bids[0]?.amount || player.basePrice
        if (amount <= currentMax) return NextResponse.json({ error: 'Bid too low' }, { status: 400 })

        // Check Budget
        if (user.team.budget < amount) return NextResponse.json({ error: 'Insufficient Budget' }, { status: 400 })

        const bid = await prisma.bid.create({
            data: {
                amount,
                playerId,
                teamId: user.team.id
            }
        })
        return NextResponse.json({ bid })
    }

    if (action === 'SELL') {
        // Admin Only
        // Mark as SOLD to the highest bidder
        const player = await prisma.player.findUnique({
            where: { id: playerId },
            include: { bids: { orderBy: { amount: 'desc' }, take: 1 } }
        })

        if (!player || player.status !== 'ON_AUCTION') return NextResponse.json({ error: 'Invalid Player' }, { status: 400 })

        const winningBid = player.bids[0]
        if (winningBid) {
            // Update Player
            await prisma.player.update({
                where: { id: playerId },
                data: {
                    status: 'SOLD',
                    soldPrice: winningBid.amount,
                    teamId: winningBid.teamId
                }
            })
            // Update Team Budget
            await prisma.team.update({
                where: { id: winningBid.teamId },
                data: {
                    budget: { decrement: winningBid.amount },
                    purseSpent: { increment: winningBid.amount }
                }
            })
        } else {
            // Unsold
            await prisma.player.update({
                where: { id: playerId },
                data: { status: 'UNSOLD' } // Stays unsold
            })
        }
        return NextResponse.json({ success: true })
    }

    if (action === 'RESTART') {
        // Admin Only
        // Reset all players to UNSOLD
        await prisma.player.updateMany({
            data: { status: 'UNSOLD', soldPrice: null, teamId: null }
        })

        // Delete all bids
        await prisma.bid.deleteMany({})

        // Reset team budgets (Optional: maybe needs a more complex logic if budgets was custom)
        // For simplicity: assume everyone goes back to 1000 Cr or their database original?
        // Let's just clear SOLD status and let budgets be managed by Admin.

        return NextResponse.json({ success: true, message: 'Auction Reset' })
    }

    return NextResponse.json({ error: 'Invalid Action' }, { status: 400 })
}
