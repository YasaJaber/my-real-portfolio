export type Locale = "en" | "ar";

export const translations = {
  // ── Navbar ──
  nav: {
    home: { en: "Home", ar: "الرئيسية" },
    about: { en: "About", ar: "عنّي" },
    projects: { en: "Projects", ar: "المشاريع" },
    contact: { en: "Contact", ar: "تواصل" },
    blog: { en: "Blog", ar: "المدونة" },
  },

  // ── Hero ──
  hero: {
    roles: {
      en: [
        "Full Stack Developer",
        "React & Next.js Developer",
        "Node.js & API Developer",
        "TypeScript Developer",
        "WordPress Developer",
      ],
      ar: [
        "مطوّر Full Stack",
        "مطوّر React وNext.js",
        "مطوّر Node.js وAPIs",
        "مطوّر TypeScript",
        "مطوّر ووردبريس",
      ],
    },
    tagline: {
      en: "I build full-stack web apps from the interface to the database — React and Next.js on the front, Node.js, Express and MongoDB or PostgreSQL on the back. Based in Sohag, available worldwide.",
      ar: "ببني تطبيقات ويب كاملة من الواجهة للداتابيز — React وNext.js في الفرونت، وNode.js وExpress وMongoDB أو PostgreSQL في الباك. من سوهاج، ومتاح للعمل في أي مكان.",
    },
    viewProjects: { en: "View projects", ar: "شوف المشاريع" },
    getInTouch: { en: "Get in touch", ar: "تواصل معايا" },
    scroll: { en: "Scroll", ar: "انزل" },
    heroName: { en: "Yasa Jaber", ar: "يسي جابر" },
  },

  // ── About ──
  about: {
    label: { en: "01 — About", ar: "01 — عنّي" },
    heading: { en: "About me", ar: "عنّي" },
    p1: {
      en: "I'm Yasa, a full stack developer from Sohag, Egypt, studying Information Technology at the Egyptian E-Learning University. I build complete web applications — from the interface to the database — with React, Next.js and TypeScript on the front end and Node.js, Express and MongoDB or PostgreSQL on the back.",
      ar: "أنا يسي، مطوّر Full Stack من سوهاج، بدرس تكنولوجيا المعلومات في الجامعة المصرية للتعلّم الإلكتروني. ببني تطبيقات ويب كاملة — من الواجهة للداتابيز — بـ React وNext.js وTypeScript في الفرونت، وNode.js وExpress وMongoDB أو PostgreSQL في الباك.",
    },
    p2: {
      en: "Recent work includes Masar, a MERN e-learning platform with JWT auth, protected video delivery and auto-generated certificates; Tamkeen, a multi-tenant platform on Next.js and Supabase (PostgreSQL with Row Level Security); and a church management system used weekly by a real church, with role-based dashboards, attendance tracking and PDF/Excel reports.",
      ar: "من أحدث شغلي: مسار، منصة تعليمية MERN فيها مصادقة JWT وفيديوهات محمية وشهادات أوتوماتيك؛ وتمكين، منصة متعددة المدرسين على Next.js وSupabase (PostgreSQL مع Row Level Security)؛ ونظام إدارة كنيسة مستخدم فعليًا كل أسبوع، فيه لوحات تحكم حسب الدور وحضور وتقارير PDF وExcel.",
    },
    p3: {
      en: "I care about clean architecture, secure authentication (JWT, OAuth 2.0, role-based access) and interfaces that stay fast and accessible. I also build custom WordPress sites when a project calls for one.",
      ar: "بيهمني الكود المنظم، والمصادقة الآمنة (JWT وOAuth 2.0 وصلاحيات حسب الدور)، وواجهات سريعة وسهلة الوصول. وبرضو ببني مواقع ووردبريس مخصصة لما المشروع يحتاجها.",
    },
    showCv: { en: "Show / Download CV", ar: "عرض / تحميل السيرة الذاتية" },
    yearsExp: { en: "Projects built", ar: "مشاريع مبنية" },
    frontEndDev: { en: "Full-Stack Development", ar: "تطوير Full Stack" },
    availableForWork: { en: "Available for work", ar: "متاح للعمل" },
    resume: { en: "Resume", ar: "السيرة الذاتية" },
    downloadCv: { en: "Download CV", ar: "تحميل السيرة" },
    close: { en: "Close", ar: "إغلاق" },
  },

  // ── Skills ──
  skills: {
    label: { en: "02 — Skills", ar: "02 — المهارات" },
    heading: { en: "Tools I work with", ar: "الأدوات اللي بشتغل بيها" },
    description: {
      en: "The stack I use to take a product from interface to database.",
      ar: "الـ stack اللي بستخدمه من الواجهة لحد الداتابيز.",
    },
    alwaysLearning: { en: "Always learning", ar: "دايمًا بتعلّم" },
    groups: {
      "Front-End": {
        en: { label: "Front-End", description: "Building fast, responsive interfaces" },
        ar: { label: "الواجهات الأمامية", description: "بناء واجهات سريعة ومتجاوبة" },
      },
      "Back-End": {
        en: { label: "Back-End", description: "APIs, authentication and server logic" },
        ar: { label: "الباك إند", description: "APIs والمصادقة ومنطق السيرفر" },
      },
      "Databases": {
        en: { label: "Databases", description: "Modeling and querying data" },
        ar: { label: "قواعد البيانات", description: "تخزين البيانات والاستعلام عنها" },
      },
      "Tools & CMS": {
        en: { label: "Tools & CMS", description: "Shipping and managing projects" },
        ar: { label: "الأدوات وأنظمة المحتوى", description: "تسليم المشاريع وإدارتها" },
      },
      "CS Fundamentals": {
        en: { label: "CS Fundamentals", description: "Core computer science knowledge" },
        ar: { label: "أساسيات علوم الحاسب", description: "المعرفة الأساسية في علوم الكمبيوتر" },
      },
    },
  },

  // ── Services ──
  services: {
    label: { en: "03 — Services", ar: "03 — الخدمات" },
    heading: { en: "What I offer", ar: "الخدمات اللي بقدمها" },
    description: {
      en: "Full-stack web applications, back-end APIs, and custom WordPress sites.",
      ar: "تطبيقات ويب Full Stack، وواجهات API للباك إند، ومواقع ووردبريس مخصصة.",
    },
    startingFrom: { en: "Starting from", ar: "يبدأ من" },
    whatYouGet: { en: "What you get", ar: "اللي هتحصل عليه" },
    readyToStart: { en: "Ready to start your project?", ar: "جاهز تبدأ مشروعك؟" },
    contactDescription: {
      en: "Choose your preferred way to get in touch and let's discuss your project.",
      ar: "اختار الطريقة اللي تناسبك للتواصل ويلا نتكلم عن مشروعك.",
    },
    letsWorkTogether: { en: "Let's work together", ar: "يلا نشتغل مع بعض" },
    contactMethods: {
      email: { en: "Email me", ar: "ابعتلي إيميل" },
      whatsapp: { en: "WhatsApp", ar: "واتساب" },
    },
    items: {
      fullstack: {
        en: {
          title: "Full-Stack Development",
          description: "Complete web applications — React and Next.js interfaces on top of Node.js, Express and MongoDB or PostgreSQL APIs.",
          features: [
            "React & Next.js front ends",
            "Node.js & Express APIs",
            "TypeScript across the stack",
            "Authentication: JWT & OAuth 2.0",
            "Role-based dashboards",
            "Deployment on Vercel & Render",
          ],
          priceRange: "$500+",
          ctaText: "Start a project",
        },
        ar: {
          title: "تطوير Full Stack",
          description: "تطبيقات ويب كاملة — واجهات React وNext.js فوق APIs بـ Node.js وExpress وMongoDB أو PostgreSQL.",
          features: [
            "واجهات React وNext.js",
            "APIs بـ Node.js وExpress",
            "TypeScript في الفرونت والباك",
            "مصادقة JWT وOAuth 2.0",
            "لوحات تحكم حسب الدور",
            "نشر على Vercel وRender",
          ],
          priceRange: "500$+",
          ctaText: "ابدأ مشروع",
        },
      },
      backend: {
        en: {
          title: "Back-End & APIs",
          description: "Secure REST APIs, database design and authentication for web applications.",
          features: [
            "REST API design & integration",
            "MongoDB & Mongoose data models",
            "PostgreSQL & Supabase with RLS",
            "JWT, OAuth 2.0 & role-based access",
            "File uploads & third-party integrations",
            "Security & performance hardening",
          ],
          priceRange: "$400+",
          ctaText: "Talk about your API",
        },
        ar: {
          title: "الباك إند وAPIs",
          description: "REST APIs آمنة، وتصميم قواعد بيانات، ومصادقة لتطبيقات الويب.",
          features: [
            "تصميم وربط REST APIs",
            "نماذج بيانات MongoDB وMongoose",
            "PostgreSQL وSupabase مع RLS",
            "JWT وOAuth 2.0 وصلاحيات حسب الدور",
            "رفع الملفات والتكامل مع خدمات خارجية",
            "تعزيز الأمان والأداء",
          ],
          priceRange: "400$+",
          ctaText: "اتكلم عن الـ API",
        },
      },
      wordpress: {
        en: {
          title: "WordPress Development",
          description: "Custom WordPress solutions from theme development to e-commerce, optimized for performance and security.",
          features: [
            "Custom theme development",
            "Plugin integration",
            "E-commerce solutions",
            "Performance optimization",
            "Security hardening",
            "Maintenance & support",
          ],
          priceRange: "$400+",
          ctaText: "Get started",
        },
        ar: {
          title: "تطوير ووردبريس",
          description: "حلول ووردبريس مخصصة من تطوير القوالب للتجارة الإلكترونية، محسّنة للأداء والأمان.",
          features: [
            "تطوير قوالب مخصصة",
            "دمج الإضافات",
            "حلول تجارة إلكترونية",
            "تحسين الأداء",
            "تعزيز الأمان",
            "صيانة ودعم",
          ],
          priceRange: "400$+",
          ctaText: "ابدأ الآن",
        },
      },
    },
  },

  // ── Process ──
  process: {
    label: { en: "04 — Process", ar: "04 — طريقة الشغل" },
    heading: {
      en: "A clear path from idea to launch",
      ar: "طريق واضح من الفكرة لحد الإطلاق",
    },
    description: {
      en: "Every project moves through a focused workflow, so expectations stay clear, decisions are documented, and the final website feels intentional from the first screen to the last detail.",
      ar: "كل مشروع بيمشي بخطوات واضحة عشان التوقعات تبقى مفهومة، القرارات متسجلة، والموقع النهائي يطلع مقصود ومتماسك من أول شاشة لآخر تفصيلة.",
    },
    phasesLabel: { en: "Focused phases", ar: "مراحل واضحة" },
    outputLabel: { en: "Main output", ar: "الناتج الأساسي" },
    outputValue: { en: "Launch-ready product", ar: "منتج جاهز للإطلاق" },
    deliverableLabel: { en: "You get", ar: "هتستلم" },
    steps: {
      discovery: {
        en: {
          title: "Discovery",
          description:
            "We define the goal, audience, pages, features, priorities, and what success should look like before touching the interface.",
          deliverable:
            "A clear scope, content checklist, and project direction everyone can agree on.",
        },
        ar: {
          title: "فهم المشروع",
          description:
            "بنحدد الهدف، الجمهور، الصفحات، المميزات، الأولويات، وشكل النجاح قبل ما نبدأ في الواجهة.",
          deliverable:
            "نطاق واضح للمشروع، قائمة محتوى، واتجاه متفق عليه من البداية.",
        },
      },
      design: {
        en: {
          title: "Design",
          description:
            "We shape the layout, visual direction, UX flow, and responsive behavior so the product feels polished before development starts.",
          deliverable:
            "A visual direction, key screen structure, and interaction plan ready for build.",
        },
        ar: {
          title: "التصميم",
          description:
            "بنحدد شكل الصفحات، الاتجاه البصري، تجربة المستخدم، وطريقة ظهور الموقع على كل الأجهزة قبل التنفيذ.",
          deliverable:
            "اتجاه بصري واضح، هيكل للشاشات المهمة، وخطة تفاعل جاهزة للتنفيذ.",
        },
      },
      build: {
        en: {
          title: "Build",
          description:
            "The approved direction becomes a fast, responsive, SEO-friendly website or app with clean code and thoughtful motion.",
          deliverable:
            "A working implementation with responsive layouts, performance care, and core integrations.",
        },
        ar: {
          title: "التنفيذ",
          description:
            "بنحوّل الاتجاه المتفق عليه لموقع أو تطبيق سريع ومتجاوب وصديق لمحركات البحث بكود نظيف وحركة محسوبة.",
          deliverable:
            "نسخة شغالة بتصميم متجاوب، اهتمام بالأداء، وربط الأساسيات المطلوبة.",
        },
      },
      launch: {
        en: {
          title: "Launch",
          description:
            "We test the final experience, connect the domain or hosting, check metadata, and make sure the handoff is smooth.",
          deliverable:
            "A live website, final checks, and a clean handoff for future updates.",
        },
        ar: {
          title: "الإطلاق",
          description:
            "بنختبر التجربة النهائية، نربط الدومين أو الاستضافة، نراجع بيانات السيو، ونسلّم المشروع بشكل مرتب.",
          deliverable:
            "موقع live، مراجعة نهائية، وتسليم واضح يساعد في أي تحديثات بعد كده.",
        },
      },
    },
  },

  // ── Work ──
  work: {
    label: { en: "05 — Projects", ar: "05 — المشاريع" },
    heading: { en: "Selected projects", ar: "مشاريع مختارة" },
    clickToView: { en: "Click to view details", ar: "اضغط لعرض التفاصيل" },
    highlights: { en: "Highlights", ar: "أبرز المميزات" },
    stack: { en: "Stack", ar: "التقنيات" },
    viewRepo: { en: "View Repo", ar: "عرض الكود" },
    livePreview: { en: "Live Preview", ar: "معاينة مباشرة" },
  },

  // ── Blog ──
  blog: {
    label: { en: "06 — Blog", ar: "06 — المدونة" },
    heading: { en: "Latest articles", ar: "أحدث المقالات" },
    viewAll: { en: "View all", ar: "عرض الكل" },
  },

  // ── Contact ──
  contact: {
    label: { en: "07 — Contact", ar: "07 — تواصل" },
    heading: { en: "Got a project in mind?", ar: "عندك مشروع في بالك؟" },
    description: {
      en: "The fastest way to reach me is by email. I usually reply within 24 hours.",
      ar: "أسرع طريقة تتواصل معايا هي الإيميل. عادةً برد خلال ٢٤ ساعة.",
    },
    namePlaceholder: { en: "Your name", ar: "اسمك" },
    emailPlaceholder: { en: "Your email", ar: "إيميلك" },
    messagePlaceholder: { en: "Tell me about your project", ar: "كلّمني عن مشروعك" },
    sending: { en: "Sending...", ar: "جاري الإرسال..." },
    sendMessage: { en: "Send message", ar: "إرسال الرسالة" },
    errorGeneral: {
      en: "Something went wrong. Please try again in a minute.",
      ar: "حصل خطأ. جرّب تاني بعد شوية.",
    },
    errorNetwork: {
      en: "Could not send your message right now. Please try again later.",
      ar: "مقدرتش أبعت رسالتك دلوقتي. جرّب تاني بعدين.",
    },
    thanksWithName: {
      en: (name: string) => `Thanks, ${name}!`,
      ar: (name: string) => `شكرًا ليك يا ${name}!`,
    },
    thanksGeneric: { en: "Thanks for reaching out!", ar: "شكرًا إنك تواصلت معانا!" },
    thanksBody: {
      en: "We'll be in touch with you soon! Your message has been sent and I'll get back to you within 24 hours.",
      ar: "هنتواصل معاك قريب! رسالتك اتبعتت وهردّ عليك خلال ٢٤ ساعة.",
    },
    urgentNote: {
      en: (email: string) => `Need anything urgent? — ${email}`,
      ar: (email: string) => `محتاج حاجة مستعجلة؟ — ${email}`,
    },
    location: { en: "Location", ar: "الموقع" },
    availability: { en: "Availability", ar: "الإتاحة" },
    availabilityValue: { en: "Open to freelance & contract", ar: "متاح لعمل حر وعقود" },
    responseTime: { en: "Response time", ar: "وقت الرد" },
    responseTimeValue: { en: "Within 24 hours", ar: "خلال ٢٤ ساعة" },
  },

  // ── Footer ──
  footer: {
    builtWith: { en: "", ar: "" },
  },

  // ── Chatbot ──
  chatbot: {
    open: { en: "Open assistant", ar: "افتح المساعد" },
    close: { en: "Close chat", ar: "اقفل المحادثة" },
    newChat: { en: "Start new chat", ar: "ابدأ محادثة جديدة" },
    send: { en: "Send message", ar: "ابعت الرسالة" },
    replying: { en: "Writing a reply", ar: "المساعد بيكتب الرد" },
    retry: { en: "Try again", ar: "جرّب تاني" },
    failure: {
      busy: { en: "The assistant is busy. Wait a moment, then try again.", ar: "المساعد مشغول دلوقتي. استنى لحظة وجرّب تاني." },
      error: { en: "The reply didn't come through. Try again.", ar: "الرد موصلش. جرّب تاني." },
    },
    cardKind: {
      project: { en: "Project", ar: "مشروع" },
      service: { en: "Service", ar: "خدمة" },
      article: { en: "Article", ar: "مقال" },
    },
    openCard: {
      project: { en: "View projects", ar: "شوف المشاريع" },
      service: { en: "View service", ar: "شوف الخدمة" },
      article: { en: "Read article", ar: "اقرأ المقال" },
    },
    previewProject: { en: "Open project", ar: "افتح المشروع" },
    reviewDraft: { en: "Review draft in contact form", ar: "راجع المسودة في نموذج التواصل" },
    draftStart: { en: "Help me draft a project inquiry", ar: "ساعدني أجهّز طلب مشروع" },
    draftLoaded: {
      en: "Your draft is in the message field. Edit it and add your contact details when you're ready to send.",
      ar: "المسودة موجودة في خانة الرسالة. راجعها وعدّلها، وضيف بيانات التواصل لما تكون جاهز للإرسال.",
    },
    triggerHints: {
      en: ["Ask me anything", "Explore Yasa's work", "See projects & skills", "Let's talk"],
      ar: ["اسألني أي حاجة", "اكتشف أعمال يسي", "شوف المشاريع والمهارات", "يلا نتكلم"],
    },
    newBadge: { en: "New", ar: "جديد" },
    assistantName: { en: "Yasa's Assistant", ar: "مساعد يسي" },
    onlineNow: { en: "Online now", ar: "متاح الآن" },
    welcomeTitle: { en: "Hey there! 👋", ar: "أهلًا! 👋" },
    welcomeBody: {
      en: "I'm Yasa's personal portfolio assistant. Ask me about his work, skills, projects, or how to get in touch.",
      ar: "أنا المساعد الشخصي لبورتفوليو يسي. اسألني عن شغله، مهاراته، مشاريعه، أو إزاي تتواصل معاه.",
    },
    suggestedQuestions: {
      en: [
        "Who is Yasa?",
        "What are your skills?",
        "Show me your projects",
        "How can I contact you?",
        "What's your experience?",
        "Tell me about Masar project",
        "What technologies do you use?",
        "Are you available for work?",
      ],
      ar: [
        "مين يسي؟",
        "إيه مهاراتك؟",
        "ورّيني مشاريعك",
        "إزاي أتواصل معاك؟",
        "إيه خبرتك؟",
        "كلّمني عن مشروع مسار",
        "بتستخدم إيه تقنيات؟",
        "متاح للشغل؟",
      ],
    },
    inputPlaceholder: { en: "Ask me anything about Yasa...", ar: "اسألني أي حاجة عن يسي..." },
  },

  // ── Language Switcher ──
  langSwitch: {
    switchToArabic: { en: "العربية", ar: "العربية" },
    switchToEnglish: { en: "English", ar: "English" },
  },
} as const;

export type Translations = typeof translations;
