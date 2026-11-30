import { Language } from './translations';

export interface CalendarStrings {
  title: string;
  subtitle: string;
  today: string;
  monthView: string;
  weekView: string;
  dayView: string;
  allProperties: string;
  filterProperty: string;
  searchProperties: string;
  newItem: string;
  createTitle: string;
  createSubtitle: string;
  propertyLabel: string;
  selectProperty: string;
  noPropertiesHint: string;
  typeLabel: string;
  titleLabel: string;
  titlePlaceholder: string;
  dateLabel: string;
  endDateLabel: string;
  amountLabel: string;
  statusLabel: string;
  notesLabel: string;
  notesPlaceholder: string;
  tenantFirstName: string;
  tenantLastName: string;
  tenantEmail: string;
  tenantPhone: string;
  bookingSource: string;
  categoryLabel: string;
  saveItem: string;
  cancel: string;
  deleteItem: string;
  close: string;
  moreItems: string;
  noItemsOnDay: string;
  noItemsInRange: string;
  addForThisDay: string;
  clickToOpen: string;
  inactivePropertyHint: string;
  types: {
    all: string;
    milestone: string;
    task: string;
    expense: string;
    income: string;
    tenant_arrival: string;
    event: string;
    other: string;
  };
  tooltip: {
    property: string;
    type: string;
    date: string;
    status: string;
    phase: string;
    amount: string;
    notes: string;
  };
  statuses: {
    completed: string;
    pending: string;
    paid: string;
    overdue: string;
    scheduled: string;
    active: string;
    upcoming: string;
    past: string;
    cancelled: string;
  };
  phases: {
    planning: string;
    work: string;
    ready: string;
  };
  milestoneRules: {
    disabledReadyNoHistory: string;
    disabledOutsideWindow: string;
    allowedWindowInfo: string;
    syncPhaseHint: string;
  };
  weekdaysShort: [string, string, string, string, string, string, string];
  locale: string;
}

