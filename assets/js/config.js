/*
  ORAFDEV site configuration.
  Everything here is real-world information only the founders can supply.
  Empty values are hidden or shown as "coming soon" on the site, so nothing fake is ever published.
*/
window.ORAFDEV = {
  contact: {
    // Digits only, with country code, e.g. "201234567890"
    whatsapp: "601162256809",
    email: "contact@orafdev.tech",
    // Full profile links. Any channel left empty stays hidden on the site.
    instagram: "https://www.instagram.com/orafdev/",
    facebook: "https://www.facebook.com/profile.php?id=61559037788520",
    linkedin: "https://www.linkedin.com/company/orafdev/",
    github: "",
  },

  // Optional: a form service URL (e.g. Formspree) that accepts POSTed JSON.
  // If empty, the form opens WhatsApp or email with the request pre-written and asks for no contact details.
  // With a URL here, name and email fields appear in the form and everything is sent to it.
  formEndpoint: "",

  whatsappMessage: "Hi ORAFDEV, I have a project I want to talk about.",

  // Live / source links per project. Empty live → the button is hidden. Empty source → no button.
  // tech: only list technologies you have verified, e.g. ["Next.js", "Node.js"]. Empty → line hidden.
  projects: {
    "car-rental": { live: "https://car-web-sandy.vercel.app", source: "", tech: ["Next.js", "Supabase"] },
    "aiu-shop": { live: "https://www.aiushop.net", source: "", tech: [] },
    "attoor": { live: "https://alttor.com/", source: "", tech: ["React", "Vite"] },
    "deep-focus": { live: "", source: "", tech: [] },
    "israf-guard": { live: "https://omarshawqi7722.github.io/isrraaff/", source: "", tech: [] },
    "ozo-store":  { live: "https://ozostore.odoo.com/", source: "", tech: [] },
    "ats-matching": { live: "", source: "", tech: [] },
    "bazario": { live: "https://bazario-store-sandy.vercel.app/", source: "", tech: ["Django"] },
  },

  /*
    Real client feedback only, word for word in Arabic, with an English translation.
    "lines" are short parts of the same quote, word for word, for the second row. score: only when the client gave one.
    Never add feedback from our own team, invented reviews, or photos of people who are not the client.
  */
  testimonials: [
    {
      ar: { name: "محمد علي", who: "الطور للهندسة والإنشاءات", quote: "بصراحة كانت تجربة ممتازة، وسرعة التنفيذ فاقت توقعاتي، والموقع طلع بشكل احترافي ومميز. أعجبني اهتمامكم بالتفاصيل وسلاسة التواصل معكم. يعطيكم ألف عافية، ومشكورين على جهودكم وإبداعكم، تستاهلون كل خير.", lines: ["سرعة التنفيذ فاقت توقعاتي", "أعجبني اهتمامكم بالتفاصيل وسلاسة التواصل معكم"] },
      en: { name: "Mohammed Ali", who: "Alttor.CEGS", quote: "Honestly, it was an excellent experience. Delivery was faster than I expected, and the website came out professional and distinctive. I liked your attention to detail and how smooth it was to communicate with you. Thank you for your effort and creativity. You deserve the best.", lines: ["Delivery was faster than I expected", "I liked your attention to detail and how smooth it was to communicate with you"] },
    },
    {
      score: "10/10",
      ar: { name: "عدي", who: "متجر OZO Store", quote: "أشكركم على جهودكم واهتمامكم. أعطي تجربتي مع فريق ORAFDEV تقييم 10/10، كان التعامل احترافيًا والنتيجة رائعة. البورتفوليو سيساعدني بالتأكيد في إبراز مهاراتي ومشاريعي بشكل أفضل.", lines: ["كان التعامل احترافيًا والنتيجة رائعة", "أعطي تجربتي مع فريق ORAFDEV تقييم 10/10"] },
      en: { name: "Odai", who: "OZO Store", quote: "Thank you for your effort and care. I rate my experience with the ORAFDEV team 10/10. They were professional to deal with, and the result was wonderful. The portfolio will definitely help me show my skills and projects better.", lines: ["They were professional to deal with, and the result was wonderful", "I rate my experience with the ORAFDEV team 10/10"] },
    },
    {
      ar: { name: "سلمان أحمد", who: "موقع شخصي (بورتفوليو)", quote: "والله شغلكم فخم جدًا، ما شاء الله عليكم، والنتيجة طلعت أجمل مما توقعت. يعطيكم ألف عافية، ومشكورين على إبداعكم واحترافيتكم، ومنها للأعلى يا رب.", lines: ["النتيجة طلعت أجمل مما توقعت", "والله شغلكم فخم جدًا"] },
      en: { name: "Salman Ahmed", who: "Portfolio website", quote: "Your work is truly premium, mashallah, and the result came out even more beautiful than I expected. Thank you for your creativity and professionalism. Onward and upward, God willing.", lines: ["The result came out even more beautiful than I expected", "Your work is truly premium"] },
    },
    {
      ar: { name: "راشد", who: "متجر Bazario", quote: "ما قصّرتوا أبد، شغل يبيض الوجه واحترافية في كل التفاصيل. سعيد جدًا بتعاملي معكم، ويعطيكم ألف عافية على هالإبداع. تستاهلون كل خير!", lines: ["شغل يبيض الوجه واحترافية في كل التفاصيل", "سعيد جدًا بتعاملي معكم"] },
      en: { name: "Rashid", who: "Bazario store", quote: "You held nothing back. This is work to be proud of, professional in every detail. I'm really happy I worked with you, and thank you for this creativity. You deserve the best!", lines: ["This is work to be proud of, professional in every detail", "I'm really happy I worked with you"] },
    },
    {
      score: "9.2/10",
      ar: { name: "ياسين", who: "نظام تأجير السيارات CarHub", quote: "عجبني السرعة وإنكم تسوّون الذي في النفس مهما يكن، وأكيد الأسعار تنافسية جدًا مقابل جودة عمل ممتازة. ما فيش أي شكوى من الزبائن، وكل ما أطلب تحسين ما تقصّرون، بفضل خدمة الـ maintenance الذي تدوم قريب الشهر لأي طلب أو خلل في الموقع. فشكرًا ألف شكر أخي عمر، وأصبحتم الوجهة الأولى لي، وأرشّحكم دائمًا لكل من أعرف.", lines: ["عجبني السرعة وإنكم تسوّون الذي في النفس مهما يكن", "أصبحتم الوجهة الأولى لي"] },
      en: { name: "Yasin", who: "CarHub car rental system", quote: "I liked the speed, and that you build exactly what I have in mind, whatever it is. The prices are very competitive for excellent quality work. Not a single complaint from customers, and whenever I ask for an improvement you deliver, thanks to the maintenance service that covers any request or issue on the site for close to a month. Thank you so much, brother Omar. You have become my first choice, and I always recommend you to everyone I know.", lines: ["I liked the speed, and that you build exactly what I have in mind", "You have become my first choice"] },
    },
  ],
};
