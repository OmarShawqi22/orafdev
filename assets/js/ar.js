/* Written by tools/build-ar.mjs: the Arabic texts main.js needs on the /ar/ pages. The pages themselves are already in Arabic. */
(function () {
  const AR = {
 "Hi ORAFDEV, I saw this project on your website and I want something similar:": "مرحبًا ORAFDEV، شاهدت هذا المشروع في موقعكم وأريد شيئًا مشابهًا:",
 "Switch to dark mode": "التبديل إلى الوضع الداكن",
 "Switch to light mode": "التبديل إلى الوضع الفاتح",
 "Switch to English": "التبديل إلى الإنجليزية",
 "Switch to Arabic": "التبديل إلى العربية",
 "Close menu": "إغلاق القائمة",
 "Open menu": "فتح القائمة",
 "Play the reviews": "تشغيل الآراء",
 "Pause the reviews": "إيقاف الآراء مؤقتاً",
 "Send project request": "أرسل طلب المشروع",
 "We use these details only to reply to your request.": "نستخدم هذه البيانات فقط للرد على طلبك.",
 "Almost there. Check the highlighted part.": "باقي خطوة. راجع الجزء المحدد.",
 "Thank you.": "شكرًا لك.",
 "Sending your request…": "جارٍ إرسال طلبك…",
 "Project request sent. We'll reply by email or WhatsApp.": "تم إرسال طلب المشروع. سنرد عليك عبر البريد الإلكتروني أو واتساب.",
 "The request did not send. Check your connection and try again, or message us on WhatsApp.": "لم يُرسَل الطلب. تحقق من اتصالك وحاول مجدداً، أو راسلنا عبر واتساب.",
 "New project request": "طلب مشروع جديد",
 "What I need": "ما أحتاجه",
 "Budget": "الميزانية",
 "Not sure yet": "غير محددة بعد",
 "Your email app should open with the request written out. Press send there to deliver it.": "سيفتح تطبيق البريد والطلب مكتوب جاهز. اضغط إرسال هناك ليصلنا.",
 "WhatsApp opened with your request written out. Press send there to deliver it.": "فُتح واتساب وطلبك مكتوب جاهزاً. اضغط إرسال هناك لإيصاله.",
 "Your browser blocked the WhatsApp window.": "منع المتصفح فتح نافذة واتساب.",
 "Open WhatsApp": "افتح واتساب",
 "Hi ORAFDEV, I have a project I want to talk about.": "مرحبًا ORAFDEV، عندي مشروع وأريد التحدث معكم عنه.",
 "Business website": "موقع أعمال",
 "Online store": "متجر إلكتروني",
 "Booking system or web app": "نظام حجز أو تطبيق ويب",
 "Custom system": "نظام مخصص",
 "Landing page": "صفحة هبوط",
 "Redesign": "إعادة تصميم",
 "Maintenance": "الصيانة",
 "Under $500": "أقل من 500$",
 "$500 – $1,500": "500$ – 1,500$",
 "$1,500 – $5,000": "1,500$ – 5,000$",
 "$5,000+": "+5,000$"
};
  const t = s => AR[s] || s;
  window.I18N = { t, apply() {}, setAttr: (el, n, en) => el.setAttribute(n, t(en)), has: k => !!AR[k], lang: 'ar' };
})();
