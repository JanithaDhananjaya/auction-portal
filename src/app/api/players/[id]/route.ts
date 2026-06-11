import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        await prisma.player.delete({
            where: { id }
        })
        return NextResponse.json({ success: true })
    } catch (e) {
        return NextResponse.json({ error: 'Error deleting player' }, { status: 500 })
    }
}
export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const body = await req.json()
        const { name, category, basePrice, isInAuctionPool, teamId } = body

        const data: any = {
            name,
            category,
            basePrice: parseFloat(basePrice),
            isInAuctionPool: isInAuctionPool !== undefined ? isInAuctionPool : true
        }

        // Handle direct assignment
        if (teamId && !isInAuctionPool) {
            data.teamId = teamId
            data.status = 'SOLD'
            data.soldPrice = parseFloat(basePrice)
        } else if (isInAuctionPool) {
            // If moved back to auction pool, reset team and status?
            // Actually maybe keep it simple: only allow setting team if NOT in auction pool
        }

        const updatedPlayer = await prisma.player.update({
            where: { id },
            data
        })

        return NextResponse.json(updatedPlayer)
    } catch (e) {
        return NextResponse.json({ error: 'Error updating player' }, { status: 500 })
    }
}
