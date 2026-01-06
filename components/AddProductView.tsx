
import React, { useState, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { GeminiAssistant } from '../geminiService';

export const AddProductView: React.FC = () => {
    const { addProduct, inventory, addMovement } = useStore();
    const [mode, setMode] = useState<'MANUAL' | 'AI'>('MANUAL');
    const [newProduct, setNewProduct] = useState<Partial<Product>>({
        name: '', category: '', id: '', entryPrice: 0, exitPrice: 0, stock: 0, minStock: 5,
        image: ''
    });

    // AI State
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [scannedProducts, setScannedProducts] = useState<Product[]>([]);
    const [showBulkModal, setShowBulkModal] = useState(false);
    const assistantRef = useRef<GeminiAssistant | null>(null);

    const handleManualAdd = () => {
        if (!newProduct.name || !newProduct.id) { alert("Nombre y Código obligatorios."); return; }
        const productToAdd: Product = {
            id: newProduct.id, name: newProduct.name, category: newProduct.category || 'General',
            entryPrice: Number(newProduct.entryPrice) || 0, exitPrice: Number(newProduct.exitPrice) || 0,
            stock: Number(newProduct.stock) || 0, minStock: Number(newProduct.minStock) || 5,
            image: ''
        };
        addProduct(productToAdd);
        if (productToAdd.stock > 0) {
            addMovement({
                id: `INIT-${Date.now()}`,
                date: new Date().toISOString(),
                type: 'RESTOCK',
                items: [{ productId: productToAdd.id, name: productToAdd.name, quantity: productToAdd.stock, price: productToAdd.exitPrice }],
                total: 0,
                notes: 'Stock Inicial Manual',
                user: 'Admin'
            });
        }
        alert('Producto agregado');
        setNewProduct({ name: '', category: '', id: '', entryPrice: 0, exitPrice: 0, stock: 0, minStock: 5, image: '' });
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsAiLoading(true);
        if (!assistantRef.current) {
            assistantRef.current = new GeminiAssistant(inventory);
        }

        const reader = new FileReader();
        reader.onload = async () => {
            try {
                const base64 = (reader.result as string).split(',')[1];
                const extracted = await assistantRef.current!.analyzeInvoiceImage(base64);

                if (extracted && extracted.length > 0) {
                    const products: Product[] = extracted.map((p: any) => ({
                        id: p.id || `GEN-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                        name: p.name || 'Producto Desconocido',
                        category: p.category || 'General',
                        entryPrice: Number(p.entryPrice) || 0,
                        exitPrice: Number(p.exitPrice) || 0, // AI suggests price, user edits
                        stock: Number(p.stock) || 0,
                        minStock: 5,
                        image: ''
                    }));
                    setScannedProducts(products);
                    setShowBulkModal(true);
                } else {
                    alert("No se pudieron detectar productos.");
                }
            } catch (error) {
                console.error(error);
                alert("Error al procesar la imagen.");
            } finally {
                setIsAiLoading(false);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleBulkSave = () => {
        scannedProducts.forEach(p => {
            addProduct(p);
            if (p.stock > 0) {
                addMovement({
                    id: `INIT-${Date.now()}-${Math.random()}`,
                    date: new Date().toISOString(),
                    type: 'RESTOCK',
                    items: [{ productId: p.id, name: p.name, quantity: p.stock, price: p.exitPrice }],
                    total: 0,
                    notes: 'Stock Inicial Masivo',
                    user: 'Admin'
                });
            }
        });
        setShowBulkModal(false);
        setScannedProducts([]);
        alert(`${scannedProducts.length} productos agregados.`);
    };

    const updateScannedProduct = (index: number, field: keyof Product, value: any) => {
        const updated = [...scannedProducts];
        updated[index] = { ...updated[index], [field]: value };
        setScannedProducts(updated);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 relative">
            {/* Main View */}
            <div className="flex gap-4 mb-4">
                <button onClick={() => setMode('MANUAL')} className={`px-6 py-3 rounded-2xl font-black transition-all ${mode === 'MANUAL' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-800 text-slate-500'}`}>Manual</button>
                <button onClick={() => setMode('AI')} className={`px-6 py-3 rounded-2xl font-black transition-all ${mode === 'AI' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-800 text-slate-500'}`}>Por Factura (AI)</button>
            </div>

            {mode === 'MANUAL' ? (
                <div className="bg-white dark:bg-surface-dark p-10 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl">
                    <h3 className="text-2xl font-black mb-8 flex items-center gap-3"><span className="material-symbols-outlined text-primary">edit_note</span> Registro Manual</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputField label="Nombre" value={newProduct.name} onChange={v => setNewProduct(p => ({ ...p, name: v }))} />
                        <InputField label="Categoría" value={newProduct.category} onChange={v => setNewProduct(p => ({ ...p, category: v }))} />
                        <InputField label="Código / ID" value={newProduct.id} onChange={v => setNewProduct(p => ({ ...p, id: v }))} />
                        <InputField label="Stock Inicial" type="number" value={newProduct.stock} onChange={v => setNewProduct(p => ({ ...p, stock: v }))} />
                        <InputField label="Precio Costo" type="number" value={newProduct.entryPrice} onChange={v => setNewProduct(p => ({ ...p, entryPrice: v }))} />
                        <InputField label="Precio Venta" type="number" value={newProduct.exitPrice} onChange={v => setNewProduct(p => ({ ...p, exitPrice: v }))} />
                    </div>
                    <button onClick={handleManualAdd} className="w-full h-16 bg-primary text-white rounded-3xl font-black text-lg mt-10 shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3">
                        <span className="material-symbols-outlined">save</span> Guardar Producto
                    </button>
                </div>
            ) : (
                <div className="bg-gradient-to-br from-primary to-blue-700 p-10 rounded-[40px] text-white shadow-2xl max-w-2xl">
                    <h3 className="text-2xl font-black mb-10 flex items-center gap-3"><span className="material-symbols-outlined text-3xl">auto_awesome</span> Escanear Factura</h3>
                    <div className="grid grid-cols-1 gap-6">
                        <label className="h-40 rounded-[32px] bg-white/10 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center gap-3 hover:bg-white/20 transition-all cursor-pointer">
                            <span className="material-symbols-outlined text-5xl">receipt_long</span>
                            <span className="text-xs font-black uppercase tracking-widest">Subir Imagen</span>
                            {isAiLoading ? (
                                <span className="text-xs font-bold animate-pulse mt-2">Analizando...</span>
                            ) : (
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                            )}
                        </label>
                    </div>
                </div>
            )}

            {/* Bulk Edit Modal */}
            {showBulkModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6">
                    <div className="bg-white dark:bg-surface-dark w-full max-w-5xl max-h-[90vh] rounded-[40px] overflow-hidden flex flex-col shadow-2xl">
                        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                            <h3 className="text-2xl font-black">Revisar Productos Detectados</h3>
                            <button onClick={() => setShowBulkModal(false)} className="size-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"><span className="material-symbols-outlined">close</span></button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                            <table className="w-full text-left">
                                <thead className="text-xs uppercase text-slate-400 font-black">
                                    <tr>
                                        <th className="pb-4">Producto</th>
                                        <th className="pb-4">Categoría</th>
                                        <th className="pb-4 w-24">Cant.</th>
                                        <th className="pb-4 w-32">P. Compra</th>
                                        <th className="pb-4 w-32">P. Venta</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {scannedProducts.map((p, idx) => (
                                        <tr key={idx}>
                                            <td className="py-4 pr-4"><input className="w-full bg-slate-50 rounded-xl px-4 py-2 font-bold text-sm" value={p.name} onChange={e => updateScannedProduct(idx, 'name', e.target.value)} /></td>
                                            <td className="py-4 pr-4"><input className="w-full bg-slate-50 rounded-xl px-4 py-2 font-bold text-sm" value={p.category} onChange={e => updateScannedProduct(idx, 'category', e.target.value)} /></td>
                                            <td className="py-4 pr-4"><input type="number" className="w-full bg-slate-50 rounded-xl px-4 py-2 font-bold text-sm" value={p.stock} onChange={e => updateScannedProduct(idx, 'stock', Number(e.target.value))} /></td>
                                            <td className="py-4 pr-4"><input type="number" className="w-full bg-slate-50 rounded-xl px-4 py-2 font-bold text-sm" value={p.entryPrice} onChange={e => updateScannedProduct(idx, 'entryPrice', Number(e.target.value))} /></td>
                                            <td className="py-4 pr-4"><input type="number" className="w-full bg-slate-50 rounded-xl px-4 py-2 font-bold text-sm text-primary" value={p.exitPrice} onChange={e => updateScannedProduct(idx, 'exitPrice', Number(e.target.value))} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
                            <button onClick={handleBulkSave} className="px-8 py-4 bg-green-600 text-white rounded-2xl font-black shadow-lg hover:bg-green-700 transition-all flex items-center gap-2">
                                <span className="material-symbols-outlined">check_circle</span> Confirmar y Agregar Todo
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const InputField: React.FC<{ label: string, value: any, type?: string, onChange: (v: any) => void }> = ({ label, value, type = "text", onChange }) => (
    <div className="flex flex-col gap-2">
        <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest px-1">{label}</label>
        <input type={type} className="h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl px-5 border-none focus:ring-2 focus:ring-primary font-bold" value={value} onChange={e => onChange(e.target.value)} />
    </div>
);
