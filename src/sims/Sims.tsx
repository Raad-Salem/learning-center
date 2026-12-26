import { useEffect, useState } from 'react';
import type { SimId } from '../content/types.ts';
import { type Algorithm, type Server, pick } from './balancer.ts';
import { subnetOf } from './subnet.ts';

const algorithms: { id: Algorithm; name: string; about: string }[] = [
  { id: 'round-robin', name: 'Round Robin', about: 'كل طلب يذهب للخادم التالي بالدور.' },
  { id: 'weighted', name: 'Weighted', about: 'الخادم الأقوى يأخذ حصة أكبر حسب وزنه.' },
  { id: 'least-connections', name: 'Least Connections', about: 'الطلب يذهب للخادم الأقل انشغالًا الآن.' },
  { id: 'ip-hash', name: 'IP Hash', about: 'نفس العميل يصل دائمًا لنفس الخادم.' },
];
const clients = ['10.0.0.4', '10.0.0.9', '10.0.0.21', '10.0.0.37'];
const freshServers = (): Server[] => [3, 2, 1].map((weight, i) => ({ id: i + 1, weight, healthy: true, active: 0, served: 0 }));

function LoadBalancer() {
  const [algorithm, setAlgorithm] = useState<Algorithm>('round-robin');
  const [servers, setServers] = useState(freshServers);
  const [turn, setTurn] = useState(0);
  const [failed, setFailed] = useState(0);
  const [last, setLast] = useState('أرسل طلبًا لترى أي خادم يستقبله.');
  const [auto, setAuto] = useState(false);

  const send = (amount: number) => {
    const next = servers.map((s) => ({ ...s }));
    let position = turn;
    let lost = 0;
    let message = '';
    for (let i = 0; i < amount; i++) {
      const client = clients[position % clients.length]!;
      const target = pick({ servers: next, turn: position }, algorithm, client);
      position++;
      if (target) {
        target.active++;
        target.served++;
        message = `طلب من ${client} ذهب إلى الخادم ${target.id}`;
      } else {
        lost++;
        message = 'لا يوجد خادم سليم، والعميل يستلم 503 Service Unavailable';
      }
    }
    setServers(next);
    setTurn(position);
    setFailed(failed + lost);
    setLast(message);
  };

  // Requests finish over time, and a weaker server takes longer to finish its own.
  useEffect(() => {
    const timer = setInterval(() => {
      setServers((all) => all.map((s) => ({ ...s, active: Math.max(0, s.active - (Math.random() < s.weight / 3 ? 1 : 0)) })));
    }, 500);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => send(1), 350);
    return () => clearTimeout(timer);
  });

  const total = servers.reduce((sum, s) => sum + s.served, 0);
  return (
    <section className="sim" aria-label="محاكي توزيع الأحمال">
      <fieldset className="choices">
        <legend>خوارزمية التوزيع</legend>
        {algorithms.map((a) => (
          <label key={a.id}>
            <input type="radio" name="algorithm" checked={algorithm === a.id} onChange={() => setAlgorithm(a.id)} />
            <span dir="ltr">{a.name}</span>
          </label>
        ))}
      </fieldset>
      <p>{algorithms.find((a) => a.id === algorithm)!.about}</p>
      <ul className="servers">
        {servers.map((server) => (
          <li key={server.id} className={server.healthy ? undefined : 'down'}>
            <strong>الخادم {server.id}</strong>
            <span>الوزن {server.weight}</span>
            <meter min={0} max={12} high={8} value={server.active} aria-label={`طلبات جارية على الخادم ${server.id}`} />
            <span>{server.active} جارية الآن</span>
            <span>استقبل {server.served}{total ? ` (${Math.round((server.served / total) * 100)}%)` : ''}</span>
            <button type="button" onClick={() => setServers(servers.map((s) => (s.id === server.id ? { ...s, healthy: !s.healthy, active: 0 } : s)))}>
              {server.healthy ? 'أوقف الخادم' : 'أعد تشغيله'}
            </button>
          </li>
        ))}
      </ul>
      <p role="status">{last}{failed > 0 && `. فشل ${failed} من الطلبات حتى الآن`}</p>
      <div className="actions">
        <button type="button" className="primary" onClick={() => send(1)}>أرسل طلبًا</button>
        <button type="button" onClick={() => send(12)}>أرسل 12 طلبًا دفعة واحدة</button>
        <button type="button" aria-pressed={auto} onClick={() => setAuto(!auto)}>{auto ? 'أوقف الإرسال المستمر' : 'إرسال مستمر'}</button>
        <button type="button" onClick={() => { setServers(freshServers()); setTurn(0); setFailed(0); setAuto(false); setLast('أرسل طلبًا لترى أي خادم يستقبله.'); }}>ابدأ من جديد</button>
      </div>
    </section>
  );
}

const random = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const newQuestion = () => ({ ip: `${['10', '172', '192'][random(0, 2)]}.${random(0, 254)}.${random(0, 254)}.${random(1, 254)}`, prefix: random(20, 30) });
const fields = [
  { key: 'mask', label: 'Subnet mask' },
  { key: 'network', label: 'عنوان الشبكة' },
  { key: 'broadcast', label: 'عنوان الـ Broadcast' },
  { key: 'first', label: 'أول عنوان للأجهزة' },
  { key: 'last', label: 'آخر عنوان للأجهزة' },
  { key: 'hosts', label: 'عدد الأجهزة الممكن' },
] as const;

