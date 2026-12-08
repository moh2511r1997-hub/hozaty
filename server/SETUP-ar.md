# تفعيل «حاور زميلك» (مرة واحدة، نحو 10 دقائق)

**مهم:** مفتاح Gemini سرّ. لا ترسله لأحد (ولا لي) ولا تضعه في التطبيق أو GitHub. لا تفعّل الدفع (Billing).

## 1) مفتاح Gemini
1. افتح https://aistudio.google.com/apikey وسجّل بحساب Google.
2. اضغط **Create API key** ثم انسخه.

## 2) الخادم على Cloudflare
1. افتح https://dash.cloudflare.com وأنشئ حسابًا مجانيًا.
2. من القائمة: **Workers & Pages** ثم **Create** ثم **Start with Hello World**.
3. الاسم: `hozaty-chat` ثم **Deploy**.
4. اضغط **Edit code**، امسح كل ما في المحرر، والصق محتوى الملف `server/worker.js` كاملًا، ثم **Deploy**.

## 3) إضافة المفتاح
1. افتح الخادم `hozaty-chat` ثم **Settings** ثم **Variables and Secrets** ثم **Add**.
2. النوع **Secret**، الاسم `GEMINI_API_KEY`، والقيمة هي المفتاح. ثم **Deploy**.

## 4) أرسل رابط الخادم فقط
شكله: `https://hozaty-chat.XXXX.workers.dev`
يوضع في `web/config.js` فيظهر تبويب «حاور زميلك».

(أسماء الأزرار قد تختلف قليلًا بحسب تحديثات الموقعين.)
