
import React, { useState, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { exportDatabase, importDatabase } from '../utils/excelHelper';


export const SettingsView: React.FC = () => {
    const { userSettings, updateSettings, inventory, movements, setDatabase, clearDatabase } = useStore();
    const [name, setName] = useState(userSettings?.name || '');
    const [password, setPassword] = useState(userSettings?.password || '');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSaveProfile = () => {
        updateSettings({ name, password });
        alert('Perfil actualizado');
    };

    const handleExport = () => {
        exportDatabase(inventory, movements);
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                const data = await importDatabase(file);
                // Ask confirmation?
                if (confirm(`Se han encontrado ${data.inventory.length} productos y ${data.movements.length} movimientos. ¿Deseas reemplazar la base de datos actual?`)) {
                    setDatabase(data);
                    alert('Base de datos importada correctamente.');
                }
            } catch (err) {
                console.error(err);
                alert('Error al leer el archivo Excel.');
            }
        }
    };

    const handleClearDatabase = () => {
        if (confirm('¿ESTÁS SEGURO? Esto borrará todos los productos y movimientos. Esta acción no se puede deshacer.')) {
            clearDatabase();
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-white dark:bg-surface-dark p-10 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-xl font-black mb-6">Perfil de Usuario</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="flex flex-col gap-2">
                        <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest px-1">Nombre</label>
                        <input className="h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl px-5 border-none font-bold" value={name} onChange={e => setName(e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest px-1">Contraseña</label>
                        <input type="password" className="h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl px-5 border-none font-bold" value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                </div>
                <button onClick={handleSaveProfile} className="px-8 py-4 bg-primary text-white rounded-2xl font-black shadow-lg active:scale-95 transition-all">Guardar Cambios</button>
            </div>

            <div className="bg-white dark:bg-surface-dark p-10 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-xl font-black mb-6">Configuración de la Nube (Excel/Google Sheets)</h3>
                <p className="text-slate-500 mb-6 text-sm">Configura la sincronización automática con tu hoja de cálculo en la nube.</p>

                <div className="space-y-6">
                    <div className="flex flex-col gap-2">
                        <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest px-1">URL de la API / Script de Google Sheets</label>
                        <input
                            className="h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl px-5 border-none font-bold"
                            placeholder="https://script.google.com/macros/s/..."
                            value={userSettings?.cloudSyncUrl || ''}
                            onChange={e => updateSettings({ cloudSyncUrl: e.target.value })}
                        />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                        <div className="flex flex-col">
                            <span className="font-bold text-sm">Respaldo Automático 19:00 (7 PM)</span>
                            <span className="text-xs text-slate-400 text-pretty">Se guardará una copia de seguridad diariamente a las 7 de la noche.</span>
                        </div>
                        <button
                            onClick={() => updateSettings({ autoSyncEnabled: !userSettings?.autoSyncEnabled })}
                            className={`w-14 h-8 rounded-full transition-all relative ${userSettings?.autoSyncEnabled ? 'bg-primary' : 'bg-slate-300'}`}
                        >
                            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${userSettings?.autoSyncEnabled ? 'right-1' : 'left-1'}`} />
                        </button>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => useStore().syncToCloud().then(() => alert('Sincronización enviada.'))}
                            disabled={!userSettings?.cloudSyncUrl}
                            className="flex-1 h-14 bg-primary text-white rounded-2xl font-black shadow-lg disabled:opacity-50 transition-all active:scale-95"
                        >
                            Sincronizar con la Nube Ahora
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-surface-dark p-10 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-xl font-black mb-6">Base de Datos (Local)</h3>
                <p className="text-slate-500 mb-6 text-sm">Gestiona tus datos manualmente mediante archivos Excel.</p>

                <div className="flex flex-wrap gap-4">
                    <button onClick={handleExport} className="flex items-center gap-3 px-6 py-4 bg-green-600 text-white rounded-2xl font-black shadow-lg hover:bg-green-700 transition-all">
                        <span className="material-symbols-outlined">download</span> Exportar Excel
                    </button>

                    <div className="relative">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".xlsx, .xls"
                            onChange={handleImport}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <button className="flex items-center gap-3 px-6 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg hover:bg-blue-700 transition-all pointer-events-none">
                            <span className="material-symbols-outlined">upload</span> Importar Excel
                        </button>
                    </div>

                    <button onClick={handleClearDatabase} className="flex items-center gap-3 px-6 py-4 bg-red-100 text-red-600 rounded-2xl font-black hover:bg-red-200 transition-all ml-auto">
                        <span className="material-symbols-outlined">delete_forever</span> Limpiar Todo
                    </button>
                </div>
            </div>
        </div>
    );
};
