'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'
import { APP_ROUTES, API_ROUTES } from '@/constants/routes'
import { ERROR_MESSAGES, UI_LABELS } from '@/constants/messages'

export default function LoginPage() {
    const router = useRouter()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        const res = await signIn(API_ROUTES.AUTH_SIGNIN, {
            username,
            password,
            redirect: false,
        })

        if (res?.error) {
            setError(ERROR_MESSAGES.INVALID_CREDENTIALS)
            setLoading(false)
        } else {
            // Check role to redirect? For now just go to /admin or /dashboard
            // We can redirect based on role later or let middleware handle it
            router.push(APP_ROUTES.DASHBOARD)
            router.refresh()
        }
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-black relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/30 rounded-full blur-[100px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/30 rounded-full blur-[100px]" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="z-10 w-full max-w-md p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl shadow-2xl"
            >
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        {UI_LABELS.APP_TITLE}
                    </h1>
                    <p className="text-gray-400 mt-2">{UI_LABELS.SIGN_IN_TITLE}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">{UI_LABELS.USERNAME}</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                            placeholder={UI_LABELS.USERNAME_PLACEHOLDER}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1.5">{UI_LABELS.PASSWORD}</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                            placeholder={UI_LABELS.PASSWORD_PLACEHOLDER}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                {UI_LABELS.SIGNING_IN}
                            </>
                        ) : (
                            UI_LABELS.SIGN_IN_BUTTON
                        )}
                    </button>

                    <div className="text-center text-sm text-gray-400">
                        {UI_LABELS.NO_ACCOUNT_TEXT}{' '}
                        <Link href={APP_ROUTES.REGISTER} className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                            {UI_LABELS.REGISTER_LINK}
                        </Link>
                    </div>
                </form>
            </motion.div>
        </div>
    )
}
