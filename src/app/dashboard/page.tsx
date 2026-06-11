'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { APP_ROUTES } from '@/constants/routes'
import { USER_ROLES } from '@/constants/enums'
import { UI_LABELS } from '@/constants/messages'

export default function DashboardPage() {
    const { data: session, status } = useSession()
    const router = useRouter()

    useEffect(() => {
        if (status === 'authenticated') {
            if (session?.user?.role === USER_ROLES.ADMIN) {
                router.push(APP_ROUTES.ADMIN)
            } else {
                router.push(APP_ROUTES.AUCTION) // Initial redirect for managers
            }
        } else if (status === 'unauthenticated') {
            router.push(APP_ROUTES.LOGIN)
        }
    }, [session, status, router])

    return (
        <div className="min-h-screen flex items-center justify-center bg-black text-white">
            <div className="animate-pulse">{UI_LABELS.LOADING_DASHBOARD}</div>
        </div>
    )
}
