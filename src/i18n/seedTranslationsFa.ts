import type {
  AppLang,
  BoardPin,
  BoardTask,
  CabinetRecord,
  CourseBook,
  NoteChapter,
} from '../types/mindplace';
import { MIND_PLACE_SEED } from '../data/seedVault';
import { translateCategory } from './translations';

interface BookTranslation {
  title: string;
  description: string;
  category: string;
}

interface ChapterTranslation {
  title: string;
  summary: string;
  content: string;
}

interface PinTranslation {
  title: string;
  subtitle: string;
}

interface CabinetTranslation {
  title: string;
  content: string;
}

export const SEED_BOOKS_FA: Record<string, BookTranslation> = {
  book_ccna: {
    title: 'سیسکو CCNA 200-301 // شبکه‌های سازمانی',
    category: 'شبکه و مسیریابی',
    description: 'سوئیچینگ لایه ۲ سیسکو، مسیریابی OSPF، لیست‌های کنترل دسترسی (ACL)، NAT و آدرس‌دهی IPv4/IPv6.',
  },
  book_mtcna: {
    title: 'میکروتیک MTCNA // عملیات RouterOS',
    category: 'شبکه و مسیریابی',
    description: 'مدیریت میکروتیک RouterOS v7: فیلترینگ VLAN روی Bridge، فایروال Stateful، NAT، OSPF، DHCP و صف‌ها.',
  },
  book_mcsa: {
    title: 'مایکروسافت MCSA // هسته ویندوز سرور',
    category: 'سیستم‌ها و هویت',
    description: 'سرویس Active Directory DS، احراز هویت Kerberos، یکپارچه‌سازی DNS/DHCP، گروه پالیسی (GPO) و فضای ذخیره‌سازی.',
  },
  book_linux_plus: {
    title: 'کامپتیا Linux+ [XK0-005] // سیستم و کرنل',
    category: 'لینوکس و امنیت',
    description: 'تنظیمات کرنل لینوکس، ذخیره‌سازی LVM، سرویس‌های systemd، امنیت POSIX/SUID و فایروال Netfilter.',
  },
  book_misc: {
    title: 'یادداشت‌های متفرقه // دفترچه ویژه و نکات شخصی',
    category: 'یادداشت‌های متفرقه',
    description: 'فضای اختصاصی برای یادداشت‌های متفرقه، چک‌لیست‌های اضطراری، تجربه‌های عملی و نکات خارج از دسته‌بندی دوره‌ها.',
  },
};

