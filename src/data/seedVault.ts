import type { MindPlaceVault } from '../types/mindplace';

export const MIND_PLACE_SEED: MindPlaceVault = {
  version: 2,
  books: [
    {
      id: 'book_ccna',
      courseCode: 'CCNA',
      title: 'CCNA 200-301 // ENTERPRISE NETWORKING',
      category: 'NETWORKING & ROUTING',
      color: '#1c3d5a',
      description: 'Cisco Enterprise Layer 2 switching, OSPF routing, ACLs, NAT, and IPv4/IPv6 addressing architecture.',
      chapters: [
        {
          id: 'ccna_vlan_stp',
          title: '1. VLANs, 802.1Q Trunking & Rapid-PVST+',
          summary: 'Segmenting broadcast domains across Catalyst switches with 802.1Q tags and loop-free STP convergence.',
          tags: ['vlan', '802.1q', 'trunking', 'stp', 'switching', 'broadcast-domain'],
          commands: ['show vlan brief', 'show interfaces trunk', 'show spanning-tree'],
          terminalDemo: 'show vlan brief',
          updatedAt: '2025-02-10T10:00:00Z',
          content: `# 1. VLANs, 802.1Q Trunking & Rapid-PVST+

Virtual LANs isolate Layer 2 broadcast domains on a shared physical switch fabric.

### Core Configuration Pattern
- \`vlan 10\` / \`name CORP_DATA\` : Create VLAN in the local VLAN database.
- \`switchport mode access\` / \`switchport access vlan 10\` : Assign untagged edge ports.
- \`switchport mode trunk\` / \`switchport trunk allowed vlan 10,20,99\` : Tag frames using IEEE **802.1Q** (4-byte header).

### Spanning Tree Protection
- Use **Root Guard** and **BPDU Guard** (\`spanning-tree bpduguard enable\`) on access ports so rogue switches cannot hijack the root bridge.
- Keep **Native VLAN** consistent across both trunk ends (never leave it on VLAN 1 in production).`,
        },
        {
          id: 'ccna_ospf',
          title: '2. OSPF Single & Multi-Area Routing',
          summary: 'Link-state routing protocol using Dijkstra SPF, Hello/Dead timers, DR/BDR election, and Area 0 backbone.',
          tags: ['ospf', 'routing', 'lsa', 'cidr', 'subnetting', 'dynamic-routing'],
          commands: ['show ip ospf neighbor', 'show ip route ospf', 'show ip ospf interface brief'],
          terminalDemo: 'show ip ospf neighbor',
          updatedAt: '2025-02-11T11:30:00Z',
          content: `# 2. OSPF Dynamic Routing Architecture

Open Shortest Path First (OSPFv2) builds an identical Link-State Database (LSDB) per area and calculates loop-free shortest paths via cost (\`Reference Bandwidth / Interface Bandwidth\`).

### Neighbor Adjacency Requirements
1. Matching **Area ID** (Area 0 is mandatory backbone).
2. Matching **Hello (10s)** and **Dead (40s)** timers on broadcast links.
3. Matching **Subnet Mask / MTU** and authentication parameters.
4. Unique **Router ID** (highest loopback IP or explicit \`router-id\`).

> **Cross-Vendor Note:** Cisco OSPF Area 0 and wildcard masks interoperate directly with MikroTik RouterOS OSPF instances when MTU and timers align.`,
        },
        {
          id: 'ccna_acl_nat',
          title: '3. Extended ACLs, NAT/PAT & Perimeter Control',
          summary: 'Stateless packet filtering with wildcard masks plus PAT overload translating RFC 1918 subnets.',
          tags: ['acl', 'firewall', 'nat', 'pat', 'security', 'filtering'],
          commands: ['show access-lists', 'show ip nat translations', 'show ip nat statistics'],
          terminalDemo: 'show ip nat translations',
          updatedAt: '2025-02-12T14:20:00Z',
          content: `# 3. ACLs & NAT/PAT Perimeter Translation

Access Control Lists inspect traffic top-down with an implicit \`deny any\` at the end.

### Placement & Rule Design
- Place **Extended ACLs** (filtering source, destination, protocol, and port) closest to the **source** to drop unwanted packets early.
- **PAT (Overload)**: Maps many internal RFC 1918 hosts (\`10.0.0.0/8\`, \`192.168.0.0/16\`) onto one public egress IP using unique TCP/UDP source ports:
  \`ip nat inside source list 10 interface gi0/0 overload\`.`,
        },
        {
          id: 'ccna_subnet_dhcp',
          title: '4. IPv4 Subnetting, CIDR & DHCP Relay',
          summary: 'VLSM address planning, DORA lease lifecycle, and forwarding DHCP broadcasts across routed hops.',
          tags: ['subnetting', 'cidr', 'dhcp', 'dns', 'routing', 'ipv4'],
          commands: ['show ip dhcp binding', 'show ip interface brief', 'ip helper-address 10.10.20.5'],
          terminalDemo: 'show ip dhcp binding',
          updatedAt: '2025-02-13T09:15:00Z',
          content: `# 4. CIDR Subnetting & DHCP Relay

Variable Length Subnet Masking (VLSM) prevents wasted IP space across point-to-point \`/30\` or \`/31\` links and departmental \`/24\` or \`/23\` VLANs.

### Cross-VLAN DHCP Relay
- Routers drop Layer 2 broadcast \`DHCPDISCOVER\` frames by default.
- Configure \`ip helper-address <DHCP_SERVER_IP>\` on the SVI or subinterface so the router converts broadcasts into unicast packets toward Windows Server or MikroTik DHCP pools.`,
        },
      ],
    },
    {
      id: 'book_mtcna',
      courseCode: 'MTCNA',
      title: 'MIKROTIK MTCNA // ROUTEROS OPERATIONS',
      category: 'NETWORKING & ROUTING',
      color: '#782323',
      description: 'MikroTik RouterOS v7 administration: Bridge VLAN filtering, Stateful Firewall, NAT, OSPF, DHCP, and queues.',
      chapters: [
        {
          id: 'mtcna_bridge_vlan',
          title: '1. RouterOS Bridge & Hardware VLAN Filtering',
          summary: 'Single-bridge VLAN-aware switching with PVID tagging, trunk egress rules, and L2 hardware offload.',
          tags: ['vlan', '802.1q', 'bridge', 'trunking', 'switching', 'routeros'],
          commands: ['/interface bridge print', '/interface bridge vlan print', '/interface bridge port print'],
          terminalDemo: '/interface bridge vlan print',
          updatedAt: '2025-02-14T10:00:00Z',
          content: `# 1. RouterOS Bridge & VLAN Filtering

Modern RouterOS consolidates Layer 2 switching into a single VLAN-aware \`bridge\` with \`vlan-filtering=yes\`.

### Trunk & Access Port Mapping
- **Access Port**: Set \`pvid=10\` and \`frame-types=admit-only-untagged-and-priority-tagged\` on \`/interface bridge port\`.
- **Trunk Port**: Add \`tagged=ether1,bridge1\` under \`/interface bridge vlan\` for 802.1Q trunking toward Cisco Catalyst switches.
- Always enable **Safe Mode** (\`Ctrl+X\`) before toggling \`vlan-filtering=yes\` so a misconfiguration rolls back automatically.`,
        },
        {
          id: 'mtcna_firewall_nat',
          title: '2. Stateful Firewall Chains & Masquerade NAT',
          summary: 'Connection tracking (input/forward/output), FastTrack acceleration, and srcnat masquerade rules.',
          tags: ['firewall', 'nat', 'security', 'filtering', 'routeros', 'packet-flow'],
          commands: ['/ip firewall filter print', '/ip firewall nat print', '/ip firewall connection print'],
          terminalDemo: '/ip firewall filter print',
          updatedAt: '2025-02-15T12:15:00Z',
          content: `# 2. MikroTik Stateful Firewall & NAT

RouterOS firewall uses **Netfilter connection tracking** (the same Linux kernel subsystem behind \`iptables\`/\`nftables\`).

### Essential Filter Chains
- \`input\`: Traffic destined **to the router itself** (Winbox, SSH, DNS). Always accept \`established,related\`, allow trusted LAN management, and drop all else.
- \`forward\`: Traffic passing **through the router** between LAN and WAN.
- \`srcnat (masquerade)\`: Dynamic outbound PAT on WAN interfaces with changing public IPs; prefer \`action=src-nat\` for static public IPs.`,
        },
        {
          id: 'mtcna_routing_ospf',
          title: '3. Static Routes, Recursive Failover & OSPF',
          summary: 'Administrative distance, check-gateway=ping failover, and RouterOS OSPF interface-templates.',
          tags: ['routing', 'ospf', 'failover', 'dynamic-routing', 'cidr', 'routeros'],
          commands: ['/ip route print', '/routing ospf neighbor print', '/routing ospf interface-template print'],
          terminalDemo: '/ip route print',
          updatedAt: '2025-02-16T08:40:00Z',
          content: `# 3. Routing, Failover & OSPF in RouterOS

RouterOS selects the most specific prefix first (longest prefix match), then lowest **Distance** (Connected=0, Static=1, OSPF=110).

### Dual-WAN Recursive Routing
- Use \`scope\` and \`target-scope\` to ping an upstream internet canary IP (\`1.1.1.1\`) through ISP1 rather than only checking the local ISP modem gateway.
- In OSPF v7, define an instance (\`router-id\`), area (\`0.0.0.0\`), and \`interface-template\` matching your Cisco or Linux FRR peers.`,
        },
        {
          id: 'mtcna_dhcp_vpn',
          title: '4. DHCP Server, DNS Cache & Site-to-Site VPN',
          summary: 'DHCP pools/leases, local DNS static records, and L2TP/IPsec or WireGuard encrypted tunnels.',
          tags: ['dhcp', 'dns', 'vpn', 'ipsec', 'subnetting', 'routeros'],
          commands: ['/ip dhcp-server lease print', '/ip dns print', '/interface wireguard print'],
          terminalDemo: '/ip dhcp-server lease print',
          updatedAt: '2025-02-17T16:10:00Z',
          content: `# 4. DHCP, DNS Resolver & Encrypted Tunnels

RouterOS includes a built-in DHCP server, caching DNS resolver, and hardware-accelerated WireGuard/IPsec VPN support.

### Enterprise Integration Tip
- When serving a **Windows Active Directory** LAN behind a MikroTik router, point DHCP \`dns-server\` options to your **MCSA Domain Controllers** rather than the router itself—otherwise AD domain joins and GPO lookup SRV records fail!`,
        },
      ],
    },
    {
      id: 'book_mcsa',
      courseCode: 'MCSA',
      title: 'MICROSOFT MCSA // WINDOWS SERVER CORE',
      category: 'SYSTEMS & IDENTITY',
      color: '#593b21',
      description: 'Windows Server Active Directory DS, Kerberos, DNS/DHCP integration, Group Policy (GPO), and storage permissions.',
      chapters: [
        {
          id: 'mcsa_ad_kerberos',
          title: '1. Active Directory DS, FSMO Roles & Kerberos',
          summary: 'Forest/domain hierarchy, five FSMO roles, SYSVOL replication, and Kerberos ticket-granting authentication.',
          tags: ['active-directory', 'kerberos', 'ldap', 'identity', 'security', 'authentication'],
          commands: ['dcdiag /v', 'netdom query fsmo', 'klist'],
          terminalDemo: 'dcdiag /v',
          updatedAt: '2025-02-18T09:00:00Z',
          content: `# 1. Active Directory DS & Kerberos Architecture

Active Directory Domain Services (AD DS) stores directory objects in \`NTDS.dit\` and authenticates identities via **Kerberos v5** (UDP/TCP 88) and **LDAP** (389/636).

### Five FSMO Roles
- **Forest-wide**: Schema Master, Domain Naming Master.
- **Domain-wide**: PDC Emulator (time sync & password updates), RID Master, Infrastructure Master.

> **Time Sync Rule:** Kerberos allows a maximum **5-minute clock skew**; always keep NTP synchronized across Domain Controllers, Cisco switches, and Linux/SSSD clients.`,
        },
        {
          id: 'mcsa_dns_dhcp',
          title: '2. AD-Integrated DNS, SRV Records & DHCP',
          summary: 'Dynamic DNS updates, _ldap._tcp SRV discovery records, and DHCP failover scopes.',
          tags: ['dns', 'dhcp', 'active-directory', 'subnetting', 'ipv4'],
          commands: ['Resolve-DnsName _ldap._tcp.dc._msdcs.corp.local -Type SRV', 'Get-DhcpServerv4Scope'],
          terminalDemo: 'Resolve-DnsName',
          updatedAt: '2025-02-19T13:45:00Z',
          content: `# 2. AD-Integrated DNS & DHCP Failover

AD DS relies completely on **DNS SRV records** (\`_ldap._tcp\`, \`_kerberos._tcp\`) for clients to locate Domain Controllers.

### High Availability Pattern
- Store DNS zones as **Active Directory-Integrated** so updates replicate multi-master via AD instead of single-primary zone transfers.
- Configure **DHCP Failover** (Load Balance 50/50 or Hot Standby) across two servers and configure \`ip helper-address\` on your CCNA/MTCNA VLAN gateways.`,
        },
        {
          id: 'mcsa_gpo_winrm',
          title: '3. Group Policy (GPO), Hardening & WinRM',
          summary: 'LSDOU precedence, security baselines, Windows Defender Firewall, and PowerShell Remoting over WinRM.',
          tags: ['gpo', 'firewall', 'security', 'ssh', 'winrm', 'active-directory'],
          commands: ['gpresult /r', 'gpupdate /force', 'Test-WSMan localhost'],
          terminalDemo: 'gpresult /r',
          updatedAt: '2025-02-20T15:20:00Z',
          content: `# 3. Group Policy & Server Hardening

Group Policy applies settings in **LSDOU** order: Local -> Site -> Domain -> Organizational Unit (later wins unless *Enforced*).

### Remote Management & Firewall
- **WinRM** (HTTP 5985 / HTTPS 5986) enables PowerShell Remoting across Server Core nodes without RDP overhead.
- Pair GPO firewall baselines with perimeter ACLs on CCNA/MTCNA gateways for defense-in-depth.`,
        },
        {
          id: 'mcsa_storage_ntfs',
          title: '4. Storage Spaces, NTFS & SMB Share Security',
          summary: 'Effective access calculation (Share + NTFS intersection), Storage Pools, and Shadow Copies.',
          tags: ['storage', 'permissions', 'ntfs', 'smb', 'raid'],
          commands: ['Get-SmbShare', 'icacls C:\\Shares\\Finance', 'Get-VirtualDisk'],
          terminalDemo: 'Get-SmbShare',
          updatedAt: '2025-02-21T11:10:00Z',
          content: `# 4. NTFS Permissions & Storage Architecture

When accessing files over the network via SMB, Windows evaluates **Share permissions** and **NTFS ACLs** independently—the **most restrictive** combination wins.

### Best Practice
- Set SMB Share permissions to *Authenticated Users = Full Control* (or Change) and enforce granular RBAC through **AGDLP** groups on NTFS permissions.`,
        },
      ],
    },
    {
      id: 'book_linux_plus',
      courseCode: 'LINUX+',
      title: 'COMPTIA LINUX+ [XK0-005] // SYSTEMS & KERNEL',
      category: 'LINUX & SECURITY',
      color: '#1f4d2b',
      description: 'Enterprise Linux kernel tuning, LVM storage, systemd services, POSIX/SUID security, and Netfilter networking.',
      chapters: [
        {
          id: 'linux_kernel',
          title: '1. Linux Kernel, Loadable Modules & Sysctl',
          summary: 'Monolithic kernel architecture, lsmod/modprobe dependency handling, and runtime /proc tuning.',
          tags: ['kernel', 'sysctl', 'linux', 'hardware', 'routing'],
          commands: ['uname -r', 'lsmod', 'sysctl net.ipv4.ip_forward'],
          terminalDemo: 'uname -r',
          updatedAt: '2025-02-22T09:00:00Z',
          content: `# 1. Linux Kernel & Hardware Modules

The Linux kernel is a monolithic core with dynamic **Loadable Kernel Modules (LKMs)**.

### Key Kernel Management Commands
- \`uname -r\` : Print active kernel release.
- \`lsmod\` / \`modprobe <mod>\` : Inspect or insert modules with automatic dependency resolution.
- \`sysctl -w net.ipv4.ip_forward=1\` : Turn a Linux host into an IPv4 router/gateway (underlying mechanism used by MikroTik RouterOS!).`,
        },
        {
          id: 'linux_storage',
          title: '2. Storage, LVM, RAID & Persistent Fstab',
          summary: 'Physical Volumes, Volume Groups, Logical Volumes, XFS/ext4 filesystems, and UUID mounting.',
          tags: ['storage', 'lvm', 'raid', 'filesystem', 'permissions'],
          commands: ['lsblk -f', 'lvs', 'cat /etc/fstab'],
          terminalDemo: 'ls -la /etc/fstab',
          updatedAt: '2025-02-22T12:30:00Z',
          content: `# 2. Storage, LVM & Filesystem Hierarchy

Logical Volume Manager (LVM) decouples filesystems from raw disk geometry via **PV -> VG -> LV**.

### Filesystems & Mounts
- **ext4** supports online grow and offline shrink; **XFS** excels at parallel large-file I/O but cannot be shrunk.
- Always mount by **UUID** in \`/etc/fstab\` so device enumeration changes (\`/dev/sda\` vs \`/dev/nvme0n1\`) never break boot.`,
        },
        {
          id: 'linux_systemd',
          title: '3. Systemd, Daemons, DNS & AD/SSSD Join',
          summary: 'PID 1 unit graph, journalctl log analysis, systemd-resolved DNS, and SSSD Kerberos/AD realm integration.',
          tags: ['systemd', 'dns', 'kerberos', 'ldap', 'active-directory', 'ssh'],
          commands: ['systemctl status sshd', 'journalctl -u sshd -n 20', 'realm list'],
          terminalDemo: 'systemctl status sshd',
          updatedAt: '2025-02-23T14:00:00Z',
          content: `# 3. Systemd, Logging & Identity Integration

Systemd runs as \`PID 1\`, managing parallel service startup, cgroups, timers, and socket activation.

### Cross-Platform Enterprise Bridge
- Linux servers join **MCSA Active Directory** domains using \`realmd\` and \`sssd\`, authenticating via **Kerberos** tickets and **LDAP** identity lookups over **AD DNS**.
- Inspect daemon failures with \`systemctl status <unit>\` and \`journalctl -xeu <unit>\`.`,
        },
        {
          id: 'linux_netfilter',
          title: '4. Netfilter/iptables, VLANs & SSH Hardening',
          summary: 'Linux packet filtering chains, iproute2 VLAN interfaces, SUID auditing, and key-based OpenSSH.',
          tags: ['firewall', 'nat', 'vlan', 'ssh', 'permissions', 'security'],
          commands: ['iptables -L -n -v', 'ip addr show', 'ls -ld /tmp'],
          terminalDemo: 'iptables -L -n -v',
          updatedAt: '2025-02-24T17:15:00Z',
          content: `# 4. Netfilter Firewall, Networking & DAC Security

Linux **Netfilter** (\`iptables\` / \`nftables\`) powers packet filtering and NAT masquerading—the exact kernel foundation beneath MikroTik RouterOS firewall chains.

### Key Practices
- \`ip link add link eth0 name eth0.10 type vlan id 10\` creates **802.1Q** tagged subinterfaces compatible with CCNA trunks.
- Enforce key-only \`sshd\` authentication and audit **SUID** (\`4000\`), **SGID** (\`2000\`), and **Sticky Bit** (\`1000\` on \`/tmp\`).`,
        },
      ],
    },
    {
      id: 'book_misc',
      courseCode: 'MISC',
      title: 'MISCELLANEOUS NOTES // SPECIAL FIELD PAD',
      category: 'MISCELLANEOUS NOTES',
      color: '#442a59',
      description: 'Dedicated notebook for special personal notes, emergency checklists, and cross-topic tips outside regular courses.',
      chapters: [
        {
          id: 'misc_quick_ops',
          title: '1. Emergency Network & System Troubleshooting Checklist',
          summary: 'Step-by-step triage path from Layer 1 link state to DNS, firewall, and Kerberos NTP drift.',
          tags: ['troubleshooting', 'dns', 'firewall', 'ntp', 'misc'],
          commands: ['show interfaces status', '/ip route print', 'systemctl --failed'],
          terminalDemo: 'show interfaces status',
          updatedAt: '2025-02-25T09:00:00Z',
          content: `# 1. Emergency Troubleshooting Checklist

Whenever a service or user loses connectivity, verify in order:
1. **Layer 1 & 2**: Port status (\`show interfaces status\`), duplex/speed, and 802.1Q VLAN tags.
2. **Layer 3 & Gateway**: Ping default gateway and check routes (\`show ip route\` / \`/ip route print\`).
3. **DNS & Firewall**: Test \`nslookup\` / \`Resolve-DnsName\` and inspect firewall/ACL hit counters.
4. **Time Drift (NTP)**: Verify system clock before debugging Kerberos, AD join, or IPsec tunnels.`,
        },
        {
          id: 'misc_special_notes',
          title: '2. Personal Tips, Snippets & Special Reminders',
          summary: 'Freeform notebook for personal reminders, custom ideas, and daily special notes.',
          tags: ['misc', 'notes', 'personal', 'tips'],
          commands: [],
          updatedAt: '2025-02-25T10:00:00Z',
          content: `# 2. Personal Miscellaneous & Special Notes

Use this dedicated volume for notes that sit outside a single certification:
- Click **+ Add Topic / Chapter** at any time to store new special notes here.
- Every entry is indexed automatically in global search so you can pull it up in seconds.`,
        },
      ],
    },
  ],
  pins: [
    {
      id: 'pin_ccna_vlan',
      bookId: 'book_ccna',
      chapterId: 'ccna_vlan_stp',
      courseCode: 'CCNA',
      title: '802.1Q Trunks & STP Root Guard',
      subtitle: 'CCNA · LAYER 2 SWITCHING',
      type: 'clue',
      cardStyle: 'polaroid',
      posX: -1.56,
      posY: 0.34,
      tilt: -0.04,
      tags: ['vlan', '802.1q', 'trunking', 'stp'],
      links: [
        { targetPinId: 'pin_mtcna_bridge', reason: 'Shared 802.1Q VLAN Trunking', strength: 0.92 },
        { targetPinId: 'pin_ccna_ospf', reason: 'SVI Inter-VLAN Routing', strength: 0.78 },
      ],
    },
    {
      id: 'pin_ccna_ospf',
      bookId: 'book_ccna',
      chapterId: 'ccna_ospf',
      courseCode: 'CCNA',
      title: 'OSPF Area 0 & Hello/Dead Timers',
      subtitle: 'CCNA · DYNAMIC ROUTING',
      type: 'key_insight',
      cardStyle: 'index_card',
      posX: -0.95,
      posY: 0.52,
      tilt: 0.03,
      tags: ['ospf', 'routing', 'dynamic-routing'],
      links: [
        { targetPinId: 'pin_mtcna_ospf', reason: 'Cross-Vendor OSPF Adjacency', strength: 0.95 },
      ],
    },
    {
      id: 'pin_mtcna_bridge',
      bookId: 'book_mtcna',
      chapterId: 'mtcna_bridge_vlan',
      courseCode: 'MTCNA',
      title: 'RouterOS Bridge VLAN Filtering',
      subtitle: 'MTCNA · SAFE MODE + PVID',
      type: 'clue',
      cardStyle: 'polaroid',
      posX: -1.48,
      posY: -0.22,
      tilt: 0.04,
      tags: ['vlan', '802.1q', 'bridge', 'routeros'],
      links: [
        { targetPinId: 'pin_linux_netfilter', reason: 'Linux 802.1Q Subinterfaces', strength: 0.72 },
      ],
    },
    {
      id: 'pin_mtcna_ospf',
      bookId: 'book_mtcna',
      chapterId: 'mtcna_routing_ospf',
      courseCode: 'MTCNA',
      title: 'Recursive Failover & OSPF v7',
      subtitle: 'MTCNA · ROUTING & DISTANCE',
      type: 'question',
      cardStyle: 'sticky_note',
      posX: -0.45,
      posY: 0.14,
      tilt: -0.03,
      tags: ['ospf', 'routing', 'failover'],
      links: [
        { targetPinId: 'pin_mtcna_fw', reason: 'Packet Flow & Routing Decision', strength: 0.8 },
      ],
    },
    {
      id: 'pin_mtcna_fw',
      bookId: 'book_mtcna',
      chapterId: 'mtcna_firewall_nat',
      courseCode: 'MTCNA',
      title: 'Stateful Chains & FastTrack NAT',
      subtitle: 'MTCNA · INPUT vs FORWARD',
      type: 'key_insight',
      cardStyle: 'index_card',
      posX: -0.25,
      posY: -0.46,
      tilt: 0.05,
      tags: ['firewall', 'nat', 'security'],
      links: [
        { targetPinId: 'pin_linux_netfilter', reason: 'Shared Linux Netfilter Engine', strength: 0.94 },
        { targetPinId: 'pin_ccna_acl', reason: 'Perimeter Filtering & PAT', strength: 0.84 },
      ],
    },
    {
      id: 'pin_ccna_acl',
      bookId: 'book_ccna',
      chapterId: 'ccna_acl_nat',
      courseCode: 'CCNA',
      title: 'Extended ACLs & PAT Overload',
      subtitle: 'CCNA · PERIMETER NAT',
      type: 'clue',
      cardStyle: 'sticky_note',
      posX: -0.92,
      posY: -0.35,
      tilt: -0.05,
      tags: ['acl', 'firewall', 'nat', 'pat'],
      links: [],
    },
    {
      id: 'pin_mcsa_ad',
      bookId: 'book_mcsa',
      chapterId: 'mcsa_ad_kerberos',
      courseCode: 'MCSA',
      title: 'Active Directory FSMO & Kerberos',
      subtitle: 'MCSA · IDENTITY CORE',
      type: 'key_insight',
      cardStyle: 'polaroid',
      posX: 0.65,
      posY: 0.52,
      tilt: 0.02,
      tags: ['active-directory', 'kerberos', 'ldap', 'identity'],
      links: [
        { targetPinId: 'pin_mcsa_dns', reason: 'AD-Integrated SRV Discovery', strength: 0.91 },
        { targetPinId: 'pin_linux_systemd', reason: 'SSSD + Kerberos Realm Join', strength: 0.88 },
      ],
    },
    {
      id: 'pin_mcsa_dns',
      bookId: 'book_mcsa',
      chapterId: 'mcsa_dns_dhcp',
      courseCode: 'MCSA',
      title: 'AD DNS SRV & DHCP Failover',
      subtitle: 'MCSA · NAME RESOLUTION',
      type: 'clue',
      cardStyle: 'index_card',
      posX: 1.44,
      posY: 0.34,
      tilt: -0.04,
      tags: ['dns', 'dhcp', 'active-directory'],
      links: [
        { targetPinId: 'pin_mtcna_ospf', reason: 'IP Helper / DHCP DNS Option', strength: 0.71 },
      ],
    },
    {
      id: 'pin_linux_systemd',
      bookId: 'book_linux_plus',
      chapterId: 'linux_systemd',
      courseCode: 'LINUX+',
      title: 'Systemd PID 1 & AD SSSD Realm',
      subtitle: 'LINUX+ · DAEMONS & REALMD',
      type: 'cross_link',
      cardStyle: 'polaroid',
      posX: 0.88,
      posY: -0.25,
      tilt: -0.03,
      tags: ['systemd', 'dns', 'kerberos', 'active-directory'],
      links: [
        { targetPinId: 'pin_linux_netfilter', reason: 'Socket & Daemon Hardening', strength: 0.76 },
      ],
    },
    {
      id: 'pin_linux_netfilter',
      bookId: 'book_linux_plus',
      chapterId: 'linux_netfilter',
      courseCode: 'LINUX+',
      title: 'Netfilter iptables & SUID Bits',
      subtitle: 'LINUX+ · KERNEL FILTERING',
      type: 'key_insight',
      cardStyle: 'sticky_note',
      posX: 0.35,
      posY: -0.48,
      tilt: 0.04,
      tags: ['firewall', 'nat', 'vlan', 'ssh', 'permissions'],
      links: [],
    },
  ],
  cabinetRecords: [
    {
      id: 'cab_cred_ssh',
      drawer: 'credentials',
      courseCode: 'LINUX+',
      title: 'Bastion SSH Ed25519 Fingerprint & Key Policy',
      classification: 'CONFIDENTIAL',
      secretMode: true,
      content: 'SHA256:k9mP4xV8q2Lz0nR7wT1yB6cF3dH5jN8aE2sU9gW4vM0\nPort: 2222 (Key-only, AllowUsers netops)\nFallback Break-Glass Account: fbc-admin (hardware token)',
      tags: ['ssh', 'security', 'linux', 'credentials'],
      updatedAt: '2025-02-24T18:00:00Z',
    },
    {
      id: 'cab_cred_wireguard',
      drawer: 'credentials',
      courseCode: 'MTCNA',
      title: 'Site-to-Site WireGuard Tunnel Pre-Shared Secret',
      classification: 'TOP SECRET',
      secretMode: true,
      content: 'Peer HQ-CCR2004 <-> Branch-RB5009\nEndpoint: 198.51.100.14:51820\nAllowedIPs: 10.10.0.0/16, 172.16.40.0/24\nKeepalive: 25s | MTU: 1420',
      tags: ['vpn', 'ipsec', 'routeros', 'mtcna'],
      updatedAt: '2025-02-24T18:10:00Z',
    },
    {
      id: 'cab_topo_vlan',
      drawer: 'topologies',
      courseCode: 'CCNA',
      title: 'Bright Falls Campus Subnet & VLAN Allocation Matrix',
      classification: 'OPERATIONAL',
      secretMode: false,
      content: 'VLAN 10 (CORP_DATA): 10.10.10.0/24 — GW .1\nVLAN 20 (SERVERS_AD): 10.10.20.0/24 — GW .1 (DC01=.5, DC02=.6)\nVLAN 30 (LINUX_LAB): 10.10.30.0/24 — GW .1\nVLAN 99 (NATIVE_MGMT): 10.10.99.0/24 — Trunk Native',
      tags: ['vlan', 'subnetting', 'cidr', 'dhcp'],
      updatedAt: '2025-02-24T18:20:00Z',
    },
    {
      id: 'cab_cfg_ospf',
      drawer: 'configs',
      courseCode: 'MTCNA',
      title: 'Cisco <-> MikroTik OSPF Area 0 Interop Template',
      classification: 'OPERATIONAL',
      secretMode: false,
      content: 'Cisco IOS:\nrouter ospf 1\n router-id 1.1.1.1\n network 10.0.13.0 0.0.0.3 area 0\n\nMikroTik RouterOS v7:\n/routing ospf instance add name=default router-id=2.2.2.2\n/routing ospf area add name=backbone area-id=0.0.0.0 instance=default\n/routing ospf interface-template add area=backbone networks=10.0.13.0/30',
      tags: ['ospf', 'routing', 'ccna', 'mtcna'],
      updatedAt: '2025-02-24T18:30:00Z',
    },
    {
      id: 'cab_cls_audit',
      drawer: 'classified',
      courseCode: 'MCSA',
      title: 'AD Kerberos Golden Ticket & NTP Skew Post-Mortem',
      classification: 'RESTRICTED',
      secretMode: false,
      content: 'Incident #312: Linux SSSD nodes failed Kerberos TGT renewal after 6-minute NTP drift.\nResolution: Point all Cisco/MikroTik/Linux/MCSA hosts to internal Stratum-1 NTP (10.10.20.5) and verify with klist / chronyc tracking.',
      tags: ['kerberos', 'active-directory', 'systemd', 'security'],
      updatedAt: '2025-02-24T18:45:00Z',
    },
  ],
  tasks: [
    {
      id: 'task_switch_user',
      title: 'Review Cisco Switch local user & SSH privilege 15 setup',
      done: false,
      priority: 'high',
      courseCode: 'CCNA',
      createdAt: '2025-02-25T08:00:00Z',
    },
    {
      id: 'task_ospf_timers',
      title: 'Verify OSPF Area 0 Hello/Dead timers between Cisco & MikroTik',
      done: true,
      priority: 'normal',
      courseCode: 'MTCNA',
      createdAt: '2025-02-25T08:15:00Z',
    },
    {
      id: 'task_ad_ntp',
      title: 'Check Stratum-1 NTP clock sync for Kerberos & Linux SSSD',
      done: false,
      priority: 'normal',
      courseCode: 'MCSA',
      createdAt: '2025-02-25T08:30:00Z',
    },
    {
      id: 'task_cabinet_lock',
      title: 'Set a custom passcode on Classified Filing Cabinet',
      done: false,
      priority: 'high',
      courseCode: 'MISC',
      createdAt: '2025-02-25T08:45:00Z',
    },
  ],
  security: null,
};
