# إحصاءات اختيارية للأدمن
النشر من هذا المجلد بحساب Cloudflare مخوّل. شغّل الأوامر التالية بعد تسجيل الدخول.
```
npx wrangler d1 create ayman-visits
```
ضع database_id الناتج في wrangler.toml محلياً ثم نفّذ
```
npx wrangler d1 execute ayman-visits --remote --file=schema.sql
npx wrangler deploy
```
عيّن رابط العامل HTTPS في متغيّر المستودع VITE_METRICS_URL وأعد تشغيل نشر Pages. لا تفعّل المتغيّر قبل تجهيز قاعدة خاصة. لا توجد قراءة عامة. لتنزيل التقرير خارج المستودع استخدم من حساب الأدمن
```
npx wrangler d1 execute ayman-visits --remote --command="SELECT * FROM visits ORDER BY created DESC LIMIT 1000" --json
```
احفظ الناتج في ملف خاص خارج Git. لا تنشر التقارير. تُحذف الصفوف بعد 30 يوماً في المهمة الدورية. المدينة تقديرية والجهاز تقدير حسب الشاشة ونوع المؤشر. لا ترسل بيانات النماذج أو الموقع الدقيق. الإحصاءات تقديرية ويمكن أن تشمل طلبات مصطنعة.