function SubnetTrainer() {
  const [question, setQuestion] = useState(newQuestion);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [streak, setStreak] = useState(0);
  const truth = subnetOf(question.ip, question.prefix);
  const right = (key: (typeof fields)[number]['key']) => (answers[key] ?? '').trim() === String(truth[key]);
  const allRight = checked && fields.every((f) => right(f.key));
  const next = () => { setQuestion(newQuestion()); setAnswers({}); setChecked(false); };
  const step = 2 ** ((32 - question.prefix) % 8 || 8);
  return (
    <form className="sim" aria-label="مدرّب تقسيم الشبكات" onSubmit={(event) => { event.preventDefault(); if (!checked) setStreak(fields.every((f) => right(f.key)) ? streak + 1 : 0); setChecked(true); }}>
      <p className="big" dir="ltr">{question.ip}/{question.prefix}</p>
      <div className="grid-fields">
        {fields.map((field) => (
          <label key={field.key} className={checked ? (right(field.key) ? 'right' : 'wrong') : undefined}>
            <span>{field.label}</span>
            <input dir="ltr" inputMode="decimal" autoComplete="off" value={answers[field.key] ?? ''} onChange={(event) => { setAnswers({ ...answers, [field.key]: event.target.value }); setChecked(false); }} />
            {checked && !right(field.key) && <small dir="ltr">{truth[field.key]}</small>}
          </label>
        ))}
      </div>
      {checked && !allRight && <p className="hint">حجم القفزة هنا {step}: الشبكات تبدأ من مضاعفات {step} في الخانة رقم {Math.ceil(question.prefix / 8)}.</p>}
      <div className="actions">
        <button type="submit" className="primary">تحقّق من الإجابات</button>
        <button type="button" onClick={next}>عنوان جديد</button>
        {streak > 0 && <span className="quiet">إجابات كاملة متتالية: {streak}</span>}
      </div>
    </form>
  );
}

function BinaryBoard() {
  const [value, setValue] = useState(0);
  const [target, setTarget] = useState(() => random(1, 255));
  const bits = [128, 64, 32, 16, 8, 4, 2, 1];
  return (
    <section className="sim" aria-label="لوحة الأرقام الثنائية">
      <p>اضغط على الخانات حتى يصبح المجموع <strong>{target}</strong>.</p>
      <div className="bits" dir="ltr">
        {bits.map((bit) => (
          <button key={bit} type="button" aria-pressed={(value & bit) > 0} aria-label={`الخانة ${bit}`} onClick={() => setValue(value ^ bit)}>
            <small>{bit}</small>
            {value & bit ? 1 : 0}
          </button>
        ))}
      </div>
      <p role="status">المجموع الآن {value}{value === target && '. ممتاز، هذا هو الرقم المطلوب.'}</p>
      <div className="actions">
        <button type="button" className={value === target ? 'primary' : undefined} onClick={() => { setTarget(random(1, 255)); setValue(0); }}>رقم جديد</button>
      </div>
    </section>
  );
}

