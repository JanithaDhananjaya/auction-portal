import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '@/constants/messages'
import { USER_ROLES, USER_STATUS } from '@/constants/enums'

export async function POST(req: Request) {
    try {
        const { username, password } = await req.json()

        if (!username || !password) {
            return NextResponse.json({ error: ERROR_MESSAGES.MISSING_FIELDS }, { status: 400 })
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { username }
        })

        if (existingUser) {
            return NextResponse.json({ error: ERROR_MESSAGES.USERNAME_TAKEN }, { status: 409 })
        }

        // Create user with PENDING status
        const user = await prisma.user.create({
            data: {
                username,
                password, // In prod, hash this!
                role: USER_ROLES.MANAGER,
                status: USER_STATUS.PENDING
            }
        })

        return NextResponse.json({
            message: SUCCESS_MESSAGES.REGISTRATION_SUCCESSFUL,
            user: { id: user.id, username: user.username, status: user.status }
        })

    } catch (error) {
        console.error('Registration failed:', error)
        return NextResponse.json({ error: ERROR_MESSAGES.INTERNAL_SERVER_ERROR }, { status: 500 })
    }
}
