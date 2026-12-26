var e=`---
title: الشبكات الافتراضية VLAN
summary: سويتش واحد يتصرف كأنه عدة سويتشات منفصلة.
minutes: 18
---
المحاسبة والضيوف على نفس السويتش، ولا تريد أن يرى أحدهما الآخر. **VLAN** تقسم السويتش منطقيًا: لكل VLAN بثها، ولا انتقال بينها إلا عبر جهاز طبقة 3.

- **Access port**: لجهاز واحد، ويتبع VLAN واحدة.
- **Trunk port**: بين سويتشين أو إلى راوتر، وينقل عدة VLANs. كل إطار يحمل رقم شبكته بوسم **802.1Q**.
- **Native VLAN**: إطاراتها على الـ trunk بلا وسم. يجب أن تتطابق في الطرفين.

\`\`\`text
Switch(config)# vlan 10
Switch(config-vlan)# name ACCOUNTING
Switch(config-vlan)# exit
Switch(config)# interface fa0/1
Switch(config-if)# switchport mode access
Switch(config-if)# switchport access vlan 10
Switch(config-if)# interface g0/1
Switch(config-if)# switchport mode trunk
\`\`\`

للفحص: \`show vlan brief\` للمنافذ العادية، و\`show interfaces trunk\` للـ trunk.

:::exercise ios فصل قسمين
على السويتش \`SW1\`:

1. أنشئ \`VLAN 10\` باسم \`STAFF\`، و\`VLAN 20\` باسم \`GUEST\`.
2. \`fa0/1\` و\`fa0/2\` منافذ access في VLAN 10.
3. \`fa0/3\` منفذ access في VLAN 20.
4. \`g0/1\` منفذ trunk يسمح بـ 10 و20 فقط.
\`\`\`text setup
switch
enable
configure terminal
hostname SW1
\`\`\`
\`\`\`text solution
vlan 10
name STAFF
vlan 20
name GUEST
interface range fa0/1 - 2
switchport mode access
switchport access vlan 10
interface fa0/3
switchport mode access
switchport access vlan 20
interface g0/1
switchport mode trunk
switchport trunk allowed vlan 10,20
end
\`\`\`
\`\`\`js check
const access = (n, v) => port(n).mode === 'access' && port(n).accessVlan === v
test('أسماء الـ VLANs', () => equal([device.vlans[10] ?? '', device.vlans[20] ?? ''], ['STAFF', 'GUEST']))
test('\`fa0/1\` و\`fa0/2\` في VLAN 10', () => access('FastEthernet0/1', 10) && access('FastEthernet0/2', 10))
test('\`fa0/3\` في VLAN 20', () => access('FastEthernet0/3', 20))
test('\`g0/1\` منفذ trunk', () => port('GigabitEthernet0/1').mode === 'trunk')
test('يسمح بـ 10 و20 فقط', () => equal((port('GigabitEthernet0/1').allowedVlans ?? '').split(',').sort(), ['10', '20']))
\`\`\`
\`\`\`hint
لإعداد منفذين معًا: \`interface range fa0/1 - 2\`.
\`\`\`
:::

:::quiz
جهازان في VLAN 10 على سويتشين مختلفين لا يتواصلان، وكل واحد يصل لأجهزة سويتشه. أين تبحث أولًا؟
- [ ] كابل الجهاز
- [x] الـ trunk بين السويتشين، وهل يسمح بـ VLAN 10
- [ ] عنوان البوابة
> كلاهما في نفس الشبكة، فلا دور للبوابة. الإطار لا يعبر بين السويتشين.
:::
`;export{e as default};