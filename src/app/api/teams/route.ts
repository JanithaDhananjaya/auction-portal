import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'

export async function GET() {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Ideally check for ADMIN role here

    const teams = await prisma.team.findMany({
        include: {
            season: true,
            user: {
                select: { username: true }
            },
            players: true // Include players to count them
        }
    })

    return NextResponse.json(teams)
}

export async function POST(req: Request) {
    const session = await getServerSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { name, budget, seasonId } = body

    if (!name || !budget || !seasonId) {
        return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    try {
        const team = await prisma.team.create({
            data: {
                name,
                budget: parseFloat(budget),
                seasonId
            }
        })
        return NextResponse.json(team)
    } catch (e) {
        return NextResponse.json({ error: 'Error creating team' }, { status: 500 })
    }
}
