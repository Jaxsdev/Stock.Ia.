
import React from 'react';
import { useStore } from '../context/StoreContext';
import { Movement } from '../types';

export const MovementsView: React.FC = () => {
    const { movements, addMovement, updateStock } = useStore();

    const handleReturn = (movement: Movement) => {
        if (movement.type !== 'SALE') return;
        if (!confirm('¿Confirmar DEVOLUCIÓN de esta venta? El stock será repuesto.')) return;

        const returnMovement: Movement = {
            id: `RET-${Date.now()}`,
            date: new Date().toISOString(),
            type: 'RETURN',
            items: movement.items,
            total: -movement.total, // Negative total represents refund
            notes: `Devolución de venta ${movement.id}`,
            user: movement.user
        };

        addMovement(returnMovement);
        // Stock update handled in addMovement logic in StoreContext or manually here?
        // In StoreContext I added logic: if RESTOCK or RETURN -> add stock.
        // So addMovement(returnMovement) handles it.
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-white dark:bg-surface-dark rounded-[40px] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                        <tr>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">ID</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Fecha</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Tipo</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Detalle</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Pago</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest text-right">Total</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest text-right">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {movements.map(m => (
                            <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                <td className="p-6 font-mono text-xs font-bold text-slate-500">{m.id.slice(-8)}</td>
                                <td className="p-6 font-bold text-sm">{new Date(m.date).toLocaleString()}</td>
                                <td className="p-6">
                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${m.type === 'SALE' ? 'bg-green-100 text-green-700' :
                                        m.type === 'RETURN' ? 'bg-red-100 text-red-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                        {m.type === 'SALE' ? 'VENTA' : m.type === 'RETURN' ? 'DEVOLUCIÓN' : m.type}
                                    </span>
                                </td>
                                <td className="p-6 text-xs text-slate-600 font-medium whitespace-pre-line">
                                    {m.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                                </td>
                                <td className="p-6 font-bold text-sm text-slate-500">{m.paymentMethod || '-'}</td>
                                <td className="p-6 text-right font-black text-slate-800 dark:text-white">
                                    {m.total > 0 ? `S/.${m.total.toFixed(2)}` : `-S/.${Math.abs(m.total).toFixed(2)}`}
                                </td>
                                <td className="p-6 text-right">
                                    {m.type === 'SALE' && (
                                        <button onClick={() => handleReturn(m)} className="px-3 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-black hover:bg-red-100 transition-all border border-red-100" title="Devolución">
                                            DEVOLVER
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
