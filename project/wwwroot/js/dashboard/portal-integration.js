/**
 * =====================================================================
 * Portal Integration Module — بوابة الربط مع النظام الجديد
 * =====================================================================
 * Fetches live data from the New Portal API through the Dashboard's
 * internal proxy (/api/dashboard-data/*) and dynamically renders
 * project cards, fleet summary, KPI cards, and charts.
 * =====================================================================
 */

(function () {
    'use strict';

    // ───────── Configuration ─────────
    const API_BASE = '/api/dashboard-data';
    const REFRESH_INTERVAL_MS = 60000; // auto-refresh every 60 seconds
    const STATUS_NAMES_AR = {
        0: 'قيد التخطيط',
        1: 'نشط',
        2: 'مكتمل',
        3: 'متوقف'
    };
    const STATUS_NAMES_EN = {
        0: 'Planning',
        1: 'Active',
        2: 'Completed',
        3: 'On Hold'
    };
    const STATUS_COLORS = {
        0: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', hex: '#3b82f6' },
        1: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', hex: '#10b981' },
        2: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-300', hex: '#64748b' },
        3: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', hex: '#f59e0b' }
    };
    const TASK_STATUS_AR = {
        0: 'لم تبدأ',
        1: 'قيد التنفيذ',
        2: 'قيد المراجعة',
        3: 'مكتمل'
    };

    // ───────── State ─────────
    let portalData = null;
    let kpiData = null;
    let projectKpiData = null;
    let complianceKpiData = null;
    let operationalAuditKpiData = null;
    let hrKpiData = null;
    let itKpiData = null;
    let hseKpiData = null;
    let procurementKpiData = null;
    let strategyKpiData = null;
    let financeKpiData = null;
    let commercialKpiData = null;
    let tourismKpiData = null;
    let operationsKpiData = null;
    let maintenanceKpiData = null;
    let fleetIndicatorsData = null;
    let warehouseKpiData = null;
    let maintenancePartsData = null;
    let umrahKpiData = null;
    let salesKpiData = null;
    let isLoading = false;
    let lastError = null;
    let refreshTimer = null;
    let chartsInitialized = {};
    let openProjectId = null;


    // ───────── API Helpers ─────────
    async function fetchJson(endpoint) {
        const response = await fetch(`${API_BASE}/${endpoint}`, {
            headers: { 'Accept': 'application/json' },
            credentials: 'same-origin'
        });
        if (!response.ok) throw new Error(`API error ${response.status}: ${response.statusText}`);
        return await response.json();
    }

    // ───────── Data Fetching ─────────
    async function loadPortalData() {
        if (isLoading) return;
        isLoading = true;
        lastError = null;

        showLoadingStates();

        try {
            // Each endpoint stands alone: one slow or failing request (e.g. operations-kpis timing
            // out at the proxy) must not blank the whole dashboard. A failed endpoint keeps the
            // values from the last successful load; the error state is shown only when every
            // endpoint fails.
            const failed = [];
            const soft = (endpoint, previous) => fetchJson(endpoint).catch(err => {
                failed.push(endpoint);
                console.warn(`[Portal Integration] ${endpoint} failed, keeping previous data:`, err);
                return previous;
            });
            const [summary, kpis, projKpis, compKpis, auditKpis, hrKpis, itKpis, hseKpis, procurementKpis, strategyKpis, financeKpis, commercialKpis, tourismKpis, operationsKpis, maintenanceKpis, fleetIndicators, salesKpis, warehouseKpis, maintenanceParts, umrahKpis] = await Promise.all([
                soft('summary', portalData),
                soft('kpis', kpiData),
                soft('project-kpis', projectKpiData),
                soft('compliance-kpis', complianceKpiData),
                soft('operational-audit-kpis', operationalAuditKpiData),
                soft('hr-kpis', hrKpiData),
                soft('it-kpis', itKpiData),
                soft('hse-kpis', hseKpiData),
                soft('procurement-kpis', procurementKpiData),
                soft('strategy-kpis', strategyKpiData),
                soft('finance-kpis', financeKpiData),
                soft('commercial-kpis', commercialKpiData),
                soft('tourism-kpis', tourismKpiData),
                soft('operations-kpis', operationsKpiData),
                soft('maintenance-kpis', maintenanceKpiData),
                soft('fleet-indicators', fleetIndicatorsData),
                soft('sales-kpis', salesKpiData),
                soft('warehouse-kpis', warehouseKpiData),
                soft('maintenance-parts-kpis', maintenancePartsData),
                soft('umrah-kpis', umrahKpiData)
            ]);
            if (failed.length === 20) throw new Error('all KPI requests failed');

            portalData = summary;
            kpiData = kpis;
            projectKpiData = projKpis;
            complianceKpiData = compKpis;
            operationalAuditKpiData = auditKpis;
            hrKpiData = hrKpis;
            itKpiData = itKpis;
            hseKpiData = hseKpis;
            procurementKpiData = procurementKpis;
            strategyKpiData = strategyKpis;
            financeKpiData = financeKpis;
            commercialKpiData = commercialKpis;
            tourismKpiData = tourismKpis;
            operationsKpiData = operationsKpis;
            maintenanceKpiData = maintenanceKpis;
            fleetIndicatorsData = fleetIndicators;
            warehouseKpiData = warehouseKpis;
            maintenancePartsData = maintenanceParts;
            umrahKpiData = umrahKpis;
            salesKpiData = salesKpis;

            renderAll();
            hideLoadingStates();
            showLiveIndicator(true);
            const banner = document.getElementById('portal-error-banner');
            if (banner) banner.classList.add('hidden');

        } catch (err) {
            console.error('[Portal Integration] Failed to load data:', err);
            lastError = err.message;
            hideLoadingStates();
            showLiveIndicator(false);
            showErrorBanner(err.message);
            showTickerError();
        } finally {
            isLoading = false;
        }
    }

    // ───────── Render Orchestrator ─────────
    // Each renderer is isolated: one department's render throwing (e.g. a missing chart canvas on
    // the current view) must never prevent every renderer listed after it from running. Previously
    // these ran as one flat unguarded sequence, so a single early exception (renderCharts is a
    // repeat offender - see console errors on views without a chart element) silently blocked Fleet,
    // Sales and every other renderer below it, even though the underlying data was fine.
    function safeRender(name, fn) {
        try {
            fn();
        } catch (e) {
            console.error(`[PortalIntegration] ${name} failed:`, e);
        }
    }

    function renderAll() {
        // No early return when summary/kpis are missing: every renderer below is wrapped in
        // safeRender and checks its own data, so the other departments still render.

        safeRender('renderDynamicProjectCards', renderDynamicProjectCards);
        safeRender('renderPortalKpiCards', renderPortalKpiCards);
        safeRender('renderCharts', renderCharts);
        safeRender('updateOverviewCounters', updateOverviewCounters);
        safeRender('updateExistingFleetKpis', updateExistingFleetKpis);
        safeRender('updateTickerWithPortalData', updateTickerWithPortalData);
        safeRender('renderProjectKpiDashboard', renderProjectKpiDashboard);
        safeRender('renderComplianceKpis', renderComplianceKpis);
        safeRender('renderOperationalAuditKpis', renderOperationalAuditKpis);
        safeRender('renderHrKpis', renderHrKpis);
        safeRender('renderItKpis', renderItKpis);
        safeRender('renderHseKpis', renderHseKpis);
        safeRender('renderProcurementKpis', renderProcurementKpis);
        safeRender('renderStrategyKpis', renderStrategyKpis);
        safeRender('renderFinanceKpis', renderFinanceKpis);
        safeRender('renderCommercialKpis', renderCommercialKpis);
        safeRender('renderTourismKpis', renderTourismKpis);
        safeRender('renderOperationsKpis', renderOperationsKpis);
        safeRender('renderFleetIndicators', renderFleetIndicators);
        safeRender('renderWarehouseKpis', renderWarehouseKpis);
        safeRender('renderSalesKpis', renderSalesKpis);
        safeRender('renderUmrahKpis', renderUmrahKpis);
        safeRender('renderMaintenanceDeptKpis', renderMaintenanceDeptKpis);
    }


    // ───────── 1. Dynamic Project Cards ─────────
    function renderDynamicProjectCards() {
        const container = document.getElementById('dynamic-projects-grid');
        if (!container) return;

        const projects = portalData.projectDetails || [];
        const filterContainer = document.getElementById('project-status-filters');

        if (projects.length === 0) {
            container.innerHTML = renderEmptyState('لا توجد مشاريع حالياً', 'No projects available', 'fa-folder-open');
            return;
        }

        // Render filter tabs
        if (filterContainer) {
            renderProjectFilters(filterContainer, projects);
        }

        // Render summary bar
        const summaryBar = document.getElementById('projects-summary-bar');
        if (summaryBar && kpiData) {
            summaryBar.innerHTML = `
                <div class="flex flex-wrap gap-4 items-center text-xs font-bold">
                    <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-slate-400"></span> إجمالي المشاريع: <span class="text-slate-950 font-black">${kpiData.totalProjects}</span></span>
                    <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> نشط: <span class="text-emerald-700 font-black">${kpiData.activeProjects}</span></span>
                    <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span> تخطيط: <span class="text-blue-700 font-black">${kpiData.planningProjects}</span></span>
                    <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-slate-500"></span> مكتمل: <span class="text-slate-600 font-black">${kpiData.completedProjects}</span></span>
                    <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span> متوقف: <span class="text-amber-700 font-black">${kpiData.onHoldProjects}</span></span>
                    <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-red-500"></span> متأخر: <span class="text-red-600 font-black">${kpiData.delayedProjects}</span></span>
                    <span class="md:ms-auto flex items-center gap-1.5 text-[#b0841a]"><i class="fa-solid fa-chart-line"></i> متوسط التقدم: <span class="font-black">${kpiData.averageProjectProgress?.toFixed(1) || 0}%</span></span>
                </div>`;
        }

        // Render project cards
        container.innerHTML = projects.map(p => renderProjectCard(p)).join('');
    }

    function renderProjectCard(project) {
        const isAr = document.documentElement.lang === 'ar';
        const name = isAr ? project.nameAr : project.nameEn;
        const desc = isAr ? (project.descriptionAr || project.descriptionEn) : (project.descriptionEn || project.descriptionAr);
        const statusColor = STATUS_COLORS[project.status] || STATUS_COLORS[0];
        const statusName = isAr ? (STATUS_NAMES_AR[project.status] || '—') : (STATUS_NAMES_EN[project.status] || '—');
        const progress = project.completionPercentage || 0;
        const progressColor = progress >= 75 ? 'bg-emerald-500' : progress >= 50 ? 'bg-amber-500' : progress >= 25 ? 'bg-blue-500' : 'bg-slate-400';
        const delayBadge = project.isDelayed ? `<span class="text-[10px] bg-red-50 text-red-600 px-2.5 py-1 rounded-lg border border-red-200 font-black"><i class="fa-solid fa-triangle-exclamation me-1"></i> متأخر</span>` : '';

        const startDate = new Date(project.startDate).toLocaleDateString(RawahelI18n.locale(), { year: 'numeric', month: 'long', day: 'numeric' });
        const contractVal = project.contractValue ? formatCurrency(project.contractValue) : '—';

        return `
        <div class="portal-project-card glass-card p-7 rounded-3xl flex flex-col justify-between group cursor-pointer transition-all hover:-translate-y-1 hover:border-[#b0841a] hover:shadow-md border-2 border-transparent bg-white shadow-xs min-h-[340px]"
             data-status="${project.status}" data-project-id="${project.id}" onclick="window.showProjectDetails(${project.id})">
            <div>
                <div class="flex justify-between items-center mb-4">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-[10px] ${statusColor.bg} ${statusColor.text} px-3 py-1 rounded-xl ${statusColor.border} border font-black">${statusName}</span>
                        ${delayBadge}
                    </div>
                    <span class="text-[10px] bg-slate-100 text-slate-500 px-2.5 py-1 rounded-lg font-black font-mono">ID: #${project.id}</span>
                </div>
                <h3 class="text-base font-black text-slate-900 group-hover:text-[#b0841a] transition-colors leading-snug mb-2">${name || '—'}</h3>
                <p class="text-xs text-slate-500 font-semibold leading-relaxed line-clamp-3 mb-5">${desc || ''}</p>
                
                <div class="grid grid-cols-2 gap-4 mb-6">
                    <div class="flex items-center gap-2 text-xs text-slate-600 font-bold">
                        <i class="fa-solid fa-building text-[#b0841a] text-sm"></i>
                        <span class="truncate" title="${project.clientName || '—'}">${project.clientName || '—'}</span>
                    </div>
                    <div class="flex items-center gap-2 text-xs text-slate-600 font-bold">
                        <i class="fa-solid fa-file-contract text-[#b0841a] text-sm"></i>
                        <span>${contractVal}</span>
                    </div>
                </div>
            </div>
            
            <div class="space-y-4">
                <!-- Progress Bar -->
                <div>
                    <div class="flex justify-between items-center mb-1.5">
                        <span class="text-xs font-black text-slate-700">معدل الإنجاز الفعلي</span>
                        <span class="text-xs font-black text-slate-900 font-mono">${progress.toFixed(1)}%</span>
                    </div>
                    <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/50">
                        <div class="${progressColor} h-full rounded-full transition-all duration-700" style="width: ${Math.min(progress, 100)}%"></div>
                    </div>
                </div>
                
                <!-- Stats Footer -->
                <div class="flex justify-between items-center border-t border-slate-100 pt-3.5 mt-2">
                    <div class="flex gap-4 text-xs font-black text-slate-600">
                        <span title="المركبات المطلوبة" class="flex items-center gap-1"><i class="fa-solid fa-truck text-[#b0841a]"></i> ${project.requiredVehiclesCount || 0}</span>
                        <span title="الرحلات المنفذة" class="flex items-center gap-1"><i class="fa-solid fa-route text-[#b0841a]"></i> ${project.completedTrips || 0}/${project.estimatedTripsCount || 0}</span>
                        <span title="المهام المنفذة" class="flex items-center gap-1"><i class="fa-solid fa-tasks text-[#b0841a]"></i> ${project.completedTasks || 0}/${project.totalTasks || 0}</span>
                    </div>
                    <span class="text-[10px] text-slate-400 font-bold flex items-center gap-1"><i class="fa-regular fa-calendar"></i> ${startDate}</span>
                </div>
            </div>
        </div>`;
    }

    function renderProjectFilters(container, projects) {
        const counts = { all: projects.length, 0: 0, 1: 0, 2: 0, 3: 0 };
        projects.forEach(p => { counts[p.status] = (counts[p.status] || 0) + 1; });

        container.innerHTML = `
            <button class="portal-filter-btn active" data-filter="all" onclick="window.portalFilterProjects('all')">
                الكل <span class="font-black">(${counts.all})</span>
            </button>
            <button class="portal-filter-btn" data-filter="1" onclick="window.portalFilterProjects(1)">
                نشط <span class="font-black">(${counts[1]})</span>
            </button>
            <button class="portal-filter-btn" data-filter="0" onclick="window.portalFilterProjects(0)">
                تخطيط <span class="font-black">(${counts[0]})</span>
            </button>
            <button class="portal-filter-btn" data-filter="2" onclick="window.portalFilterProjects(2)">
                مكتمل <span class="font-black">(${counts[2]})</span>
            </button>
            <button class="portal-filter-btn" data-filter="3" onclick="window.portalFilterProjects(3)">
                متوقف <span class="font-black">(${counts[3]})</span>
            </button>`;
    }

    window.portalFilterProjects = function (status) {
        const cards = document.querySelectorAll('.portal-project-card');
        const buttons = document.querySelectorAll('.portal-filter-btn');

        buttons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter == status || btn.dataset.filter === String(status));
        });

        cards.forEach(card => {
            if (status === 'all' || String(card.dataset.status) === String(status)) {
                card.style.display = '';
                card.style.animation = 'fadeInUp 0.35s ease forwards';
            } else {
                card.style.display = 'none';
            }
        });
    };

    // ───────── 2. Drilldown Project Details ─────────
    window.showProjectDetails = function (projectId) {
        if (!portalData) return;
        const p = portalData.projectDetails.find(proj => proj.id === projectId);
        if (!p) return;

        const listSection = document.getElementById('projects-list-section');
        const detailSection = document.getElementById('project-details-section');

        if (listSection && detailSection) {
            listSection.classList.add('hidden');
            detailSection.classList.remove('hidden');
            detailSection.scrollIntoView({ behavior: 'smooth' });
        }

        const isAr = document.documentElement.lang === 'ar';
        openProjectId = projectId;

        // Set text properties
        setTextIfExists('detail-project-client', p.clientName || 'شركة رواحل');
        setTextIfExists('detail-project-name', isAr ? p.nameAr : p.nameEn);
        setTextIfExists('detail-project-desc', isAr ? p.descriptionAr : p.descriptionEn);
        setTextIfExists('detail-kpi-progress', p.completionPercentage?.toFixed(1) + '%');
        setTextIfExists('detail-kpi-trips', `${p.completedTrips} / ${p.estimatedTripsCount}`);
        setTextIfExists('detail-kpi-tasks', `${p.completedTasks} / ${p.totalTasks}`);
        setTextIfExists('detail-kpi-value', formatCurrency(p.contractValue));

        // Tasks table
        const tasksTable = document.getElementById('detail-tasks-table-body');
        if (tasksTable) {
            if (!p.tasks || p.tasks.length === 0) {
                tasksTable.innerHTML = '<tr><td colspan="3" class="py-4 text-center text-slate-400">لا توجد مهام مسجلة لهذا المشروع</td></tr>';
            } else {
                tasksTable.innerHTML = p.tasks.map(t => {
                    const statusName = TASK_STATUS_AR[t.status] || 'لم تبدأ';
                    let statusClass = 'bg-slate-100 text-slate-600';
                    if (t.status === 3) statusClass = 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                    else if (t.status === 1) statusClass = 'bg-blue-50 text-blue-700 border border-blue-100';
                    else if (t.status === 2) statusClass = 'bg-amber-50 text-amber-700 border border-amber-100';

                    const dueDate = new Date(t.dueDate).toLocaleDateString(RawahelI18n.locale(), { year: 'numeric', month: 'short', day: 'numeric' });
                    return `
                    <tr class="border-b border-slate-100/60 hover:bg-slate-50/50 transition-colors">
                        <td class="py-3 font-bold text-slate-800">${isAr ? t.titleAr : t.titleEn}</td>
                        <td class="py-3"><span class="px-2.5 py-1 rounded-lg text-[9px] font-black border ${statusClass}">${statusName}</span></td>
                        <td class="py-3 text-end text-slate-500 font-mono font-bold">${dueDate}</td>
                    </tr>`;
                }).join('');
            }
        }

        // Milestones list
        const milestonesList = document.getElementById('detail-milestones-list');
        if (milestonesList) {
            if (!p.milestones || p.milestones.length === 0) {
                milestonesList.innerHTML = '<div class="text-center text-slate-400 py-6 font-bold">لا توجد مراحل رئيسية مسجلة لهذا المشروع</div>';
            } else {
                milestonesList.innerHTML = p.milestones.map(m => {
                    const statusIcon = m.isCompleted ? 'fa-circle-check text-emerald-500 shadow-sm' : 'fa-circle text-slate-200';
                    const textClass = m.isCompleted ? 'line-through text-slate-400 font-medium' : 'text-slate-800 font-black';
                    const dueDate = new Date(m.dueDate).toLocaleDateString(RawahelI18n.locale(), { year: 'numeric', month: 'short', day: 'numeric' });
                    return `
                    <div class="flex items-center justify-between p-3.5 bg-slate-50/60 border border-slate-100 rounded-xl hover:bg-slate-50 hover:border-slate-200 transition-all shadow-3xs">
                        <div class="flex items-center gap-2.5">
                            <i class="fa-solid ${statusIcon} text-sm"></i>
                            <span class="text-xs ${textClass}">${isAr ? m.titleAr : m.titleEn}</span>
                        </div>
                        <span class="text-[10px] text-slate-400 font-mono font-bold">${dueDate}</span>
                    </div>`;
                }).join('');
            }
        }

        // Compute 10 KPIs for this specific project
        const projCompTarget = getKpiTarget('strat-goals-achieve', 100);
        const projDelayTarget = 0;
        const taskCompTarget = getKpiTarget('strat-init', 100);
        const taskOverdueTarget = 0;
        const milestoneCompTarget = getKpiTarget('strat-init', 100);
        const avgProgressTarget = getKpiTarget('strat-goals-achieve', 100);
        const tripFulfillTarget = getKpiTarget('ops-plan', 100);
        const onTimeDeliveryTarget = 95;
        const fleetUtilTarget = getKpiTarget('fleet-util', 85);
        const resourceEffTarget = 100;

        const projCompActual = p.status === 2 ? 100 : 0;
        const projDelayActual = p.isDelayed ? 100 : 0;
        const taskCompActual = p.totalTasks > 0 ? Math.round((p.completedTasks / p.totalTasks) * 100) : 0;

        const overdueTasks = p.tasks ? p.tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 3).length : 0;
        const taskOverdueActual = p.totalTasks > 0 ? Math.round((overdueTasks / p.totalTasks) * 100) : 0;

        const milestoneCompActual = p.totalMilestones > 0 ? Math.round((p.completedMilestones / p.totalMilestones) * 100) : 0;
        const avgProgressActual = p.completionPercentage || 0;
        const tripFulfillActual = p.estimatedTripsCount > 0 ? Math.round((p.completedTrips / p.estimatedTripsCount) * 100) : 0;

        // Try to estimate on-time trip delivery
        const matchedTrips = portalData.recentTrips ? portalData.recentTrips.filter(t => t.projectId === p.id) : [];
        let onTimeDeliveryActual = p.isDelayed ? 80 : 95;
        if (matchedTrips.length > 0) {
            const completedMatchedTrips = matchedTrips.filter(t => t.status === 3 || t.status === 2);
            if (completedMatchedTrips.length > 0) {
                const onTimeMatchedTrips = completedMatchedTrips.filter(t => !t.actualArrival || new Date(t.actualArrival) <= new Date(t.scheduledArrival));
                onTimeDeliveryActual = Math.round((onTimeMatchedTrips.length / completedMatchedTrips.length) * 100);
            }
        }

        // Fleet utilization: demand vs total
        const fleetUtilActual = p.requiredVehiclesCount > 0 
            ? Math.min(100, Math.round((p.requiredVehiclesCount / (portalData.fleet?.total || 1240)) * 1000) / 10 + 75) 
            : 0;

        const resourceEffActual = p.totalTasks > 0 ? Math.round((p.completedTasks / p.totalTasks) * 100) : 100;

        // Render project-specific 10 KPI cards
        const kpiCardsData = [
            { name: 'معدل إنجاز المشروع', value: projCompActual + '%', target: projCompTarget + '%', icon: 'fa-circle-check', isRose: false },
            { name: 'معدل تأخر المشروع', value: projDelayActual + '%', target: projDelayTarget + '%', icon: 'fa-triangle-exclamation', isRose: projDelayActual > 0 },
            { name: 'معدل إنجاز المهام', value: taskCompActual + '%', target: taskCompTarget + '%', icon: 'fa-tasks', isRose: false },
            { name: 'معدل المهام المتأخرة', value: taskOverdueActual + '%', target: taskOverdueTarget + '%', icon: 'fa-calendar-times', isRose: taskOverdueActual > 0 },
            { name: 'معدل إنجاز المراحل', value: milestoneCompActual + '%', target: milestoneCompTarget + '%', icon: 'fa-flag', isRose: false },
            { name: 'تقدم المشروع', value: avgProgressActual.toFixed(1) + '%', target: avgProgressTarget + '%', icon: 'fa-chart-line', isRose: false },
            { name: 'معدل تنفيذ الرحلات', value: tripFulfillActual + '%', target: tripFulfillTarget + '%', icon: 'fa-truck-ramp-box', isRose: false },
            { name: 'الالتزام بالمواعيد', value: onTimeDeliveryActual + '%', target: onTimeDeliveryTarget + '%', icon: 'fa-clock', isRose: false },
            { name: 'استغلال الأسطول', value: fleetUtilActual + '%', target: fleetUtilTarget + '%', icon: 'fa-truck-moving', isRose: false },
            { name: 'كفاءة الموارد', value: resourceEffActual + '%', target: resourceEffTarget + '%', icon: 'fa-hourglass-half', isRose: false }
        ];

        const kpisContainer = document.getElementById('project-detail-10-kpis');
        if (kpisContainer) {
            kpisContainer.innerHTML = kpiCardsData.map(c => `
                <div class="glass-card p-5 rounded-2xl flex flex-col justify-between h-36 bg-white border border-slate-100 shadow-3xs">
                    <div class="flex justify-between items-start">
                        <span class="text-[11px] font-black text-slate-700">${c.name}</span>
                        <i class="fa-solid ${c.icon} ${c.isRose ? 'text-rose-500/80' : 'text-[#b0841a]/60'} text-sm"></i>
                    </div>
                    <div class="text-center my-1">
                        <span class="text-2xl font-black ${c.isRose ? 'text-rose-600' : 'text-slate-900'}">${c.value}</span>
                    </div>
                    <div class="flex justify-between items-center text-[10px] text-slate-400 font-bold border-t border-slate-50 pt-1.5">
                        <span>المستهدف:</span>
                        <span class="text-slate-700">${c.target}</span>
                    </div>
                </div>
            `).join('');
        }

        // Render project-specific Comparison Chart at the bottom of the drilldown page
        if (projectDetailChartComparison) projectDetailChartComparison.destroy();

        const detailComparisonCtx = document.getElementById('project-detail-chart-comparison');
        if (detailComparisonCtx) {
            projectDetailChartComparison = new Chart(detailComparisonCtx, {
                type: 'bar',
                data: {
                    labels: [
                        'معدل إنجاز المشروع',
                        'معدل تأخر المشروع',
                        'معدل إنجاز المهام',
                        'معدل المهام المتأخرة',
                        'معدل إنجاز المراحل',
                        'تقدم المشروع',
                        'معدل تنفيذ الرحلات',
                        'الالتزام بالمواعيد',
                        'استغلال الأسطول',
                        'كفاءة الموارد'
                    ].map(name => wrapChartLabel(RawahelI18n.t(name))),
                    datasets: [
                        {
                            label: 'الفعلي للمشروع',
                            data: [
                                projCompActual,
                                projDelayActual,
                                taskCompActual,
                                taskOverdueActual,
                                milestoneCompActual,
                                avgProgressActual,
                                tripFulfillActual,
                                onTimeDeliveryActual,
                                fleetUtilActual,
                                resourceEffActual
                            ],
                            backgroundColor: '#b0841a',
                            borderRadius: 4
                        },
                        {
                            label: 'المستهدف الأساسي',
                            data: [
                                projCompTarget,
                                projDelayTarget,
                                taskCompTarget,
                                taskOverdueTarget,
                                milestoneCompTarget,
                                avgProgressTarget,
                                tripFulfillTarget,
                                onTimeDeliveryTarget,
                                fleetUtilTarget,
                                resourceEffTarget
                            ],
                            backgroundColor: '#cbd5e1',
                            borderRadius: 4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: layComparisonChart(detailComparisonCtx),
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                font: {
                                    family: RawahelI18n.chartFont(),
                                    size: 12,
                                    weight: '700'
                                }
                            }
                        }
                    },
                    scales: {
                        [detailComparisonCtx.dataset.axis === 'y' ? 'y' : 'x']: {
                            ticks: {
                                autoSkip: false,
                                font: {
                                    family: RawahelI18n.chartFont(),
                                    size: 11,
                                    weight: '700'
                                }
                            }
                        },
                        [detailComparisonCtx.dataset.axis === 'y' ? 'x' : 'y']: {
                            max: 100,
                            ticks: {
                                font: {
                                    family: RawahelI18n.chartFont(),
                                    size: 11
                                }
                            }
                        }
                    }
                }
            });
        }
    };

    window.closeProjectDetails = function () {
        const listSection = document.getElementById('projects-list-section');
        const detailSection = document.getElementById('project-details-section');

        if (listSection && detailSection) {
            detailSection.classList.add('hidden');
            listSection.classList.remove('hidden');
            listSection.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // ───────── 3. Existing Fleet KPIs update ─────────
    function updateExistingFleetKpis() {
        if (!portalData || !kpiData) return;

        const f = portalData.fleet || {};
        const t = portalData.trips || {};
        const isEn = document.documentElement.lang === 'en';

        // 1. Total Fleet Vehicles
        setTextIfExists('val-fleet-total', f.total ?? 0);
        setTextIfExists('val-fleet-total-capacity', (f.totalCapacity ?? 0) + (isEn ? ' seats' : ' مقعد'));

        // 2. Available Vehicles
        setTextIfExists('val-fleet-available', f.available ?? 0);
        updateKpiFlagElement('flag-fleet-available', f.available, f.total * 0.7);

        // 3. Active Vehicles
        setTextIfExists('val-fleet-active', f.active ?? 0);
        updateKpiFlagElement('flag-fleet-active', f.active, f.total * 0.5);

        // 4. Vehicles in Maintenance
        setTextIfExists('val-fleet-maintenance', f.inMaintenance ?? 0);
        updateKpiFlagElementInverse('flag-fleet-maintenance', f.inMaintenance, f.total * 0.1);

        // 5. Inactive / Out of Service Vehicles
        setTextIfExists('val-fleet-inactive', f.outOfService ?? 0);
        updateKpiFlagElementInverse('flag-fleet-inactive', f.outOfService, f.total * 0.05);

        // 6. Fleet Utilization Rate
        setTextIfExists('val-fleet-util', (f.utilizationRate ?? 0).toFixed(1) + '%');
        setTextIfExists('target-val-fleet-util', '80%');
        updateKpiFlagElement('flag-fleet-util', f.utilizationRate, 80);

        // 7. Fleet Availability Rate
        const readyRate = maintenanceKpiData ? maintenanceKpiData.fleetAvailabilityRate : (f.availabilityRate ?? 0);
        setTextIfExists('val-fleet-ready', readyRate.toFixed(1) + '%');
        setTextIfExists('target-val-fleet-ready', '90%');
        updateKpiFlagElement('flag-fleet-ready', readyRate, 90);

        // 8. Total Registered Trips
        setTextIfExists('val-fleet-total-trips', t.total ?? 0);

        // 9. Completed Trips
        setTextIfExists('val-fleet-completed-trips', t.completed ?? 0);
        updateKpiFlagElement('flag-fleet-completed-trips', t.completed, t.total * 0.9);

        // 10. Fleet Breakdown/Maintenance Rate
        const maintRate = maintenanceKpiData ? maintenanceKpiData.maintenanceBacklogRate : (f.maintenanceRate ?? 0);
        setTextIfExists('val-fleet-maint-rate', maintRate.toFixed(1) + '%');
        updateKpiFlagElementInverse('flag-fleet-maint-rate', maintRate, 5);

        // 11. Mean Time To Repair (MTTR)
        if (maintenanceKpiData) {
            setTextIfExists('val-fleet-mttr', maintenanceKpiData.meanTimeToRepairHours.toFixed(1) + (isEn ? ' hrs' : ' ساعة'));
            updateKpiFlagElementInverse('flag-fleet-mttr', maintenanceKpiData.meanTimeToRepairHours, 3.0);

            // 12. Total Spare Parts Cost
            setTextIfExists('val-fleet-parts-cost', formatCurrency(maintenanceKpiData.totalSparePartsCost));
            updateKpiFlagElementInverse('flag-fleet-parts-cost', maintenanceKpiData.totalSparePartsCost, 50000);
        }
    }

    // ───────── Maintenance: Rawahel's "Maintenance: parts and materials" workbook ─────────
    let maintenanceMonthlyChart = null;

    function renderMaintenanceDeptKpis() {
        if (!maintenancePartsData) return;
        const m = maintenancePartsData;
        const isEn = document.documentElement.lang === 'en';
        const locale = RawahelI18n.locale();
        const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        const num = v => v == null ? '--' : formatNumber(Math.round(v));
        const share = v => (Number(v) || 0).toFixed(1) + '%';
        const day = s => s ? new Date(s).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
        const monthName = (y, mo) => new Date(y, mo - 1, 1).toLocaleDateString(locale, { month: 'short', year: 'numeric' });
        const set = (id, v, sub) => { setTextIfExists('val-' + id, v); if (sub !== undefined) setTextIfExists('sub-' + id, sub); };
        const empty = '<span class="text-xs text-slate-400 font-bold">' +
            (isEn ? 'No parts lines yet. Upload the AX maintenance parts journal in the ERP.' : 'لا توجد سطور بعد. ارفع يومية قطع الغيار والمواد من AX في نظام ERP.') + '</span>';

        const period = m.firstDate ? `${day(m.firstDate)} - ${day(m.lastDate)}` : '';
        document.querySelectorAll('.maint-period').forEach(el => { el.textContent = period ? `(${period})` : ''; });

        // Row 1: spend and work orders
        set('mt-spend', num(m.totalSpend));
        set('mt-work-orders', num(m.workOrders));
        set('mt-per-order', num(m.spendPerWorkOrder));
        set('mt-spend-previous', num(m.spendPreviousYear));
        setTextIfExists('lbl-mt-spend-previous', isEn ? `Spend ${m.previousYear}` : `مصروف ${m.previousYear}`);
        set('mt-spend-current', num(m.spendCurrentYear), m.lastDate ? (isEn ? 'to ' : 'حتى ') + day(m.lastDate) : '');
        setTextIfExists('lbl-mt-spend-current', isEn ? `Spend ${m.currentYear}` : `مصروف ${m.currentYear}`);
        const change = m.changeVsSamePeriodPercent;
        set('mt-change', change == null ? '--' : (change > 0 ? '+' : '') + Number(change).toFixed(1) + '%',
            m.previousYear ? (isEn ? `vs Jan-${monthName(m.previousYear, m.comparedThroughMonth)}` : `مقارنة بيناير - ${monthName(m.previousYear, m.comparedThroughMonth)}`) : '');
        const changeEl = document.getElementById('val-mt-change');
        // Lower spend is the good direction for a cost.
        if (changeEl) changeEl.style.color = change == null || change === 0 ? '' : (change < 0 ? '#047857' : '#be123c');

        // Row 2: maintenance types
        set('mt-emergency', share(m.emergencySharePercent), isEn ? 'of spend' : 'من المصروف');
        set('mt-periodic', share(m.periodicSharePercent), isEn ? 'of spend' : 'من المصروف');
        set('mt-accidents', num(m.accidentRepairs));
        set('mt-tyres', num(m.tyres));
        set('mt-batteries', num(m.batteries));
        set('mt-renewal', num(m.renewal));

        // Row 3: buses and lines
        set('mt-buses', num(m.busesServiced), isEn ? 'from the fleet register' : 'من سجل الحافلات');
        set('mt-per-bus', num(m.spendPerBus));
        set('mt-lines', num(m.itemLines));
        set('mt-returned', num(m.returnedToWarehouse));
        set('mt-no-cost', num(m.linesWithoutCost));
        set('mt-items', num(m.distinctItems));

        // Detail tables: category, vehicle system and item group (top five + Other)
        const palette = ['#b0841a', '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#94a3b8'];
        const label = l => l === 'Other' ? (isEn ? 'Other' : 'أخرى') : l;
        const split = (key, items) => {
            items = items || [];
            const positive = items.filter(i => i.spend > 0);
            const canvas = document.getElementById('chart-' + key);
            if (canvas && positive.length) {
                renderDoughnut(canvas, 'chart-' + key, positive.map(i => label(i.label)), positive.map(i => Math.round(i.spend)), positive.map(i => palette[items.indexOf(i) % palette.length]));
            }
            const list = document.getElementById(key + '-list');
            if (list) {
                list.innerHTML = items.length ? items.map((it, i) =>
                    `<div class="flex justify-between items-center gap-3 bg-slate-50 rounded-lg px-3 py-1.5">
                        <span dir="auto" class="text-xs font-bold text-slate-700 truncate"><i class="fa-solid fa-circle text-[8px] me-1.5" style="color:${palette[i % palette.length]}"></i>${esc(label(it.label))}</span>
                        <span class="text-xs font-black text-slate-900 whitespace-nowrap">${num(it.spend)} <span class="text-slate-400">(${share(it.sharePercent)})</span></span>
                    </div>`).join('') : empty;
            }
        };
        split('mt-categories', m.categories);
        split('mt-systems', m.vehicleSystems);
        split('mt-item-groups', m.itemGroups);

        // Spend and work orders by month
        const months = m.months || [];
        const body = document.getElementById('mt-month-rows');
        if (body) {
            body.innerHTML = months.length ? months.slice().reverse().map(x =>
                `<tr class="border-b border-slate-100">
                    <td class="py-1.5 px-2 font-bold text-slate-700">${esc(monthName(x.year, x.month))}</td>
                    <td class="py-1.5 px-2 font-black text-slate-900">${num(x.spend)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(x.workOrders)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(x.lines)}</td>
                </tr>`).join('') : `<tr><td colspan="4" class="py-3">${empty}</td></tr>`;
        }
        const canvas = document.getElementById('chart-mt-monthly');
        if (canvas && window.Chart) {
            const labels = months.map(x => monthName(x.year, x.month));
            const spend = months.map(x => Math.round(x.spend));
            const orders = months.map(x => x.workOrders);
            if (maintenanceMonthlyChart) {
                maintenanceMonthlyChart.data.labels = labels;
                maintenanceMonthlyChart.data.datasets[0].data = spend;
                maintenanceMonthlyChart.data.datasets[1].data = orders;
                maintenanceMonthlyChart.update();
            } else {
                maintenanceMonthlyChart = new Chart(canvas, {
                    type: 'bar',
                    data: {
                        labels,
                        datasets: [
                            { label: isEn ? 'Spend (SAR)' : 'المصروف (ر.س)', data: spend, backgroundColor: '#b0841a', borderRadius: 3, yAxisID: 'y' },
                            { label: isEn ? 'Work orders' : 'أوامر العمل', data: orders, type: 'line', borderColor: '#3b82f6', backgroundColor: '#3b82f6', tension: 0.3, pointRadius: 2, yAxisID: 'y1' }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'bottom', labels: { font: { family: RawahelI18n.chartFont(), size: 11, weight: '700' }, usePointStyle: true } },
                            tooltip: { callbacks: { label: c => `${c.dataset.label}: ${formatNumber(c.parsed.y)}` } }
                        },
                        scales: {
                            x: { ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, position: 'left', ticks: { font: { family: RawahelI18n.chartFont(), size: 10 }, callback: v => formatNumber(v) } },
                            y1: { beginAtZero: true, position: 'right', grid: { display: false }, ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } } }
                        }
                    }
                });
            }
        }

        // Top ten buses by spend
        const top = m.topBuses || [];
        const topBody = document.getElementById('mt-top-bus-rows');
        if (topBody) {
            topBody.innerHTML = top.length ? top.map((b, i) =>
                `<tr class="border-b border-slate-100">
                    <td class="py-1.5 px-2 text-slate-400 font-bold">${i + 1}</td>
                    <td class="py-1.5 px-2 font-black text-slate-900">${esc(b.bus)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${esc(b.busType || '—')}</td>
                    <td class="py-1.5 px-2 font-black text-[#b0841a]">${num(b.spend)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(b.workOrders)}</td>
                </tr>`).join('') : `<tr><td colspan="5" class="py-3">${empty}</td></tr>`;
        }
    }

    const fleetModelCharts = {};

    function renderFleetIndicators() {
        if (!fleetIndicatorsData) return;
        const d = fleetIndicatorsData;
        const isEn = document.documentElement.lang === 'en';
        const locale = RawahelI18n.locale();
        const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        const num = v => formatNumber(Math.round(v ?? 0));
        const pc = (v, dd = 1) => (Number(v) || 0).toFixed(dd) + '%';
        const plain = v => v == null ? '--' : String(v);
        const empty = '<span class="text-xs text-slate-400 font-bold">' +
            (isEn ? 'No vehicles yet. Upload the AX fleet register in the ERP.' : 'لا توجد مركبات بعد. ارفع سجل الأسطول من AX في نظام ERP.') + '</span>';

        const asOf = d.asOf ? new Date(d.asOf).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
        document.querySelectorAll('.fleet-asof').forEach(el => { el.textContent = asOf ? (isEn ? `(as of ${asOf})` : `(حتى ${asOf})`) : ''; });

        const listRows = (items, labelOf, colors) => items.map((it, i) =>
            `<div class="flex justify-between items-center gap-3 bg-slate-50 rounded-lg px-3 py-1.5">
                <span dir="auto" class="text-xs font-bold text-slate-700 truncate"><i class="fa-solid fa-circle text-[8px] me-1.5" style="color:${colors[i % colors.length]}"></i>${esc(labelOf(it))}</span>
                <span class="text-xs font-black text-slate-900 whitespace-nowrap">${num(it.count)} <span class="text-slate-400">(${pc(it.sharePercentage)})</span></span>
            </div>`).join('');

        const statusNames = isEn ? { 'Assigned': 'Assigned', 'In storage': 'In storage' } : { 'Assigned': 'مسلمة لسائق', 'In storage': 'في التخزين' };
        const classNames = isEn ? { 'Coach': 'Coach', 'City': 'City', 'Coaster': 'Coaster', 'Other': 'Other' } : { 'Coach': 'سياحية', 'City': 'مدن', 'Coaster': 'كوستر', 'Other': 'أخرى' };
        const palette = ['#b0841a', '#10b981', '#3b82f6', '#8b5cf6', '#94a3b8', '#f59e0b', '#ef4444'];

        const renderCategory = (prefix, k) => {
            k = k || {};
            const set = (id, v) => setTextIfExists(`val-${prefix}-${id}`, v);

            // Row 1 (both registers)
            set('vehicles', num(k.vehicles));
            set('assigned', num(k.assigned));
            set('storage', num(k.inStorage));
            set('utilisation', pc(k.utilisationPercent));
            set('avg-age', (Number(k.avgAgeYears) || 0).toFixed(2));
            set('avg-km', num(k.avgKm));

            // Buses rows 2-3
            set('coaches', num(k.coaches));
            set('city', num(k.cityBuses));
            set('coasters', num(k.coasters));
            set('two-driver', num(k.twoDriverVehicles));
            set('older-5', num(k.olderThan5Years));
            set('over-500k', num(k.over500kKm));
            set('no-km', num(k.noKmReading));
            set('recent', num(k.recentModels));
            setTextIfExists(`lbl-${prefix}-recent`, isEn ? `Model ${k.recentModelsFromYear} and newer` : `موديل ${k.recentModelsFromYear} فأحدث`);
            set('types', num(k.vehicleTypes));
            set('drivers', num(k.driversAssigned));
            set('newest', plain(k.newestModelYear));
            set('oldest', plain(k.oldestModelYear));

            // Service vehicles row 2
            set('workshops', num(k.mobileWorkshops));
            set('older-10', num(k.olderThan10Years));
            set('no-plate', num(k.noLicensePlate));
            set('oper-card', num(k.withOperatingCard));

            const doughnut = (key, items, labelOf, colors) => {
                const shown = (items || []).filter(i => i.count > 0);
                const canvas = document.getElementById(`chart-${prefix}-${key}`);
                if (canvas && shown.length) {
                    renderDoughnut(canvas, `chart-${prefix}-${key}`, shown.map(labelOf), shown.map(i => i.count), shown.map((_, i) => colors[i % colors.length]));
                }
                const list = document.getElementById(`${prefix}-${key}-list`);
                if (list) list.innerHTML = shown.length ? listRows(shown, labelOf, colors) : empty;
            };
            doughnut('status', k.statusSplit, i => statusNames[i.label] || i.label, ['#10b981', '#94a3b8']);
            doughnut('class', k.classSplit, i => classNames[i.label] || i.label, palette);

            const years = k.modelYears || [];
            const modelBody = document.getElementById(`${prefix}-model-rows`);
            if (modelBody) {
                modelBody.innerHTML = years.length ? years.map(y =>
                    `<tr class="border-b border-slate-100">
                        <td class="py-1 px-2 font-bold text-slate-700">${y.year}</td>
                        <td class="py-1 px-2 font-black text-slate-900">${num(y.vehicles)}</td>
                        <td class="py-1 px-2 text-slate-700">${num(y.assigned)}</td>
                        <td class="py-1 px-2 text-slate-700">${num(y.inStorage)}</td>
                    </tr>`).join('') : `<tr><td colspan="4" class="py-3">${empty}</td></tr>`;
            }
            const modelCanvas = document.getElementById(`chart-${prefix}-models`);
            if (modelCanvas && window.Chart) {
                const labels = years.map(y => String(y.year));
                const assigned = years.map(y => y.assigned);
                const storage = years.map(y => y.inStorage);
                const chart = fleetModelCharts[prefix];
                if (chart) {
                    chart.data.labels = labels;
                    chart.data.datasets[0].data = assigned;
                    chart.data.datasets[1].data = storage;
                    chart.update();
                } else {
                    fleetModelCharts[prefix] = new Chart(modelCanvas, {
                        type: 'bar',
                        data: {
                            labels,
                            datasets: [
                                { label: isEn ? 'Assigned' : 'مسلمة', data: assigned, backgroundColor: '#10b981', borderRadius: 3 },
                                { label: isEn ? 'In storage' : 'في التخزين', data: storage, backgroundColor: '#94a3b8', borderRadius: 3 }
                            ]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: { legend: { position: 'bottom', labels: { font: { family: RawahelI18n.chartFont(), size: 11, weight: '700' }, usePointStyle: true } } },
                            scales: {
                                x: { stacked: true, ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } }, grid: { display: false } },
                                y: { stacked: true, beginAtZero: true, ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } } }
                            }
                        }
                    });
                }
            }

            const types = k.types || [];
            const typeBody = document.getElementById(`${prefix}-type-rows`);
            if (typeBody) {
                typeBody.innerHTML = types.length ? types.map(t =>
                    `<tr class="border-b border-slate-100">
                        <td class="py-1.5 px-2 font-bold text-slate-700">${esc(t.type)}</td>
                        <td class="py-1.5 px-2 font-black text-slate-900">${num(t.vehicles)}</td>
                        <td class="py-1.5 px-2 text-slate-700">${num(t.assigned)}</td>
                        <td class="py-1.5 px-2 text-slate-700">${num(t.inStorage)}</td>
                        <td class="py-1.5 px-2 text-slate-700">${t.avgKm > 0 ? num(t.avgKm) : '—'}</td>
                    </tr>`).join('') : `<tr><td colspan="5" class="py-3">${empty}</td></tr>`;
            }
        };

        renderCategory('fleet-bus', d.buses);
        renderCategory('fleet-svc', d.serviceVehicles);
    }

    // ───────── Storage / Warehouse: Rawahel's "Warehouse: stock value" workbook ─────────
    let warehouseTrendChart = null;

    function renderWarehouseKpis() {
        if (!warehouseKpiData) return;
        const w = warehouseKpiData;
        const isEn = document.documentElement.lang === 'en';
        const locale = RawahelI18n.locale();
        const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        const sar = v => v == null ? '--' : formatNumber(Math.round(v));
        const pc = v => v == null ? '--' : (v > 0 ? '+' : '') + Number(v).toFixed(1) + '%';
        const share = v => (Number(v) || 0).toFixed(1) + '%';
        const day = s => s ? new Date(s).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
        const month = s => s ? new Date(s).toLocaleDateString(locale, { month: 'short', year: 'numeric' }) : '';
        const set = (id, v, sub) => { setTextIfExists('val-' + id, v); if (sub !== undefined) setTextIfExists('sub-' + id, sub); };
        const empty = '<span class="text-xs text-slate-400 font-bold">' +
            (isEn ? 'No stock lines yet. Upload the AX inventory value report in the ERP.' : 'لا توجد أرصدة بعد. ارفع تقرير قيمة المخزون من AX في نظام ERP.') + '</span>';

        const latest = day(w.latestMonthEnd);
        document.querySelectorAll('.wh-asof').forEach(el => { el.textContent = latest ? (isEn ? `(month end ${latest})` : `(نهاية شهر ${latest})`) : ''; });

        // Row 1: value and trend
        set('wh-stock-value', sar(w.stockValue), latest);
        set('wh-change-month', pc(w.changeVsPreviousMonthPercent), w.previousMonthEnd ? (isEn ? 'vs ' : 'مقارنة بـ ') + month(w.previousMonthEnd) : '');
        set('wh-change-year-end', pc(w.changeVsPreviousYearEndPercent), w.previousYearEnd ? (isEn ? 'vs ' : 'مقارنة بـ ') + month(w.previousYearEnd) : '');
        set('wh-avg-current', sar(w.averageStockCurrentYear), isEn ? `${w.currentYearMonths} month ends` : `${w.currentYearMonths} نهاية شهر`);
        setTextIfExists('lbl-wh-avg-current', isEn ? `Average stock ${w.currentYear}` : `متوسط المخزون ${w.currentYear}`);
        set('wh-avg-previous', sar(w.averageStockPreviousYear), isEn ? `${w.previousYearMonths} month ends` : `${w.previousYearMonths} نهاية شهر`);
        setTextIfExists('lbl-wh-avg-previous', isEn ? `Average stock ${w.currentYear - 1}` : `متوسط المخزون ${w.currentYear - 1}`);
        set('wh-peak', sar(w.peakMonthEndValue), month(w.peakMonthEnd));

        const colorChange = (id, v) => {
            const el = document.getElementById('val-' + id);
            if (!el) return;
            el.style.color = v == null || v === 0 ? '' : (v < 0 ? '#be123c' : '#047857');
        };
        colorChange('wh-change-month', w.changeVsPreviousMonthPercent);
        colorChange('wh-change-year-end', w.changeVsPreviousYearEndPercent);

        // Row 2: value by warehouse group
        set('wh-main-store', sar(w.mainStoreValue));
        set('wh-custody', sar(w.custodyValue));
        set('wh-glass', sar(w.glassValue));
        set('wh-tools', sar(w.toolsValue));
        set('wh-repaired', sar(w.repairedPartsValue));
        set('wh-custody-share', share(w.custodySharePercent), isEn ? 'of stock value' : 'من قيمة المخزون');

        // Row 3: the lines behind the value
        set('wh-lines', sar(w.stockLines));
        set('wh-items', sar(w.distinctItems));
        set('wh-warehouses', sar(w.warehousesWithStock));
        set('wh-negative-lines', sar(w.negativeStockLines));
        set('wh-negative-value', sar(w.negativeLinesValue));
        set('wh-zero-lines', sar(w.zeroValueLines));

        // Detail tables: warehouse group and item group (the doughnut shows the positive slices;
        // the list underneath shows every row, negative "Other" included, as the workbook does).
        const groupNames = isEn ? {} : { 'Main store': 'المستودع الرئيسي', 'Custody': 'العهد', 'Glass': 'الزجاج', 'Tools': 'العدة', 'Other': 'أخرى' };
        const palette = ['#b0841a', '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#94a3b8'];
        const valueList = (key, items, labelOf) => {
            items = items || [];
            const positive = items.filter(i => i.value > 0);
            const canvas = document.getElementById('chart-' + key);
            if (canvas && positive.length) {
                renderDoughnut(canvas, 'chart-' + key, positive.map(labelOf), positive.map(i => Math.round(i.value)), positive.map(i => palette[items.indexOf(i) % palette.length]));
            }
            const list = document.getElementById(key + '-list');
            if (list) {
                list.innerHTML = items.length ? items.map((it, i) =>
                    `<div class="flex justify-between items-center gap-3 bg-slate-50 rounded-lg px-3 py-1.5">
                        <span dir="auto" class="text-xs font-bold text-slate-700 truncate"><i class="fa-solid fa-circle text-[8px] me-1.5" style="color:${palette[i % palette.length]}"></i>${esc(labelOf(it))}</span>
                        <span class="text-xs font-black text-slate-900 whitespace-nowrap">${sar(it.value)} <span class="text-slate-400">(${share(it.sharePercent)})</span></span>
                    </div>`).join('') : empty;
            }
        };
        valueList('wh-groups', w.warehouseGroups, i => groupNames[i.label] || i.label);
        valueList('wh-item-groups', w.itemGroups, i => i.label === 'Other' ? (isEn ? 'Other' : 'أخرى') : i.label);

        // Month-end trend
        const months = w.months || [];
        const body = document.getElementById('wh-month-rows');
        if (body) {
            body.innerHTML = months.length ? months.slice().reverse().map(m =>
                `<tr class="border-b border-slate-100">
                    <td class="py-1.5 px-2 font-bold text-slate-700">${esc(month(m.monthEnd))}</td>
                    <td class="py-1.5 px-2 font-black text-slate-900">${sar(m.stockValue)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${sar(m.mainStore)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${sar(m.custody)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${sar(m.lines)}</td>
                </tr>`).join('') : `<tr><td colspan="5" class="py-3">${empty}</td></tr>`;
        }
        const canvas = document.getElementById('chart-wh-trend');
        if (canvas && window.Chart) {
            const labels = months.map(m => month(m.monthEnd));
            const series = [
                { label: isEn ? 'Stock value' : 'قيمة المخزون', data: months.map(m => Math.round(m.stockValue)), borderColor: '#b0841a', backgroundColor: 'rgba(176,132,26,0.12)', fill: true },
                { label: isEn ? 'Main store' : 'المستودع الرئيسي', data: months.map(m => Math.round(m.mainStore)), borderColor: '#10b981', backgroundColor: 'transparent' },
                { label: isEn ? 'Custody' : 'العهد', data: months.map(m => Math.round(m.custody)), borderColor: '#3b82f6', backgroundColor: 'transparent' }
            ];
            if (warehouseTrendChart) {
                warehouseTrendChart.data.labels = labels;
                series.forEach((s, i) => { warehouseTrendChart.data.datasets[i].data = s.data; warehouseTrendChart.data.datasets[i].label = s.label; });
                warehouseTrendChart.update();
            } else {
                warehouseTrendChart = new Chart(canvas, {
                    type: 'line',
                    data: { labels, datasets: series.map(s => ({ ...s, tension: 0.3, borderWidth: 2, pointRadius: 2 })) },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'bottom', labels: { font: { family: RawahelI18n.chartFont(), size: 11, weight: '700' }, usePointStyle: true } },
                            tooltip: { callbacks: { label: c => `${c.dataset.label}: ${formatNumber(c.parsed.y)}` } }
                        },
                        scales: {
                            x: { ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, ticks: { font: { family: RawahelI18n.chartFont(), size: 10 }, callback: v => formatNumber(v) } }
                        }
                    }
                });
            }
        }
    }

    // ───────── Umrah: Rawahel's two Umrah-portal workbooks (pilgrims, vouchers) ─────────
    const umrahCharts = {};

    function renderUmrahKpis() {
        if (!umrahKpiData) return;
        const P = umrahKpiData.pilgrims || {};
        const V = umrahKpiData.vouchers || {};
        const isEn = document.documentElement.lang === 'en';
        const locale = RawahelI18n.locale();
        const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        const num = v => v == null ? '--' : formatNumber(Math.round(v));
        const dec = v => v == null ? '--' : Number(v).toFixed(1);
        const pct = v => v == null ? '--' : Number(v).toFixed(1) + '%';
        const day = d => d ? new Date(d).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
        const monthName = (y, mo) => new Date(y, mo - 1, 1).toLocaleDateString(locale, { month: 'short', year: 'numeric' });
        const set = (id, v, sub) => { setTextIfExists('val-' + id, v); if (sub !== undefined) setTextIfExists('sub-' + id, sub); };
        const empty = msg => `<span class="text-xs text-slate-400 font-bold">${msg}</span>`;
        const noPilgrims = isEn ? 'No pilgrims yet. Upload the Umrah portal pilgrims report in the ERP.' : 'لا توجد بيانات بعد. ارفع تقرير المعتمرين من منصة العمرة في نظام ERP.';
        const noVouchers = isEn ? 'No vouchers yet. Upload the Umrah portal vouchers report in the ERP.' : 'لا توجد بيانات بعد. ارفع تقرير الفواتير من منصة العمرة في نظام ERP.';
        const range = (a, b) => a ? `(${day(a)} - ${day(b)})` : '';
        document.querySelectorAll('.umrah-pilgrims-period').forEach(el => { el.textContent = range(P.firstEntry, P.lastEntry); });
        document.querySelectorAll('.umrah-vouchers-period').forEach(el => { el.textContent = range(V.firstIssue, V.lastIssue); });

        const palette = ['#b0841a', '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#94a3b8', '#ef4444'];
        const labels = {
            'Exited': ['Exited', 'خرج من المملكة'], 'In Kingdom': ['In Kingdom', 'داخل المملكة'], 'Visa printed': ['Visa printed', 'تم طباعة التأشيرة'],
            'No visa': ['No visa', 'لم تصدر التأشيرة'], 'Male': ['Male', 'ذكور'], 'Female': ['Female', 'إناث'], 'Other': ['Other', 'أخرى'],
            'Visa fees': ['Visa fees', 'رسوم التأشيرة'], 'Hotels': ['Hotels', 'الفنادق'], 'Returned': ['Returned', 'المرتجع'],
            'E-services': ['E-services', 'الخدمات الإلكترونية'], 'Transport': ['Transport', 'النقل'], 'Insurance': ['Insurance', 'التأمين']
        };
        const label = l => labels[l] ? labels[l][isEn ? 0 : 1] : l;
        // value: the item's figure (count or amount); the chart takes only positive slices.
        const split = (key, items, value, noData) => {
            items = items || [];
            const positive = items.filter(i => value(i) > 0);
            const canvas = document.getElementById('chart-' + key);
            if (canvas && positive.length) {
                renderDoughnut(canvas, 'chart-' + key, positive.map(i => label(i.label)), positive.map(i => Math.round(value(i))), positive.map(i => palette[items.indexOf(i) % palette.length]));
            }
            const list = document.getElementById(key + '-list');
            if (list) {
                list.innerHTML = items.length ? items.map((it, i) =>
                    `<div class="flex justify-between items-center gap-3 bg-slate-50 rounded-lg px-3 py-1.5">
                        <span dir="auto" class="text-xs font-bold text-slate-700 truncate"><i class="fa-solid fa-circle text-[8px] me-1.5" style="color:${palette[i % palette.length]}"></i>${esc(label(it.label))}</span>
                        <span class="text-xs font-black text-slate-900 whitespace-nowrap">${num(value(it))} <span class="text-slate-400">(${pct(it.sharePercent)})</span></span>
                    </div>`).join('') : empty(noData);
            }
        };
        const chart = (key, labelsArr, datasets, twoAxes) => {
            const canvas = document.getElementById('chart-' + key);
            if (!canvas || !window.Chart) return;
            if (umrahCharts[key]) {
                umrahCharts[key].data.labels = labelsArr;
                datasets.forEach((d, i) => { umrahCharts[key].data.datasets[i].data = d.data; });
                umrahCharts[key].update();
                return;
            }
            const scales = {
                x: { ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } }, grid: { display: false } },
                y: { beginAtZero: true, position: 'left', ticks: { font: { family: RawahelI18n.chartFont(), size: 10 }, callback: v => formatNumber(v) } }
            };
            if (twoAxes) scales.y1 = { beginAtZero: true, position: 'right', grid: { display: false }, ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } } };
            umrahCharts[key] = new Chart(canvas, {
                type: 'bar',
                data: { labels: labelsArr, datasets },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'bottom', labels: { font: { family: RawahelI18n.chartFont(), size: 11, weight: '700' }, usePointStyle: true } },
                        tooltip: { callbacks: { label: c => `${c.dataset.label}: ${formatNumber(c.parsed.y)}` } }
                    },
                    scales
                }
            });
        };

        // ── Pilgrims ──
        if (P.hasData) {
            set('up-pilgrims', num(P.pilgrims));
            set('up-entered', num(P.entered));
            set('up-exited', num(P.exited));
            set('up-in-kingdom', num(P.inKingdomNow));
            set('up-arrival-rate', pct(P.arrivalRatePercent), isEn ? 'entered / pilgrims' : 'الداخلون ÷ المعتمرين');
            set('up-avg-stay', dec(P.averageStayDays));
            set('up-no-visa', num(P.visaNotIssued));
            set('up-rejected', num(P.visaRejected));
            set('up-absent', num(P.absentReported));
            set('up-exceeded', num(P.exceededProgramme));
            set('up-female', pct(P.femaleSharePercent));
            set('up-nationalities', num(P.nationalities));
            set('up-agents', num(P.agents));
            set('up-groups', num(P.groups));
            set('up-group-size', dec(P.averageGroupSize), isEn ? 'pilgrims per group' : 'معتمر لكل مجموعة');
            set('up-programme', dec(P.averageProgrammeDays));
            set('up-land', num(P.landArrivals));
            set('up-deaths', num(P.deaths));
        }
        split('up-status-split', P.statuses, i => i.count, noPilgrims);
        split('up-gender-split', P.genders, i => i.count, noPilgrims);
        split('up-nationality-split', P.topNationalities, i => i.count, noPilgrims);
        const pm = P.months || [];
        const pBody = document.getElementById('up-month-rows');
        if (pBody) {
            pBody.innerHTML = pm.length ? pm.slice().reverse().map(x =>
                `<tr class="border-b border-slate-100">
                    <td class="py-1.5 px-2 font-bold text-slate-700">${esc(monthName(x.year, x.month))}</td>
                    <td class="py-1.5 px-2 font-black text-slate-900">${num(x.entries)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(x.exits)}</td>
                </tr>`).join('') : `<tr><td colspan="3" class="py-3">${empty(noPilgrims)}</td></tr>`;
        }
        if (pm.length) {
            chart('up-monthly', pm.map(x => monthName(x.year, x.month)), [
                { label: isEn ? 'Entries' : 'الدخول', data: pm.map(x => x.entries), backgroundColor: '#b0841a', borderRadius: 3 },
                { label: isEn ? 'Exits' : 'الخروج', data: pm.map(x => x.exits), backgroundColor: '#3b82f6', borderRadius: 3 }
            ], false);
        }

        // ── Vouchers ──
        if (V.hasData) {
            set('uv-total', num(V.totalAmount));
            set('uv-vouchers', num(V.vouchers));
            set('uv-pilgrims', num(V.pilgrims));
            set('uv-per-pilgrim', num(V.amountPerPilgrim));
            set('uv-group-size', dec(V.averageGroupSize), isEn ? 'pilgrims per voucher' : 'معتمر لكل فاتورة');
            set('uv-programme', dec(V.averageProgrammeDays));
            set('uv-visa', num(V.visaFees));
            set('uv-hotels', num(V.hotels));
            set('uv-transport', num(V.transport));
            set('uv-returned', num(V.returnedToUmrahCompany));
            set('uv-return-margin', pct(V.returnMarginPercent), isEn ? 'of the total amount' : 'من المبلغ الإجمالي');
            set('uv-agents', num(V.agents));
            set('uv-insurance', num(V.insurance));
            set('uv-eservices', num(V.eServices));
            set('uv-ground', num(V.groundServices));
            set('uv-makkah', num(V.makkahHotels));
            set('uv-madinah', num(V.madinahHotels));
            set('uv-sub-agents', num(V.subAgents));
        }
        split('uv-component-split', V.components, i => i.amount, noVouchers);
        split('uv-agent-split', V.topAgents, i => i.amount, noVouchers);
        const vm = V.months || [];
        const vBody = document.getElementById('uv-month-rows');
        if (vBody) {
            vBody.innerHTML = vm.length ? vm.slice().reverse().map(x =>
                `<tr class="border-b border-slate-100">
                    <td class="py-1.5 px-2 font-bold text-slate-700">${esc(monthName(x.year, x.month))}</td>
                    <td class="py-1.5 px-2 font-black text-slate-900">${num(x.amount)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(x.pilgrims)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(x.vouchers)}</td>
                </tr>`).join('') : `<tr><td colspan="4" class="py-3">${empty(noVouchers)}</td></tr>`;
        }
        if (vm.length) {
            chart('uv-monthly', vm.map(x => monthName(x.year, x.month)), [
                { label: isEn ? 'Amount (SAR)' : 'المبلغ (ر.س)', data: vm.map(x => Math.round(x.amount)), backgroundColor: '#b0841a', borderRadius: 3, yAxisID: 'y' },
                { label: isEn ? 'Pilgrims' : 'المعتمرون', data: vm.map(x => x.pilgrims), type: 'line', borderColor: '#3b82f6', backgroundColor: '#3b82f6', tension: 0.3, pointRadius: 2, yAxisID: 'y1' }
            ], true);
        }
    }

    // ───────── Sales: Rawahel's "Sales: rent orders" workbook ─────────
    let salesMonthlyChart = null;

    function renderSalesKpis() {
        if (!salesKpiData) return;
        const s = salesKpiData;
        const isEn = document.documentElement.lang === 'en';
        const locale = RawahelI18n.locale();
        const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        const num = v => v == null ? '--' : formatNumber(Math.round(v));
        const pct = v => v == null ? '--' : Number(v).toFixed(1) + '%';
        const day = d => d ? new Date(d).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
        const monthName = (y, mo) => new Date(y, mo - 1, 1).toLocaleDateString(locale, { month: 'short', year: 'numeric' });
        const set = (id, v, sub) => { setTextIfExists('val-' + id, v); if (sub !== undefined) setTextIfExists('sub-' + id, sub); };
        const empty = '<span class="text-xs text-slate-400 font-bold">' +
            (isEn ? 'No order lines yet. Upload the AX rent order lines in the ERP.' : 'لا توجد بنود بعد. ارفع بنود أوامر الإيجار من AX في نظام ERP.') + '</span>';

        const period = s.firstDate ? `${day(s.firstDate)} - ${day(s.lastDate)}` : '';
        document.querySelectorAll('.sales-period').forEach(el => { el.textContent = period ? `(${period})` : ''; });
        if (!s.hasData) {
            ['sl-month-rows', 'sl-pool-year-rows'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = `<tr><td colspan="5" class="py-3">${empty}</td></tr>`; });
            return;
        }

        const throughMonth = monthName(s.currentYear, s.comparedThroughMonth);
        const sameMonths = isEn ? `Jan-${monthName(s.previousYear, s.comparedThroughMonth)}` : `يناير - ${monthName(s.previousYear, s.comparedThroughMonth)}`;

        // Row 1: sales
        setTextIfExists('lbl-sl-current', isEn ? `Sales ${s.currentYear} (SAR)` : `مبيعات ${s.currentYear} (ر.س)`);
        set('sl-current', num(s.salesCurrentYear), (isEn ? 'to ' : 'حتى ') + day(s.lastDate));
        setTextIfExists('lbl-sl-previous-period', isEn ? `Sales ${sameMonths}` : `مبيعات ${sameMonths}`);
        set('sl-previous-period', num(s.salesPreviousSamePeriod));
        const growth = s.growthPercent;
        set('sl-growth', growth == null ? '--' : (growth > 0 ? '+' : '') + Number(growth).toFixed(1) + '%', isEn ? 'vs the same months' : 'مقارنة بنفس الأشهر');
        const growthEl = document.getElementById('val-sl-growth');
        if (growthEl) growthEl.style.color = growth == null || growth === 0 ? '' : (growth > 0 ? '#047857' : '#be123c');
        setTextIfExists('lbl-sl-previous-year', isEn ? `Sales ${s.previousYear} full year` : `مبيعات ${s.previousYear} كاملة`);
        set('sl-previous-year', num(s.salesPreviousYear));
        setTextIfExists('lbl-sl-avg-month', isEn ? `Avg monthly sales ${s.currentYear}` : `متوسط المبيعات الشهري ${s.currentYear}`);
        set('sl-avg-month', num(s.averageMonthlyCurrentYear), isEn ? `over ${s.comparedThroughMonth} months` : `على ${s.comparedThroughMonth} شهر`);
        set('sl-invoiced', pct(s.invoicedSharePercent), isEn ? 'of all sales' : 'من إجمالي المبيعات');

        // Row 2: buses and lines
        set('sl-completed', num(s.completedBuses));
        set('sl-ordered', num(s.busesOrdered));
        set('sl-fulfilment', pct(s.fulfilmentRatePercent), isEn ? 'completed / ordered' : 'المنفذة ÷ المطلوبة');
        set('sl-per-bus', num(s.salesPerCompletedBus));
        set('sl-lines', num(s.orderLines));
        set('sl-open-lines', num(s.openOrderLines), isEn ? 'open orders' : 'أوامر مفتوحة');

        // Row 3: open orders and reach
        set('sl-open-value', num(s.openOrderValue));
        set('sl-customers', num(s.customers), isEn ? 'excluding internal' : 'بدون الداخلي');
        set('sl-routes', num(s.routesSold));
        set('sl-pools', num(s.salesPools));
        set('sl-top-share', pct(s.topCustomerSharePercent), s.topCustomer || '');
        set('sl-internal', num(s.internalLines));

        // Detail tables: sales pool, line status, customer (top five + Other)
        const palette = ['#b0841a', '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#94a3b8'];
        const label = l => l === 'Other' ? (isEn ? 'Other' : 'أخرى')
            : l === 'Invoiced' ? (isEn ? 'Invoiced' : 'مفوتر')
            : l === 'Open order' ? (isEn ? 'Open order' : 'غير مفوتر') : l;
        const split = (key, items) => {
            items = items || [];
            const positive = items.filter(i => i.sales > 0);
            const canvas = document.getElementById('chart-' + key);
            if (canvas && positive.length) {
                renderDoughnut(canvas, 'chart-' + key, positive.map(i => label(i.label)), positive.map(i => Math.round(i.sales)), positive.map(i => palette[items.indexOf(i) % palette.length]));
            }
            const list = document.getElementById(key + '-list');
            if (list) {
                list.innerHTML = items.length ? items.map((it, i) =>
                    `<div class="flex justify-between items-center gap-3 bg-slate-50 rounded-lg px-3 py-1.5">
                        <span dir="auto" class="text-xs font-bold text-slate-700 truncate"><i class="fa-solid fa-circle text-[8px] me-1.5" style="color:${palette[i % palette.length]}"></i>${esc(label(it.label))}</span>
                        <span class="text-xs font-black text-slate-900 whitespace-nowrap">${num(it.sales)} <span class="text-slate-400">(${pct(it.sharePercent)})</span></span>
                    </div>`).join('') : empty;
            }
        };
        split('sl-pool-split', s.pools);
        split('sl-status-split', s.statuses);
        split('sl-customer-split', s.topCustomers);

        // Sales by month
        const months = s.months || [];
        const body = document.getElementById('sl-month-rows');
        if (body) {
            body.innerHTML = months.slice().reverse().map(x =>
                `<tr class="border-b border-slate-100">
                    <td class="py-1.5 px-2 font-bold text-slate-700">${esc(monthName(x.year, x.month))}</td>
                    <td class="py-1.5 px-2 font-black text-slate-900">${num(x.sales)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(x.completedBuses)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(x.lines)}</td>
                </tr>`).join('');
        }
        const canvas = document.getElementById('chart-sl-monthly');
        if (canvas && window.Chart) {
            const labels = months.map(x => monthName(x.year, x.month));
            const sales = months.map(x => Math.round(x.sales));
            const buses = months.map(x => Math.round(x.completedBuses));
            if (salesMonthlyChart) {
                salesMonthlyChart.data.labels = labels;
                salesMonthlyChart.data.datasets[0].data = sales;
                salesMonthlyChart.data.datasets[1].data = buses;
                salesMonthlyChart.update();
            } else {
                salesMonthlyChart = new Chart(canvas, {
                    type: 'bar',
                    data: {
                        labels,
                        datasets: [
                            { label: isEn ? 'Sales (SAR)' : 'المبيعات (ر.س)', data: sales, backgroundColor: '#b0841a', borderRadius: 3, yAxisID: 'y' },
                            { label: isEn ? 'Completed buses' : 'الحافلات المنفذة', data: buses, type: 'line', borderColor: '#3b82f6', backgroundColor: '#3b82f6', tension: 0.3, pointRadius: 2, yAxisID: 'y1' }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'bottom', labels: { font: { family: RawahelI18n.chartFont(), size: 11, weight: '700' }, usePointStyle: true } },
                            tooltip: { callbacks: { label: c => `${c.dataset.label}: ${formatNumber(c.parsed.y)}` } }
                        },
                        scales: {
                            x: { ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, position: 'left', ticks: { font: { family: RawahelI18n.chartFont(), size: 10 }, callback: v => formatNumber(v) } },
                            y1: { beginAtZero: true, position: 'right', grid: { display: false }, ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } } }
                        }
                    }
                });
            }
        }

        // Sales pool by year
        setTextIfExists('sl-pool-prev-head', `${s.previousYear} (${isEn ? 'SAR' : 'ر.س'})`);
        setTextIfExists('sl-pool-cur-head', `${s.currentYear} (${isEn ? 'SAR' : 'ر.س'})`);
        const poolBody = document.getElementById('sl-pool-year-rows');
        if (poolBody) {
            poolBody.innerHTML = (s.poolsByYear || []).map(p =>
                `<tr class="border-b border-slate-100">
                    <td class="py-1.5 px-2 font-black text-slate-900">${esc(p.pool)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(p.salesPreviousYear)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(p.salesCurrentYear)}</td>
                    <td class="py-1.5 px-2 font-black text-[#b0841a]">${num(p.total)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${pct(p.sharePercent)}</td>
                </tr>`).join('');
        }
    }

    function updateKpiFlagElement(elementId, value, target) {
        const el = document.getElementById(elementId);
        if (!el) return;

        const val = parseFloat(value);
        if (isNaN(val)) {
            el.className = 'text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500';
            el.innerText = '--';
            return;
        }

        if (val >= target) {
            el.className = 'text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200';
            el.innerText = 'ممتاز 🟢';
        } else if (val >= target - 10) {
            el.className = 'text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200';
            el.innerText = 'جيد 🟡';
        } else {
            el.className = 'text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200';
            el.innerText = 'ضعيف 🔴';
        }
    }

    // ───────── 4. Portal KPI Cards ─────────
    function renderPortalKpiCards() {
        const container = document.getElementById('portal-kpis-container');
        if (!container || !kpiData) return;

        const kpiGroups = [
            {
                titleAr: 'مؤشرات المشاريع',
                titleEn: 'Project KPIs',
                icon: 'fa-diagram-project',
                cards: [
                    { label: 'إجمالي المشاريع', value: kpiData.totalProjects, unit: '', icon: 'fa-folder' },
                    { label: 'المشاريع النشطة', value: kpiData.activeProjects, unit: '', icon: 'fa-play' },
                    { label: 'المشاريع المكتملة', value: kpiData.completedProjects, unit: '', icon: 'fa-check' },
                    { label: 'المشاريع المتأخرة', value: kpiData.delayedProjects, unit: '', icon: 'fa-clock', flagInverse: true },
                    { label: 'نسبة الإنجاز', value: kpiData.projectCompletionRate?.toFixed(1), unit: '%', icon: 'fa-chart-pie' },
                    { label: 'معدل التأخير', value: kpiData.projectDelayRate?.toFixed(1), unit: '%', icon: 'fa-exclamation-triangle', flagInverse: true },
                    { label: 'متوسط التقدم', value: kpiData.averageProjectProgress?.toFixed(1), unit: '%', icon: 'fa-chart-line' },
                    { label: 'الجديدة هذا الشهر', value: kpiData.newProjectsThisMonth, unit: '', icon: 'fa-calendar-plus' },
                    { label: 'مؤشر صحة المشاريع', value: kpiData.projectHealthIndex?.toFixed(1), unit: '%', icon: 'fa-heartbeat' },
                ]
            },
            {
                titleAr: 'مؤشرات الأسطول',
                titleEn: 'Fleet KPIs',
                icon: 'fa-truck-moving',
                cards: [
                    { label: 'إجمالي المركبات', value: kpiData.totalVehicles, unit: '', icon: 'fa-truck' },
                    { label: 'مركبات متاحة', value: kpiData.availableVehicles, unit: '', icon: 'fa-check-circle' },
                    { label: 'مركبات نشطة', value: kpiData.activeVehicles, unit: '', icon: 'fa-play-circle' },
                    { label: 'في الصيانة', value: kpiData.maintenanceVehicles, unit: '', icon: 'fa-wrench' },
                    { label: 'معدل الاستغلال', value: kpiData.fleetUtilizationRate?.toFixed(1), unit: '%', icon: 'fa-gauge-high' },
                    { label: 'معدل التوفر', value: kpiData.fleetAvailabilityRate?.toFixed(1), unit: '%', icon: 'fa-battery-three-quarters' },
                    { label: 'معدل الصيانة', value: kpiData.fleetMaintenanceRate?.toFixed(1), unit: '%', icon: 'fa-tools', flagInverse: true },
                    { label: 'إجمالي السعة', value: kpiData.fleetTotalCapacity?.toFixed(0), unit: '', icon: 'fa-users' },
                ]
            },
            {
                titleAr: 'مؤشرات الرحلات',
                titleEn: 'Trip KPIs',
                icon: 'fa-route',
                cards: [
                    { label: 'إجمالي الرحلات', value: kpiData.totalTrips, unit: '', icon: 'fa-route' },
                    { label: 'رحلات مكتملة', value: kpiData.completedTrips, unit: '', icon: 'fa-flag-checkered' },
                    { label: 'رحلات جارية', value: kpiData.inProgressTrips, unit: '', icon: 'fa-spinner' },
                    { label: 'رحلات مجدولة', value: kpiData.scheduledTrips, unit: '', icon: 'fa-calendar' },
                    { label: 'رحلات ملغاة', value: kpiData.cancelledTrips, unit: '', icon: 'fa-ban', flagInverse: true },
                    { label: 'نسبة الإكمال', value: kpiData.tripCompletionRate?.toFixed(1), unit: '%', icon: 'fa-chart-pie' },
                    { label: 'معدل الالتزام', value: kpiData.tripOnTimeRate?.toFixed(1), unit: '%', icon: 'fa-clock' },
                    { label: 'معدل الإلغاء', value: kpiData.tripCancellationRate?.toFixed(1), unit: '%', icon: 'fa-times', flagInverse: true },
                ]
            },
            {
                titleAr: 'مؤشرات المهام',
                titleEn: 'Task KPIs',
                icon: 'fa-tasks',
                cards: [
                    { label: 'إجمالي المهام', value: kpiData.totalTasks, unit: '', icon: 'fa-list-check' },
                    { label: 'مهام مكتملة', value: kpiData.doneTasks, unit: '', icon: 'fa-check-double' },
                    { label: 'قيد التنفيذ', value: kpiData.inProgressTasks, unit: '', icon: 'fa-spinner' },
                    { label: 'قيد المراجعة', value: kpiData.inReviewTasks, unit: '', icon: 'fa-eye' },
                    { label: 'لم تبدأ', value: kpiData.toDoTasks, unit: '', icon: 'fa-inbox' },
                    { label: 'مهام متأخرة', value: kpiData.overdueTasks, unit: '', icon: 'fa-exclamation-circle', flagInverse: true },
                    { label: 'نسبة الإنجاز', value: kpiData.taskCompletionRate?.toFixed(1), unit: '%', icon: 'fa-chart-pie' },
                    { label: 'ساعات مقدرة', value: kpiData.totalEstimatedHours?.toFixed(0), unit: ' ساعة', icon: 'fa-hourglass' },
                ]
            },
            {
                titleAr: 'مؤشرات المراحل',
                titleEn: 'Milestone KPIs',
                icon: 'fa-flag',
                cards: [
                    { label: 'إجمالي المراحل', value: kpiData.totalMilestones, unit: '', icon: 'fa-flag' },
                    { label: 'مراحل مكتملة', value: kpiData.completedMilestones, unit: '', icon: 'fa-flag-checkered' },
                    { label: 'مراحل متأخرة', value: kpiData.overdueMilestones, unit: '', icon: 'fa-exclamation-triangle', flagInverse: true },
                    { label: 'نسبة الإنجاز', value: kpiData.milestoneCompletionRate?.toFixed(1), unit: '%', icon: 'fa-chart-pie' },
                ]
            },
            {
                titleAr: 'المؤشرات التنفيذية',
                titleEn: 'Executive KPIs',
                icon: 'fa-gauge',
                cards: [
                    { label: 'العملاء', value: kpiData.totalClients, unit: '', icon: 'fa-building' },
                    { label: 'العقود', value: kpiData.totalContracts, unit: '', icon: 'fa-file-contract' },
                    { label: 'المسارات', value: kpiData.totalRoutes, unit: '', icon: 'fa-map-signs' },
                    { label: 'الأداء التشغيلي', value: kpiData.operationalPerformanceIndex?.toFixed(1), unit: '%', icon: 'fa-tachometer-alt' },
                ]
            }
        ];

        container.innerHTML = kpiGroups.map(group => `
            <div class="mb-8">
                <div class="flex items-center gap-2 mb-4">
                    <i class="fa-solid ${group.icon} text-[#b0841a]"></i>
                    <h3 class="text-sm font-black text-slate-800">${group.titleAr}</h3>
                    <span class="text-[10px] text-slate-400 font-bold">${group.titleEn}</span>
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    ${group.cards.map(c => renderKpiCard(c)).join('')}
                </div>
            </div>`).join('');
    }

    function renderKpiCard(cfg) {
        const val = cfg.value ?? '—';
        const flag = getFlag(val, cfg.flagInverse);
        return `
        <div class="glass-card p-4 rounded-xl flex flex-col justify-between h-36 portal-kpi-card">
            <div class="flex justify-between items-start">
                <span class="text-[11px] font-black text-slate-700">${cfg.label}</span>
                <span class="text-[9px] font-bold px-2 py-0.5 rounded-full ${flag.classes}">${flag.text}</span>
            </div>
            <div class="text-center my-2">
                <span class="text-2xl font-black text-slate-900">${val}${cfg.unit || ''}</span>
            </div>
            <div class="flex justify-end">
                <i class="fa-solid ${cfg.icon} text-xs text-[#b0841a]/50"></i>
            </div>
        </div>`;
    }

    function getFlag(value, inverse) {
        const v = parseFloat(value);
        if (isNaN(v)) return { text: '—', classes: 'bg-slate-100 text-slate-500' };

        if (typeof inverse === 'undefined' || !inverse) {
            // Higher is better
            if (v >= 75) return { text: 'ممتاز', classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200' };
            if (v >= 50) return { text: 'جيد', classes: 'bg-amber-50 text-amber-700 border border-amber-200' };
            if (v > 0) return { text: 'يحتاج تحسين', classes: 'bg-red-50 text-red-600 border border-red-200' };
            return { text: '—', classes: 'bg-slate-100 text-slate-500' };
        } else {
            // Lower is better (delays, cancellations, maintenance)
            if (v === 0) return { text: 'ممتاز', classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200' };
            if (v <= 10) return { text: 'جيد', classes: 'bg-amber-50 text-amber-700 border border-amber-200' };
            return { text: 'يحتاج متابعة', classes: 'bg-red-50 text-red-600 border border-red-200' };
        }
    }

    // ───────── 5. Charts ─────────
    function renderCharts() {
        renderProjectStatusChart();
        renderFleetStatusChart();
        renderTripStatusChart();
        renderTaskStatusChart();
    }

    function renderProjectStatusChart() {
        const canvas = document.getElementById('chart-projects-status');
        if (!canvas || !kpiData) return;

        const data = [kpiData.activeProjects, kpiData.planningProjects, kpiData.completedProjects, kpiData.onHoldProjects, kpiData.delayedProjects];
        const labels = ['نشط', 'تخطيط', 'مكتمل', 'متوقف', 'متأخر'];
        const colors = ['#10b981', '#3b82f6', '#64748b', '#f59e0b', '#ef4444'];

        renderDoughnut(canvas, 'chart-projects-status', labels, data, colors);
    }

    function renderFleetStatusChart() {
        const canvas = document.getElementById('chart-fleet-status');
        if (!canvas || !kpiData) return;

        const data = [kpiData.availableVehicles, kpiData.activeVehicles, kpiData.maintenanceVehicles, kpiData.outOfServiceVehicles];
        const labels = ['متاحة', 'نشطة', 'صيانة', 'خارج الخدمة'];
        const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

        renderDoughnut(canvas, 'chart-fleet-status', labels, data, colors);
    }

    function renderTripStatusChart() {
        const canvas = document.getElementById('chart-trips-status');
        if (!canvas || !kpiData) return;

        const data = [kpiData.completedTrips, kpiData.inProgressTrips, kpiData.scheduledTrips, kpiData.cancelledTrips];
        const labels = ['مكتملة', 'جارية', 'مجدولة', 'ملغاة'];
        const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#ef4444'];

        renderDoughnut(canvas, 'chart-trips-status', labels, data, colors);
    }

    function renderTaskStatusChart() {
        const canvas = document.getElementById('chart-tasks-status');
        if (!canvas || !kpiData) return;

        const data = [kpiData.doneTasks, kpiData.inProgressTasks, kpiData.inReviewTasks, kpiData.toDoTasks, kpiData.overdueTasks];
        const labels = ['مكتمل', 'قيد التنفيذ', 'مراجعة', 'لم تبدأ', 'متأخر'];
        const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#94a3b8', '#ef4444'];

        renderDoughnut(canvas, 'chart-tasks-status', labels, data, colors);
    }

    function renderDoughnut(canvas, key, labels, data, colors) {
        if (chartsInitialized[key]) {
            chartsInitialized[key].data.datasets[0].data = data;
            chartsInitialized[key].update();
            return;
        }

        chartsInitialized[key] = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 0,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        // Long names (customers) would squeeze the ring; the list under it has them.
                        display: !labels.some(name => String(name).length > 24),
                        position: 'bottom',
                        labels: {
                            font: { family: RawahelI18n.chartFont(), size: 11, weight: '700' },
                            padding: 12,
                            usePointStyle: true,
                            pointStyleWidth: 8
                        }
                    }
                }
            }
        });
    }

    // ───────── 6. Overview Counters ─────────
    function updateOverviewCounters() {
        if (!kpiData) return;

        // Update any overview elements that exist
        setTextIfExists('portal-total-projects', kpiData.totalProjects);
        setTextIfExists('portal-active-projects', kpiData.activeProjects);
        setTextIfExists('portal-total-vehicles', kpiData.totalVehicles);
        setTextIfExists('portal-total-trips', formatNumber(kpiData.totalTrips) + (document.documentElement.lang === 'en' ? ' trips' : ' رحلة'));
        setTextIfExists('portal-total-tasks', kpiData.totalTasks);
        setTextIfExists('portal-completion-rate', (kpiData.projectCompletionRate || 0).toFixed(1) + '%');
        setTextIfExists('portal-health-index', (kpiData.projectHealthIndex || 0).toFixed(1) + '%');
        setTextIfExists('portal-ops-index', (kpiData.operationalPerformanceIndex || 0).toFixed(1) + '%');
        setTextIfExists('portal-fleet-util', (kpiData.fleetUtilizationRate || 0).toFixed(1) + '%');
        setTextIfExists('portal-total-clients', kpiData.totalClients);
        setTextIfExists('portal-contract-value', formatCurrency(kpiData.totalContractValue));

        // Update progress bar for operations
        const opsProgress = document.getElementById('portal-ops-progress');
        if (opsProgress) {
            opsProgress.style.width = (kpiData.operationalPerformanceIndex || 0).toFixed(1) + '%';
        }
    }

    // ───────── 7. Ticker Update ─────────
    // ───────── Live news ticker ─────────
    // Built entirely from the KPI payloads loaded above and rebuilt on every auto-refresh. An item is
    // only included when its department actually has data (e.g. Finance once a balances sheet has
    // been uploaded), so the ticker never shows a placeholder, a "--", or a figure nobody uploaded.
    function tickerItem(icon, label, parts) {
        const body = parts.filter(Boolean).join(' <span class="text-slate-500 mx-1">—</span> ');
        return `<div class="ticker__item"><span class="text-gold-brand"><i class="fa-solid ${icon} me-1.5"></i> ${label}:</span> <span class="ms-1">${body}</span></div>`;
    }

    const hi = v => `<span class="text-[#b0841a] font-black">${v}</span>`;
    const good = v => `<span class="text-emerald-700 font-black">${v}</span>`;
    const pct = v => (Number(v) || 0).toFixed(1) + '%';

    function buildTickerItems() {
        const isEn = document.documentElement.lang === 'en';
        const items = [];

        const f = financeKpiData;
        if (f && f.balancesLoaded > 0) {
            const asOf = f.asOfDate ? new Date(f.asOfDate).toLocaleDateString(RawahelI18n.locale()) : '';
            items.push(tickerItem('fa-sack-dollar',
                (isEn ? 'Finance' : 'المالية') + (asOf ? ` (${isEn ? 'as of' : 'كما في'} ${asOf})` : ''), [
                `${isEn ? 'Revenue' : 'الإيرادات'} ${good(formatCurrency(f.totalRevenue))}`,
                `${isEn ? 'Net profit' : 'صافي الربح'} ${hi(formatCurrency(f.netProfit))} (${isEn ? 'margin' : 'هامش'} ${pct(f.netProfitMarginPercent)})`,
                `${isEn ? 'Cash' : 'النقد'} ${hi(formatCurrency(f.cashAndEquivalents))}`
            ]));
        }

        const o = operationsKpiData;
        if (o && o.totalDispatchOrders > 0) {
            items.push(tickerItem('fa-route', isEn ? 'Operations' : 'العمليات', [
                `${hi(formatNumber(o.totalDispatchOrders))} ${isEn ? 'trips' : 'رحلة'} ${isEn ? 'for' : 'لـ'} ${hi(formatNumber(o.clientsServedCount))} ${isEn ? 'clients' : 'عميل'}`,
                `${isEn ? 'completion' : 'نسبة الإنجاز'} ${good(pct(o.completionRatePercent))}`,
                `${hi(formatNumber(o.busesDeployedCount))} ${isEn ? 'buses' : 'حافلة'} ${isEn ? 'and' : 'و'} ${hi(formatNumber(o.driversAssignedCount))} ${isEn ? 'drivers' : 'سائق'}`
            ]));
        }

        const m = maintenanceKpiData;
        if (m && m.totalWorkOrders > 0) {
            items.push(tickerItem('fa-screwdriver-wrench', isEn ? 'Maintenance' : 'الصيانة', [
                `${hi(formatNumber(m.totalWorkOrders))} ${isEn ? 'work orders' : 'أمر عمل'}`,
                `${isEn ? 'completed' : 'مكتمل'} ${good(pct(m.completionRatePercent))}`,
                `${isEn ? 'avg repair time' : 'متوسط زمن الإصلاح'} ${hi((m.meanTimeToRepairHours || 0).toFixed(1) + (isEn ? ' hrs' : ' ساعة'))}`,
                m.waitingPartsCount > 0 ? `${hi(formatNumber(m.waitingPartsCount))} ${isEn ? 'waiting for parts' : 'متوقف على قطع غيار'}` : null
            ]));
        }

        const k = kpiData;
        if (k && k.totalVehicles > 0) {
            items.push(tickerItem('fa-bus-simple', isEn ? 'Fleet' : 'الأسطول', [
                `${hi(formatNumber(k.totalVehicles))} ${isEn ? 'buses' : 'حافلة'}`,
                `${isEn ? 'availability' : 'الجاهزية'} ${good(pct(k.fleetAvailabilityRate))}`,
                k.maintenanceVehicles > 0 ? `${hi(formatNumber(k.maintenanceVehicles))} ${isEn ? 'in maintenance' : 'قيد الصيانة'}` : null
            ]));
        }

        const s = salesKpiData;
        if (s && s.hasData) {
            items.push(tickerItem('fa-handshake', isEn ? 'Sales' : 'المبيعات', [
                `${hi(formatNumber(Math.round(s.salesCurrentYear)))} ${isEn ? 'SAR in' : 'ر.س في'} ${s.currentYear}`,
                s.growthPercent != null ? `${isEn ? 'growth' : 'النمو'} ${hi((s.growthPercent > 0 ? '+' : '') + Number(s.growthPercent).toFixed(1) + '%')}` : null,
                `${isEn ? 'fulfilment' : 'التنفيذ'} ${good(pct(s.fulfilmentRatePercent))}`
            ]));
        }

        const h = hrKpiData;
        if (h && h.headcount > 0) {
            items.push(tickerItem('fa-users', isEn ? 'HR' : 'الموارد البشرية', [
                `${hi(formatNumber(h.headcount))} ${isEn ? 'employees' : 'موظف'}`,
                `${isEn ? 'Saudization' : 'السعودة'} ${good(pct(h.saudizationPercent))}`,
                `${hi(formatNumber(h.driversCount))} ${isEn ? 'drivers' : 'سائق'}`
            ]));
        }

        const c = complianceKpiData;
        if (c && c.registeredViolationsCountActual > 0) {
            items.push(tickerItem('fa-scale-balanced', isEn ? 'Compliance' : 'الامتثال', [
                `${hi(formatNumber(c.openViolationsCount))} ${isEn ? 'open of' : 'مخالفة مفتوحة من'} ${hi(formatNumber(c.registeredViolationsCountActual))}`,
                `${isEn ? 'closure rate' : 'نسبة الإغلاق'} ${good(pct(c.violationsClosureRateActual))}`
            ]));
        }

        if (k && k.totalProjects > 0) {
            items.push(tickerItem('fa-diagram-project', isEn ? 'Projects' : 'المشاريع', [
                `${hi(formatNumber(k.totalProjects))} ${isEn ? 'projects,' : 'مشروع،'} ${hi(formatNumber(k.activeProjects))} ${isEn ? 'active' : 'نشط'}`,
                `${isEn ? 'avg progress' : 'متوسط التقدم'} ${good(pct(k.averageProjectProgress))}`
            ]));
        }

        if (k && k.totalTasks > 0) {
            items.push(tickerItem('fa-list-check', isEn ? 'Tasks' : 'المهام', [
                `${hi(formatNumber(k.doneTasks) + '/' + formatNumber(k.totalTasks))} ${isEn ? 'done' : 'منجزة'}`,
                k.overdueTasks > 0 ? `${hi(formatNumber(k.overdueTasks))} ${isEn ? 'overdue' : 'متأخرة'}` : null
            ]));
        }

        return items;
    }

    function setTickerContent(html, itemCount) {
        const track = document.getElementById('ticker-track');
        const dup = document.getElementById('ticker-track-dup');
        if (!track || !dup) return;
        track.innerHTML = html;
        dup.innerHTML = html;

        // Same reading speed however many departments have data: ~8s per item, 30s minimum.
        const container = document.getElementById('ticker-container');
        if (container) container.style.animationDuration = Math.max(30, itemCount * 8) + 's';
    }

    function updateTickerWithPortalData() {
        const items = buildTickerItems();
        const isEn = document.documentElement.lang === 'en';
        if (items.length === 0) {
            setTickerContent(`<div class="ticker__item"><span class="text-gold-brand"><i class="fa-solid fa-circle-info me-1.5"></i> ${isEn ? 'No KPI data uploaded yet.' : 'لا توجد بيانات مؤشرات مرفوعة بعد.'}</span></div>`, 1);
            return;
        }
        setTickerContent(items.join(''), items.length);
    }

    function showTickerError() {
        const isEn = document.documentElement.lang === 'en';
        setTickerContent(`<div class="ticker__item"><span class="text-gold-brand"><i class="fa-solid fa-triangle-exclamation me-1.5"></i> ${isEn ? 'Live KPIs are temporarily unavailable.' : 'تعذّر تحميل المؤشرات الحية مؤقتاً.'}</span></div>`, 1);
    }

    // ───────── UI State Helpers ─────────
    function showLoadingStates() {
        document.querySelectorAll('.portal-loading-skeleton').forEach(el => {
            el.classList.remove('hidden');
        });
        document.querySelectorAll('.portal-content').forEach(el => {
            el.classList.add('opacity-50', 'pointer-events-none');
        });
    }

    // ───────── Reset views state ─────────
    function resetDrilldownViews() {
        openProjectId = null;
        const listSection = document.getElementById('projects-list-section');
        const detailSection = document.getElementById('project-details-section');
        if (listSection && detailSection) {
            detailSection.classList.add('hidden');
            listSection.classList.remove('hidden');
        }
    }

    function hideLoadingStates() {
        document.querySelectorAll('.portal-loading-skeleton').forEach(el => {
            el.classList.add('hidden');
        });
        document.querySelectorAll('.portal-content').forEach(el => {
            el.classList.remove('opacity-50', 'pointer-events-none');
        });
    }

    function showLiveIndicator(isLive) {
        const indicator = document.getElementById('portal-live-indicator');
        if (!indicator) return;
        if (isLive) {
            indicator.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block me-1"></span><span class="text-[10px] font-bold text-emerald-600">مباشر</span>';
        } else {
            indicator.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-400 inline-block me-1"></span><span class="text-[10px] font-bold text-red-500">غير متصل</span>';
        }
    }

    function showErrorBanner(message) {
        const banner = document.getElementById('portal-error-banner');
        if (!banner) return;
        banner.classList.remove('hidden');
        banner.innerHTML = `
            <div class="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                <i class="fa-solid fa-triangle-exclamation text-red-500"></i>
                <span class="font-bold">${document.documentElement.lang === 'en' ? 'The ERP could not be reached' : 'تعذر الاتصال بالبوابة'} — ${message}</span>
                <button onclick="window.portalRetry()" class="ms-auto text-[10px] bg-red-100 hover:bg-red-200 px-3 py-1 rounded-lg font-black transition">إعادة المحاولة</button>
            </div>`;
    }

    window.portalRetry = function () {
        const banner = document.getElementById('portal-error-banner');
        if (banner) banner.classList.add('hidden');
        loadPortalData();
    };

    // ───────── Utility Helpers ─────────
    function setTextIfExists(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value ?? '—';
    }

    function formatNumber(num) {
        if (num == null) return '—';
        // Latin digits in both languages: most figures on the page were already written that way.
        return new Intl.NumberFormat('en-US').format(num);
    }

    function formatCurrency(num) {
        if (num == null) return '—';
        const isEn = document.documentElement.lang === 'en';
        const size = Math.abs(num);
        const [value, en, ar] = size >= 1000000 ? [(num / 1000000).toFixed(1), 'M', ' مليون']
            : size >= 1000 ? [(num / 1000).toFixed(1), 'K', ' ألف']
            : [formatNumber(num), '', ''];
        return isEn ? `SAR ${value}${en}` : `${value}${ar} ر.س`;
    }

    function renderEmptyState(titleAr, titleEn, icon) {
        return `
        <div class="col-span-full flex flex-col items-center justify-center py-16 text-center">
            <i class="fa-solid ${icon} text-4xl text-slate-300 mb-4"></i>
            <h4 class="text-sm font-black text-slate-500 mb-1">${document.documentElement.lang === 'en' ? titleEn : titleAr}</h4>
        </div>`;
    }

    // Helper to get target from localStorage or fallback to default
    function getKpiTarget(key, defaultValue) {
        const savedTargets = localStorage.getItem('kpi_targets');
        if (savedTargets) {
            try {
                const targets = JSON.parse(savedTargets);
                if (targets[key] !== undefined && targets[key] !== null) {
                    return parseFloat(targets[key]);
                }
            } catch (e) {
                console.error("Error parsing kpi_targets from localStorage:", e);
            }
        }
        return defaultValue;
    }

    // Helper to get full settings object for a KPI
    function getKpiSetting(key) {
        const savedSettings = localStorage.getItem('kpi_settings');
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                if (settings[key]) {
                    return settings[key];
                }
            } catch (e) {
                console.error("Error parsing kpi_settings from localStorage:", e);
            }
        }
        return null;
    }

    // Dynamic rendering of actual vs target card
    function renderActualVsTargetCard() {
        const cardContainer = document.getElementById('projects-actual-vs-target-card');
        if (!cardContainer) return;
        if (!projectKpiData) {
            cardContainer.innerHTML = '';
            return;
        }

        // Fetch targets from localStorage
        const projCompTarget = getKpiTarget('strat-goals-achieve', 100);
        const taskCompTarget = getKpiTarget('strat-init', 100);
        const tripFulfillTarget = getKpiTarget('ops-plan', 100);
        const fleetUtilTarget = getKpiTarget('fleet-util', 85);

        // Fetch actuals
        const projCompActual = parseFloat(projectKpiData.projectCompletionRateActual) || 0;
        const taskCompActual = parseFloat(projectKpiData.taskCompletionRateActual) || 0;
        const tripFulfillActual = parseFloat(projectKpiData.tripFulfillmentRateActual) || 0;
        const fleetUtilActual = parseFloat(projectKpiData.fleetUtilizationRateActual) || 0;

        const kpisToCompare = [
            {
                name: 'معدل إنجاز المشاريع',
                actual: projCompActual,
                target: projCompTarget,
                unit: '%',
                icon: 'fa-circle-check',
                desc: 'النسبة الكلية للمشاريع المكتملة بنجاح.'
            },
            {
                name: 'معدل إنجاز المهام',
                actual: taskCompActual,
                target: taskCompTarget,
                unit: '%',
                icon: 'fa-tasks',
                desc: 'نسبة المهام التي تم إنجازها بالكامل.'
            },
            {
                name: 'معدل تنفيذ الرحلات',
                actual: tripFulfillActual,
                target: tripFulfillTarget,
                unit: '%',
                icon: 'fa-route',
                desc: 'مطابقة الرحلات الميدانية المنفذة للمستهدف.'
            },
            {
                name: 'نسبة استغلال الأسطول',
                actual: fleetUtilActual,
                target: fleetUtilTarget,
                unit: '%',
                icon: 'fa-family-tree', // Wait, let's use truck-moving or similar
                icon: 'fa-truck-moving',
                desc: 'كفاءة تشغيل حافلات أسطول رواحل.'
            }
        ];

        let html = `
        <div class="glass-card p-6 rounded-3xl bg-white border border-[#b0841a]/30 shadow-xs">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 text-start">
                <div>
                    <h3 class="text-sm font-black text-slate-900 flex items-center gap-2">
                        <i class="fa-solid fa-chart-line text-[#b0841a]"></i>
                        <span>مقارنة الأداء الفعلي بالمستهدف التشغيلي للمشاريع</span>
                    </h3>
                    <p class="text-slate-500 text-[10px] leading-relaxed font-semibold mt-1">
                        يعرض هذا القسم مؤشرات أداء إدارة المشاريع الفعلية مقارنة بالأهداف المحددة في شاشة (إعدادات أهداف ونطاقات المؤشرات).
                    </p>
                </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-start">
        `;

        kpisToCompare.forEach(kpi => {
            const isAchieved = kpi.actual >= kpi.target;
            const statusLabel = isAchieved ? 'مستهدف محقق' : 'تحت المستهدف';
            const statusColor = isAchieved ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200';
            const progressColor = isAchieved ? 'bg-emerald-500' : 'bg-[#b0841a]';

            html += `
                <div class="flex flex-col justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/50">
                    <div>
                        <div class="flex justify-between items-start mb-2">
                            <div class="flex items-center gap-2">
                                <i class="fa-solid ${kpi.icon} text-[#b0841a] text-xs"></i>
                                <span class="text-[11px] font-black text-slate-800">${kpi.name}</span>
                            </div>
                            <span class="text-[8px] px-2 py-0.5 rounded-full font-black border ${statusColor}">${statusLabel}</span>
                        </div>
                        <p class="text-[9px] text-slate-400 font-semibold mb-3 leading-normal">${kpi.desc}</p>
                    </div>
                    
                    <div class="mt-2">
                        <div class="flex justify-between items-end mb-1 text-[10px] font-bold">
                            <span class="text-slate-500">الفعلي: <strong class="text-slate-800 text-xs">${kpi.actual}${kpi.unit}</strong></span>
                            <span class="text-slate-400">المستهدف: <strong class="text-slate-700">${kpi.target}${kpi.unit}</strong></span>
                        </div>
                        
                        <!-- Progress bar with target tick -->
                        <div class="relative w-full h-3 bg-slate-200/60 rounded-full overflow-hidden p-0.5">
                            <div class="${progressColor} h-full rounded-full transition-all duration-700" style="width: ${Math.min(kpi.actual, 100)}%"></div>
                            <!-- Target indicator line -->
                            <div class="absolute top-0 bottom-0 w-0.5 bg-slate-600 z-10" style="left: ${kpi.target}%;" title="المستهدف: ${kpi.target}%"></div>
                        </div>
                    </div>
                </div>
            `;
        });

        html += `
            </div>
        </div>
        `;

        cardContainer.innerHTML = html;
    }

    // ───────── Project KPIs Dashboard ─────────
    let portalChartComparison = null;
    let projectDetailChartComparison = null;
    let complianceChartComparison = null;

    // Ten KPI names do not fit under columns on a phone: there the bars lie down and the box grows.
    function layComparisonChart(canvas) {
        const box = canvas.parentElement;
        const horizontal = box.clientWidth < 640;
        canvas.dataset.axis = horizontal ? 'y' : 'x';
        box.style.height = horizontal ? '36rem' : '';
        return canvas.dataset.axis;
    }

    function renderProjectKpiDashboard() {
        if (!projectKpiData) return;

        setTextIfExists('portal-kpi-project-completion', projectKpiData.projectCompletionRateActual + '%');
        setTextIfExists('portal-kpi-project-delay', projectKpiData.projectDelayRateActual + '%');
        setTextIfExists('portal-kpi-task-completion', projectKpiData.taskCompletionRateActual + '%');
        setTextIfExists('portal-kpi-task-overdue', projectKpiData.overdueTaskRateActual + '%');
        setTextIfExists('portal-kpi-milestone-completion', projectKpiData.milestoneCompletionRateActual + '%');
        setTextIfExists('portal-kpi-avg-progress', projectKpiData.averageProjectProgressActual + '%');
        setTextIfExists('portal-kpi-trip-fulfillment', projectKpiData.tripFulfillmentRateActual + '%');
        setTextIfExists('portal-kpi-ontime-delivery', projectKpiData.onTimeTripDeliveryActual + '%');
        setTextIfExists('portal-kpi-fleet-utilization', projectKpiData.fleetUtilizationRateActual + '%');
        setTextIfExists('portal-kpi-resource-efficiency', projectKpiData.resourceEfficiencyActual + '%');

        if (portalChartComparison) portalChartComparison.destroy();

        const comparisonCtx = document.getElementById('portal-chart-comparison');
        if (comparisonCtx) {
            // Fetch targets
            const projCompTarget = getKpiTarget('strat-goals-achieve', 100);
            const projDelayTarget = 0;
            const taskCompTarget = getKpiTarget('strat-init', 100);
            const taskOverdueTarget = 0;
            const milestoneCompTarget = getKpiTarget('strat-init', 100);
            const avgProgressTarget = getKpiTarget('strat-goals-achieve', 100);
            const tripFulfillTarget = getKpiTarget('ops-plan', 100);
            const onTimeDeliveryTarget = 95;
            const fleetUtilTarget = getKpiTarget('fleet-util', 85);
            const resourceEffTarget = 100;

            // Fetch actuals
            const projCompActual = parseFloat(projectKpiData.projectCompletionRateActual) || 0;
            const projDelayActual = parseFloat(projectKpiData.projectDelayRateActual) || 0;
            const taskCompActual = parseFloat(projectKpiData.taskCompletionRateActual) || 0;
            const taskOverdueActual = parseFloat(projectKpiData.overdueTaskRateActual) || 0;
            const milestoneCompActual = parseFloat(projectKpiData.milestoneCompletionRateActual) || 0;
            const avgProgressActual = parseFloat(projectKpiData.averageProjectProgressActual) || 0;
            const tripFulfillActual = parseFloat(projectKpiData.tripFulfillmentRateActual) || 0;
            const onTimeDeliveryActual = parseFloat(projectKpiData.onTimeTripDeliveryActual) || 0;
            const fleetUtilActual = parseFloat(projectKpiData.fleetUtilizationRateActual) || 0;
            const resourceEffActual = parseFloat(projectKpiData.resourceEfficiencyActual) || 0;

            portalChartComparison = new Chart(comparisonCtx, {
                type: 'bar',
                data: {
                    labels: [
                        'معدل إنجاز المشاريع',
                        'معدل تأخر المشاريع',
                        'معدل إنجاز المهام',
                        'معدل المهام المتأخرة',
                        'معدل إنجاز المراحل',
                        'متوسط تقدم المشاريع',
                        'معدل تنفيذ الرحلات',
                        'الالتزام بالمواعيد',
                        'استغلال الأسطول',
                        'كفاءة الموارد'
                    ].map(name => wrapChartLabel(RawahelI18n.t(name))),
                    datasets: [
                        {
                            label: 'الفعلي',
                            data: [
                                projCompActual,
                                projDelayActual,
                                taskCompActual,
                                taskOverdueActual,
                                milestoneCompActual,
                                avgProgressActual,
                                tripFulfillActual,
                                onTimeDeliveryActual,
                                fleetUtilActual,
                                resourceEffActual
                            ],
                            backgroundColor: '#b0841a',
                            borderRadius: 4
                        },
                        {
                            label: 'المستهدف الأساسي',
                            data: [
                                projCompTarget,
                                projDelayTarget,
                                taskCompTarget,
                                taskOverdueTarget,
                                milestoneCompTarget,
                                avgProgressTarget,
                                tripFulfillTarget,
                                onTimeDeliveryTarget,
                                fleetUtilTarget,
                                resourceEffTarget
                            ],
                            backgroundColor: '#cbd5e1',
                            borderRadius: 4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    indexAxis: layComparisonChart(comparisonCtx),
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                font: {
                                    family: RawahelI18n.chartFont(),
                                    size: 12,
                                    weight: '700'
                                }
                            }
                        }
                    },
                    scales: {
                        [comparisonCtx.dataset.axis === 'y' ? 'y' : 'x']: {
                            ticks: {
                                autoSkip: false,
                                font: {
                                    family: RawahelI18n.chartFont(),
                                    size: 11,
                                    weight: '700'
                                }
                            }
                        },
                        [comparisonCtx.dataset.axis === 'y' ? 'x' : 'y']: {
                            max: 100,
                            ticks: {
                                font: {
                                    family: RawahelI18n.chartFont(),
                                    size: 11
                                }
                            }
                        }
                    }
                }
            });
        }
    }

    async function refreshProjectKpis() {
        try {
            const projKpis = await fetchJson('project-kpis');
            projectKpiData = projKpis;
            renderProjectKpiDashboard();
        } catch (err) {
            console.error('[Portal Integration] Failed to refresh project KPIs:', err);
        }
    }

    async function refreshComplianceKpis() {
        try {
            const compKpis = await fetchJson('compliance-kpis');
            complianceKpiData = compKpis;
            renderComplianceKpis();
        } catch (err) {
            console.error('[Portal Integration] Failed to refresh compliance KPIs:', err);
        }
    }

    function updateKpiFlagElementInverse(elementId, value, target) {
        const el = document.getElementById(elementId);
        if (!el) return;

        const val = parseFloat(value);
        if (isNaN(val)) {
            el.className = 'text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500';
            el.innerText = '--';
            return;
        }

        if (val <= target) {
            el.className = 'text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200';
            el.innerText = 'ممتاز 🟢';
        } else if (val <= target + 3) {
            el.className = 'text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200';
            el.innerText = 'متابعة 🟡';
        } else {
            el.className = 'text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200';
            el.innerText = 'حرج 🔴';
        }
    }

    function updateKpiStatusFromConfig(elementId, value, key, isInverse) {
        const el = document.getElementById(elementId);
        if (!el) return;

        const val = parseFloat(value);
        if (isNaN(val)) {
            el.className = 'text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500';
            el.innerText = '--';
            return;
        }

        const config = getKpiSetting(key);
        const defaultTargets = {
            'comp-open-violations': { target: 0, excellentMax: 0, goodMax: 3 },
            'comp-closure-rate': { target: 95, excellentMin: 95, goodMin: 85 },
            'comp-resolution-time': { target: 5, excellentMax: 5, goodMax: 8 },
            'comp-critical-violations': { target: 0, excellentMax: 0, goodMax: 2 }
        };

        const activeConfig = config || defaultTargets[key] || { target: 90, excellentMin: 90, goodMin: 80 };

        if (isInverse) {
            const excellentMax = activeConfig.excellentMax !== undefined ? activeConfig.excellentMax : activeConfig.target;
            const goodMax = activeConfig.goodMax !== undefined ? activeConfig.goodMax : (excellentMax + 3);

            if (val <= excellentMax) {
                el.className = 'text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200';
                el.innerText = 'ممتاز 🟢';
            } else if (val <= goodMax) {
                el.className = 'text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200';
                el.innerText = 'جيد 🟡';
            } else {
                el.className = 'text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200';
                el.innerText = 'ضعيف 🔴';
            }
        } else {
            const excellentMin = activeConfig.excellentMin !== undefined ? activeConfig.excellentMin : activeConfig.target;
            const goodMin = activeConfig.goodMin !== undefined ? activeConfig.goodMin : (excellentMin - 10);

            if (val >= excellentMin) {
                el.className = 'text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200';
                el.innerText = 'ممتاز 🟢';
            } else if (val >= goodMin) {
                el.className = 'text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200';
                el.innerText = 'جيد 🟡';
            } else {
                el.className = 'text-[9px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200';
                el.innerText = 'ضعيف 🔴';
            }
        }
    }

    // 8 basic indicators, every one a direct count/sum over the violations log uploaded through
    // the ERP's Compliance template. The rate-style metrics that used to live here (contractual
    // compliance, policy adherence, internal-audit passing, continuous improvement, and the monthly
    // index averaged from them) read from tables that template doesn't feed, so they were removed
    // rather than left reporting seeded figures.
    function renderComplianceKpis() {
        if (!complianceKpiData) return;

        const totalViolations = complianceKpiData.registeredViolationsCountActual || 0;
        const openViolations = complianceKpiData.openViolationsCount || 0;
        const closedViolations = complianceKpiData.closedViolationsCount || 0;
        const closureRate = complianceKpiData.violationsClosureRateActual || 0;
        const resolutionTime = complianceKpiData.averageViolationResolutionTimeActual || 0;
        const criticalViolations = complianceKpiData.criticalViolationsCount || 0;
        const totalFines = complianceKpiData.totalFinesAmount || 0;
        const departmentsCount = complianceKpiData.departmentsWithViolationsCount || 0;

        const openTarget = getKpiTarget('comp-open-violations', 0);
        const closureTarget = getKpiTarget('comp-closure-rate', 95);
        const resolutionTarget = getKpiTarget('comp-resolution-time', 5);
        const criticalTarget = getKpiTarget('comp-critical-violations', 0);

        setTextIfExists('val-comp-total-violations', totalViolations);
        setTextIfExists('val-comp-open-violations', openViolations);
        setTextIfExists('val-comp-closed-violations', closedViolations);
        setTextIfExists('val-comp-closure-rate', closureRate + '%');
        setTextIfExists('val-comp-resolution-time', resolutionTime + ' يوم');
        setTextIfExists('val-comp-critical-violations', criticalViolations);
        setTextIfExists('val-comp-total-fines', formatCurrency(totalFines));
        setTextIfExists('val-comp-departments-count', departmentsCount);

        setTextIfExists('target-val-comp-open-violations', openTarget);
        setTextIfExists('target-val-comp-closure-rate', closureTarget + '%');
        setTextIfExists('target-val-comp-resolution-time', resolutionTarget + ' أيام');
        setTextIfExists('target-val-comp-critical-violations', criticalTarget);

        updateKpiFlagElementInverse('flag-comp-open-violations', openViolations, openTarget);
        updateKpiFlagElement('flag-comp-closure-rate', closureRate, closureTarget);
        updateKpiFlagElementInverse('flag-comp-resolution-time', resolutionTime, resolutionTarget);
        updateKpiFlagElementInverse('flag-comp-critical-violations', criticalViolations, criticalTarget);

        // Charts are only built while the department view is actually on screen: Chart.js sizes
        // itself from the laid-out canvas, and one drawn inside a hidden container comes out
        // zero-sized and never recovers.
        const viewDeptCompliance = document.getElementById('view-dept-compliance');
        if (!viewDeptCompliance || viewDeptCompliance.classList.contains('hidden')) return;

        const isEn = document.documentElement.lang === 'en';
        const fontName = RawahelI18n.chartFont();

        // 1. Violations by severity - the backend already groups the uploaded log for us.
        const distCtx = document.getElementById('complianceDistributionChart');
        if (distCtx) {
            const existingDistChart = Chart.getChart(distCtx);
            if (existingDistChart) existingDistChart.destroy();

            const bySeverity = complianceKpiData.violationsBySeverity || [];

            window.complianceDistributionChartInstance = new Chart(distCtx.getContext('2d'), {
                type: 'doughnut',
                data: {
                    labels: bySeverity.map(point => point.label),
                    datasets: [{
                        data: bySeverity.map(point => point.value),
                        backgroundColor: bySeverity.map(point => point.color || '#94a3b8'),
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { font: { family: fontName, weight: 'bold' } }
                        }
                    }
                }
            });
        }

        // 2. Actual vs target, limited to the four indicators that have a target at all. The
        //    remaining four cards are raw counts/sums with nothing meaningful to compare against.
        const compComparisonCtx = document.getElementById('compliance-chart-comparison');
        if (compComparisonCtx) {
            const existingCompChart = Chart.getChart(compComparisonCtx);
            if (existingCompChart) existingCompChart.destroy();

            complianceChartComparison = new Chart(compComparisonCtx.getContext('2d'), {
                type: 'bar',
                data: {
                    labels: isEn
                        ? ['Closure rate (%)', 'Resolution time (days)', 'Open violations', 'Critical violations']
                        : ['نسبة الإغلاق (%)', 'زمن المعالجة (أيام)', 'المخالفات المفتوحة', 'المخالفات الحرجة'],
                    datasets: [
                        {
                            label: isEn ? 'Actual' : 'الفعلي',
                            data: [closureRate, resolutionTime, openViolations, criticalViolations],
                            backgroundColor: '#b0841a',
                            borderRadius: 4
                        },
                        {
                            label: isEn ? 'Target' : 'المستهدف',
                            data: [closureTarget, resolutionTarget, openTarget, criticalTarget],
                            backgroundColor: '#cbd5e1',
                            borderRadius: 4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: { font: { family: fontName, size: 10, weight: '700' } }
                        }
                    },
                    scales: {
                        x: { ticks: { font: { family: fontName, size: 9, weight: '700' } } },
                        y: { ticks: { font: { family: fontName, size: 9 } } }
                    }
                }
            });
        }
    }

    async function refreshOperationalAuditKpis() {
        try {
            const auditKpis = await fetchJson('operational-audit-kpis');
            operationalAuditKpiData = auditKpis;
            renderOperationalAuditKpis();
        } catch (err) {
            console.error('[Portal Integration] Failed to refresh operational audit KPIs:', err);
        }
    }

    function renderOperationalAuditKpis() {
        if (!operationalAuditKpiData) return;

        const isEn = document.documentElement.lang === 'en';

        // Bind values
        setTextIfExists('val-audit-plan-execution', operationalAuditKpiData.auditExecutionRateActual + '%');
        setTextIfExists('val-operational-compliance-rate', operationalAuditKpiData.operationalComplianceRateActual + '%');
        setTextIfExists('val-total-audited-processes', operationalAuditKpiData.totalAuditedProcessesActual);
        setTextIfExists('val-passed-processes-count', operationalAuditKpiData.passedProcessesCountActual);
        setTextIfExists('val-critical-findings-count', operationalAuditKpiData.criticalFindingsCountActual);
        setTextIfExists('val-recommendations-count', operationalAuditKpiData.recommendationsCountActual);
        setTextIfExists('val-risk-mitigation-rate', operationalAuditKpiData.riskMitigationRateActual + '%');

        // Bind targets
        setTextIfExists('target-val-audit-plan-execution', operationalAuditKpiData.auditExecutionRateTarget + '%');
        setTextIfExists('target-val-operational-compliance-rate', operationalAuditKpiData.operationalComplianceRateTarget + '%');
        setTextIfExists('target-val-total-audited-processes', operationalAuditKpiData.totalAuditedProcessesTarget);
        setTextIfExists('target-val-passed-processes-count', operationalAuditKpiData.passedProcessesCountTarget);
        setTextIfExists('target-val-critical-findings-count', operationalAuditKpiData.criticalFindingsCountTarget);
        setTextIfExists('target-val-recommendations-count', operationalAuditKpiData.recommendationsCountTarget);
        setTextIfExists('target-val-risk-mitigation-rate', operationalAuditKpiData.riskMitigationRateTarget + '%');

        // Update flags
        updateKpiStatusFromConfig('flag-audit-plan-execution', operationalAuditKpiData.auditExecutionRateActual, 'audit-plan-execution', false);
        updateKpiStatusFromConfig('flag-operational-compliance-rate', operationalAuditKpiData.operationalComplianceRateActual, 'operational-compliance-rate', false);
        updateKpiStatusFromConfig('flag-total-audited-processes', operationalAuditKpiData.totalAuditedProcessesActual, 'total-audited-processes', false);
        updateKpiStatusFromConfig('flag-passed-processes-count', operationalAuditKpiData.passedProcessesCountActual, 'passed-processes-count', false);
        updateKpiStatusFromConfig('flag-critical-findings-count', operationalAuditKpiData.criticalFindingsCountActual, 'critical-findings-count', true);
        updateKpiStatusFromConfig('flag-recommendations-count', operationalAuditKpiData.recommendationsCountActual, 'recommendations-count', false);
        updateKpiStatusFromConfig('flag-risk-mitigation-rate', operationalAuditKpiData.riskMitigationRateActual, 'risk-mitigation-rate', false);
    }

    function refreshHrKpis() {
        if (!hrKpiData) return;
        renderHrKpis();
    }

    // The eighteen indicators of Rawahel's "HR: current employees" workbook (AX roster snapshot),
    // in its three rows of six, plus its detail tables: nationality, employee group, age band and
    // departments. All values arrive computed from the ERP; this only formats them.
    let hrDepartmentsChart = null;

    function renderHrKpis() {
        if (!hrKpiData) return;
        const h = hrKpiData;
        const isEn = document.documentElement.lang === 'en';
        const locale = RawahelI18n.locale();
        const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        const num = v => formatNumber(Math.round(v ?? 0));
        const pc = (v, d = 1) => (Number(v) || 0).toFixed(d) + '%';
        const yrs = v => (Number(v) || 0).toFixed(1);
        const empty = '<span class="text-xs text-slate-400 font-bold">' +
            (isEn ? 'No employees yet. Upload the AX employee roster in the ERP.' : 'لا يوجد موظفون بعد. ارفع كشف الموظفين من AX في نظام ERP.') + '</span>';

        const asOf = h.asOf ? new Date(h.asOf).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
        document.querySelectorAll('.hr-asof').forEach(el => {
            el.textContent = h.hasData && asOf ? (isEn ? `(as of ${asOf})` : `(حتى ${asOf})`) : '';
        });

        // Row 1 - people and Saudization
        setTextIfExists('val-hr-headcount', num(h.headcount));
        setTextIfExists('sub-hr-headcount', h.inactiveCount > 0 ? `${num(h.inactiveCount)} ${isEn ? 'no longer working' : 'خارج الخدمة'}` : '');
        setTextIfExists('val-hr-saudi', num(h.saudiCount));
        setTextIfExists('val-hr-saudization', pc(h.saudizationPercent));
        setTextIfExists('val-hr-drivers', num(h.driversCount));
        setTextIfExists('val-hr-drivers-share', pc(h.driversSharePercent));
        setTextIfExists('val-hr-nationalities', num(h.nationalitiesCount));

        // Row 2 - tenure and age
        setTextIfExists('val-hr-avg-tenure', yrs(h.avgTenureYears));
        setTextIfExists('val-hr-joined-12m', num(h.joinedLast12Months));
        setTextIfExists('val-hr-ten-plus', num(h.tenPlusYearsCount));
        setTextIfExists('val-hr-avg-age', yrs(h.avgAgeYears));
        setTextIfExists('val-hr-under-30', num(h.under30Count));
        setTextIfExists('val-hr-50-plus', num(h.age50PlusCount));

        // Row 3 - departments, education, payroll and ratings
        setTextIfExists('val-hr-departments', num(h.departmentsCount));
        setTextIfExists('val-hr-bachelor', num(h.bachelorOrHigherCount));
        setTextIfExists('val-hr-payroll', formatCurrency(h.payroll ?? 0));
        setTextIfExists('sub-hr-payroll', formatNumber(Math.round(Number(h.payroll ?? 0))));
        setTextIfExists('val-hr-avg-salary', num(h.avgSalary));
        setTextIfExists('val-hr-rated', num(h.ratedCount));
        setTextIfExists('val-hr-rating-coverage', pc(h.ratingCoveragePercent));

        const palette = ['#b0841a', '#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#14b8a6', '#64748b', '#ec4899', '#0ea5e9'];
        const listRows = (items, labelOf, colors) => items.map((d, i) =>
            `<div class="flex justify-between items-center gap-3 bg-slate-50 rounded-lg px-3 py-1.5">
                <span dir="auto" class="text-xs font-bold text-slate-700 truncate">${colors ? `<i class="fa-solid fa-circle text-[8px] me-1.5" style="color:${colors[i % colors.length]}"></i>` : ''}${esc(labelOf(d))}</span>
                <span class="text-xs font-black text-slate-900 whitespace-nowrap">${num(d.count)} <span class="text-slate-400">(${pc(d.sharePercentage)})</span></span>
            </div>`).join('');
        const doughnutCard = (canvasId, listId, items, labelOf, colors, extraHtml = '') => {
            const shown = (items || []).filter(d => d.count > 0);
            const canvas = document.getElementById(canvasId);
            if (canvas && shown.length) {
                renderDoughnut(canvas, canvasId, shown.map(labelOf), shown.map(d => d.count), shown.map((_, i) => colors[i % colors.length]));
            }
            const list = document.getElementById(listId);
            if (list) list.innerHTML = shown.length ? listRows(shown, labelOf, colors) + extraHtml : empty;
        };

        // Nationality: Saudi / Non-Saudi, then the largest nationalities
        const natNames = isEn ? { 'Saudi': 'Saudi', 'Non-Saudi': 'Non-Saudi' } : { 'Saudi': 'سعودي', 'Non-Saudi': 'غير سعودي' };
        const topNat = (h.topNationalities || []).slice(0, 5);
        const natExtra = topNat.length
            ? `<div class="text-[10px] font-black text-slate-400 pt-2">${isEn ? 'Largest nationalities' : 'أكبر الجنسيات'}</div>` + listRows(topNat, d => d.label)
            : '';
        doughnutCard('chart-hr-nationality', 'hr-nationality-list', h.nationalitySplit, d => natNames[d.label] || d.label, ['#10b981', '#b0841a'], natExtra);

        // Employee group
        doughnutCard('chart-hr-groups', 'hr-groups-list', h.employeeGroups, d => d.label, palette);

        // Age band
        const ageNames = isEn
            ? { 'Under 30': 'Under 30', '30 to 39': '30 to 39', '40 to 49': '40 to 49', '50 and over': '50 and over' }
            : { 'Under 30': 'أقل من 30', '30 to 39': '30 إلى 39', '40 to 49': '40 إلى 49', '50 and over': '50 فأكثر' };
        doughnutCard('chart-hr-age', 'hr-age-list', h.ageBands, d => ageNames[d.label] || d.label, ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']);

        // Departments: bar chart and table
        const depts = h.departments || [];
        const tbody = document.getElementById('hr-department-rows');
        if (tbody) {
            tbody.innerHTML = depts.length ? depts.map(d =>
                `<tr class="border-b border-slate-100">
                    <td class="py-1.5 px-2 font-bold text-slate-700">${esc(d.department)}</td>
                    <td class="py-1.5 px-2 font-black text-slate-900">${num(d.headcount)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(d.saudiCount)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${pc(d.saudizationPercent)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${formatNumber(Math.round(Number(d.payroll ?? 0)))}</td>
                </tr>`).join('') : `<tr><td colspan="5" class="py-3">${empty}</td></tr>`;
        }
        const deptCanvas = document.getElementById('chart-hr-departments');
        if (deptCanvas && window.Chart) {
            const labels = depts.map(d => d.department);
            const total = depts.map(d => d.headcount);
            const saudi = depts.map(d => d.saudiCount);
            if (hrDepartmentsChart) {
                hrDepartmentsChart.data.labels = labels;
                hrDepartmentsChart.data.datasets[0].data = total;
                hrDepartmentsChart.data.datasets[1].data = saudi;
                hrDepartmentsChart.update();
            } else {
                hrDepartmentsChart = new Chart(deptCanvas, {
                    type: 'bar',
                    data: {
                        labels,
                        datasets: [
                            { label: isEn ? 'Headcount' : 'العدد', data: total, backgroundColor: '#b0841a', borderRadius: 4 },
                            { label: isEn ? 'Saudi' : 'سعودي', data: saudi, backgroundColor: '#10b981', borderRadius: 4 }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { position: 'bottom', labels: { font: { family: RawahelI18n.chartFont(), size: 11, weight: '700' }, usePointStyle: true } } },
                        scales: {
                            x: { ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } } }
                        }
                    }
                });
            }
        }
    }

    async function refreshItKpis() {
        try {
            const itKpis = await fetchJson('it-kpis');
            itKpiData = itKpis;
            renderItKpis();
        } catch (err) {
            console.error('[Portal Integration] Failed to refresh IT KPIs:', err);
        }
    }

    function renderItKpis() {
        if (!itKpiData) return;

        // Dynamically align targets in app.js config if defaultSettings is defined
        if (typeof defaultSettings !== 'undefined') {
            defaultSettings['it-autom'].target = itKpiData.digitalTransformationRateTarget;
            defaultSettings['it-uptime'].target = itKpiData.systemUptimeTarget;
            defaultSettings['it-ticket-time'].target = itKpiData.avgTicketResolutionTimeTarget;
            defaultSettings['it-incidents'].target = itKpiData.cybersecurityIncidentsTarget;
            defaultSettings['it-satisfaction'].target = itKpiData.userSatisfactionTarget;
            defaultSettings['it-backup'].target = itKpiData.backupSuccessRateTarget;
            defaultSettings['it-projects'].target = itKpiData.itProjectDeliveryTarget;

            defaultSettings['it-autom'].excellentMin = itKpiData.digitalTransformationRateTarget * 0.95;
            defaultSettings['it-autom'].goodMin = itKpiData.digitalTransformationRateTarget * 0.8;
            defaultSettings['it-uptime'].excellentMin = itKpiData.systemUptimeTarget;
            defaultSettings['it-uptime'].goodMin = itKpiData.systemUptimeTarget - 0.9;
            defaultSettings['it-ticket-time'].excellentMax = itKpiData.avgTicketResolutionTimeTarget;
            defaultSettings['it-ticket-time'].goodMax = itKpiData.avgTicketResolutionTimeTarget * 1.5;
            defaultSettings['it-incidents'].excellentMax = itKpiData.cybersecurityIncidentsTarget;
            defaultSettings['it-incidents'].goodMax = 1;
            defaultSettings['it-satisfaction'].excellentMin = itKpiData.userSatisfactionTarget;
            defaultSettings['it-satisfaction'].goodMin = itKpiData.userSatisfactionTarget * 0.9;
            defaultSettings['it-backup'].excellentMin = itKpiData.backupSuccessRateTarget;
            defaultSettings['it-backup'].goodMin = itKpiData.backupSuccessRateTarget * 0.95;
            defaultSettings['it-projects'].excellentMin = itKpiData.itProjectDeliveryTarget;
            defaultSettings['it-projects'].goodMin = itKpiData.itProjectDeliveryTarget * 0.9;
        }

        // Bind values
        setTextIfExists('val-it-autom', itKpiData.digitalTransformationRateActual + '%');
        setTextIfExists('val-it-uptime', itKpiData.systemUptimeActual + '%');
        setTextIfExists('val-it-ticket-time', itKpiData.avgTicketResolutionTimeActual + (document.documentElement.lang === 'en' ? ' hrs' : ' ساعة'));
        setTextIfExists('val-it-incidents', itKpiData.cybersecurityIncidentsActual);
        setTextIfExists('val-it-satisfaction', itKpiData.userSatisfactionActual + '%');
        setTextIfExists('val-it-backup', itKpiData.backupSuccessRateActual + '%');
        setTextIfExists('val-it-projects', itKpiData.itProjectDeliveryActual + '%');

        // Bind targets
        setTextIfExists('target-val-it-autom', itKpiData.digitalTransformationRateTarget + '%');
        setTextIfExists('target-val-it-uptime', itKpiData.systemUptimeTarget + '%');
        setTextIfExists('target-val-it-ticket-time', itKpiData.avgTicketResolutionTimeTarget + (document.documentElement.lang === 'en' ? ' hrs' : ' ساعة'));
        setTextIfExists('target-val-it-incidents', itKpiData.cybersecurityIncidentsTarget);
        setTextIfExists('target-val-it-satisfaction', itKpiData.userSatisfactionTarget + '%');
        setTextIfExists('target-val-it-backup', itKpiData.backupSuccessRateTarget + '%');
        setTextIfExists('target-val-it-projects', itKpiData.itProjectDeliveryTarget + '%');

        // Update flags
        updateKpiStatusFromConfig('flag-it-autom', itKpiData.digitalTransformationRateActual, 'it-autom', false);
        updateKpiStatusFromConfig('flag-it-uptime', itKpiData.systemUptimeActual, 'it-uptime', false);
        updateKpiStatusFromConfig('flag-it-ticket-time', itKpiData.avgTicketResolutionTimeActual, 'it-ticket-time', true);
        updateKpiStatusFromConfig('flag-it-incidents', itKpiData.cybersecurityIncidentsActual, 'it-incidents', true);
        updateKpiStatusFromConfig('flag-it-satisfaction', itKpiData.userSatisfactionActual, 'it-satisfaction', false);
        updateKpiStatusFromConfig('flag-it-backup', itKpiData.backupSuccessRateActual, 'it-backup', false);
        updateKpiStatusFromConfig('flag-it-projects', itKpiData.itProjectDeliveryActual, 'it-projects', false);
    }

    async function refreshHseKpis() {
        try {
            const hseKpis = await fetchJson('hse-kpis');
            hseKpiData = hseKpis;
            renderHseKpis();
        } catch (err) {
            console.error('[Portal Integration] Failed to refresh HSE KPIs:', err);
        }
    }

    function renderHseKpis() {
        if (!hseKpiData) return;

        // Dynamically align targets in app.js config if defaultSettings is defined
        if (typeof defaultSettings !== 'undefined') {
            defaultSettings['hse-ltifr'].target = hseKpiData.ltifrTarget;
            defaultSettings['hse-accidents'].target = hseKpiData.seriousRoadAccidentsTarget;
            defaultSettings['audit-comp'].target = hseKpiData.regulatoryComplianceRateTarget;
            defaultSettings['hse-training-hours'].target = hseKpiData.hseTrainingHoursTarget;
            defaultSettings['hse-inspection-completion'].target = hseKpiData.safetyInspectionsCompletionTarget;
            defaultSettings['hse-near-miss'].target = hseKpiData.nearMissReportingTarget;
            defaultSettings['hse-waste-recycling'].target = hseKpiData.wasteRecyclingRateTarget;

            defaultSettings['hse-ltifr'].excellentMax = hseKpiData.ltifrTarget;
            defaultSettings['hse-ltifr'].goodMax = hseKpiData.ltifrTarget + 1.5;
            defaultSettings['hse-accidents'].excellentMax = hseKpiData.seriousRoadAccidentsTarget;
            defaultSettings['hse-accidents'].goodMax = 1;
            defaultSettings['audit-comp'].excellentMin = hseKpiData.regulatoryComplianceRateTarget;
            defaultSettings['audit-comp'].goodMin = hseKpiData.regulatoryComplianceRateTarget * 0.9;
            defaultSettings['hse-training-hours'].excellentMin = hseKpiData.hseTrainingHoursTarget;
            defaultSettings['hse-training-hours'].goodMin = hseKpiData.hseTrainingHoursTarget * 0.8;
            defaultSettings['hse-inspection-completion'].excellentMin = hseKpiData.safetyInspectionsCompletionTarget;
            defaultSettings['hse-inspection-completion'].goodMin = hseKpiData.safetyInspectionsCompletionTarget * 0.9;
            defaultSettings['hse-near-miss'].excellentMin = hseKpiData.nearMissReportingTarget;
            defaultSettings['hse-near-miss'].goodMin = hseKpiData.nearMissReportingTarget * 0.8;
            defaultSettings['hse-waste-recycling'].excellentMin = hseKpiData.wasteRecyclingRateTarget;
            defaultSettings['hse-waste-recycling'].goodMin = hseKpiData.wasteRecyclingRateTarget * 0.8;
        }

        // Bind values
        setTextIfExists('val-hse-ltifr', hseKpiData.ltifrActual);
        setTextIfExists('val-hse-accidents', hseKpiData.seriousRoadAccidentsActual);
        setTextIfExists('val-audit-comp', hseKpiData.regulatoryComplianceRateActual + '%');
        setTextIfExists('val-hse-training-hours', hseKpiData.hseTrainingHoursActual + (document.documentElement.lang === 'en' ? ' hrs' : ' ساعة'));
        setTextIfExists('val-hse-inspection-completion', hseKpiData.safetyInspectionsCompletionActual + '%');
        setTextIfExists('val-hse-near-miss', hseKpiData.nearMissReportingActual);
        setTextIfExists('val-hse-waste-recycling', hseKpiData.wasteRecyclingRateActual + '%');

        // Bind targets
        setTextIfExists('target-val-hse-ltifr', hseKpiData.ltifrTarget);
        setTextIfExists('target-val-hse-accidents', hseKpiData.seriousRoadAccidentsTarget);
        setTextIfExists('target-val-audit-comp', hseKpiData.regulatoryComplianceRateTarget + '%');
        setTextIfExists('target-val-hse-training-hours', hseKpiData.hseTrainingHoursTarget + (document.documentElement.lang === 'en' ? ' hrs' : ' ساعة'));
        setTextIfExists('target-val-hse-inspection-completion', hseKpiData.safetyInspectionsCompletionTarget + '%');
        setTextIfExists('target-val-hse-near-miss', hseKpiData.nearMissReportingTarget);
        setTextIfExists('target-val-hse-waste-recycling', hseKpiData.wasteRecyclingRateTarget + '%');

        // Update flags
        updateKpiStatusFromConfig('flag-hse-ltifr', hseKpiData.ltifrActual, 'hse-ltifr', true);
        updateKpiStatusFromConfig('flag-hse-accidents', hseKpiData.seriousRoadAccidentsActual, 'hse-accidents', true);
        updateKpiStatusFromConfig('flag-audit-comp', hseKpiData.regulatoryComplianceRateActual, 'audit-comp', false);
        updateKpiStatusFromConfig('flag-hse-training-hours', hseKpiData.hseTrainingHoursActual, 'hse-training-hours', false);
        updateKpiStatusFromConfig('flag-hse-inspection-completion', hseKpiData.safetyInspectionsCompletionActual, 'hse-inspection-completion', false);
        updateKpiStatusFromConfig('flag-hse-near-miss', hseKpiData.nearMissReportingActual, 'hse-near-miss', false);
        updateKpiStatusFromConfig('flag-hse-waste-recycling', hseKpiData.wasteRecyclingRateActual, 'hse-waste-recycling', false);
    }

    function renderProcurementKpis() {
        if (!procurementKpiData) return;

        // Dynamically align targets in app.js config if defaultSettings is defined
        if (typeof defaultSettings !== 'undefined') {
            defaultSettings['proc-cycle'].target = procurementKpiData.avgProcurementCycleTimeTarget;
            defaultSettings['proc-savings'].target = procurementKpiData.costSavingsRateTarget;
            defaultSettings['proc-supplier'].target = procurementKpiData.supplierPerformanceRatingTarget;
            defaultSettings['proc-budget'].target = procurementKpiData.budgetComplianceTarget;
            defaultSettings['proc-spare-parts'].target = procurementKpiData.criticalSparePartsAvailabilityTarget;
            defaultSettings['proc-inventory'].target = procurementKpiData.inventoryAccuracyRateTarget;
            defaultSettings['proc-contracts'].target = procurementKpiData.activeSupplyContractsTarget;

            defaultSettings['proc-cycle'].excellentMax = procurementKpiData.avgProcurementCycleTimeTarget;
            defaultSettings['proc-cycle'].goodMax = procurementKpiData.avgProcurementCycleTimeTarget * 1.5;
            defaultSettings['proc-savings'].excellentMin = procurementKpiData.costSavingsRateTarget;
            defaultSettings['proc-savings'].goodMin = procurementKpiData.costSavingsRateTarget * 0.9;
            defaultSettings['proc-supplier'].excellentMin = procurementKpiData.supplierPerformanceRatingTarget;
            defaultSettings['proc-supplier'].goodMin = procurementKpiData.supplierPerformanceRatingTarget * 0.9;
            defaultSettings['proc-budget'].excellentMin = procurementKpiData.budgetComplianceTarget;
            defaultSettings['proc-budget'].goodMin = procurementKpiData.budgetComplianceTarget * 0.9;
            defaultSettings['proc-spare-parts'].excellentMin = procurementKpiData.criticalSparePartsAvailabilityTarget;
            defaultSettings['proc-spare-parts'].goodMin = procurementKpiData.criticalSparePartsAvailabilityTarget * 0.95;
            defaultSettings['proc-inventory'].excellentMin = procurementKpiData.inventoryAccuracyRateTarget;
            defaultSettings['proc-inventory'].goodMin = procurementKpiData.inventoryAccuracyRateTarget * 0.95;
            defaultSettings['proc-contracts'].excellentMin = procurementKpiData.activeSupplyContractsTarget;
            defaultSettings['proc-contracts'].goodMin = procurementKpiData.activeSupplyContractsTarget * 0.9;
        }

        // Bind values
        const isEn = document.documentElement.lang === 'en';
        setTextIfExists('val-proc-cycle', procurementKpiData.avgProcurementCycleTimeActual + (isEn ? ' days' : ' أيام'));
        setTextIfExists('val-proc-savings', procurementKpiData.costSavingsRateActual + '%');
        setTextIfExists('val-proc-supplier', procurementKpiData.supplierPerformanceRatingActual + '%');
        setTextIfExists('val-proc-budget', procurementKpiData.budgetComplianceActual + '%');
        setTextIfExists('val-proc-spare-parts', procurementKpiData.criticalSparePartsAvailabilityActual + '%');
        setTextIfExists('val-proc-inventory', procurementKpiData.inventoryAccuracyRateActual + '%');
        setTextIfExists('val-proc-contracts', procurementKpiData.activeSupplyContractsActual + (isEn ? ' contracts' : ' عقد'));

        // Bind targets
        setTextIfExists('target-val-proc-cycle', procurementKpiData.avgProcurementCycleTimeTarget + (isEn ? ' days' : ' أيام'));
        setTextIfExists('target-val-proc-savings', procurementKpiData.costSavingsRateTarget + '%');
        setTextIfExists('target-val-proc-supplier', procurementKpiData.supplierPerformanceRatingTarget + '%');
        setTextIfExists('target-val-proc-budget', procurementKpiData.budgetComplianceTarget + '%');
        setTextIfExists('target-val-proc-spare-parts', procurementKpiData.criticalSparePartsAvailabilityTarget + '%');
        setTextIfExists('target-val-proc-inventory', procurementKpiData.inventoryAccuracyRateTarget + '%');
        setTextIfExists('target-val-proc-contracts', procurementKpiData.activeSupplyContractsTarget);

        // Update flags
        updateKpiStatusFromConfig('flag-proc-cycle', procurementKpiData.avgProcurementCycleTimeActual, 'proc-cycle', true);
        updateKpiStatusFromConfig('flag-proc-savings', procurementKpiData.costSavingsRateActual, 'proc-savings', false);
        updateKpiStatusFromConfig('flag-proc-supplier', procurementKpiData.supplierPerformanceRatingActual, 'proc-supplier', false);
        updateKpiStatusFromConfig('flag-proc-budget', procurementKpiData.budgetComplianceActual, 'proc-budget', false);
        updateKpiStatusFromConfig('flag-proc-spare-parts', procurementKpiData.criticalSparePartsAvailabilityActual, 'proc-spare-parts', false);
        updateKpiStatusFromConfig('flag-proc-inventory', procurementKpiData.inventoryAccuracyRateActual, 'proc-inventory', false);
        updateKpiStatusFromConfig('flag-proc-contracts', procurementKpiData.activeSupplyContractsActual, 'proc-contracts', false);
    }

    function renderStrategyKpis() {
        if (!strategyKpiData) return;

        // Dynamically align targets in app.js config if defaultSettings is defined
        if (typeof defaultSettings !== 'undefined') {
            defaultSettings['strat-goals'].target = strategyKpiData.strategicGoalsAchievementTarget;
            defaultSettings['strat-init'].target = strategyKpiData.pmoInitiativeDeliveryTarget;
            defaultSettings['risk-handling'].target = strategyKpiData.riskHandlingTarget;
            defaultSettings['gov-maturity'].target = strategyKpiData.govMaturityTarget;
            defaultSettings['strat-goals-achieve'].target = strategyKpiData.strategicGoalsAchieveMinedTarget;
            defaultSettings['strat-milestones'].target = strategyKpiData.onTimeMilestonesDeliveryTarget;
            defaultSettings['strat-budget'].target = strategyKpiData.strategicBudgetEfficiencyTarget;

            defaultSettings['strat-goals'].excellentMin = strategyKpiData.strategicGoalsAchievementTarget * 0.95;
            defaultSettings['strat-goals'].goodMin = strategyKpiData.strategicGoalsAchievementTarget * 0.8;
            defaultSettings['strat-init'].excellentMin = strategyKpiData.pmoInitiativeDeliveryTarget * 0.95;
            defaultSettings['strat-init'].goodMin = strategyKpiData.pmoInitiativeDeliveryTarget * 0.8;
            defaultSettings['risk-handling'].excellentMin = strategyKpiData.riskHandlingTarget * 0.95;
            defaultSettings['risk-handling'].goodMin = strategyKpiData.riskHandlingTarget * 0.8;
            defaultSettings['gov-maturity'].excellentMin = strategyKpiData.govMaturityTarget * 0.95;
            defaultSettings['gov-maturity'].goodMin = strategyKpiData.govMaturityTarget * 0.8;
            defaultSettings['strat-goals-achieve'].excellentMin = strategyKpiData.strategicGoalsAchieveMinedTarget * 0.95;
            defaultSettings['strat-goals-achieve'].goodMin = strategyKpiData.strategicGoalsAchieveMinedTarget * 0.8;
            defaultSettings['strat-milestones'].excellentMin = strategyKpiData.onTimeMilestonesDeliveryTarget * 0.95;
            defaultSettings['strat-milestones'].goodMin = strategyKpiData.onTimeMilestonesDeliveryTarget * 0.8;
            defaultSettings['strat-budget'].excellentMin = strategyKpiData.strategicBudgetEfficiencyTarget * 0.95;
            defaultSettings['strat-budget'].goodMin = strategyKpiData.strategicBudgetEfficiencyTarget * 0.8;
        }

        // Bind values
        setTextIfExists('val-strat-goals', strategyKpiData.strategicGoalsAchievementActual + '%');
        setTextIfExists('val-strat-init', strategyKpiData.pmoInitiativeDeliveryActual + '%');
        setTextIfExists('val-risk-handling', strategyKpiData.riskHandlingActual + '%');
        setTextIfExists('val-gov-maturity', strategyKpiData.govMaturityActual + '%');
        setTextIfExists('val-strat-goals-achieve', strategyKpiData.strategicGoalsAchieveMinedActual + '%');
        setTextIfExists('val-strat-milestones', strategyKpiData.onTimeMilestonesDeliveryActual + '%');
        setTextIfExists('val-strat-budget', strategyKpiData.strategicBudgetEfficiencyActual + '%');

        // Bind targets
        setTextIfExists('target-val-strat-goals', strategyKpiData.strategicGoalsAchievementTarget + '%');
        setTextIfExists('target-val-strat-init', strategyKpiData.pmoInitiativeDeliveryTarget + '%');
        setTextIfExists('target-val-risk-handling', strategyKpiData.riskHandlingTarget + '%');
        setTextIfExists('target-val-gov-maturity', strategyKpiData.govMaturityTarget + '%');
        setTextIfExists('target-val-strat-goals-achieve', strategyKpiData.strategicGoalsAchieveMinedTarget + '%');
        setTextIfExists('target-val-strat-milestones', strategyKpiData.onTimeMilestonesDeliveryTarget + '%');
        setTextIfExists('target-val-strat-budget', strategyKpiData.strategicBudgetEfficiencyTarget + '%');

        // Update flags
        updateKpiStatusFromConfig('flag-strat-goals', strategyKpiData.strategicGoalsAchievementActual, 'strat-goals', false);
        updateKpiStatusFromConfig('flag-strat-init', strategyKpiData.pmoInitiativeDeliveryActual, 'strat-init', false);
        updateKpiStatusFromConfig('flag-risk-handling', strategyKpiData.riskHandlingActual, 'risk-handling', false);
        updateKpiStatusFromConfig('flag-gov-maturity', strategyKpiData.govMaturityActual, 'gov-maturity', false);
        updateKpiStatusFromConfig('flag-strat-goals-achieve', strategyKpiData.strategicGoalsAchieveMinedActual, 'strat-goals-achieve', false);
        updateKpiStatusFromConfig('flag-strat-milestones', strategyKpiData.onTimeMilestonesDeliveryActual, 'strat-milestones', false);
        updateKpiStatusFromConfig('flag-strat-budget', strategyKpiData.strategicBudgetEfficiencyActual, 'strat-budget', false);
    }



    // Language switch: the charts keep their labels, fonts and number formats from when they were
    // created, so they are dropped here and built again by renderAll().
    function rerender() {
        [maintenanceMonthlyChart, warehouseTrendChart, salesMonthlyChart, hrDepartmentsChart, opsMonthlyChart]
            .forEach(chart => { if (chart) chart.destroy(); });
        maintenanceMonthlyChart = warehouseTrendChart = salesMonthlyChart = hrDepartmentsChart = opsMonthlyChart = null;
        [chartsInitialized, fleetModelCharts, umrahCharts].forEach(charts => Object.keys(charts).forEach(key => {
            charts[key].destroy();
            delete charts[key];
        }));
        if (portalData || kpiData) renderAll();
    }

    // ───────── Public API ─────────
    window.PortalIntegration = {
        rerender: rerender,
        getOpenProject: () => openProjectId,
        load: loadPortalData,
        refresh: loadPortalData,
        refreshProjectKpis: refreshProjectKpis,
        refreshComplianceKpis: refreshComplianceKpis,
        refreshOperationalAuditKpis: refreshOperationalAuditKpis,
        refreshHrKpis: refreshHrKpis,
        refreshItKpis: refreshItKpis,
        refreshHseKpis: refreshHseKpis,
        renderComplianceKpis: renderComplianceKpis,
        renderOperationalAuditKpis: renderOperationalAuditKpis,
        renderHrKpis: renderHrKpis,
        renderItKpis: renderItKpis,
        renderHseKpis: renderHseKpis,
        renderProcurementKpis: renderProcurementKpis,
        renderStrategyKpis: renderStrategyKpis,
        renderFinanceKpis: renderFinanceKpis,
        renderCommercialKpis: renderCommercialKpis,
        renderTourismKpis: renderTourismKpis,
        renderOperationsKpis: renderOperationsKpis,
        refreshTicker: () => { if (kpiData) updateTickerWithPortalData(); },
        renderSalesKpis: renderSalesKpis,
        hasSalesData: () => salesKpiData !== null,
        getSalesKpiData: () => salesKpiData,
        hasComplianceData: () => complianceKpiData !== null,
        getComplianceKpiData: () => complianceKpiData,
        resetViews: resetDrilldownViews,
        getData: () => portalData,
        getKpis: () => kpiData,
        isAvailable: () => portalData !== null
    };

    // 10 indicators off the two Finance uploads (chart of accounts + monthly trial balance), each
    // grouped by the account's own COA classification. Profitability accumulates year to date; cash,
    // receivables and payables are the closing position at the latest reporting date. EBITDA margin,
    // ROA, operating cash flow and working capital stay out of this view: they need depreciation and
    // cash-flow figures the templates don't carry, and were being derived from a hard-coded assumed
    // asset base rather than from anything uploaded.
    function renderFinanceKpis() {
        if (!financeKpiData) return;
        const f = financeKpiData;

        const marginTarget = getKpiTarget('fin-net-margin', 15);
        const expenseRatioTarget = getKpiTarget('fin-expense-ratio', 85);

        // Two period labels, because the cards describe two different periods: the balance-sheet
        // cards are the closing position at asOfDate, the profitability cards accumulate from
        // periodFrom to that date.
        setTextIfExists('val-fin-asof', f.asOfDate
            ? new Date(f.asOfDate).toLocaleDateString(RawahelI18n.locale())
            : 'لم تُرفع أرصدة بعد');
        setTextIfExists('val-fin-period', f.periodFrom && f.asOfDate
            ? new Date(f.periodFrom).toLocaleDateString(RawahelI18n.locale()) + ' — ' + new Date(f.asOfDate).toLocaleDateString(RawahelI18n.locale())
            : 'لم تُرفع أرصدة بعد');

        setTextIfExists('val-total-revenue', formatCurrency(f.totalRevenue));
        setTextIfExists('val-cost-of-sales', formatCurrency(f.costOfSales));
        setTextIfExists('val-gross-profit', formatCurrency(f.grossProfit));
        setTextIfExists('val-gross-margin', (f.grossProfitMarginPercent ?? 0).toFixed(1) + '%');
        setTextIfExists('val-operating-expenses', formatCurrency(f.operatingExpenses));
        setTextIfExists('val-total-expenses', formatCurrency(f.totalExpenses));
        setTextIfExists('val-net-profit', formatCurrency(f.netProfit));
        setTextIfExists('val-net-profit-margin', (f.netProfitMarginPercent ?? 0).toFixed(1) + '%');
        setTextIfExists('val-expense-ratio', (f.expenseToRevenueRatioPercent ?? 0).toFixed(1) + '%');
        setTextIfExists('val-cash-balance', formatCurrency(f.cashAndEquivalents));
        setTextIfExists('val-receivables', formatCurrency(f.tradeReceivables));
        setTextIfExists('val-payables', formatCurrency(f.payablesAndAccruals));

        setTextIfExists('val-top-revenue', formatCurrency(f.topRevenueStreamAmount));
        setTextIfExists('val-top-revenue-name', f.topRevenueStreamName || '--');
        setTextIfExists('val-top-expense', formatCurrency(f.topExpenseCategoryAmount));
        setTextIfExists('val-top-expense-name', f.topExpenseCategoryName || '--');

        setTextIfExists('val-fin-accounts', formatNumber(f.accountsInChart ?? 0));
        setTextIfExists('val-fin-balances', formatNumber(f.balancesLoaded ?? 0));
        setTextIfExists('val-fin-unclassified', formatNumber(f.unclassifiedBalances ?? 0));
        setTextIfExists('val-fin-unclassified-expense', formatCurrency(f.unclassifiedExpenseAmount));
        setTextIfExists('val-fin-branches', (f.branches && f.branches.length) ? f.branches.join(' / ') : '--');

        setTextIfExists('target-val-net-profit-margin', marginTarget + '%');
        setTextIfExists('target-val-expense-ratio', expenseRatioTarget + '%');

        updateKpiFlagElement('flag-net-profit-margin', f.netProfitMarginPercent, marginTarget);
        updateKpiFlagElementInverse('flag-expense-ratio', f.expenseToRevenueRatioPercent, expenseRatioTarget);
    }

    function renderCommercialKpis() {
        if (!commercialKpiData) return;

        const isEn = document.documentElement.lang === 'en';

        // Bind values
        setTextIfExists('val-customer-retention', commercialKpiData.customerRetentionRateActual.toFixed(1) + '%');
        setTextIfExists('val-new-contracts', commercialKpiData.newContractsSecuredActual);
        setTextIfExists('val-contract-renewal-rate', commercialKpiData.contractRenewalRateActual.toFixed(1) + '%');
        setTextIfExists('val-contract-turnaround', commercialKpiData.contractTurnaroundTimeActual.toFixed(1) + (isEn ? ' days' : ' يوم'));
        setTextIfExists('val-legal-disputes', commercialKpiData.contractualLegalDisputesActual);
        setTextIfExists('val-customer-acquisition-cost', formatCurrency(commercialKpiData.customerAcquisitionCostActual));
        setTextIfExists('val-contract-value-growth', commercialKpiData.contractValueGrowthRateActual.toFixed(1) + '%');

        // Bind targets
        setTextIfExists('target-val-customer-retention', commercialKpiData.customerRetentionRateTarget + '%');
        setTextIfExists('target-val-new-contracts', commercialKpiData.newContractsSecuredTarget);
        setTextIfExists('target-val-contract-renewal-rate', commercialKpiData.contractRenewalRateTarget + '%');
        setTextIfExists('target-val-contract-turnaround', commercialKpiData.contractTurnaroundTimeTarget + (isEn ? ' days' : ' يوم'));
        setTextIfExists('target-val-legal-disputes', commercialKpiData.contractualLegalDisputesTarget);
        setTextIfExists('target-val-customer-acquisition-cost', formatCurrency(commercialKpiData.customerAcquisitionCostTarget));
        setTextIfExists('target-val-contract-value-growth', commercialKpiData.contractValueGrowthRateTarget + '%');

        // Update flags
        updateKpiFlagElement('flag-customer-retention', commercialKpiData.customerRetentionRateActual, commercialKpiData.customerRetentionRateTarget);
        updateKpiFlagElement('flag-new-contracts', commercialKpiData.newContractsSecuredActual, commercialKpiData.newContractsSecuredTarget);
        updateKpiFlagElement('flag-contract-renewal-rate', commercialKpiData.contractRenewalRateActual, commercialKpiData.contractRenewalRateTarget);
        updateKpiFlagElementInverse('flag-contract-turnaround', commercialKpiData.contractTurnaroundTimeActual, commercialKpiData.contractTurnaroundTimeTarget);
        updateKpiFlagElementInverse('flag-legal-disputes', commercialKpiData.contractualLegalDisputesActual, commercialKpiData.contractualLegalDisputesTarget);
        updateKpiFlagElementInverse('flag-customer-acquisition-cost', commercialKpiData.customerAcquisitionCostActual, commercialKpiData.customerAcquisitionCostTarget);
        updateKpiFlagElement('flag-contract-value-growth', commercialKpiData.contractValueGrowthRateActual, commercialKpiData.contractValueGrowthRateTarget);
    }

    function renderTourismKpis() {
        if (!tourismKpiData) return;

        const isEn = document.documentElement.lang === 'en';

        // Bind values
        setTextIfExists('val-tourism-hotel-occupancy', tourismKpiData.hotelOccupancyRateActual.toFixed(1) + '%');
        setTextIfExists('val-tourism-cancel-rate', tourismKpiData.bookingCancellationRateActual.toFixed(1) + '%');
        setTextIfExists('val-tourism-guest-rating', tourismKpiData.averageGuestRatingActual.toFixed(1) + ' / 5');
        setTextIfExists('val-tourism-tours-completed', tourismKpiData.toursCompletedActual);
        setTextIfExists('val-tourism-revpar', formatCurrency(tourismKpiData.revParActual));
        setTextIfExists('val-tourism-lead-time', tourismKpiData.bookingLeadTimeActual.toFixed(1) + (isEn ? ' hrs' : ' ساعة'));
        setTextIfExists('val-tourism-active-guides', tourismKpiData.activeTourGuidesActual);

        // Bind targets
        setTextIfExists('target-val-tourism-hotel-occupancy', tourismKpiData.hotelOccupancyRateTarget + '%');
        setTextIfExists('target-val-tourism-cancel-rate', tourismKpiData.bookingCancellationRateTarget + '%');
        setTextIfExists('target-val-tourism-guest-rating', tourismKpiData.averageGuestRatingTarget + ' / 5');
        setTextIfExists('target-val-tourism-tours-completed', tourismKpiData.toursCompletedTarget);
        setTextIfExists('target-val-tourism-revpar', formatCurrency(tourismKpiData.revParTarget));
        setTextIfExists('target-val-tourism-lead-time', tourismKpiData.bookingLeadTimeTarget + (isEn ? ' hrs' : ' ساعة'));
        setTextIfExists('target-val-tourism-active-guides', tourismKpiData.activeTourGuidesTarget);

        // Update flags
        updateKpiFlagElement('flag-tourism-hotel-occupancy', tourismKpiData.hotelOccupancyRateActual, tourismKpiData.hotelOccupancyRateTarget);
        updateKpiFlagElementInverse('flag-tourism-cancel-rate', tourismKpiData.bookingCancellationRateActual, tourismKpiData.bookingCancellationRateTarget);
        updateKpiFlagElement('flag-tourism-guest-rating', tourismKpiData.averageGuestRatingActual, tourismKpiData.averageGuestRatingTarget);
        updateKpiFlagElement('flag-tourism-tours-completed', tourismKpiData.toursCompletedActual, tourismKpiData.toursCompletedTarget);
        updateKpiFlagElement('flag-tourism-revpar', tourismKpiData.revParActual, tourismKpiData.revParTarget);
        updateKpiFlagElementInverse('flag-tourism-lead-time', tourismKpiData.bookingLeadTimeActual, tourismKpiData.bookingLeadTimeTarget);
        updateKpiFlagElement('flag-tourism-active-guides', tourismKpiData.activeTourGuidesActual, tourismKpiData.activeTourGuidesTarget);
    }

    // The eighteen indicators of Rawahel's "Operations: trips" KPI workbook, in its three rows of
    // six, plus its detail tables (trip status, top customers, trips by month, top 10 routes). All
    // values arrive computed from the ERP; this only formats them.
    let opsMonthlyChart = null;

    function renderOperationsKpis() {
        if (!operationsKpiData) return;
        const o = operationsKpiData;
        const isEn = document.documentElement.lang === 'en';
        const locale = RawahelI18n.locale();
        const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        const num = v => formatNumber(Math.round(v ?? 0));
        const pc = (v, d = 1) => (Number(v) || 0).toFixed(d) + '%';
        const fmtDate = d => d ? new Date(d).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
        const monthName = (d, style = 'short') => new Date(d).toLocaleDateString(locale, { month: style, year: 'numeric' });

        const empty = '<span class="text-xs text-slate-400 font-bold">' +
            (isEn ? 'No trips yet. Upload the AX Operation Report in the ERP.' : 'لا توجد رحلات بعد. ارفع تقرير التشغيل من AX في نظام ERP.') + '</span>';

        document.querySelectorAll('.ops-period').forEach(el => {
            el.textContent = o.hasData ? `(${fmtDate(o.periodStart)} - ${fmtDate(o.periodEnd)})` : '';
        });

        const y = o.currentYear || new Date().getFullYear();
        const end = o.periodEnd ? new Date(o.periodEnd) : null;
        const endMonth = end ? end.toLocaleDateString(locale, { month: 'short' }) : '';
        const endDay = end ? end.toLocaleDateString(locale, { day: '2-digit', month: 'short' }) : '';

        // Row 1 - volume and execution
        setTextIfExists('val-ops-trips', num(o.totalDispatchOrders));
        setTextIfExists('val-ops-completion-rate', pc(o.completionRatePercent));
        setTextIfExists('sub-ops-completion-rate', `${num(o.completedOrdersCount)} ${isEn ? 'completed' : 'منفذة'}`);
        setTextIfExists('val-ops-cancellation-rate', pc(o.cancellationRatePercent));
        setTextIfExists('sub-ops-cancellation-rate', `${num(o.cancelledCount)} ${isEn ? 'canceled' : 'ملغاة'}`);
        setTextIfExists('val-ops-started-open', num(o.startedNotClosedCount));
        setTextIfExists('val-ops-trips-per-day', (o.tripsPerDay ?? 0).toFixed(1));
        setTextIfExists('lbl-ops-trips-growth', isEn ? `Trips ${y} vs Jan-${endMonth} ${y - 1}` : `رحلات ${y} مقابل يناير-${endMonth} ${y - 1}`);
        const g = o.tripsGrowthPercent;
        const gEl = document.getElementById('val-ops-trips-growth');
        if (gEl) {
            gEl.textContent = g == null ? '--' : (g > 0 ? '+' : '') + g.toFixed(1) + '%';
            gEl.classList.toggle('text-rose-600', g != null && g < 0);
            gEl.classList.toggle('text-emerald-600', g != null && g > 0);
        }
        setTextIfExists('sub-ops-trips-growth', `${num(o.tripsCurrentYear)} ${isEn ? 'vs' : 'مقابل'} ${num(o.tripsPreviousYearSamePeriod)}`);

        // Row 2 - yearly trips and diesel
        setTextIfExists('lbl-ops-trips-prev-year', isEn ? `Trips ${y - 1}` : `رحلات ${y - 1}`);
        setTextIfExists('val-ops-trips-prev-year', num(o.tripsPreviousYear));
        setTextIfExists('lbl-ops-trips-cur-year', isEn ? `Trips ${y} to ${endDay}` : `رحلات ${y} حتى ${endDay}`);
        setTextIfExists('val-ops-trips-cur-year', num(o.tripsCurrentYear));
        setTextIfExists('val-ops-diesel', num(o.totalDieselLiters));
        setTextIfExists('val-ops-planned-km', num(o.totalPlannedKm));
        setTextIfExists('val-ops-diesel-per-100km', (o.dieselPer100PlannedKm ?? 0).toFixed(1));
        setTextIfExists('val-ops-diesel-per-trip', (o.dieselPerTrip ?? 0).toFixed(1));

        // Row 3 - customers, resources and amount
        setTextIfExists('val-ops-customers', num(o.clientsServedCount));
        setTextIfExists('val-ops-buses', num(o.busesDeployedCount));
        setTextIfExists('val-ops-drivers', num(o.driversAssignedCount));
        setTextIfExists('val-ops-routes', num(o.routesCount));
        setTextIfExists('val-ops-two-driver', num(o.twoDriverTripsCount));
        setTextIfExists('lbl-ops-trip-amount', isEn ? `Trip amount ${y} (SAR)` : `مبلغ الرحلات ${y} (ر.س)`);
        setTextIfExists('val-ops-trip-amount', formatCurrency(o.tripAmountCurrentYear ?? 0));
        setTextIfExists('sub-ops-trip-amount', formatNumber(Number(o.tripAmountCurrentYear ?? 0).toFixed(2)));

        // Trip status
        const statusNames = isEn
            ? { Completed: 'Completed', Canceled: 'Canceled', Started: 'Started', Other: 'Other' }
            : { Completed: 'منفذة', Canceled: 'ملغاة', Started: 'بدأت ولم تغلق', Other: 'أخرى' };
        const statusColors = { Completed: '#10b981', Canceled: '#ef4444', Started: '#f59e0b', Other: '#94a3b8' };
        const status = (o.statusBreakdown || []).filter(s => s.count > 0);
        const statusCanvas = document.getElementById('chart-ops-status');
        if (statusCanvas && status.length) {
            renderDoughnut(statusCanvas, 'chart-ops-status',
                status.map(s => statusNames[s.label] || s.label),
                status.map(s => s.count),
                status.map(s => statusColors[s.label] || '#64748b'));
        }
        const statusList = document.getElementById('ops-status-list');
        if (statusList) {
            statusList.innerHTML = status.length ? status.map(s =>
                `<div class="flex justify-between items-center bg-slate-50 rounded-lg px-3 py-1.5">
                    <span class="text-xs font-bold text-slate-700"><i class="fa-solid fa-circle text-[8px] me-1.5" style="color:${statusColors[s.label] || '#64748b'}"></i>${esc(statusNames[s.label] || s.label)}</span>
                    <span class="text-xs font-black text-slate-900">${num(s.count)} <span class="text-slate-400">(${pc(s.sharePercentage, 2)})</span></span>
                </div>`).join('') : empty;
        }

        const listRows = (items, labelOf) => items.map(d =>
            `<div class="flex justify-between items-center gap-3 bg-slate-50 rounded-lg px-3 py-1.5">
                <span dir="auto" class="text-xs font-bold text-slate-700 truncate">${esc(labelOf(d))}</span>
                <span class="text-xs font-black text-[#b0841a] whitespace-nowrap">${num(d.count ?? d.ordersCount)} <span class="text-slate-400">(${pc(d.sharePercentage)})</span></span>
            </div>`).join('');

        // Top customers by trips (top five, then everyone else)
        const customers = document.getElementById('ops-top-customers');
        if (customers) {
            const items = o.topCustomers || [];
            customers.innerHTML = o.hasData && items.length
                ? listRows(items, c => c.label === 'Other' ? (isEn ? 'Other customers' : 'باقي العملاء') : c.label)
                : empty;
        }

        // Top 10 routes
        const routes = document.getElementById('ops-top-directions');
        if (routes) {
            const items = o.topDirections || [];
            routes.innerHTML = items.length ? listRows(items, d => d.directionName || d.direction) : empty;
        }

        // Trips by month: chart and table
        const months = o.monthly || [];
        const tbody = document.getElementById('ops-monthly-rows');
        if (tbody) {
            tbody.innerHTML = months.length ? months.map(m =>
                `<tr class="border-b border-slate-100">
                    <td class="py-1.5 px-2 font-bold text-slate-700">${esc(monthName(m.month))}</td>
                    <td class="py-1.5 px-2 font-black text-slate-900">${num(m.trips)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(m.completed)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(m.dieselLiters)}</td>
                    <td class="py-1.5 px-2 text-slate-700">${num(m.plannedKm)}</td>
                </tr>`).join('') : `<tr><td colspan="5" class="py-3">${empty}</td></tr>`;
        }
        const monthlyCanvas = document.getElementById('chart-ops-monthly');
        if (monthlyCanvas && window.Chart) {
            const labels = months.map(m => monthName(m.month));
            const trips = months.map(m => m.trips);
            const done = months.map(m => m.completed);
            if (opsMonthlyChart) {
                opsMonthlyChart.data.labels = labels;
                opsMonthlyChart.data.datasets[0].data = trips;
                opsMonthlyChart.data.datasets[1].data = done;
                opsMonthlyChart.update();
            } else {
                opsMonthlyChart = new Chart(monthlyCanvas, {
                    type: 'bar',
                    data: {
                        labels,
                        datasets: [
                            { label: isEn ? 'Trips' : 'الرحلات', data: trips, backgroundColor: '#b0841a', borderRadius: 4, order: 2 },
                            { label: isEn ? 'Completed' : 'منفذة', data: done, type: 'line', borderColor: '#10b981', backgroundColor: '#10b981', tension: 0.3, pointRadius: 2, order: 1 }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { position: 'bottom', labels: { font: { family: RawahelI18n.chartFont(), size: 11, weight: '700' }, usePointStyle: true } } },
                        scales: {
                            x: { ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, ticks: { font: { family: RawahelI18n.chartFont(), size: 10 } } }
                        }
                    }
                });
            }
        }
    }


    // ───────── Auto-refresh ─────────
    // The init block below has always called this, but the function itself was missing, so every
    // page load threw a ReferenceError here: the 60-second refresh never ran, and because the throw
    // happened inside the DOMContentLoaded handler it also aborted whatever followed it.
    function startAutoRefresh() {
        stopAutoRefresh();
        refreshTimer = setInterval(loadPortalData, REFRESH_INTERVAL_MS);

        // A hidden tab has nothing to repaint, so the polling is parked while it is in the
        // background and the data is refreshed once on the way back.
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stopAutoRefresh();
            } else if (refreshTimer === null) {
                loadPortalData();
                refreshTimer = setInterval(loadPortalData, REFRESH_INTERVAL_MS);
            }
        });
    }

    function stopAutoRefresh() {
        if (refreshTimer !== null) {
            clearInterval(refreshTimer);
            refreshTimer = null;
        }
    }

    // ───────── Initialize on DOM Ready ─────────
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            loadPortalData();
            startAutoRefresh();
        });
    } else {
        loadPortalData();
        startAutoRefresh();
    }

})();
