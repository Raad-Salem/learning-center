var e=`---
title: حماية الأجهزة
summary: دخول مشفّر بـ SSH، وأمان المنافذ، والهجمات الشائعة داخل الشبكة.
minutes: 17
---
**Telnet** يرسل كلمة السر نصًا واضحًا. البديل **SSH**، ويحتاج: اسم جهاز، ونطاقًا، ومفتاح RSA، ومستخدمًا.

\`\`\`text
SW1(config)# ip domain-name office.local
SW1(config)# crypto key generate rsa
SW1(config)# username admin secret S3cure
SW1(config)# line vty 0 4
SW1(config-line)# login local
SW1(config-line)# transport input ssh
\`\`\`

- \`secret\` تُخزّن كلمة السر كـ hash. أما \`password\` فنص واضح أو تشفير ضعيف.
- \`login local\` تستخدم المستخدمين المعرّفين على الجهاز.
- \`transport input ssh\` تغلق Telnet.

## Port security

يحدد كم جهازًا على المنفذ:

\`\`\`text
SW1(config-if)# switchport mode access
SW1(config-if)# switchport port-security
\`\`\`

عند المخالفة يغلق المنفذ افتراضيًا (\`shutdown\`)، وتصبح حالته \`err-disabled\`.

## هجمات تعرفها

| الهجوم | الفكرة | الحماية |
|---|---|---|
| MAC flooding | إغراق جدول السويتش | Port security |
| خادم DHCP مزيف | يعطي بوابة كاذبة | DHCP snooping |
| ARP spoofing | ينتحل البوابة | Dynamic ARP Inspection |
| VLAN hopping | يحوّل منفذه إلى trunk | منافذ access ثابتة |

والمنافذ غير المستخدمة: أغلقها بـ \`shutdown\`.

:::exercise ios سويتش محمي
على \`SW1\`:

1. النطاق \`office.local\`، ومفتاح RSA.
2. مستخدم \`admin\` وكلمة سره \`S3cure\`.
3. الخطوط \`vty 0 4\`: مستخدمون محليون، وSSH فقط.
4. المنافذ \`fa0/5 - 8\` غير مستخدمة، فأغلقها.
5. \`fa0/1\` منفذ access وعليه port security.
\`\`\`text setup
switch
enable
configure terminal
hostname SW1
\`\`\`
\`\`\`text solution
ip domain-name office.local
crypto key generate rsa
username admin secret S3cure
line vty 0 4
login local
transport input ssh
exit
interface range fa0/5 - 8
shutdown
interface fa0/1
switchport mode access
switchport port-security
end
\`\`\`
\`\`\`js check
const vty = () => device.lines['vty 0 4'] ?? {}
test('المفتاح جاهز', () => device.rsaKeys || 'أنشئ المفتاح بعد اسم النطاق')
test('المستخدم', () => equal(device.users.admin ?? '', 'S3cure'))
test('دخول بالمستخدمين المحليين', () => equal(vty().login ?? '', 'local'))
test('SSH فقط', () => equal(vty().transport ?? '', 'ssh'))
test('المنافذ غير المستخدمة مغلقة', () => [5, 6, 7, 8].every(n => !port('FastEthernet0/' + n).up) && port('FastEthernet0/2').up)
test('أمان \`fa0/1\`', () => port('FastEthernet0/1').mode === 'access' && port('FastEthernet0/1').portSecurity)
\`\`\`
:::

:::quiz
لماذا يُفضّل \`enable secret\` على \`enable password\`؟
- [ ] أقصر
- [x] تُحفظ كـ hash لا يمكن قراءته من ملف الإعداد
- [ ] تعمل مع SSH فقط
:::
`;export{e as default};