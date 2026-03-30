# موقع أفق Marketing - نسخة ويب مربوطة مع نفس Firebase

## ما الذي تم إضافته؟
- ربط الموقع مع نفس Firestore المستخدمة في التطبيق.
- جلب **الخدمات** من collection: `services`
- جلب **الأسعار الفردية** من collection: `individual_prices`
- جلب **الباقات** من collection: `packages`
- لوحة مدير مخفية تفتح عند الضغط **5 مرات** على شعار/بطاقة `أفق Marketing`.
- تسجيل دخول المدير + رفع البيانات الافتراضية + إضافة/تعديل/حذف.
- الكود مكتوب بملفات بسيطة:
  - `JS/config.js`
  - `JS/firebase-service.js`
  - `JS/site.js`

## ملفات مهمة
- `JS/config.js`
  - فيها إعدادات Firebase
  - فيها إيميل المدير وكود الإعداد الأول
  - فيها البيانات الافتراضية المستخدمة كنسخة احتياطية

- `JS/firebase-service.js`
  - فيه الربط مع Firebase Auth وFirestore
  - فيه CRUD كامل للخدمات والأسعار والباقات

- `JS/site.js`
  - فيه منطق عرض البيانات في الصفحات
  - فيه لوحة المدير المخفية

## كيف تشغل الموقع؟
### الأفضل
شغله عبر **Live Server** في VS Code أو ارفعه على استضافة.

### مهم
لا تعتمد على فتح الملفات مباشرة بالدبل كليك `file://`.
الأفضل دائمًا تشغيله من خادم محلي مثل:
- Live Server
- Firebase Hosting
- Vercel
- Netlify

## لوحة المدير
افتح أي صفحة ثم اضغط 5 مرات متتالية على شعار `أفق Marketing`.

### بيانات المدير الحالية
- Email: `owner@ufuq.com`

## قواعد Firestore المطلوبة
اذهب إلى:
`Firestore Database -> Rules`

واستخدم:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null
             && request.auth.token.email == "owner@ufuq.com";
    }

    match /services/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /individual_prices/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /packages/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```

ثم اضغط **Publish**.

## Authentication
من Firebase Console:
- ادخل على `Authentication`
- ثم `Sign-in method`
- فعّل `Email/Password`

## مهم جدًا في الويب
إذا ستستخدم الموقع من `localhost` أثناء التجربة أو من دومين حقيقي عند النشر:
- ادخل إلى `Authentication -> Settings -> Authorized domains`
- أضف:
  - `localhost` للتجربة المحلية إذا لزم
  - والدومين الحقيقي عند النشر

## ملاحظات
- الموقع يعرض البيانات العامة للجميع بدون تسجيل دخول.
- التعديل فقط من لوحة المدير.
- إذا كانت قاعدة البيانات فارغة، الموقع يعرض بيانات افتراضية محلية حتى ترفعها إلى Firestore.
- بعد أول رفع ناجح، زر الرفع يختفي من نفس المتصفح.

## تحسينات لاحقة ممكنة
- صفحة تسجيل دخول ويب منفصلة للمدير بدل اللوحة المخفية.
- حماية إضافية مثل Firebase App Check.
- رفع الصور للباقة أو الخدمة.
- فلترة/بحث في الخدمات والأسعار.


ملاحظة: تمت إزالة شاشة "إعداد أول مرة" من الموقع لأن إنشاء حساب المدير يتم من التطبيق.