export const SEED_CHAPTERS_FA: Record<string, ChapterTranslation> = {
  ccna_vlan_stp: {
    title: '۱. شبکه‌های VLAN، ترانک 802.1Q و پروتکل Rapid-PVST+',
    summary: 'جداسازی دامنه‌های برادکست در سوئیچ‌های سیسکو با تگ 802.1Q و جلوگیری از حلقه با STP.',
    content: `# ۱. شبکه‌های VLAN، ترانک 802.1Q و پروتکل Rapid-PVST+

شبکه‌های مجازی (VLAN) دامنه‌های برادکست لایه ۲ را روی یک سوئیچ فیزیکی از هم جدا می‌کنند.

### الگوی اصلی پیکربندی
- \`vlan 10\` / \`name CORP_DATA\` : ساخت VLAN جدید در دیتابیس سوئیچ.
- \`switchport mode access\` / \`switchport access vlan 10\` : اختصاص پورت دسترسی به کاربران.
- \`switchport mode trunk\` / \`switchport trunk allowed vlan 10,20,99\` : عبور ترافیک چند VLAN با استاندارد **802.1Q**.

### حفاظت از Spanning Tree (STP)
- برای جلوگیری از تغییر Root Bridge توسط سوئیچ‌های ناشناس، از **Root Guard** و **BPDU Guard** (\`spanning-tree bpduguard enable\`) روی پورت‌های Access استفاده کنید.
- **Native VLAN** را در هر دو سر لینک Trunk یکسان نگه دارید و در محیط عملیاتی از VLAN 1 استفاده نکنید.`,
  },
  ccna_ospf: {
    title: '۲. مسیریابی پویا OSPF تک‌ناحیه‌ای و چندناحیه‌ای',
    summary: 'پروتکل Link-State با الگوریتم Dijkstra SPF، تایمرهای Hello/Dead، انتخاب DR/BDR و ناحیه مرکزی Area 0.',
    content: `# ۲. معماری مسیریابی پویای OSPF

پروتکل OSPFv2 یک دیتابیس یکسان از وضعیت لینک‌ها (LSDB) در هر Area می‌سازد و کوتاه‌ترین مسیر بدون حلقه را بر اساس Cost محاسبه می‌کند.

### پیش‌شرط‌های همسایگی (Neighbor Adjacency)
۱. یکسان بودن **Area ID** (ناحیه Area 0 به‌عنوان ستون فقرات اجباری است).
۲. یکسان بودن تایمرهای **Hello (۱۰ ثانیه)** و **Dead (۴۰ ثانیه)** روی لینک‌های Broadcast.
۳. تطابق **Subnet Mask / MTU** و تنظیمات احراز هویت.
۴. یکتا بودن **Router ID** روی هر روتر.

> **نکته بین‌وِندوری:** OSPF ناحیه ۰ سیسکو با RouterOS میکروتیک در صورت تطابق MTU و تایمرها به‌طور کامل هم‌کارکرد است.`,
  },
  ccna_acl_nat: {
    title: '۳. لیست‌های ACL پیشرفته، NAT/PAT و کنترل محیطی',
    summary: 'فیلترینگ بسته‌ها با Wildcard Mask و ترجمه آدرس‌های داخلی با PAT Overload.',
    content: `# ۳. کنترل دسترسی با ACL و ترجمه آدرس NAT/PAT

لیست‌های کنترل دسترسی (ACL) ترافیک را از بالا به پایین بررسی می‌کنند و در انتهای هر لیست یک \`deny any\` مخفی وجود دارد.

### طراحی و محل اعمال قوانین
- **Extended ACL** (بررسی مبدا، مقصد، پروتکل و پورت) را تا حد امکان نزدیک به **مبدا** اعمال کنید تا ترافیک غیرمجاز زودتر حذف شود.
- **PAT (Overload)**: تمام هاست‌های شبکه داخلی (\`10.0.0.0/8\` یا \`192.168.0.0/16\`) را از طریق یک IP عمومی خروجی به اینترنت متصل می‌کند:
  \`ip nat inside source list 10 interface gi0/0 overload\`.`,
  },
  ccna_subnet_dhcp: {
    title: '۴. ساب‌نتینگ IPv4، CIDR و رله DHCP',
    summary: 'طراحی آدرس‌دهی VLSM، چرخه DORA و ارسال بسته‌های DHCP بین VLANهای مختلف.',
    content: `# ۴. ساب‌نتینگ CIDR و DHCP Relay

تکنیک VLSM مانع هدررفت آدرس‌های IP در لینک‌های نقطه-به-نقطه \`/30\` یا \`/31\` و شبکه‌های \`/24\` می‌شود.

### رله کردن DHCP بین VLANها
- روترها به‌طور پیش‌فرض بسته‌های برادکست \`DHCPDISCOVER\` را عبور نمی‌دهند.
- با دستور \`ip helper-address <DHCP_SERVER_IP>\` روی اینترفیس SVI، درخواست برادکست به‌صورت Unicast به سرور DHCP (ویندوز سرور یا میکروتیک) ارسال می‌شود.`,
  },
  mtcna_bridge_vlan: {
    title: '۱. بریج میکروتیک و فیلترینگ سخت‌افزاری VLAN',
    summary: 'سوئیچینگ لایه ۲ روی یک Bridge واحد با PVID، قوانین Trunk و قابلیت Hardware Offload.',
    content: `# ۱. مدیریت Bridge و VLAN Filtering در RouterOS

در نسخه‌های جدید میکروتیک تمام سوئیچینگ لایه ۲ در یک \`bridge\` با گزینه \`vlan-filtering=yes\` متمرکز می‌شود.

### تنظیم پورت Access و Trunk
- **پورت Access**: مقدار \`pvid=10\` و \`frame-types=admit-only-untagged-and-priority-tagged\` را در \`/interface bridge port\` ست کنید.
- **پورت Trunk**: در مسیر \`/interface bridge vlan\` اینترفیس بالادستی و خود bridge را به لیست \`tagged\` اضافه کنید.
- همیشه پیش از فعال کردن \`vlan-filtering=yes\` کلید **Safe Mode (Ctrl+X)** را فعال کنید تا در صورت قطع دسترسی، تنظیمات خودکار برگردد.`,
  },
  mtcna_firewall_nat: {
    title: '۲. زنجیره‌های فایروال Stateful و Masquerade NAT',
    summary: 'ردیابی اتصال (input/forward/output)، شتاب‌دهنده FastTrack و قوانین srcnat.',
    content: `# ۲. فایروال Stateful و NAT در میکروتیک

فایروال میکروتیک مبتنی بر موتور **Netfilter** هسته لینوکس است و وضعیت اتصال‌ها را ردیابی می‌کند.

### زنجیره‌های اصلی فایروال
- \`input\`: ترافیکی که مقصد آن **خود روتر** است (Winbox، SSH، DNS). همیشه \`established,related\` را مجاز و بقیه دسترسی‌های غیرمجاز از WAN را مسدود کنید.
- \`forward\`: ترافیکی که **از روتر عبور می‌کند** (بین LAN و اینترنت).
- \`srcnat (masquerade)\`: برای اینترنت‌های با IP پویا؛ در صورت داشتن IP استاتیک از \`action=src-nat\` استفاده کنید.`,
  },
  mtcna_routing_ospf: {
    title: '۳. روت استاتیک، Failover بازگشتی و OSPF',
    summary: 'اولویت Distance، بررسی اینترنت واقعی با Recursive Routing و قالب OSPF v7.',
    content: `# ۳. مسیریابی، Failover و OSPF در میکروتیک

میکروتیک ابتدا دقیق‌ترین پیشوند (Longest Prefix Match) و سپس کمترین **Distance** را انتخاب می‌کند (Connected=0، Static=1، OSPF=110).

### مسیر پشتیبان دو اینترنت (Recursive Failover)
- با تنظیم \`scope\` و \`target-scope\` به جای پینگ کردن مودم، یک آدرس اینترنتی مثل \`1.1.1.1\` را از طریق ISP1 بررسی کنید تا در صورت قطعی اینترنت واقعی سوئیچ انجام شود.
- در OSPF v7، یک instance و area (\`0.0.0.0\`) بسازید و از \`interface-template\` برای همسایگی با روترهای سیسکو یا لینوکس استفاده کنید.`,
  },
  mtcna_dhcp_vpn: {
    title: '۴. سرور DHCP، کش DNS و تانل VPN سایت‌به‌سایت',
    summary: 'توزیع IP با DHCP، رکوردهای DNS محلی و تانل‌های رمزنگاری‌شده WireGuard و IPsec.',
    content: `# ۴. سرویس DHCP، DNS و تانل‌های امن VPN

RouterOS دارای سرور DHCP، کش DNS و پشتیبانی سخت‌افزاری از WireGuard و IPsec است.

### نکته مهم یکپارچه‌سازی با ویندوز سرور
- اگر شبکه داخلی دارای **Active Directory** است، در تنظیمات DHCP میکروتیک گزینه \`dns-server\` را به آدرس **Domain Controller (MCSA)** اشاره دهید نه خود روتر؛ در غیر این صورت رکوردهای SRV پیدا نمی‌شوند و عضویت در دامنه با خطا مواجه می‌شود.`,
  },
  mcsa_ad_kerberos: {
    title: '۱. اکتیو دایرکتوری DS، نقش‌های FSMO و Kerberos',
    summary: 'ساختار Forest/Domain، پنج نقش FSMO، همگام‌سازی SYSVOL و احراز هویت بلیت Kerberos.',
    content: `# ۱. ساختار اکتیو دایرکتوری و احراز هویت Kerberos

سرویس AD DS آبجکت‌های شبکه را در \`NTDS.dit\` ذخیره می‌کند و از طریق **Kerberos v5** (پورت ۸۸) و **LDAP** (۳۸۹/۶۳۶) احراز هویت را انجام می‌دهد.

### پنج نقش حیاتی FSMO
- **در سطح Forest**: نقش‌های Schema Master و Domain Naming Master.
- **در سطح Domain**: نقش‌های PDC Emulator (همگام‌سازی ساعت و رمزها)، RID Master و Infrastructure Master.

> **قانون همگام‌سازی زمان:** پروتکل Kerberos حداکثر **۵ دقیقه اختلاف ساعت** را تحمل می‌کند؛ ساعت تمام دامین‌کنترلرها، سوئیچ‌های سیسکو و کلاینت‌های لینوکس باید با NTP یکسان باشد.`,
  },
  mcsa_dns_dhcp: {
    title: '۲. DNS یکپارچه با AD، رکوردهای SRV و DHCP Failover',
    summary: 'به‌روزرسانی پویای DNS، کشف سرویس با _ldap._tcp و افزونگی DHCP بین دو سرور.',
    content: `# ۲. DNS یکپارچه با Active Directory و DHCP Failover

اکتیو دایرکتوری برای یافتن دامین‌کنترلرها کاملاً به رکوردهای **DNS SRV** (\`_ldap._tcp\` و \`_kerberos._tcp\`) وابسته است.

### الگوی دسترسی‌پذیری بالا
- زون‌های DNS را به‌صورت **Active Directory-Integrated** ذخیره کنید تا بین سرورها به‌شکل چندطرفه همگام شوند.
- قابلیت **DHCP Failover** را (به صورت Load Balance یا Hot Standby) بین دو سرور فعال کنید و روی گیت‌وی VLANها دستور \`ip helper-address\` را تنظیم نمایید.`,
  },
  mcsa_gpo_winrm: {
    title: '۳. گروه پالیسی (GPO)، امن‌سازی سرور و WinRM',
    summary: 'ترتیب اعمال LSDOU، تنظیمات امنیتی فایروال ویدوز و مدیریت از راه دور PowerShell.',
    content: `# ۳. Group Policy (GPO) و مدیریت از راه دور

سیاست‌های GPO به ترتیب **LSDOU** اعمال می‌شوند: Local ← Site ← Domain ← Organizational Unit (مگر گزینه Enforced فعال باشد).

### مدیریت از راه دور و امنیت
- سرویس **WinRM** (پورت ۵۹۸۵/۵۹۸۶) امکان اجرای دستورات PowerShell از راه دور روی سرورهای Core بدون نیاز به RDP را فراهم می‌کند.
- قوانین فایروال ویندوز را در کنار ACLهای محیطی سیسکو و میکروتیک ترکیب کنید.`,
  },
  mcsa_storage_ntfs: {
    title: '۴. فضای ذخیره‌سازی Storage Spaces، دسترسی NTFS و SMB',
    summary: 'محاسبه دسترسی نهایی (اشتراک Share و NTFS)، استخرهای دیسک و Shadow Copies.',
    content: `# ۴. مجوزهای NTFS و مدیریت فضای ذخیره‌سازی

در دسترسی به فایل‌های شبکه از طریق SMB، ویندوز مجوز **Share** و **NTFS ACL** را جداگانه بررسی کرده و **محدودترین حالت** را اعمال می‌کند.

### بهترین روش پیاده‌سازی (AGDLP)
- دسترسی Share را روی Full Control برای Authenticated Users بگذارید و کنترل دقیق را روی سطح **NTFS** با مدل **AGDLP** انجام دهید.`,
  },
  linux_kernel: {
    title: '۱. کرنل لینوکس، ماژول‌های پویا (LKM) و Sysctl',
    summary: 'معماری کرنل یکپارچه، مدیریت وابستگی ماژول‌ها با lsmod/modprobe و تنظیمات زمان اجرا.',
    content: `# ۱. کرنل لینوکس و ماژول‌های سخت‌افزاری

کرنل لینوکس یک هسته Monolithic با قابلیت بارگذاری پویای ماژول‌ها (**LKM**) است.

### دستورات کلیدی مدیریت کرنل
- \`uname -r\` : نمایش نسخه کرنل فعال.
- \`lsmod\` / \`modprobe <mod>\` : مشاهده یا بارگذاری درایورها و ماژول‌ها.
- \`sysctl -w net.ipv4.ip_forward=1\` : تبدیل لینوکس به روتر (همان مکانیزمی که RouterOS میکروتیک از آن استفاده می‌کند!).`,
  },
  linux_storage: {
    title: '۲. ذخیره‌سازی LVM، RAID و مانت دائمی در Fstab',
    summary: 'ساختار PV -> VG -> LV، سیستم‌فایل‌های ext4/XFS و مانت امن با UUID.',
    content: `# ۲. مدیریت دیسک، LVM و فایل‌سیستم لینوکس

مدیر حجم منطقی (**LVM**) فضای ذخیره‌سازی را در سه لایه **PV ← VG ← LV** انتزاع‌سازی می‌کند.

### فایل‌سیستم‌ها و فایل fstab
- فرمت **ext4** امکان افزایش و کاهش حجم را دارد؛ **XFS** برای ورودی/خروجی پرحجم عالی است اما کوچک نمی‌شود.
- همیشه پارتیشن‌ها را در \`/etc/fstab\` بر اساس **UUID** مانت کنید تا با جابه‌جایی نام دیسک سیستم دچار خطای بوت نشود.`,
  },
  linux_systemd: {
    title: '۳. سرویس‌دهنده Systemd، لاگ‌ها و اتصال به Active Directory',
    summary: 'فرآیند PID 1، بررسی لاگ با journalctl و عضویت لینوکس در دامین ویندوز با SSSD/Kerberos.',
    content: `# ۳. Systemd، مانیتورینگ لاگ و اتصال به دامین

سرویس \`systemd\` با \`PID 1\` راه‌اندازی موازی سرویس‌ها، تایمرها و کنترل منابع را بر عهده دارد.

### پل ارتباطی لینوکس و ویندوز سرور
- سرورهای لینوکس با ابزارهای \`realmd\` و \`sssd\` به دامین **MCSA Active Directory** متصل می‌شوند و از طریق بلیت‌های **Kerberos** احراز هویت می‌کنند.
- بررسی خطای سرویس‌ها: \`systemctl status <unit>\` و \`journalctl -xeu <unit>\`.`,
  },
  linux_netfilter: {
    title: '۴. فایروال Netfilter/iptables، VLANها و امن‌سازی SSH',
    summary: 'فیلترینگ بسته‌ها در کرنل لینوکس، اینترفیس VLAN با iproute2، بررسی SUID و کلید SSH.',
    content: `# ۴. فایروال Netfilter، شبکه و امنیت دسترسی در لینوکس

موتور **Netfilter** (\`iptables\` / \`nftables\`) زیربنای فایروال لینوکس و همچنین فایروال RouterOS میکروتیک است.

### نکات کلیدی
- دستور \`ip link add link eth0 name eth0.10 type vlan id 10\` یک ساب‌اینترفیس تگ‌دار **802.1Q** سازگار با ترانک سیسکو می‌سازد.
- ورود رمزعبوری SSH را غیرفعال کرده و تنها از کلید Ed25519 استفاده کنید و مجوزهای **SUID (4000)** را پایش نمایید.`,
  },
  misc_quick_ops: {
    title: '۱. چک‌لیست عیب‌یابی سریع شبکه و سیستم‌ها',
    summary: 'مسیر گام‌به‌گام بررسی قطعی از لایه فیزیکی تا DNS، فایروال و ساعت سیستم.',
    content: `# ۱. چک‌لیست طلایی عیب‌یابی سریع

هر زمان سرویس یا ارتباطی در شبکه قطع شد، به این ترتیب بررسی کنید:
1. **لایه ۱ و ۲**: وضعیت لینک (\`show interfaces status\`) و تگ VLAN روی ترانک.
2. **لایه ۳ و گیت‌وی**: تست پینگ گیت‌وی و بررسی جدول مسیر (\`show ip route\` یا \`/ip route print\`).
3. **DNS و پورت‌ها**: تست \`nslookup\` / \`Resolve-DnsName\` و بررسی مسدود نبودن پورت در ACL یا فایروال.
4. **اختلاف ساعت (NTP)**: بررسی \`klist\` و تاریخ سیستم در سرویس‌های Kerberos و VPN.`,
  },
  misc_special_notes: {
    title: '۲. نکات خاص، ایده‌ها و یادداشت‌های آزاد من',
    summary: 'بخش آزاد برای نوشتن نکات پراکنده، لینک‌های مهم، ترفندهای شخصی و یادداشت‌های روزانه.',
    content: `# ۲. دفترچه یادداشت‌های متفرقه و خاص

این بخش برای مطالبی است که در هیچ دوره خاصی نمی‌گنجند یا می‌خواهید سریع به آن‌ها دسترسی داشته باشید:
- می‌توانید هر زمان روی **+ افزودن موضوع جدید** بزنید و یادداشت‌های شخصی خود را اینجا ذخیره کنید.
- تمام یادداشت‌های این بخش در **جستجوی سراسری** بالا فوراً پیدا می‌شوند و در صورت نیاز می‌توانید آن را هم زیر قفل کمد قرار دهید.`,
  },
};

