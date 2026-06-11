'use client'

import { useState, useEffect, use } from 'react'
import { Trophy, Users, DollarSign, ArrowLeft, Download, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface SummaryData {
    id: string
    name: string
    year: number
    teams: any[]
    players: any[]
}

export default function SeasonSummaryPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const [data, setData] = useState<SummaryData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch(`/api/seasons/${id}/summary`)
            .then(res => res.json())
            .then(d => {
                setData(d)
                setLoading(false)
            })
    }, [id])

    if (loading) return <div className="p-8 text-center text-gray-400 font-medium">Analyzing Auction Data...</div>
    if (!data) return <div className="p-8 text-center text-red-400">Auction data not found.</div>

    const totalSpend = data.players.reduce((sum, p) => sum + (p.soldPrice || 0), 0)
    const topPlayer = data.players[0]

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
            <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <Link href="/admin/seasons" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Cycles
                    </Link>
                    <h1 className="text-4xl font-black text-white uppercase tracking-tight">{data.name}</h1>
                    <p className="text-blue-400 font-mono font-bold mt-1 tracking-widest">POST-AUCTION SUMMARY • {data.year}</p>
                </div>
                {/* <button className="bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all text-sm">
                    <Download className="w-4 h-4" />
                    Export PDF
                </button> */}
            </header>

            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-blue-600/10 border border-blue-500/20 p-8 rounded-3xl relative overflow-hidden group">
                    <DollarSign className="absolute -right-4 -bottom-4 w-32 h-32 text-blue-500/10 group-hover:scale-110 transition-transform" />
                    <p className="text-blue-300 font-bold text-sm uppercase tracking-wider mb-2">Total Purse Spent</p>
                    <h2 className="text-4xl font-black text-white font-mono">₹{totalSpend.toLocaleString()}Cr</h2>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-yellow-600/10 border border-yellow-500/20 p-8 rounded-3xl relative overflow-hidden group">
                    <Trophy className="absolute -right-4 -bottom-4 w-32 h-32 text-yellow-500/10 group-hover:scale-110 transition-transform" />
                    <p className="text-yellow-300 font-bold text-sm uppercase tracking-wider mb-2">Most Expensive Buy</p>
                    {topPlayer ? (
                        <>
                            <h2 className="text-4xl font-black text-white leading-tight">{topPlayer.name}</h2>
                            <p className="text-yellow-400 font-mono font-bold mt-1 text-xl">₹{topPlayer.soldPrice}Cr</p>
                        </>
                    ) : (
                        <p className="text-gray-500 italic">No players sold</p>
                    )}
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-green-600/10 border border-green-500/20 p-8 rounded-3xl relative overflow-hidden group">
                    <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-green-500/10 group-hover:scale-110 transition-transform" />
                    <p className="text-green-300 font-bold text-sm uppercase tracking-wider mb-2">Total Players Sold</p>
                    <h2 className="text-4xl font-black text-white font-mono">{data.players.length}</h2>
                </motion.div>
            </div>

            {/* Team Performance */}
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <Users className="w-6 h-6 text-purple-400" />
                Team Breakdowns
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                {data.teams.map((team, idx) => (
                    <motion.div
                        key={team.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-white/5 border border-white/10 p-6 rounded-2xl flex justify-between items-center"
                    >
                        <div>
                            <h4 className="text-xl font-bold text-white">{team.name}</h4>
                            <p className="text-gray-500 text-sm">{team.players?.length || 0} Players Acquired</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-500 uppercase font-bold mb-1">Spent</p>
                            <p className="text-2xl font-mono font-bold text-green-400">₹{team.purseSpent}Cr</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Top Transfers Table */}
            <h3 className="text-2xl font-bold mb-6">Top Transfer High-lights</h3>
            <div className="bg-zinc-950 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                <table className="w-full text-left">
                    <thead className="bg-white/5 border-b border-white/10">
                        <tr>
                            <th className="p-5 text-gray-400 text-sm uppercase tracking-wider font-black">Player</th>
                            <th className="p-5 text-gray-400 text-sm uppercase tracking-wider font-black">Category</th>
                            <th className="p-5 text-gray-400 text-sm uppercase tracking-wider font-black">New Team</th>
                            <th className="p-5 text-gray-400 text-sm uppercase tracking-wider font-black text-right">Sold For</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {data.players.map((p, idx) => (
                            <tr key={p.id} className="group hover:bg-white/5 transition-colors">
                                <td className="p-5">
                                    <span className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">{p.name}</span>
                                </td>
                                <td className="p-5 text-sm text-gray-400">{p.category}</td>
                                <td className="p-5">
                                    <span className="px-3 py-1 bg-white/5 rounded-full text-sm font-semibold border border-white/10 text-gray-300">
                                        {p.team?.name || 'Unknown'}
                                    </span>
                                </td>
                                <td className="p-5 text-right font-mono font-black text-green-400 text-xl">₹{p.soldPrice}Cr</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
