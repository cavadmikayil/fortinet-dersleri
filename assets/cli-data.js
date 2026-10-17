// FortiOS CLI arayışı — cli.html buradan oxuyur.
// Format: { t: "başlıq", d: "qısa izah", c: "əmrlər (çox sətirli ola bilər)" }
// Nümunələr FortiOS 7.4 / 7.6 sintaksisinə uyğundur; IP ünvanları nümunədir.
window.CLI_GROUPS = [
    {
        id: 'system', title: 'Sistem və İdarəetmə', icon: 'cpu', items: [
            { t: 'Sistem məlumatı', d: 'Model, seriya nömrəsi, FortiOS versiyası, HA rejimi, lisenziya və uptime.', c: 'get system status' },
            { t: 'CPU, yaddaş və sessiya yükü', d: 'Ümumi performans: CPU, memory, şəbəkə yükü və sessiya sayı.', c: 'get system performance status' },
            { t: 'Ən çox resurs işlədən proseslər', d: 'Linux top kimi: 5 saniyədən bir yenilənir, 20 sətir göstərir. Çıxmaq üçün q.', c: 'diagnose sys top 5 20' },
            { t: 'Hostname və admin timeout', d: 'Cihazın adı və admin sessiyasının neçə dəqiqə sonra bağlanacağı.', c: 'config system global\n    set hostname "FGT-HQ-01"\n    set admintimeout 10\nend' },
            { t: 'Konfiqurasiyada axtarış', d: 'show çıxışını filtr edir; -f açarı uyğun sətrin bütün bloku ilə göstərir.', c: 'show firewall policy | grep -f "port2"' },
            { t: 'Tam konfiqurasiyanı göstərmək', d: 'Default dəyərlər daxil olmaqla bütün parametrlər.', c: 'show full-configuration system interface port1' },
            { t: 'Konfiqurasiya backup-ı (TFTP)', d: 'Cari konfiqurasiyanı TFTP serverə yükləyir.', c: 'execute backup config tftp FGT-HQ-01.conf 10.0.0.20' },
            { t: 'FortiGuard versiyaları və yeniləmə', d: 'AV/IPS imza bazalarının versiyası və dərhal yeniləmə.', c: 'diagnose autoupdate versions\nexecute update-now' },
            { t: 'Yenidən başlatma və söndürmə', d: 'Söndürməzdən əvvəl həmişə execute shutdown istifadə edin — elektrik kəsmək disk/log zədələyə bilər.', c: 'execute reboot\nexecute shutdown' },
        ]
    },
    {
        id: 'interface', title: 'Interfeyslər, VLAN və DHCP', icon: 'ethernet-port', items: [
            { t: 'Statik IP və idarəetmə girişi', d: 'allowaccess yalnız lazım olan protokollar üçün açılır; WAN-da HTTPS/SSH açmayın.', c: 'config system interface\n    edit "port2"\n        set alias "LAN"\n        set role lan\n        set mode static\n        set ip 192.168.10.1 255.255.255.0\n        set allowaccess ping https ssh\n    next\nend' },
            { t: 'VLAN interfeysi', d: 'Fiziki port üzərində 802.1Q sub-interfeys.', c: 'config system interface\n    edit "VLAN10-USERS"\n        set vdom "root"\n        set interface "port2"\n        set vlanid 10\n        set ip 10.10.10.1 255.255.255.0\n        set allowaccess ping\n    next\nend' },
            { t: 'DHCP server', d: 'İnterfeys üzrə ünvan aralığı, gateway və DNS.', c: 'config system dhcp server\n    edit 1\n        set interface "VLAN10-USERS"\n        set default-gateway 10.10.10.1\n        set netmask 255.255.255.0\n        set dns-service default\n        config ip-range\n            edit 1\n                set start-ip 10.10.10.100\n                set end-ip 10.10.10.200\n            next\n        end\n    next\nend' },
            { t: 'Fiziki portların vəziyyəti', d: 'Link, sürət və duplex.', c: 'get system interface physical' },
            { t: 'Port statistikası və xətalar', d: 'RX/TX xətaları, drop-lar, MAC ünvanı.', c: 'diagnose hardware deviceinfo nic port1' },
            { t: 'ARP cədvəli', d: 'IP → MAC uyğunluqları.', c: 'get system arp' },
        ]
    },
    {
        id: 'firewall', title: 'Firewall Policy və NAT', icon: 'brick-wall', items: [
            { t: 'Address obyekti', d: 'Policy-lərdə IP əvəzinə ad istifadə etmək üçün.', c: 'config firewall address\n    edit "SRV-WEB"\n        set subnet 10.0.10.10 255.255.255.255\n    next\nend' },
            { t: 'İnternet çıxışı policy-si', d: 'edit 0 növbəti boş ID-ni seçir. nat enable — çıxış interfeysinin IP-si ilə SNAT.', c: 'config firewall policy\n    edit 0\n        set name "LAN-to-Internet"\n        set srcintf "port2"\n        set dstintf "port1"\n        set srcaddr "all"\n        set dstaddr "all"\n        set action accept\n        set schedule "always"\n        set service "ALL"\n        set utm-status enable\n        set ssl-ssh-profile "certificate-inspection"\n        set av-profile "default"\n        set webfilter-profile "default"\n        set nat enable\n        set logtraffic all\n    next\nend' },
            { t: 'Policy sırasını dəyişmək', d: 'Policy-lər yuxarıdan aşağı yoxlanılır — ilk uyğun gələn tətbiq olunur.', c: 'config firewall policy\n    move 5 before 2\nend' },
            { t: 'VIP — port forwarding', d: 'Xarici IP:443 → daxili server:443. VIP-i istifadə edən policy WAN → LAN istiqamətində yazılır.', c: 'config firewall vip\n    edit "VIP-WEB-443"\n        set extip 203.0.113.10\n        set extintf "port1"\n        set portforward enable\n        set mappedip "10.0.10.10"\n        set extport 443\n        set mappedport 443\n    next\nend' },
            { t: 'IP Pool (overload)', d: 'SNAT üçün interfeys IP-si əvəzinə ayrıca ictimai IP.', c: 'config firewall ippool\n    edit "POOL-203.0.113.20"\n        set type overload\n        set startip 203.0.113.20\n        set endip 203.0.113.20\n    next\nend' },
            { t: 'Policy istifadə statistikası', d: 'Hansı policy-yə neçə sessiya və bayt düşüb.', c: 'diagnose firewall iprope show 100004 2' },
        ]
    },
    {
        id: 'routing', title: 'Routing və SD-WAN', icon: 'route', items: [
            { t: 'Default route', d: 'edit 0 növbəti boş ID-ni seçir.', c: 'config router static\n    edit 0\n        set dst 0.0.0.0 0.0.0.0\n        set gateway 203.0.113.1\n        set device "port1"\n    next\nend' },
            { t: 'Routing cədvəli', d: 'Aktiv marşrutlar (RIB-dən FIB-ə düşənlər).', c: 'get router info routing-table all' },
            { t: 'Routing verilənlər bazası', d: 'Aktiv olmayan (distance-ə görə seçilməyən) marşrutlar da görünür.', c: 'get router info routing-table database' },
            { t: 'OSPF və BGP qonşuları', d: 'Dinamik routing qonşuluqlarının vəziyyəti.', c: 'get router info ospf neighbor\nget router info bgp summary' },
            { t: 'SD-WAN health-check nəticələri', d: 'Hər üzv üçün latency, jitter, packet loss və SLA vəziyyəti.', c: 'diagnose sys sdwan health-check' },
            { t: 'SD-WAN üzvləri və qaydaları', d: 'Üzvlərin vəziyyəti və hər SD-WAN rule-un seçdiyi interfeys.', c: 'diagnose sys sdwan member\ndiagnose sys sdwan service' },
        ]
    },
    {
        id: 'vpn', title: 'IPsec VPN', icon: 'lock', items: [
            { t: 'Tunellərin xülasəsi', d: 'Hər tunel üçün up/down vəziyyəti və selector-lar.', c: 'get vpn ipsec tunnel summary' },
            { t: 'IKE SA və tunel detalları', d: 'Phase 1 (IKE gateway) və Phase 2 (tunnel) SA-ları, sayğaclar.', c: 'diagnose vpn ike gateway list\ndiagnose vpn tunnel list' },
            { t: 'IKE debug (bir peer üçün)', d: 'Danışıq xətalarını görmək üçün; filtr olmadan bütün tunellərin logu axar. FortiOS 7.0-da: diagnose vpn ike log-filter dst-addr4 ...', c: 'diagnose vpn ike log filter clear\ndiagnose vpn ike log filter rem-addr4 198.51.100.2\ndiagnose debug application ike -1\ndiagnose debug console timestamp enable\ndiagnose debug enable\n# ... test ...\ndiagnose debug disable\ndiagnose debug reset' },
        ]
    },
    {
        id: 'ha', title: 'High Availability (FGCP)', icon: 'copy', items: [
            { t: 'Active-Passive klaster', d: 'İki cihazda eyni group-name, password və hbdev; priority yüksək olan primary olur.', c: 'config system ha\n    set group-name "HQ-CLUSTER"\n    set mode a-p\n    set password <güclü-parol>\n    set hbdev "port9" 50 "port10" 50\n    set session-pickup enable\n    set monitor "port1" "port2"\n    set priority 200\nend' },
            { t: 'Klaster vəziyyəti', d: 'Primary/secondary, sinxronizasiya və seçim səbəbi.', c: 'get system ha status' },
            { t: 'Konfiqurasiya sinxronizasiyası', d: 'Bütün üzvlərdə checksum-lar eyni olmalıdır.', c: 'diagnose sys ha checksum cluster' },
            { t: 'Digər üzvə qoşulmaq', d: 'Secondary cihazın CLI-ına keçid (ID get system ha status-da görünür).', c: 'execute ha manage 1 admin' },
        ]
    },
    {
        id: 'debug', title: 'Diaqnostika və Troubleshooting', icon: 'stethoscope', items: [
            { t: 'Debug flow — paketin yolu', d: 'Paketin hansı policy, route və NAT-dan keçdiyini və niyə drop olunduğunu göstərir. Hər zaman filtr qoyun.', c: 'diagnose debug reset\ndiagnose debug flow filter clear\ndiagnose debug flow filter addr 10.10.10.50\ndiagnose debug flow filter proto 1\ndiagnose debug flow show function-name enable\ndiagnose debug console timestamp enable\ndiagnose debug flow trace start 100\ndiagnose debug enable\n# ... trafik yaradın ...\ndiagnose debug disable' },
            { t: 'Packet sniffer', d: 'any — bütün interfeyslər; 4 — interfeys adı ilə; 0 — limitsiz; l — lokal vaxt.', c: "diagnose sniffer packet any 'host 10.10.10.50 and icmp' 4 0 l" },
            { t: 'Sessiya cədvəli', d: 'Filtr qoyub konkret sessiyanı görmək.', c: 'diagnose sys session filter clear\ndiagnose sys session filter dst 8.8.8.8\ndiagnose sys session list' },
            { t: 'Ping və traceroute (mənbə IP ilə)', d: 'Testi konkret interfeysin IP-sindən göndərmək.', c: 'execute ping-options source 192.168.10.1\nexecute ping 8.8.8.8\nexecute traceroute 8.8.8.8' },
            { t: 'Conserve mode yoxlaması', d: 'Yaddaş çatışmazlığında FortiGate yeni sessiyaları və ya UTM-i məhdudlaşdırır.', c: 'diagnose hardware sysinfo conserve' },
            { t: 'Crash log', d: 'Prosesin qəfil dayanması və ya yenidən başlaması barədə qeydlər.', c: 'diagnose debug crashlog read' },
        ]
    },
    {
        id: 'auth', title: 'İstifadəçilər və Autentifikasiya', icon: 'user-lock', items: [
            { t: 'LDAP server (Active Directory)', d: 'Bind üçün ayrıca service hesabı istifadə edin; mümkünsə LDAPS (636).', c: 'config user ldap\n    edit "AD-LDAP"\n        set server "10.0.0.10"\n        set cnid "sAMAccountName"\n        set dn "DC=corp,DC=local"\n        set type regular\n        set username "CN=svc-fortigate,OU=Service,DC=corp,DC=local"\n        set password <parol>\n    next\nend' },
            { t: 'LDAP / RADIUS testi', d: 'İstifadəçi adı və parolla autentifikasiyanı CLI-dan yoxlamaq.', c: 'diagnose test authserver ldap AD-LDAP user1 <parol>\ndiagnose test authserver radius NPS pap user1 <parol>' },
            { t: 'Autentifikasiya debug', d: 'fnbamd — LDAP, RADIUS və TACACS+ autentifikasiya prosesi.', c: 'diagnose debug application fnbamd -1\ndiagnose debug enable' },
        ]
    },
    {
        id: 'mgmt', title: 'FortiManager, FortiAnalyzer və Loglar', icon: 'server', items: [
            { t: 'FortiGate-i FortiManager-ə qoşmaq', d: 'Sonra FortiManager-də Device Manager-də cihazı təsdiq (authorize) edin.', c: 'config system central-management\n    set type fortimanager\n    set fmg "10.0.0.40"\nend' },
            { t: 'FGFM bağlantısının debug-ı', d: 'FortiGate ↔ FortiManager (TCP 541) əlaqə problemləri üçün.', c: 'diagnose debug application fgfmd -1\ndiagnose debug enable' },
            { t: 'Logları FortiAnalyzer-ə göndərmək', d: 'Real vaxtda log ötürülməsi.', c: 'config log fortianalyzer setting\n    set status enable\n    set server "10.0.0.50"\n    set upload-option realtime\nend' },
            { t: 'FortiAnalyzer bağlantısını yoxlamaq', d: 'Əlaqə, lisenziya və log ötürülməsinin vəziyyəti.', c: 'execute log fortianalyzer test-connectivity' },
            { t: 'Syslog server', d: 'SIEM-ə log göndərmək üçün.', c: 'config log syslogd setting\n    set status enable\n    set server "10.0.0.60"\nend' },
        ]
    },
    {
        id: 'hardening', title: 'Təhlükəsizlik (Hardening)', icon: 'shield-check', items: [
            { t: 'Admin üçün trusted host', d: 'Admin yalnız göstərilən şəbəkədən daxil ola bilər.', c: 'config system admin\n    edit "admin"\n        set trusthost1 10.0.99.0 255.255.255.0\n    next\nend' },
            { t: 'Uğursuz girişlərdə bloklama', d: '3 səhv cəhddən sonra IP 300 saniyəlik bloklanır.', c: 'config system global\n    set admin-lockout-threshold 3\n    set admin-lockout-duration 300\nend' },
            { t: 'USB ilə avtomatik quraşdırmanı söndürmək', d: 'Fiziki girişi olan şəxsin USB ilə konfiqurasiya və ya firmware yükləməsinin qarşısını alır.', c: 'config system auto-install\n    set auto-install-config disable\n    set auto-install-image disable\nend' },
        ]
    },
];
