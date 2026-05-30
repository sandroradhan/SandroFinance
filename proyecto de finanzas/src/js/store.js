// SISTEMA DE ALMACENAMIENTO Y ESTADO - SANDROFINANCE

const formatDateStr = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

class FinanceStore {
    constructor() {
        this.listeners = [];
        this.loadFromStorage();
    }

    // CARGAR Y GUARDAR EN STORAGE
    loadFromStorage() {
        const storedData = localStorage.getItem('sandro_finance_data');
        if (storedData) {
            try {
                const parsed = JSON.parse(storedData);
                this.state = {
                    profiles: parsed.profiles || [],
                    currentProfileId: parsed.currentProfileId || '',
                    transactions: parsed.transactions || {},
                    savings: parsed.savings || {},
                    preferences: parsed.preferences || { currency: '$', budgetLimit: 1500 }
                };
            } catch (e) {
                console.error("Error al cargar localStorage, reiniciando estado.", e);
                this.initializeDefaultState();
            }
        } else {
            this.initializeDefaultState();
        }
    }

    saveToStorage() {
        localStorage.setItem('sandro_finance_data', JSON.stringify(this.state));
        this.notify();
    }

    initializeDefaultState() {
        this.state = {
            profiles: [
                { id: 'profile-personal', name: 'Personal 🏠', color: '#6366f1' },
                { id: 'profile-negocios', name: 'Trabajo 💼', color: '#10b981' }
            ],
            currentProfileId: 'profile-personal',
            transactions: {},
            savings: {},
            preferences: {
                currency: '$',
                budgetLimit: 1500
            }
        };
        
        // Cargar datos demo en el perfil personal por defecto
        this.loadDemoDataForProfile('profile-personal');
        // Inicializar vacío para negocios
        this.state.transactions['profile-negocios'] = [];
        this.state.savings['profile-negocios'] = [];
        
        this.saveToStorage();
    }

    // SISTEMA DE SUSCRIPCIÓN (Patrón Observer)
    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    notify() {
        this.listeners.forEach(listener => listener(this.state));
    }

    // GESTIÓN DE PERFILES
    getProfiles() {
        return this.state.profiles;
    }

    getCurrentProfile() {
        return this.state.profiles.find(p => p.id === this.state.currentProfileId) || this.state.profiles[0];
    }

    setCurrentProfile(profileId) {
        if (this.state.profiles.some(p => p.id === profileId)) {
            this.state.currentProfileId = profileId;
            this.saveToStorage();
        }
    }

    addProfile(name, color) {
        const id = 'profile-' + Date.now();
        const newProfile = { id, name, color };
        this.state.profiles.push(newProfile);
        this.state.transactions[id] = [];
        this.state.savings[id] = [];
        
        // Cambiar automáticamente al nuevo perfil
        this.state.currentProfileId = id;
        this.saveToStorage();
        return newProfile;
    }

    deleteProfile(profileId) {
        // No permitir borrar si solo queda uno
        if (this.state.profiles.length <= 1) return false;
        
        this.state.profiles = this.state.profiles.filter(p => p.id !== profileId);
        delete this.state.transactions[profileId];
        delete this.state.savings[profileId];
        
        // Si el perfil borrado era el activo, cambiar al primero disponible
        if (this.state.currentProfileId === profileId) {
            this.state.currentProfileId = this.state.profiles[0].id;
        }
        
        this.saveToStorage();
        return true;
    }

