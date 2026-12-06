export function runSimulatedCommand(rawCmd: string, courseCode: string): string {
  const cmd = rawCmd.trim();
  const low = cmd.toLowerCase();
  if (!cmd) return '';
  if (low === 'clear') return '__CLEAR__';

  if (low === 'help' || low === '?') {
    return [
      `Active Lab Context: ${courseCode}`,
      'Available inspection commands:',
      '  Linux+:  uname -r | lsmod | systemctl status sshd | lsblk -f | iptables -L -n -v | ls -la /etc/fstab',
      '  CCNA:    show vlan brief | show ip ospf neighbor | show ip nat translations | show ip dhcp binding',
      '  MTCNA:   /interface bridge vlan print | /ip firewall filter print | /ip route print | /ip dhcp-server lease print',
      '  MCSA:    dcdiag /v | netdom query fsmo | Resolve-DnsName | gpresult /r | Get-SmbShare',
    ].join('\n');
  }

  if (low.includes('uname')) return '6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux';
  if (low.includes('lsmod')) {
    return [
      'Module                  Size  Used by',
      'nf_tables             344064  14 nft_chain_nat',
      '8021q                  45056  0',
      'dm_mod                184320  4 dm_mirror',
      'ext4                 1028096  2',
    ].join('\n');
  }
  if (low.includes('systemctl status')) {
    return [
      '● ssh.service - OpenBSD Secure Shell server',
      '     Loaded: loaded (/lib/systemd/system/ssh.service; enabled)',
      '     Active: active (running) since Mon 2025-02-24 08:12:04 UTC',
      '   Main PID: 1142 (sshd)',
      '     CGroup: /system.slice/ssh.service',
    ].join('\n');
  }
  if (low.includes('lsblk') || low.includes('fstab')) {
    return [
      'UUID=a48f-921e  /          xfs   defaults        0 0',
      'UUID=77c1-002b  /var/data  ext4  noatime,nofail  0 2',
      '/dev/mapper/vg_data-lv_app  50G  xfs  /opt/mindplace',
    ].join('\n');
  }
  if (low.includes('iptables')) {
    return [
      'Chain INPUT (policy DROP 0 packets, 0 bytes)',
      ' pkts bytes target     prot opt in     out     source         destination',
      ' 4812  412K ACCEPT     all  --  *      *       0.0.0.0/0      0.0.0.0/0    ctstate RELATED,ESTABLISHED',
      '  192 14200 ACCEPT     tcp  --  eth0   *       10.10.0.0/16   0.0.0.0/0    tcp dpt:22',
    ].join('\n');
  }
  if (low.includes('show vlan')) {
    return [
      'VLAN Name                             Status    Ports',
      '---- -------------------------------- --------- -------------------------------',
      '10   CORP_DATA                        active    Gi0/1, Gi0/2',
      '20   SERVERS_AD                       active    Gi0/3, Gi0/4',
      '99   MGMT_NATIVE                      active    Po1 (Trunk 802.1Q)',
    ].join('\n');
  }
  if (low.includes('show ip ospf')) {
    return [
      'Neighbor ID     Pri   State           Dead Time   Address         Interface',
      '10.255.0.2        1   FULL/DR         00:00:34    10.0.12.2       GigabitEthernet0/0',
      '10.255.0.3        0   FULL/DROTHER    00:00:37    10.0.13.3       GigabitEthernet0/1 (MikroTik-Core)',
    ].join('\n');
  }
  if (low.includes('show ip nat')) {
    return [
      'Pro Inside global      Inside local       Outside local      Outside global',
      'tcp 198.51.100.2:4102  10.10.10.15:52412  93.184.216.34:443  93.184.216.34:443',
    ].join('\n');
  }
  if (low.includes('show ip dhcp')) {
    return [
      'IP address       Client-ID/Hardware address   Lease expiration        Type',
      '10.10.10.15      0100.5056.8a11.42            Feb 25 2025 14:15 PM    Automatic',
    ].join('\n');
  }
  if (low.includes('/interface bridge vlan')) {
    return [
      'Flags: D - DYNAMIC',
      ' #   BRIDGE   VLAN-IDS  CURRENT-TAGGED     CURRENT-UNTAGGED',
      ' 0   bridge1  10        bridge1,ether1     ether2,ether3',
      ' 1   bridge1  20        bridge1,ether1     ether4',
    ].join('\n');
  }
  if (low.includes('/ip firewall filter')) {
    return [
      ' 0  D ;;; special dummy rule to show fasttrack counters',
      '      chain=forward action=fasttrack-connection connection-state=established,related',
      ' 1    chain=input action=accept connection-state=established,related,untracked',
      ' 2    chain=input action=drop in-interface-list=WAN',
    ].join('\n');
  }
  if (low.includes('/ip route')) {
    return [
      'Flags: D - DYNAMIC; A - ACTIVE; c - CONNECT, s - STATIC, o - OSPF',
      '  Dst. Address       Gateway        Distance',
      'As 0.0.0.0/0         198.51.100.1   1',
      'DAo 10.10.20.0/24    10.0.13.1      110',
    ].join('\n');
  }
  if (low.includes('/ip dhcp-server')) {
    return [
      ' #   ADDRESS         MAC-ADDRESS        HOST-NAME      STATUS',
      ' 0 D 10.10.10.22     52:54:00:1A:2B:3C  DC01-AD        bound',
    ].join('\n');
  }
  if (low.includes('dcdiag')) {
    return [
      'Directory Server Diagnosis — Performing initial setup:',
      '   * Identified AD Forest: corp.local',
      '   ......................... DC01 passed test Connectivity',
      '   ......................... DC01 passed test Advertising',
      '   ......................... DC01 passed test DNS',
    ].join('\n');
  }
  if (low.includes('fsmo')) {
    return [
      'Schema master               DC01.corp.local',
      'Domain naming master        DC01.corp.local',
      'PDC                         DC01.corp.local',
      'RID pool manager            DC01.corp.local',
      'Infrastructure master       DC01.corp.local',
    ].join('\n');
  }
  if (low.includes('resolve-dnsname')) {
    return [
      'Name                                 Type   TTL   Section    NameTarget',
      '_ldap._tcp.dc._msdcs.corp.local      SRV    600   Answer     dc01.corp.local (Priority 0, Port 389)',
    ].join('\n');
  }
  if (low.includes('gpresult')) {
    return [
      'RSOP data for CORP\\Administrator on DC01 :',
      '    Applied Group Policy Objects:',
      '        Default Domain Controllers Policy',
      '        Baseline WinRM & Defender Hardening',
    ].join('\n');
  }
  if (low.includes('get-smbshare')) {
    return [
      'Name     ScopeName  Path              Description',
      '----     ---------  ----              -----------',
      'NETLOGON *          C:\\Windows\\SYSVOL\\sysvol\\corp.local\\SCRIPTS',
      'Finance  *          D:\\Shares\\Finance  AGDLP Restricted Share',
    ].join('\n');
  }
  if (low.includes('ls -ld /tmp')) {
    return 'drwxrwxrwt 14 root root 4096 Feb 24 09:00 /tmp';
  }

  return `[${courseCode} Lab] Executed: ${cmd}\nCommand completed (status 0). Type 'help' to list cross-course lab commands.`;
}
