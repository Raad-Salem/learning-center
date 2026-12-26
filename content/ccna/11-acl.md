---
title: قوائم التحكم ACL
summary: من يُسمح له بالمرور، وإلى أين، وعلى أي منفذ.
minutes: 17
---
القائمة تُقرأ **من الأعلى للأسفل، وأول تطابق يفوز**. وفي آخرها سطر مخفي: `deny any`. فقائمة كلها `deny` تمنع كل شيء.

| النوع | الأرقام | يفحص | مكانه |
|---|---|---|---|
| Standard | 1 إلى 99 | عنوان المصدر فقط | قرب **الوجهة** |
| Extended | 100 إلى 199 أو اسم | المصدر والوجهة والبروتوكول والمنفذ | قرب **المصدر** |

```text
R1(config)# access-list 100 permit tcp 192.168.10.0 0.0.0.255 host 10.0.0.5 eq 443
R1(config)# access-list 100 deny ip 192.168.10.0 0.0.0.255 any
R1(config)# interface g0/0
R1(config-if)# ip access-group 100 in
```

- `host 10.0.0.5` اختصار لـ `10.0.0.5 0.0.0.0`، و`any` كل العناوين.
- `in`: ما يدخل الراوتر من هذا المنفذ. `out`: ما يخرج منه.
- قائمة واحدة لكل منفذ ولكل اتجاه.

:::predict
القائمة على المنفذ: السطر الأول `deny host 192.168.1.5`، والثاني `permit 192.168.1.0 0.0.0.255`. ما مصير حزمة من `192.168.2.9`؟ اكتب permit أو deny.
```text
access-list 1 deny host 192.168.1.5
access-list 1 permit 192.168.1.0 0.0.0.255
```
```text answer
deny
```
> لا تطابق أي سطر، فيمنعها السطر المخفي في النهاية.
:::

:::exercise ios عزل الضيوف
شبكة الضيوف `192.168.20.0/24` على `g0/1`. بقائمة رقمها `120` وبالترتيب:

1. امنعهم من شبكة الموظفين `192.168.10.0/24` (بروتوكول `ip`).
2. اسمح لهم بكل شيء آخر.
3. طبّقها على `g0/1` في اتجاه الدخول.
```text setup
router
enable
configure terminal
hostname R1
interface g0/0
ip address 192.168.10.1 255.255.255.0
no shutdown
interface g0/1
ip address 192.168.20.1 255.255.255.0
no shutdown
exit
```
```text solution
access-list 120 deny ip 192.168.20.0 0.0.0.255 192.168.10.0 0.0.0.255
access-list 120 permit ip any any
interface g0/1
ip access-group 120 in
end
```
```js check
const rules = () => device.acls['120'] ?? []
test('منع الوصول إلى الموظفين أولًا', () => equal(rules()[0] ?? '', 'deny ip 192.168.20.0 0.0.0.255 192.168.10.0 0.0.0.255'))
test('السماح بالباقي', () => ['permit ip any any', 'permit ip 192.168.20.0 0.0.0.255 any'].includes(rules()[1]))
test('مطبّقة على `g0/1` للداخل', () => equal(port('GigabitEthernet0/1').acl.in ?? '', '120'))
```
```hint
إذا أخطأت في الترتيب، احذف القائمة كلها بـ `no access-list 120` واكتبها من جديد.
```
:::

:::quiz
كتبت `permit ip any any` ثم `deny tcp any any eq 23`. هل يُمنع Telnet؟
- [ ] نعم
- [x] لا، السطر الأول طابق كل شيء
- [ ] نعم، لأن المنع أقوى
> الترتيب هو الذي يحكم. الأضيق أولًا.
:::
