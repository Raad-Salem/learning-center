var e=`---\r
title: JavaScript\r
summary: تحديات من أول متغير حتى معالجة القوائم.\r
minutes: 60\r
---\r
## أول خطوة\r
\r
:::exercise js كم عمرك بالأيام؟\r
عندك العمر بالسنوات في \`age\`. اطبع العمر بالأيام، على أساس أن السنة 365 يومًا. اترك الحساب للجهاز.\r
\`\`\`js starter\r
const age = 20;\r
\r
\`\`\`\r
\`\`\`js solution\r
const age = 20;\r
console.log(age * 365);\r
\`\`\`\r
\`\`\`js check\r
test('الناتج 7300', () => equal(logs.at(-1), '7300'))\r
test('الحساب من المتغير \`age\`', () => /age\\s*\\*\\s*365|365\\s*\\*\\s*age/.test(source))\r
\`\`\`\r
:::\r
\r
:::exercise js أصلح رسالة الترحيب\r
الكود فيه ثلاثة أخطاء. شغّله، واقرأ كل رسالة، وأصلح خطأ في كل مرة. المطلوب أن يطبع \`أهلًا يا سامر\`.\r
\`\`\`js starter\r
const name = 'سامر;\r
const greeting = 'أهلًا يا ' + nam;\r
console.lgo(greeting);\r
\`\`\`\r
\`\`\`js solution\r
const name = 'سامر';\r
const greeting = 'أهلًا يا ' + name;\r
console.log(greeting);\r
\`\`\`\r
\`\`\`js check\r
test('يطبع: أهلًا يا سامر', () => equal(logs[0], 'أهلًا يا سامر'))\r
test('الاسم ما زال في متغير', () => /const name = /.test(source) && /\\+\\s*name|\\$\\{name\\}/.test(source))\r
\`\`\`\r
:::\r
\r
:::exercise js ناجح أم راسب؟\r
أكمل الدالة لترجع \`ناجح\` إذا كانت العلامة 50 أو أكثر، و\`راسب\` إذا كانت أقل.\r
\`\`\`js starter\r
function result(mark) {\r
\r
}\r
\r
console.log(result(72));\r
\`\`\`\r
\`\`\`js solution\r
function result(mark) {\r
  if (mark >= 50) {\r
    return 'ناجح';\r
  }\r
  return 'راسب';\r
}\r
\r
console.log(result(72));\r
\`\`\`\r
\`\`\`js check\r
test('72 ناجح', () => equal(result(72), 'ناجح'))\r
test('30 راسب', () => equal(result(30), 'راسب'))\r
test('50 ناجح، فهي الحد نفسه', () => equal(result(50), 'ناجح'))\r
\`\`\`\r
\`\`\`hint\r
استخدم \`return\` لا \`console.log\`. الدالة ترجع الجواب، والسطر الأخير يطبعه.\r
\`\`\`\r
:::\r
\r
## تمرّن\r
\r
:::exercise js عدّ تنازلي\r
اطبع الأرقام من 5 إلى 1، كل رقم في سطر، ثم \`انطلق!\`. استخدم حلقة.\r
\`\`\`js starter\r
\r
\`\`\`\r
\`\`\`js solution\r
for (let i = 5; i >= 1; i--) {\r
  console.log(i);\r
}\r
console.log('انطلق!');\r
\`\`\`\r
\`\`\`js check\r
test('الأسطر الستة بالترتيب', () => equal(logs, ['5', '4', '3', '2', '1', 'انطلق!']))\r
test('استخدمت حلقة', () => /\\b(for|while)\\b/.test(source))\r
\`\`\`\r
\`\`\`hint\r
الحلقة تستطيع أن تنزل: ابدأ من \`5\`، واستمر ما دام \`i >= 1\`، وانقص بـ \`i--\`.\r
\`\`\`\r
:::\r
\r
:::exercise js مجموع السلة\r
اكتب الدالة \`total\` التي تستقبل قائمة أسعار وترجع مجموعها. القائمة الفارغة مجموعها 0.\r
\`\`\`js starter\r
function total(prices) {\r
\r
}\r
\r
console.log(total([5, 10, 2]));\r
\`\`\`\r
\`\`\`js solution\r
function total(prices) {\r
  let sum = 0;\r
  for (const price of prices) {\r
    sum = sum + price;\r
  }\r
  return sum;\r
}\r
\r
console.log(total([5, 10, 2]));\r
\`\`\`\r
\`\`\`js check\r
test('مجموع 5 و10 و2 هو 17', () => equal(total([5, 10, 2]), 17))\r
test('قائمة من عنصر واحد', () => equal(total([8]), 8))\r
test('القائمة الفارغة مجموعها 0', () => equal(total([]), 0))\r
\`\`\`\r
:::\r
\r
:::exercise js احسب الكلمات\r
اكتب \`countWords(text)\` لترجع عدد الكلمات في النص. انتبه للمسافات الزائدة، فهي ليست كلمات.\r
\`\`\`js starter\r
function countWords(text) {\r
\r
}\r
\r
console.log(countWords('أنا أتعلم  JavaScript '));\r
\`\`\`\r
\`\`\`js solution\r
function countWords(text) {\r
  return text.split(' ').filter((word) => word !== '').length;\r
}\r
\r
console.log(countWords('أنا أتعلم  JavaScript '));\r
\`\`\`\r
\`\`\`js check\r
test('جملة عادية', () => equal(countWords('صباح الخير يا عالم'), 4))\r
test('مسافات زائدة في الوسط والآخر', () => equal(countWords(' أنا   هنا '), 2))\r
test('نص فارغ', () => equal(countWords(''), 0))\r
\`\`\`\r
\`\`\`hint\r
\`text.split(' ')\` يقسم النص عند كل مسافة، والمسافات المتتالية تعطي نصوصًا فارغة. احذفها بـ \`filter\`.\r
\`\`\`\r
:::\r
\r
:::exercise js المنتجات المتوفرة\r
من قائمة المنتجات، ارجع **أسماء** المتوفر منها فقط، أي الذي \`stock\` فيه أكبر من صفر.\r
\`\`\`js starter\r
function available(products) {\r
\r
}\r
\r
console.log(available([\r
  { name: 'قلم', stock: 4 },\r
  { name: 'دفتر', stock: 0 },\r
]));\r
\`\`\`\r
\`\`\`js solution\r
function available(products) {\r
  return products.filter((product) => product.stock > 0).map((product) => product.name);\r
}\r
\r
console.log(available([\r
  { name: 'قلم', stock: 4 },\r
  { name: 'دفتر', stock: 0 },\r
]));\r
\`\`\`\r
\`\`\`js check\r
const list = [{ name: 'أ', stock: 1 }, { name: 'ب', stock: 0 }, { name: 'ج', stock: 9 }]\r
test('أسماء المتوفر فقط', () => equal(available(list), ['أ', 'ج']))\r
test('لا شيء متوفر', () => equal(available([{ name: 'ب', stock: 0 }]), []))\r
test('القائمة الأصلية لم تتغير', () => equal(list.length, 3))\r
\`\`\`\r
\`\`\`hint\r
خطوتان: \`filter\` تختار، ثم \`map\` تأخذ الاسم من كل واحد.\r
\`\`\`\r
:::\r
\r
## أصعب قليلًا\r
\r
:::exercise js أكثر حرف تكرارًا\r
اكتب \`mostCommon(text)\` لترجع أكثر حرف تكرر في النص. لا تحسب المسافات. وإن تساوى حرفان، فارجع الذي ظهر أولًا.\r
\`\`\`js starter\r
function mostCommon(text) {\r
\r
}\r
\r
console.log(mostCommon('banana'));\r
\`\`\`\r
\`\`\`js solution\r
function mostCommon(text) {\r
  const counts = {};\r
  for (const letter of text) {\r
    if (letter !== ' ') counts[letter] = (counts[letter] ?? 0) + 1;\r
  }\r
  let best;\r
  for (const letter of text) {\r
    if (letter !== ' ' && (best === undefined || counts[letter] > counts[best])) best = letter;\r
  }\r
  return best;\r
}\r
\r
console.log(mostCommon('banana'));\r
\`\`\`\r
\`\`\`js check\r
test('banana ← a', () => equal(mostCommon('banana'), 'a'))\r
test('المسافة ليست حرفًا', () => equal(mostCommon('a b c   b'), 'b'))\r
test('عند التساوي، الذي ظهر أولًا', () => equal(mostCommon('xyyx'), 'x'))\r
\`\`\`\r
\`\`\`hint\r
مرّتان على النص: الأولى تعدّ كل حرف في كائن، والثانية تبحث عن أكبر عدد.\r
\`\`\`\r
:::\r
\r
:::exercise js كلمة سر قوية\r
اكتب \`problems(password)\` لترجع قائمة بما ينقص كلمة السر. الرسائل بهذا الترتيب:\r
\r
- \`قصيرة\` إن كانت أقل من 8 حروف.\r
- \`بلا أرقام\` إن لم يكن فيها رقم.\r
- \`بلا حرف كبير\` إن لم يكن فيها حرف من A إلى Z.\r
\r
إن كانت سليمة، فارجع قائمة فارغة.\r
\`\`\`js starter\r
function problems(password) {\r
  const found = [];\r
\r
  return found;\r
}\r
\r
console.log(problems('abc'));\r
\`\`\`\r
\`\`\`js solution\r
function problems(password) {\r
  const found = [];\r
  if (password.length < 8) found.push('قصيرة');\r
  if (!/[0-9]/.test(password)) found.push('بلا أرقام');\r
  if (!/[A-Z]/.test(password)) found.push('بلا حرف كبير');\r
  return found;\r
}\r
\r
console.log(problems('abc'));\r
\`\`\`\r
\`\`\`js check\r
test('abc فيها المشاكل الثلاث', () => equal(problems('abc'), ['قصيرة', 'بلا أرقام', 'بلا حرف كبير']))\r
test('طويلة بلا أرقام', () => equal(problems('Longpassword'), ['بلا أرقام']))\r
test('كلمة سليمة', () => equal(problems('Sunny2026day'), []))\r
test('ثمانية حروف تكفي', () => equal(problems('Abcdefg1'), []))\r
\`\`\`\r
\`\`\`hint\r
لمعرفة هل في النص رقم: \`/[0-9]/.test(password)\`.\r
\`\`\`\r
:::\r
`;export{e as default};