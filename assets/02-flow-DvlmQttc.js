var e=`---
title: الشروط والحلقات
summary: if وelif، وfor على أي شيء، وrange وenumerate.
minutes: 14
---
\`\`\`python live
total = 35
city = "عمّان"

if total >= 50:
    shipping = 0
elif city == "عمّان":
    shipping = 2
else:
    shipping = 4

print(shipping)
print("مجاني" if shipping == 0 else "مدفوع")
print(18 <= 25 < 65)          # مقارنة متسلسلة
print(total > 20 and not city == "إربد")
\`\`\`

\`and\` و\`or\` و\`not\` كلمات، لا رموز.

## for

\`\`\`python live
for city in ["عمّان", "إربد"]:
    print(city)

for n in range(3):            # 0 1 2
    print(n, end=" ")
print()

for n in range(10, 0, -3):    # 10 7 4 1
    print(n, end=" ")
print()

for i, name in enumerate(["ليلى", "سامر"], start=1):
    print(f"{i}. {name}")
\`\`\`

\`range(a, b)\` تتوقف **قبل** \`b\`.

## while

\`\`\`python live
balance = 100
years = 0
while balance < 200:
    balance *= 1.1
    years += 1
print(years)
\`\`\`

\`break\` تخرج، و\`continue\` تتجاوز الدورة.

:::predict
\`\`\`python
for n in range(1, 6):
    if n == 4:
        break
    if n % 2 == 0:
        continue
    print(n)
\`\`\`
\`\`\`text answer
1
3
\`\`\`
> عند 2 نتجاوز، وعند 4 نخرج قبل الوصول إلى 5.
:::

:::exercise python FizzBuzz
سؤال مقابلات مشهور. لكل رقم من 1 إلى 15 اطبع سطرًا:

- \`FizzBuzz\` إذا قبل القسمة على 3 و5
- \`Fizz\` إذا قبل القسمة على 3 فقط
- \`Buzz\` إذا قبل القسمة على 5 فقط
- الرقم نفسه غير ذلك
\`\`\`python starter
for n in range(1, 16):
    print(n)
\`\`\`
\`\`\`python solution
for n in range(1, 16):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)
\`\`\`
\`\`\`python check
lines = output.split()
test("خمسة عشر سطرًا", lambda: equal(len(lines), 15))
test("أول خمسة", lambda: equal(lines[:5], ["1", "2", "Fizz", "4", "Buzz"]))
test("الأخير FizzBuzz", lambda: equal(lines[-1], "FizzBuzz"))
test("الترتيب كاملًا", lambda: equal(lines, [("Fizz" * (n % 3 == 0) + "Buzz" * (n % 5 == 0)) or str(n) for n in range(1, 16)]))
\`\`\`
\`\`\`hint
ابدأ بالشرط الأضيق، وهو القسمة على 3 و5 معًا.
\`\`\`
:::
`;export{e as default};