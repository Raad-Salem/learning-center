var e=`---
title: إعداد حقيقي بـ Nginx
summary: موزّع أحمال في عشرين سطرًا، وما بعده من CDN وتوسع تلقائي.
minutes: 13
---
\`\`\`nginx
upstream api {
    least_conn;
    server 10.0.0.11:3000 weight=2 max_fails=3 fail_timeout=30s;
    server 10.0.0.12:3000 max_fails=3 fail_timeout=30s;
    server 10.0.0.13:3000 backup;
}

server {
    listen 443 ssl;
    server_name example.com;
    ssl_certificate     /etc/ssl/example.pem;
    ssl_certificate_key /etc/ssl/example.key;

    location /api/ {
        proxy_pass http://api;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        root /var/www/site;
        try_files $uri /index.html;
    }
}
\`\`\`

- \`upstream\` مجموعة الخوادم وطريقة التوزيع. بلا \`least_conn\` يستخدم Round Robin.
- \`max_fails\` و\`fail_timeout\`: بعد ثلاثة إخفاقات يتوقف عن الإرسال إليه 30 ثانية. هذا فحص غير مباشر، من الطلبات الحقيقية.
- \`backup\` يعمل عندما يتعطل الباقون فقط.
- \`X-Forwarded-For\`: بلا هذا السطر يرى تطبيقك عنوان الموزّع بدل عنوان الزائر.
- \`try_files $uri /index.html\` هو ما يجعل روابط تطبيق React تعمل عند إعادة التحميل.

بعد أي تعديل: \`nginx -t\` لفحص الملف، ثم \`nginx -s reload\` بلا قطع الاتصالات.

:::fill
أكمل إعدادًا يوزّع على خادمين حسب عنوان الزائر.
\`\`\`nginx
[[upstream]] shop {
    [[ip_hash]];
    server 10.0.0.21:8080;
    server 10.0.0.22:8080;
}
server {
    location / { [[proxy_pass]] http://shop; }
}
\`\`\`
> \`ip_hash\` تثبّت الزائر على خادم، و\`proxy_pass\` ترسل الطلب إلى المجموعة.
:::

## هل تحتاجه أنت؟

منصات مثل Vercel وNetlify وSupabase توزّع الأحمال عنك. تحتاج إعداده بنفسك عندما تدير خوادمك. لكن فهمه يفسّر لك أخطاء مثل:

| الخطأ | يعني غالبًا |
|---|---|
| 502 Bad Gateway | الموزّع وصل للخادم، والرد خاطئ أو الاتصال مرفوض |
| 503 Service Unavailable | لا خادم سليم متاح |
| 504 Gateway Timeout | الخادم لم يرد في الوقت المحدد |

:::order
رتّب طريق الطلب من الزائر إلى البيانات.
\`\`\`text
DNS يحوّل الاسم إلى عنوان
CDN يرد مباشرة إذا كان الملف مخزّنًا عنده
موزّع الأحمال يختار خادمًا سليمًا
خادم التطبيق ينفّذ الكود
الذاكرة المؤقتة ثم قاعدة البيانات
\`\`\`
> كل طبقة تخفف عن التي بعدها.
:::

:::quiz
السجل عندك يظهر أن كل الزوار عنوانهم \`10.0.0.5\`. ما هذا العنوان؟
- [ ] هجوم
- [x] عنوان الموزّع، لأن \`X-Forwarded-For\` غير مضبوط أو لا تقرأه
- [ ] عنوان قاعدة البيانات
> اضبط الترويسة في الموزّع، ثم أخبر إطار العمل أن يثق بها من الموزّع فقط.
:::
`;export{e as default};