export const SEED_PINS_FA: Record<string, PinTranslation> = {
  pin_ccna_vlan: {
    title: 'ترانک 802.1Q و حفاظت Root Guard',
    subtitle: 'CCNA · سوئیچینگ لایه ۲',
  },
  pin_ccna_ospf: {
    title: 'ناحیه ۰ در OSPF و تایمرهای Hello/Dead',
    subtitle: 'CCNA · مسیریابی پویا',
  },
  pin_mtcna_bridge: {
    title: 'فیلترینگ VLAN روی Bridge میکروتیک',
    subtitle: 'MTCNA · حالت امن و PVID',
  },
  pin_mtcna_ospf: {
    title: 'Failover بازگشتی و OSPF نسخه ۷',
    subtitle: 'MTCNA · مسیریابی و Distance',
  },
  pin_mtcna_fw: {
    title: 'زنجیره Stateful و شتاب‌دهنده FastTrack',
    subtitle: 'MTCNA · مقایسه Input و Forward',
  },
  pin_ccna_acl: {
    title: 'لیست‌های Extended ACL و PAT Overload',
    subtitle: 'CCNA · ترجمه آدرس محیطی',
  },
  pin_mcsa_ad: {
    title: 'نقش‌های FSMO اکتیو دایرکتوری و Kerberos',
    subtitle: 'MCSA · هسته مدیریت هویت',
  },
  pin_mcsa_dns: {
    title: 'رکوردهای SRV در DNS و DHCP Failover',
    subtitle: 'MCSA · نام‌گذاری و آدرس‌دهی',
  },
  pin_linux_systemd: {
    title: 'فرآیند Systemd و اتصال SSSD به دامین',
    subtitle: 'LINUX+ · سرویس‌ها و Realmd',
  },
  pin_linux_netfilter: {
    title: 'فایروال Netfilter و بیت‌های امنیتی SUID',
    subtitle: 'LINUX+ · فیلترینگ هسته',
  },
};

