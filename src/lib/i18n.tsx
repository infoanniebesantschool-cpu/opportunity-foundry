import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Locale = "en" | "hi";

const STORAGE_KEY = "abs_locale";

type Dictionary = {
  orgShortName: string;
  registeredWithOrg: string;
  skipToContent: string;
  openMenu: string;
  menuTitle: string;
  more: string;
  contact: string;
  supportOurWork: string;
  callOffice: string;
  societyRegNo: string;
  registeredWith: string;
  descriptor: string;
  switchLanguageLabel: string;
  switchLanguageButton: string;
  nav: {
    about: string;
    whatWeDo: string;
    programs: string;
    impact: string;
    stories: string;
    blogNews: string;
    shop: string;
    getInvolved: string;
    resources: string;
    csr: string;
    volunteer: string;
    campaigns: string;
    events: string;
    gallery: string;
    transparency: string;
    contact: string;
  };
  footer: {
    orgHeading: string;
    supportHeading: string;
    informedHeading: string;
    give: string;
    privacy: string;
    staffEditor: string;
    tagline: string;
  };
  mobileBar: {
    give: string;
    whatsapp: string;
    call: string;
  };
  cards: {
    learnMore: string;
    readStory: string;
    seeCampaign: string;
    statusActive: string;
    noTargetNote: string;
  };
  updates: {
    eyebrow: string;
    title: string;
    lead: string;
    allBtn: string;
    article: string;
    newsSnippet: string;
    readArticle: string;
    readUpdate: string;
  };
  slider: {
    badge: string;
    visitShop: string;
    pause: string;
    play: string;
    prev: string;
    next: string;
    slides: Record<string, { title: string; category: string; caption: string }>;
  };
  help: {
    launcherOpen: string;
    launcherClose: string;
    openAria: string;
    closeAria: string;
    title: string;
    intro: string;
    backToTopics: string;
    chatWhatsapp: string;
    teamNote: string;
    callPrefix: string;
    directions: string;
    topics: {
      admissions: { label: string; hint: string; body: string; cta1: string; cta2: string };
      donations: { label: string; hint: string; body: string; cta1: string };
      csr: { label: string; hint: string; body: string; cta1: string; cta2: string };
      shop: { label: string; hint: string; body: string; cta1: string };
      contact: { label: string; hint: string; body: string; cta1: string };
    };
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroLead: string;
    exploreWork: string;
    supportMission: string;
    talkToUs: string;
    whoWeAreEyebrow: string;
    whoWeAreTitle: string;
    whoWeAreLead: string;
    whoWeAreP1: string;
    whoWeAreP2: string;
    readStory: string;
    statLabels: Record<string, string>;
    whatWeDoEyebrow: string;
    whatWeDoTitle: string;
    whatWeDoLead: string;
    allPrograms: string;
    pillarText: Record<string, { title: string; short: string }>;
    whoWeSupportEyebrow: string;
    whoWeSupportTitle: string;
    whoWeSupportLead: string;
    whoWeSupportBullets: string[];
    whoWeSupportQuote: string;
    approachEyebrow: string;
    approachTitle: string;
    approachLead: string;
    approachSteps: Array<{ step: string; text: string }>;
    storiesEyebrow: string;
    storiesTitle: string;
    storiesLead: string;
    allStories: string;
    storyText: Record<string, { title: string; summary: string }>;
    currentCampaign: string;
    seeCampaign: string;
    allCampaigns: string;
    campaignText: Record<string, { title: string; summary: string; why: string }>;
    getInvolvedEyebrow: string;
    getInvolvedTitle: string;
    getInvolvedLead: string;
    ways: {
      give: { title: string; text: string; cta: string };
      sponsor: { title: string; text: string; cta: string };
      partner: { title: string; text: string; cta: string };
      volunteer: { title: string; text: string; cta: string };
    };
    transparencyEyebrow: string;
    transparencyTitle: string;
    transparencyLead: string;
    seeTransparency: string;
    credentialsText: Array<{ label: string; detail: string }>;
    closingCtaTitle: string;
    closingCtaDesc: string;
    otherWays: string;
  };
  donate: {
    heroEyebrow: string;
    heroTitle: string;
    heroLead: string;
    tabUpi: string;
    tabBank: string;
    alreadyTransferred: string;
    switchBankTab: string;
    bankTitle: string;
    bankLeadBefore: string;
    bankLeadLink: string;
    confidenceTitle: string;
    seeDocs: string;
    largerTitle: string;
    largerBody: string;
    sponsorBtn: string;
    inKindBtn: string;
    receiptEyebrow: string;
    receiptTitle: string;
    receiptLead: string;
    monthlyEyebrow: string;
    monthlyTitle: string;
    monthlyLead: string;
    monthlyBody: string;
  };
  contactPage: {
    heroEyebrow: string;
    heroTitle: string;
    heroLead: string;
    whatsappBtn: string;
    phoneTitle: string;
    niramayaNote: string;
    emailTitle: string;
    campusTitle: string;
    openMaps: string;
    hoursFallback: string;
    formEyebrow: string;
    formTitle: string;
    formLead: string;
    checklistPrefix: string;
    checklistLink: string;
    submitLabel: string;
    successTitle: string;
  };
  checklist: {
    eyebrow: string;
    title: string;
    lead: string;
    readyCount: (done: number, total: number) => string;
    savedLocally: string;
    reset: string;
    print: string;
    allDone: string;
    note: string;
    niramayaPrefix: string;
    items: Record<string, { label: string; hint: string }>;
  };
};

