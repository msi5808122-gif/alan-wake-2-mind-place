import type { AppLang } from '../types/mindplace';

export interface UiStrings {
  appTitle: string;
  byAuthor: string;
  statsCourses: string;
  statsNotes: string;
  statsCards: string;
  statsCabinet: string;
  statsTasks: string;
  searchPlaceholder: string;
  allCourses: string;
  aiSearch: string;
  storeNote: string;
  miscNotes: string;
  tasksBtn: string;
  profilingBtn: string;
  catalogBtn: string;
  cabinetBtn: string;
  courseLinksBtn: string;
  audioBtn: string;
  exportBtn: string;
  resetBtnTitle: string;
  hideControls: string;
  showControls: string;
  viewRoom: string;
  viewBoard: string;
  viewLibrary: string;
  viewDesk: string;
  viewCabinet: string;
  zoomIn: string;
  zoomOut: string;
  close: string;
  save: string;
  cancel: string;
  edit: string;
  delete: string;

  // Category names
  catNetworking: string;
  catSystems: string;
  catLinux: string;
  catMisc: string;
  catCloud: string;
  catCyber: string;
  catGeneral: string;

  // Create / Quick File modal
  createEyebrow: string;
  createHeading: string;
  addTopicToBook: string;
  createNewBook: string;
  quickTargetLabel: string;
  miscQuickChip: string;
  newBookChip: string;
  courseCodeLabel: string;
  bookTitleLabel: string;
  bookCategoryLabel: string;
  spineColorLabel: string;
  topicTitleLabel: string;
  topicTitlePlaceholder: string;
  summaryLabel: string;
  summaryPlaceholder: string;
  contentLabel: string;
  contentPlaceholder: string;
  tagsLabel: string;
  commandsLabel: string;
  pinToBoardLabel: string;
  pinTypeLabel: string;
  cardStyleLabel: string;
  aiCategorizeBtn: string;
  aiCategorizing: string;
  saveToMindPlace: string;

  // Book Reader modal
  addChapterTopic: string;
  newTopicFormTitle: string;
  filterChaptersPlaceholder: string;
  pinToBoard: string;
  viewPinOnBoard: string;
  editNote: string;
  conceptsLabel: string;
  crossCourseConnections: string;
  cliSandboxTitle: string;
  cliSandboxHint: string;

  // Library Catalog modal
  catalogEyebrow: string;
  catalogHeading: string;
  newCourseVolume: string;
  allCategories: string;
  chaptersCount: string;
  editCategory: string;
  openBook: string;

  // Filing Cabinet + Passcode Lock
  cabinetEyebrow: string;
  cabinetHeading: string;
  storeClassifiedFile: string;
  cabinetDrawers: string;
  allDrawers: string;
  drawerCreds: string;
  drawerTopos: string;
  drawerConfigs: string;
  drawerClassified: string;
  filterCabinetPlaceholder: string;
  noCabinetMatch: string;
  redactedTitle: string;
  redactedDesc: string;
  revealContent: string;
  hideContent: string;
  shred: string;
  aiClassifyRecord: string;
  aiClassifying: string;
  fileInCabinet: string;
  lockSetBtn: string;
  lockNowBtn: string;
  lockManageBtn: string;
  unlockedBadge: string;
  lockedTitle: string;
  lockedSubtitle: string;
  setupLockTitle: string;
  setupLockSubtitle: string;
  enterPasscode: string;
  confirmPasscode: string;
  currentPasscode: string;
  unlockBtn: string;
  enableLockBtn: string;
  removeLockBtn: string;
  lockAlsoMiscLabel: string;
  wrongPasscode: string;
  passcodeTooShort: string;
  passcodeMismatch: string;