export const SEED_CABINET_FA: Record<string, CabinetTranslation> = {
  cab_cred_ssh: {
    title: 'اثرانگشت کلید SSH Ed25519 سرور Bastion',
    content: 'SHA256:k9mP4xV8q2Lz0nR7wT1yB6cF3dH5jN8aE2sU9gW4vM0\nپورت: 2222 (فقط با کلید عمومی - AllowUsers netops)\nحساب اضطراری: fbc-admin (نیازمند توکن سخت‌افزاری)',
  },
  cab_cred_wireguard: {
    title: 'کلید پیش‌مشترک تانل WireGuard شعبه و دفتر مرکزی',
    content: 'اتصال: HQ-CCR2004 <-> Branch-RB5009\nآدرس مقصد: 198.51.100.14:51820\nشبکه‌های مجاز: 10.10.0.0/16, 172.16.40.0/24\nKeepalive: 25s | MTU: 1420',
  },
  cab_topo_vlan: {
    title: 'ماتریس تخصیص ساب‌نت و VLAN ساختمان مرکزی',
    content: 'VLAN 10 (CORP_DATA): 10.10.10.0/24 — گیت‌وی .1\nVLAN 20 (SERVERS_AD): 10.10.20.0/24 — گیت‌وی .1 (DC01=.5, DC02=.6)\nVLAN 30 (LINUX_LAB): 10.10.30.0/24 — گیت‌وی .1\nVLAN 99 (NATIVE_MGMT): 10.10.99.0/24 — ترانک مدیریت',
  },
  cab_cfg_ospf: {
    title: 'قالب آماده هم‌کارکرد OSPF Area 0 بین سیسکو و میکروتیک',
    content: 'Cisco IOS:\nrouter ospf 1\n router-id 1.1.1.1\n network 10.0.13.0 0.0.0.3 area 0\n\nMikroTik RouterOS v7:\n/routing ospf instance add name=default router-id=2.2.2.2\n/routing ospf area add name=backbone area-id=0.0.0.0 instance=default\n/routing ospf interface-template add area=backbone networks=10.0.13.0/30',
  },
  cab_cls_audit: {
    title: 'گزارش خطای Kerberos و اختلاف ساعت NTP در دامین',
    content: 'رخداد #312: نودهای لینوکس SSSD پس از ۶ دقیقه اختلاف ساعت در تمدید بلیت Kerberos خطا دادند.\nراه‌حل: تنظیم تمام تجهیزات سیسکو، میکروتیک، لینوکس و ویندوز سرور روی سرور NTP داخلی (10.10.20.5) و بررسی با klist و chronyc tracking.',
  },
};

