import store from '../store.js';

// Formateador de fecha local timezone-safe para evitar desajustes de zona horaria (CORS/UTC)
const formatDateStr = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export const CalendarView = {
    // Estado local para recordar el mes, año y día seleccionado
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth(), // 0-indexed
    selectedDayStr: formatDateStr(new Date()),

    render() {
        const pref = store.getPreferences();
        const symbol = pref.currency;
        const txs = store.getTransactions();

        const monthNames = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];

        // Calcular días del mes actual y mes anterior
        const firstDayOfMonth = new Date(this.currentYear, this.currentMonth, 1);
        const lastDayOfMonth = new Date(this.currentYear, this.currentMonth + 1, 0);
        const daysInMonth = lastDayOfMonth.getDate();
        
        // Ajustar día de inicio de semana (lunes como 0, domingo como 6)
        let startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Domingo, 1 = Lunes
        let offset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

        const prevMonthLastDay = new Date(this.currentYear, this.currentMonth, 0).getDate();

        // Generar lista de días a renderizar
        const daysArray = [];

        // Relleno de días del mes anterior
        for (let i = offset - 1; i >= 0; i--) {
            const dayNum = prevMonthLastDay - i;
            // Calcular fecha exacta
            const prevMonthDate = new Date(this.currentYear, this.currentMonth - 1, dayNum);
            daysArray.push({
                dayNumber: dayNum,
                isCurrentMonth: false,
                dateStr: formatDateStr(prevMonthDate)
            });
        }

        // Días del mes actual
        for (let i = 1; i <= daysInMonth; i++) {
            const currentDate = new Date(this.currentYear, this.currentMonth, i);
            daysArray.push({
                dayNumber: i,
                isCurrentMonth: true,
                dateStr: formatDateStr(currentDate)
            });
        }

        // Relleno de días del mes posterior para cuadrar en múltiplos de 7
        const totalCells = daysArray.length <= 35 ? 35 : 42;
        const nextMonthPadding = totalCells - daysArray.length;
        for (let i = 1; i <= nextMonthPadding; i++) {
            const nextMonthDate = new Date(this.currentYear, this.currentMonth + 1, i);
            daysArray.push({
                dayNumber: i,
                isCurrentMonth: false,
                dateStr: formatDateStr(nextMonthDate)
            });
        }

        // Renderizar los días en HTML
        let gridHtml = '';
        const todayStr = formatDateStr(new Date());

        daysArray.forEach(day => {
            // Filtrar transacciones del día
            const dayTxs = txs.filter(t => t.date === day.dateStr);
            const totalIncome = dayTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
            const totalExpense = dayTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

            const isToday = day.dateStr === todayStr;
            const isSelected = day.dateStr === this.selectedDayStr;
            
            let cardClasses = 'calendar-day-card';
            if (!day.isCurrentMonth) cardClasses += ' other-month';
            if (isToday) cardClasses += ' today';
            if (isSelected) cardClasses += ' selected';

            let flowsHtml = '';
            if (totalIncome > 0) {
                flowsHtml += `<div class="calendar-flow-income">+${symbol}${totalIncome.toLocaleString('es-ES', { maximumFractionDigits: 0 })}</div>`;
            }
            if (totalExpense > 0) {
                flowsHtml += `<div class="calendar-flow-expense">-${symbol}${totalExpense.toLocaleString('es-ES', { maximumFractionDigits: 0 })}</div>`;
            }

            gridHtml += `
                <div class="${cardClasses}" data-date="${day.dateStr}">
                    <span class="calendar-day-number">${day.dayNumber}</span>
                    <div class="calendar-day-flows">
                        ${flowsHtml}
                    </div>
                </div>
            `;
        });

        // Renderizar el detalle del día seleccionado
        const detailHtml = this.renderDayDetail(this.selectedDayStr, txs, symbol);

        return `
            <div class="calendar-view-container">
                <div class="card">
                    <!-- Cabecera de controles -->
                    <div class="calendar-header-controls">
                        <span class="calendar-title-month" id="calendar-month-label">
                            ${monthNames[this.currentMonth]} ${this.currentYear}
                        </span>
                        <div class="calendar-nav-btns">
                            <button class="btn btn-secondary btn-small" id="prev-month-btn" title="Mes Anterior">
                                <i data-lucide="chevron-left" style="width: 16px; height: 16px;"></i>
                            </button>
                            <button class="btn btn-secondary btn-small" id="next-month-btn" title="Mes Siguiente">
                                <i data-lucide="chevron-right" style="width: 16px; height: 16px;"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Cabecera de la grilla (Días de la semana) -->
                    <div class="calendar-grid-header">
                        <div>Lun</div>
                        <div>Mar</div>
                        <div>Mié</div>
                        <div>Jue</div>
                        <div>Vie</div>
                        <div>Sáb</div>
                        <div>Dom</div>
                    </div>

                    <!-- Grilla de días -->
                    <div class="calendar-grid-days" id="calendar-days-target">
                        ${gridHtml}
                    </div>
                </div>

                <!-- Detalle del día seleccionado -->
                <div class="card day-detail-panel" id="day-detail-target">
                    ${detailHtml}
                </div>
            </div>
        `;
    },

    renderDayDetail(dateStr, txs, symbol) {
        const dayTxs = txs.filter(t => t.date === dateStr);
        const dateObj = new Date(dateStr + 'T00:00:00');
        const formattedDate = dateObj.toLocaleDateString('es-ES', { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });

        let listHtml = '';
        if (dayTxs.length === 0) {
            listHtml = `
                <div style="text-align: center; color: var(--text-secondary); padding: 20px;">
                    No hay ingresos ni gastos registrados para este día.
                </div>
            `;
        } else {
            listHtml = `
                <div class="table-responsive">
                    <table class="transactions-table">
                        <thead>
                            <tr>
                                <th>Concepto</th>
                                <th>Categoría</th>
                                <th>Tipo</th>
                                <th>Monto</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            dayTxs.forEach(t => {
                const isIncome = t.type === 'income';
                const sign = isIncome ? '+' : '-';
                const amountClass = isIncome ? 'amount-income' : 'amount-expense';
                
                listHtml += `
                    <tr>
                        <td style="font-weight: 500;">
                            <div>${t.concept}</div>
                            ${t.note ? `<div style="font-size:0.75rem; color:var(--text-secondary);">${t.note}</div>` : ''}
                        </td>
                        <td><span class="category-badge category-${t.category}">${t.category}</span></td>
                        <td style="font-size: 0.8rem; font-weight: 500;">${isIncome ? 'Ingreso' : 'Gasto'}</td>
                        <td class="${amountClass}" style="font-family: var(--font-title); font-size: 0.95rem;">
                            ${sign}${symbol}${t.amount.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                        </td>
                        <td style="text-align: right;">
                            <button class="btn-icon delete-calendar-tx-btn" data-id="${t.id}" title="Eliminar movimiento">
                                <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });

            listHtml += `
                        </tbody>
                    </table>
                </div>
            `;
        }

        return `
            <div class="card-header" style="margin-bottom: 12px; padding-bottom: 8px; border-bottom:1px solid rgba(197,160,57,0.1);">
                <h3 class="card-title">
                    <i data-lucide="calendar" style="color: var(--primary);"></i>
                    Detalle del día: <span style="font-weight: normal; text-transform: capitalize;">${formattedDate}</span>
                </h3>
            </div>
            ${listHtml}
        `;
    },

    mount() {
        if (window.lucide) {
            window.lucide.createIcons();
        }

        // 1. Navegación de meses
        const prevBtn = document.getElementById('prev-month-btn');
        const nextBtn = document.getElementById('next-month-btn');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.currentMonth--;
                if (this.currentMonth < 0) {
                    this.currentMonth = 11;
                    this.currentYear--;
                }
                this.reRenderAll();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.currentMonth++;
                if (this.currentMonth > 11) {
                    this.currentMonth = 0;
                    this.currentYear++;
                }
                this.reRenderAll();
            });
        }

        // 2. Selección de días en el calendario
        document.querySelectorAll('.calendar-day-card').forEach(card => {
            card.addEventListener('click', () => {
                // Quitar clase selected previa
                document.querySelectorAll('.calendar-day-card').forEach(c => c.classList.remove('selected'));
                
                // Marcar actual
                card.classList.add('selected');
                
                const clickedDateStr = card.getAttribute('data-date');
                this.selectedDayStr = clickedDateStr;

                // Re-renderizar únicamente el panel de detalle inferior
                this.refreshDetailPanel();
            });
        });

        // 3. Eliminar movimientos desde el panel de detalle
        this.bindDetailEvents();
    },

    reRenderAll() {
        window.dispatchEvent(new CustomEvent('finance-state-changed'));
    },

    refreshDetailPanel() {
        const target = document.getElementById('day-detail-target');
        if (!target) return;

        const pref = store.getPreferences();
        const txs = store.getTransactions();
        
        target.innerHTML = this.renderDayDetail(this.selectedDayStr, txs, pref.currency);
        
        if (window.lucide) {
            window.lucide.createIcons();
        }

        this.bindDetailEvents();
    },

    bindDetailEvents() {
        document.querySelectorAll('.delete-calendar-tx-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = btn.getAttribute('data-id');
                if (id) {
                    store.deleteTransaction(id);
                    // Actualizar el calendario completo para recalcular sumatorias en las celdas
                    this.reRenderAll();
                }
            });
        });
    }
};

export default CalendarView;