  // Tasks Board
  tasksEyebrow: string;
  tasksHeading: string;
  addTaskPlaceholder: string;
  addTaskBtn: string;
  freeTaskOption: string;
  customTagOption: string;
  customTagPlaceholder: string;
  freeBadgeLabel: string;
  filterAll: string;
  filterPending: string;
  filterDone: string;
  priorityNormal: string;
  priorityHigh: string;
  tasksCompletedOf: string;
  noTasksHint: string;
  shelfTopBtn: string;
  shelfMidBtn: string;
  shelfBottomBtn: string;
  shelf1Btn: string;
  shelf2Btn: string;
  shelf3Btn: string;
  shelf4Btn: string;
  drawer1Short: string;
  drawer2Short: string;
  drawer3Short: string;
  drawer4Short: string;
  openSelectedDrawer: string;
  cabinetOverviewBtn: string;
  camLeftBtn: string;
  camRightBtn: string;
  camUpBtn: string;
  camDownBtn: string;
  cameraHint: string;

  // Profiling Desk (Alan Wake 2 Saga Profiling + Focus Timer)
  profilingEyebrow: string;
  profilingHeading: string;
  profilingDesc: string;
  profilingTopicPlaceholder: string;
  runProfileBtn: string;
  profilingRunning: string;
  coreInsightsTitle: string;
  commonTrapsTitle: string;
  relatedEvidenceTitle: string;
  turnIntoTask: string;
  focusTimerTitle: string;
  startFocus: string;
  pauseFocus: string;
  resetFocus: string;

  // Search & Graph Panel
  graphEyebrow: string;
  matchingResults: string;
  crossCourseBridges: string;
  autoLinkBoard: string;
  aiDeepBridge: string;
  aiSynthesize: string;
  noSearchMatches: string;
  cabinetMatchBadge: string;
  taskMatchBadge: string;
  lockedCabinetSearchHint: string;
}

