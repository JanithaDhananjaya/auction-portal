'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Filter, Upload, FileDown, Loader2, Trash2, Pencil, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { useRef } from 'react'

interface Player {
    id: string
    name: string
    category: string
    basePrice: number
    isInAuctionPool: boolean
    status: string
    team: { name: string } | null
}
interface Season { id: string; name: string }

export default function PlayersPage() {
    const [players, setPlayers] = useState<Player[]>([])
    const [seasons, setSeasons] = useState<Season[]>([])
    const [showModal, setShowModal] = useState(false)
    const [name, setName] = useState('')
    const [category, setCategory] = useState('BATSMAN')
    const [basePrice, setBasePrice] = useState('')
    const [isInAuctionPool, setIsInAuctionPool] = useState(true)
    const [seasonId, setSeasonId] = useState('')
    const [searchQuery, setSearchQuery] = useState('')
    const [filterCategory, setFilterCategory] = useState('ALL')
    const [filterAuctionPool, setFilterAuctionPool] = useState('ALL')
    const [importing, setImporting] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Edit/Delete States
    const [editingPlayer, setEditingPlayer] = useState<Player | null>(null)
    const [deletingPlayer, setDeletingPlayer] = useState<Player | null>(null)
    const [showEditModal, setShowEditModal] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)

    // Edit Form State
    const [editName, setEditName] = useState('')
    const [editCategory, setEditCategory] = useState('')
    const [editPrice, setEditPrice] = useState('')
    const [editIsInAuctionPool, setEditIsInAuctionPool] = useState(true)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        const [pRes, sRes] = await Promise.all([
            fetch('/api/players'),
            fetch('/api/seasons')
        ])
        setPlayers(await pRes.json())
        const seasonsData = await sRes.json()
        setSeasons(seasonsData)
        if (seasonsData.length > 0) setSeasonId(seasonsData[0].id)
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        const res = await fetch('/api/players', {
            method: 'POST',
            body: JSON.stringify({ name, category, basePrice, seasonId, isInAuctionPool }),
            headers: { 'Content-Type': 'application/json' }
        })
        if (res.ok) {
            setShowModal(false)
            fetchData()
            setName('')
            setBasePrice('')
            setIsInAuctionPool(true)
        }
    }

    const handleDelete = async () => {
        if (!deletingPlayer) return
        await fetch(`/api/players/${deletingPlayer.id}`, { method: 'DELETE' })
        setDeletingPlayer(null)
        setShowDeleteModal(false)
        fetchData()
    }

    const openEditModal = (player: Player) => {
        setEditingPlayer(player)
        setEditName(player.name)
        setEditCategory(player.category)
        setEditPrice(player.basePrice.toString())
        setEditIsInAuctionPool(player.isInAuctionPool)
        setShowEditModal(true)
    }

    const handleEdit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingPlayer) return

        const res = await fetch(`/api/players/${editingPlayer.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ name: editName, category: editCategory, basePrice: editPrice, isInAuctionPool: editIsInAuctionPool }),
            headers: { 'Content-Type': 'application/json' }
        })

        if (res.ok) {
            setShowEditModal(false)
            fetchData()
        }
    }

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setImporting(true)
        const reader = new FileReader()
        reader.onload = async (event) => {
            const content = event.target?.result as string
            const lines = content.split('\n')
            const players = []

            // Simple CSV parsing: Name,Category,BasePrice
            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim()
                if (!line) continue
                const [pName, pCategory, pBasePrice] = line.split(',')
                if (pName && pCategory && pBasePrice) {
                    players.push({
                        name: pName.trim(),
                        category: pCategory.trim().toUpperCase(),
                        basePrice: pBasePrice.trim()
                    })
                }
            }

            if (players.length > 0) {
                const res = await fetch('/api/players/bulk', {
                    method: 'POST',
                    body: JSON.stringify({ players, seasonId }),
                    headers: { 'Content-Type': 'application/json' }
                })
                if (res.ok) {
                    alert(`Successfully imported ${players.length} players`)
                    fetchData()
                } else {
                    alert('Failed to import players')
                }
            } else {
                alert('No valid players found in CSV. Format: Name,Category,BasePrice')
            }
            setImporting(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
        reader.readAsText(file)
    }

    const downloadTemplate = () => {
        const csvContent = "Name,Category,BasePrice\nVirat Kohli,BATSMAN,200\nJasprit Bumrah,BOWLER,200\nHardik Pandya,ALL_ROUNDER,150"
        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'player_import_template.csv'
        a.click()
    }

    const filteredPlayers = players.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = filterCategory === 'ALL' || p.category === filterCategory
        const matchesAuctionPool = filterAuctionPool === 'ALL' ||
            (filterAuctionPool === 'AUCTION' && p.isInAuctionPool) ||
            (filterAuctionPool === 'ASSIGNED' && !p.isInAuctionPool)
        return matchesSearch && matchesCategory && matchesAuctionPool
    })

    const stats = players.reduce((acc: any, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1
        acc.total = (acc.total || 0) + 1
        return acc
    }, { ALL: 0, BATSMAN: 0, BOWLER: 0, ALL_ROUNDER: 0, WICKET_KEEPER: 0, total: 0 })

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-3xl font-bold">Players Pool</h2>
                    <p className="text-gray-400">Manage auction pool ({players.length} total players)</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={downloadTemplate}
                        className="p-2 border border-white/10 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                        title="Download Template"
                    >
                        <FileDown className="w-5 h-5" />
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        accept=".csv"
                        className="hidden"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={importing}
                        className="border border-blue-500/30 text-blue-400 hover:bg-blue-500/10 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition-colors disabled:opacity-50"
                    >
                        {importing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                        Import CSV
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition-colors whitespace-nowrap"
                    >
                        <Plus className="w-5 h-5" />
                        Add Player
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                {[
                    { label: 'Total', value: stats.total, color: 'text-white' },
                    { label: 'Batsmen', value: stats.BATSMAN, color: 'text-blue-400' },
                    { label: 'Bowlers', value: stats.BOWLER, color: 'text-green-400' },
                    { label: 'All Rounders', value: stats.ALL_ROUNDER, color: 'text-purple-400' },
                    { label: 'Keepers', value: stats.WICKET_KEEPER, color: 'text-orange-400' },
                ].map((s) => (
                    <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                        <div className="text-xs text-gray-500 mb-1">{s.label}</div>
                        <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                    </div>
                ))}
            </div>

            {/* Toolbar */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search players..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                </div>
                <div className="flex gap-2">
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="ALL">All Categories</option>
                        <option value="BATSMAN">Batsman</option>
                        <option value="BOWLER">Bowler</option>
                        <option value="ALL_ROUNDER">All Rounder</option>
                        <option value="WICKET_KEEPER">Wicket Keeper</option>
                    </select>
                    <select
                        value={filterAuctionPool}
                        onChange={(e) => setFilterAuctionPool(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="ALL">All Players</option>
                        <option value="AUCTION">🔨 Auction Pool</option>
                        <option value="ASSIGNED">👥 Direct Assigned</option>
                    </select>
                </div>
            </div>

            <div className="overflow-x-auto bg-white/5 border border-white/10 rounded-2xl">
                <table className="w-full text-left">
                    <thead className="bg-black/50 text-gray-400 border-b border-white/10">
                        <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Base Price</th>
                            <th className="p-4">Pool Status</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Team</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {filteredPlayers.map((player) => (
                            <tr key={player.id} className="hover:bg-white/5 transition-colors">
                                <td className="p-4 font-semibold">{player.name}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs border ${player.category === 'BATSMAN' ? 'border-blue-500/30 text-blue-400 bg-blue-500/10' :
                                        player.category === 'BOWLER' ? 'border-green-500/30 text-green-400 bg-green-500/10' :
                                            'border-purple-500/30 text-purple-400 bg-purple-500/10'
                                        }`}>{player.category}</span>
                                </td>
                                <td className="p-4 font-mono">₹{player.basePrice} L</td>
                                <td className="p-4">
                                    {player.isInAuctionPool ? (
                                        <span className="text-xs px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/30 font-semibold">
                                            🔨 Auction Pool
                                        </span>
                                    ) : (
                                        <span className="text-xs px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 font-semibold">
                                            👥 Direct Assigned
                                        </span>
                                    )}
                                </td>
                                <td className="p-4">
                                    <span className={`text-xs px-2 py-1 rounded-full ${player.status === 'SOLD' ? 'bg-green-500/10 text-green-400' : 'text-gray-400 bg-white/5'}`}>
                                        {player.status}
                                    </span>
                                </td>
                                <td className="p-4 text-sm text-gray-400">{player.team?.name || '-'}</td>
                                <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button
                                            onClick={() => openEditModal(player)}
                                            className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                            title="Edit Player"
                                        >
                                            <Pencil className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => {
                                                setDeletingPlayer(player)
                                                setShowDeleteModal(true)
                                            }}
                                            className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                            title="Delete Player"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredPlayers.length === 0 && (
                            <tr>
                                <td colSpan={6} className="p-8 text-center text-gray-500 italic">No players found match your criteria.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Player Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-[#111] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl"
                    >
                        <h3 className="text-xl font-bold mb-4 font-primary text-white">Add New Player</h3>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Name</label>
                                <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-white" required />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Category</label>
                                <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-white">
                                    <option value="BATSMAN">Batsman</option>
                                    <option value="BOWLER">Bowler</option>
                                    <option value="ALL_ROUNDER">All Rounder</option>
                                    <option value="WICKET_KEEPER">Wicket Keeper</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Base Price (Lakhs)</label>
                                <input type="number" value={basePrice} onChange={e => setBasePrice(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-white" required />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Pool Status</label>
                                <select
                                    value={isInAuctionPool ? 'true' : 'false'}
                                    onChange={e => setIsInAuctionPool(e.target.value === 'true')}
                                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                >
                                    <option value="true">🔨 Auction Pool</option>
                                    <option value="false">👥 Direct Assignment</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition-all">Add Player</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Edit Player Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-[#111] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl"
                    >
                        <h3 className="text-xl font-bold mb-4 font-primary text-white">Edit Player Details</h3>
                        <form onSubmit={handleEdit} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Name</label>
                                <input
                                    value={editName}
                                    onChange={e => setEditName(e.target.value)}
                                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Category</label>
                                <select
                                    value={editCategory}
                                    onChange={e => setEditCategory(e.target.value)}
                                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                >
                                    <option value="BATSMAN">Batsman</option>
                                    <option value="BOWLER">Bowler</option>
                                    <option value="ALL_ROUNDER">All Rounder</option>
                                    <option value="WICKET_KEEPER">Wicket Keeper</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Base Price (Lakhs)</label>
                                <input
                                    type="number"
                                    value={editPrice}
                                    onChange={e => setEditPrice(e.target.value)}
                                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Pool Status</label>
                                <select
                                    value={editIsInAuctionPool ? 'true' : 'false'}
                                    onChange={e => setEditIsInAuctionPool(e.target.value === 'true')}
                                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                >
                                    <option value="true">🔨 Auction Pool</option>
                                    <option value="false">👥 Direct Assignment</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition-all"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-[#111] border border-red-500/20 p-8 rounded-2xl w-full max-w-sm shadow-2xl text-center"
                    >
                        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                            <AlertCircle className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-white">Delete Player?</h3>
                        <p className="text-gray-400 mb-8">
                            Are you sure you want to delete <span className="text-white font-semibold">"{deletingPlayer?.name}"</span>? This action cannot be undone.
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-white font-semibold transition-colors shadow-lg shadow-red-600/20"
                            >
                                Delete
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    )
}
