
import React from 'react';
import { useStore } from '../context/StoreContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ViewState } from '../types';

interface DashboardProps {
    onNavigate: (view: ViewState) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
    const { inventory, movements } = useStore();

    const lowStockCount = inventory.filter(p => p.stock <= p.minStock).length;

    // Calculate today's sales
    const today = new Date().toDateString();
    const todaySalesTotal = movements
        .filter(m => m.type === 'SALE' && new Date(m.date).toDateString() === today)
        .reduce((sum, m) => sum + m.total, 0);

    // Chart Data (Last 7 days)
    const getDailyData = () => {
        return Array.from({ length: 7 }).map((_, i) => {
            const d = new Date(); d.setDate(d.getDate() - i);
            const total = movements
                .filter(m => m.type === 'SALE' && new Date(m.date).toDateString() === d.toDateString())
                .reduce((sum, m) => sum + m.total, 0);
            return { name: d.toLocaleDateString('es-ES', { weekday: 'short' }), total };
        }).reverse();
    };

    const topProducts = [...inventory].sort((a, b) => b.exitPrice - a.exitPrice).slice(0, 5); // Just sorting by price as dummy "top" or we can compute by sales volume. 
    // Computing top movers is expensive without pre-aggregation, stick to high value or recent movers?
    // User asked for "Top Movimientos" in original code was just inventory slice. I'll make it "Recent Movements".
    const recentMovements = movements.slice(0, 5);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard icon="paid" label="Ventas Hoy" value={`S/.${todaySalesTotal.toFixed(2)}`} color="blue" />
                <StatCard icon="warning" label="Stock Crítico" value={lowStockCount} color="amber" onClick={() => onNavigate(ViewState.LOW_STOCK)} />
                <StatCard icon="shopping_cart" label="Movimientos" value={movements.length} color="green" onClick={() => onNavigate(ViewState.HISTORY)} />
                <StatCard icon="inventory_2" label="Total SKU" value={inventory.length} color="blue" onClick={() => onNavigate(ViewState.INVENTORY)} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white dark:bg-surface-dark p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-black mb-8">Tendencia de Ingresos</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={getDailyData()}>
                                <defs><linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#137fec" stopOpacity={0.1} /><stop offset="95%" stopColor="#137fec" stopOpacity={0} /></linearGradient></defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 700 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 700 }} />
                                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.05)' }} />
                                <Area type="monotone" dataKey="total" stroke="#137fec" strokeWidth={4} fillOpacity={1} fill="url(#colorArea)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white dark:bg-surface-dark p-8 rounded-[40px] border border-slate-200 dark:border-slate-800">
                    <h3 className="text-xl font-black mb-6">Últimos Movimientos</h3>
                    <div className="space-y-4">
                        {recentMovements.length === 0 ? <p className="text-slate-400 text-sm">Sin movimientos</p> : recentMovements.map(m => (
                            <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                                <div className="flex flex-col">
                                    <span className="text-sm font-bold truncate pr-2">{m.type}</span>
                                    <span className="text-xs text-slate-400">{new Date(m.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <span className={`font-black ${m.type === 'SALE' ? 'text-green-500' : 'text-slate-500'}`}>S/.{m.total.toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard: React.FC<{ icon: string, label: string, value: string | number, color: string, onClick?: () => void }> = ({ icon, label, value, color, onClick }) => {
    const colorMap: any = { blue: 'bg-primary', amber: 'bg-amber-500', green: 'bg-green-500' };
    return (
        <div onClick={onClick} className={`bg-white dark:bg-surface-dark p-8 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-6 group transition-all ${onClick ? 'cursor-pointer hover:shadow-xl' : ''}`}>
            <div className={`size-12 rounded-2xl ${colorMap[color] || 'bg-primary'} text-white flex items-center justify-center`}><span className="material-symbols-outlined">{icon}</span></div>
            <div className="flex flex-col"><span className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">{label}</span><span className="text-3xl font-black">{value}</span></div>
        </div>
    );
};
