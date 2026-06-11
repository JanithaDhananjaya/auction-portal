'use client'

import { useState, useEffect } from 'react'
import { Plus, Play, CheckCircle2, History, Trophy, Users, DollarSign } from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface Season {
    id: string
    name: string
    year: number
    status: string
    createdAt: string
}

export default function SeasonsPage() {
    const [seasons, setSeasons] = useState<Season[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [name, setName] = useState('')
    const [year, setYear] = useState(new Date().getFullYear().toString())

    useEffect(() => {
        fetchSeasons()
    }, [])

    const fetchSeasons = async () => {
        const res = await fetch('/api/seasons')
        const data = await res.json()
        setSeasons(data)
        setLoading(false)
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        const res = await fetch('/api/seasons', {
            method: 'POST',
            body: JSON.stringify({ name, year }),
            headers: { 'Content-Type': 'application/json' }
        })
        if (res.ok) {
            setShowModal(false)
            fetchSeasons()
            setName('')
        }
    }

    const updateStatus = async (id: string, status: string) => {
        const res = await fetch('/api/seasons', {
            method: 'PATCH',
            body: JSON.stringify({ id, status }),
            headers: { 'Content-Type': 'application/json' }
        })
        if (res.ok) fetchSeasons()
    }

    if (loading) return <div className="p-8 text-center text-gray-400">Loading Auctions...</div>

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
            <header className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-4xl font-bold mb-2">Auction Cycles</h1>
                    <p className="text-gray-400">Manage upcoming, active, and past auctions</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-blue-900/20"
                >
                    <Plus className="w-5 h-5" />
                    Create New Auction
                </button>
            </header>

            <div className="grid gap-6">
                {seasons.map((s) => (
                    <motion.div
                        key={s.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-center gap-6"
                    >
                        <div className="flex items-center gap-6">
                            <div className={`p-4 rounded-2xl ${s.status === 'ACTIVE' ? 'bg-green-500/10 text-green-400' :
                                s.status === 'COMPLETED' ? 'bg-blue-500/10 text-blue-400' :
                                    'bg-gray-500/10 text-gray-400'
                                }`}>
                                {s.status === 'ACTIVE' ? <Play className="w-8 h-8" /> :
                                    s.status === 'COMPLETED' ? <History className="w-8 h-8" /> :
                                        <Trophy className="w-8 h-8" />}
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white">{s.name}</h3>
                                <p className="text-gray-500 font-mono italic">{s.year}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${s.status === 'ACTIVE' ? 'border-green-500/30 text-green-400 bg-green-500/5' :
                                s.status === 'COMPLETED' ? 'border-blue-500/30 text-blue-400 bg-blue-500/5' :
                                    'border-gray-500/30 text-gray-400 bg-gray-500/5'
                                }`}>
                                {s.status}
                            </span>

                            <div className="flex gap-2">
                                {s.status === 'UPCOMING' && (
                                    <button
                                        onClick={() => updateStatus(s.id, 'ACTIVE')}
                                        className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg text-sm font-bold transition-all"
                                    >
                                        Start Auction
                                    </button>
                                )}
                                {s.status === 'ACTIVE' && (
                                    <button
                                        onClick={() => updateStatus(s.id, 'COMPLETED')}
                                        className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm font-bold transition-all"
                                    >
                                        Finish Auction
                                    </button>
                                )}
                                {s.status === 'COMPLETED' && (
                                    <Link
                                        href={`/admin/seasons/${s.id}/summary`}
                                        className="bg-white/10 hover:bg-white/20 border border-white/10 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all"
                                    >
                                        View Summary
                                    </Link>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-[#111] border border-white/10 p-8 rounded-3xl w-full max-w-md shadow-2xl"
                    >
                        <h3 className="text-2xl font-bold mb-6 text-white">Create New Auction</h3>
                        <form onSubmit={handleCreate} className="space-y-6">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2 font-medium">Auction Name</label>
                                <input
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="e.g. Mega Auction 2025"
                                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2 font-medium">Year</label>
                                <input
                                    type="number"
                                    value={year}
                                    onChange={e => setYear(e.target.value)}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white font-mono"
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-6 py-2 text-gray-400 hover:text-white transition-colors font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-8 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold shadow-lg shadow-blue-900/30 transition-all"
                                >
                                    Create Session
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    )
}
