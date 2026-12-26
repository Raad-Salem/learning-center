var e=`---
title: DHCP وDNS وNAT
summary: ثلاث خدمات تجعل الشبكة تعمل بلا إعداد يدوي.
minutes: 18
---
## DHCP

يعطي الأجهزة عناوينها. أربع رسائل تُحفظ بكلمة **DORA**: Discover ثم Offer ثم Request ثم Acknowledge.

الجهاز لا عنوان له بعد، فيسأل بالبث. والبث لا يعبر الراوتر، فإذا كان الخادم في شبكة أخرى تكتب على منفذ البوابة \`ip helper-address\` ثم عنوان الخادم.

## DNS

يحوّل الاسم إلى عنوان. سجلات مهمة: \`A\` لـ IPv4، و\`AAAA\` لـ IPv6، و\`CNAME\` لاسم بديل، و\`MX\` للبريد. إذا كان \`ping 8.8.8.8\` يعمل و\`ping google.com\` لا، فالمشكلة DNS.

## NAT

العناوين الخاصة لا تسير على الإنترنت، فيبدّلها الراوتر عند الخروج:

- **Static**: عنوان داخلي لعنوان عام ثابت، لخادم مثلًا.
- **PAT** أو overload: مئات الأجهزة خلف عنوان واحد، والتمييز برقم المنفذ. هذا ما يفعله راوتر بيتك.

\`\`\`text
R1(config)# access-list 1 permit 192.168.1.0 0.0.0.255
R1(config)# ip nat inside source list 1 interface g0/1 overload
R1(config)# interface g0/0
R1(config-if)# ip nat inside
R1(config-if)# interface g0/1
R1(config-if)# ip nat outside
\`\`\`

:::order
رتّب رسائل DHCP.
\`\`\`text
Discover: من يعطيني عنوانًا؟
Offer: أعرض عليك 192.168.1.50
Request: أريد هذا العنوان
Acknowledge: هو لك لمدة يوم
\`\`\`
:::

:::exercise ios راوتر مكتب صغير
\`g0/0\` للداخل \`192.168.1.1/24\`، و\`g0/1\` للإنترنت. العناوين جاهزة. أكمل:

1. استثنِ من التوزيع العناوين من \`192.168.1.1\` إلى \`192.168.1.10\`.
2. DHCP pool اسمه \`LAN\`: الشبكة \`192.168.1.0/24\`، والبوابة \`192.168.1.1\`، وDNS هو \`8.8.8.8\`.
3. \`access-list 1\` تسمح بالشبكة الداخلية.
4. PAT على \`g0/1\`، وحدد المنفذ الداخلي والخارجي.
\`\`\`text setup
router
enable
configure terminal
hostname R1
interface g0/0
ip address 192.168.1.1 255.255.255.0
no shutdown
interface g0/1
ip address 203.0.113.2 255.255.255.252
no shutdown
exit
\`\`\`
\`\`\`text solution
ip dhcp excluded-address 192.168.1.1 192.168.1.10
ip dhcp pool LAN
network 192.168.1.0 255.255.255.0
default-router 192.168.1.1
dns-server 8.8.8.8
exit
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 interface g0/1 overload
interface g0/0
ip nat inside
interface g0/1
ip nat outside
end
\`\`\`
\`\`\`js check
test('العناوين المستثناة', () => device.dhcpExcluded.includes('192.168.1.1 192.168.1.10'))
test('إعداد الـ pool', () => { const p = device.dhcp.LAN; if (!p) return 'لا يوجد pool اسمه LAN'; return equal([p.network, p.mask, p.router, p.dns], ['192.168.1.0', '255.255.255.0', '192.168.1.1', '8.8.8.8']) })
test('قائمة العناوين الداخلية', () => (device.acls['1'] ?? []).includes('permit 192.168.1.0 0.0.0.255'))
test('الداخل والخارج', () => port('GigabitEthernet0/0').nat === 'inside' && port('GigabitEthernet0/1').nat === 'outside')
test('PAT على \`g0/1\`', () => device.nat.some(r => /^list 1 interface g\\S*\\s?0\\/1 overload$/i.test(r)))
\`\`\`
\`\`\`hint
داخل الـ pool الأوامر \`network\` و\`default-router\` و\`dns-server\`.
\`\`\`
:::

:::quiz
جهاز عنوانه \`169.254.10.4\`. ماذا حدث؟
- [ ] DNS معطّل
- [x] لم يصله رد من DHCP، فأعطى نفسه عنوانًا
- [ ] NAT غير مضبوط
> افحص خادم DHCP، والـ VLAN، و\`ip helper-address\`.
:::
`;export{e as default};