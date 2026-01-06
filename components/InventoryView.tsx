
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';

export const InventoryView: React.FC<{ onAddToCart: (p: Product) => void, showLowStockOnly?: boolean }> = ({ onAddToCart, showLowStockOnly = false }) => {
    const { inventory, updateProduct, deleteProduct } = useStore();
    const [filter, setFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [isEditing, setIsEditing] = useState(false);

    const categories = ['ALL', ...Array.from(new Set(inventory.map(p => p.category)))];

    const filteredInventory = inventory.filter(p => {
        const matchesText = p.name.toLowerCase().includes(filter.toLowerCase()) || p.id.toLowerCase().includes(filter.toLowerCase());
        const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
        const matchesLowStock = !showLowStockOnly || p.stock <= p.minStock;
        return matchesText && matchesCategory && matchesLowStock;
    });

    const getStockColor = (stock: number, min: number) => {
        if (stock === 0) return 'bg-red-500 text-white';
        if (stock <= min) return 'bg-yellow-400 text-yellow-900';
        return 'bg-green-100 text-green-600';
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row gap-4 justify-between bg-white dark:bg-surface-dark p-6 rounded-[32px] border border-slate-200 dark:border-slate-800">
                <input
                    placeholder="Buscar por nombre o código..."
                    className="flex-1 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl px-5 border-none font-bold"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                />
                <select
                    className="h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl px-5 border-none font-bold"
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                >
                    {categories.map(c => <option key={c} value={c}>{c === 'ALL' ? 'Todas las Categorías' : c}</option>)}
                </select>
                <button
                    onClick={() => setIsEditing(!isEditing)}
                    className={`h-12 px-6 rounded-2xl font-black flex items-center gap-2 transition-all ${isEditing ? 'bg-primary text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
                >
                    <span className="material-symbols-outlined">{isEditing ? 'check' : 'edit'}</span>
                    {isEditing ? 'Terminar Edición' : 'Editar Lista'}
                </button>
            </div>

            <div className="bg-white dark:bg-surface-dark rounded-[40px] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                        <tr>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Código</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Producto</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest text-center">Stock</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Precio Entrada</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest">Precio Venta</th>
                            <th className="p-6 text-[11px] font-black uppercase text-slate-400 tracking-widest text-right">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredInventory.map(p => (
                            <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                <td className="p-6 font-mono text-xs font-bold text-slate-500">{p.id}</td>
                                <td className="p-6">
                                    <div className="flex flex-col">
                                        {isEditing ? (
                                            <input className="font-bold bg-slate-100 dark:bg-slate-800 rounded px-2 py-1 mb-1 w-full" value={p.name} onChange={e => updateProduct({ ...p, name: e.target.value })} />
                                        ) : (
                                            <span className="font-bold">{p.name}</span>
                                        )}
                                        <span className="text-[10px] text-slate-400 font-bold uppercase">{p.category}</span>
                                    </div>
                                </td>
                                <td className="p-6 text-center">
                                    {isEditing ? (
                                        <input type="number" className="w-20 text-center font-bold bg-slate-100 dark:bg-slate-800 rounded px-2 py-1" value={p.stock} onChange={e => updateProduct({ ...p, stock: Number(e.target.value) })} />
                                    ) : (
                                        <span className={`inline-block whitespace-nowrap min-w-[60px] text-center px-3 py-1.5 rounded-full text-[11px] font-black ${getStockColor(p.stock, p.minStock)}`}>
                                            {p.stock} UN
                                        </span>
                                    )}
                                </td>
                                <td className="p-6 font-bold text-slate-500">
                                    {isEditing ? (
                                        <input type="number" className="w-24 bg-slate-100 dark:bg-slate-800 rounded px-2 py-1" value={p.entryPrice} onChange={e => updateProduct({ ...p, entryPrice: Number(e.target.value) })} />
                                    ) : (
                                        `S/.${p.entryPrice.toFixed(2)}`
                                    )}
                                </td>
                                <td className="p-6 font-black text-primary">
                                    {isEditing ? (
                                        <input type="number" className="w-24 bg-slate-100 dark:bg-slate-800 rounded px-2 py-1 text-primary" value={p.exitPrice} onChange={e => updateProduct({ ...p, exitPrice: Number(e.target.value) })} />
                                    ) : (
                                        `S/.${p.exitPrice.toFixed(2)}`
                                    )}
                                </td>
                                <td className="p-6 text-right flex items-center justify-end gap-2">
                                    <button onClick={() => onAddToCart(p)} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-primary hover:text-white transition-all" title="Agregar al carrito">
                                        <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                                    </button>
                                    {isEditing && (
                                        <button
                                            onClick={() => {
                                                if (confirm(`¿Eliminar ${p.name}?`)) {
                                                    deleteProduct(p.id);
                                                }
                                            }}
                                            className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm animate-in zoom-in duration-200"
                                            title="Eliminar producto"
                                        >
                                            <span className="material-symbols-outlined text-[20px]">delete</span>
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {filteredInventory.length === 0 && (
                            <tr>
                                <td colSpan={6} className="p-10 text-center text-slate-400 font-bold">No se encontraron productos</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