const EN: UiStrings = {
  appTitle: 'Alan Wake 2: Mind Place',
  byAuthor: 'by Pouya Oskueai',
  statsCourses: 'Courses',
  statsNotes: 'Notes',
  statsCards: 'Pinned Cards',
  statsCabinet: 'Cabinet Files',
  statsTasks: 'Tasks',
  searchPlaceholder: 'Search OSPF, VLAN, switch user, misc notes, tasks or ask AI...',
  allCourses: 'All Courses',
  aiSearch: 'AI Search',
  storeNote: 'Store Note',
  miscNotes: 'Misc Notes',
  tasksBtn: 'Tasks',
  profilingBtn: 'Profiling',
  catalogBtn: 'Catalog',
  cabinetBtn: 'Filing Cabinet',
  courseLinksBtn: 'Course Links',
  audioBtn: 'Audio',
  exportBtn: 'Export',
  resetBtnTitle: 'Restore default archive',
  hideControls: 'Hide Controls (H)',
  showControls: 'Show Controls (H)',
  viewRoom: '1 Room',
  viewBoard: '2 Case Board',
  viewLibrary: '3 Library',
  viewDesk: '4 Desk',
  viewCabinet: '5 Cabinet',
  zoomIn: 'Zoom In',
  zoomOut: 'Zoom Out',
  close: 'Close',
  save: 'Save',
  cancel: 'Cancel',
  edit: 'Edit',
  delete: 'Delete',

  catNetworking: 'NETWORKING & ROUTING',
  catSystems: 'SYSTEMS & IDENTITY',
  catLinux: 'LINUX & SECURITY',
  catMisc: 'MISCELLANEOUS NOTES',
  catCloud: 'CLOUD & DEVOPS',
  catCyber: 'CYBERSECURITY & DEFENSE',
  catGeneral: 'GENERAL ARCHIVE',

  createEyebrow: 'Alan Wake 2: Mind Place · Quick Archive',
  createHeading: 'Store Topic, Note or Book',
  addTopicToBook: 'Add Topic to Existing Book',
  createNewBook: 'Create New Course Book',
  quickTargetLabel: 'Quick Select Book / Section',
  miscQuickChip: 'MISC (Misc Notes)',
  newBookChip: '+ New Book',
  courseCodeLabel: 'Book / Course Code',
  bookTitleLabel: 'Book Full Title',
  bookCategoryLabel: 'Library Shelf Category',
  spineColorLabel: 'Book Cover Color',
  topicTitleLabel: 'Topic / Chapter Name',
  topicTitlePlaceholder: 'e.g. Create Switch User / VLAN Setup / Special Note',
  summaryLabel: 'Short Summary (searchable)',
  summaryPlaceholder: 'One-line takeaway for quick search...',
  contentLabel: 'Detailed Notes (English or Persian Markdown)',
  contentPlaceholder: 'Write instructions, switch commands, or personal notes...',
  tagsLabel: 'Concept Tags (comma-separated)',
  commandsLabel: 'CLI Commands (one per line)',
  pinToBoardLabel: 'Pin this topic to the 3D Case Board',
  pinTypeLabel: 'Pin Type',
  cardStyleLabel: 'Board Card Style',
  aiCategorizeBtn: 'AI Categorize & Link',
  aiCategorizing: 'Analyzing...',
  saveToMindPlace: 'Save to Mind Place',

  addChapterTopic: 'Add Topic / Chapter',
  newTopicFormTitle: 'New Topic Inside Book',
  filterChaptersPlaceholder: 'Filter topics inside this book...',
  pinToBoard: 'Pin to Board',
  viewPinOnBoard: 'View Pin on Board',
  editNote: 'Edit Note',
  conceptsLabel: 'Concepts',
  crossCourseConnections: 'Cross-Course Concept Connections',
  cliSandboxTitle: 'Interactive Lab Sandbox',
  cliSandboxHint: "Type 'help' or 'clear'",

  catalogEyebrow: '3D Shelf Index & Domain Taxonomy',
  catalogHeading: 'Mind Place Library & Categories',
  newCourseVolume: 'New Course Volume',
  allCategories: 'All Categories',
  chaptersCount: 'Topics',
  editCategory: 'Edit Category',
  openBook: 'Open Book',

  cabinetEyebrow: 'Alan Wake 2: Mind Place · Steel Archive #312',
  cabinetHeading: 'Classified Filing Cabinet',
  storeClassifiedFile: 'Store Classified File',
  cabinetDrawers: 'Cabinet Drawers',
  allDrawers: 'All Cabinet Drawers',
  drawerCreds: 'Credentials & Keys',
  drawerTopos: 'Topologies & Subnets',
  drawerConfigs: 'Config & Script Vault',
  drawerClassified: 'Classified Investigation',
  filterCabinetPlaceholder: 'Filter cabinet records...',
  noCabinetMatch: 'No records in this drawer match your filter.',
  redactedTitle: 'REDACTED CONFIDENTIAL RECORD',
  redactedDesc: 'This file is masked inside the drawer.',
  revealContent: 'Reveal Confidential Content',
  hideContent: 'Hide Content',
  shred: 'Shred',
  aiClassifyRecord: 'AI Classify Record',
  aiClassifying: 'Classifying...',
  fileInCabinet: 'File in Cabinet',
  lockSetBtn: 'Set Passcode',
  lockNowBtn: 'Lock Cabinet',
  lockManageBtn: 'Security',
  unlockedBadge: 'UNLOCKED',
  lockedTitle: 'Filing Cabinet Locked',
  lockedSubtitle: 'Enter your vault passcode to access classified records and private credentials.',
  setupLockTitle: 'Protect Filing Cabinet with Passcode',
  setupLockSubtitle: 'Set a custom passcode (4+ chars). You can lock or change it anytime.',
  enterPasscode: 'Passcode',
  confirmPasscode: 'Confirm Passcode',
  currentPasscode: 'Current Passcode',
  unlockBtn: 'Unlock Archive',
  enableLockBtn: 'Save & Lock Protection',
  removeLockBtn: 'Disable Lock',
  lockAlsoMiscLabel: 'Also protect Miscellaneous Notes book with this passcode',
  wrongPasscode: 'Incorrect passcode. Please try again.',
  passcodeTooShort: 'Passcode must be at least 4 characters.',
  passcodeMismatch: 'Passcodes do not match.',

  tasksEyebrow: 'Case Board Field Checklist',
  tasksHeading: 'Board Tasks & Freeform To-Do',
  addTaskPlaceholder: 'Write any freeform reminder or study task (handwritten large on 3D Board)...',
  addTaskBtn: 'Add Task',
  freeTaskOption: 'Free / General',
  customTagOption: 'Custom Tag...',
  customTagPlaceholder: 'Custom label (e.g. Lab, Errand)',
  freeBadgeLabel: 'FREE NOTE',
  filterAll: 'All',
  filterPending: 'Open',
  filterDone: 'Done',
  priorityNormal: 'Normal',
  priorityHigh: 'High Priority',
  tasksCompletedOf: 'completed',
  noTasksHint: 'No tasks match this filter. Write your next freeform or study task above!',
  shelfTopBtn: 'Top Shelf',
  shelfMidBtn: 'Mid Shelves',
  shelfBottomBtn: 'Bottom Shelf',
  shelf1Btn: 'Tier 1 · Net',
  shelf2Btn: 'Tier 2 · Sys',
  shelf3Btn: 'Tier 3 · Linux',
  shelf4Btn: 'Tier 4 · Misc',
  drawer1Short: '01 · Creds',
  drawer2Short: '02 · Topos',
  drawer3Short: '03 · Configs',
  drawer4Short: '04 · Secret',
  openSelectedDrawer: 'Open Drawer Files',
  cabinetOverviewBtn: 'Full Cabinet',
  camLeftBtn: 'Turn Left (←)',
  camRightBtn: 'Turn Right (→)',
  camUpBtn: 'Up (R)',
  camDownBtn: 'Down (F)',
  cameraHint: 'Drag: Orbit 360° · ←/→: Turn Left/Right · Right-Drag: Pan · WASD + R/F: Fly',

  profilingEyebrow: "Alan Wake 2 · Detective's Desk Ritual",
  profilingHeading: 'Profiling Table & Focus Timer',
  profilingDesc: 'Focus on any subject, protocol, or troubleshooting case to extract core truths, common traps, and action items.',
  profilingTopicPlaceholder: 'Enter topic to profile (e.g. OSPF, Switch User Security, AD DNS, Linux Firewall)...',
  runProfileBtn: 'Profile Subject',
  profilingRunning: 'Profiling...',
  coreInsightsTitle: 'Core Findings & Commands',
  commonTrapsTitle: 'Common Exam / Production Traps',
  relatedEvidenceTitle: 'Matched Vault Evidence',
  turnIntoTask: '+ Add to Board Tasks',
  focusTimerTitle: 'Detective Focus Shift (25:00)',
  startFocus: 'Start Shift',
  pauseFocus: 'Pause',
  resetFocus: 'Reset',

  graphEyebrow: 'Investigation Retrieval & Graph',
  matchingResults: 'Matching Records',
  crossCourseBridges: 'Discovered Cross-Course Bridges',
  autoLinkBoard: 'Auto-Link Courses on Board',
  aiDeepBridge: 'AI Deep Bridge',
  aiSynthesize: 'AI Synthesize',
  noSearchMatches: 'No records matched your query. Try another keyword or ask AI.',
  cabinetMatchBadge: 'CABINET',
  taskMatchBadge: 'TASK',
  lockedCabinetSearchHint: 'Filing Cabinet is locked — unlock it to include secret records in search.',
};

