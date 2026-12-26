var e=`---
title: التوجيه بين الـ VLANs
summary: منفذ راوتر واحد يخدم عدة شبكات بمنافذ فرعية.
minutes: 15
---
فصلنا الأقسام بـ VLANs، والآن نريد أن تصل لبعضها **بتحكم**. طريقتان:

1. **Router on a stick**: كابل trunk واحد إلى الراوتر، ومنفذ فرعي لكل VLAN.
2. **سويتش طبقة 3**: منفذ افتراضي \`interface vlan 10\` لكل VLAN. أسرع، وهو المعتاد في الشركات.

\`\`\`text
R1(config)# interface g0/0
R1(config-if)# no shutdown
R1(config-if)# interface g0/0.10
R1(config-subif)# encapsulation dot1q 10
R1(config-subif)# ip address 192.168.10.1 255.255.255.0
\`\`\`

- \`encapsulation dot1q 10\` تربط المنفذ الفرعي بـ VLAN 10، وتُكتب **قبل** العنوان.
- رقم المنفذ الفرعي حر، والعادة أن يساوي رقم الـ VLAN.
- عنوان المنفذ الفرعي هو **بوابة** أجهزة تلك الشبكة.
- المنفذ الأصلي بلا عنوان، لكنه يحتاج \`no shutdown\`.

:::exercise ios راوتر على عصا
على R1، اجعل \`g0/0\` يخدم شبكتين:

| VLAN | المنفذ | البوابة |
|---|---|---|
| 10 | \`g0/0.10\` | \`192.168.10.1/24\` |
| 20 | \`g0/0.20\` | \`192.168.20.1/24\` |
\`\`\`text setup
router
enable
configure terminal
hostname R1
\`\`\`
\`\`\`text solution
interface g0/0
no shutdown
interface g0/0.10
encapsulation dot1q 10
ip address 192.168.10.1 255.255.255.0
interface g0/0.20
encapsulation dot1q 20
ip address 192.168.20.1 255.255.255.0
end
\`\`\`
\`\`\`js check
const sub = (id) => port('GigabitEthernet0/0.' + id)
test('المنفذ الأصلي مفعّل وبلا عنوان', () => port('GigabitEthernet0/0').up && !port('GigabitEthernet0/0').ip)
test('الربط بأرقام الـ VLANs', () => equal([sub(10).encapsulation, sub(20).encapsulation], [10, 20]))
test('بوابة VLAN 10', () => equal([sub(10).ip, sub(10).mask], ['192.168.10.1', '255.255.255.0']))
test('بوابة VLAN 20', () => equal([sub(20).ip, sub(20).mask], ['192.168.20.1', '255.255.255.0']))
\`\`\`
:::

:::quiz
أجهزة VLAN 10 تصل لبعضها ولا تصل إلى VLAN 20. ما أول شيء تفحصه على الجهاز نفسه؟
- [ ] عنوان MAC
- [x] البوابة الافتراضية
- [ ] خادم DNS
> الوصول لشبكة أخرى يمر عبر البوابة. إذا كانت خاطئة فالشبكة المحلية تعمل وغيرها لا.
:::

:::quiz
لماذا منفذ السويتش المتصل بالراوتر يجب أن يكون trunk هنا؟
- [x] لأنه ينقل أكثر من VLAN على نفس الكابل
- [ ] لأن الراوتر أسرع
- [ ] لأن access لا يعمل مع Gigabit
> لولا الوسم لما عرف الراوتر لأي منفذ فرعي يتبع الإطار.
:::
`;export{e as default};