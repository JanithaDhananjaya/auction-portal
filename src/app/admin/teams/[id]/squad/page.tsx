'use client'

import { useState, useEffect, use } from 'react'
import { UserPlus, Users, DollarSign, ArrowLeft, Shield, Target } from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface Team {
    id: string
    name: string
    logoUrl?: string
    budget: number
    purseSpent: number
    players: Player[]
}

interface Player {
    id: string
    name: string
    category: string
    basePrice: number
    isInAuctionPool: boolean
    soldPrice?: number
}

interface AvailablePlayer {
    id: string
    name: string
    category: string
    basePrice: number
}

export default function TeamSquadPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const [team, setTeam] = useState<Team | null>(null)
    const [availablePlayers, setAvailablePlayers] = useState<AvailablePlayer[]>([])
    const [loading, setLoading] = useState(true)
    const [showAssignModal, setShowAssignModal] = useState(false)
    const [selectedPlayer, setSelectedPlayer] = useState('')

    useEffect(() => {
        fetchData()
    }, [id])

    const fetchData = async () => {
        try {
            const [teamRes, playersRes] = await Promise.all([
                fetch(`/api/teams`),
                fetch('/api/players')
            ])
            const teams = await teamRes.json()
            const allPlayers = await playersRes.json()

            const currentTeam = teams.find((t: Team) => t.id === id)
            setTeam(currentTeam)

            // Filter: only non-auction pool players without a team
            const available = allPlayers.filter((p: any) =>
                !p.isInAuctionPool && p.status === 'UNSOLD'
            )
            setAvailablePlayers(available)
        } finally {
            setLoading(false)
        }
    }

    const handleAssignPlayer = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedPlayer) return

        const res = await fetch(`/api/teams/${id}/assign-player`, {
            method: 'POST',
            body: JSON.stringify({ playerId: selectedPlayer, teamId: id }),
            headers: { 'Content-Type': 'application/json' }
        })

        if (res.ok) {
            setShowAssignModal(false)
            setSelectedPlayer('')
            fetchData()
        } else {
            const error = await res.json()
            alert(error.error || 'Failed to assign player')
        }
    }

    if (loading) return <div className="p-8 text-center text-gray-400">Loading squad...</div>
    if (!team) return <div className="p-8 text-center text-red-400">Team not found</div>

    const categoryStats = team.players.reduce((acc: any, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1
        return acc
    }, {})

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
            <header className="mb-12">
                <Link href="/admin/teams" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Teams
                </Link>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        {team.logoUrl && (
                            <img src={team.logoUrl} alt={team.name} className="w-20 h-20 object-contain rounded-xl bg-white/5 p-2" />
                        )}
                        <div>
                            <h1 className="text-4xl font-black text-white">{team.name}</h1>
                            <p className="text-blue-400 font-semibold mt-1">Squad Management</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowAssignModal(true)}
                        className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-blue-900/20"
                    >
                        <UserPlus className="w-5 h-5" />
                        Assign Player
                    </button>
                </div>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-gradient-to-br from-blue-600/20 to-blue-600/5 border border-blue-500/20 p-6 rounded-2xl">
                    <Users className="w-8 h-8 text-blue-400 mb-2" />
                    <p className="text-sm text-blue-300 mb-1">Total Squad</p>
                    <p className="text-3xl font-black text-white">{team.players.length}</p>
                </div>
                <div className="bg-gradient-to-br from-green-600/20 to-green-600/5 border border-green-500/20 p-6 rounded-2xl">
                    <DollarSign className="w-8 h-8 text-green-400 mb-2" />
                    <p className="text-sm text-green-300 mb-1">Budget Left</p>
                    <p className="text-3xl font-black text-white">₹{(team.budget - team.purseSpent).toLocaleString()}Cr</p>
                </div>
                <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/5 border border-purple-500/20 p-6 rounded-2xl">
                    <Target className="w-8 h-8 text-purple-400 mb-2" />
                    <p className="text-sm text-purple-300 mb-1">Batsmen</p>
                    <p className="text-3xl font-black text-white">{categoryStats.BATSMAN || 0}</p>
                </div>
                <div className="bg-gradient-to-br from-orange-600/20 to-orange-600/5 border border-orange-500/20 p-6 rounded-2xl">
                    <Shield className="w-8 h-8 text-orange-400 mb-2" />
                    <p className="text-sm text-orange-300 mb-1">Bowlers</p>
                    <p className="text-3xl font-black text-white">{categoryStats.BOWLER || 0}</p>
                </div>
            </div>

            {/* Squad Table */}
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/10">
                    <h2 className="text-2xl font-bold">Current Squad</h2>
                    <p className="text-gray-400 text-sm">Players directly assigned to this team</p>
                </div>
                <table className="w-full">
                    <thead className="bg-black/50 border-b border-white/10">
                        <tr>
                            <th className="p-4 text-left text-gray-400 font-semibold">Player</th>
                            <th className="p-4 text-left text-gray-400 font-semibold">Category</th>
                            <th className="p-4 text-left text-gray-400 font-semibold">Price</th>
                            <th className="p-4 text-left text-gray-400 font-semibold">Type</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {team.players.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="p-8 text-center text-gray-500 italic">
                                    No players assigned yet. Click "Assign Player" to add players to the squad.
                                </td>
                            </tr>
                        ) : (
                            team.players.map((player) => (
                                <tr key={player.id} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4 font-semibold text-white">{player.name}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs border ${player.category === 'BATSMAN' ? 'border-blue-500/30 text-blue-400 bg-blue-500/10' :
                                                player.category === 'BOWLER' ? 'border-green-500/30 text-green-400 bg-green-500/10' :
                                                    player.category === 'ALL_ROUNDER' ? 'border-purple-500/30 text-purple-400 bg-purple-500/10' :
                                                        'border-orange-500/30 text-orange-400 bg-orange-500/10'
                                            }`}>
                                            {player.category}
                                        </span>
                                    </td>
                                    <td className="p-4 font-mono text-green-400 font-bold">₹{player.soldPrice || player.basePrice}L</td>
                                    <td className="p-4">
                                        <span className="text-xs px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">
                                            Direct Assignment
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Assign Player Modal */}
            {showAssignModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-[#111] border border-white/10 p-8 rounded-3xl w-full max-w-md shadow-2xl"
                    >
                        <h3 className="text-2xl font-bold mb-2">Assign Player to {team.name}</h3>
                        <p className="text-gray-400 text-sm mb-6">Only non-auction pool players can be directly assigned</p>

                        <form onSubmit={handleAssignPlayer} className="space-y-6">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2 font-medium">Select Player</label>
                                <select
                                    value={selectedPlayer}
                                    onChange={(e) => setSelectedPlayer(e.target.value)}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                    required
                                >
                                    <option value="">Choose a player...</option>
                                    {availablePlayers.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} - {p.category} (₹{p.basePrice}L)
                                        </option>
                                    ))}
                                </select>
                                {availablePlayers.length === 0 && (
                                    <p className="text-yellow-400 text-xs mt-2">⚠️ No available players. All non-auction players are already assigned.</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowAssignModal(false)}
                                    className="px-6 py-2 text-gray-400 hover:text-white transition-colors font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!selectedPlayer}
                                    className="px-8 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold shadow-lg shadow-blue-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Assign Player
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    )
}
