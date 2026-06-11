import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

import { getServerSession } from 'next-auth'

export async function GET() {
    const seasons = await prisma.season.findMany({
        orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(seasons)
}

export async function POST(req: Request) {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const body = await req.json()
        const { name, year } = body

        if (!name || !year) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

        const season = await prisma.season.create({
            data: {
                name,
                year: parseInt(year),
                status: 'UPCOMING'
            }
        })

        return NextResponse.json(season)
    } catch (e) {
        return NextResponse.json({ error: 'Error creating season' }, { status: 500 })
    }
}

export async function PATCH(req: Request) {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const body = await req.json()
        const { id, status } = body

        if (!id || !status) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

        // If activating, deactivate others
        if (status === 'ACTIVE') {
            await prisma.season.updateMany({
                where: { status: 'ACTIVE' },
                data: { status: 'COMPLETED' }
            })
        }

        const season = await prisma.season.update({
            where: { id },
            data: { status }
        })

        return NextResponse.json(season)
    } catch (e) {
        return NextResponse.json({ error: 'Error updating season' }, { status: 500 })
    }
}
