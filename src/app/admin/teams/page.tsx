'use client'

import { useState, useEffect } from 'react'
import { Plus, DollarSign, User, Pencil, Trash2, Image as ImageIcon, Users } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

interface Team {
    id: string
    name: string
    logoUrl?: string
    budget: number
    purseSpent: number
    userId: string | null
    seasonId: string
    season: { name: string }
    user: { username: string } | null
    players: any[]
}

interface Season { id: string; name: string }

export default function TeamsPage() {
    const [teams, setTeams] = useState<Team[]>([])
    const [seasons, setSeasons] = useState<Season[]>([])
    const [showModal, setShowModal] = useState(false)
    const [showEditModal, setShowEditModal] = useState(false)
    const [editingTeam, setEditingTeam] = useState<Team | null>(null)
    const [loading, setLoading] = useState(true)

    // Form State
    const [name, setName] = useState('')
    const [logoUrl, setLogoUrl] = useState('')
    const [budget, setBudget] = useState('')
    const [seasonId, setSeasonId] = useState('')

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [teamsRes, seasonsRes] = await Promise.all([
                fetch('/api/teams'),
                fetch('/api/seasons')
            ])
            const teamsData = await teamsRes.json()
            const seasonsData = await seasonsRes.json()

            setTeams(teamsData)
            setSeasons(seasonsData)
            if (seasonsData.length > 0) setSeasonId(seasonsData[0].id)
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        const res = await fetch('/api/teams', {
            method: 'POST',
            body: JSON.stringify({ name, logoUrl, budget, seasonId }),
            headers: { 'Content-Type': 'application/json' }
        })
        if (res.ok) {
            setShowModal(false)
            fetchData()
            setName('')
            setLogoUrl('')
            setBudget('')
        }
    }

    const openEditModal = (team: Team) => {
        setEditingTeam(team)
        setName(team.name)
        setLogoUrl(team.logoUrl || '')
        setBudget(team.budget.toString())
        setShowEditModal(true)
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingTeam) return

        const res = await fetch(`/api/teams/${editingTeam.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ name, logoUrl, budget }),
            headers: { 'Content-Type': 'application/json' }
        })
        if (res.ok) {
            setShowEditModal(false)
            fetchData()
        }
    }

    const handleDelete = async (id: string, teamName: string) => {
        if (!confirm(`Delete ${teamName}? This action cannot be undone.`)) return
        await fetch(`/api/teams/${id}`, { method: 'DELETE' })
        fetchData()
    }

    if (loading) return <div className="text-white">Loading teams...</div>

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold">Teams</h2>
                    <p className="text-gray-400">Manage auction teams and budgets</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Add Team
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teams.map((team) => (
                    <motion.div
                        key={team.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 p-6 rounded-2xl hover:border-blue-500/30 transition-all group relative overflow-hidden"
                    >
                        {/* Logo Background */}
                        {team.logoUrl && (
                            <div className="absolute top-0 right-0 w-32 h-32 opacity-5 group-hover:opacity-10 transition-opacity">
                                <img src={team.logoUrl} alt="" className="w-full h-full object-contain" />
                            </div>
                        )}

                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    {team.logoUrl && (
                                        <img src={team.logoUrl} alt={team.name} className="w-12 h-12 object-contain rounded-lg bg-white/5 p-1" />
                                    )}
                                    <div>
                                        <h3 className="text-xl font-bold text-white">{team.name}</h3>
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                            {team.season?.name}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 mb-4">
                                <div className="flex items-center gap-3 text-gray-300">
                                    <DollarSign className="w-4 h-4 text-green-400" />
                                    <span>Budget: <span className="text-white font-mono font-bold">₹{team.budget.toLocaleString()} Cr</span></span>
                                </div>

                                <div className="flex items-center gap-3 text-gray-300">
                                    <DollarSign className="w-4 h-4 text-orange-400" />
                                    <span>Spent: <span className="text-white font-mono font-bold">₹{team.purseSpent?.toLocaleString() || 0} Cr</span></span>
                                </div>

                                <div className="flex items-center gap-3 text-gray-300">
                                    <User className="w-4 h-4 text-blue-400" />
                                    <span>Squad: <span className="text-white font-bold">{team.players?.length || 0}</span></span>
                                </div>

                                <div className="flex items-center gap-3 text-gray-300">
                                    <User className="w-4 h-4 text-purple-400" />
                                    <span>Manager: <span className="text-white">{team.user?.username || 'Unassigned'}</span></span>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-4 border-t border-white/10">
                                <Link
                                    href={`/admin/teams/${team.id}/squad`}
                                    className="flex-1 p-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-lg transition-colors flex items-center justify-center gap-2"
                                >
                                    <Users className="w-4 h-4" />
                                    Squad
                                </Link>
                                <button
                                    onClick={() => openEditModal(team)}
                                    className="flex-1 p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-colors flex items-center justify-center gap-2"
                                >
                                    <Pencil className="w-4 h-4" />
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(team.id, team.name)}
                                    className="flex-1 p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors flex items-center justify-center gap-2"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Create Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="bg-[#111] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl"
                        >
                            <h3 className="text-xl font-bold mb-4">Create New Team</h3>
                            <form onSubmit={handleCreate} className="space-y-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Team Name</label>
                                    <input
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-white"
                                        placeholder="e.g. Mumbai Indians"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Logo URL (Optional)</label>
                                    <input
                                        value={logoUrl}
                                        onChange={e => setLogoUrl(e.target.value)}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-white"
                                        placeholder="https://example.com/logo.png"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Budget (Cr)</label>
                                    <input
                                        type="number"
                                        value={budget}
                                        onChange={e => setBudget(e.target.value)}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-white"
                                        placeholder="1000"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Season</label>
                                    <select
                                        value={seasonId}
                                        onChange={e => setSeasonId(e.target.value)}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-white"
                                    >
                                        {seasons.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>

                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                                    >Cancel</button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition-all"
                                    >Create Team</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Edit Modal */}
            <AnimatePresence>
                {showEditModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-[#111] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl"
                        >
                            <h3 className="text-xl font-bold mb-4">Edit Team</h3>
                            <form onSubmit={handleEdit} className="space-y-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Team Name</label>
                                    <input
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-white"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Logo URL (Optional)</label>
                                    <input
                                        value={logoUrl}
                                        onChange={e => setLogoUrl(e.target.value)}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-white"
                                        placeholder="https://example.com/logo.png"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Budget (Cr)</label>
                                    <input
                                        type="number"
                                        value={budget}
                                        onChange={e => setBudget(e.target.value)}
                                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-white"
                                        required
                                    />
                                </div>

                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowEditModal(false)}
                                        className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                                    >Cancel</button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition-all"
                                    >Save Changes</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}