function SearchPreview() {
  const [title, setTitle] = useState('راوتر AX3000 للبيت | متجر الشبكات');
  const [description, setDescription] = useState('راوتر Wi-Fi 6 يغطي حتى 150 مترًا مربعًا، مع ضمان سنتين وتوصيل مجاني داخل عمّان. قارن السرعات واطلبه اليوم.');
  const [url, setUrl] = useState('https://example.com/routers/ax3000');
  const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max).trimEnd()}…` : text);
  const parts = url.replace(/^https?:\/\//, '').split('/').filter(Boolean);
  const advice = [
    title.length < 25 && 'العنوان قصير. أضف ما يميّز الصفحة.',
    title.length > 60 && 'العنوان طويل وقد يُقص في النتائج. ضع أهم الكلمات في أوله.',
    description.length < 70 && 'الوصف قصير. اذكر ماذا سيجد الزائر ولماذا يضغط.',
    description.length > 155 && 'الوصف طويل وقد يُقص. انقل الأهم إلى أوله.',
    /[?&]|\d{6,}/.test(url) && 'الرابط فيه أرقام أو رموز. الأوضح أن يصف محتوى الصفحة.',
  ].filter(Boolean);
  return (
    <section className="sim" aria-label="معاينة نتيجة البحث">
      <div className="grid-fields wide">
        <label><span>العنوان ({title.length} حرفًا)</span><input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label><span>الوصف ({description.length} حرفًا)</span><textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <label><span>الرابط</span><input dir="ltr" value={url} onChange={(e) => setUrl(e.target.value)} /></label>
      </div>
      <div className="serp">
        <cite dir="ltr">{parts.join(' › ')}</cite>
        <p className="serp-title">{cut(title, 60) || 'صفحة بدون عنوان'}</p>
        <p>{cut(description, 155) || 'بدون وصف، يختار محرك البحث نصًا من الصفحة بنفسه.'}</p>
      </div>
      {advice.length > 0 ? <ul>{advice.map((a) => <li key={a as string}>{a}</li>)}</ul> : <p role="status">الطول مناسب. اسأل نفسك الآن: هل ستضغط على هذه النتيجة؟</p>}
      <p className="quiet">الأطوال تقديرية، لأن محرك البحث يقص حسب عرض الشاشة وقد يعيد كتابة العنوان والوصف.</p>
    </section>
  );
}

const stops = ['جهازك', 'DNS، دليل العناوين', 'الخادم'];
interface Leg {
  at: number;
  text: string;
}
const ask: Leg = { at: 0, text: 'تكتب example.com وتضغط Enter. المتصفح يعرف الاسم، لكنه يحتاج رقم الجهاز الذي عليه الموقع.' };
const lookUp: Leg = { at: 1, text: 'يسأل المتصفح DNS: ما رقم example.com؟ فيأتيه الرد: 203.0.113.10.' };
const send: Leg = { at: 2, text: 'يرسل المتصفح طلبًا إلى هذا الرقم: GET / أي «أعطني الصفحة الرئيسية».' };
const trips: { name: string; legs: Leg[]; result: string; fine?: boolean }[] = [
  {
    name: 'كل شيء يعمل',
    legs: [ask, lookUp, send, { at: 2, text: 'يجد الخادم الصفحة ويرد: 200 OK، ومعها ملف HTML.' }, { at: 0, text: 'يقرأ المتصفح HTML، ويطلب معه ملفات CSS وJavaScript والصور، ثم يرسم الصفحة.' }],
    result: 'ظهرت الصفحة. كل هذا حدث في أقل من ثانية.',
    fine: true,
  },
  {
    name: 'كتبت الاسم خطأ',
    legs: [{ at: 0, text: 'كتبت exmaple.com بدل example.com.' }, { at: 1, text: 'يسأل المتصفح DNS عن الاسم، فيرد: لا أعرف هذا الاسم. الرحلة تنتهي هنا، ولم يصل شيء إلى أي خادم.' }],
    result: 'رسالة المتصفح: DNS_PROBE_FINISHED_NXDOMAIN. راجع كتابة الاسم.',
  },
  {
    name: 'صفحة غير موجودة',
    legs: [{ at: 0, text: 'تكتب example.com/prices، ولا توجد صفحة بهذا الاسم.' }, lookUp, { at: 2, text: 'يصل الطلب: GET /prices.' }, { at: 2, text: 'الخادم يعمل، لكنه لم يجد الصفحة، فيرد: 404 Not Found.' }],
    result: 'خطأ 404: الموقع موجود، والصفحة ليست فيه. راجع ما بعد الاسم في الرابط.',
  },
  {
    name: 'خطأ في كود الموقع',
    legs: [ask, lookUp, send, { at: 2, text: 'يبدأ الخادم بتجهيز الصفحة، فيتعطل الكود الذي عليه، ويرد: 500 Internal Server Error.' }],
    result: 'خطأ 500: المشكلة عند صاحب الموقع، وليست عندك. الأرقام التي تبدأ بـ 5 تعني الخادم، وبـ 4 تعني الطلب.',
  },
  {
    name: 'انقطع الإنترنت',
    legs: [{ at: 0, text: 'تضغط Enter، لكن الطلب لا يستطيع الخروج من جهازك أصلًا.' }],
    result: 'رسالة المتصفح: ERR_INTERNET_DISCONNECTED. راجع الشبكة قبل أن تلوم الموقع.',
  },
];

function RequestTrip() {
  const [name, setName] = useState(trips[0]!.name);
  const [step, setStep] = useState(0);
  const trip = trips.find((t) => t.name === name)!;
  const leg = trip.legs[step];
  return (
    <section className="sim" aria-label="رحلة الصفحة إليك">
      <h3>رحلة الصفحة إليك</h3>
      <fieldset className="choices">
        <legend>ماذا سيحدث هذه المرة؟</legend>
        {trips.map((t) => <label key={t.name}><input type="radio" name="trip" checked={t === trip} onChange={() => { setName(t.name); setStep(0); }} /><span>{t.name}</span></label>)}
      </fieldset>
      <ol className="trip">
        {stops.map((stop, i) => <li key={stop} className={(leg?.at ?? 0) === i ? 'now' : undefined}>{stop}</li>)}
      </ol>
      <p role="status" className={leg ? undefined : trip.fine ? 'trip-end fine' : 'trip-end'}>{leg ? <><strong>{step + 1}. </strong>{leg.text}</> : trip.result}</p>
      <div className="actions">
        {leg ? <button type="button" className="primary" onClick={() => setStep(step + 1)}>التالي</button> : <button type="button" onClick={() => setStep(0)}>أعد الرحلة</button>}
      </div>
    </section>
  );
}

export const sims: Record<SimId, () => React.JSX.Element> = {
  request: RequestTrip,
  loadbalancer: LoadBalancer,
  subnet: SubnetTrainer,
  binary: BinaryBoard,
  serp: SearchPreview,
};
