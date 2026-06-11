'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Gavel, Users, LogOut, Home } from 'lucide-react'
import { clsx } from 'clsx'
import { signOut, useSession } from 'next-auth/react'

export default function AuctionLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const { data: session } = useSession()

    const isAdmin = session?.user?.role === 'ADMIN'

    const navItems = [
        { name: 'Auction Room', href: '/auction', icon: Gavel },
        // Show My Team only for Managers
        ...(!isAdmin ? [{ name: 'My Team', href: '/auction/team', icon: Users }] : []),
    ]

    const homeUrl = isAdmin ? '/admin' : '/auction'

    return (
        <div className="min-h-screen bg-black text-white flex flex-col">
            <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-6">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        IPL Auction
                    </h1>

                    <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={clsx(
                                        "px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition-all",
                                        isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-gray-400 hover:text-white"
                                    )}
                                >
                                    <item.icon className="w-4 h-4" />
                                    <span className="hidden md:inline">{item.name}</span>
                                </Link>
                            )
                        })}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <Link
                        href={homeUrl}
                        className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                    >
                        <Home className="w-4 h-4" />
                        <span className="hidden md:inline font-medium">Dashboard</span>
                    </Link>

                    <button
                        onClick={() => signOut({ callbackUrl: '/login' })}
                        className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="hidden md:inline font-medium">Logout</span>
                    </button>
                </div>
            </nav>

            <main className="flex-1">
                {children}
            </main>
        </div>
    )
}
