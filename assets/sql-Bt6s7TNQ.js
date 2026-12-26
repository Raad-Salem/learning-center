const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./dist-Lb9-Zx61.js","./index-X7nFPJ1k.js","./index-BP_qgPrv.css"])))=>i.map(i=>d[i]);
import{h as e}from"./index-X7nFPJ1k.js";var t=`
create table customers (id int primary key, name text not null, city text not null, joined_at date not null);
create table products (id int primary key, name text not null, category text not null, price numeric(8,2) not null, stock int not null);
create table orders (id int primary key, customer_id int not null references customers(id), status text not null, created_at date not null);
create table order_items (order_id int not null references orders(id), product_id int not null references products(id), quantity int not null, primary key (order_id, product_id));
insert into customers values
 (1,'ليلى','عمّان','2025-01-12'),(2,'سامر','إربد','2025-02-03'),(3,'نور','عمّان','2025-03-20'),
 (4,'كريم','العقبة','2025-05-08'),(5,'هبة','الزرقاء','2025-07-15'),(6,'طارق','إربد','2025-09-01');
insert into products values
 (1,'Router AX3000','network',89.00,14),(2,'Switch 8-Port','network',45.50,30),(3,'USB-C Cable','accessories',7.25,200),
 (4,'Laptop Stand','accessories',24.00,0),(5,'Mechanical Keyboard','peripherals',62.00,18),(6,'Webcam HD','peripherals',39.90,7);
insert into orders values
 (101,1,'paid','2025-10-01'),(102,2,'paid','2025-10-04'),(103,1,'cancelled','2025-10-09'),
 (104,3,'paid','2025-11-02'),(105,4,'pending','2025-11-15'),(106,3,'paid','2025-12-01');
insert into order_items values
 (101,1,1),(101,3,4),(102,5,1),(103,6,2),(104,2,2),(104,3,10),(105,1,1),(106,5,2),(106,6,1);
`,n,r=Promise.resolve(),i=e=>({columns:e.fields.map(e=>e.name),rows:e.rows.map(t=>e.fields.map(e=>(e=>e==null?`NULL`:e instanceof Date?e.toISOString().replace(`T00:00:00.000Z`,``):typeof e==`object`?JSON.stringify(e):String(e))(t[e.name])))});async function a(e,n,r){return await e.exec(`rollback`).catch(()=>{}),await e.exec(`drop schema public cascade; create schema public;`),await e.exec(t+n),(await e.exec(r)).filter(e=>e.fields.length>0).map(i)}var o=e=>{let{message:t,position:n}=e;return{message:`ERROR: ${t}`,position:n?Number(n):void 0}},s=t=>{let s=r.then(async()=>{n||t.onStatus?.(`نشغّل PostgreSQL داخل المتصفح لأول مرة…`),n??=e(async()=>{let{PGlite:e}=await import(`./dist-Lb9-Zx61.js`);return{PGlite:e}},__vite__mapDeps([0,1,2]),import.meta.url).then(({PGlite:e})=>e.create());let r=await n;try{let e,n=[];try{e=await a(r,t.setup,t.code),t.check&&(n=(await r.exec(t.check)).map(i))}catch(e){let{message:n,position:r}=o(e);return{error:{message:n,line:r?t.code.slice(0,r).split(`
`).length:void 0},tests:[]}}if(!t.solution)return{tests:[],tables:e};let s=await a(r,t.setup,t.solution);if(t.check){let a=(await r.exec(t.check)).map(i);return{tables:[...e,...n],tests:[{name:`حالة قاعدة البيانات بعد التنفيذ مطابقة للمطلوب`,ok:JSON.stringify(n)===JSON.stringify(a)}]}}let c=e.at(-1),l=s.at(-1),u=/order\s+by/i.test(t.solution),d=e=>JSON.stringify(u?e:[...e].sort((e,t)=>e.join(`|`)<t.join(`|`)?-1:1));return{tables:e,tests:[{name:`الأعمدة المطلوبة وبالترتيب المطلوب`,ok:JSON.stringify(c?.columns)===JSON.stringify(l.columns),message:`المتوقَّع: ${l.columns.join(`, `)}`},{name:`الصفوف مطابقة للنتيجة المطلوبة`,ok:!!c&&d(c.rows)===d(l.rows),message:`المتوقَّع ${l.rows.length} صفوف، ونتيجتك ${c?.rows.length??0}. راجع الشروط والترتيب.`}]}}catch(e){return{error:{message:e.message},tests:[]}}});return r=s,s};export{s as sql};