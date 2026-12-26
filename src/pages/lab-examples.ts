import type { EngineId } from '../content/types.ts';

export interface Example {
  name: string;
  /** Something small to change next, so nobody stares at finished code. */
  idea: string;
  code: string;
}

export interface Bench {
  engine: EngineId;
  name: string;
  about: string;
  /** What the downloaded file is called. */
  file: string;
  examples: Example[];
}

export const benches: Bench[] = [
  {
    engine: 'html',
    name: 'صفحة ويب',
    about: 'HTML وCSS وJavaScript في صفحة واحدة، كما يراها المتصفح.',
    file: 'index.html',
    examples: [
      {
        name: 'بطاقة تعريف',
        idea: 'ضع اسمك، ثم غيّر اللونين في `background`.',
        code: `<div class="card">
  <h1>ليلى</h1>
  <p>أتعلّم البرمجة من الصفر</p>
  <a href="#">تواصل معي</a>
</div>

<style>
  .card {
    background: linear-gradient(teal, midnightblue);
    color: white;
    padding: 32px;
    border-radius: 20px;
    text-align: center;
  }
  a {
    color: gold;
  }
</style>`,
      },
      {
        name: 'زر يعدّ الضغطات',
        idea: 'أضف زرًا ثانيًا يعيد العدد إلى صفر.',
        code: `<h1 id="count">0</h1>
<button id="add">اضغطني</button>

<style>
  body { text-align: center; }
  h1 { font-size: 64px; margin: 16px; }
  button { font-size: 20px; padding: 10px 24px; }
</style>

<script>
  let count = 0;
  const title = document.querySelector('#count');

  document.querySelector('#add').addEventListener('click', () => {
    count = count + 1;
    title.textContent = count;
  });
</script>`,
      },
      {
        name: 'قائمة مهام',
        idea: 'اجعل الضغط على المهمة يحذفها بدل شطبها.',
        code: `<h1>مهامي</h1>
<form>
  <input name="task" placeholder="مهمة جديدة" required>
  <button>أضف</button>
</form>
<ul></ul>

<style>
  li { cursor: pointer; padding: 6px; }
  .done { text-decoration: line-through; opacity: 0.5; }
</style>

<script>
  const form = document.querySelector('form');
  const list = document.querySelector('ul');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const item = document.createElement('li');
    item.textContent = form.task.value;
    item.addEventListener('click', () => item.classList.toggle('done'));
    list.append(item);
    form.reset();
  });
</script>`,
      },
      { name: 'صفحة فارغة', idea: 'ابدأ بعنوان `<h1>` وفقرة `<p>`.', code: '' },
    ],
  },
  {
    engine: 'js',
    name: 'JavaScript',
    about: 'لغة المتصفح. النتيجة تظهر بـ console.log.',
    file: 'script.js',
    examples: [
      {
        name: 'جدول الضرب',
        idea: 'غيّر الرقم 7، ثم اجعل الجدول يصل إلى 12.',
        code: `const number = 7;

for (let i = 1; i <= 10; i++) {
  console.log(number + ' × ' + i + ' = ' + number * i);
}`,
      },
      {
        name: 'اسأل المستخدم',
        idea: 'اسأل سؤالًا ثالثًا، واستخدم جوابه في الرد.',
        code: `const name = prompt('ما اسمك؟');
const year = prompt('في أي سنة وُلدت؟');

const age = new Date().getFullYear() - year;
console.log('أهلًا ' + name + '، عمرك حوالي ' + age);`,
      },
      {
        name: 'أغلى منتج',
        idea: 'اطبع أرخص منتج أيضًا.',
        code: `const products = [
  { name: 'قلم', price: 2 },
  { name: 'حقيبة', price: 35 },
  { name: 'دفتر', price: 5 },
];

let top = products[0];
for (const product of products) {
  if (product.price > top.price) {
    top = product;
  }
}

console.log('الأغلى:', top.name);`,
      },
      { name: 'ملف فارغ', idea: "ابدأ بـ `console.log('مرحبا')`.", code: '' },
    ],
  },
  {
    engine: 'python',
    name: 'Python',
    about: 'لغة سهلة للقراءة. أول تشغيل يحمّلها من الإنترنت.',
    file: 'main.py',
    examples: [
      {
        name: 'خمّن الرقم',
        idea: 'غيّر الأجوبة في خانة المستخدم حتى تصل إلى الرقم.',
        code: `secret = 7

for turn in range(3):
    guess = int(input("خمّن رقمًا: "))
    if guess == secret:
        print("أحسنت!")
        break
    elif guess < secret:
        print("أكبر")
    else:
        print("أصغر")`,
      },
      {
        name: 'متوسط العلامات',
        idea: 'اطبع أعلى علامة وأدناها بـ `max` و`min`.',
        code: `marks = {"رياضيات": 88, "علوم": 92, "لغة": 75}

total = 0
for subject, mark in marks.items():
    print(subject, mark)
    total = total + mark

average = total / len(marks)
print("المتوسط:", average)`,
      },
      {
        name: 'عدّاد الكلمات',
        idea: 'ضع فقرة من عندك، واطبع أكثر كلمة تكررت.',
        code: `text = "من جد وجد ومن زرع حصد ومن سار على الدرب وصل"

counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1

print(counts)`,
      },
      { name: 'ملف فارغ', idea: 'ابدأ بـ `print("مرحبا")`.', code: '' },
    ],
  },
  {
    engine: 'sql',
    name: 'SQL',
    about: 'قاعدة بيانات متجر جاهزة، وتعود كما كانت مع كل تشغيل.',
    file: 'query.sql',
    examples: [
      { name: 'كل المنتجات', idea: 'أضف `where price < 50` قبل `order by`.', code: 'select name, category, price\nfrom products\norder by price desc;' },
      {
        name: 'من اشترى ماذا؟',
        idea: "اعرض الطلبات المدفوعة فقط: `where orders.status = 'paid'`.",
        code: `select customers.name, products.name as product, order_items.quantity
from order_items
join orders on orders.id = order_items.order_id
join customers on customers.id = orders.customer_id
join products on products.id = order_items.product_id;`,
      },
      { name: 'أنشئ جدولك', idea: 'أضف عمودًا للتاريخ، ثم صفًا ثالثًا.', code: "create table books (id int primary key, title text not null, pages int);\n\ninsert into books values\n  (1, 'كليلة ودمنة', 320),\n  (2, 'البخلاء', 410);\n\nselect * from books where pages > 350;" },
    ],
  },
  {
    engine: 'shell',
    name: 'Terminal وGit',
    about: 'جهاز وهمي للتدريب على الأوامر. ملفاتك الحقيقية ليست هنا.',
    file: '',
    examples: [
      { name: 'مجلد فيه ملفات', idea: 'اكتب `ls`، ثم ادخل إلى المجلد بـ `cd project`، ثم `cat notes.txt`.', code: 'mkdir -p project/images\necho "أفكار للمشروع" > project/notes.txt\necho "<h1>أهلًا</h1>" > project/index.html' },
      { name: 'مشروع Git', idea: 'ادخل بـ `cd site`، ثم `git log`، ثم عدّل ملفًا وجرّب `git status`.', code: 'mkdir site\ncd site\ngit init\necho "<h1>متجري</h1>" > index.html\ngit add .\ngit commit -m "أول صفحة"\ncd ..' },
      { name: 'جهاز فارغ', idea: 'اكتب `help` لترى كل الأوامر.', code: '' },
    ],
  },
  {
    engine: 'ts',
    name: 'TypeScript',
    about: 'JavaScript مع أنواع تكشف الخطأ قبل التشغيل.',
    file: 'script.ts',
    examples: [
      { name: 'منتج بأنواع', idea: "اكتب `price: 'غالٍ'` وشاهد الخطأ قبل أن يعمل الكود.", code: "interface Product {\n  name: string;\n  price: number;\n}\n\nfunction label(product: Product): string {\n  return `${product.name}: ${product.price.toFixed(2)}`;\n}\n\nconsole.log(label({ name: 'قلم', price: 2 }));" },
    ],
  },
  {
    engine: 'react',
    name: 'React',
    about: 'واجهات من مكوّنات. ابدأ بها بعد JavaScript.',
    file: 'App.tsx',
    examples: [
      { name: 'عدّاد', idea: 'أضف زرًا ينقص العدد، وامنعه من النزول تحت صفر.', code: "import { useState } from 'react';\n\nexport default function App() {\n  const [count, setCount] = useState(0);\n  return (\n    <main>\n      <h1>{count}</h1>\n      <button onClick={() => setCount(count + 1)}>زد واحدًا</button>\n    </main>\n  );\n}" },
    ],
  },
];
