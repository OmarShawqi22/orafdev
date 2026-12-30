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
};