const CALENDAR_STRINGS: Record<Language, CalendarStrings> = {
  en: {
    title: 'Calendar',
    subtitle: 'All milestones, tasks, expenses, arrivals & events in one timeline',
    today: 'Today',
    monthView: 'Month',
    weekView: 'Week',
    dayView: 'Day',
    allProperties: 'All Properties',
    filterProperty: 'Property',
    searchProperties: 'Search properties...',
    newItem: 'New Item',
    createTitle: 'New Calendar Item',
    createSubtitle: 'Syncs automatically with the selected property and its active phase',
    propertyLabel: 'Property',
    selectProperty: 'Select a property',
    noPropertiesHint: 'Create a property first to add calendar items.',
    typeLabel: 'Item Type',
    titleLabel: 'Title',
    titlePlaceholder: 'e.g. Plumber inspection, Rent due, Key handover...',
    dateLabel: 'Date',
    endDateLabel: 'Check-out / End Date',
    amountLabel: 'Amount',
    statusLabel: 'Status',
    notesLabel: 'Notes',
    notesPlaceholder: 'Optional details or instructions...',
    tenantFirstName: 'First Name',
    tenantLastName: 'Last Name',
    tenantEmail: 'Email',
    tenantPhone: 'Phone',
    bookingSource: 'Booking Source',
    categoryLabel: 'Category',
    saveItem: 'Add to Calendar',
    cancel: 'Cancel',
    deleteItem: 'Delete Item',
    close: 'Close',
    moreItems: '+{count} more',
    noItemsOnDay: 'No scheduled items for this date.',
    noItemsInRange: 'No calendar items scheduled in this period.',
    addForThisDay: 'Add item',
    clickToOpen: 'Click to view & highlight in property',
    inactivePropertyHint: 'Unselected property (filtered)',
    types: {
      all: 'All Types',
      milestone: 'Milestone',
      task: 'Task',
      expense: 'Expense',
      income: 'Income',
      tenant_arrival: 'Tenant Arrival',
      event: 'Event',
      other: 'Other',
    },
    tooltip: {
      property: 'Property',
      type: 'Type',
      date: 'Date',
      status: 'Status',
      phase: 'Phase',
      amount: 'Amount',
      notes: 'Notes',
    },
    statuses: {
      completed: 'Completed',
      pending: 'Pending',
      paid: 'Paid',
      overdue: 'Overdue',
      scheduled: 'Scheduled',
      active: 'Active',
      upcoming: 'Upcoming',
      past: 'Past',
      cancelled: 'Cancelled',
    },
    phases: {
      planning: 'Plan',
      work: 'Work',
      ready: 'Ready',
    },
    milestoneRules: {
      disabledReadyNoHistory: 'Milestones are unavailable because this property is in the Ready phase with no prior Plan/Work period.',
      disabledOutsideWindow: 'This property is in Ready phase. Milestones can only be added within its prior Plan/Work period ({start} – {end}).',
      allowedWindowInfo: 'Date falls within prior Plan/Work period ({start} – {end}). Milestone will be synced to that phase.',
      syncPhaseHint: 'Will be added to this property\'s {phase} phase.',
    },
    weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    locale: 'en-US',
  },
  he: {
    title: 'יומן',
    subtitle: 'כל אבני הדרך, המשימות, ההוצאות, כניסות הדיירים והאירועים במקום אחד',
    today: 'היום',
    monthView: 'חודש',
    weekView: 'שבוע',
    dayView: 'יום',
    allProperties: 'כל הנכסים',
    filterProperty: 'נכס',
    searchProperties: 'חיפוש נכסים...',
    newItem: 'פריט חדש',
    createTitle: 'יצירת פריט ביומן',
    createSubtitle: 'מסתנכרן אוטומטית עם הנכס הנבחר והשלב הפעיל שלו',
    propertyLabel: 'נכס',
    selectProperty: 'בחר נכס',
    noPropertiesHint: 'יש ליצור נכס תחילה כדי להוסיף פריטים ליומן.',
    typeLabel: 'סוג פריט',
    titleLabel: 'כותרת',
    titlePlaceholder: 'לדוגמה: ביקורת אינסטלטור, תשלום שכירות, מסירת מפתח...',
    dateLabel: 'תאריך',
    endDateLabel: 'תאריך סיום / צ׳ק-אאוט',
    amountLabel: 'סכום',
    statusLabel: 'סטטוס',
    notesLabel: 'הערות',
    notesPlaceholder: 'פרטים נוספים או הנחיות...',
    tenantFirstName: 'שם פרטי',
    tenantLastName: 'שם משפחה',
    tenantEmail: 'אימייל',
    tenantPhone: 'טלפון',
    bookingSource: 'מקור הזמנה',
    categoryLabel: 'קטגוריה',
    saveItem: 'הוסף ליומן',
    cancel: 'ביטול',
    deleteItem: 'מחק פריט',
    close: 'סגור',
    moreItems: '+{count} נוספים',
    noItemsOnDay: 'אין פריטים מתוזמנים לתאריך זה.',
    noItemsInRange: 'אין פריטים ביומן בתקופה זו.',
    addForThisDay: 'הוסף פריט',
    clickToOpen: 'לחץ למעבר והדגשה בנכס',
    inactivePropertyHint: 'נכס לא נבחר (מסונן)',
    types: {
      all: 'כל הסוגים',
      milestone: 'אבן דרך',
      task: 'משימה',
      expense: 'הוצאה',
      income: 'הכנסה',
      tenant_arrival: 'כניסת דייר',
      event: 'אירוע',
      other: 'אחר',
    },
    tooltip: {
      property: 'נכס',
      type: 'סוג',
      date: 'תאריך',
      status: 'סטטוס',
      phase: 'שלב',
      amount: 'סכום',
      notes: 'הערות',
    },
    statuses: {
      completed: 'הושלם',
      pending: 'ממתין',
      paid: 'שולם',
      overdue: 'באיחור',
      scheduled: 'מתוזמן',
      active: 'פעיל',
      upcoming: 'קרוב',
      past: 'עבר',
      cancelled: 'בוטל',
    },
    phases: {
      planning: 'תכנון',
      work: 'עבודה',
      ready: 'מוכן',
    },
    milestoneRules: {
      disabledReadyNoHistory: 'לא ניתן להוסיף אבן דרך מכיוון שהנכס בשלב מוכן ללא תקופת תכנון/עבודה קודמת.',
      disabledOutsideWindow: 'הנכס בשלב מוכן. ניתן להוסיף אבן דרך רק בטווח שלבי התכנון/עבודה הקודמים ({start} – {end}).',
      allowedWindowInfo: 'התאריך בטווח שלב התכנון/עבודה הקודם ({start} – {end}). אבן הדרך תסתנכרן לשלב המתאים.',
      syncPhaseHint: 'יתווסף אוטומטית לשלב {phase} של הנכס.',
    },
    weekdaysShort: ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'],
    locale: 'he-IL',
  },
  ru: {
    title: 'Календарь',
    subtitle: 'Все этапы, задачи, расходы, заезды арендаторов и события в одном месте',
    today: 'Сегодня',
    monthView: 'Месяц',
    weekView: 'Неделя',
    dayView: 'День',
    allProperties: 'Все объекты',
    filterProperty: 'Объект',
    searchProperties: 'Поиск объектов...',
    newItem: 'Новая запись',
    createTitle: 'Новая запись в календаре',
    createSubtitle: 'Автоматически синхронизируется с выбранным объектом и его текущим этапом',
    propertyLabel: 'Объект',
    selectProperty: 'Выберите объект',
    noPropertiesHint: 'Сначала создайте объект недвижимости.',
    typeLabel: 'Тип записи',
    titleLabel: 'Название',
    titlePlaceholder: 'Например: Проверка сантехники, Оплата аренды...',
    dateLabel: 'Дата',
    endDateLabel: 'Дата выезда / окончания',
    amountLabel: 'Сумма',
    statusLabel: 'Статус',
    notesLabel: 'Заметки',
    notesPlaceholder: 'Дополнительные детали...',
    tenantFirstName: 'Имя',
    tenantLastName: 'Фамилия',
    tenantEmail: 'Email',
    tenantPhone: 'Телефон',
    bookingSource: 'Источник бронирования',
    categoryLabel: 'Категория',
    saveItem: 'Добавить в календарь',
    cancel: 'Отмена',
    deleteItem: 'Удалить',
    close: 'Закрыть',
    moreItems: '+{count} ещё',
    noItemsOnDay: 'На эту дату нет записей.',
    noItemsInRange: 'В этом периоде нет записей.',
    addForThisDay: 'Добавить',
    clickToOpen: 'Нажмите, чтобы открыть и выделить в объекте',
    inactivePropertyHint: 'Другой объект (отфильтрован)',
    types: {
      all: 'Все типы',
      milestone: 'Этап',
      task: 'Задача',
      expense: 'Расход',
      income: 'Доход',
      tenant_arrival: 'Заезд арендатора',
      event: 'Событие',
      other: 'Другое',
    },
    tooltip: {
      property: 'Объект',
      type: 'Тип',
      date: 'Дата',
      status: 'Статус',
      phase: 'Фаза',
      amount: 'Сумма',
      notes: 'Заметки',
    },
    statuses: {
      completed: 'Завершено',
      pending: 'Ожидает',
      paid: 'Оплачено',
      overdue: 'Просрочено',
      scheduled: 'Запланировано',
      active: 'Активно',
      upcoming: 'Предстоит',
      past: 'Прошедшее',
      cancelled: 'Отменено',
    },
    phases: {
      planning: 'План',
      work: 'Работы',
      ready: 'Готов',
    },
    milestoneRules: {
      disabledReadyNoHistory: 'Этапы недоступны, так как объект находится в фазе «Готов» без предыдущей фазы Плана/Работ.',
      disabledOutsideWindow: 'Объект в фазе «Готов». Этап можно добавить только за период Плана/Работ ({start} – {end}).',
      allowedWindowInfo: 'Дата попадает в период Плана/Работ ({start} – {end}). Этап будет привязан к этой фазе.',
      syncPhaseHint: 'Будет добавлено в фазу «{phase}» этого объекта.',
    },
    weekdaysShort: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    locale: 'ru-RU',
  },
  fr: {
    title: 'Calendrier',
    subtitle: 'Jalons, tâches, dépenses, arrivées de locataires et événements au même endroit',
    today: "Aujourd'hui",
    monthView: 'Mois',
    weekView: 'Semaine',
    dayView: 'Jour',
    allProperties: 'Tous les biens',
    filterProperty: 'Bien',
    searchProperties: 'Rechercher un bien...',
    newItem: 'Nouvel élément',
    createTitle: 'Nouvel élément du calendrier',
    createSubtitle: 'Synchronisé automatiquement avec le bien sélectionné et sa phase active',
    propertyLabel: 'Bien',
    selectProperty: 'Sélectionner un bien',
    noPropertiesHint: 'Créez un bien avant d’ajouter des éléments au calendrier.',
    typeLabel: 'Type',
    titleLabel: 'Titre',
    titlePlaceholder: 'Ex. Inspection plomberie, Loyer, Remise des clés...',
    dateLabel: 'Date',
    endDateLabel: 'Date de départ / fin',
    amountLabel: 'Montant',
    statusLabel: 'Statut',
    notesLabel: 'Notes',
    notesPlaceholder: 'Détails supplémentaires...',
    tenantFirstName: 'Prénom',
    tenantLastName: 'Nom',
    tenantEmail: 'E-mail',
    tenantPhone: 'Téléphone',
    bookingSource: 'Source de réservation',
    categoryLabel: 'Catégorie',
    saveItem: 'Ajouter au calendrier',
    cancel: 'Annuler',
    deleteItem: 'Supprimer',
    close: 'Fermer',
    moreItems: '+{count} de plus',
    noItemsOnDay: 'Aucun élément prévu pour cette date.',
    noItemsInRange: 'Aucun élément prévu sur cette période.',
    addForThisDay: 'Ajouter',
    clickToOpen: 'Cliquer pour ouvrir et mettre en évidence',
    inactivePropertyHint: 'Autre bien (filtré)',
    types: {
      all: 'Tous les types',
      milestone: 'Jalon',
      task: 'Tâche',
      expense: 'Dépense',
      income: 'Revenu',
      tenant_arrival: 'Arrivée locataire',
      event: 'Événement',
      other: 'Autre',
    },
    tooltip: {
      property: 'Bien',
      type: 'Type',
      date: 'Date',
      status: 'Statut',
      phase: 'Phase',
      amount: 'Montant',
      notes: 'Notes',
    },
    statuses: {
      completed: 'Terminé',
      pending: 'En attente',
      paid: 'Payé',
      overdue: 'En retard',
      scheduled: 'Planifié',
      active: 'Actif',
      upcoming: 'À venir',
      past: 'Passé',
      cancelled: 'Annulé',
    },
    phases: {
      planning: 'Plan',
      work: 'Travaux',
      ready: 'Prêt',
    },
    milestoneRules: {
      disabledReadyNoHistory: 'Les jalons sont désactivés car ce bien est en phase Prêt sans période Plan/Travaux préalable.',
      disabledOutsideWindow: 'Bien en phase Prêt. Un jalon ne peut être ajouté que sur la période Plan/Travaux ({start} – {end}).',
      allowedWindowInfo: 'Date comprise dans la période Plan/Travaux ({start} – {end}). Le jalon sera synchronisé dans cette phase.',
      syncPhaseHint: 'Sera ajouté à la phase {phase} de ce bien.',
    },
    weekdaysShort: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
    locale: 'fr-FR',
  },
  zh: {
    title: '日历',
    subtitle: '在一处查看所有里程碑、任务、支出、租客入住和日程事件',
    today: '今天',
    monthView: '月',
    weekView: '周',
    dayView: '日',
    allProperties: '全部房产',
    filterProperty: '房产',
    searchProperties: '搜索房产...',
    newItem: '新建日程',
    createTitle: '新建日历项目',
    createSubtitle: '自动同步至所选房产及其当前阶段',
    propertyLabel: '房产',
    selectProperty: '选择房产',
    noPropertiesHint: '请先添加房产后再创建日历项目。',
    typeLabel: '类型',
    titleLabel: '标题',
    titlePlaceholder: '例如：水管检查、租金到期、交接钥匙...',
    dateLabel: '日期',
    endDateLabel: '退房 / 结束日期',
    amountLabel: '金额',
    statusLabel: '状态',
    notesLabel: '备注',
    notesPlaceholder: '可选详情或说明...',
    tenantFirstName: '名',
    tenantLastName: '姓',
    tenantEmail: '邮箱',
    tenantPhone: '电话',
    bookingSource: '预订来源',
    categoryLabel: '分类',
    saveItem: '添加到日历',
    cancel: '取消',
    deleteItem: '删除项目',
    close: '关闭',
    moreItems: '+{count} 项',
    noItemsOnDay: '该日期暂无安排。',
    noItemsInRange: '此时间段内暂无日历项目。',
    addForThisDay: '添加',
    clickToOpen: '点击跳转并在房产中高亮显示',
    inactivePropertyHint: '未选中的房产（已淡化）',
    types: {
      all: '全部类型',
      milestone: '里程碑',
      task: '任务',
      expense: '支出',
      income: '收入',
      tenant_arrival: '租客入住',
      event: '事件',
      other: '其他',
    },
    tooltip: {
      property: '房产',
      type: '类型',
      date: '日期',
      status: '状态',
      phase: '阶段',
      amount: '金额',
      notes: '备注',
    },
    statuses: {
      completed: '已完成',
      pending: '待处理',
      paid: '已支付',
      overdue: '已逾期',
      scheduled: '已安排',
      active: '进行中',
      upcoming: '即将到来',
      past: '已结束',
      cancelled: '已取消',
    },
    phases: {
      planning: '规划',
      work: '施工',
      ready: '就绪',
    },
    milestoneRules: {
      disabledReadyNoHistory: '该房产当前处于就绪阶段且无规划/施工历史记录，无法添加里程碑。',
      disabledOutsideWindow: '该房产处于就绪阶段。仅可在其之前的规划/施工期间（{start} – {end}）添加里程碑。',
      allowedWindowInfo: '所选日期位于规划/施工期间（{start} – {end}），里程碑将同步至对应阶段。',
      syncPhaseHint: '将自动添加到该房产的「{phase}」阶段。',
    },
    weekdaysShort: ['日', '一', '二', '三', '四', '五', '六'],
    locale: 'zh-CN',
  },
  ar: {
    title: 'التقويم',
    subtitle: 'جميع المعالم والمهام والمصروفات ووصول المستأجرين والأحداث في مكان واحد',
    today: 'اليوم',
    monthView: 'شهر',
    weekView: 'أسبوع',
    dayView: 'يوم',
    allProperties: 'جميع العقارات',
    filterProperty: 'العقار',
    searchProperties: 'البحث عن عقار...',
    newItem: 'عنصر جديد',
    createTitle: 'إضافة عنصر جديد للتقويم',
    createSubtitle: 'تتم المزامنة تلقائياً مع العقار المحدد ومرحلته الحالية',
    propertyLabel: 'العقار',
    selectProperty: 'اختر عقاراً',
    noPropertiesHint: 'يرجى إضافة عقار أولاً لإنشاء عناصر في التقويم.',
    typeLabel: 'النوع',
    titleLabel: 'العنوان',
    titlePlaceholder: 'مثال: فحص السباكة، استحقاق الإيجار، تسليم المفاتيح...',
    dateLabel: 'التاريخ',
    endDateLabel: 'تاريخ المغادرة / الانتهاء',
    amountLabel: 'المبلغ',
    statusLabel: 'الحالة',
    notesLabel: 'ملاحظات',
    notesPlaceholder: 'تفاصيل إضافية اختيارية...',
    tenantFirstName: 'الاسم الأول',
    tenantLastName: 'اسم العائلة',
    tenantEmail: 'البريد الإلكتروني',
    tenantPhone: 'الهاتف',
    bookingSource: 'مصدر الحجز',
    categoryLabel: 'الفئة',
    saveItem: 'إضافة للتقويم',
    cancel: 'إلغاء',
    deleteItem: 'حذف العنصر',
    close: 'إغلاق',
    moreItems: '+{count} المزيد',
    noItemsOnDay: 'لا توجد عناصر مجدولة لهذا التاريخ.',
    noItemsInRange: 'لا توجد عناصر مجدولة في هذه الفترة.',
    addForThisDay: 'إضافة',
    clickToOpen: 'انقر للانتقال والتمييز داخل العقار',
    inactivePropertyHint: 'عقار غير محدد (مُصفّى)',
    types: {
      all: 'جميع الأنواع',
      milestone: 'معلم رئيسي',
      task: 'مهمة',
      expense: 'مصروف',
      income: 'دخل',
      tenant_arrival: 'وصول مستأجر',
      event: 'حدث',
      other: 'أخرى',
    },
    tooltip: {
      property: 'العقار',
      type: 'النوع',
      date: 'التاريخ',
      status: 'الحالة',
      phase: 'المرحلة',
      amount: 'المبلغ',
      notes: 'ملاحظات',
    },
    statuses: {
      completed: 'مكتمل',
      pending: 'قيد الانتظار',
      paid: 'مدفوع',
      overdue: 'متأخر',
      scheduled: 'مجدول',
      active: 'نشط',
      upcoming: 'قادم',
      past: 'سابق',
      cancelled: 'ملغى',
    },
    phases: {
      planning: 'تخطيط',
      work: 'عمل',
      ready: 'جاهز',
    },
    milestoneRules: {
      disabledReadyNoHistory: 'المعالم غير متاحة لأن العقار في مرحلة الجاهزية دون فترة تخطيط/عمل سابقة.',
      disabledOutsideWindow: 'العقار في مرحلة الجاهزية. يمكن إضافة معلم فقط خلال فترة التخطيط/العمل السابقة ({start} – {end}).',
      allowedWindowInfo: 'التاريخ ضمن فترة التخطيط/العمل السابقة ({start} – {end}). ستتم مزامنة المعلم مع تلك المرحلة.',
      syncPhaseHint: 'ستتم الإضافة تلقائياً إلى مرحلة {phase} لهذا العقار.',
    },
    weekdaysShort: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
    locale: 'ar-SA',
  },
};

export function getCalendarStrings(lang: Language): CalendarStrings {
  return CALENDAR_STRINGS[lang] || CALENDAR_STRINGS.en;
}
