import type { EngineId } from '../content/types.ts';

interface Rule {
  when: RegExp;
  /** Plain Arabic for a beginner: what happened, then what to do. Markdown. */
  say: string | ((match: RegExpExecArray, code: string) => string);
}

/** How many single-letter slips separate two words. A swapped pair counts as one. */
function distance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) rows[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      rows[i]![j] = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i]![j] = Math.min(rows[i]![j]!, rows[i - 2]![j - 2]! + 1);
    }
  }
  return rows[a.length]![b.length]!;
}

/** The known word closest to a mistyped one, if any is close enough to be worth suggesting. */
export function nearest(typed: string, known: Iterable<string>): string | undefined {
  let best: { word: string; far: number } | undefined;
  for (const word of known) {
    if (word === typed) continue;
    const far = word.toLowerCase() === typed.toLowerCase() ? 0.5 : distance(typed.toLowerCase(), word.toLowerCase());
    if (far <= Math.min(2, typed.length / 3 + 0.4) && (!best || far < best.far)) best = { word, far };
  }
  return best?.word;
}

const words = (code: string) => new Set(code.match(/[\p{L}_$][\p{L}\p{N}_$]*/gu) ?? []);
const without = (set: Set<string>, word: string) => {
  set.delete(word);
  return set;
};
const meant = (typed: string, known: Iterable<string>) => {
  const near = nearest(typed, known);
  return near ? ` هل قصدت \`${near}\`؟` : '';
};

const JS_NAMES = 'console document window Math JSON Object Array String Number Boolean Date Promise Map Set fetch setTimeout setInterval parseInt parseFloat undefined null true false function return const let'.split(' ');
const JS_MEMBERS = 'log error warn table length push pop shift unshift map filter reduce forEach find findIndex some every includes indexOf join split slice splice sort reverse concat toUpperCase toLowerCase trim replace replaceAll startsWith endsWith padStart toFixed toString keys values entries assign parse stringify floor ceil round random max min abs querySelector querySelectorAll addEventListener getElementById createElement append remove textContent then catch json'.split(' ');
const PY_NAMES = 'print input len range int float str list dict set tuple bool sum min max sorted enumerate zip abs round type open True False None def return for while if elif else import from in not and or'.split(' ');
const PY_MEMBERS = 'append extend insert remove pop clear index count sort reverse copy keys values items get update upper lower strip split join replace startswith endswith find format title add'.split(' ');
const SHELL_NAMES = 'pwd ls cd mkdir touch cat echo cp mv rm rmdir head tail grep wc sort find history git clear help'.split(' ');

const names: Record<string, string> = { "'": 'علامة الاقتباس', '"': 'علامة الاقتباس', '(': 'القوس `(`', '[': 'القوس `[`', '{': 'القوس `{`' };
const kinds: Record<string, string> = { int: 'رقم صحيح', float: 'رقم عشري', str: 'نص', list: 'قائمة', dict: 'قاموس', NoneType: '`None` (لا شيء)', tuple: 'صف tuple', bool: 'قيمة صح/خطأ', set: 'مجموعة', function: 'دالة' };
const kind = (type: string) => kinds[type] ?? `\`${type}\``;

const curly = (code: string) => /[‘’“”]/.test(code);
const CURLY = 'في الكود علامات اقتباس مائلة مثل `“` أو `’`. غالبًا نسختها من محادثة أو مستند. اكتبها من لوحة المفاتيح: `"` أو `\'`.';