const FA: UiStrings = {
  appTitle: 'آلن ویک ۲: کاخ ذهن (Mind Place)',
  byAuthor: 'ساخته‌شده توسط پویا اسکویی',
  statsCourses: 'دوره/کتاب',
  statsNotes: 'موضوع',
  statsCards: 'کارت بورد',
  statsCabinet: 'پرونده کمد',
  statsTasks: 'تسک',
  searchPlaceholder: 'جستجو در کتاب‌ها، ساخت یوزر، متفرقه، تسک‌ها یا پرسش از هوش مصنوعی...',
  allCourses: 'همه کتاب‌ها',
  aiSearch: 'جستجوی AI',
  storeNote: 'افزودن یادداشت',
  miscNotes: 'یادداشت‌های متفرقه',
  tasksBtn: 'تسک‌ها',
  profilingBtn: 'پروفایل‌سازی',
  catalogBtn: 'کتابخانه',
  cabinetBtn: 'کمد پرونده',
  courseLinksBtn: 'پیوندها',
  audioBtn: 'صدا',
  exportBtn: 'خروجی',
  resetBtnTitle: 'بازگردانی آرشیو پیش‌فرض',
  hideControls: 'مخفی کردن کنترل‌ها (H)',
  showControls: 'نمایش کنترل‌ها (H)',
  viewRoom: '۱ اتاق',
  viewBoard: '۲ تابلو',
  viewLibrary: '۳ کتابخانه',
  viewDesk: '۴ میز',
  viewCabinet: '۵ کمد',
  zoomIn: 'بزرگنمایی',
  zoomOut: 'کوچک‌نمایی',
  close: 'بستن',
  save: 'ذخیره',
  cancel: 'انصراف',
  edit: 'ویرایش',
  delete: 'حذف',

  catNetworking: 'شبکه و مسیریابی',
  catSystems: 'سیستم‌ها و هویت',
  catLinux: 'لینوکس و امنیت',
  catMisc: 'یادداشت‌های متفرقه',
  catCloud: 'کلود و دواپس',
  catCyber: 'امنیت سایبری و دفاع',
  catGeneral: 'بایگانی عمومی',

  createEyebrow: 'آلن ویک ۲: کاخ ذهن · بایگانی سریع',
  createHeading: 'ثبت موضوع، یادداشت یا کتاب جدید',
  addTopicToBook: 'افزودن موضوع به کتاب فعلی',
  createNewBook: 'ایجاد کتاب جدید',
  quickTargetLabel: 'انتخاب سریع کتاب یا بخش مقصد',
  miscQuickChip: 'یادداشت‌های متفرقه (MISC)',
  newBookChip: '+ کتاب جدید',
  courseCodeLabel: 'نام / کد کتاب',
  bookTitleLabel: 'عنوان کامل کتاب',
  bookCategoryLabel: 'دسته‌بندی قفسه کتابخانه',
  spineColorLabel: 'رنگ جلد کتاب',
  topicTitleLabel: 'نام بخش / موضوع',
  topicTitlePlaceholder: 'مثلاً: ساخت یوزر روی سوئیچ / تنظیمات VLAN / یادداشت خاص',
  summaryLabel: 'خلاصه کوتاه (برای جستجوی سریع)',
  summaryPlaceholder: 'یک خط توضیح خلاصه...',
  contentLabel: 'متن کامل یادداشت (فارسی یا انگلیسی - Markdown)',
  contentPlaceholder: 'مراحل انجام، دستورات یا یادداشت‌های شخصی خود را اینجا بنویسید...',
  tagsLabel: 'برچسب‌های مفهومی (با ویرگول جدا کنید)',
  commandsLabel: 'دستورات CLI مرتبط (هر دستور در یک خط)',
  pinToBoardLabel: 'پین کردن خودکار روی تابلوی شواهد سه‌بعدی',
  pinTypeLabel: 'نوع پین',
  cardStyleLabel: 'ظاهر کارت روی تابلو',
  aiCategorizeBtn: 'دسته‌بندی و پیوند با AI',
  aiCategorizing: 'در حال تحلیل...',
  saveToMindPlace: 'ذخیره در کاخ ذهن',

  addChapterTopic: 'افزودن بخش / موضوع جدید',
  newTopicFormTitle: 'ایجاد موضوع جدید در این کتاب',
  filterChaptersPlaceholder: 'جستجوی موضوع داخل این کتاب (مثلاً ساخت یوزر)...',
  pinToBoard: 'پین روی تابلو',
  viewPinOnBoard: 'نمایش روی تابلو',
  editNote: 'ویرایش یادداشت',
  conceptsLabel: 'مفاهیم',
  crossCourseConnections: 'ارتباط با سایر دوره‌ها',
  cliSandboxTitle: 'آزمایشگاه شبیه‌ساز دستورات',
  cliSandboxHint: 'عبارت help یا clear را بنویسید',

  catalogEyebrow: 'فهرست قفسه سه‌بعدی و طبقه‌بندی موضوعی',
  catalogHeading: 'کتابخانه و دسته‌بندی‌های کاخ ذهن',
  newCourseVolume: 'افزودن کتاب جدید',
  allCategories: 'همه دسته‌بندی‌ها',
  chaptersCount: 'موضوع',
  editCategory: 'ویرایش دسته‌بندی',
  openBook: 'باز کردن کتاب',

  cabinetEyebrow: 'آلن ویک ۲: کاخ ذهن · کمد بایگانی ۳۱۲',
  cabinetHeading: 'کمد پرونده‌های طبقه‌بندی‌شده',
  storeClassifiedFile: 'ثبت پرونده محرمانه جدید',
  cabinetDrawers: 'کشوهای کمد',
  allDrawers: 'همه کشوها',
  drawerCreds: 'رمزها، کلیدها و دسترسی‌ها',
  drawerTopos: 'توپولوژی و ساب‌نتینگ',
  drawerConfigs: 'بانک کانفیگ و اسکریپت',
  drawerClassified: 'پرونده‌های ویژه و محرمانه',
  filterCabinetPlaceholder: 'جستجو در پرونده‌های کمد...',
  noCabinetMatch: 'پرونده‌ای با این فیلتر پیدا نشد.',
  redactedTitle: 'محتوای محرمانه مخفی‌شده',
  redactedDesc: 'این پرونده پشت ماسک حفاظتی کمد قرار دارد.',
  revealContent: 'نمایش محتوای محرمانه',
  hideContent: 'مخفی کردن مجدد',
  shred: 'حذف پرونده',
  aiClassifyRecord: 'تشخیص کشو با AI',
  aiClassifying: 'در حال دسته‌بندی...',
  fileInCabinet: 'ذخیره در کمد',
  lockSetBtn: 'تنظیم رمز کمد',
  lockNowBtn: 'قفل کردن کمد',
  lockManageBtn: 'تنظیمات رمز',
  unlockedBadge: 'باز شده',
  lockedTitle: 'کمد پرونده‌ها قفل است',
  lockedSubtitle: 'برای مشاهده پرونده‌های ویژه، رمزها و بخش محرمانه، گذرواژه خود را وارد کنید.',
  setupLockTitle: 'تنظیم رمز عبور برای کمد پرونده‌ها',
  setupLockSubtitle: 'یک رمز دلخواه (حداقل ۴ کاراکتر) تعیین کنید تا دسترسی به کمد محافظت شود.',
  enterPasscode: 'رمز عبور',
  confirmPasscode: 'تکرار رمز عبور',
  currentPasscode: 'رمز فعلی',
  unlockBtn: 'باز کردن کمد',
  enableLockBtn: 'ذخیره و قفل‌گذاری',
  removeLockBtn: 'حذف رمز قفل',
  lockAlsoMiscLabel: 'بخش یادداشت‌های متفرقه هم با همین رمز قفل شود',
  wrongPasscode: 'رمز عبور اشتباه است. دوباره تلاش کنید.',
  passcodeTooShort: 'رمز عبور باید حداقل ۴ کاراکتر باشد.',
  passcodeMismatch: 'رمز عبور و تکرار آن یکسان نیستند.',

  tasksEyebrow: 'چک‌لیست دست‌نوشته تابلوی شواهد',
  tasksHeading: 'تسک‌های آزاد و یادداشت‌های روی بورد',
  addTaskPlaceholder: 'هر تسک آزاد، کار روزانه یا تمرین درسی بنویسید (به شکل دست‌نوشته و بزرگ روی بورد نمایش داده می‌شود)...',
  addTaskBtn: 'ثبت روی بورد',
  freeTaskOption: 'آزاد / عمومی',
  customTagOption: 'برچسب دلخواه...',
  customTagPlaceholder: 'برچسب دلخواه (مثلاً: شخصی، خرید)',
  freeBadgeLabel: 'آزاد',
  filterAll: 'همه',
  filterPending: 'انجام‌نشده',
  filterDone: 'تیک‌خورده',
  priorityNormal: 'عادی',
  priorityHigh: 'فوری',
  tasksCompletedOf: 'انجام شده',
  noTasksHint: 'هیچ تسکی در این فیلتر نیست. یادداشت یا تسک دلخواه خود را بالا بنویسید!',
  shelfTopBtn: 'طبقه بالا',
  shelfMidBtn: 'طبقات وسط',
  shelfBottomBtn: 'طبقه پایین',
  shelf1Btn: 'طبقه ۱ · شبکه',
  shelf2Btn: 'طبقه ۲ · سیستم',
  shelf3Btn: 'طبقه ۳ · لینوکس',
  shelf4Btn: 'طبقه ۴ · متفرقه',
  drawer1Short: 'کشو ۱ · رمزها',
  drawer2Short: 'کشو ۲ · توپولوژی',
  drawer3Short: 'کشو ۳ · کانفیگ',
  drawer4Short: 'کشو ۴ · محرمانه',
  openSelectedDrawer: 'باز کردن پرونده‌های کشو',
  cabinetOverviewBtn: 'نمای کامل کمد',
  camLeftBtn: 'چرخش به چپ (←)',
  camRightBtn: 'چرخش به راست (→)',
  camUpBtn: 'بالا (R)',
  camDownBtn: 'پایین (F)',
  cameraHint: 'کشیدن: چرخش ۳۶۰° · ←/→: دید چپ و راست · راست‌کلیک: جابجایی · WASD و R/F: پرواز',

  profilingEyebrow: 'آلن ویک ۲ · میز پروفایل‌سازی کارآگاه',
  profilingHeading: 'تحلیل عمیق سوژه و تایمر تمرکز',
  profilingDesc: 'مثل میز پروفایل‌سازی ساگا اندرسون، یک موضوع یا مشکل شبکه را انتخاب کنید تا نکات کلیدی، تله‌های رایج و تسک‌های پیشنهادی استخراج شود.',
  profilingTopicPlaceholder: 'سوژه را بنویسید (مثلاً: OSPF، ساخت یوزر سوئیچ، Kerberos، فایروال لینوکس)...',
  runProfileBtn: 'شروع پروفایل‌سازی',
  profilingRunning: 'در حال تحلیل سوژه...',
  coreInsightsTitle: 'یافته‌های اصلی و دستورات کلیدی',
  commonTrapsTitle: 'خطاهای رایج و تله‌های آزمونی / عملیاتی',
  relatedEvidenceTitle: 'مدارک مرتبط در بایگانی شما',
  turnIntoTask: '+ تبدیل به تسک بورد',
  focusTimerTitle: 'شیفت تمرکز کارآگاهی (۲۵:۰۰)',
  startFocus: 'شروع تمرکز',
  pauseFocus: 'توقف',
  resetFocus: 'ریست',

  graphEyebrow: 'بازیابی دانش و گراف ارتباطی',
  matchingResults: 'نتایج یافت‌شده',
  crossCourseBridges: 'پل‌های ارتباطی کشف‌شده بین دوره‌ها',
  autoLinkBoard: 'اتصال خودکار نخ‌ها روی تابلو',
  aiDeepBridge: 'کشف پیوند عمیق AI',
  aiSynthesize: 'جمع‌بندی هوشمند AI',
  noSearchMatches: 'موردی پیدا نشد. عبارت دیگری بنویسید یا از AI کمک بگیرید.',
  cabinetMatchBadge: 'کمد پرونده',
  taskMatchBadge: 'تسک بورد',
  lockedCabinetSearchHint: 'کمد پرونده‌ها قفل است — برای جستجو داخل فایل‌های محرمانه ابتدا آن را باز کنید.',
};

export function t(lang: AppLang): UiStrings {
  return lang === 'fa' ? FA : EN;
}

export function translateCategory(category: string, lang: AppLang): string {
  if (lang === 'en') return category.toUpperCase();
  const up = category.toUpperCase();
  if (up.includes('NETWORK')) return FA.catNetworking;
  if (up.includes('SYSTEMS') || up.includes('IDENTITY')) return FA.catSystems;
  if (up.includes('LINUX')) return FA.catLinux;
  if (up.includes('MISC') || up.includes('متفرقه')) return FA.catMisc;
  if (up.includes('CLOUD')) return FA.catCloud;
  if (up.includes('CYBER')) return FA.catCyber;
  if (up.includes('GENERAL')) return FA.catGeneral;
  return category;
}
