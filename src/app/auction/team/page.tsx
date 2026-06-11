'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Wallet, Users, Trophy } from 'lucide-react'

export default function MyTeamPage() {
    const [team, setTeam] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch('/api/my-team')
            .then(res => res.json())
            .then(data => {
                setTeam(data)
                setLoading(false)
            })
    }, [])

    if (loading) return <div className="p-8 text-center text-gray-400">Loading Team Details...</div>
    if (!team || team.error) return <div className="p-8 text-center text-red-400">Team not found or error loading data.</div>

    const remainingBudget = team.budget - team.purseSpent
    const MAX_SQUAD_SIZE = 25
    const slotsRemaining = MAX_SQUAD_SIZE - team.players.length

    // Calculate Category Counts
    const categoryCounts = team.players.reduce((acc: any, player: any) => {
        acc[player.category] = (acc[player.category] || 0) + 1
        return acc
    }, {})

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
            <header className="mb-12">
                <h1 className="text-4xl font-bold mb-2">{team.name}</h1>
                <p className="text-gray-400">Squad Overview & Financials</p>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-green-900/40 to-black border border-green-500/20 p-6 rounded-2xl"
                >
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
                            <Wallet className="w-6 h-6" />
                        </div>
                        <div className="text-green-400 font-semibold">Remaining Purse</div>
                    </div>
                    <div className="text-3xl font-mono font-bold">₹{remainingBudget.toFixed(2)} Cr</div>
                    <div className="text-xs text-gray-400 mt-2">Total Budget: ₹{team.budget} Cr</div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-br from-blue-900/40 to-black border border-blue-500/20 p-6 rounded-2xl"
                >
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                            <Users className="w-6 h-6" />
                        </div>
                        <div className="text-blue-400 font-semibold">Squad Size</div>
                    </div>
                    <div className="text-3xl font-mono font-bold">{team.players.length} <span className="text-sm font-normal text-gray-400">/ {MAX_SQUAD_SIZE}</span></div>
                    <div className="text-xs text-gray-400 mt-2">{slotsRemaining} Slots Remaining</div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-br from-purple-900/40 to-black border border-purple-500/20 p-6 rounded-2xl"
                >
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                            <Trophy className="w-6 h-6" />
                        </div>
                        <div className="text-purple-400 font-semibold">Spent</div>
                    </div>
                    <div className="text-3xl font-mono font-bold">₹{team.purseSpent.toFixed(2)} Cr</div>
                    <div className="text-xs text-gray-400 mt-2">Total Investment</div>
                </motion.div>
            </div>

            {/* Category Breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
                {Object.entries(categoryCounts).length > 0 ? Object.entries(categoryCounts).map(([cat, count]: any) => (
                    <div key={cat} className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center justify-between">
                        <span className="text-gray-400 text-sm">{cat}</span>
                        <span className="font-bold text-xl">{count}</span>
                    </div>
                )) : (
                    <div className="col-span-full text-center text-gray-500 py-4">No players yet.</div>
                )}
            </div>

            {/* Squad List */}
            <h2 className="text-2xl font-bold mb-6">Current Squad</h2>
            {team.players.length === 0 ? (
                <div className="p-12 text-center bg-white/5 rounded-2xl border border-white/10 text-gray-400">
                    No players purchased yet. Head to the Auction Room!
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {team.players.map((player: any, i: number) => (
                        <motion.div
                            key={player.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            className="bg-white/5 border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold">{player.name}</h3>
                                    <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-gray-300 mt-1 inline-block">{player.category}</span>
                                </div>
                                <div className="text-right">
                                    <span className="block text-xs text-gray-400">Sold For</span>
                                    <span className="font-mono font-bold text-green-400">₹{player.soldPrice}L</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    )
}
