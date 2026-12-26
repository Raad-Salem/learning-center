---
title: سطر أوامر Cisco
summary: الأوضاع والاختصارات والمساعدة، ثم أول إعداد لراوتر.
minutes: 18
---
الجهاز له أوضاع، وتعرف أين أنت من شكل السطر:

| السطر | الوضع | تدخله بـ |
|---|---|---|
| `Router>` | المستخدم: عرض محدود | |
| `Router#` | المميز: عرض وحفظ | `enable` |
| `Router(config)#` | الإعداد العام | `configure terminal` |
| `Router(config-if)#` | إعداد منفذ | `interface g0/0` |

`exit` ترجعك خطوة، و`end` أو Ctrl+Z ترجعك إلى `#`.

- **الاختصار**: يكفي ما يميّز الأمر. `conf t` و`int g0/0` و`sh ip int br`.
- **المساعدة**: `?` تعرض المتاح الآن، و`show ?` ما بعد `show`.
- **الإلغاء**: `no` قبل الأمر، مثل `no shutdown`.
- **`do`**: أمر عرض من داخل الإعداد، مثل `do show ip interface brief`.

جرّب بحرية على هذا الراوتر:

```ios live
router
```

:::warning احفظ عملك
الإعداد يعمل فورًا، لكنه في الذاكرة المؤقتة (running-config). بعد `copy running-config startup-config` يبقى بعد إعادة التشغيل.
:::

:::exercise ios إعداد أول راوتر
1. اسم الجهاز `R1`.
2. كلمة سر الوضع المميز (`enable secret`) هي `cisco123`.
3. المنفذ `g0/0` عنوانه `192.168.1.1` وقناعه `255.255.255.0`، وهو مفعّل.
4. وصف المنفذ `LAN`.
5. احفظ الإعداد.
```text setup
router
```
```text solution
enable
configure terminal
hostname R1
enable secret cisco123
interface g0/0
ip address 192.168.1.1 255.255.255.0
description LAN
no shutdown
end
copy running-config startup-config
```
```js check
test('الاسم `R1`', () => equal(device.hostname, 'R1'))
test('كلمة السر المشفّرة', () => equal(device.enableSecret ?? '', 'cisco123'))
test('عنوان `g0/0`', () => equal([port('GigabitEthernet0/0').ip, port('GigabitEthernet0/0').mask], ['192.168.1.1', '255.255.255.0']))
test('المنفذ مفعّل', () => port('GigabitEthernet0/0').up)
test('الوصف', () => equal(port('GigabitEthernet0/0').description ?? '', 'LAN'))
test('الإعداد محفوظ', () => device.saved || 'احفظ بعد آخر تعديل')
```
```hint
البداية دائمًا: `enable` ثم `configure terminal`.
```
```hint
منافذ الراوتر مغلقة افتراضيًا. افتح المنفذ بـ `no shutdown`.
```
:::

:::quiz
أعددت عنوانًا على `g0/0`، و`show ip interface brief` يعرض `administratively down`. ماذا نسيت؟
- [ ] القناع
- [x] `no shutdown`
- [ ] الحفظ
> هذه الحالة تعني أن المنفذ مغلق بأمر، لا بمشكلة في الكابل.
:::