const en: Dictionary = {
  orgShortName: "Dr. Annie Besant Special School",
  registeredWithOrg: "Department of Social Justice, Government of Madhya Pradesh",
  skipToContent: "Skip to content",
  openMenu: "Open menu",
  menuTitle: "Menu",
  more: "More",
  contact: "Contact",
  supportOurWork: "Support Our Work",
  callOffice: "Call the office",
  societyRegNo: "Society Reg No",
  registeredWith: "Registered with",
  descriptor: "A school for intellectually disabled",
  switchLanguageLabel: "Switch language to Hindi",
  switchLanguageButton: "हिंदी",
  nav: {
    about: "About",
    whatWeDo: "What We Do",
    programs: "Programs",
    impact: "Impact",
    stories: "Stories",
    blogNews: "Blog & News",
    shop: "Shop",
    getInvolved: "Get Involved",
    resources: "Resources",
    csr: "CSR & Partnerships",
    volunteer: "Volunteer",
    campaigns: "Campaigns",
    events: "Events",
    gallery: "Gallery",
    transparency: "Transparency",
    contact: "Contact",
  },
  footer: {
    orgHeading: "The organisation",
    supportHeading: "Support",
    informedHeading: "Stay informed",
    give: "Give",
    privacy: "Privacy & photo consent",
    staffEditor: "Staff editor",
    tagline: "A registered non-profit voluntary organisation.",
  },
  mobileBar: {
    give: "Give",
    whatsapp: "WhatsApp",
    call: "Call",
  },
  cards: {
    learnMore: "Learn more",
    readStory: "Read the story",
    seeCampaign: "See this campaign",
    statusActive: "active",
    noTargetNote: "A funding target has not been published for this campaign yet.",
  },
  updates: {
    eyebrow: "Blog & News",
    title: "Latest news & updates",
    lead: "Stories from our classrooms, project milestones and official school announcements.",
    allBtn: "All articles & news",
    article: "Article",
    newsSnippet: "News Snippet",
    readArticle: "Read article",
    readUpdate: "Read update",
  },
  slider: {
    badge: "Made in our vocational units",
    visitShop: "Visit the shop",
    pause: "Pause slideshow",
    play: "Play slideshow",
    prev: "Previous handmade item",
    next: "Next handmade item",
    slides: {},
  },
  help: {
    launcherOpen: "Need help?",
    launcherClose: "Close",
    openAria: "Open help assistant",
    closeAria: "Close help assistant",
    title: "How can we help?",
    intro: "Choose a topic to find the right information or contact the school team.",
    backToTopics: "Back to topics",
    chatWhatsapp: "Chat with staff on WhatsApp",
    teamNote: "A school team member can help with personal questions.",
    callPrefix: "Call",
    directions: "Directions",
    topics: {
      admissions: {
        label: "Admissions & programs",
        hint: "Education, support and visits",
        body:
          "Dr. Annie Besant Special School supports children and young people with intellectual and developmental disabilities through special education, residential care, rehabilitation, therapy and vocational skills. Contact the team for admissions guidance or to arrange a visit; please call before visiting because office hours are not published online.",
        cta1: "Explore programs",
        cta2: "Ask about admissions",
      },
      donations: {
        label: "Donations & 80G",
        hint: "Ways to give and receipts",
        body:
          "The Donate page has the current UPI/QR and bank-transfer information, along with guidance about 80G receipts. If you need help before making a donation or requesting a receipt, contact the office.",
        cta1: "Donation options",
      },
      csr: {
        label: "Corporate CSR",
        hint: "Projects and due diligence",
        body:
          "Explore the school's CSR project modules, eligibility information and due-diligence checklist. Some registration numbers and documents are shared by the office on request, so please contact the team for the latest formal documents.",
        cta1: "CSR partnerships",
        cta2: "Transparency checklist",
      },
      shop: {
        label: "School shop",
        hint: "Learner-made products",
        body:
          "Learners create handloom goods from reused cloth, incense, Holi colours, candles, paper bags and other crafts. Products are made in small batches; check each listing for current availability and price information.",
        cta1: "Browse the shop",
      },
      contact: {
        label: "Contact & campus",
        hint: "Address and how to reach us",
        body: "Call the office before visiting; published office hours are not currently available.",
        cta1: "Contact the school",
      },
    },
  },
  home: {
    heroEyebrow: "Narmadapuram, Madhya Pradesh · Since 2002",
    heroTitle: "Creating opportunities to learn, work and live with dignity.",
    heroLead:
      "Dr. Annie Besant Special School supports children and young people with intellectual disabilities through special education, residential care, rehabilitation and real vocational skills — the kind that lead to work, income and a place in community life.",
    exploreWork: "Explore our work",
    supportMission: "Support our mission",
    talkToUs: "Talk to us",
    whoWeAreEyebrow: "Who we are",
    whoWeAreTitle: "A registered institution, not a campaign.",
    whoWeAreLead: "",
    whoWeAreP1: "",
    whoWeAreP2: "",
    readStory: "Read our full story",
    statLabels: {},
    whatWeDoEyebrow: "What we do",
    whatWeDoTitle: "Six areas of work, one direction.",
    whatWeDoLead: "Education, care and skills that move a young person from learning towards independence.",
    allPrograms: "All programs",
    pillarText: {},
    whoWeSupportEyebrow: "Who we support",
    whoWeSupportTitle: "Supporting every individual's potential.",
    whoWeSupportLead: "",
    whoWeSupportBullets: [],
    whoWeSupportQuote: "",
    approachEyebrow: "Our approach",
    approachTitle: "From identification to independence.",
    approachLead: "A sequence the organisation has followed for more than two decades — not a slogan.",
    approachSteps: [],
    storiesEyebrow: "Stories",
    storiesTitle: "Impact is more than a number.",
    storiesLead: "Accounts drawn from the organisation's own record of its work.",
    allStories: "All stories",
    storyText: {},
    currentCampaign: "Current campaign",
    seeCampaign: "See this campaign",
    allCampaigns: "All campaigns",
    campaignText: {},
    getInvolvedEyebrow: "Get involved",
    getInvolvedTitle: "There are many ways to make a difference.",
    getInvolvedLead: "Choose the one that fits how you want to contribute.",
    ways: {
      give: {
        title: "Give",
        text: "A one-time or monthly contribution towards education, care and skills.",
        cta: "Support our work",
      },
      sponsor: {
        title: "Sponsor",
        text: "Back a specific need — vocational material, transport, residential care.",
        cta: "Fund a need",
      },
      partner: {
        title: "Partner",
        text: "Explore a CSR or institutional partnership with measurable, reported outcomes.",
        cta: "Partner with us",
      },
      volunteer: {
        title: "Volunteer",
        text: "Teaching, workshop skills, professional expertise, marketing or events.",
        cta: "Become a volunteer",
      },
    },
    transparencyEyebrow: "Transparency",
    transparencyTitle: "Give with confidence.",
    transparencyLead:
      "We publish what we can verify, and say plainly when something has not been published yet.",
    seeTransparency: "See transparency & documents",
    credentialsText: [],
    closingCtaTitle: "There is ability here. Support helps create the conditions in which it grows.",
    closingCtaDesc: "",
    otherWays: "Other ways to help",
  },
  donate: {
    heroEyebrow: "Support our work",
    heroTitle: "Help create opportunities, skills and independence.",
    heroLead:
      "Your contribution supports special education, residential care, transport, and vocational training at Dr. Annie Besant Special School.",
    tabUpi: "Dynamic UPI & QR (Zero Fee)",
    tabBank: "Bank Transfer (NEFT / IMPS / CSR)",
    alreadyTransferred: "Already transferred via NEFT, RTGS, IMPS, or cheque?",
    switchBankTab: "Submit details in the Bank Transfer & 80G tab",
    bankTitle: "Direct Bank Transfer",
    bankLeadBefore:
      "Prefer net banking, NEFT, RTGS, or IMPS? Transfer directly to the society's Canara Bank account below, then share your transfer reference in the ",
    bankLeadLink: "80G receipt form below",
    confidenceTitle: "Donate with confidence",
    seeDocs: "See transparency & documents",
    largerTitle: "Giving a larger amount?",
    largerBody: "Program and project sponsorship is handled as a conversation, not a checkout.",
    sponsorBtn: "Sponsor a program or project",
    inKindBtn: "Give equipment or materials",
    receiptEyebrow: "Bank Transfer / Offline 80G Receipt",
    receiptTitle: "Already paid via NEFT, IMPS, or cheque?",
    receiptLead:
      "Share your transaction reference and PAN here so the office can reconcile it and issue your 80G receipt.",
    monthlyEyebrow: "Monthly giving",
    monthlyTitle: "Regular support is what keeps a school running.",
    monthlyLead:
      "A monthly contribution lets the organisation plan — teaching, care, transport and workshop materials all recur every single month.",
    monthlyBody:
      "The organisation intends to build a recurring supporter community with impact updates, stories and the annual report. The name and any details of that programme will be confirmed by the organisation before launch — we do not promise benefits that cannot yet be delivered.",
  },
  contactPage: {
    heroEyebrow: "Contact",
    heroTitle: "Talk to us.",
    heroLead:
      "Whether you are a family enquiring about admission, a donor checking details, or a partner planning a visit — reach out directly.",
    whatsappBtn: "Message on WhatsApp",
    phoneTitle: "Phone",
    niramayaNote: "For Niramaya insurance assistance",
    emailTitle: "Email",
    campusTitle: "Campus",
    openMaps: "Open in Google Maps",
    hoursFallback: "Office hours have not been published — please call before visiting.",
    formEyebrow: "Send a message",
    formTitle: "Tell us what you need and we will point you to the right person.",
    formLead: "Enrolment, donations, partnerships, volunteering or a campus visit — one form reaches the office.",
    checklistPrefix: "For enrolment, keep the document checklist ready:",
    checklistLink: "open the interactive checklist",
    submitLabel: "Send message",
    successTitle: "Thank you — your message has been received.",
  },
  checklist: {
    eyebrow: "For families",
    title: "Enrolment document checklist",
    lead: "Use this interactive list to tick off each document before you call or visit the school office.",
    readyCount: (done, total) => `${done} of ${total} documents ready`,
    savedLocally: "Saved automatically on this device so you can return later.",
    reset: "Reset",
    print: "Print list",
    allDone: "All documents are checked off. Call the office to schedule your enrolment visit.",
    note:
      "If any document is difficult to obtain, please contact the office rather than delaying your enquiry — the team can advise on what is possible.",
    niramayaPrefix: "For Niramaya insurance assistance, call",
    items: {
      udid: {
        label: "UDID card number and disability certificate",
        hint: "Carry both the UDID card/number and the accompanying disability certificate.",
      },
      "residence-aadhaar": {
        label: "Residence certificate and Aadhaar card",
        hint: "Proof of residence along with Aadhaar card for the applicant.",
      },
      photo: {
        label: "One passport-size photograph of the applicant",
        hint: "A recent colour passport-size photo.",
      },
      "ration-samagra": {
        label: "Ration card including Samagra ID",
        hint: "Family ration card showing the Samagra ID number.",
      },
      bank: {
        label: "Bank passbook details",
        hint: "Copy of the front page showing account number and IFSC.",
      },
      mobile: {
        label: "Active contact mobile number",
        hint: "A number where the office can reach the family reliably.",
      },
    },
  },
};

