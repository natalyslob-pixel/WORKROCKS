import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'he' | 'en' | 'ru' | 'fr' | 'es';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  dir: 'rtl' | 'ltr';
  t: any;
}

const translations: Record<Language, any> = {
  he: {
    hero: {
      title: "WORKROCKS",
      subtitle: "הפלטפורמה המובילה לעסקים, ייעוץ ומגורים",
      getHelpBtn: "קבל עזרה",
      conferenceBtn: "ועידת 2026",
      buildSiteBtn: "בנה אתר",
      loginBtn: "כניסה למערכת",
      requestServiceBtn: "בקשה לקבלת שירות",
      virtualTourBtn: "סיור וירטואלי בדירה"
    },
    nav: {
      home: "בית",
      about: "אודות",
      housing: "מגורים",
      conference: "ועידת 2026",
      agents: "סוכני AI",
      crm: "CRM",
      portal: "פורטל לקוחות",
      users: "משתמשים"
    },
    ai: {
      activeAgents: "סוכנים פעילים",
      pendingTasks: "משימות פתוחות",
      completedToday: "בוצעו היום",
      avgScore: "ציון מערכת ממוצע",
      dashboard: "דאשבורד",
      agents: "סוכנים",
      reports: "דוחות וניתוח",
      marketing: "סטודיו שיווק",
      approvals: "אישורים",
      hr: "בקרת כ\"א"
    },
    profiles: {
      title: "הפרופילים שלנו",
      business: { title: "עסקים", desc: "פתרונות עסקיים מתקדמים", btn: "קרא עוד ←" },
      advisor: { title: "יועץ בכיר", desc: "ייעוץ מקצועי לכל מטרה", btn: "הצטרף כמומחה ←" },
      housing: { title: "מגורים", desc: "פתרונות דיור ונדל\"ן", btn: "לצפייה בנכסים ←" }
    },
    form: {
      title: "צור קשר",
      name: "שם מלא",
      phone: "טלפון",
      email: "אימייל",
      city: "עיר",
      desc: "פרטים נוספים",
      submit: "שלח",
      successMsg: "הטופס נשלח בהצלחה!",
      professions: ["יזם", "משקיע", "יועץ", "ועידת 2026 מגורים", "אחר"]
    },
    aboutPage: {
      title: "אודות Workrocks",
      intro: "Workrocks היא פלטפורמה בינלאומית מובילה המחברת בין אנשי מקצוע, יזמים ובעלי עסקים מכל העולם, במטרה לקדם מצוינות, חדשנות ושיתופי פעולה משמעותיים.",
      specialization: "אנו מתמחים בארגון כנסים ותחרויות בינלאומיים, קורסים מקצועיים ומפגשים עם מומחים מובילים בתחומם – אירועים המייצרים הזדמנויות אמיתיות לצמיחה, חשיפה והתפתחות מקצועית.",
      consulting: "בנוסף, Workrocks מעניקה ייעוץ וליווי עסקי ברמה גבוהה, על-ידי מומחים בעלי שם עולמי, המסייעים לבעלי עסקים לקבל החלטות מדויקות, לייעל תהליכים ולהרחיב פעילות.",
      offeringTitle: "מה אנחנו מציעים:",
      offerings: [
        "כנסים ותחרויות בינלאומיים לאנשי מקצוע",
        "קורסים והכשרות מתקדמות",
        "מפגשים עם מומחים מובילים מהעולם",
        "ייעוץ וליווי עסקי מותאם אישית",
        "פיתוח ובניית אתרים ללקוחות",
        "מערכת CRM מתקדמת לניהול עסקים, נדל״ן וכספים"
      ],
      vision: "Workrocks פועלת מתוך חזון ליצור אקוסיסטם מקצועי גלובלי, שבו ידע, ניסיון וחדשנות נפגשים – ומייצרים ערך אמיתי לאנשים ולעסקים."
    }
  },
  en: {
    hero: {
      title: "WORKROCKS",
      subtitle: "The leading platform for business, consulting, and housing",
      getHelpBtn: "Get Help",
      conferenceBtn: "2026 Conference",
      buildSiteBtn: "Build Site",
      loginBtn: "Login",
      requestServiceBtn: "Request Service",
      virtualTourBtn: "Virtual Tour"
    },
    nav: {
      home: "Home",
      about: "About",
      housing: "Housing",
      conference: "2026 Conference",
      agents: "AI Agents",
      crm: "CRM",
      portal: "Client Portal",
      users: "Users"
    },
    ai: {
      activeAgents: "Active Agents",
      pendingTasks: "Pending Tasks",
      completedToday: "Completed Today",
      avgScore: "Avg System Score",
      dashboard: "Dashboard",
      agents: "Agents",
      reports: "Reports & Analysis",
      marketing: "Marketing Studio",
      approvals: "Approvals",
      hr: "HR Control"
    },
    profiles: {
      title: "Our Profiles",
      business: { title: "Business", desc: "Advanced business solutions", btn: "Read More →" },
      advisor: { title: "Senior Advisor", desc: "Professional consulting for any purpose", btn: "Join as Expert →" },
      housing: { title: "Housing", desc: "Housing and real estate solutions", btn: "View Properties →" }
    },
    form: {
      title: "Contact Us",
      name: "Full Name",
      phone: "Phone",
      email: "Email",
      city: "City",
      desc: "Additional Details",
      submit: "Submit",
      successMsg: "Form submitted successfully!",
      professions: ["Entrepreneur", "Investor", "Consultant", "2026 Residential Conference", "Other"]
    },
    aboutPage: {
      title: "About Workrocks",
      intro: "Workrocks is a leading international platform that connects professionals, entrepreneurs, and business owners worldwide, with the mission of promoting excellence, innovation, and meaningful collaboration.",
      specialization: "We specialize in organizing international conferences and competitions, professional courses, and exclusive meetings with leading global experts—creating real opportunities for growth, exposure, and professional development.",
      consulting: "In addition, Workrocks provides high-level consulting and business guidance, delivered by renowned experts, helping business owners make strategic decisions, optimize processes, and scale their operations.",
      offeringTitle: "What We Offer:",
      offerings: [
        "International conferences and competitions for professionals",
        "Advanced courses and professional training",
        "Exclusive meetings with leading global experts",
        "Personalized business consulting and guidance",
        "Website design and development for clients",
        "Advanced CRM system for managing business, real estate, and finances"
      ],
      vision: "Workrocks is driven by a vision to build a global professional ecosystem, where knowledge, experience, and innovation come together to create real value for people and businesses."
    }
  },
  ru: {
    hero: {
      title: "WORKROCKS",
      subtitle: "Ведущая платформа для бизнеса, консалтинга и жилья",
      getHelpBtn: "Получить помощь",
      conferenceBtn: "Конференция 2026",
      buildSiteBtn: "Создать сайт",
      loginBtn: "Вход в систему",
      requestServiceBtn: "Запрос на обслуживание",
      virtualTourBtn: "Виртуальный тур"
    },
    nav: {
      home: "Главная",
      about: "О нас",
      housing: "Жилье",
      conference: "Конференция 2026",
      agents: "AI Агенты",
      crm: "CRM",
      portal: "Клиентский портал",
      users: "Пользователи"
    },
    ai: {
      activeAgents: "Активные агенты",
      pendingTasks: "Ожидающие задачи",
      completedToday: "Завершено сегодня",
      avgScore: "Средний балл системы",
      dashboard: "Панель управления",
      agents: "Агенты",
      reports: "Отчеты и анализ",
      marketing: "Маркетинговая студия",
      approvals: "Одобрения",
      hr: "Контроль персонала"
    },
    profiles: {
      title: "Наши профили",
      business: { title: "Бизнес", desc: "Передовые бизнес-решения", btn: "Подробнее →" },
      advisor: { title: "Старший советник", desc: "Профессиональные консультации", btn: "Присоединиться как эксперт →" },
      housing: { title: "Жилье", desc: "Решения в сфере недвижимости", btn: "Посмотреть объекты →" }
    },
    form: {
      title: "Связаться с нами",
      name: "Полное имя",
      phone: "Телефон",
      email: "Email",
      city: "Город",
      desc: "Дополнительные детали",
      submit: "Отправить",
      successMsg: "Форма успешно отправлена!",
      professions: ["Предприниматель", "Инвестор", "Консультант", "Другое"]
    },
    aboutPage: {
      title: "О Workrocks",
      intro: "Workrocks — это международная платформа, объединяющая профессионалов, предпринимателей и владельцев бизнеса со всего мира с целью развития превосходства, инноваций и эффективного сотрудничества.",
      specialization: "Мы специализируемся на организации международных конференций и конкурсов, профессиональных курсов и встреч с ведущими мировыми экспертами, создавая реальные возможности для роста, развития и расширения профессиональных горизонтов.",
      consulting: "Кроме того, Workrocks предоставляет высококвалифицированные консультации и сопровождение бизнеса, которые осуществляются признанными экспертами и помогают предпринимателям принимать стратегические решения, оптимизировать процессы и масштабировать деятельность.",
      offeringTitle: "Что мы предлагаем:",
      offerings: [
        "Международные конференции и конкурсы для профессионалов",
        "Продвинутые курсы и профессиональное обучение",
        "Встречи с ведущими экспертами со всего мира",
        "Персонализированные бизнес-консультации и сопровождение",
        "Разработка и создание сайтов для клиентов",
        "Современная CRM-система для управления бизнесом, недвижимостью и финансами",
      ],
      vision: "Workrocks стремится создать глобальную профессиональную экосистему, где знания, опыт и инновации объединяются, создавая реальную ценность для людей и бизнеса."
    }
  },
  fr: {
    hero: {
      title: "WORKROCKS",
      subtitle: "La plateforme leader pour les affaires, le conseil et le logement",
      getHelpBtn: "Obtenir de l'aide",
      conferenceBtn: "Conférence 2026",
      buildSiteBtn: "Créer un site",
      loginBtn: "Connexion",
      requestServiceBtn: "Demande de service",
      virtualTourBtn: "Visite Virtuelle"
    },
    nav: {
      home: "Accueil",
      about: "À propos",
      housing: "Logement",
      conference: "Conférence 2026",
      agents: "Agents AI"
    },
    profiles: {
      title: "Nos Profils",
      business: { title: "Affaires", desc: "Solutions d'affaires avancées", btn: "Lire la suite →" },
      advisor: { title: "Conseiller Senior", desc: "Conseil professionnel pour tout usage", btn: "Rejoindre en tant qu'expert →" },
      housing: { title: "Logement", desc: "Solutions de logement et d'immobilier", btn: "Voir les propriétés →" }
    },
    form: {
      title: "Contactez-nous",
      name: "Nom complet",
      phone: "Téléphone",
      email: "Email",
      city: "Ville",
      desc: "Détails supplémentaires",
      submit: "Envoyer",
      successMsg: "Formulaire envoyé avec succès !",
      professions: ["Entrepreneur", "Investisseur", "Consultant", "Autre"]
    }
  },
  es: {
    hero: {
      title: "WORKROCKS",
      subtitle: "La plataforma líder para negocios, consultoría y vivienda",
      getHelpBtn: "Obtener ayuda",
      conferenceBtn: "Conferencia 2026",
      buildSiteBtn: "Crear sitio",
      loginBtn: "Iniciar sesión",
      requestServiceBtn: "Solicitar servicio",
      virtualTourBtn: "Tour Virtual"
    },
    nav: {
      home: "Inicio",
      about: "Acerca de",
      housing: "Vivienda",
      conference: "Conferencia 2026",
      agents: "Agentes AI"
    },
    profiles: {
      title: "Nuestros Perfiles",
      business: { title: "Negocios", desc: "Soluciones de negocios avanzadas", btn: "Leer más →" },
      advisor: { title: "Asesor Senior", desc: "Consultoría profesional para cualquier propósito", btn: "Unirse como experto →" },
      housing: { title: "Vivienda", desc: "Soluciones de vivienda e inmobiliaria", btn: "Ver propiedades →" }
    },
    form: {
      title: "Contáctenos",
      name: "Nombre completo",
      phone: "Teléfono",
      email: "Email",
      city: "Ciudad",
      desc: "Detalles adicionales",
      submit: "Enviar",
      successMsg: "¡Formulario enviado con éxito!",
      professions: ["Emprendedor", "Inversor", "Consultor", "Otro"]
    }
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('he');
  const dir = language === 'he' ? 'rtl' : 'ltr';
  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, dir, t }}>
      <div dir={dir}>{children}</div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
