# Graph Report - source_repos_project  (2026-11-08)

## Corpus Check
- 138 files · ~90,272 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1333 nodes · 2052 edges · 139 communities (71 shown, 68 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 147 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Task
- IndexModel
- portal-integration.js
- project.Models
- DashboardKpiSet
- CurrentUserService
- PortalProjectDetail
- PortalFleetSummary
- PortalFinanceKpisDto
- LoginModel
- Documentation and ADRs
- PortalOperationalAuditKpisDto
- Department
- PortalHrKpisDto
- ApplicationDbContext
- PortalOperationsKpisDto
- http
- EditModel
- PortalCommercialKpisDto
- PortalHseKpisDto
- PortalItKpisDto
- PortalProcurementKpisDto
- PortalProjectsSummary
- PortalStrategyKpisDto
- PortalTourismKpisDto
- PortalTrip
- ApplicationUser
- PortalOperationalAuditDto
- UserViewModel
- export-report.js
- PortalDashboardSummary
- PortalMaintenanceKpisDto
- swap_cards_and_fix.js
- AddIdentityUserManagement
- PortalTask
- app.js
- UserManagementService
- PortalTripsSummary
- inspect_kpis.js
- List
- Document Types
- PortalTasksSummary
- apply_kpi_restructure.js
- common.js
- PortalDtos.cs
- PortalVehicle
- check_rest_overview.js
- replace_views.js
- project.csproj
- check_sidebar.js
- check_style_block.js
- remove_ai_rec.js
- mohu-api.js
- Diátaxis Documentation Expert
- PortalMilestonesSummary
- change_theme_light.js
- check_alerts.js
- check_corrupted_layout.js
- check_styles.js
- extract_info.js
- find_kpis_end.js
- find_slate_100.js
- ref_fs
- ref_path
- inspect_all_ticker.js
- inspect_css_start.js
- inspect_glass_card.js
- inspect_ticker.js
- inspect_ticker_html.js
- inspect_ticker_surround.js
- search_data_i18n.js
- temp_excel_reader.csproj
- PortalBusBreakdownFrequencyDto
- package.json
- storage-landing.js
- ErrorModel
- IndexModel
- PrivacyModel
- AccessDenied.cshtml
- Login.cshtml
- Logout.cshtml
- _DepartmentsGrid.cshtml
- _Header.cshtml
- _KpiDashboard.cshtml
- _Modals.cshtml
- _Overview.cshtml
- _SectorsGrid.cshtml
- _Sidebar.cshtml
- _Ticker.cshtml
- Storage.cshtml
- _MohuSector.cshtml
- _Tourism.cshtml
- Tourism/_Sector.cshtml
- _Hospitality.cshtml
- _Hotels.cshtml
- Services/_MohuDiversity.cshtml
- _Transport.cshtml
- _Visa.cshtml
- _Audit.cshtml
- _Commercial.cshtml
- _Compliance.cshtml
- _Finance.cshtml
- _Fleet.cshtml
- _Hr.cshtml
- _Hse.cshtml
- _It.cshtml
- _Maintenance.cshtml
- _Operations.cshtml
- _Procurement.cshtml
- _ProjectMakkahTour.cshtml
- _Projects.cshtml
- _ProjectShuttle.cshtml
- _Sales.cshtml
- _Storage.cshtml
- _Strategy.cshtml
- Transportation/_Sector.cshtml
- _Contracts.cshtml
- _Hajj.cshtml
- _Leasing.cshtml
- _Umrah.cshtml
- Settings.cshtml
- Create.cshtml
- Edit.cshtml
- Users/Index.cshtml

## God Nodes (most connected - your core abstractions)
1. `IndexModel` - 114 edges
2. `DashboardKpiSet` - 52 edges
3. `PortalIntegrationService` - 36 edges
4. `DashboardDataController` - 34 edges
5. `PortalProjectDetail` - 33 edges
6. `PortalFleetSummary` - 32 edges
7. `IPortalIntegrationService` - 32 edges
8. `ApplicationUser` - 31 edges
9. `PortalFinanceKpisDto` - 31 edges
10. `PortalDashboardSummary` - 28 edges

## Surprising Connections (you probably didn't know these)
- `ApplicationDbContext` --references--> `ApplicationUser`  [EXTRACTED]
  project/Data/ApplicationDbContext.cs → project/Models/ApplicationUser.cs
- `ApplicationDbContext` --references--> `Department`  [EXTRACTED]
  project/Data/ApplicationDbContext.cs → project/Models/Department.cs
- `CurrentUserService` --references--> `ApplicationDbContext`  [EXTRACTED]
  project/Services/CurrentUserService.cs → project/Data/ApplicationDbContext.cs
- `UserManagementService` --references--> `ApplicationDbContext`  [EXTRACTED]
  project/Services/UserManagementService.cs → project/Data/ApplicationDbContext.cs
- `ApplicationUser` --references--> `ApplicationUserDepartment`  [EXTRACTED]
  project/Models/ApplicationUser.cs → project/Models/ApplicationUserDepartment.cs

## Import Cycles
- None detected.

## Communities (139 total, 68 thin omitted)

### Community 0 - "Task"
Cohesion: 0.06
Nodes (3): DashboardDataController, IPortalIntegrationService, PortalIntegrationService

### Community 1 - "IndexModel"
Cohesion: 0.02
Nodes (108): IndexModel, Accidents, AllowedDepartmentCodes, AuditCompliance, CashFlow, ComD10, CompAuditResults, CompClosureRate (+100 more)

### Community 2 - "portal-integration.js"
Cohesion: 0.09
Nodes (62): buildTickerItems(), fetchJson(), formatCurrency(), formatNumber(), getFlag(), getKpiSetting(), getKpiTarget(), hideLoadingStates() (+54 more)

### Community 3 - "project.Models"
Cohesion: 0.09
Nodes (11): project.Pages, project.Services, project.Controllers, project.Migrations, project.Pages.Dashboard, project.Models, project.Data, project.Pages.Account (+3 more)

### Community 4 - "DashboardKpiSet"
Cohesion: 0.04
Nodes (49): DashboardKpiSet, ActiveProjects, ActiveVehicles, AvailableVehicles, AverageContractValue, AverageProjectProgress, CancelledTrips, CompletedMilestones (+41 more)

### Community 5 - "CurrentUserService"
Cohesion: 0.08
Nodes (15): StorageModel, UserArabicDisplayName, SettingsModel, IsSuperAdmin, UserArabicDisplayName, CurrentUserService, IsAuthenticated, UserId (+7 more)

### Community 6 - "PortalProjectDetail"
Cohesion: 0.06
Nodes (32): PortalMilestoneSummary, DueDate, Id, IsCompleted, TitleAr, TitleEn, PortalProjectDetail, ActiveTrips (+24 more)

### Community 7 - "PortalFleetSummary"
Cohesion: 0.07
Nodes (29): PortalFleetSummary, Active, AvailabilityRate, Available, AverageCapacity, BreakdownsCount, BusCountComplianceRate, BusReplacementTime (+21 more)

### Community 8 - "PortalFinanceKpisDto"
Cohesion: 0.07
Nodes (27): PortalFinanceKpisDto, AccountsInChart, AsOfDate, BalancesLoaded, Branches, CashAndEquivalents, CostOfSales, ExpenseToRevenueRatioPercent (+19 more)

### Community 9 - "LoginModel"
Cohesion: 0.09
Nodes (14): AccessDeniedModel, InputModel, Email, Password, RememberMe, LoginModel, ErrorMessage, Input (+6 more)

### Community 10 - "Documentation and ADRs"
Cohesion: 0.10
Nodes (20): ADR Lifecycle, ADR Template, API Documentation, Architecture Decision Records (ADRs), Changelog Maintenance, Common Rationalizations, Document Known Gotchas, Documentation and ADRs (+12 more)

### Community 11 - "PortalOperationalAuditKpisDto"
Cohesion: 0.10
Nodes (21): PortalChartDataPoint, Color, Label, Value, PortalOperationalAuditKpisDto, AuditExecutionRateActual, AuditExecutionRateTarget, AuditsByStatus (+13 more)

### Community 12 - "Department"
Cohesion: 0.12
Nodes (13): Department, Code, Description, Icon, Id, IsActive, NameAr, NameEn (+5 more)

### Community 13 - "PortalHrKpisDto"
Cohesion: 0.11
Nodes (19): PortalHrKpisDto, ActiveEmployeesActual, AvgEvaluationActual, AvgEvaluationTarget, AvgRatingActual, AvgRatingTarget, AvgSalaryActual, AvgSalaryTarget (+11 more)

### Community 14 - "ApplicationDbContext"
Cohesion: 0.12
Nodes (10): ApplicationDbContext, Departments, UserDepartments, IdentitySeeder, ApplicationUserDepartment, Department, DepartmentId, Id (+2 more)

### Community 15 - "PortalOperationsKpisDto"
Cohesion: 0.11
Nodes (18): PortalOperationsDirectionUsageDto, Direction, DirectionName, OrdersCount, SharePercentage, PortalOperationsKpisDto, AverageOrdersPerDay, BusesDeployedCount (+10 more)

### Community 16 - "http"
Cohesion: 0.13
Nodes (15): ASPNETCORE_ENVIRONMENT, applicationUrl, commandName, dotnetRunMessages, environmentVariables, launchBrowser, applicationUrl, commandName (+7 more)

### Community 17 - "EditModel"
Cohesion: 0.13
Nodes (13): EditModel, AvailableDepartments, Input, RolesList, InputModel, ArabicDisplayName, Email, FullName (+5 more)

### Community 18 - "PortalCommercialKpisDto"
Cohesion: 0.13
Nodes (15): PortalCommercialKpisDto, ContractRenewalRateActual, ContractRenewalRateTarget, ContractTurnaroundTimeActual, ContractTurnaroundTimeTarget, ContractualLegalDisputesActual, ContractualLegalDisputesTarget, ContractValueGrowthRateActual (+7 more)

### Community 19 - "PortalHseKpisDto"
Cohesion: 0.13
Nodes (15): PortalHseKpisDto, HseTrainingHoursActual, HseTrainingHoursTarget, LtifrActual, LtifrTarget, NearMissReportingActual, NearMissReportingTarget, RegulatoryComplianceRateActual (+7 more)

### Community 20 - "PortalItKpisDto"
Cohesion: 0.13
Nodes (15): PortalItKpisDto, AvgTicketResolutionTimeActual, AvgTicketResolutionTimeTarget, BackupSuccessRateActual, BackupSuccessRateTarget, CybersecurityIncidentsActual, CybersecurityIncidentsTarget, DigitalTransformationRateActual (+7 more)

### Community 21 - "PortalProcurementKpisDto"
Cohesion: 0.13
Nodes (15): PortalProcurementKpisDto, ActiveSupplyContractsActual, ActiveSupplyContractsTarget, AvgProcurementCycleTimeActual, AvgProcurementCycleTimeTarget, BudgetComplianceActual, BudgetComplianceTarget, CostSavingsRateActual (+7 more)

### Community 22 - "PortalProjectsSummary"
Cohesion: 0.13
Nodes (15): PortalProjectsSummary, Active, AverageCompletion, AverageContractValue, Completed, CompletionRate, Delayed, DelayRate (+7 more)

### Community 23 - "PortalStrategyKpisDto"
Cohesion: 0.13
Nodes (15): PortalStrategyKpisDto, GovMaturityActual, GovMaturityTarget, OnTimeMilestonesDeliveryActual, OnTimeMilestonesDeliveryTarget, PmoInitiativeDeliveryActual, PmoInitiativeDeliveryTarget, RiskHandlingActual (+7 more)

### Community 24 - "PortalTourismKpisDto"
Cohesion: 0.13
Nodes (15): PortalTourismKpisDto, ActiveTourGuidesActual, ActiveTourGuidesTarget, AverageGuestRatingActual, AverageGuestRatingTarget, BookingCancellationRateActual, BookingCancellationRateTarget, BookingLeadTimeActual (+7 more)

### Community 25 - "PortalTrip"
Cohesion: 0.13
Nodes (15): PortalTrip, ActualArrival, ActualDeparture, DriverId, DriverName, Id, ProjectId, ProjectName (+7 more)

### Community 26 - "ApplicationUser"
Cohesion: 0.18
Nodes (8): ApplicationUser, ArabicDisplayName, CreatedAt, FullName, IsActive, LastLoginAt, UpdatedAt, UserDepartments

### Community 27 - "PortalOperationalAuditDto"
Cohesion: 0.14
Nodes (14): PortalOperationalAuditDto, AuditDate, AuditedProcessCount, CriticalFindingsCount, DepartmentId, DepartmentName, Id, PassedProcessCount (+6 more)

### Community 28 - "UserViewModel"
Cohesion: 0.14
Nodes (12): IndexModel, SearchTerm, UsersList, UserViewModel, ArabicDisplayName, Departments, Email, FullName (+4 more)

### Community 29 - "export-report.js"
Cohesion: 0.26
Nodes (12): buildPrintableReportHtml(), buildReportFileName(), classifyStatusColor(), collectReportData(), downloadBlob(), escapeReportHtml(), exportReportToExcel(), exportReportToPdf() (+4 more)

### Community 30 - "PortalDashboardSummary"
Cohesion: 0.15
Nodes (13): PortalDashboardSummary, AllVehicles, Clients, Fleet, GeneratedAt, Milestones, ProjectDetails, Projects (+5 more)

### Community 31 - "PortalMaintenanceKpisDto"
Cohesion: 0.15
Nodes (13): PortalMaintenanceKpisDto, ActiveTechniciansCount, CompletedWorkOrders, CompletionRatePercent, FleetAvailabilityRate, InProgressCount, MaintenanceBacklogRate, MeanTimeToRepairHours (+5 more)

### Community 32 - "swap_cards_and_fix.js"
Cohesion: 0.15
Nodes (12): content, cssReplacements, endB, filePath, fs, lastDivIdx, path, sectionA (+4 more)

### Community 34 - "PortalTask"
Cohesion: 0.17
Nodes (12): PortalTask, AssignedToUserId, AssignedToUserName, DueDate, EstimatedHours, Id, ProjectId, ProjectName (+4 more)

### Community 35 - "app.js"
Cohesion: 0.21
Nodes (9): applyFlagStyle(), applyKpiFilters(), buildSectorChart(), cardOriginalGrids, defaultSettings, evaluateFlag(), kpiSettings, sectorMapping (+1 more)

### Community 38 - "PortalTripsSummary"
Cohesion: 0.20
Nodes (10): PortalTripsSummary, CancellationRate, Cancelled, Completed, CompletionRate, InProgress, OnTimeRate, Scheduled (+2 more)

### Community 39 - "inspect_kpis.js"
Cohesion: 0.20
Nodes (9): cardMatches, content, end, filePath, fs, path, sectionMatches, start (+1 more)

### Community 40 - "List"
Cohesion: 0.22
Nodes (8): InputModel, ArabicDisplayName, Email, FullName, IsActive, Password, SelectedDepartmentIds, SelectedRole

### Community 41 - "Document Types"
Cohesion: 0.22
Nodes (8): API Documentation, Architecture Doc, Document Types, Onboarding Guide, Principles, README, Runbook, Technical Documentation

### Community 42 - "PortalTasksSummary"
Cohesion: 0.22
Nodes (9): PortalTasksSummary, CompletionRate, Done, InProgress, InReview, Overdue, ToDo, Total (+1 more)

### Community 43 - "apply_kpi_restructure.js"
Cohesion: 0.22
Nodes (8): content, filePath, fs, kpiContainerStartIdx, path, scriptStartIdx, sidebarEndIdx, sidebarStartIdx

### Community 44 - "common.js"
Cohesion: 0.25
Nodes (3): applyLanguage(), toggleLanguage(), translations

### Community 45 - "PortalDtos.cs"
Cohesion: 0.25
Nodes (7): PortalClientsSummary, TotalClients, TotalContracts, TotalContractValue, PortalRoutesSummary, TotalDistanceKm, TotalRoutes

### Community 46 - "PortalVehicle"
Cohesion: 0.25
Nodes (8): PortalVehicle, Capacity, Id, LicensePlate, Make, Model, Status, Year

### Community 47 - "check_rest_overview.js"
Cohesion: 0.25
Nodes (7): content, endCommentIdx, filePath, fs, path, startIdx, sub

### Community 48 - "replace_views.js"
Cohesion: 0.25
Nodes (7): content, endIndex, filePath, fs, path, replaceIndex, startIndex

### Community 49 - "project.csproj"
Cohesion: 0.29
Nodes (6): Microsoft.AspNetCore.Identity.EntityFrameworkCore (10.0.9), Microsoft.EntityFrameworkCore.Design (10.0.9), Microsoft.EntityFrameworkCore.SqlServer (10.0.9), Microsoft.EntityFrameworkCore.Tools (10.0.9), net10.0, Microsoft.NET.Sdk.Web

### Community 50 - "check_sidebar.js"
Cohesion: 0.29
Nodes (6): content, end, filePath, fs, path, start

### Community 51 - "check_style_block.js"
Cohesion: 0.29
Nodes (6): content, filePath, fs, path, styleEnd, styleStart

### Community 52 - "remove_ai_rec.js"
Cohesion: 0.29
Nodes (6): cleanContent, cleanTarget, content, filePath, fs, path

### Community 54 - "Diátaxis Documentation Expert"
Cohesion: 0.33
Nodes (5): CONTEXTUAL AWARENESS, Diátaxis Documentation Expert, GUIDING PRINCIPLES, WORKFLOW, YOUR TASK: The Four Document Types

### Community 55 - "PortalMilestonesSummary"
Cohesion: 0.33
Nodes (6): PortalMilestonesSummary, Completed, CompletionRate, Overdue, Total, Upcoming

### Community 56 - "change_theme_light.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, path, replacements

### Community 57 - "check_alerts.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, path, startIdx

### Community 58 - "check_corrupted_layout.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, path, start

### Community 59 - "check_styles.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, matches, path

### Community 60 - "extract_info.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, path, start

### Community 61 - "find_kpis_end.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, path, startIdx

### Community 62 - "find_slate_100.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, lines, path

### Community 63 - "ref_fs"
Cohesion: 0.33
Nodes (4): filePath, fs, lines, path

### Community 64 - "ref_path"
Cohesion: 0.33
Nodes (4): content, filePath, fs, path

### Community 65 - "inspect_all_ticker.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, matches, path

### Community 66 - "inspect_css_start.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, path, styleStart

### Community 67 - "inspect_glass_card.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, matches, path

### Community 68 - "inspect_ticker.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, path, startIdx

### Community 69 - "inspect_ticker_html.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, path, startIdx

### Community 70 - "inspect_ticker_surround.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, path, startIdx

### Community 71 - "search_data_i18n.js"
Cohesion: 0.33
Nodes (5): content, filePath, fs, matches, path

### Community 72 - "temp_excel_reader.csproj"
Cohesion: 0.40
Nodes (4): ClosedXML (0.105.0), MiniExcel (1.44.1), net10.0, Microsoft.NET.Sdk

### Community 73 - "PortalBusBreakdownFrequencyDto"
Cohesion: 0.50
Nodes (4): PortalBusBreakdownFrequencyDto, BreakdownCount, BusNumber, VehiclePlate

### Community 74 - "package.json"
Cohesion: 0.67
Nodes (3): dependencies, puppeteer-core@^25.2.1, puppeteer-core

## Knowledge Gaps
- **619 isolated node(s):** `Departments`, `UserDepartments`, `FullName`, `ArabicDisplayName`, `IsActive` (+614 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 921 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **68 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `IndexModel` connect `IndexModel` to `LoginModel`, `CurrentUserService`, `project.Models`, `IList`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **What connects `Departments`, `UserDepartments`, `FullName` to the rest of the system?**
  _619 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Task` be split into smaller, more focused modules?**
  _Cohesion score 0.06082229018008835 - nodes in this community are weakly interconnected._
- **Why does `DashboardKpiSet` connect `DashboardKpiSet` to `Task`, `PortalDtos.cs`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `IndexModel` be split into smaller, more focused modules?**
  _Cohesion score 0.01834862385321101 - nodes in this community are weakly interconnected._
- **Why does `PortalProjectDetail` connect `PortalProjectDetail` to `Task`, `PortalTask`, `List`, `PortalDtos.cs`, `PortalDashboardSummary`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `portal-integration.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09027777777777778 - nodes in this community are weakly interconnected._