    renameProfile(profileId, newName) {
        const profile = this.state.profiles.find(p => p.id === profileId);
        if (profile) {
            profile.name = newName;
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // GESTIÓN DE TRANSACCIONES
    getTransactions() {
        const pid = this.state.currentProfileId;
        if (!this.state.transactions[pid]) {
            this.state.transactions[pid] = [];
        }
        return this.state.transactions[pid];
    }

    addTransaction(concept, amount, type, category, date, note = '') {
        const pid = this.state.currentProfileId;
        if (!this.state.transactions[pid]) {
            this.state.transactions[pid] = [];
        }
        
        const newTransaction = {
            id: 'tx-' + Date.now(),
            concept,
            amount: parseFloat(amount),
            type, // 'income' | 'expense'
            category,
            date: date || formatDateStr(new Date()),
            note
        };
        
        this.state.transactions[pid].unshift(newTransaction); // Agregar al inicio (más reciente)
        this.saveToStorage();
        return newTransaction;
    }

    deleteTransaction(txId) {
        const pid = this.state.currentProfileId;
        if (this.state.transactions[pid]) {
            this.state.transactions[pid] = this.state.transactions[pid].filter(t => t.id !== txId);
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // GESTIÓN DE CAJAS DE AHORRO
    getSavings() {
        const pid = this.state.currentProfileId;
        if (!this.state.savings[pid]) {
            this.state.savings[pid] = [];
        }
        return this.state.savings[pid];
    }

    addSaving(name, goal) {
        const pid = this.state.currentProfileId;
        if (!this.state.savings[pid]) {
            this.state.savings[pid] = [];
        }
        
        const newSaving = {
            id: 'sav-' + Date.now(),
            name,
            goal: parseFloat(goal),
            balance: 0
        };
        
        this.state.savings[pid].push(newSaving);
        this.saveToStorage();
        return newSaving;
    }

    depositToSaving(savingId, amount) {
        const pid = this.state.currentProfileId;
        const saving = this.state.savings[pid]?.find(s => s.id === savingId);
        const floatAmount = parseFloat(amount);
        
        if (saving && floatAmount > 0) {
            // Verificar si hay suficiente saldo disponible en el balance general
            const availableBalance = this.calculateBalance();
            if (availableBalance < floatAmount) {
                return { success: false, message: 'Saldo general insuficiente para realizar el ahorro.' };
            }
            
            saving.balance += floatAmount;
            
            // Registrar una transacción de egreso ficticia o de tipo traslado
            this.addTransaction(
                `Traslado a Ahorro: ${saving.name}`,
                floatAmount,
                'expense',
                'ahorro',
                formatDateStr(new Date()),
                `Aporte a la meta ${saving.name}`
            );
            
            this.saveToStorage();
            return { success: true };
        }
        return { success: false, message: 'Meta de ahorro no encontrada o monto inválido.' };
    }

    withdrawFromSaving(savingId, amount) {
        const pid = this.state.currentProfileId;
        const saving = this.state.savings[pid]?.find(s => s.id === savingId);
        const floatAmount = parseFloat(amount);
        
        if (saving && floatAmount > 0) {
            if (saving.balance < floatAmount) {
                return { success: false, message: 'No hay fondos suficientes en esta caja de ahorro.' };
            }
            
            saving.balance -= floatAmount;
            
            // Registrar una transacción de ingreso por devolución de ahorro
            this.addTransaction(
                `Retiro de Ahorro: ${saving.name}`,
                floatAmount,
                'income',
                'ahorro',
                formatDateStr(new Date()),
                `Reintegro de fondos desde la meta ${saving.name}`
            );
            
            this.saveToStorage();
            return { success: true };
        }
        return { success: false, message: 'Meta de ahorro no encontrada o monto inválido.' };
    }

    deleteSaving(savingId) {
        const pid = this.state.currentProfileId;
        if (this.state.savings[pid]) {
            const saving = this.state.savings[pid].find(s => s.id === savingId);
            
            // Si tenía fondos, devolverlos al balance general mediante una transacción
            if (saving && saving.balance > 0) {
                this.addTransaction(
                    `Liquidación de Ahorro: ${saving.name}`,
                    saving.balance,
                    'income',
                    'ahorro',
                    formatDateStr(new Date()),
                    `Cierre de la caja de ahorro y devolución de fondos.`
                );
            }
            
            this.state.savings[pid] = this.state.savings[pid].filter(s => s.id !== savingId);
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // PREFERENCIAS GLOBALES
    getPreferences() {
        return this.state.preferences;
    }

    updatePreferences(newPrefs) {
        this.state.preferences = { ...this.state.preferences, ...newPrefs };
        this.saveToStorage();
    }

    // CÁLCULOS GENERALES
    calculateBalance() {
        const txs = this.getTransactions();
        let balance = 0;
        txs.forEach(t => {
            if (t.type === 'income') {
                balance += t.amount;
            } else {
                balance -= t.amount;
            }
        });
        return balance;
    }

    calculateTotalIncome() {
        const txs = this.getTransactions();
        // Filtrar transacciones del mes actual
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        return txs
            .filter(t => {
                const d = new Date(t.date);
                return t.type === 'income' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            })
            .reduce((sum, t) => sum + t.amount, 0);
    }

    calculateTotalExpenses() {
        const txs = this.getTransactions();
        // Filtrar transacciones del mes actual
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        return txs
            .filter(t => {
                const d = new Date(t.date);
                return t.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
            })
            .reduce((sum, t) => sum + t.amount, 0);
    }

    // RESETEAR DATOS
    resetProfileData(profileId) {
        this.state.transactions[profileId] = [];
        this.state.savings[profileId] = [];
        this.saveToStorage();
    }

    resetAllData() {
        localStorage.removeItem('sandro_finance_data');
        this.initializeDefaultState();
    }

    // CARGA DE DATOS DEMO
    loadDemoDataForProfile(pid) {
        const today = new Date();
        const formatOffsetDate = (daysAgo) => {
            const d = new Date(today);
            d.setDate(today.getDate() - daysAgo);
            return formatDateStr(d);
        };

        this.state.transactions[pid] = [
            // Ingresos del mes
            { id: 'demo-1', concept: 'Nómina mensual', amount: 2400, type: 'income', category: 'salario', date: formatOffsetDate(2), note: 'Pago quincena y salario base' },
            { id: 'demo-2', concept: 'Proyecto Web Freelance', amount: 450, type: 'income', category: 'otros', date: formatOffsetDate(12), note: 'Desarrollo portafolio cliente' },
            { id: 'demo-3', concept: 'Venta artículos usados', amount: 80, type: 'income', category: 'otros', date: formatOffsetDate(22), note: 'Venta de monitor antiguo' },
            
            // Gastos de este mes
            { id: 'demo-4', concept: 'Alquiler departamento', amount: 750, type: 'expense', category: 'vivienda', date: formatOffsetDate(15), note: 'Mes corriente de renta' },
            { id: 'demo-5', concept: 'Supermercado Mensual', amount: 220, type: 'expense', category: 'comida', date: formatOffsetDate(4), note: 'Compra despensa completa' },
            { id: 'demo-6', concept: 'Restaurante con amigos', amount: 65, type: 'expense', category: 'comida', date: formatOffsetDate(1), note: 'Cena de fin de semana' },
            { id: 'demo-7', concept: 'Gasolina', amount: 45, type: 'expense', category: 'transporte', date: formatOffsetDate(3), note: 'Llenado de tanque' },
            { id: 'demo-8', concept: 'Suscripción Netflix & Spotify', amount: 22.5, type: 'expense', category: 'entretenimiento', date: formatOffsetDate(10), note: 'Planes familiares de streaming' },
            { id: 'demo-9', concept: 'Factura de Luz e Internet', amount: 95, type: 'expense', category: 'servicios', date: formatOffsetDate(8), note: 'Servicios básicos hogar' },
            { id: 'demo-10', concept: 'Uber al aeropuerto', amount: 32, type: 'expense', category: 'transporte', date: formatOffsetDate(18), note: 'Viaje ida' },
            { id: 'demo-11', concept: 'Consulta dental y medicina', amount: 110, type: 'expense', category: 'otros', date: formatOffsetDate(9), note: 'Chequeo trimestral y analgésicos' },
            { id: 'demo-12', concept: 'Boletos de Cine', amount: 18, type: 'expense', category: 'entretenimiento', date: formatOffsetDate(7), note: 'Estreno fin de semana' },
            { id: 'demo-13', concept: 'Cena rápida (Pizza)', amount: 25, type: 'expense', category: 'comida', date: formatOffsetDate(11), note: 'Comida a domicilio' }
        ];

        this.state.savings[pid] = [
            { id: 'demo-s1', name: 'Fondo de Emergencias 🚨', goal: 2000, balance: 800 },
            { id: 'demo-s2', name: 'Viaje a la Playa 🏖️', goal: 600, balance: 150 },
            { id: 'demo-s3', name: 'Nueva Computadora 💻', goal: 1200, balance: 400 }
        ];
    }
}

export const store = new FinanceStore();
export default store;
