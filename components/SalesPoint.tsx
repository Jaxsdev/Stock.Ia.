
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, Movement, PaymentMethod } from '../types';

export const SalesPoint: React.FC<{
    cart: { product: Product; quantity: number }[],
    onAdd: (p: Product) => void,
    onRemove: (id: string) => void,
    onPriceChange?: (id: string, newPrice: number) => void,
    onClear: () => void,
    onSuccess: () => void
}> = ({ cart, onAdd, onRemove, onPriceChange, onClear, onSuccess }) => {
    const { addMovement, userSettings } = useStore();
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('EFECTIVO');

    const total = cart.reduce((sum, item) => sum + (item.product.exitPrice * item.quantity), 0);

    const handleCheckout = () => {
        if (cart.length === 0) return;

        // Create Movement
        const movement: Movement = {
            id: `MOV-${Date.now()}`,
            date: new Date().toISOString(),
            type: 'SALE',
            items: cart.map(i => ({ productId: i.product.id, name: i.product.name, quantity: i.quantity, price: i.product.exitPrice })),
            total: total,
            paymentMethod: paymentMethod,
            user: userSettings?.name
        };

        addMovement(movement);
        onClear();
        onSuccess();
        alert(`Venta registrada con éxito via ${paymentMethod}`);
    };

    return (
        <div className="flex flex-col lg:flex-row gap-8 h-full animate-in fade-in duration-500">
            {/* Left: Cart Items (Editable) */}
            <div className="flex-1 bg-white dark:bg-surface-dark rounded-[40px] shadow-xl border border-slate-200 dark:border-slate-800 p-8 flex flex-col">
                <h3 className="text-2xl font-black mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">shopping_cart</span> Carrito de Compras</h3>
                {cart.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl opacity-50">
                        <span className="material-symbols-outlined text-6xl mb-4">remove_shopping_cart</span>
                        <p className="font-bold">Carrito Vacío</p>
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
                        {cart.map(item => (
                            <div key={item.product.id} className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl group">
                                <div className="flex-1">
                                    <h4 className="font-bold leading-tight">{item.product.name}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs font-black text-slate-400 uppercase">Precio:</span>
                                        {onPriceChange ? (
                                            <input
                                                type="number"
                                                className="w-20 bg-white dark:bg-slate-700 rounded-lg px-2 py-0.5 text-sm font-bold border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-primary"
                                                value={item.product.exitPrice}
                                                onChange={e => onPriceChange(item.product.id, Number(e.target.value))}
                                            />
                                        ) : (
                                            <span className="text-sm font-bold">S/.{item.product.exitPrice.toFixed(2)}</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 bg-white dark:bg-slate-700 p-1.5 rounded-xl shadow-sm">
                                    <button onClick={() => onRemove(item.product.id)} className="size-8 rounded-lg bg-slate-100 dark:bg-slate-600 hover:bg-red-100 hover:text-red-500 flex items-center justify-center transition-colors"><span className="material-symbols-outlined text-sm">remove</span></button>
                                    <span className="font-black w-4 text-center">{item.quantity}</span>
                                    <button onClick={() => onAdd(item.product)} className="size-8 rounded-lg bg-slate-100 dark:bg-slate-600 hover:bg-green-100 hover:text-green-500 flex items-center justify-center transition-colors"><span className="material-symbols-outlined text-sm">add</span></button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Right: Receipt / Boleta */}
            <div className="w-full lg:w-96 flex flex-col gap-6">
                <div className="bg-white dark:bg-slate-100 text-slate-900 p-8 rounded-xl shadow-2xl font-mono text-sm relative border-t-8 border-primary relative">
                    {/* Paper jagged edge effect */}
                    <div className="absolute top-0 left-0 w-full h-2 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIxMCI+PHBhdGggZD0iTTAgMTBMMTAgMEwyMCAxMFoiIGZpbGw9IiNmZmYiLz48L3N2Zz4=')] bg-repeat-x -mt-2"></div>

                    <div className="text-center mb-6">
                        <h2 className="font-black text-xl uppercase tracking-widest mb-1">BOLETA DE VENTA</h2>
                        <p className="text-xs text-slate-500">Stocky AI - Inventario Inteligente</p>
                        <p className="text-xs text-slate-500">{new Date().toLocaleString()}</p>
                    </div>

                    <div className="border-b-2 border-dashed border-slate-300 mb-4"></div>

                    <div className="space-y-2 mb-6">
                        <div className="flex justify-between font-bold text-xs uppercase text-slate-400">
                            <span>Cant. Descripcion</span>
                            <span>Total</span>
                        </div>
                        {cart.map(item => (
                            <div key={item.product.id} className="flex justify-between items-start">
                                <div>
                                    <span className="mr-2">{item.quantity}</span>
                                    <span>{item.product.name.substring(0, 18)}</span>
                                </div>
                                <span>S/.{(item.product.exitPrice * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>

                    <div className="border-b-2 border-dashed border-slate-300 mb-4"></div>

                    <div className="flex justify-between items-end mb-8">
                        <span className="font-black text-xl uppercase">Total</span>
                        <span className="font-black text-3xl">S/.{total.toFixed(2)}</span>
                    </div>

                    <div className="space-y-3">
                        <p className="text-xs font-bold uppercase text-slate-400 mb-1">Método de Pago</p>
                        <div className="grid grid-cols-3 gap-2">
                            {(['EFECTIVO', 'YAPE', 'TRANSFERENCIA'] as PaymentMethod[]).map(method => (
                                <button
                                    key={method}
                                    onClick={() => setPaymentMethod(method)}
                                    className={`py-2 rounded border font-bold text-[10px] ${paymentMethod === method ? 'border-primary bg-primary text-white' : 'border-slate-300 text-slate-500'}`}
                                >
                                    {method}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <button
                    onClick={handleCheckout}
                    disabled={cart.length === 0}
                    className="w-full h-16 bg-primary text-white rounded-2xl font-black text-xl shadow-xl shadow-primary/30 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <span className="material-symbols-outlined">print</span> Confirmar Venta
                </button>
            </div>
        </div>
    );
};