export const SEED_TASKS_FA: Record<string, string> = {
  task_switch_user: 'مرور دستورات ساخت یوزر و SSH روی سوئیچ سیسکو',
  task_ospf_timers: 'تست همسایگی OSPF Area 0 بین سیسکو و میکروتیک',
  task_ad_ntp: 'بررسی همگام‌سازی ساعت NTP برای Kerberos و SSSD',
  task_cabinet_lock: 'تنظیم رمز عبور برای قفل کردن کمد پرونده‌های محرمانه',
};

const SEED_CHAPTER_MAP = new Map<string, NoteChapter>(
  MIND_PLACE_SEED.books.flatMap((b) => b.chapters.map((c) => [c.id, c] as const))
);
const SEED_BOOK_MAP = new Map<string, CourseBook>(
  MIND_PLACE_SEED.books.map((b) => [b.id, b] as const)
);
const SEED_PIN_MAP = new Map<string, BoardPin>(
  MIND_PLACE_SEED.pins.map((p) => [p.id, p] as const)
);
const SEED_CABINET_MAP = new Map<string, CabinetRecord>(
  MIND_PLACE_SEED.cabinetRecords.map((r) => [r.id, r] as const)
);
const SEED_TASK_MAP = new Map<string, BoardTask>(
  MIND_PLACE_SEED.tasks.map((tsk) => [tsk.id, tsk] as const)
);

