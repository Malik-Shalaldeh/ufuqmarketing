export const firebaseConfig = {
  apiKey: 'AIzaSyCSaw5QVMPP4p-9haL7KaYUErj5yhbbAVw',
  authDomain: 'ufuq-21b7c.firebaseapp.com',
  projectId: 'ufuq-21b7c',
  storageBucket: 'ufuq-21b7c.firebasestorage.app',
  messagingSenderId: '335423778506',
  appId: '1:335423778506:web:e6de7863fee18d23c38e33'
};

export const ADMIN_EMAIL = 'owner@ufuq.com';
export const ADMIN_SETUP_CODE = 'UFUQ-2026-SETUP';
export const ALLOW_ADMIN_SIGNUP = false;

export const appInfo = {
  brand: 'أفق Marketing',
  phone: '0599417719',
  whatsapp: '972599417719',
  address: 'الخليل - حي الجامعة - عمارة الشريف - الطابق الرابع',
  facebook:
    'https://www.facebook.com/people/%D8%A3%D9%8F%D9%81%D9%82-Marketing/61573165936154/',
  instagram:
    'https://www.instagram.com/ufuq._marketing?igsh=a2FhMXJhamhqdXA4'
};

export const defaultServices = [
  {
    title: 'التصوير',
    icon: '📸',
    description: 'نلتقط صورًا تعكس خدماتك ومنتجاتك بطريقة احترافية وتوصل رسالتك بأسلوب جذاب وواضح.',
    active: true
  },
  {
    title: 'التصميم الجرافيكي',
    icon: '🎨',
    description: 'نحوّل أفكارك إلى هوية بصرية مميزة تعبر عن مشروعك وتمنحه مظهرًا متناسقًا.',
    active: true
  },
  {
    title: 'الدعاية والإعلان',
    icon: '📢',
    description: 'نصنع حملات إبداعية تترك أثرًا واضحًا وتساعد على زيادة الانتشار وبناء حضور أقوى.',
    active: true
  },
  {
    title: 'التسويق الإلكتروني',
    icon: '📈',
    description: 'نضع لك حضورًا رقميًا مدروسًا يساعدك على الوصول للجمهور المناسب وزيادة التفاعل.',
    active: true
  },
  {
    title: 'بناء مواقع ويب',
    icon: '💻',
    description: 'نصمم ونطور مواقع ويب حديثة وسهلة الاستخدام تعكس هوية مشروعك بشكل احترافي.',
    active: true
  },
  {
    title: 'تطبيقات موبايل',
    icon: '📱',
    description: 'نساعدك على تحويل فكرتك إلى تطبيق عملي وأنيق يسهّل وصول خدماتك إلى العملاء.',
    active: true
  }
];

export const defaultIndividualPrices = [
  {
    title: 'الفيديو الكامل للعميل',
    price: '400',
    tag: 'خدمة مميزة',
    description: 'فيديو احترافي كامل يعرض نشاطك أو مشروعك بطريقة جذابة وواضحة.',
    active: true
  },
  {
    title: 'تصميم بوست',
    price: '20',
    tag: 'تصميم سريع',
    description: 'تصميم منشور إعلاني أو بصري مناسب لصفحات التواصل الاجتماعي بأسلوب أنيق ومرتب.',
    active: true
  },
  {
    title: 'إعلان ممول',
    price: '60',
    tag: 'للحملة الواحدة',
    description: 'تجهيز وإدارة الحملة الإعلانية الواحدة بطريقة منظمة للوصول إلى جمهورك المستهدف.',
    active: true
  },
  {
    title: 'جلسة تصوير منتجات',
    price: '150',
    tag: 'حتى 100 منتج',
    description: 'جلسة تصوير احترافية للمنتجات حتى 100 منتج بصور نظيفة ومرتبة.',
    active: true
  },
  {
    title: 'تصوير فيديو إعلان داخل محل',
    price: '200',
    tag: 'تصوير داخلي',
    description: 'تصوير فيديو دعائي داخل المحل لإبراز المكان والمنتجات والخدمة بشكل جذاب.',
    active: true
  }
];

export const defaultPackages = [
  {
    title: 'باقة المشاريع الصغيرة',
    price: '300',
    tag: 'مناسبة للبداية',
    features: ['15 تصميم', 'إدارة محتوى', 'خطة تسويقية', 'كتابة محتوى لشهر كامل'],
    active: true
  },
  {
    title: 'باقة برو',
    price: '700',
    tag: 'أكثر طلبًا',
    features: ['3 فيديوهات', '10 تصاميم', 'إدارة محتوى', 'خطة تسويقية'],
    featured: true,
    active: true
  },
  {
    title: 'خطة المشاريع المتوسطة',
    price: '1000',
    tag: 'للنمو والتوسع',
    features: ['6 فيديوهات', '15 تصميم', 'إدارة محتوى', 'خطة تسويقية', 'إعلان ممول (الميزانية من الزبون)'],
    active: true
  },
  {
    title: 'خطة المشاريع المتوسطة الكبرى',
    price: '1500',
    tag: 'تغطية أقوى',
    features: ['10 فيديوهات', '20 تصميم', 'إدارة محتوى', 'خطة تسويقية', 'إعلان ممول (الميزانية من الزبون)'],
    featured: true,
    active: true
  },
  {
    title: 'الخطة التسويقية VIP',
    price: '2200',
    tag: 'احترافية عالية',
    features: ['15 فيديو', '25 تصميم', 'إدارة محتوى', 'خطة تسويقية', 'إعلان ممول (الميزانية من الزبون)'],
    active: true
  },
  {
    title: 'باقة VIP الذهبية',
    price: '2800',
    tag: 'الأعلى شمولًا',
    features: ['20 فيديو', '30 تصميم', 'إدارة محتوى', 'خطة تسويقية', 'إعلان ممول (الميزانية من الزبون)'],
    gold: true,
    active: true
  }
];