const js: Rule[] = [
  { when: /^ReferenceError: (\S+) is not defined/, say: ([, name = ''], code) => `الاسم \`${name}\` غير معروف. إما أن فيه خطأ إملائيًا، أو أنك لم تعرّفه بـ \`let\` أو \`const\`.${meant(name, [...without(words(code), name), ...JS_NAMES]) || ' وإن كان نصًا، فضعه بين علامتي اقتباس.'}` },
  { when: /Cannot access '(.+?)' before initialization/, say: ([, name]) => `استخدمت \`${name}\` في سطر يسبق سطر تعريفه. انقل التعريف إلى الأعلى.` },
  { when: /Assignment to constant variable/, say: 'حاولت تغيير متغير عرّفته بـ `const`، وهو ثابت. إن كانت قيمته ستتغير، فعرّفه بـ `let`.' },
  { when: /Identifier '(.+?)' has already been declared/, say: ([, name]) => `عرّفت \`${name}\` مرتين. لتغيير قيمته اكتب \`${name} = ...\` بلا \`let\`، أو اختر اسمًا آخر.` },
  { when: /Cannot read properties of (undefined|null) \(reading '(.+?)'\)/, say: ([, empty, name]) => `طلبت \`.${name}\` من شيء قيمته \`${empty}\`، أي أنه فارغ. المشكلة في ما قبل النقطة: اطبعه بـ \`console.log\` لتعرف لماذا لم تصله قيمة.` },
  { when: /^TypeError: (.+?) is not a function/, say: ([, name = ''], code) => {
    const last = name.split('.').at(-1)!.replace(/\W/g, '');
    return `وضعت \`()\` بعد \`${name}\` لتشغّله، لكنه ليس دالة.${name.includes('.') ? meant(last, JS_MEMBERS) || ' تأكد من الاسم، ومن نوع القيمة قبل النقطة.' : meant(last, without(words(code), last)) || ' ربما خزّنت فيه قيمة أخرى بالاسم نفسه.'}`;
  } },
  { when: /is not iterable/, say: 'حاولت المرور على عناصر شيء ليس قائمة. الحلقة `for...of` والنشر `...` يحتاجان مصفوفة أو نصًا.' },
  { when: /Maximum call stack size exceeded/, say: 'دالة تنادي نفسها بلا توقف. أضف شرطًا يوقفها.' },
  { when: /Missing initializer in const/, say: 'المتغير `const` يحتاج قيمة عند تعريفه: `const x = 5`.' },
  { when: /Invalid left-hand side in assignment/, say: 'ما على يسار `=` يجب أن يكون اسم متغير. وللمقارنة استخدم `===`.' },
  { when: /not valid JSON|in JSON at/, say: 'النص الذي حاولت قراءته ليس JSON سليمًا. في JSON تُكتب الأسماء والنصوص بين علامتي `"`. وإن بدأ بـ `<` فقد وصلتك صفحة HTML بدل البيانات.' },
  { when: /Failed to fetch|NetworkError/, say: 'لم يصل الطلب إلى الخادم. تأكد من الإنترنت ومن العنوان، وقد يكون الموقع لا يسمح بالطلبات من مواقع أخرى (CORS).' },
  { when: /Unterminated string/, say: 'نص بدأ بعلامة اقتباس ولم يُغلق. أضف العلامة نفسها في آخره.' },
  { when: /Unterminated template/, say: 'نص بدأ بالعلامة `` ` `` ولم يُغلق. أضفها في آخره.' },
  { when: /Unexpected token, expected "(.+?)"/, say: ([, token], code) => {
    if (curly(code)) return CURLY;
    if (token === ')' || token === '(' || token === ',') return 'توقّف الفهم هنا لأن قوسًا أو فاصلة ناقصة. عُدّ الأقواس: كل `(` لها `)`، وكل `[` لها `]`، وكل `{` لها `}`. وبين العناصر فاصلة.';
    return `ينقص الرمز \`${token}\` قبل هذا المكان. قد تكون قيمتان متجاورتان بلا عملية بينهما.`;
  } },
  { when: /Unexpected token|Invalid or unexpected token/, say: (_, code) => (curly(code) ? CURLY : 'هنا رمز لم يكن متوقعًا. انظر إلى هذا السطر والذي قبله: قوس زائد أو ناقص، أو كلمة محجوزة استُخدمت اسمًا، أو اسم يبدأ برقم.') },
];