const hi: Dictionary = {
  orgShortName: "डॉ. एनी बेसेंट विशेष विद्यालय",
  registeredWithOrg: "सामाजिक न्याय विभाग, मध्य प्रदेश शासन",
  skipToContent: "मुख्य सामग्री पर जाएँ",
  openMenu: "मेनू खोलें",
  menuTitle: "मेनू",
  more: "अन्य पृष्ठ",
  contact: "संपर्क",
  supportOurWork: "सहयोग करें",
  callOffice: "कार्यालय को कॉल करें",
  societyRegNo: "समिति पंजीयन क्र.",
  registeredWith: "पंजीकृत:",
  descriptor: "बौद्धिक दिव्यांग बच्चों हेतु विशेष विद्यालय",
  switchLanguageLabel: "Switch language to English",
  switchLanguageButton: "EN",
  nav: {
    about: "हमारे बारे में",
    whatWeDo: "हमारा कार्य",
    programs: "कार्यक्रम",
    impact: "प्रभाव",
    stories: "कहानियाँ",
    blogNews: "ब्लॉग व समाचार",
    shop: "शॉप",
    getInvolved: "जुड़ें",
    resources: "संसाधन",
    csr: "CSR एवं साझेदारी",
    volunteer: "स्वयंसेवक",
    campaigns: "अभियान",
    events: "आयोजन",
    gallery: "गैलरी",
    transparency: "पारदर्शिता",
    contact: "संपर्क",
  },
  footer: {
    orgHeading: "संस्था",
    supportHeading: "सहयोग करें",
    informedHeading: "जानकारी",
    give: "दान दें",
    privacy: "गोपनीयता एवं फ़ोटो सहमति",
    staffEditor: "स्टाफ़ एडिटर",
    tagline: "एक पंजीकृत गैर-लाभकारी स्वैच्छिक संस्था।",
  },
  mobileBar: {
    give: "दान दें",
    whatsapp: "WhatsApp",
    call: "कॉल",
  },
  cards: {
    learnMore: "अधिक जानें",
    readStory: "कहानी पढ़ें",
    seeCampaign: "यह अभियान देखें",
    statusActive: "सक्रिय",
    noTargetNote: "इस अभियान के लिए धनराशि लक्ष्य अभी प्रकाशित नहीं किया गया है।",
  },
  updates: {
    eyebrow: "ब्लॉग व समाचार",
    title: "ताज़ा समाचार एवं अपडेट",
    lead: "हमारी कक्षाओं की कहानियाँ, परियोजना उपलब्धियाँ और विद्यालय की आधिकारिक सूचनाएँ।",
    allBtn: "सभी लेख व समाचार",
    article: "लेख",
    newsSnippet: "समाचार झलक",
    readArticle: "लेख पढ़ें",
    readUpdate: "अपडेट पढ़ें",
  },
  slider: {
    badge: "हमारी व्यावसायिक इकाइयों में निर्मित",
    visitShop: "शॉप देखें",
    pause: "स्लाइडशो रोकें",
    play: "स्लाइडशो चलाएँ",
    prev: "पिछला हस्तनिर्मित उत्पाद",
    next: "अगला हस्तनिर्मित उत्पाद",
    slides: {
      "decorative-tree-candles": {
        title: "सजावटी ट्री मोमबत्तियाँ",
        category: "उत्सव एवं मोमबत्तियाँ",
        caption: "हमारी उत्सव व्यावसायिक इकाई में हाथ से बनाई गई सजावटी मोमबत्तियाँ।",
      },
      "woven-flap-pouches": {
        title: "बुने हुए फ़्लैप पाउच",
        category: "हथकरघा",
        caption: "गहरे बॉर्डर और फूलदार बटन के साथ केसरिया व रस्ट रंग के हथकरघा पाउच।",
      },
      "printed-handbags-with-statement-handles": {
        title: "लकड़ी के हैंडल वाले प्रिंटेड हैंडबैग",
        category: "व्यावसायिक शिल्प",
        caption: "लोक कढ़ाई और मुड़े हुए लकड़ी के हैंडल वाले गहरे नीले प्रिंटेड बैग।",
      },
      "round-fabric-mats-bold-colours": {
        title: "गोल कपड़े के मैट — चटक रंग",
        category: "हथकरघा",
        caption: "लाल, टेराकोटा और नीले प्रिंट में रज़ाईदार गोल टेबल मैट।",
      },
      "woven-panel-tote-bags": {
        title: "बुने हुए पैनल टोट बैग",
        category: "हथकरघा",
        caption: "हथकरघा पैनल और ज्यामितीय ट्रिम से बने दैनिक उपयोग के टोट बैग।",
      },
      "neutral-fabric-pouches-mini-bags": {
        title: "कपड़े के पाउच एवं मिनी बैग",
        category: "व्यावसायिक शिल्प",
        caption: "क्रीम क्विल्टेड ज़िप पाउच और कढ़ाईदार रोज़मर्रा के मिनी बैग।",
      },
    },
  },
  help: {
    launcherOpen: "सहायता चाहिए?",
    launcherClose: "बंद करें",
    openAria: "सहायता सहायक खोलें",
    closeAria: "सहायता सहायक बंद करें",
    title: "हम आपकी कैसे मदद करें?",
    intro: "सही जानकारी पाने या विद्यालय टीम से संपर्क करने के लिए कोई विषय चुनें।",
    backToTopics: "विषयों पर वापस जाएँ",
    chatWhatsapp: "WhatsApp पर स्टाफ़ से बात करें",
    teamNote: "व्यक्तिगत प्रश्नों में विद्यालय टीम आपकी सहायता कर सकती है।",
    callPrefix: "कॉल करें",
    directions: "दिशा-निर्देश",
    topics: {
      admissions: {
        label: "प्रवेश एवं कार्यक्रम",
        hint: "शिक्षा, सहयोग और विद्यालय भ्रमण",
        body:
          "डॉ. एनी बेसेंट विशेष विद्यालय बौद्धिक एवं विकासात्मक दिव्यांग बच्चों और युवाओं को विशेष शिक्षा, आवासीय देखभाल, पुनर्वास, थेरेपी और व्यावसायिक कौशल प्रशिक्षण प्रदान करता है। प्रवेश जानकारी या भ्रमण के लिए कृपया पहले कॉल करें।",
        cta1: "कार्यक्रम देखें",
        cta2: "प्रवेश संबंधी प्रश्न पूछें",
      },
      donations: {
        label: "दान एवं 80G रसीद",
        hint: "सहयोग के तरीके और रसीद",
        body:
          "दान पृष्ठ पर वर्तमान UPI/QR और बैंक ट्रांसफ़र विवरण के साथ 80G रसीद की जानकारी उपलब्ध है। दान करने या रसीद पाने में किसी भी सहायता के लिए कार्यालय से संपर्क करें।",
        cta1: "दान के विकल्प",
      },
      csr: {
        label: "कॉर्पोरेट CSR",
        hint: "परियोजनाएँ और दस्तावेज़",
        body:
          "विद्यालय के CSR प्रोजेक्ट मॉड्यूल, पात्रता जानकारी और पारदर्शिता विवरण देखें। कुछ पंजीयन संख्याएँ और प्रमाणपत्र कार्यालय द्वारा अनुरोध पर साझा किए जाते हैं।",
        cta1: "CSR साझेदारी",
        cta2: "पारदर्शिता सूची",
      },
      shop: {
        label: "विद्यालय शॉप",
        hint: "विद्यार्थियों द्वारा निर्मित उत्पाद",
        body:
          "हमारे प्रशिक्षु पुराने कपड़ों से हथकरघा उत्पाद, अगरबत्ती, होली रंग, मोमबत्तियाँ, पेपर बैग और अन्य हस्तशिल्प तैयार करते हैं। उपलब्धता और मूल्य के लिए प्रत्येक उत्पाद देखें।",
        cta1: "शॉप देखें",
      },
      contact: {
        label: "संपर्क एवं परिसर",
        hint: "पता और संपर्क माध्यम",
        body: "कृपया विद्यालय आने से पहले कार्यालय को कॉल करें; कार्यालय समय ऑनलाइन प्रकाशित नहीं हैं।",
        cta1: "विद्यालय से संपर्क करें",
      },
    },
  },
  home: {
    heroEyebrow: "नर्मदापुरम, मध्य प्रदेश · 2002 से",
    heroTitle: "सीखने, काम करने और सम्मान के साथ जीने के अवसर बनाना।",
    heroLead:
      "डॉ. एनी बेसेंट विशेष विद्यालय बौद्धिक दिव्यांग बच्चों और युवाओं को विशेष शिक्षा, आवासीय देखभाल, पुनर्वास और वास्तविक व्यावसायिक कौशल के माध्यम से स्वावलंबन की ओर आगे बढ़ाता है।",
    exploreWork: "हमारा कार्य देखें",
    supportMission: "हमारे मिशन का सहयोग करें",
    talkToUs: "हमसे बात करें",
    whoWeAreEyebrow: "हम कौन हैं",
    whoWeAreTitle: "एक पंजीकृत संस्था, केवल एक अभियान नहीं।",
    whoWeAreLead:
      "2002 से नर्मदापुरम में बौद्धिक दिव्यांग बच्चों व युवाओं के लिए विशेष शिक्षा, आवासीय देखभाल और व्यावसायिक प्रशिक्षण।",
    whoWeAreP1:
      "संस्था की जड़ें 1985 से जुड़ी हैं। वर्ष 2002 में बौद्धिक दिव्यांग बच्चों के लिए यह यात्रा शुरू हुई और 2003 में मध्य प्रदेश शासन के सामाजिक न्याय विभाग में पंजीयन हुआ।",
    whoWeAreP2:
      "वर्ष 2001 से टीम हर साल ग्रामीण क्षेत्रों में घर-घर सर्वेक्षण करती है, ताकि उन परिवारों तक शिक्षा पहुँच सके जिन्हें इसकी जानकारी नहीं थी।",
    readStory: "हमारी पूरी कहानी पढ़ें",
    statLabels: {
      "Special school established": "विशेष विद्यालय की स्थापना",
      "Sanctioned learner intake (50 day + 25 residential)": "स्वीकृत विद्यार्थी क्षमता (50 दिवस + 25 आवासीय)",
      "Residential places at Samarth Vihar": "समर्थ विहार में आवासीय स्थान",
      "Village surveys running every year since": "हर वर्ष ग्रामीण सर्वेक्षण प्रारंभ",
    },
    whatWeDoEyebrow: "हमारा कार्य",
    whatWeDoTitle: "छह कार्य क्षेत्र, एक दिशा।",
    whatWeDoLead: "ऐसी शिक्षा, देखभाल और कौशल जो सीखने से स्वावलंबन तक की राह बनाते हैं।",
    allPrograms: "सभी कार्यक्रम",
    pillarText: {
      "special-education": {
        title: "विशेष शिक्षा",
        short:
          "प्रशिक्षित विशेष शिक्षकों द्वारा बौद्धिक दिव्यांग बच्चों के लिए व्यक्तिगत एवं आवश्यकता-आधारित शिक्षण।",
      },
      "residential-care": {
        title: "आवासीय सुविधा — समर्थ (विकल्प) विहार",
        short:
          "24 घंटे देखभाल के साथ आवासीय व डे-बोर्डिंग सुविधा — जिले में अपनी तरह की एकमात्र संस्था।",
      },
      "rehabilitation-and-awareness": {
        title: "पुनर्वास, स्वास्थ्य एवं जागरूकता",
        short:
          "ग्रामीण क्षेत्रों में घर-घर सर्वेक्षण, जागरूकता शिविर तथा नियमित स्वास्थ्य व मनोचिकित्सकीय परीक्षण।",
      },
      "vocational-training": {
        title: "व्यावसायिक एवं कार्य कौशल",
        short:
          "पुराने कपड़ों से हथकरघा, अगरबत्ती, होली रंग, मोमबत्तियाँ, पेपर बैग और उत्सव सामग्री जैसे विपणन योग्य उत्पाद।",
      },
      "sangeet-academy": {
        title: "डॉ. एनी बेसेंट संगीत अकादमी",
        short:
          "शास्त्रीय गायन, तबला, गिटार और हारमोनियम का प्रशिक्षण — दिव्यांग व सामान्य दोनों विद्यार्थियों के लिए।",
      },
      "teacher-training": {
        title: "शिक्षक विकास एवं प्रशिक्षण",
        short:
          "भोज (मुक्त) विश्वविद्यालय से संबद्ध विशेष शिक्षा फाउंडेशन कोर्स (2005 से संचालित)।",
      },
    },
    whoWeSupportEyebrow: "हम किनका सहयोग करते हैं",
    whoWeSupportTitle: "प्रत्येक व्यक्ति की क्षमता का सम्मान और विकास।",
    whoWeSupportLead:
      "मुख्यतः नर्मदापुरम और आसपास के ग्रामीण व कमजोर आय वर्ग के परिवारों के बौद्धिक एवं विकासात्मक दिव्यांग बच्चे और युवा।",
    whoWeSupportBullets: [
      "कुल स्वीकृत क्षमता 75 विद्यार्थी — 50 दिवस छात्र और 25 आवासीय स्थान।",
      "अधिकांश विद्यार्थी विद्यालय की संशोधित वैन द्वारा आसपास के गाँवों से आते हैं।",
      "स्वास्थ्य परीक्षण, जागरूकता शिविर और निरामय बीमा सहायता में परिवारों की सक्रिय भागीदारी।",
      "संगीत अकादमी में दिव्यांग और सामान्य विद्यार्थी साथ-साथ सीखते हैं।",
    ],
    whoWeSupportQuote:
      "हर व्यक्ति अलग है। हमारा दृष्टिकोण प्रत्येक बच्चे की क्षमता, आवश्यकता और संभावनाओं को समझने से शुरू होता है।",
    approachEyebrow: "हमारा दृष्टिकोण",
    approachTitle: "पहचान से स्वावलंबन तक।",
    approachLead: "दो दशकों से अधिक समय से अपनाई जा रही एक ठोस और व्यावहारिक प्रक्रिया।",
    approachSteps: [
      {
        step: "पहचान",
        text: "भीतरी गाँवों में घर-घर सर्वेक्षण द्वारा उन बच्चों की पहचान जो किसी भी सहायता से वंचित हैं।",
      },
      {
        step: "समझ",
        text: "सबसे पहले स्वास्थ्य एवं मनोचिकित्सकीय परीक्षण और परिवार से संवाद किया जाता है।",
      },
      {
        step: "शिक्षण",
        text: "विशेष शिक्षक संवाद, व्यावहारिक शिक्षा और दैनिक स्व-देखभाल पर काम करते हैं।",
      },
      {
        step: "अभ्यास",
        text: "कक्षा, कार्यशाला और आवास में कौशलों का प्रतिदिन अभ्यास कराया जाता है।",
      },
      {
        step: "कौशल विकास",
        text: "हथकरघा, अगरबत्ती निर्माण, हस्तशिल्प और संगीत में व्यावसायिक प्रशिक्षण।",
      },
      {
        step: "आत्मविश्वास",
        text: "मंच प्रदर्शन, प्रदर्शनियाँ और स्टॉल विद्यार्थियों को समाज से जोड़ते हैं।",
      },
      {
        step: "स्वावलंबन",
        text: "आजीविका देने वाला कार्य, स्थायी दिनचर्या और समुदाय में सम्मानजनक स्थान।",
      },
    ],
    storiesEyebrow: "कहानियाँ",
    storiesTitle: "प्रभाव केवल एक संख्या नहीं है।",
    storiesLead: "संस्था के अपने कार्य-अनुभवों से जुड़ी वास्तविक गाथाएँ।",
    allStories: "सभी कहानियाँ",
    storyText: {
      "first-four-enrolments": {
        title: "वे चार परिवार जिन्होंने संभव की नई राह खोली",
        summary:
          "वर्ष 2002 में विद्यालय चार विद्यार्थियों के साथ शुरू हुआ। उनके अभिभावकों ने दिव्यांगता के बावजूद शिक्षा की राह चुनी।",
      },
      "handloom-from-waste-cloth": {
        title: "एक हथकरघा, पुरानी साड़ियाँ और पहली कमाई",
        summary:
          "2015 में शुरू हथकरघा परियोजना पुराने कपड़ों को चादर, मैट और टेबल कवर में बदलकर प्रशिक्षण को आय से जोड़ती है।",
      },
      "flowers-from-the-narmada": {
        title: "मंदिर के फूल जो नदी में नहीं पहुँचते",
        summary:
          "ट्रैश फ़ॉर कैश सोसायटी के सहयोग से मंदिर के फूलों को अगरबत्ती व होली रंगों में बदला जाता है — रोज़गार भी और स्वच्छ नर्मदा भी।",
      },
    },
    currentCampaign: "वर्तमान अभियान",
    seeCampaign: "यह अभियान देखें",
    allCampaigns: "सभी अभियान",
    campaignText: {
      "vocational-workshop-materials": {
        title: "व्यावसायिक कार्यशाला को निरंतर चलाएँ",
        summary:
          "हथकरघा, अगरबत्ती और शिल्प परियोजनाओं के लिए कच्चा माल, उपकरण और रखरखाव — वह कार्य जो प्रशिक्षण को कमाई में बदलता है।",
        why: "यह कार्यक्रम का वह हिस्सा है जहाँ कौशल आय में बदलता है। कार्यशाला रुकने से विद्यार्थियों की दिनचर्या और कमाई दोनों प्रभावित होते हैं।",
      },
    },
    getInvolvedEyebrow: "हमारे साथ जुड़ें",
    getInvolvedTitle: "योगदान देने के कई माध्यम हैं।",
    getInvolvedLead: "वह तरीका चुनें जो आपके लिए सबसे उपयुक्त हो।",
    ways: {
      give: {
        title: "दान दें",
        text: "शिक्षा, देखभाल और कौशल प्रशिक्षण के लिए एकमुश्त या मासिक सहयोग।",
        cta: "सहयोग करें",
      },
      sponsor: {
        title: "प्रायोजित करें",
        text: "किसी विशेष आवश्यकता — कच्चा माल, परिवहन या आवासीय देखभाल — का सहयोग करें।",
        cta: "योगदान दें",
      },
      partner: {
        title: "साझेदारी करें",
        text: "मापने योग्य परिणामों वाली CSR या संस्थागत साझेदारी के लिए जुड़ें।",
        cta: "साझेदारी करें",
      },
      volunteer: {
        title: "स्वयंसेवक बनें",
        text: "शिक्षण, कार्यशाला कौशल, पेशेवर अनुभव, मार्केटिंग या आयोजनों में सहयोग।",
        cta: "स्वयंसेवक बनें",
      },
    },
    transparencyEyebrow: "पारदर्शिता",
    transparencyTitle: "विश्वास के साथ सहयोग करें।",
    transparencyLead:
      "हम वही प्रकाशित करते हैं जिसे प्रमाणित किया जा सकता है, और जो विवरण अभी उपलब्ध नहीं है उसे स्पष्ट रूप से बताते हैं।",
    seeTransparency: "पारदर्शिता एवं दस्तावेज़ देखें",
    credentialsText: [
      {
        label: "80G पंजीयन",
        detail: "संस्था के अनुसार, दान पर आयकर अधिनियम की धारा 80G के अंतर्गत 50% कर छूट उपलब्ध है।",
      },
      {
        label: "राज्य पंजीयन",
        detail: "वर्ष 2003 में मध्य प्रदेश शासन के सामाजिक न्याय विभाग में पंजीकृत।",
      },
    ],
    closingCtaTitle: "यहाँ क्षमता मौजूद है। आपका सहयोग उसे बढ़ने का अवसर देता है।",
    closingCtaDesc:
      "शिक्षा, आवासीय देखभाल, परिवहन या व्यावसायिक प्रशिक्षण — आपका प्रत्येक योगदान सीधे विद्यार्थियों के भविष्य में निवेश है।",
    otherWays: "सहयोग के अन्य तरीके",
  },
  donate: {
    heroEyebrow: "हमारे कार्य का सहयोग करें",
    heroTitle: "अवसर, कौशल और स्वावलंबन बनाने में सहयोग करें।",
    heroLead:
      "आपका योगदान डॉ. एनी बेसेंट विशेष विद्यालय में विशेष शिक्षा, आवासीय देखभाल, परिवहन और व्यावसायिक प्रशिक्षण का सहयोग करता है।",
    tabUpi: "डायनेमिक UPI और QR (शून्य शुल्क)",
    tabBank: "बैंक ट्रांसफ़र (NEFT / IMPS / CSR)",
    alreadyTransferred: "क्या आपने पहले ही NEFT, RTGS, IMPS या चेक से भुगतान किया है?",
    switchBankTab: "बैंक ट्रांसफ़र और 80G टैब में विवरण दर्ज करें",
    bankTitle: "सीधा बैंक ट्रांसफ़र",
    bankLeadBefore:
      "नेट बैंकिंग, NEFT, RTGS या IMPS से नीचे दिए गए केनरा बैंक खाते में ट्रांसफ़र करें, और फिर अपना संदर्भ नंबर ",
    bankLeadLink: "नीचे दिए गए 80G रसीद फ़ॉर्म में भरें",
    confidenceTitle: "विश्वास के साथ दान करें",
    seeDocs: "पारदर्शिता एवं दस्तावेज़ देखें",
    largerTitle: "बड़ी राशि का सहयोग करना चाहते हैं?",
    largerBody: "कार्यक्रम या परियोजना प्रायोजन की प्रक्रिया सीधे संवाद के माध्यम से की जाती है।",
    sponsorBtn: "किसी कार्यक्रम को प्रायोजित करें",
    inKindBtn: "सामग्री या उपकरण दान करें",
    receiptEyebrow: "बैंक ट्रांसफ़र / ऑफ़लाइन 80G रसीद",
    receiptTitle: "NEFT, IMPS या चेक से भुगतान कर चुके हैं?",
    receiptLead:
      "अपना ट्रांज़ैक्शन संदर्भ नंबर और PAN यहाँ साझा करें ताकि कार्यालय मिलान कर 80G रसीद जारी कर सके।",
    monthlyEyebrow: "मासिक सहयोग",
    monthlyTitle: "नियमित सहयोग से विद्यालय की निरंतरता बनी रहती है।",
    monthlyLead:
      "मासिक योगदान से शिक्षण, देखभाल, परिवहन और कार्यशाला सामग्री की योजना बनाना संभव होता है।",
    monthlyBody:
      "संस्था नियमित समर्थकों के लिए अद्यतन और वार्षिक रिपोर्ट साझा करने की योजना पर कार्य कर रही है। शुभारंभ से पहले विवरण प्रकाशित किए जाएँगे।",
  },
  contactPage: {
    heroEyebrow: "संपर्क",
    heroTitle: "हमसे बात करें।",
    heroLead:
      "प्रवेश की जानकारी चाहने वाले परिवार, दानकर्ता या विद्यालय भ्रमण के इच्छुक साझेदार — सीधे हमसे संपर्क करें।",
    whatsappBtn: "WhatsApp पर संदेश भेजें",
    phoneTitle: "फ़ोन",
    niramayaNote: "निरामय बीमा सहायता हेतु",
    emailTitle: "ईमेल",
    campusTitle: "परिसर",
    openMaps: "Google Maps में खोलें",
    hoursFallback: "कार्यालय समय प्रकाशित नहीं किए गए हैं — कृपया आने से पहले कॉल करें।",
    formEyebrow: "संदेश भेजें",
    formTitle: "अपनी आवश्यकता बताएँ, हम सही व्यक्ति से जोड़ेंगे।",
    formLead: "प्रवेश, दान, साझेदारी, स्वयंसेवा या भ्रमण — एक ही फ़ॉर्म से कार्यालय तक संदेश पहुँचता है।",
    checklistPrefix: "प्रवेश के लिए आवश्यक दस्तावेज़ सूची तैयार रखें:",
    checklistLink: "दस्तावेज़ चेकलिस्ट खोलें",
    submitLabel: "संदेश भेजें",
    successTitle: "धन्यवाद — आपका संदेश प्राप्त हो गया है।",
  },
  checklist: {
    eyebrow: "परिवारों के लिए",
    title: "प्रवेश दस्तावेज़ चेकलिस्ट",
    lead: "विद्यालय कार्यालय से संपर्क करने या आने से पहले इस सूची से आवश्यक दस्तावेज़ मिला लें।",
    readyCount: (done, total) => `${total} में से ${done} दस्तावेज़ तैयार`,
    savedLocally: "यह सूची आपके इस डिवाइस पर अपने आप सहेजी जाती है।",
    reset: "रीसेट करें",
    print: "प्रिंट करें",
    allDone: "सभी दस्तावेज़ तैयार हैं। प्रवेश भेंट तय करने के लिए कृपया कार्यालय को कॉल करें।",
    note:
      "यदि कोई दस्तावेज़ प्राप्त करने में कठिनाई हो, तो पूछताछ टालने के बजाय कार्यालय से संपर्क करें — टीम आपकी सहायता करेगी।",
    niramayaPrefix: "निरामय बीमा सहायता के लिए कॉल करें:",
    items: {
      udid: {
        label: "UDID कार्ड नंबर एवं दिव्यांगता प्रमाणपत्र",
        hint: "UDID कार्ड/नंबर और संबंधित दिव्यांगता प्रमाणपत्र दोनों साथ रखें।",
      },
      "residence-aadhaar": {
        label: "निवास प्रमाणपत्र एवं आधार कार्ड",
        hint: "आवेदक का निवास प्रमाणपत्र और आधार कार्ड।",
      },
      photo: {
        label: "आवेदक का एक पासपोर्ट आकार का फ़ोटो",
        hint: "हाल ही में खींचा गया रंगीन पासपोर्ट साइज फ़ोटो।",
      },
      "ration-samagra": {
        label: "समग्र आईडी सहित राशन कार्ड",
        hint: "समग्र आईडी नंबर दर्शाने वाला पारिवारिक राशन कार्ड।",
      },
      bank: {
        label: "बैंक पासबुक का विवरण",
        hint: "खाता संख्या और IFSC कोड वाले प्रथम पृष्ठ की प्रति।",
      },
      mobile: {
        label: "सक्रिय संपर्क मोबाइल नंबर",
        hint: "वह नंबर जिस पर विद्यालय कार्यालय आसानी से संपर्क कर सके।",
      },
    },
  },
};

const dictionaries: Record<Locale, Dictionary> = { en, hi };

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: Dictionary;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "hi" || saved === "en") {
        setLocaleState(saved);
      }
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === "en" ? "hi" : "en";
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in restricted browsing modes.
      }
      return next;
    });
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t: dictionaries[locale],
    }),
    [locale, setLocale, toggleLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (ctx) return ctx;
  return {
    locale: "en",
    setLocale: () => {},
    toggleLocale: () => {},
    t: en,
  };
}
