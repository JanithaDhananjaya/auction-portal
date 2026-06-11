import { UI_LABELS } from '@/constants/messages'

export default function AdminDashboard() {
    return (
        <div>
            <h2 className="text-3xl font-bold mb-8">{UI_LABELS.DASHBOARD_OVERVIEW}</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: UI_LABELS.TOTAL_TEAMS, value: '0', color: 'from-blue-600 to-cyan-400' },
                    { label: UI_LABELS.REGISTERED_PLAYERS, value: '0', color: 'from-purple-600 to-pink-400' },
                    { label: UI_LABELS.TOTAL_PURSE, value: '₹0 Cr', color: 'from-amber-500 to-orange-400' },
                ].map((stat, i) => (
                    <div key={i} className={`p-6 rounded-2xl bg-gradient-to-br ${stat.color} bg-opacity-10 border border-white/10 relative overflow-hidden group`}>
                        <div className="absolute inset-0 bg-black/40" />
                        <div className="relative z-10">
                            <p className="text-gray-200">{stat.label}</p>
                            <h3 className="text-4xl font-bold mt-2">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
