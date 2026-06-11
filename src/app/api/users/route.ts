import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url)
    const role = searchParams.get('role')

    const where = role ? { role } : {}

    const users = await prisma.user.findMany({
        where,
        select: { id: true, username: true, role: true, team: true, status: true }
    })

    return NextResponse.json(users)
}
