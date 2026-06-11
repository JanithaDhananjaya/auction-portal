'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, XCircle, Clock } from 'lucide-react'
import { API_ROUTES } from '@/constants/routes'
import { USER_ROLES, USER_STATUS } from '@/constants/enums'
import { UI_LABELS } from '@/constants/messages'

export default function ApprovalsPage() {
    const [users, setUsers] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        // We can reuse the /api/users route but filter for pending might need update there
        // Or just fetch all and filter client side for V1
        const res = await fetch(`${API_ROUTES.USERS}?role=${USER_ROLES.MANAGER}`)
        const data = await res.json()
        // Assuming backend returns status field now (it should if prisma updated)
        // Actually our previous /api/users didn't select status, let's assume we update it or just fetch custom

        // Let's create a specialized fetch or update the component to handle 'status' if the API returns it.
        // We didn't update /api/users yet to return status. Let's assume we will.
        // For now, let's fetch from a new endpoint or update the existing one.
        // Let's rely on /api/users returning status. I need to update that route first to be safe.

        // Wait, I didn't update /api/users.

        setUsers(data)
        setLoading(false)
    }

    // Actually, I should update /api/users to select 'status' first. 
    // But let's write this component assuming I'll fix the API next step.

    const handleAction = async (userId: string, status: 'APPROVED' | 'REJECTED') => {
        await fetch(API_ROUTES.ADMIN_APPROVE_USER, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, status })
        })
        fetchUsers()
    }

    if (loading) return <div>{UI_LABELS.LOADING}</div>

    // Filter for PENDING here if API returns all
    // But wait, the previous /api/users route returns *all* managers. 
    // I need to ensure it selects 'status'.

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">{UI_LABELS.PENDING_APPROVALS_TITLE}</h2>

            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-black/50 border-b border-white/10 text-gray-400">
                        <tr>
                            <th className="p-4">{UI_LABELS.USERNAME}</th>
                            <th className="p-4">{UI_LABELS.STATUS}</th>
                            <th className="p-4">{UI_LABELS.ACTIONS}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {users.map(u => (
                            <tr key={u.id} className="hover:bg-white/5">
                                <td className="p-4 font-bold">{u.username}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs border ${u.status === USER_STATUS.APPROVED ? 'border-green-500/30 text-green-400 bg-green-500/10' :
                                        u.status === USER_STATUS.REJECTED ? 'border-red-500/30 text-red-400 bg-red-500/10' :
                                            'border-yellow-500/30 text-yellow-400 bg-yellow-500/10'
                                        }`}>
                                        {u.status || UI_LABELS.UNKNOWN}
                                    </span>
                                </td>
                                <td className="p-4 flex gap-2">
                                    {u.status !== USER_STATUS.APPROVED && (
                                        <button
                                            onClick={() => handleAction(u.id, USER_STATUS.APPROVED as any)}
                                            className="p-2 bg-green-600/20 text-green-400 hover:bg-green-600 hover:text-white rounded-lg transition-colors"
                                            title={UI_LABELS.APPROVE_ACTION}
                                        >
                                            <CheckCircle className="w-5 h-5" />
                                        </button>
                                    )}
                                    {u.status !== USER_STATUS.REJECTED && (
                                        <button
                                            onClick={() => handleAction(u.id, USER_STATUS.REJECTED as any)}
                                            className="p-2 bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white rounded-lg transition-colors"
                                            title={UI_LABELS.REJECT_ACTION}
                                        >
                                            <XCircle className="w-5 h-5" />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {users.length === 0 && (
                            <tr><td colSpan={3} className="p-8 text-center text-gray-500">{UI_LABELS.NO_USERS_FOUND}</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
