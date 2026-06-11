import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const body = await req.json()
        const { name, logoUrl, budget } = body

        const updatedTeam = await prisma.team.update({
            where: { id },
            data: {
                name,
                logoUrl,
                budget: parseFloat(budget)
            }
        })

        return NextResponse.json(updatedTeam)
    } catch (e) {
        return NextResponse.json({ error: 'Error updating team' }, { status: 500 })
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        await prisma.team.delete({
            where: { id }
        })
        return NextResponse.json({ success: true })
    } catch (e) {
        return NextResponse.json({ error: 'Error deleting team' }, { status: 500 })
    }
}
