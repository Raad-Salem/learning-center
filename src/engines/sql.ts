import type { PGlite, Results } from '@electric-sql/pglite';
import type { Engine, ResultTable } from './types.ts';

/** The shop database every SQL lesson starts from. */
export const SHOP = `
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
`;

let database: Promise<PGlite> | undefined;
let queue: Promise<unknown> = Promise.resolve();

const show = (value: unknown): string => {
  if (value === null || value === undefined) return 'NULL';
  if (value instanceof Date) return value.toISOString().replace('T00:00:00.000Z', '');
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
};

const toTable = (result: Results): ResultTable => ({
  columns: result.fields.map((f) => f.name),
  rows: result.rows.map((row) => result.fields.map((f) => show((row as Record<string, unknown>)[f.name]))),
});

async function execute(db: PGlite, setup: string, code: string): Promise<ResultTable[]> {
  await db.exec('rollback').catch(() => {});
  await db.exec('drop schema public cascade; create schema public;');
  await db.exec(SHOP + setup);
  return (await db.exec(code)).filter((r) => r.fields.length > 0).map(toTable);
}

const cleanError = (error: unknown) => {
  const { message, position } = error as { message: string; position?: string };
  return { message: `ERROR: ${message}`, position: position ? Number(position) : undefined };
};

/** Compares the learner's result with the reference answer, or runs `check` after both when the task changes data. */
export const sql: Engine = (request) => {
  const job = queue.then(async () => {
    if (!database) request.onStatus?.('نشغّل PostgreSQL داخل المتصفح لأول مرة…');
    database ??= import('@electric-sql/pglite').then(({ PGlite }) => PGlite.create());
    const db = await database;
    try {
      let tables: ResultTable[];
      let after: ResultTable[] = [];
      try {
        tables = await execute(db, request.setup, request.code);
        if (request.check) after = (await db.exec(request.check)).map(toTable);
      } catch (error) {
        const { message, position } = cleanError(error);
        return { error: { message, line: position ? request.code.slice(0, position).split('\n').length : undefined }, tests: [] };
      }
      if (!request.solution) return { tests: [], tables };

      const wanted = await execute(db, request.setup, request.solution);
      if (request.check) {
        const target = (await db.exec(request.check)).map(toTable);
        return {
          tables: [...tables, ...after],
          tests: [{ name: 'حالة قاعدة البيانات بعد التنفيذ مطابقة للمطلوب', ok: JSON.stringify(after) === JSON.stringify(target) }],
        };
      }

      const mine = tables.at(-1);
      const target = wanted.at(-1)!;
      const ordered = /order\s+by/i.test(request.solution);
      const normal = (rows: string[][]) => JSON.stringify(ordered ? rows : [...rows].sort((a, b) => (a.join('|') < b.join('|') ? -1 : 1)));
      return {
        tables,
        tests: [
          {
            name: 'الأعمدة المطلوبة وبالترتيب المطلوب',
            ok: JSON.stringify(mine?.columns) === JSON.stringify(target.columns),
            message: `المتوقَّع: ${target.columns.join(', ')}`,
          },
          {
            name: 'الصفوف مطابقة للنتيجة المطلوبة',
            ok: !!mine && normal(mine.rows) === normal(target.rows),
            message: `المتوقَّع ${target.rows.length} صفوف، ونتيجتك ${mine?.rows.length ?? 0}. راجع الشروط والترتيب.`,
          },
        ],
      };
    } catch (error) {
      return { error: { message: (error as Error).message }, tests: [] };
    }
  });
  queue = job;
  return job;
};
