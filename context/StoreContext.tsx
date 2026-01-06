
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Movement, UserSettings, Note } from '../types';
import { initialInventory } from '../mockData';

interface StoreContextType {
    inventory: Product[];
    movements: Movement[];
    notes: Note[];
    userSettings: UserSettings | null;
    isAuthenticated: boolean;

    // Actions
    login: (name: string, password?: string) => boolean;
    logout: () => void;
    updateSettings: (settings: Partial<UserSettings>) => void;

    addProduct: (product: Product) => void;
    updateProduct: (product: Product) => void;
    updateStock: (productId: string, quantityChange: number) => void;

    addMovement: (movement: Movement) => void;
    addNote: (content: string) => void;
    updateNote: (id: string, content: string) => void;
    deleteNote: (id: string) => void;
    deleteProduct: (id: string) => void;
    clearDatabase: () => void;

    setDatabase: (data: { inventory: Product[], movements: Movement[], notes?: Note[] }) => void;
    syncToCloud: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
    const context = useContext(StoreContext);
    if (!context) throw new Error('useStore must be used within a StoreProvider');
    return context;
};

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // State
    const [inventory, setInventory] = useState<Product[]>([]);
    const [movements, setMovements] = useState<Movement[]>([]);
    const [notes, setNotes] = useState<Note[]>([]);
    const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Load initial data
    useEffect(() => {
        // Load Settings
        const storedSettings = localStorage.getItem('stocky_settings');
        if (storedSettings) {
            setUserSettings(JSON.parse(storedSettings));
        }

        // Load Data (Local Shadow Copy)
        const storedInv = localStorage.getItem('stocky_inventory');
        const storedMov = localStorage.getItem('stocky_movements');
        const storedNotes = localStorage.getItem('stocky_notes');

        if (storedInv) setInventory(JSON.parse(storedInv));
        else setInventory(initialInventory); // Fallback for demo

        if (storedMov) setMovements(JSON.parse(storedMov));
        if (storedNotes) setNotes(JSON.parse(storedNotes));
    }, []);

    // Sync to LocalStorage on Change
    useEffect(() => {
        if (inventory.length > 0) localStorage.setItem('stocky_inventory', JSON.stringify(inventory));
    }, [inventory]);

    useEffect(() => {
        if (movements.length > 0) localStorage.setItem('stocky_movements', JSON.stringify(movements));
    }, [movements]);

    useEffect(() => {
        if (notes.length > 0) localStorage.setItem('stocky_notes', JSON.stringify(notes));
    }, [notes]);

    useEffect(() => {
        if (userSettings) localStorage.setItem('stocky_settings', JSON.stringify(userSettings));
    }, [userSettings]);

    // Actions
    const login = (name: string, password?: string) => {
        // Simple logic: if no settings, create them. If settings, check pass.
        if (!userSettings) {
            const newSettings = { name, password: password || '', themeColor: 'blue' };
            setUserSettings(newSettings);
            setIsAuthenticated(true);
            return true;
        }

        if (userSettings.password && userSettings.password !== password) {
            return false;
        }

        // Update name if changed
        if (userSettings.name !== name) {
            setUserSettings({ ...userSettings, name });
        }

        setIsAuthenticated(true);
        return true;
    };

    const logout = () => setIsAuthenticated(false);

    const updateSettings = (settings: Partial<UserSettings>) => {
        setUserSettings(prev => prev ? { ...prev, ...settings } : null);
    };

    const addProduct = (product: Product) => {
        setInventory(prev => [product, ...prev]);
    };

    const updateProduct = (product: Product) => {
        setInventory(prev => prev.map(p => p.id === product.id ? product : p));
    };

    const updateStock = (productId: string, quantityChange: number) => {
        setInventory(prev => prev.map(p => {
            if (p.id === productId || p.name === productId) { // Handle loose matching
                return { ...p, stock: Math.max(0, p.stock + quantityChange) };
            }
            return p;
        }));
    };

    const addMovement = (movement: Movement) => {
        setMovements(prev => [movement, ...prev]);
        // Also update stock based on movement type logic if not already handled
        // But typically the UI calls updateStock separately or we do it here.
        // Let's do it here for consistency if "Sale" or "Restock"
        if (movement.type === 'SALE') {
            movement.items.forEach(item => updateStock(item.productId, -item.quantity));
        } else if (movement.type === 'RESTOCK' || movement.type === 'RETURN') {
            movement.items.forEach(item => updateStock(item.productId, item.quantity));
        }
    };

    const addNote = (content: string) => {
        const newNote: Note = { id: Date.now().toString(), content, timestamp: new Date().toISOString() };
        setNotes(prev => [newNote, ...prev]);
    };

    const updateNote = (id: string, content: string) => {
        setNotes(prev => prev.map(n => n.id === id ? { ...n, content } : n));
    };

    const deleteNote = (id: string) => {
        setNotes(prev => prev.filter(n => n.id !== id));
    };

    const syncToCloud = async () => {
        if (!userSettings?.cloudSyncUrl) return;
        try {
            console.log('Iniciando sincronización con la nube...');
            const response = await fetch(userSettings.cloudSyncUrl, {
                method: 'POST',
                mode: 'no-cors', // Common for Google Apps Script
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    inventory,
                    movements,
                    notes,
                    backupDate: new Date().toISOString()
                })
            });
            console.log('Sincronización completada');
        } catch (error) {
            console.error('Error en sincronización cloud:', error);
        }
    };

    // Auto-backup at 7:00 PM (19:00)
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            if (now.getHours() === 19 && now.getMinutes() === 0) {
                if (userSettings?.autoSyncEnabled) {
                    syncToCloud();
                }
            }
        }, 60000); // Check every minute
        return () => clearInterval(interval);
    }, [inventory, movements, userSettings]);

    const deleteProduct = (id: string) => {
        setInventory(prev => prev.filter(p => p.id !== id));
        // Optionally remove movements associated? Keep history or remove? Usually keep but hide.
        // For simplicity, just remove from inventory.
    };

    const clearDatabase = () => {
        setInventory([]);
        setMovements([]);
        setNotes([]);
        localStorage.removeItem('stocky_inventory');
        localStorage.removeItem('stocky_movements');
        localStorage.removeItem('stocky_notes');
    };

    const setDatabase = (data: { inventory: Product[], movements: Movement[], notes?: Note[] }) => {
        setInventory(data.inventory);
        setMovements(data.movements);
        if (data.notes) setNotes(data.notes);
    };

    return (
        <StoreContext.Provider value={{
            inventory,
            movements,
            notes,
            userSettings,
            isAuthenticated,
            login,
            logout,
            updateSettings,
            addProduct,
            updateProduct,
            updateStock,
            addMovement,
            addNote,
            updateNote,
            deleteNote,
            deleteProduct,
            clearDatabase,
            setDatabase,
            syncToCloud
        }}>
            {children}
        </StoreContext.Provider>
    );
};