export function localizeChapter(chapter: NoteChapter, lang: AppLang): NoteChapter {
  if (lang === 'en') return chapter;
  const tr = SEED_CHAPTERS_FA[chapter.id];
  if (!tr) return chapter;
  const seed = SEED_CHAPTER_MAP.get(chapter.id);
  const untouched =
    !seed || (chapter.title === seed.title && chapter.content === seed.content);
  if (!untouched) return chapter;
  return {
    ...chapter,
    title: tr.title,
    summary: tr.summary,
    content: tr.content,
  };
}

export function localizeBook(book: CourseBook, lang: AppLang): CourseBook {
  if (lang === 'en') return book;
  const tr = SEED_BOOKS_FA[book.id];
  const seed = SEED_BOOK_MAP.get(book.id);
  const titleUntouched = !seed || book.title === seed.title;
  const descUntouched = !seed || book.description === seed.description;
  return {
    ...book,
    title: tr && titleUntouched ? tr.title : book.title,
    description: tr && descUntouched ? tr.description : book.description,
    category: translateCategory(book.category, lang),
    chapters: book.chapters.map((c) => localizeChapter(c, lang)),
  };
}

export function localizePin(pin: BoardPin, lang: AppLang): BoardPin {
  if (lang === 'en') return pin;
  const tr = SEED_PINS_FA[pin.id];
  if (!tr) return pin;
  const seed = SEED_PIN_MAP.get(pin.id);
  if (seed && pin.title !== seed.title) return pin;
  return {
    ...pin,
    title: tr.title,
    subtitle: tr.subtitle,
  };
}

export function localizeCabinetRecord(rec: CabinetRecord, lang: AppLang): CabinetRecord {
  if (lang === 'en') return rec;
  const tr = SEED_CABINET_FA[rec.id];
  if (!tr) return rec;
  const seed = SEED_CABINET_MAP.get(rec.id);
  if (seed && (rec.title !== seed.title || rec.content !== seed.content)) return rec;
  return {
    ...rec,
    title: tr.title,
    content: tr.content,
  };
}

export function localizeTask(task: BoardTask, lang: AppLang): BoardTask {
  if (lang === 'en') return task;
  const tr = SEED_TASKS_FA[task.id];
  if (!tr) return task;
  const seed = SEED_TASK_MAP.get(task.id);
  if (seed && task.title !== seed.title) return task;
  return {
    ...task,
    title: tr,
  };
}
