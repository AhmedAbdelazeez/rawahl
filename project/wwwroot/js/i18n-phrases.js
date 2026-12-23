/*
 * Phrase tables for i18n.js: the Arabic text exactly as written on the page -> English.
 *
 * - Runs of digits are written "#": "# مؤشر أداء" covers "18 مؤشر أداء".
 * - "label:", "label (unit)" and "label: value" are composed from their parts, so only the
 *   parts need an entry.
 * - `ar` is the other direction, for the few English labels that come with the data.
 */
window.I18N_PHRASES = {
    en: {
        // --- Units, statuses and common words ---
        'ر.س': 'SAR', 'M ر.س': 'SAR M', '# مليون': '#M', 'مليون': 'M', '# مليون ر.س': 'SAR #M', 'مليون ر.س': 'SAR M', 'استغلال أسطول الإيجار وإيراد كل حافلة، ورضا العملاء والصيانة والسلامة.': 'Rental fleet utilization and revenue per bus, with customer satisfaction, maintenance and safety.', '# ر.س': 'SAR #', '#K ر.س': 'SAR #K', '#M ر.س': 'SAR #M',
        '-# ر.س': 'SAR -#', '-#K ر.س': 'SAR -#K', '-#M ر.س': 'SAR -#M',
        'لتر': 'liters', 'كم': 'km', 'سنة': 'years', 'يوم': 'days', 'دقيقة': 'minutes', 'ساعة': 'hours',
        '# يوم': '# days', '# أيام': '# days', '# ساعة': '# hours', '# رحلة': '# trips', '# عقد': '# contracts',
        'نقطة': 'points', '#نقطة': '# points', 'عقد': 'contracts', '#عقد': '# contracts', '#يوم': '# days',
        'إصابة/مليون ساعة': 'injuries per million hours', '#إصابة/مليون ساعة': '# injuries per million hours',
        'حادث': 'accidents', '#حادث': '# accidents', 'مخالفة': 'violations', '#مخالفة': '# violations',
        'ممتاز': 'Excellent', 'جيد': 'Good', 'ضعيف': 'Weak',
        'ممتاز 🟢': 'Excellent 🟢', 'جيد 🟡': 'Good 🟡', 'ضعيف 🔴': 'Weak 🔴', 'متابعة 🟡': 'Follow up 🟡', 'حرج 🔴': 'Critical 🔴',
        '🟢 ممتاز': '🟢 Excellent', '🟡 جيد': '🟡 Good', '🔴 ضعيف': '🔴 Weak',
        'يحتاج تحسين': 'Needs improvement', 'يحتاج متابعة': 'Needs follow-up',
        'المستهدف': 'Target', 'الفعلي': 'Actual', 'الحالي': 'Current', 'الهامش': 'Margin', 'الحد الأقصى': 'Maximum',
        'من بداية السنة': 'Year to date', 'كما في': 'As of', 'الفروع': 'Branches', 'فرع #': 'Branch #',
        'الكل': 'All', 'الحالة': 'Status', 'النوع': 'Type', 'النسبة': 'Share', 'العدد': 'Count', 'الشهر': 'Month', 'أخرى': 'Other',
        'مباشر': 'Live', 'غير متصل': 'Offline', 'تحديث': 'Refresh', 'إعادة المحاولة': 'Retry', 'غير محدد': 'Not specified',
        'م': 'S', 'غ': 'G', 'ا': 'C', 'أ': 'A',

        // --- Shell: header, menu, dialogs ---
        'شركة رواحل المشاعر': 'Rawahel Al Mashaer Company', 'شركة رواحل': 'Rawahel Company',
        'شركة رواحل المشاعر لخدمات الحجاج والمعتمرين': 'Rawahel Al Mashaer Company for Pilgrim Services',
        'شعار شركة رواحل': 'Rawahel logo', 'القائمة': 'Menu', 'إغلاق': 'Close', 'إغلاق القائمة': 'Close menu', 'فتح القائمة': 'Open menu',
        'تغيير اللغة': 'Change language',
        'ديمو الهوية البديلة (CMC Demo)': 'Alternative brand demo (CMC)',
        'لوحة المؤشرات': 'Dashboard', 'لوحة التحكم والأعلام': 'Dashboard', 'لوحة المؤشرات والأداء | شركة رواحل المشاعر': 'KPI Dashboard | Rawahel Al Mashaer',
        'العودة للرئيسية': 'Back to home', 'العودة للنقل التخصصي': 'Back to specialized transport', 'العودة للخدمات': 'Back to services',
        'العودة لقائمة الإدارات': 'Back to departments', 'العودة للمشاريع': 'Back to projects', 'العودة للوحة الأداء': 'Back to dashboard',
        'خروج': 'Sign out', 'إدارة المستخدمين': 'User management',

        // --- Overview, sectors and department cards ---
        'قطاعات التشغيل الرئيسية': 'Main operating sectors',
        'اختر القطاع التشغيلي المطلوب للدخول إلى لوحة المتابعة والمؤشرات الخاصة به.': 'Choose an operating sector to open its dashboard and KPIs.',
        'المنصة التنفيذية التشغيلية': 'Executive operations platform',
        'إدارات وأقسام رواحل للنقل التخصصي': 'Rawahel specialized transport departments',
        'بوابة المراقبة والتحليل الموحد لهيكل إدارات إدارة النقل وأسطول الحافلات والحج والتشغيل.': 'One place to monitor the transport, bus fleet, Hajj and operations departments.',
        'إجمالي الإيرادات': 'Total revenue', '+#% نمو سنوي': '+#% annual growth', 'معدل النمو للإدارة': 'Growth rate',
        'مستقر مقارنة بالمستهدف': 'Stable against target', 'تحقيق المستهدفات': 'Target achievement',
        'إجمالي العمليات والرحلات': 'Total operations and trips', 'مسجلة بالخطة التشغيلية': 'Recorded in the operating plan',
        '# إدارات مساندة وتوجيهية': '# support departments', '# خدمات أساسية': '# core services',
        'خدمات القطاع الأساسية': 'Core sector services', 'خدمات قطاع النقل التخصصي': 'Specialized transport services',
        'بوابة المراقبة والتحليل لخدمات العقود والاتفاقيات، تفويج ونقل الحج والعمرة، وخدمات التأجير والتشغيل.': 'Monitor contracts and agreements, Hajj and Umrah transport, and leasing and operation services.',
        '# مؤشرات أداء': '# KPIs', '# مؤشر أداء': '# KPIs', '# مؤشر أداء - منصة العمرة': '# KPIs - Umrah portal',
        'الإدارات والأقسام الموحدة': 'All departments', 'إدارات النقل التخصصي': 'Specialized transport departments',
        'استعراض الهيكل الإداري والتشغيلي الموحد ومراقبة مؤشرات الأداء للأقسام المساندة.': 'Browse the departments and follow the KPIs of each one.',
        'إدارة الصيانة': 'Maintenance Department', 'إدارة التخزين': 'Storage Department',
        'مصروف قطع الغيار والمواد، أوامر العمل، أنواع الصيانة، والمصروف لكل حافلة.': 'Parts and materials spend, work orders, maintenance types and spend per bus.',
        'قيمة المخزون في نهاية كل شهر من AX، المستودعات ومجموعات الأصناف والأسطر.': 'Month-end stock value from AX, by warehouse, item group and line.',
        'المنصة التنفيذية للخدمات': 'Executive services platform', 'باقات وخدمات إدارة المعتمرين والسياحة': 'Pilgrim and tourism services',
        'بوابة المراقبة والتحليل لرحلة ضيوف الرحمن: إصدار التأشيرات، الفنادق، النقل، والضيافة المتكاملة.': 'Monitor the pilgrim journey: visas, hotels, transport and hospitality.',
        'المعتمرون': 'Pilgrims', 'الفواتير': 'Vouchers',
        'الدخول والخروج والمتواجدون داخل المملكة، التأشيرات والحالات، الجنسيات، الوكلاء والمجموعات.': 'Entries, exits and pilgrims in the Kingdom, visas and statuses, nationalities, agents and groups.',
        'مبالغ الفواتير حسب البند: التأشيرة والفنادق والنقل والتأمين، المرتجع لشركة العمرة، والوكلاء.': 'Voucher amounts by item: visa, hotels, transport and insurance, the return to the Umrah company, and agents.',
        'التطبيق الكلي لنظام المعايير الجديدة': 'Full application of the new standards', 'معايير وزارة الحج والعمرة': 'Ministry of Hajj and Umrah standards',
        'بوابة المراقبة والتحليل لامتثال الشركة لمعايير نظام وزارة الحج والعمرة للخدمات والعمليات.': 'Monitor compliance with the Ministry of Hajj and Umrah service and operation standards.',
        'اختر الإدارة المطلوبة لاستعراض مؤشراتها وأدائها الفعلي مقارنة بالمستهدف بشكل تفصيلي.': 'Choose a department to see its KPIs and its actual performance against target.',
        'كافة الإدارات': 'All departments', 'تفاصيل الإدارة': 'Department details', 'بوابة إدارات الأعمال': 'Business departments',
        'مراقبة الخدمات': 'Service monitoring', 'اسم الخدمة - التحليل التشغيلي': 'Service - operational analysis',
        'وصف تفصيلي للخدمة وأدائها ومؤشراتها الرئيسية.': 'The service, its performance and its main KPIs.',
        'معدل النمو': 'Growth rate', 'نسبة تحقيق المستهدف': 'Target achievement', 'إجمالي العمليات': 'Total operations',
        'مؤشرات الأداء': 'KPIs', 'عرض المؤشرات التابعة لهذه الفئة': 'Show the KPIs in this group',
        'تحليل كفاءة أداء الإدارة المستمر': 'Department performance analysis',

        // --- Compliance ---
        'بوابة الحوكمة والرقابة': 'Governance and control',
        'مؤشرات محسوبة مباشرة من سجل المخالفات المرفوع عبر نموذج إدارة الامتثال في نظام ERP.': 'KPIs calculated from the violations register uploaded with the Compliance template in the ERP.',
        'تحديث المؤشرات': 'Refresh KPIs', 'سجل المخالفات': 'Violations register', 'الفعلي مقابل المستهدف': 'Actual vs target',
        'المخالفات المفتوحة': 'Open violations', 'المخالفات المغلقة': 'Closed violations', 'المخالفات الحرجة': 'Critical violations',
        'إجمالي المخالفات': 'Total violations', 'إجمالي الغرامات': 'Total fines', 'متوسط الغرامة للمخالفة': 'Average fine per violation',

        // --- Projects ---
        'بوابة المشاريع الاستراتيجية': 'Strategic projects',
        'تفاصيل تشغيل ومراقبة المشاريع الميدانية الكبرى وجداولها الزمنية ونسب تحقيق مستهدفاتها.': 'Major field projects, their schedules and how far each has reached its targets.',
        'لوحة قياس أداء المشاريع': 'Project performance', 'مؤشرات الأداء الفعلية والرسوم البيانية للمشاريع والعقود النشطة': 'Actual KPIs and charts for active projects and contracts',
        'معدل إنجاز المشاريع': 'Project completion rate', 'معدل تأخر المشاريع': 'Project delay rate', 'معدل إنجاز المهام': 'Task completion rate',
        'معدل المهام المتأخرة': 'Overdue task rate', 'معدل إنجاز المراحل': 'Milestone completion rate', 'متوسط تقدم المشاريع': 'Average project progress',
        'معدل تنفيذ الرحلات': 'Trip fulfilment rate', 'الالتزام بالمواعيد': 'On-time delivery', 'استغلال الأسطول': 'Fleet utilization', 'كفاءة الموارد': 'Resource efficiency',
        'معدل إنجاز المشروع': 'Project completion rate', 'معدل تأخر المشروع': 'Project delay rate', 'تقدم المشروع': 'Project progress',
        'الفعلي للمشروع': 'Project actual', 'المستهدف الأساسي': 'Baseline target',
        'تحليل مقارنة الأداء الفعلي بالمستهدف الأساسي للمؤشرات الـ # (%)': 'Actual vs baseline target for the # KPIs (%)',
        'تخطيط': 'Planning', 'قيد التخطيط': 'Planning', 'نشط': 'Active', 'مكتمل': 'Completed', 'متوقف': 'On hold', 'متأخر': 'Delayed',
        'لم تبدأ': 'Not started', 'قيد التنفيذ': 'In progress', 'قيد المراجعة': 'In review', 'مراجعة': 'Review',
        'إجمالي المشاريع': 'Total projects', 'متوسط التقدم': 'Average progress', 'معدل الإنجاز الفعلي': 'Actual progress',
        'هيئة الملكيه': 'Royal Commission', 'وزارة الحج والعمرة': 'Ministry of Hajj and Umrah', 'أمانة محافظة جدة': 'Jeddah Municipality',
        'اسم العميل': 'Client name', 'اسم المشروع الحقيقي': 'Project name', 'وصف المشروع الحقيقي وتفاصيل أهداف التشغيل.': 'Project description and operating goals.',
        'نسبة التقدم الفعلي': 'Actual progress', 'إجمالي الرحلات': 'Total trips', 'المهام المكتملة': 'Completed tasks', 'قيمة عقد المشروع': 'Contract value',
        'مؤشرات أداء المشروع التفصيلية (# مؤشرات)': 'Detailed project KPIs (#)', 'قائمة المهام وحالة إنجازها': 'Tasks and their status',
        'المهمة': 'Task', 'تاريخ الاستحقاق': 'Due date', 'المراحل الرئيسية للمشروع (Milestones)': 'Project milestones',
        'تحليل مقارنة أداء المشروع الفعلي بالمستهدف الأساسي (%)': 'Project actual vs baseline target (%)',
        'لا توجد مشاريع حالياً': 'No projects yet', 'لا توجد مهام مسجلة لهذا المشروع': 'No tasks recorded for this project',
        'لا توجد مراحل رئيسية مسجلة لهذا المشروع': 'No milestones recorded for this project',
        'المركبات المطلوبة': 'Vehicles required', 'الرحلات المنفذة': 'Completed trips', 'المهام المنفذة': 'Completed tasks',
        'مقارنة الأداء الفعلي بالمستهدف التشغيلي للمشاريع': 'Projects: actual vs operating target', 'مستهدف محقق': 'Target met', 'تحت المستهدف': 'Below target',
        'النسبة الكلية للمشاريع المكتملة بنجاح.': 'Share of all projects completed successfully.', 'نسبة المهام التي تم إنجازها بالكامل.': 'Share of tasks fully completed.',
        'مطابقة الرحلات الميدانية المنفذة للمستهدف.': 'Completed field trips against the target.', 'كفاءة تشغيل حافلات أسطول رواحل.': 'How well the Rawahel bus fleet is used.',
        'نسبة استغلال الأسطول': 'Fleet utilization rate', 'معدل استغلال الأسطول': 'Fleet utilization rate',
        'تحليل تشغيل الحافلات الميداني': 'Field bus operation analysis',
        'متابعة أداء حافلات التفويج والمستفيدين والرحلات وتكاليف التشغيل اليومية.': 'Shuttle buses, beneficiaries, trips and daily operating cost.',
        'مراقبة الجولات السياحية والإرشادية': 'Guided tour monitoring',
        'متابعة إيرادات الجولات ونسب رضا الحجاج وأعداد الزوار والمرشدين النشطين بمكة.': 'Tour revenue, pilgrim satisfaction, visitors and active guides in Makkah.',
        'مؤشرات المشاريع': 'Project KPIs', 'مؤشرات الأسطول': 'Fleet KPIs', 'مؤشرات الرحلات': 'Trip KPIs', 'مؤشرات المهام': 'Task KPIs', 'مؤشرات المراحل': 'Milestone KPIs', 'المؤشرات التنفيذية': 'Executive KPIs',
        'المشاريع النشطة': 'Active projects', 'المشاريع المكتملة': 'Completed projects', 'المشاريع المتأخرة': 'Delayed projects', 'نسبة الإنجاز': 'Completion rate',
        'معدل التأخير': 'Delay rate', 'الجديدة هذا الشهر': 'New this month', 'مؤشر صحة المشاريع': 'Project health index', 'إجمالي المركبات': 'Total vehicles',
        'مركبات متاحة': 'Available vehicles', 'مركبات نشطة': 'Active vehicles', 'في الصيانة': 'In maintenance', 'معدل الاستغلال': 'Utilization rate', 'معدل التوفر': 'Availability rate',
        'معدل الصيانة': 'Maintenance rate', 'إجمالي السعة': 'Total capacity', 'رحلات مكتملة': 'Completed trips', 'رحلات جارية': 'Trips in progress', 'رحلات مجدولة': 'Scheduled trips', 'رحلات ملغاة': 'Canceled trips',
        'نسبة الإكمال': 'Completion rate', 'معدل الالتزام': 'On-time rate', 'معدل الإلغاء': 'Cancellation rate', 'إجمالي المهام': 'Total tasks', 'مهام مكتملة': 'Completed tasks', 'مهام متأخرة': 'Overdue tasks', 'ساعات مقدرة': 'Estimated hours',
        'إجمالي المراحل': 'Total milestones', 'مراحل مكتملة': 'Completed milestones', 'مراحل متأخرة': 'Overdue milestones', 'العقود': 'Contracts', 'الأداء التشغيلي': 'Operational performance',
        'متاحة': 'Available', 'نشطة': 'Active', 'صيانة': 'Maintenance', 'خارج الخدمة': 'Out of service', 'مكتملة': 'Completed', 'جارية': 'In progress', 'مجدولة': 'Scheduled', 'ملغاة': 'Canceled',

        // --- Finance ---
        'أرصدة الحسابات': 'Account balances', 'تكلفة الإيرادات': 'Cost of revenue', 'مجمل الربح': 'Gross profit', 'إيرادات − تكلفة': 'Revenue − cost',
        'تشغيلية وعمومية': 'Operating and general', 'إيرادات − مصروفات': 'Revenue − expenses', 'النقد وما في حكمه': 'Cash and equivalents',
        'نقد في الصندوق ولدى البنوك': 'Cash on hand and in banks', 'الذمم المدينة': 'Receivables', 'ذمم مدينة بالصافي': 'Net receivables', 'مستحقة على العملاء': 'Due from customers',
        'الذمم الدائنة والمستحقات': 'Payables and accruals', 'ذمم دائنة + مصاريف مستحقة': 'Payables + accrued expenses', 'التزامات على الشركة': 'Owed by the company',
        'أكبر مصدر إيراد': 'Largest revenue source', 'أعلى بند مصروف': 'Largest expense item', 'تغطية البيانات المرفوعة': 'Uploaded data coverage', 'حسابات الشجرة': 'Chart of accounts',
        'أرصدة آخر تاريخ': 'Balances at latest date', 'حسابات خارج الشجرة': 'Accounts not in the chart', 'مصروف غير مصنف': 'Unclassified expense', 'لم تُرفع أرصدة بعد': 'No balances uploaded yet',

        // --- Commercial and sales ---
        'معدل الاحتفاظ بالعملاء': 'Customer retention rate', 'نسبة الاحتفاظ بالعملاء': 'Customer retention rate', 'عدد العقود الجديدة المبرمة': 'New contracts signed', 'معدل تجديد العقود': 'Contract renewal rate',
        'زمن إعداد وإبرام العقود': 'Contract turnaround time', 'النزاعات القانونية على العقود': 'Contract legal disputes', 'تكلفة جذب العميل الجديد (CAC)': 'Customer acquisition cost (CAC)',
        'قيمة نمو العقود التجارية': 'Commercial contract growth', 'عدد العقود الاستراتيجية الجديدة': 'New strategic contracts',
        'المبيعات': 'Sales', 'النمو': 'Growth', 'نسبة المفوتر': 'Invoiced share', 'الحافلات والبنود': 'Buses and order lines', 'الحافلات المنفذة': 'Completed buses', 'الحافلات المطلوبة': 'Ordered buses',
        'نسبة التنفيذ': 'Fulfilment rate', 'المبيعات لكل حافلة': 'Sales per bus', 'البنود': 'Order lines', 'بنود غير مفوترة': 'Uninvoiced lines', 'غير المفوتر والعملاء': 'Uninvoiced sales and customers',
        'قيمة غير المفوتر': 'Uninvoiced amount', 'العملاء': 'Customers', 'المسارات المباعة': 'Routes sold', 'أنواع البيع': 'Sale types', 'حصة أكبر عميل': 'Largest customer share', 'بنود داخلية (XX)': 'Internal lines (XX)',
        'المبيعات حسب نوع البيع': 'Sales by sale type', 'المبيعات حسب حالة البند': 'Sales by line status', 'المبيعات حسب العميل': 'Sales by customer', 'المبيعات والحافلات المنفذة شهرياً': 'Monthly sales and completed buses',
        'نوع البيع لكل سنة': 'Sale type by year', 'نوع البيع': 'Sale type', 'الإجمالي': 'Total',

        // --- Operations ---
        'حجم الرحلات والتنفيذ': 'Trip volume and completion', 'الرحلات': 'Trips', 'نسبة الإلغاء': 'Cancellation rate', 'بدأت ولم تغلق': 'Started, not closed', 'الرحلات يومياً': 'Trips per day',
        'الرحلات السنوية والديزل': 'Yearly trips and diesel', 'الديزل': 'Diesel', 'الكيلومترات المخططة': 'Planned kilometers', 'ديزل لكل # كم': 'Diesel per # km', 'ديزل لكل رحلة': 'Diesel per trip',
        'العملاء والموارد والمبالغ': 'Customers, resources and amounts', 'الحافلات المستخدمة': 'Buses used', 'السائقون': 'Drivers', 'المسارات': 'Routes', 'رحلات بسائقين': 'Trips with two drivers',
        'حالة الرحلات': 'Trip status', 'أكبر العملاء حسب الرحلات': 'Top customers by trips', 'أعلى # مسارات': 'Top # routes', 'الرحلات شهرياً': 'Trips per month', 'منفذة': 'Completed', 'كم مخطط': 'Planned km',

        // --- Fleet ---
        'الحافلات': 'Buses', 'مركبات الخدمات': 'Service vehicles', 'المركبات والاستخدام': 'Vehicles and use', 'المركبات': 'Vehicles', 'مسلمة لسائق': 'Assigned to a driver', 'في التخزين': 'In storage', 'نسبة الاستخدام': 'Utilization rate',
        'متوسط العمر': 'Average age', 'متوسط الكيلومترات': 'Average kilometers', 'الفئات والعمر والعداد': 'Classes, age and odometer', 'حافلات سياحية': 'Coaches', 'حافلات مدن': 'City buses', 'كوستر': 'Coaster',
        'بسائقين': 'Two drivers', 'أقدم من # سنوات': 'Older than # years', 'أكثر من # ألف كم': 'Over # thousand km', 'الموديلات والأنواع والسائقون': 'Models, types and drivers', 'بدون قراءة عداد': 'No odometer reading',
        'أنواع المركبات': 'Vehicle types', 'السائقون المستلمون': 'Drivers assigned', 'أحدث موديل': 'Newest model', 'أقدم موديل': 'Oldest model', 'الفئة': 'Class', 'سنة الصنع': 'Model year', 'الموديل': 'Model', 'مسلمة': 'Assigned', 'متوسط كم': 'Avg km',
        'الورش والعمر والبيانات': 'Workshops, age and data', 'ورش متنقلة': 'Mobile workshops', 'بدون لوحة': 'No plate', 'بطاقة تشغيل': 'Operating card', 'نسبة جاهزية الأسطول': 'Fleet readiness rate',

        // --- Maintenance ---
        'المصروف وأوامر العمل': 'Spend and work orders', 'مصروف الصيانة': 'Maintenance spend', 'أوامر العمل': 'Work orders', 'المصروف لكل أمر': 'Spend per order', 'التغير عن نفس الفترة': 'Change on the same period',
        'أنواع الصيانة': 'Maintenance types', 'نسبة الصيانة الطارئة': 'Emergency maintenance share', 'نسبة الصيانة الدورية': 'Periodic maintenance share', 'إصلاح الحوادث': 'Accident repairs', 'الإطارات': 'Tires', 'البطاريات': 'Batteries', 'التجديد': 'Refurbishment',
        'الحافلات والسطور': 'Buses and lines', 'حافلات تمت صيانتها': 'Buses serviced', 'المصروف لكل حافلة': 'Spend per bus', 'سطور الأصناف': 'Item lines', 'مرتجع للمستودع': 'Returned to store', 'سطور بدون تكلفة': 'Lines without cost', 'أصناف مختلفة': 'Distinct items',
        'المصروف حسب الفئة': 'Spend by category', 'طارئة-Sp': 'Emergency', 'دورية-SP': 'Periodic', 'كفرات -SP': 'Tires', 'حوادث-SP': 'Accidents', 'تجديد -Sp': 'Refurbishment', 'بطاريات -SP': 'Batteries', 'بطاريات-SP': 'Batteries',
        'المصروف حسب نظام المركبة': 'Spend by vehicle system', 'المصروف حسب مجموعة الصنف': 'Spend by item group', 'المصروف وأوامر العمل شهرياً': 'Monthly spend and work orders', 'المصروف': 'Spend', 'السطور': 'Lines',
        'أعلى # حافلات حسب المصروف': 'Top # buses by spend', 'الحافلة': 'Bus',

        // --- Storage ---
        'قيمة المخزون واتجاهها': 'Stock value and trend', 'قيمة المخزون': 'Stock value', 'التغير عن الشهر السابق': 'Change on previous month', 'التغير عن نهاية السنة السابقة': 'Change on previous year end', 'أعلى نهاية شهر': 'Highest month end',
        'القيمة حسب المستودع': 'Value by warehouse', 'المستودع الرئيسي': 'Main store', 'العهد': 'Custody', 'الزجاج': 'Glass', 'العدة': 'Tools', 'قطع الغيار المصانة': 'Repaired parts', 'نسبة العهد': 'Custody share',
        'الأسطر والأصناف': 'Lines and items', 'أسطر المخزون': 'Stock lines', 'الأصناف المختلفة': 'Distinct items', 'المستودعات التي بها رصيد': 'Warehouses with stock', 'أسطر برصيد سالب': 'Negative stock lines', 'قيمة الأسطر السالبة': 'Negative lines value', 'أسطر بدون قيمة': 'Lines without value',
        'القيمة حسب مجموعة المستودع': 'Value by warehouse group', 'القيمة حسب مجموعة الصنف': 'Value by item group', 'المخزون في نهاية كل شهر': 'Stock at each month end', 'نهاية الشهر': 'Month end', 'الأسطر': 'Lines',

        // --- Umrah portal ---
        'الدخول والخروج': 'Entries and exits', 'دخلوا المملكة': 'Entered the Kingdom', 'خرجوا': 'Exited', 'داخل المملكة الآن': 'In the Kingdom now', 'نسبة الوصول': 'Arrival rate', 'متوسط الإقامة': 'Average stay',
        'التأشيرات والحالات': 'Visas and statuses', 'لم تصدر التأشيرة': 'Visa not issued', 'تأشيرة مرفوضة': 'Visa rejected', 'متغيب مبلغ عنه': 'Reported absent', 'تجاوز مدة البرنامج': 'Overstayed the program', 'نسبة الإناث': 'Female share', 'الجنسيات': 'Nationalities',
        'الوكلاء والمجموعات': 'Agents and groups', 'الوكلاء': 'Agents', 'المجموعات': 'Groups', 'متوسط حجم المجموعة': 'Average group size', 'متوسط مدة البرنامج': 'Average program length', 'الوصول البري': 'Arrived by land', 'الوفيات': 'Deaths',
        'المعتمرون حسب الحالة': 'Pilgrims by status', 'المعتمرون حسب النوع': 'Pilgrims by gender', 'المعتمرون حسب الجنسية': 'Pilgrims by nationality', 'دخول وخروج المعتمرين شهرياً': 'Monthly pilgrim entries and exits', 'الدخول': 'Entries', 'الخروج': 'Exits',
        'المبالغ والمعتمرون': 'Amounts and pilgrims', 'المبلغ الإجمالي': 'Total amount', 'المبلغ لكل معتمر': 'Amount per pilgrim', 'التأشيرة والفنادق والنقل': 'Visa, hotels and transport', 'رسوم التأشيرة': 'Visa fees', 'الفنادق': 'Hotels', 'النقل': 'Transport',
        'المرتجع لشركة العمرة': 'Returned to the Umrah company', 'نسبة المرتجع': 'Return share', 'التأمين والخدمات': 'Insurance and services', 'التأمين': 'Insurance', 'رسوم الخدمات الإلكترونية': 'E-service fees', 'الخدمات الأرضية': 'Ground services',
        'فنادق مكة': 'Makkah hotels', 'فنادق المدينة': 'Madinah hotels', 'الوكلاء الفرعيون': 'Sub-agents', 'المبلغ حسب البند': 'Amount by item', 'المبلغ حسب الوكيل': 'Amount by agent', 'الفواتير شهرياً': 'Monthly vouchers', 'المبلغ': 'Amount',

        // --- Countries and nationalities that arrive with the uploads ---
        'تركيا': 'Türkiye', 'إندونيسيا': 'Indonesia', 'اندونيسيا': 'Indonesia', 'ليبيا': 'Libya', 'مصر': 'Egypt', 'الجزائر': 'Algeria', 'باكستان': 'Pakistan', 'الهند': 'India', 'بنغلاديش': 'Bangladesh', 'بنجلاديش': 'Bangladesh', 'العراق': 'Iraq', 'الأردن': 'Jordan',
        'المغرب': 'Morocco', 'تونس': 'Tunisia', 'السودان': 'Sudan', 'اليمن': 'Yemen', 'سوريا': 'Syria', 'لبنان': 'Lebanon', 'فلسطين': 'Palestine', 'ماليزيا': 'Malaysia', 'إيران': 'Iran', 'ايران': 'Iran', 'أوزبكستان': 'Uzbekistan', 'اوزبكستان': 'Uzbekistan', 'كازاخستان': 'Kazakhstan', 'نيجيريا': 'Nigeria',
        'الصومال': 'Somalia', 'السنغال': 'Senegal', 'أفغانستان': 'Afghanistan', 'روسيا': 'Russia', 'فرنسا': 'France', 'بريطانيا': 'United Kingdom', 'المملكة المتحدة': 'United Kingdom', 'الولايات المتحدة': 'United States', 'ألمانيا': 'Germany', 'تايلاند': 'Thailand', 'الفلبين': 'Philippines', 'سنغافورة': 'Singapore',
        'سعودي': 'Saudi', 'غير سعودي': 'Non-Saudi', 'اندونيسي': 'Indonesian', 'إندونيسي': 'Indonesian', 'مصري': 'Egyptian', 'هندي': 'Indian', 'باكستاني': 'Pakistani', 'بنغلاديشي': 'Bangladeshi', 'بنجلاديشي': 'Bangladeshi', 'يمني': 'Yemeni', 'سوداني': 'Sudanese', 'سوري': 'Syrian', 'أردني': 'Jordanian', 'اردني': 'Jordanian', 'فلبيني': 'Filipino', 'نيبالي': 'Nepali', 'تونسي': 'Tunisian', 'مغربي': 'Moroccan', 'فلسطيني': 'Palestinian', 'اثيوبي': 'Ethiopian', 'نيجيري': 'Nigerian', 'تركي': 'Turkish', 'أفغاني': 'Afghan', 'افغاني': 'Afghan',

        // --- HR, IT, HSE, audit ---
        'القوى العاملة والسعودة': 'Workforce and Saudization', 'عدد الموظفين': 'Headcount', 'الموظفون السعوديون': 'Saudi employees', 'نسبة السعودة': 'Saudization rate', 'نسبة السائقين': 'Driver share', 'مدة الخدمة والأعمار': 'Service and age', 'متوسط مدة الخدمة': 'Average service',
        'انضموا آخر # شهر': 'Joined in the last # months', 'خدمة # سنوات فأكثر': '# or more years of service', 'أقل من # سنة': 'Under # years old', '# سنة فأكثر': '# years and over', 'الإدارات والمؤهلات والرواتب': 'Departments, education and pay', 'الإدارات': 'Departments',
        'بكالوريوس فأعلى': "Bachelor's or higher", 'إجمالي الرواتب': 'Total salaries', 'متوسط الراتب': 'Average salary', 'تم تقييمهم': 'Appraised', 'نسبة التقييم': 'Appraisal rate', 'الجنسية': 'Nationality', 'مجموعة الموظف': 'Employee group', 'الفئة العمرية': 'Age group', 'الإدارة': 'Department', 'السعودة': 'Saudization', 'الرواتب': 'Salaries',
        'نسبة تنفيذ خطة التدقيق': 'Audit plan execution rate', 'نسبة الامتثال التشغيلي': 'Operational compliance rate', 'إجمالي العمليات المفحوصة': 'Operations audited', 'العمليات السليمة والممتثلة': 'Compliant operations', 'الملاحظات الحرجة المرصودة': 'Critical findings', 'عدد التوصيات الصادرة': 'Recommendations issued', 'معدل معالجة المخاطر التشغيلية': 'Operational risk treatment rate',

        // --- Pilgrim services and tourism ---
        'الالتزام بجدول نقل المعتمرين': 'Pilgrim transport on schedule', 'معدل السلامة في نقل المعتمرين': 'Pilgrim transport safety rate', 'نسبة تشغيل حافلات المعتمرين': 'Pilgrim bus utilization', 'نسبة إشغال الفنادق': 'Hotel occupancy rate', 'معدل إلغاء الحجوزات': 'Booking cancellation rate',
        'تقييم رضا النزلاء': 'Guest satisfaction', 'الرحلات السياحية المنفذة': 'Tours completed', 'متوسط إيراد الغرفة المتاحة': 'Revenue per available room', 'زمن معالجة الحجوزات': 'Booking processing time', 'المرشدين السياحيين النشطين': 'Active tour guides', 'وقت معالجة التأشيرات': 'Visa processing time',
        'نسبة قبول التأشيرات': 'Visa approval rate', 'عدد التأشيرات المصدرة': 'Visas issued', 'تقييم رضا النزلاء عن الإقامة': 'Guest satisfaction with the stay', 'التزام تسليم الوجبات في الوقت': 'Meals delivered on time', 'الامتثال لمعايير سلامة الأغذية': 'Food safety compliance', 'رضا المعتمرين عن خدمات الضيافة': 'Pilgrim satisfaction with hospitality',
        'إجمالي الأفواج': 'Total groups', 'إجمالي المعتمرين': 'Total pilgrims', 'متوسط سعر الباقة': 'Average package price', 'نسبة باقات VIP': 'VIP package share', 'نسبة الباقات الاقتصادية': 'Economy package share', 'أعلى جنسية': 'Top nationality', 'نسبة المعتمرين الجدد': 'New pilgrim share', 'التزام حصص الدول': 'Country quota compliance', 'معدل الوصول حسب الخطة': 'Arrivals against plan', 'نسبة المعتمرين الفرديين': 'Individual pilgrim share',
        'إدارة بيانات مؤشرات تنوع المعتمرين': 'Manage pilgrim diversity KPI data', 'إضافة بيان جديد': 'Add record', 'رقم المؤشر': 'KPI number', 'اسم المؤشر': 'KPI name', 'القيمة الفعلية': 'Actual value', 'الإجراءات (CRUD)': 'Actions', 'نسبة تنوع الجنسيات': 'Nationality diversity', 'عدد الدول المخدومة': 'Countries served',
        'إجمالي التقييمات': 'Total ratings', 'متوسط التقييم (من #)': 'Average rating (out of #)', 'نسبة الشكاوى': 'Complaint rate', 'متوسط وقت الانتظار': 'Average waiting time', 'تقييمات السكن': 'Housing ratings', 'تقييمات النقل': 'Transport ratings', 'نسبة الرضا الممتاز (# نجوم)': 'Top satisfaction share (# stars)', 'كفاءة النقل والتفويج': 'Transport and grouping efficiency', 'معدل الشكاوى لكل ألف معتمر': 'Complaints per thousand pilgrims', 'الاستجابة للحالات الطارئة': 'Emergency response',
        'إدارة بيانات مؤشرات تجربة المعتمر وجودة الخدمة': 'Manage pilgrim experience and service quality KPI data', 'رضا المعتمرين': 'Pilgrim satisfaction', 'تقييم لجنة الرقابة': 'Control committee rating', 'المعتمرين المتأثرين': 'Pilgrims affected', 'المعتمرين المتأثرين من المخالفات': 'Pilgrims affected by violations', 'نسبة الغرامات المالية': 'Fines rate', 'الالتزام بنظام المسار الإلكتروني': 'E-track system compliance', 'تقييم لجان المراقبة': 'Monitoring committee rating', 'إدارة بيانات مؤشرات الامتثال': 'Manage compliance KPI data',
        'إجمالي التصاريح': 'Total permits', 'تطابق منافذ الدخول': 'Entry port match', 'تطابق تواريخ الدخول': 'Entry date match', 'تطابق السكن': 'Housing match', 'تصاريح مطابقة بالكامل': 'Fully matched permits', 'تصاريح بها ملاحظات': 'Permits with remarks', 'تاريخ آخر تحديث': 'Last updated', 'تاريخ الخروج': 'Exit date', 'بيانات تكاليف الباقات': 'Package cost data', 'تطابق بيانات السكن': 'Housing data match', 'إدارة بيانات مؤشرات جودة البيانات': 'Manage data quality KPI data', 'منفذ الدخول': 'Entry port',

        // --- KPI target settings ---
        'الإدارة المالية': 'Finance', 'الإدارة التجارية': 'Commercial', 'العمليات والأسطول': 'Operations and fleet', 'إدارات المساندة و HSE': 'Support and HSE', 'إعدادات المستهدفات': 'Target settings', 'نظام رواحل القياسي المعتمد © #': 'Rawahel KPI system © #',
        'إعدادات أهداف ونطاقات المؤشرات (KPIs Ranges)': 'KPI targets and ranges', 'تحديد مستهدفات ونطاقات التقييم (ممتاز / جيد / ضعيف) لتحديث لوحة التحكم والأعلام.': 'Set each target and its rating ranges (excellent / good / weak). The dashboard flags follow them.',
        'الإدارة التجارية والعملاء': 'Commercial and customers', 'العمليات وأسطول الحافلات': 'Operations and bus fleet', 'الموارد البشرية والتقنية': 'HR and technology', 'HSE والامتثال والتدقيق': 'HSE, compliance and audit', 'الاستراتيجية والمشاريع PMO': 'Strategy and PMO', 'الامتثال والحوكمة': 'Compliance and governance',
        'إجمالي الإيرادات ومعدل النمو': 'Total revenue and growth', 'إجمالي إيرادات شركة رواحل المحققة من كافة عقود التشغيل.': 'All Rawahel revenue earned from operating contracts.',
        'هامش EBITDA التشغيلي': 'EBITDA margin', 'هامش الربحية التشغيلية قبل احتساب الفوائد والإهلاك والضرائب.': 'Operating margin before interest, depreciation and tax.', 'التدفق النقدي التشغيلي': 'Operating cash flow', 'السيولة النقدية المتدفقة من الأنشطة التشغيلية والتحصيل.': 'Cash generated by operations and collection.',
        'العائد على الأصول ROA': 'Return on assets (ROA)', 'كفاءة تشغيل حافلات وورش أصول شركة رواحل لتحقيق الربح.': 'How well the company buses and workshops produce profit.',
        'معدل بقاء وتجديد العقود مع شركات السياحة وبعثات الحج الخارجية.': 'Contracts kept and renewed with tour companies and foreign Hajj missions.', 'صافي نقاط التوصية NPS (رضا العملاء)': 'Net promoter score (NPS)', 'نقاط رضا ضيوف الرحمن والركاب عن نظافة وراحة الحافلات وحل المشاكل.': 'Passenger satisfaction with bus cleanliness, comfort and problem solving.', 'العقود الاستراتيجية الجديدة المبرمة مع وكلاء السياحة والنقل العام.': 'New strategic contracts with tour agents and public transport.',
        'الالتزام بالخطة التشغيلية': 'Operating plan compliance', 'نسبة مطابقة مسارات وجداول رحلات الحافلات بالخطة المعتمدة.': 'Bus routes and schedules that match the approved plan.', 'نسبة جاهزية أسطول الحافلات للتشغيل': 'Bus fleet readiness', 'معدل الحافلات الجاهزة للحركة الفورية من إجمالي # حافلة.': 'Buses ready to move at once, out of #.', 'نسبة استغلال أسطول مقاعد الحافلات': 'Seat utilization', 'كفاءة ملء المقاعد للحافلات في رحلات الحج والعمرة والتعاقدات.': 'How full the buses are on Hajj, Umrah and contract trips.',
        'معدل الاحتفاظ بالموظفين الكوادر': 'Staff retention rate', 'بقائ سائقي الحافلات وفنيي ورش صيانة المركبات في الخدمة.': 'Bus drivers and workshop technicians who stay in service.', 'تنفيذ مشاريع التحول الرقمي وأتمتة الورش': 'Digital transformation and workshop automation', 'معدل التحول الرقمي للمهام ونظام الجدولة الفورية وتتبع GPS.': 'Tasks digitized, live scheduling and GPS tracking.', 'خطط الإحلال والتعاقب للوظائف الحرجة': 'Succession plans for critical jobs', 'نسبة الوظائف الحيوية والقيادية المغطاة بكوادر بديلة جاهزة.': 'Key and leadership jobs covered by a ready successor.', 'نسبة التوطين والسعوده بالشركة': 'Saudization rate', 'نسبة الكوادر الوطنية السعودية المسجلة في نطاقات وزارة الموارد البشرية.': 'Saudi staff registered in the Ministry of Human Resources Nitaqat program.',
        'معدل حوادث العمل LTIFR': 'Lost-time injury rate (LTIFR)', 'معدل الإصابات المهنية المانعة عن العمل لكل مليون ساعة (مؤشر عكسي: الأقل هو الأفضل).': 'Lost-time injuries per million hours (lower is better).', 'حوادث جسيمة للحافلات بالطرق': 'Serious bus road accidents', 'عدد حوادث التصادم أو الانقلاب الجسيمة المسجلة للحافلات (مؤشر عكسي).': 'Serious bus collisions or rollovers recorded (lower is better).', 'نسبة الامتثال للسياسات والتراخيص': 'Policy and license compliance', 'الالتزام بمتطلبات نقابة السيارات، الفحص الفني، والتراخيص المخططة.': 'Car syndicate requirements, technical inspection and planned licenses.',
        'تحقيق أهداف الاستراتيجية والتوسع': 'Strategy and expansion goals met', 'نسبة تحقيق أهداف الخطة الخمسية للتوسع الجغرافي وزيادة الحصة السوقية.': 'Five-year plan goals met for expansion and market share.', 'معدل إنجاز مبادرات مكتب PMO': 'PMO initiative completion', 'نسبة إنجاز مشاريع التحول المؤسسي وتجهيز البنى التحتية.': 'Transformation and infrastructure projects completed.', 'نسبة معالجة المخاطر المؤسسية': 'Corporate risks treated', 'تنفيذ خطط الاستجابة للمخاطر المالية والتشغيلية المعتمدة.': 'Approved financial and operational risk plans carried out.', 'مستوى تطبيق حوكمة الشركات': 'Corporate governance level', 'مستوى نضج الحوكمة والشفافية وتوزيع صلاحيات اللجان الإدارية.': 'Maturity of governance, transparency and committee authority.', 'نسبة تحقيق الأهداف الاستراتيجية الموحدة': 'Unified strategic goals met', 'المعدل الكلي لإنجاز أهداف الهيئة الإدارية والتطويرية للشركة.': 'Overall completion of the management and development goals.',
        'عدد المخالفات التي لم تُغلق بعد (مؤشر عكسي).': 'Violations not closed yet (lower is better).', 'نسبة إغلاق المخالفات': 'Violation closure rate', 'معدل إغلاق ومعالجة المخالفات المسجلة.': 'Recorded violations closed and resolved.', 'متوسط زمن معالجة المخالفة': 'Average resolution time', 'متوسط الأيام المستغرقة لحل المخالفات (مؤشر عكسي).': 'Average days to resolve a violation (lower is better).', 'عدد المخالفات الحرجة': 'Critical violations', 'عدد المخالفات المصنفة حرجة في السجل (مؤشر عكسي).': 'Violations marked critical in the register (lower is better).',
        'ممتاز (أكبر من/يساوي)': 'Excellent (at least)', 'جيد (أكبر من/يساوي)': 'Good (at least)', 'ممتاز (أقل من/يساوي)': 'Excellent (at most)', 'جيد (أقل من/يساوي)': 'Good (at most)', 'ضعيف 🔴: يتم حسابه تلقائياً لأي قيمة أقل من': 'Weak 🔴: any value below', 'ضعيف 🔴: يتم حسابه تلقائياً لأي قيمة أكبر من': 'Weak 🔴: any value above',
        'كفاءة تصنيف النطاق: نشطة ومطابقة': 'Range in use', 'الافتراضي': 'Default', 'حفظ ومزامنة نطاقات ومستهدفات الأداء': 'Save the KPI targets and ranges', 'سيتم تطبيق التحديثات على الأعلام الملونة وأشرطة التقدم والتقارير التنفيذية فور الحفظ.': 'Flags, progress bars and reports follow the new values as soon as you save.', 'إعادة ضبط المستهدفات': 'Reset targets', 'حفظ ومزامنة النطاقات': 'Save ranges',
        'تم الحفظ بنجاح!': 'Saved', 'تم تحديث الأهداف والنطاقات للـ # مؤشراً، ومزامنتها مع شاشات الأداء والرسوم البيانية.': 'The targets and ranges are updated on the dashboard and its charts.', 'حسنًا، اذهب للوحة الأداء': 'Go to the dashboard', 'الصلاحيات البرمجية': 'Permissions', 'إدارة كاملة للنظام (SuperAdmin)': 'Full system control (SuperAdmin)', 'مستخدم قطاع (User)': 'Department user (User)',

        // --- Page titles ---
        'إدارة المستخدمين - شركة رواحل المشاعر': 'User management - Rawahel Al Mashaer', 'إضافة مستخدم جديد - شركة رواحل المشاعر': 'Add user - Rawahel Al Mashaer', 'تعديل بيانات المستخدم - شركة رواحل المشاعر': 'Edit user - Rawahel Al Mashaer',
        'إعدادات مستهدفات مؤشرات الأداء - شركة رواحل المشاعر': 'KPI targets - Rawahel Al Mashaer', 'وصول غير مصرح به - شركة رواحل المشاعر': 'Access denied - Rawahel Al Mashaer', 'تسجيل الدخول - لوحة المؤشرات الذكية': 'Sign in - KPI Dashboard', 'بوابة المؤشرات الرقمية': 'KPI Dashboard',
        'مثال: أحمد عبد العزيز': 'Example: أحمد عبد العزيز', 'مدير إدارة (Manager)': 'Department manager (Manager)', 'مستخدم إدارة (User)': 'Department user (User)', 'مدير إدارة': 'Department manager', 'مستخدم إدارة': 'Department user',
        'حدث خطأ غير متوقع': 'Something went wrong', 'تعذر إكمال الطلب. حاول مرة أخرى، وإذا تكرر الخطأ فتواصل مع مسؤول النظام.': 'The request could not be completed. Try again, and contact the system administrator if it keeps happening.', 'رقم الطلب': 'Request ID', 'خطأ - شركة رواحل المشاعر': 'Error - Rawahel Al Mashaer',

        // --- Users and accounts ---
        'إدارة المستخدمين والصلاحيات': 'Users and permissions', 'تحديد الأدوار، وتوزيع الصلاحيات على القطاعات والأقسام المختلفة': 'Set roles and give access to sectors and departments', 'إضافة مستخدم جديد': 'Add user', 'إجمالي المستخدمين': 'Total users', 'المستخدم': 'User', 'البريد الإلكتروني': 'Email', 'الدور': 'Role', 'القطاعات المصرح بها': 'Allowed departments', 'آخر دخول': 'Last sign-in', 'الإجراءات': 'Actions',
        'مسؤول النظام': 'System administrator', 'مسؤول نظام': 'Administrator', 'مدير عام': 'General manager', 'مدير قطاع': 'Department manager', 'مستخدم قطاع': 'Department user', 'مدير عام (SuperAdmin)': 'General manager (SuperAdmin)', 'مسؤول نظام (Admin)': 'Administrator (Admin)', 'مدير قطاع (Manager)': 'Department manager (Manager)', 'مستخدم قطاع (DepartmentUser)': 'Department user (DepartmentUser)', 'بدون دور': 'No role', 'الرئيس التنفيذي': 'Chief Executive Officer',
        'وصول كامل لكافة القطاعات': 'Full access to all departments', 'لم يتم تعيين قطاعات': 'No departments assigned', 'لم يدخل بعد': 'Never signed in', 'معطل': 'Disabled', 'لا يوجد مستخدمين مطابقين للبحث.': 'No users match the search.', 'هل أنت متأكد من حذف هذا المستخدم؟': 'Delete this user?', 'بحث باسم المستخدم، البريد الإلكتروني، أو الدور...': 'Search by name, email or role...', 'تعديل': 'Edit', 'حذف': 'Delete',
        'التدقيق الداخلي والرقابة': 'Internal Audit and Control', 'مؤشرات الفرع التجاري والعملاء': 'Commercial and Customers', 'قطاع العقود والاتفاقيات': 'Contracts and Agreements', 'مؤشرات الأداء المالي': 'Finance', 'إدارة الأسطول': 'Fleet Department', 'قطاع الحج': 'Hajj', 'خدمات الضيافة والإعاشة': 'Hospitality and Catering', 'حجز الفنادق والإيواء': 'Hotels and Accommodation', 'الموارد البشرية والتحول الرقمي': 'HR and Digital Transformation', 'الصحة والسلامة والبيئة HSE': 'Health, Safety and Environment (HSE)', 'إدارة العمليات': 'Operations Department', 'مؤشرات الاستراتيجية والمشاريع PMO والحوكمة': 'Strategy, PMO and Governance', 'قطاع الإيجار والتشغيل': 'Leasing and Operation', 'إدارة المبيعات': 'Sales Department', 'خدمة إصدار التأشيرات': 'Visa Services', 'خدمة نقل المعتمرين': 'Pilgrim Transport', 'قسم السياحة': 'Tourism', 'قطاع العمرة': 'Umrah',
        'إضافة مستخدم': 'Add user', 'العودة للمستخدمين': 'Back to users', 'بيانات المستخدم الجديد': 'New user', 'أدخل البيانات الأساسية وحدد الصلاحيات المطلوبة': 'Enter the details and choose the access needed', 'الاسم المعروض (عربي)': 'Display name (Arabic)', 'الاسم الكامل (إنجليزي)': 'Full name (English)', 'كلمة المرور': 'Password', 'الدور / الصلاحية': 'Role', 'الدور الصلاحية': 'Role', '-- اختر الدور الصلاحي --': '-- Choose a role --', 'حساب نشط': 'Active account', 'القطاعات المصرح بمؤشراتها': 'Departments this user can see', 'الدور المختار يملك وصولاً كاملاً تلقائياً': 'This role already has full access', 'إلغاء': 'Cancel', 'حفظ وإنشاء المستخدم': 'Create user', 'تعديل المستخدم': 'Edit user', 'تعديل بيانات المستخدم': 'Edit user details', 'تحديث الحساب الحالي أو تغيير الصلاحيات والأدوار': 'Update the account or change its role and access', 'كلمة المرور الجديدة (اتركها فارغة للتخطي)': 'New password (leave empty to keep the current one)', 'كلمة المرور الجديدة (اختياري)': 'New password (optional)', 'حفظ التعديلات': 'Save changes',
        'وصول غير مصرح به!': 'Access denied', 'عذراً، الحساب الحالي لا يملك الصلاحيات الكافية للوصول إلى هذه الصفحة. يرجى التأكد من صلاحيات حسابك أو مراجعة مسؤول النظام.': 'This account cannot open this page. Check your permissions or contact the system administrator.', 'تسجيل الدخول بحساب آخر': 'Sign in with another account', 'تسجيل الدخول': 'Sign in', 'تذكرني على هذا الجهاز': 'Remember me on this device', 'جميع الحقوق محفوظة © # لشركة رواحل المشاعر': '© # Rawahel Al Mashaer Company. All rights reserved.',
        'البريد الإلكتروني أو كلمة المرور غير صحيحة.': 'The email or password is incorrect.', 'هذا الحساب معطل. يرجى التواصل مع مسؤول النظام.': 'This account is disabled. Contact the system administrator.', 'البريد الإلكتروني مطلوب.': 'Enter an email.', 'البريد الإلكتروني غير صالح.': 'The email is not valid.', 'كلمة المرور مطلوبة.': 'Enter a password.', 'الاسم الكامل مطلوب.': 'Enter the full name.', 'الاسم العربي مطلوب.': 'Enter the Arabic name.', 'الدور مطلوب.': 'Choose a role.', 'لا يمكن تعطيل حساب المدير العام الرئيسي.': 'The main general manager account cannot be disabled.',
        'يجب أن تكون كلمة المرور بطول # على الأقل.': 'The password must be at least # characters.', 'يجب أن تكون كلمة المرور الجديدة (اختياري) بطول # على الأقل.': 'The new password must be at least # characters.'
    },

    ar: {
        'DEPARTMENTS': 'الإدارات', 'SERVICES': 'الخدمات', 'CONTRACTS': 'العقود', 'HAJJ': 'الحج', 'UMRAH': 'العمرة', 'RENTAL': 'التأجير', 'OPERATIONS': 'العمليات', 'SALES': 'المبيعات', 'FLEET': 'الأسطول',
        'MAINTENANCE': 'الصيانة', 'STORAGE': 'التخزين', 'FINANCE': 'المالية', 'COMPLIANCE': 'الامتثال', 'PROJECTS': 'المشاريع', 'PILGRIMS': 'المعتمرون', 'VOUCHERS': 'الفواتير',
        'Hajj': 'الحج', 'Umrah': 'العمرة', 'Operating expenses': 'مصروفات تشغيلية'
    }
};
