import{b as e,o,s,v,w as i,x,y}from"./index-CTTNIVGm.js";import{a,c,d,l,s as f,u}from"./Workbench-DbaY_3UV.js";import{t}from"./Markdown-C28d8cQx.js";import{t as m}from"./Terminal-BynXgBKw.js";var h=i(x(),1),g=[{engine:`html`,name:`صفحة ويب`,about:`HTML وCSS وJavaScript في صفحة واحدة، كما يراها المتصفح.`,file:`index.html`,examples:[{name:`بطاقة تعريف`,idea:"ضع اسمك، ثم غيّر اللونين في `background`.",code:`<div class="card">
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
</style>`},{name:`زر يعدّ الضغطات`,idea:`أضف زرًا ثانيًا يعيد العدد إلى صفر.`,code:`<h1 id="count">0</h1>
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
<\/script>`},{name:`قائمة مهام`,idea:`اجعل الضغط على المهمة يحذفها بدل شطبها.`,code:`<h1>مهامي</h1>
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
<\/script>`},{name:`صفحة فارغة`,idea:"ابدأ بعنوان `<h1>` وفقرة `<p>`.",code:``}]},{engine:`js`,name:`JavaScript`,about:`لغة المتصفح. النتيجة تظهر بـ console.log.`,file:`script.js`,examples:[{name:`جدول الضرب`,idea:`غيّر الرقم 7، ثم اجعل الجدول يصل إلى 12.`,code:`const number = 7;

for (let i = 1; i <= 10; i++) {
  console.log(number + ' × ' + i + ' = ' + number * i);
}`},{name:`اسأل المستخدم`,idea:`اسأل سؤالًا ثالثًا، واستخدم جوابه في الرد.`,code:`const name = prompt('ما اسمك؟');
const year = prompt('في أي سنة وُلدت؟');

const age = new Date().getFullYear() - year;
console.log('أهلًا ' + name + '، عمرك حوالي ' + age);`},{name:`أغلى منتج`,idea:`اطبع أرخص منتج أيضًا.`,code:`const products = [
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

console.log('الأغلى:', top.name);`},{name:`ملف فارغ`,idea:"ابدأ بـ `console.log('مرحبا')`.",code:``}]},{engine:`python`,name:`Python`,about:`لغة سهلة للقراءة. أول تشغيل يحمّلها من الإنترنت.`,file:`main.py`,examples:[{name:`خمّن الرقم`,idea:`غيّر الأجوبة في خانة المستخدم حتى تصل إلى الرقم.`,code:`secret = 7

for turn in range(3):
    guess = int(input("خمّن رقمًا: "))
    if guess == secret:
        print("أحسنت!")
        break
    elif guess < secret:
        print("أكبر")
    else:
        print("أصغر")`},{name:`متوسط العلامات`,idea:"اطبع أعلى علامة وأدناها بـ `max` و`min`.",code:`marks = {"رياضيات": 88, "علوم": 92, "لغة": 75}

total = 0
for subject, mark in marks.items():
    print(subject, mark)
    total = total + mark

average = total / len(marks)
print("المتوسط:", average)`},{name:`عدّاد الكلمات`,idea:`ضع فقرة من عندك، واطبع أكثر كلمة تكررت.`,code:`text = "من جد وجد ومن زرع حصد ومن سار على الدرب وصل"

counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1

print(counts)`},{name:`ملف فارغ`,idea:'ابدأ بـ `print("مرحبا")`.',code:``}]},{engine:`sql`,name:`SQL`,about:`قاعدة بيانات متجر جاهزة، وتعود كما كانت مع كل تشغيل.`,file:`query.sql`,examples:[{name:`كل المنتجات`,idea:"أضف `where price < 50` قبل `order by`.",code:`select name, category, price
from products
order by price desc;`},{name:`من اشترى ماذا؟`,idea:"اعرض الطلبات المدفوعة فقط: `where orders.status = 'paid'`.",code:`select customers.name, products.name as product, order_items.quantity
from order_items
join orders on orders.id = order_items.order_id
join customers on customers.id = orders.customer_id
join products on products.id = order_items.product_id;`},{name:`أنشئ جدولك`,idea:`أضف عمودًا للتاريخ، ثم صفًا ثالثًا.`,code:`create table books (id int primary key, title text not null, pages int);

insert into books values
  (1, 'كليلة ودمنة', 320),
  (2, 'البخلاء', 410);

select * from books where pages > 350;`}]},{engine:`shell`,name:`Terminal وGit`,about:`جهاز وهمي للتدريب على الأوامر. ملفاتك الحقيقية ليست هنا.`,file:``,examples:[{name:`مجلد فيه ملفات`,idea:"اكتب `ls`، ثم ادخل إلى المجلد بـ `cd project`، ثم `cat notes.txt`.",code:`mkdir -p project/images
echo "أفكار للمشروع" > project/notes.txt
echo "<h1>أهلًا</h1>" > project/index.html`},{name:`مشروع Git`,idea:"ادخل بـ `cd site`، ثم `git log`، ثم عدّل ملفًا وجرّب `git status`.",code:`mkdir site
cd site
git init
echo "<h1>متجري</h1>" > index.html
git add .
git commit -m "أول صفحة"
cd ..`},{name:`جهاز فارغ`,idea:"اكتب `help` لترى كل الأوامر.",code:``}]},{engine:`ts`,name:`TypeScript`,about:`JavaScript مع أنواع تكشف الخطأ قبل التشغيل.`,file:`script.ts`,examples:[{name:`منتج بأنواع`,idea:"اكتب `price: 'غالٍ'` وشاهد الخطأ قبل أن يعمل الكود.",code:`interface Product {
  name: string;
  price: number;
}

function label(product: Product): string {
  return \`\${product.name}: \${product.price.toFixed(2)}\`;
}

console.log(label({ name: 'قلم', price: 2 }));`}]},{engine:`react`,name:`React`,about:`واجهات من مكوّنات. ابدأ بها بعد JavaScript.`,file:`App.tsx`,examples:[{name:`عدّاد`,idea:`أضف زرًا ينقص العدد، وامنعه من النزول تحت صفر.`,code:`import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <main>
      <h1>{count}</h1>
      <button onClick={() => setCount(count + 1)}>زد واحدًا</button>
    </main>
  );
}`}]}],_=o();function r({bench:e,example:o,onPick:s}){return _.jsxs(`div`,{className:`lab-examples`,children:[_.jsxs(`label`,{children:[_.jsx(`span`,{children:`ابدأ من مثال`}),_.jsxs(`select`,{value:o?.name??``,onChange:o=>s(e.examples.find(e=>e.name===o.target.value)),children:[!o&&_.jsx(`option`,{value:``,children:`الكود الذي كتبته`}),e.examples.map(e=>_.jsx(`option`,{children:e.name},e.name))]})]}),o&&_.jsxs(`p`,{children:[_.jsx(`strong`,{children:`جرّب: `}),_.jsx(t,{inline:!0,text:o.idea})]})]})}function p({bench:e}){let o=`lab#${e.engine}`,[v,i]=h.useState(()=>s.savedCode(o)??e.examples[0].code),[x,y]=h.useState(()=>e.examples.find(e=>e.code===v)),t=u({engine:e.engine,starter:``,solution:``,check:``,setup:``},v),m=()=>void t.run(!1);l(t.info.visual,v,m);let g=e=>{i(e),s.saveCode(o,e)};return _.jsxs(`section`,{className:`workbench lab-bench`,"aria-label":`محرر ${e.name}`,children:[_.jsx(r,{bench:e,example:x,onPick:e=>{y(e),g(e.code)}}),_.jsxs(`div`,{className:`panes`,children:[_.jsx(d,{lang:t.info.lang,value:v,label:`محرر ${e.name}`,errorAt:t.result?.error?.line,onChange:g,onSubmit:m}),_.jsx(a,{runner:t})]}),_.jsx(c,{runner:t}),_.jsxs(`div`,{className:`actions`,children:[_.jsx(`button`,{type:`button`,className:`primary`,disabled:t.busy,onClick:m,children:`شغّل الكود`}),_.jsx(f,{runner:t}),_.jsx(`button`,{type:`button`,disabled:!v.trim(),onClick:()=>function(e,o){let s=document.createElement(`a`);s.href=URL.createObjectURL(new Blob([o],{type:`text/plain`})),s.download=e,s.click(),setTimeout(()=>URL.revokeObjectURL(s.href),1e3)}(e.file,v),children:`نزّل الملف`}),_.jsxs(`span`,{className:`quiet`,children:[`كودك يُحفظ في هذا المتصفح تلقائيًا. و`,_.jsx(`kbd`,{dir:`ltr`,children:`Ctrl + Enter`}),` يشغّله.`]})]})]})}function b({bench:e}){let[o,s]=h.useState(e.examples[0]);return _.jsxs(`div`,{className:`lab-shell`,children:[_.jsx(r,{bench:e,example:o,onPick:s}),_.jsx(m,{kind:`shell`,setup:o.code},o.name)]})}function n(){let{engine:o}=e(),s=y(),i=g.find(e=>e.engine===o)??g[0];return _.jsxs(`main`,{className:`track lab`,children:[_.jsx(`title`,{children:`المختبر - مركز التعلّم`}),_.jsx(`h1`,{children:`المختبر`}),_.jsx(`p`,{className:`lead`,children:`اكتب أي كود وشغّله. لا علامات هنا ولا إجابة خاطئة، فجرّب براحتك.`}),_.jsx(`p`,{className:`quiet safe`,children:`الكود يعمل معزولًا داخل متصفحك: لا يصل إلى ملفات جهازك ولا إلى حساباتك. وإن علق أو تعطّل، نوقفه وتبدأ من جديد.`}),_.jsxs(`fieldset`,{className:`choices`,children:[_.jsx(`legend`,{children:`ماذا تريد أن تجرّب؟`}),g.map(e=>_.jsxs(`label`,{children:[_.jsx(`input`,{type:`radio`,name:`bench`,checked:e===i,onChange:()=>void s(`/lab/${e.engine}`,{replace:!0})}),_.jsx(`span`,{children:e.name})]},e.engine))]}),_.jsx(`p`,{children:i.about}),i.engine===`sql`&&_.jsxs(`p`,{className:`quiet`,children:[`الجداول الجاهزة: `,_.jsx(`code`,{dir:`ltr`,children:`customers`}),` العملاء، `,_.jsx(`code`,{dir:`ltr`,children:`products`}),` المنتجات، `,_.jsx(`code`,{dir:`ltr`,children:`orders`}),` الطلبات، `,_.jsx(`code`,{dir:`ltr`,children:`order_items`}),` محتوى كل طلب.`]}),i.engine===`shell`?_.jsx(b,{bench:i}):_.jsx(p,{bench:i},i.engine),_.jsxs(`p`,{children:[`تريد مهمة محددة، ومن يفحص حلك؟ `,_.jsx(v,{to:`/challenges`,children:`افتح التحديات`}),`.`]})]})}export{n as Lab};