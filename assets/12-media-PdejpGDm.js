var e=`---
title: الفيديو والصوت والتضمين
summary: تشغيل الوسائط مع أزرار التحكم والترجمة، وتضمين صفحات أخرى بأمان.
minutes: 11
---
\`\`\`html
<video controls width="640" height="360" poster="/intro.webp" preload="metadata">
  <source src="/intro.webm" type="video/webm">
  <source src="/intro.mp4" type="video/mp4">
  <track kind="captions" src="/intro.ar.vtt" srclang="ar" label="العربية" default>
  <a href="/intro.mp4">نزّل الفيديو</a>
</video>
\`\`\`

- \`controls\` يظهر أزرار التشغيل. بدونه لا يستطيع الزائر الإيقاف.
- \`poster\` صورة قبل التشغيل.
- \`preload="metadata"\` يحمّل المدة والأبعاد فقط، ويوفر على باقة الزائر.
- \`<track>\` ترجمة مكتوبة، لمن لا يسمع ومن يشاهد بلا صوت.
- يختار المتصفح أول \`<source>\` يدعمه.

المتصفحات تمنع التشغيل التلقائي بصوت. الفيديو الخلفي الصامت يحتاج \`autoplay muted loop playsinline\` معًا.

\`\`\`html live
<audio controls src="https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3"></audio>
\`\`\`

## تضمين صفحة أخرى

\`\`\`html
<iframe
  src="https://www.youtube-nocookie.com/embed/VIDEO_ID"
  title="شرح تركيب الراوتر"
  width="560" height="315"
  loading="lazy"
  allowfullscreen></iframe>
\`\`\`

\`title\` ضروري حتى يعرف قارئ الشاشة ما بداخله. وإذا ضمّنت محتوى لا تثق به، فأضف \`sandbox\`، وهو يمنع السكربتات والنماذج والوصول إلى موقعك، ثم اسمح بما تحتاجه فقط.

:::note
كل كود تكتبه في هذا الموقع يعمل داخل \`<iframe sandbox>\` مع السماح بالسكربتات والنماذج فقط. لذلك تستطيع أن تجرّب ما تشاء دون أن يؤثر على الصفحة.
:::

:::quiz
فيديو خلفي في أول الصفحة لا يعمل تلقائيًا مع أنك كتبت \`autoplay\`. ماذا تضيف؟
- [ ] \`controls\`
- [x] \`muted\`
- [ ] \`poster\`
- [ ] \`preload="auto"\`
> المتصفحات تسمح بالتشغيل التلقائي إذا كان الفيديو صامتًا.
:::

:::exercise html فيديو جاهز للجميع
اكتب عنصر فيديو:

1. فيه أزرار تحكم وصورة \`poster\`.
2. أبعاده \`640\` و\`360\`.
3. له مصدران: \`lesson.webm\` ثم \`lesson.mp4\`، مع \`type\` لكل واحد.
4. فيه ترجمة عربية من الملف \`lesson.ar.vtt\`.
\`\`\`html starter
<video></video>
\`\`\`
\`\`\`html solution
<video controls width="640" height="360" poster="lesson.webp">
  <source src="lesson.webm" type="video/webm">
  <source src="lesson.mp4" type="video/mp4">
  <track kind="captions" src="lesson.ar.vtt" srclang="ar" label="العربية" default>
</video>
\`\`\`
\`\`\`js check
const v = $('video')
test('أزرار تحكم', () => v.controls)
test('صورة \`poster\`', () => v.hasAttribute('poster') && v.getAttribute('poster') !== '')
test('الأبعاد', () => v.getAttribute('width') === '640' && v.getAttribute('height') === '360')
test('المصدران بالترتيب', () => equal($$('video source').map(s => s.getAttribute('src')), ['lesson.webm', 'lesson.mp4']))
test('نوع كل مصدر', () => equal($$('video source').map(s => s.type), ['video/webm', 'video/mp4']))
test('الترجمة العربية', () => { const t = $('video track'); return t?.getAttribute('src') === 'lesson.ar.vtt' && t.srclang === 'ar' && ['captions', 'subtitles'].includes(t.kind) })
\`\`\`
:::
`;export{e as default};