const python: Rule[] = [
  { when: /^NameError: name '(.+?)' is not defined/, say: ([, name = ''], code) => `الاسم \`${name}\` غير معروف. إما أن فيه خطأ إملائيًا، أو أنك لم تعطه قيمة قبل هذا السطر.${meant(name, [...without(words(code), name), ...PY_NAMES]) || ' وإن كان نصًا، فضعه بين علامتي اقتباس.'}` },
  { when: /^UnboundLocalError: cannot access local variable '(.+?)'/, say: ([, name]) => `غيّرت \`${name}\` داخل الدالة، فاعتبرته Python متغيرًا جديدًا خاصًا بها وليس له قيمة بعد. مرّره للدالة وأرجع القيمة الجديدة.` },
  { when: /expected an indented block/, say: 'السطر بعد `:` يجب أن يبدأ بأربع مسافات، ليعرف Python أنه داخل الكتلة.' },
  { when: /unexpected indent/, say: 'في أول هذا السطر مسافات لا داعي لها. المسافات في Python لها معنى: احذفها إن لم يكن السطر داخل كتلة.' },
  { when: /unindent does not match|^TabError/, say: 'المسافات في أول الأسطر غير متساوية. استخدم أربع مسافات لكل مستوى، ولا تخلطها بـ Tab.' },
  { when: /expected ':'/, say: 'تنقص النقطتان `:` في آخر السطر. تأتيان بعد `if` و`for` و`while` و`def` و`else`.' },
  { when: /'(.)' was never closed/, say: ([, mark = '']) => `${names[mark] ?? 'قوس'} فُتح ولم يُغلق.` },
  { when: /unterminated (triple-quoted )?(f-)?string/, say: 'نص بدأ بعلامة اقتباس ولم يُغلق. أضف العلامة نفسها في آخره.' },
  { when: /Missing parentheses in call to 'print'/, say: 'اكتب ما تريد طباعته بين قوسين: `print("مرحبا")`.' },
  { when: /Maybe you meant '=='/, say: 'علامة `=` واحدة تعطي قيمة. للمقارنة داخل `if` استخدم `==`.' },
  { when: /Perhaps you forgot a comma/, say: 'تنقص فاصلة `,` بين عنصرين في هذا السطر.' },
  { when: /invalid character/, say: (_, code) => (curly(code) ? CURLY : 'في السطر رمز لا تعرفه Python، مثل فاصلة عربية `،`. استخدم رموز لوحة المفاتيح الإنجليزية.') },
  { when: /invalid decimal literal/, say: 'اسم المتغير لا يبدأ برقم. وبين الرقم والاسم تحتاج عملية مثل `*`.' },
  { when: /^SyntaxError/, say: 'لم تفهم Python هذا السطر. راجع: `:` في آخره، والأقواس، وعلامات الاقتباس، وهل نسيت عملية بين قيمتين؟' },
  { when: /can only concatenate str \(not "(.+?)"\)/, say: ([, type = '']) => `علامة \`+\` لا تلصق نصًا مع ${kind(type)}. حوّله بـ \`str(...)\`، أو استخدم f-string: \`f"العدد {n}"\`.` },
  { when: /unsupported operand type\(s\) for (.+?): '(.+?)' and '(.+?)'/, say: ([, op, a = '', b = '']) => `العملية \`${op}\` لا تعمل بين ${kind(a)} و${kind(b)}. إن كان الرقم مكتوبًا كنص، فحوّله بـ \`int(...)\`.` },
  { when: /not supported between instances of '(.+?)' and '(.+?)'/, say: ([, a = '', b = '']) => `لا يمكن مقارنة ${kind(a)} مع ${kind(b)}. حوّل أحدهما ليصبحا من النوع نفسه.` },
  { when: /missing \d+ required positional arguments?: (.+)/, say: ([, which]) => `ناديت الدالة بلا كل القيم التي تحتاجها. الناقص: ${which!.replaceAll("'", '`').replace(/ and /g, ' و')}.` },
  { when: /takes (\d+) positional arguments? but (\d+) (?:was|were) given/, say: ([, wants, got]) => `الدالة تستقبل ${wants} وأعطيتها ${got}. راجع ما بين القوسين عند تعريفها وعند ندائها.` },
  { when: /'(.+?)' object is not callable/, say: ([, type = '']) => `وضعت \`()\` بعد ${kind(type)} وليس بعد دالة. ربما سمّيت متغيرًا باسم دالة مثل \`list\` أو \`sum\`.` },
  { when: /'(.+?)' object is not (?:subscriptable|iterable)|non-iterable (\S+)/, say: ([, a, b]) => `استخدمت ${kind(a ?? b ?? '')} كأنه قائمة. اطبع المتغير لتعرف ما فيه فعلًا.` },
  { when: /does not support item assignment/, say: 'النص لا يتغير حرفًا حرفًا. أنشئ نصًا جديدًا، مثل `text.replace("a", "b")`.' },
  { when: /^IndexError/, say: 'طلبت عنصرًا رقمه أكبر من طول القائمة. العدّ يبدأ من 0، فآخر عنصر رقمه `len(...) - 1`.' },
  { when: /^KeyError: (.+)/, say: ([, key]) => `المفتاح \`${key}\` غير موجود في القاموس. استخدم \`.get(${key})\` إن كان غيابه عاديًا.` },
  { when: /invalid literal for int\(\)|could not convert string to float/, say: 'النص الذي أردت تحويله ليس رقمًا.' },
  { when: /^ZeroDivisionError/, say: 'القسمة على صفر غير ممكنة. افحص المقام قبل القسمة.' },
  { when: /'(.+?)' object has no attribute '(.+?)'/, say: ([, type = '', name = '']) => (name === 'length' || name === 'size' ? 'لمعرفة الطول في Python اكتب `len(x)`.' : name === 'push' ? 'لإضافة عنصر إلى قائمة في Python استخدم `append`.' : `لا يوجد \`.${name}\` في ${kind(type)}.${meant(name, PY_MEMBERS)}`) },
  { when: /^ModuleNotFoundError: No module named '(.+?)'/, say: ([, name = '']) => `المكتبة \`${name}\` غير موجودة هنا.${meant(name, ['math', 'random', 'json', 'datetime', 're', 'collections', 'itertools', 'statistics', 'csv', 'os', 'sys', 'time', 'string'])} المكتبات التي تأتي مع Python تعمل، مثل \`math\` و\`random\`.` },
  { when: /^FileNotFoundError/, say: 'الملف غير موجود. هنا قرص فارغ، فأنشئ الملف أولًا بـ `open("name.txt", "w")`.' },
  { when: /^RecursionError/, say: 'دالة تنادي نفسها بلا توقف. أضف شرطًا يوقفها.' },
];

const SQL_NAMES = 'customers products orders order_items id name city joined_at category price stock customer_id status created_at order_id product_id quantity'.split(' ');
const sql: Rule[] = [
  { when: /relation "(.+?)" does not exist/, say: ([, name = ''], code) => `لا يوجد جدول اسمه \`${name}\`.${meant(name, [...without(words(code), name), ...SQL_NAMES])}` },
  { when: /column "(.+?)" does not exist/, say: ([, name = '']) => `لا يوجد عمود اسمه \`${name}\`.${meant(name.split('.').at(-1)!, SQL_NAMES)} وتذكّر: النصوص بين علامتي \`'\` المفردتين، أما \`"\` فلأسماء الأعمدة.` },
  { when: /syntax error at or near "(.+?)"/, say: ([, near]) => `توقف الفهم عند \`${near}\`. الخطأ غالبًا قبله مباشرة: فاصلة زائدة أو ناقصة، أو كلمة مكتوبة خطأ. والترتيب هو: \`select\` ثم \`from\` ثم \`where\` ثم \`group by\` ثم \`order by\`.` },
  { when: /syntax error at end of input/, say: 'الاستعلام انتهى قبل أن يكتمل. ربما قوس لم يُغلق أو شرط ناقص.' },
  { when: /must appear in the GROUP BY clause/, say: 'مع `group by`، كل عمود في `select` إما أن يكون في `group by` أو داخل دالة مثل `sum` أو `count`.' },
  { when: /aggregate functions are not allowed in WHERE/, say: '`where` يعمل قبل التجميع. لتصفية نتيجة `sum` أو `count` استخدم `having`.' },
  { when: /violates unique constraint/, say: 'هذه القيمة موجودة من قبل في عمود لا يقبل التكرار.' },
  { when: /violates not-null constraint/, say: 'تركت عمودًا إلزاميًا بلا قيمة.' },
  { when: /violates foreign key constraint/, say: 'الصف يشير إلى صف غير موجود في جدول آخر، أو تحاول حذف صف تشير إليه صفوف أخرى.' },
  { when: /unterminated quoted string/, say: "نص بدأ بعلامة `'` ولم يُغلق." },
  { when: /operator does not exist|invalid input syntax for type/, say: 'قارنت نوعين مختلفين، مثل نص مع رقم. الأرقام بلا علامات اقتباس.' },
  { when: /column reference "(.+?)" is ambiguous/, say: ([, name]) => `العمود \`${name}\` موجود في أكثر من جدول. اكتب اسم الجدول قبله، مثل \`orders.${name}\`.` },
];

const shell: Rule[] = [
  { when: /^bash: (.+): command not found/, say: ([, name = '']) => `لا يوجد أمر اسمه \`${name}\`.${meant(name, SHELL_NAMES)} اكتب \`help\` لترى الأوامر المتاحة.` },
  { when: /git: '(.+)' is not a git command/, say: ([, name = '']) => `لا يوجد أمر git بهذا الاسم.${meant(name, 'init status add commit log diff restore branch switch merge remote push pull clone stash revert reset'.split(' '))}` },
  { when: /not a git repository/, say: 'هذا المجلد ليس فيه مستودع Git. ادخل إلى مجلد مشروعك بـ `cd`، أو ابدأ مستودعًا جديدًا بـ `git init`.' },
  { when: /pathspec '(.+?)' did not match/, say: ([, name]) => `لا يعرف Git شيئًا اسمه \`${name}\` هنا. اكتب \`ls\` لترى الملفات، و\`git branch\` لترى الفروع.` },
  { when: /not something we can merge|invalid reference/, say: 'لا يوجد فرع بهذا الاسم. اكتب `git branch` لترى الفروع. ولإنشاء فرع جديد: `git switch -c الاسم`.' },
  { when: /\(fetch first\)/, say: 'على GitHub عمل لا تملكه نسختك، ورفض GitHub أن تمحوه. اكتب `git pull` ليصلك، ثم `git push`.' },
  { when: /CONFLICT/, say: 'عدّلتَ أنت والفرع الآخر المكان نفسه، ولا يعرف Git أيهما تريد. افتح الملف بـ `cat`، واكتب النسخة الصحيحة بلا العلامات، ثم `git add` و`git commit`. ولإلغاء الدمج: `git merge --abort`.' },
  { when: /because you have unmerged files|unresolved conflict/, say: 'بقي تعارض لم يُحل. أصلح الملف ثم `git add` له.' },
  { when: /would be overwritten/, say: 'عندك تعديلات لم تحفظها، وهذا الأمر سيمحوها، فتوقف Git لحمايتها. احفظها بـ `git commit` أو ضعها جانبًا بـ `git stash`.' },
  { when: /has no upstream branch/, say: 'أول رفع لهذا الفرع يحتاج أن تقول إلى أين: `git push -u origin اسم-الفرع`. بعدها تكفي `git push`.' },
  { when: /No configured push destination|does not appear to be a git repository/, say: 'المستودع غير مربوط بـ GitHub بعد. اربطه: `git remote add origin الرابط`.' },
  { when: /does not have any commits yet/, say: 'لا يوجد أي حفظ حتى الآن. ابدأ بـ `git add .` ثم `git commit -m "أول حفظ"`.' },
  { when: /no changes added to commit|nothing added to commit/, say: 'لم تختر ما تريد حفظه. اكتب `git add .` أولًا، ثم أعد `git commit`.' },
  { when: /nothing to commit/, say: 'لا جديد لحفظه: كل شيء محفوظ من قبل.' },
  { when: /error: no message/, say: 'كل حفظ يحتاج رسالة تصفه: `git commit -m "ماذا تغيّر"`.' },
  { when: /ignored by one of your \.gitignore/, say: 'هذا الملف مذكور في `.gitignore`، أي أنك طلبت من Git أن يتجاهله.' },
  { when: /is not fully merged/, say: 'في هذا الفرع عمل لم يُدمج، وحذفه يعني ضياعه. ادمجه أولًا.' },
  { when: /Repository not found|repository '.+' not found/, say: 'لا يوجد مستودع بهذا الرابط. راجع كتابته.' },
  { when: /omitting directory|cannot remove '.+': Is a directory/, say: 'هذا مجلد، والأمر وحده يعمل على الملفات فقط. أضف `-r` ليشمل المجلد وكل ما فيه.' },
  { when: /Directory not empty/, say: 'المجلد فيه ملفات. `rmdir` يحذف المجلد الفارغ فقط.' },
  { when: /Is a directory/, say: 'هذا مجلد وليس ملفًا. لترى ما فيه استخدم `ls`.' },
  { when: /Not a directory/, say: 'هذا ملف وليس مجلدًا، فلا يمكن الدخول إليه. لترى محتواه استخدم `cat`.' },
  { when: /cannot create directory '.+': File exists/, say: 'يوجد شيء بهذا الاسم هنا من قبل.' },
  { when: /No such file or directory/, say: 'لا يوجد ملف أو مجلد بهذا الاسم هنا. اكتب `pwd` لتعرف أين أنت، و`ls` لترى ما حولك.' },
  { when: /missing (?:destination )?(?:file )?operand/, say: 'الأمر ناقص: اكتب بعده اسم الملف أو المجلد.' },
  { when: /looking for matching/, say: 'فتحت علامة اقتباس ولم تغلقها.' },
  { when: /refusing to remove/, say: 'لا يمكنك حذف المجلد الذي تقف فيه. اخرج منه بـ `cd ..` أولًا.' },
];

const rules: Partial<Record<EngineId, Rule[]>> = { js, ts: js, react: js, native: js, html: js, python, sql, shell };

/** A beginner's explanation of an error, in Arabic, or nothing when we have none worth adding. */
export function explain(engine: EngineId, message: string, code = ''): string | undefined {
  for (const rule of rules[engine] ?? []) {
    const match = rule.when.exec(message);
    if (match) return typeof rule.say === 'string' ? rule.say : rule.say(match, code);
  }
}
