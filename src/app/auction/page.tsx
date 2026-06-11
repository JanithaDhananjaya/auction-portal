'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { Gavel, User, DollarSign, Clock, Trophy, SkipForward, CheckCircle, RefreshCcw } from 'lucide-react'

export default function AuctionRoom() {
    const { data: session } = useSession()
    const [gameState, setGameState] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [bidding, setBidding] = useState(false)
    const pollingRef = useRef<NodeJS.Timeout | null>(null)

    const isAdmin = session?.user?.role === 'ADMIN'

    useEffect(() => {
        fetchState()
        pollingRef.current = setInterval(fetchState, 2000)
        return () => {
            if (pollingRef.current) clearInterval(pollingRef.current)
        }
    }, [])

    const fetchState = async () => {
        try {
            const res = await fetch('/api/auction')
            const data = await res.json()
            setGameState(data)
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const handleAction = async (action: string, amount?: number) => {
        if (!gameState?.currentPlayer && action !== 'NEXT') return

        setBidding(true)
        try {
            await fetch('/api/auction', {
                method: 'POST',
                body: JSON.stringify({
                    action,
                    playerId: gameState?.currentPlayer?.id,
                    amount
                }),
                headers: { 'Content-Type': 'application/json' }
            })
            fetchState()
        } finally {
            setBidding(false)
        }
    }

    const currentPlayer = gameState?.currentPlayer
    const currentBid = currentPlayer?.bids?.[0]
    const currentPrice = currentBid?.amount || currentPlayer?.basePrice || 0

    // Calculate next bid options
    const nextBid = currentPrice + 20 // +20L Increment rule
    const nextBid2 = currentPrice + 50

    if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading Arena...</div>

    return (
        <div className="min-h-screen bg-black text-white p-4 md:p-8">
            {/* Header / Admin Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div>
                    <h1 className="text-4xl font-black bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent uppercase tracking-tighter">
                        Auction Arena
                    </h1>
                    <p className="text-gray-500 font-medium">Real-time player bidding</p>
                </div>

                {isAdmin && (
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => {
                                if (confirm('RESTART ALL? This will clear all bids and sold data.')) {
                                    handleAction('RESTART')
                                }
                            }}
                            className="bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-gray-300 transition-all active:scale-95"
                        >
                            <RefreshCcw className="w-4 h-4" />
                            Reset Auction
                        </button>
                        <button
                            onClick={() => handleAction('NEXT')}
                            className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-blue-600/20 transition-all active:scale-95"
                        >
                            <SkipForward className="w-4 h-4" />
                            Next Player
                        </button>
                        <button
                            onClick={() => handleAction('SELL')}
                            disabled={!currentPlayer}
                            className="bg-green-600 hover:bg-green-500 px-6 py-2 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-green-600/20 disabled:opacity-50 transition-all active:scale-95"
                        >
                            <CheckCircle className="w-4 h-4" />
                            Sold
                        </button>
                    </div>
                )}
            </div>

            {/* Main Arena */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">

                {/* Player Card */}
                <div className="relative">
                    <AnimatePresence mode='wait'>
                        {currentPlayer ? (
                            <motion.div
                                key={currentPlayer.id}
                                initial={{ opacity: 0, x: -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="bg-gradient-to-br from-gray-900 to-black border border-white/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px]" />

                                <div className="relative z-10">
                                    <span className="px-3 py-1 rounded-full bg-white/10 text-sm border border-white/10 mb-4 inline-block">
                                        {currentPlayer.category}
                                    </span>
                                    <h2 className="text-5xl font-black uppercase mb-2 tracking-tight">
                                        {currentPlayer.name}
                                    </h2>
                                    <p className="text-gray-400 text-lg mb-8">{currentPlayer.season?.name}</p>

                                    <div className="grid grid-cols-2 gap-4 bg-white/5 rounded-2xl p-6 border border-white/10">
                                        <div>
                                            <p className="text-gray-400 text-sm">Base Price</p>
                                            <p className="text-2xl font-mono font-bold text-white">₹{currentPlayer.basePrice}L</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-gray-400 text-sm">Current Bid</p>
                                            <p className="text-3xl font-mono font-bold text-green-400">₹{currentPrice}L</p>
                                        </div>
                                    </div>

                                    {/* Current Leader */}
                                    {currentBid && (
                                        <div className="mt-6 flex items-center gap-4 bg-blue-600/20 border border-blue-500/30 p-4 rounded-xl">
                                            <Trophy className="w-8 h-8 text-yellow-400" />
                                            <div>
                                                <p className="text-sm text-blue-300">Leading Bidder</p>
                                                <p className="text-xl font-bold">{currentBid.team.name}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="h-[400px] flex items-center justify-center bg-white/5 rounded-3xl border border-white/10"
                            >
                                <div className="text-center text-gray-400">
                                    <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                    <p className="text-xl">Waiting for next player...</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Controls */}
                <div className="space-y-6">
                    {!isAdmin && currentPlayer && (
                        <div className="bg-white/5 border border-white/10 p-8 rounded-3xl">
                            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Gavel className="w-5 h-5 text-yellow-500" />
                                Place Bid
                            </h3>

                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => handleAction('BID', nextBid)}
                                    disabled={bidding}
                                    className="py-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 font-bold text-lg shadow-lg shadow-blue-900/20 active:scale-95 transition-all disabled:opacity-50"
                                >
                                    Bid ₹{nextBid}L
                                </button>
                                <button
                                    onClick={() => handleAction('BID', nextBid2)}
                                    disabled={bidding}
                                    className="py-4 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 font-bold text-lg shadow-lg shadow-purple-900/20 active:scale-95 transition-all disabled:opacity-50"
                                >
                                    Bid ₹{nextBid2}L
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Stats / Feed */}
                    <div className="bg-zinc-900/50 border border-white/5 p-6 rounded-3xl h-[300px] overflow-hidden">
                        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Activity Feed</h3>
                        <div className="space-y-3">
                            {/* Placeholder for feed */}
                            <p className="text-gray-600 text-sm italic py-2">Waiting for bids...</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}
