import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const season = await prisma.season.findUnique({
            where: { id },
            include: {
                teams: {
                    include: {
                        players: true
                    }
                },
                players: {
                    where: { status: 'SOLD' },
                    include: { team: true },
                    orderBy: { soldPrice: 'desc' }
                }
            }
        })

        if (!season) return NextResponse.json({ error: 'Not Found' }, { status: 404 })

        return NextResponse.json(season)
    } catch (e) {
        return NextResponse.json({ error: 'Error fetching summary' }, { status: 500 })
    }
}
