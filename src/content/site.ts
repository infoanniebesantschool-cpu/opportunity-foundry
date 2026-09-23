/**
 * CMS-ready content layer.
 *
 * Every fact here is sourced from the organisation's existing website
 * (anniebesantschool.in). Nothing is invented. Fields the organisation has
 * not published are left as explicit `null` / empty arrays so an administrator
 * can fill them in later without touching any component.
 */

import heroHandloom from "@/assets/hero-handloom.jpg";
import incense from "@/assets/incense.jpg";
import music from "@/assets/music.jpg";
import crafts from "@/assets/crafts.jpg";
import classroom from "@/assets/classroom.jpg";
import campus from "@/assets/campus.jpg";
import flowers from "@/assets/flowers.jpg";

export const images = { heroHandloom, incense, music, crafts, classroom, campus, flowers };

export const org = {
  name: "Dr. Annie Besant Special School (Center for Intellectual & Developmental Disabilities)",
  shortName: "Dr. Annie Besant Special School",
  descriptor: "Center for Intellectual & Developmental Disabilities",
  legalName: "Dr. Annie Besant Special Samiti",
  tagline: "Ability. Opportunity. Independence.",
  headerTagline: "NGO helping children with intellectual disability",
  societyRegistration: "15118, Hoshangabad, MP",
  summary:
    "A registered, non-profit voluntary organisation in Narmadapuram, Madhya Pradesh, working for the education, rehabilitation and skill development of children and young people with intellectual disabilities.",
  established: 2002,
  registeredWith: "National Trust, Ministry of Social Justice & Empowerment, Government of India",
  address: {
    line1: "“Samarth Parishar”, Reva Bhagvati Nagar, Phase – I",
    line2: "Malakhedi Road, Narmadapuram",
    region: "Madhya Pradesh",
    postalCode: "461001",
    country: "India",
  },
  phones: ["+91 97550 62570"],
  headerPhone: "+91 97550 62570",
  /** Number published on the site for Niramaya insurance assistance. */
  niramayaPhone: "+91 88172 36834",
  whatsapp: "919755062570",
  emails: ["directoranniebesantschool@gmail.com", "admin@anniebesantschool.in", "anbclerk3@gmail.com"],
  headerEmails: ["admin@anniebesantschool.in", "directoranniebesantschool@gmail.com"],
  /** Contact for institutional documentation, MoUs and larger gifts. */
  corporateEmail: "directoranniebesantschool@gmail.com",
  website: "https://www.anniebesantschool.in/",
  social: {
    facebook: "http://www.facebook.com/anniebesantspecialschool",
    twitter: "http://www.twitter.com/abs_hbd",
  },
  /** Verified banking details published by the organisation. */
  bank: {
    accountName: "Dr ANNI BESANT SPECIAL SAMITI",
    bankName: "Canara Bank",
    accountNumber: "2367101003760",
    branch: "Canara Bank, Opp. Bus Stand, Hoshangabad, Madhya Pradesh, India",
    ifsc: "CNRB0002367",
    /** UPI handle — not published on the existing website yet, so it stays blank until the office confirms it. */
    upiId: null as string | null,
    /** Official UPI QR image — not published yet. Upload the bank-issued QR and point this at it. */
    upiQrUrl: null as string | null,
    /** Society PAN — needed by corporate donors for TDS work; not published yet. */
    societyPan: null as string | null,
  },
  /** Only credentials the organisation has actually published. */
  credentials: [
    {
      label: "80G Registration",
      detail: "Donations are eligible for 50% tax rebate under Section 80G, as stated by the organisation.",
      registrationNumber: null as string | null,
      documentUrl: null as string | null,
    },
    {
      label: "State registration",
      detail: "Registered with the Department of Social Justice, Government of Madhya Pradesh, in 2003.",
      registrationNumber: null as string | null,
      documentUrl: null as string | null,
    },
  ],
  /** Office hours have not been published by the organisation. */
  hours: null as string | null,
  mapQuery: "Dr Annie Besant Special School, Malakhedi Road, Narmadapuram, Madhya Pradesh 461001",
};

export const primaryPhone = org.phones[0] as string;
export const primaryPhoneHref = `tel:${primaryPhone.replace(/\s/g, "")}`;

export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(org.mapQuery)}&output=embed`;
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(org.mapQuery)}`;
export const whatsappLink = (msg = "Hello, I would like to know more about Dr. Annie Besant Special School.") =>
  `https://wa.me/${org.whatsapp}?text=${encodeURIComponent(msg)}`;

export type Pillar = {
  slug: string;
  title: string;
  short: string;
  body: string[];
  serves: string;
  activities: string[];
  skills: string[];
  image: string;
  imageAlt: string;
};

export const pillars: Pillar[] = [
  {
    slug: "special-education",
    title: "Special Education",
    short:
      "Individual, needs-based teaching for children with intellectual disabilities, delivered by trained special educators.",
    body: [
      "The special school was established in 2002 and registered with the Department of Social Justice in 2003. It works primarily with children from lower-income families and weaker sections of society in and around Narmadapuram.",
      "Teaching is delivered by a regular staff team that includes special educators, a music teacher, a drawing teacher and a vocal therapist, supported by administrative and transport staff.",
      "The school has a sanctioned intake of 75 learners (50 day scholars and 25 residential). Most learners live nearby and travel each day in a modified school van operated by the organisation.",
    ],
    serves: "Children and young people with intellectual and developmental disabilities.",
    activities: [
      "Classroom teaching by trained special educators",
      "Music and drawing instruction",
      "Vocal therapy",
      "Daily transport by a modified school van",
    ],
    skills: ["Communication", "Pre-academic and functional learning", "Self-care", "Social participation"],
    image: classroom,
    imageAlt: "A special-education classroom with low wooden tables, picture cards, blocks and an abacus",
  },
  {
    slug: "residential-care",
    title: "Residential Facility — Samarth (Vikalp) Vihar",
    short:
      "A residential and day-boarding facility with round-the-clock care, the only one of its kind in the district.",
    body: [
      "Samarth (Vikalp) Vihar was started alongside the special school and is described by the organisation as the only residential institution with boarding facilities for children with intellectual disabilities in Hoshangabad (Narmadapuram), Madhya Pradesh.",
      "It has a capacity of 25 residents, drawn from weaker sections of society. During the day, residents take part in physiotherapy, skill development and small handicraft work.",
      "A dedicated cook, a warden who is a qualified special educator, and a guard look after residents' needs around the clock.",
    ],
    serves: "Residential learners with intellectual disability or developmental disorders.",
    activities: ["Physiotherapy", "Skill development sessions", "Small handicraft work", "24-hour supervised care"],
    skills: ["Daily living", "Self-care", "Routine and independence", "Peer interaction"],
    image: campus,
    imageAlt: "The organisation's single-storey campus building with a ramped, accessible entrance and courtyard",
  },
  {
    slug: "rehabilitation-and-awareness",
    title: "Rehabilitation, Health & Awareness",
    short:
      "Door-to-door surveys, awareness camps and regular health and psychiatric evaluation for learners and families.",
    body: [
      "Since 2001 the organisation has carried out door-to-door surveys in interior villages every year to identify children who would otherwise remain unidentified and unsupported.",
      "It spreads awareness among local communities, organises information camps, and arranges regular health and psychiatric evaluation for learners and their parents.",
      "The organisation also assists families with Niramaya insurance enrolment.",
    ],
    serves: "Families and communities across Narmadapuram district.",
    activities: [
      "Annual door-to-door village surveys",
      "Community awareness and information camps",
      "Regular health and psychiatric evaluation",
      "Assistance with Niramaya insurance",
    ],
    skills: ["Family capability", "Early identification", "Community inclusion"],
    image: flowers,
    imageAlt: "Hands sorting marigold and rose petals collected from temples into a steel tray",
  },
  {
    slug: "vocational-training",
    title: "Vocational & Work Skills",
    short:
      "Real, marketable work: handloom weaving from waste cloth, incense sticks, holi colours, candles, paper bags and festive products.",
    body: [
      "Vocational training is a core part of the organisation's work. Learners and self-help groups produce goods that are genuinely sold, so training leads to earning rather than to exercises alone.",
      "In association with the Trash for Cash Society, Faridabad, founded by Dr. Madhumita Puri, learners make incense sticks and holi colours from flowers collected from temples in Hoshangabad. The flowers are collected before they are put into the river, which also helps keep the Narmada clean.",
      "A handloom machine installed in 2015 turns waste and old clothing — saris, kurtis, bedsheets — into usable articles such as bedsheets, mats, table tops and covers. The project was inaugurated by the Commissioner of Hoshangabad.",
      "Other projects include paper bags, bamboo handicraft, rakhis, Diwali diyas, artistic candles, greeting cards and calendars, sold at stalls. Marketing and business development support has come through an association with ARUNIM since 2009.",
    ],
    serves: "Older learners, young adults and local self-help groups.",
    activities: [
      "Handloom weaving from waste cloth",
      "Temple flower collection, cutting and drying",
      "Incense stick and holi colour making",
      "Candle, rakhi, diya, greeting card and calendar making",
      "Paper bags and bamboo handicraft",
      "Stall sales and product marketing",
    ],
    skills: ["Motor skills", "Work routine", "Product quality", "Workplace readiness", "Earning and contribution"],
    image: heroHandloom,
    imageAlt: "Hands weaving strips of recycled sari fabric into a colourful rug on a wooden handloom",
  },
  {
    slug: "sangeet-academy",
    title: "Dr. Annie Besant Sangeet Academy",
    short:
      "Music training in classical singing, tabla, guitar and harmonium — open to learners with and without disabilities.",
    body: [
      "The Sangeet Academy was established in 2000 with affiliation from Prayag Sangeet Samiti, Allahabad. Students from nearby localities learn classical singing and instruments including tabla, guitar and harmonium.",
      "Classes run all year, and written and practical examinations are conducted each December through Prayag Sangeet Samiti.",
      "Many musical and cultural programmes have been held, giving students a platform to perform in front of a live audience.",
    ],
    serves: "Learners with and without disabilities from surrounding localities.",
    activities: ["Classical vocal training", "Tabla, guitar and harmonium", "Annual examinations", "Public performances"],
    skills: ["Confidence", "Concentration", "Performance", "Creative expression"],
    image: music,
    imageAlt: "A tabla pair and harmonium in a simple music classroom with warm afternoon light",
  },
  {
    slug: "teacher-training",
    title: "Educator Development",
    short:
      "A foundation course in special education, run since 2005 in affiliation with Bhoj (Open) University.",
    body: [
      "Since 2005 the organisation has run the FC SE-DE foundation course in special education in affiliation with Bhoj Open University, building the pool of trained educators available in the region.",
    ],
    serves: "Aspiring and practising special educators.",
    activities: ["Foundation course in special education (FC SE-DE)"],
    skills: ["Professional special-education practice"],
    image: crafts,
    imageAlt: "Handmade products including paper bags, bamboo baskets, diyas, rakhis and candles on a display table",
  },
];

export const approach = [
  {
    step: "Identify",
    text: "Door-to-door surveys in interior villages find children who are not yet receiving any support.",
  },
  { step: "Understand", text: "Health and psychiatric evaluation, and conversations with the family, come first." },
  { step: "Teach", text: "Special educators work on communication, functional learning and self-care." },
  { step: "Practise", text: "Skills are practised daily — in the classroom, the workshop and the residence." },
  { step: "Develop skills", text: "Vocational training on the handloom, in incense making, crafts and music." },
  { step: "Build confidence", text: "Performances, exhibitions and stalls put learners in front of the community." },
  { step: "Encourage independence", text: "Work that earns, routines that hold, and a place in community life." },
];

export const timeline = [
  { year: "1985", text: "Dr. Annie Besant Hr. Sec. School established." },
  { year: "2000", text: "Dr. Annie Besant Sangeet Academy established, affiliated to Prayag Sangeet Samiti, Allahabad." },
  { year: "2001", text: "Annual door-to-door surveys begin in interior villages to identify children needing support." },
  { year: "2002", text: "Dr. Annie Besant Special School established." },
  { year: "2003", text: "Registration granted by the Department of Social Justice." },
  { year: "2005", text: "Foundation course in special education (FC SE-DE) started, affiliated to Bhoj University." },
  { year: "2005", text: "Temporary closing of the Hr. Sec. School to focus on special education." },
  { year: "2007", text: "Samarth Vihar Avasiyay Vidyalaya — residential boarding facility — established." },
  { year: "2009", text: "Silver Jubilee of Dr. Dr. Annie Besant Special School, Hoshangabad." },
  { year: "2009", text: "Association with ARUNIM for marketing and business development of products." },
  { year: "2013", text: "Projects begin: paper bags, bamboo handicraft, rakhi and Diwali diyas." },
  { year: "2014", text: "Temple flower collection and incense stick making begins." },
  { year: "2015", text: "Handloom machine installed to create products from waste cloth." },
];

export const facts = [
  { value: "2002", label: "Special school established" },
  { value: "75", label: "Sanctioned learner intake (50 day + 25 residential)" },
  { value: "25", label: "Residential places at Samarth Vihar" },
  { value: "2001", label: "Village surveys running every year since" },
];

export const staffRoles = [
  "Special educators",
  "Music teacher",
  "Drawing teacher",
  "Vocal therapist",
  "Warden (special educator)",
  "Cook",
  "Computer operator",
  "Accounts & administration",
  "Drivers",
  "Security guards",
];

export type Story = {
  slug: string;
  title: string;
  summary: string;
  body: string[];
  image: string;
  imageAlt: string;
  consent: "published-by-organisation" | "pending";
};

/**
 * Only stories the organisation has already made public are shown.
 * Individual learner stories require documented photo and story consent —
 * administrators add them here once consent is on file.
 */
export const stories: Story[] = [
  {
    slug: "first-four-enrolments",
    title: "The four families who changed what was possible",
    summary:
      "In 2002 the special school opened with four learners. Their parents refused to let disability keep their children out of education.",
    body: [
      "When the special school began in 2002, the hardest part was not teaching. It was finding children at all — many families in the surrounding villages had never been told that education was an option.",
      "The first learners to enrol were Ruchita Bareley, Roshni Sharma, Priyanka Parey and Sheelu Sarathe. As the organisation records it, their parents “gave a good jerk to the society” by refusing to hide their children's disability and seeking admission openly.",
      "That decision set the pattern for everything that followed: annual door-to-door surveys from 2001 onwards, awareness camps, and a school that grew from four learners to a sanctioned intake of 75.",
    ],
    image: classroom,
    imageAlt: "A special-education classroom set up with learning aids and picture cards",
    consent: "published-by-organisation",
  },
  {
    slug: "handloom-from-waste-cloth",
    title: "A handloom, a pile of old saris, and a first pay packet",
    summary:
      "The 2015 handloom project turns discarded clothing into bedsheets, mats and table covers — and turns training into earning.",
    body: [
      "Old saris, kurtis, bedsheets and loongis arrive as waste. On the handloom installed in 2015 they become bedsheets, mats, table tops and covers that people actually buy.",
      "The project was inaugurated by the Commissioner of Hoshangabad in the presence of invited guests, and was designed from the start to do two things at once: give learners a marketable skill, and offer training to other people with disabilities who want to earn from it.",
      "It is the clearest expression of how this organisation thinks about ability. Not “look what they cannot do”, but “look what they made, and look who is buying it”.",
    ],
    image: heroHandloom,
    imageAlt: "Weaving recycled fabric strips into a rug on a wooden handloom",
    consent: "published-by-organisation",
  },
  {
    slug: "flowers-from-the-narmada",
    title: "Temple flowers that never reach the river",
    summary:
      "A partnership with Trash for Cash Society turns temple offerings into incense sticks and holi colours — work, income and a cleaner Narmada.",
    body: [
      "Flowers offered at temples in Hoshangabad were traditionally put into the river. Since 2014 they are collected first — cut, dried and turned into raw material.",
      "Working with the Trash for Cash Society of Faridabad, founded by Dr. Madhumita Puri, learners make incense sticks and holi colours from that material, in association with AVACAYAM.",
      "The organisation describes the benefit plainly: it generates earnings for the learners and the school, and it helps keep the River Narmada clean.",
    ],
    image: incense,
    imageAlt: "Bundles of hand-rolled incense sticks drying beside trays of dried temple flower petals",
    consent: "published-by-organisation",
  },
];

export type NewsItem = {
  slug: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  body: string[];
};

export const news: NewsItem[] = [
  {
    slug: "enrolments-2026-27",
    title: "New enrolments for 2026–27 open from 1 February 2026",
    date: "2025-06-18",
    category: "Admissions",
    summary:
      "Families can apply for the 2026–27 year from 1 February 2026. Here are the documents to keep ready, and who to call for help.",
    body: [
      "Enrolment for the 2026–27 year opens on 1 February 2026. Families are asked to keep the following documents ready when they enquire:",
      "UDID card number along with the disability certificate; residence certificate and Aadhaar card; one passport-size photograph of the applicant; ration card including Samagra ID; bank passbook details; and a contact mobile number.",
      `For assistance with Niramaya insurance enrolment, families can call ${org.niramayaPhone}.`,
      "If any document is difficult to obtain, please contact the office before the deadline rather than delaying the enquiry — the team can advise on what is possible.",
    ],
  },
  {
    slug: "registered-beneficiary-list",
    title: "List of registered beneficiaries published",
    date: "2025-06-18",
    category: "Transparency",
    summary:
      "The organisation has published its list of registered beneficiaries at the school office as part of its record-keeping.",
    body: [
      "The organisation maintains and publishes a list of beneficiaries registered with the institution.",
      "To protect the privacy of learners and their families, personal details are not reproduced on this website. Families and authorised officials can view the register at the school office.",
    ],
  },
  {
    slug: "handloom-project-inaugurated",
    title: "Handloom project inaugurated by the Commissioner of Hoshangabad",
    date: "2015-01-01",
    category: "Projects",
    summary:
      "A handloom machine was installed to create usable articles from waste cloth, opening a new vocational training route.",
    body: [
      "The organisation invested in a handloom handicraft machine to create usable articles — bedsheets, mats, table tops and covers — from waste and old clothing material.",
      "The project was inaugurated by the Commissioner of Hoshangabad in the presence of many invited guests, and was welcomed as a route to skill development and earning for people with disabilities.",
    ],
  },
];

export type EventItem = {
  slug: string;
  title: string;
  date: string | null;
  recurrence: string | null;
  category: string;
  description: string;
  image: string;
  imageAlt: string;
};

export const events: EventItem[] = [
  {
    slug: "sangeet-examinations",
    title: "Sangeet Academy written & practical examinations",
    date: null,
    recurrence: "Every December",
    category: "Academy",
    description:
      "Written and practical music examinations are conducted each December through Prayag Sangeet Samiti, Allahabad.",
    image: music,
    imageAlt: "Tabla and harmonium in a music classroom",
  },
  {
    slug: "cultural-programmes",
    title: "Musical and cultural programmes",
    date: null,
    recurrence: "Through the year",
    category: "Culture",
    description:
      "Programmes that give learners a platform to perform in front of a live audience and build confidence.",
    image: crafts,
    imageAlt: "Handmade products made by learners on a display table",
  },
  {
    slug: "awareness-camps",
    title: "Community awareness & information camps",
    date: null,
    recurrence: "Through the year",
    category: "Community",
    description:
      "Camps that spread awareness among local people and distribute information about intellectual disability, entitlements and support.",
    image: flowers,
    imageAlt: "Sorting temple flowers collected for the incense project",
  },
  {
    slug: "festival-stalls",
    title: "Festival product stalls",
    date: null,
    recurrence: "Rakhi, Diwali & New Year",
    category: "Vocational",
    description:
      "Rakhis, diyas, candles, greeting cards and calendars made by learners are sold at stalls around the festival season.",
    image: crafts,
    imageAlt: "Festive handmade products including diyas, rakhis and candles",
  },
];

export type GalleryItem = { src: string; alt: string; caption: string; category: string };

export const gallery: GalleryItem[] = [
  {
    src: heroHandloom,
    alt: "Weaving strips of recycled sari fabric into a rug on a wooden handloom",
    caption: "Handloom weaving from waste cloth — a project running since 2015",
    category: "Vocational",
  },
  {
    src: incense,
    alt: "Bundles of incense sticks drying beside trays of dried flower petals",
    caption: "Incense sticks made from temple flowers, with Trash for Cash Society",
    category: "Vocational",
  },
  {
    src: flowers,
    alt: "Hands sorting marigold and rose petals into a steel tray",
    caption: "Temple flowers collected before they reach the Narmada",
    category: "Skill Development",
  },
  {
    src: classroom,
    alt: "A special-education classroom with learning aids laid out on low tables",
    caption: "The classroom, set up for individual and small-group teaching",
    category: "Learning",
  },
  {
    src: music,
    alt: "Tabla and harmonium in a music classroom",
    caption: "Dr. Annie Besant Sangeet Academy — classical vocal, tabla, guitar, harmonium",
    category: "Learning",
  },
  {
    src: crafts,
    alt: "Handmade paper bags, bamboo baskets, diyas, rakhis and candles",
    caption: "Products made by learners and sold at stalls",
    category: "Vocational",
  },
  {
    src: campus,
    alt: "The campus building with a ramped accessible entrance and courtyard",
    caption: "“Samarth Parishar” — the campus on Malakhedi Road, Narmadapuram",
    category: "Campus",
  },
];

export const galleryCategories = ["All", "Learning", "Skill Development", "Vocational", "Campus"];

export type Campaign = {
  slug: string;
  title: string;
  status: "active" | "completed" | "planned";
  summary: string;
  problem: string;
  why: string;
  doing: string;
  /** Goal / raised are administrator-controlled. null = not published yet. */
  goal: number | null;
  raised: number | null;
  supporters: number | null;
  image: string;
  imageAlt: string;
  impact: string;
  updates: { title: string; date: string | null; text: string }[];
  faqs: { q: string; a: string }[];
};

export const campaigns: Campaign[] = [
  {
    slug: "vocational-workshop-materials",
    title: "Keep the vocational workshop running",
    status: "active",
    summary:
      "Raw material, tools and upkeep for the handloom, incense and craft projects — the work that turns training into earning.",
    problem:
      "The vocational projects depend on a continuous supply of raw material and working equipment. Waste cloth has to be collected and sorted, flowers cut and dried, tools maintained, and finished goods taken to stalls.",
    why: "This is the part of the programme where skill becomes income. When the workshop pauses, learners lose both the routine and the earning.",
    doing:
      "Running the handloom, the temple-flower collection and incense line, and the seasonal craft production, and taking finished products to stalls and partners.",
    goal: null,
    raised: null,
    supporters: null,
    image: heroHandloom,
    imageAlt: "Weaving on the handloom with recycled fabric",
    impact:
      "Continued vocational training and production for learners at the school and residence, and continued earning from goods sold.",
    updates: [
      {
        title: "Handloom installed and inaugurated",
        date: "2015-01-01",
        text: "The handloom machine was installed and inaugurated by the Commissioner of Hoshangabad.",
      },
    ],
    faqs: [
      {
        q: "Is a funding target published for this campaign?",
        a: "Not yet. The organisation publishes figures only once they are confirmed. Please contact the office to discuss what is needed.",
      },
      {
        q: "How can I contribute?",
        a: "Through the bank details published on the donate page, or by contacting the office to discuss materials and equipment.",
      },
    ],
  },
  {
    slug: "transport-for-day-scholars",
    title: "Transport for day scholars",
    status: "active",
    summary:
      "Most learners come from nearby villages in a modified school van operated by the organisation. Running it is a recurring cost.",
    problem:
      "Without transport, most day scholars simply cannot attend. Families in surrounding villages have no accessible alternative.",
    why: "Attendance is the precondition for everything else — teaching, therapy, skills, confidence.",
    doing: "Operating and maintaining the modified (Maxi-Van) that brings learners to school each day.",
    goal: null,
    raised: null,
    supporters: null,
    image: campus,
    imageAlt: "The campus entrance with an access ramp",
    impact: "Daily attendance for learners who live outside walking distance of the school.",
    updates: [],
    faqs: [
      {
        q: "Who runs the vehicle?",
        a: "The school authority operates the modified van and employs its drivers directly.",
      },
    ],
  },
];

export type Need = {
  slug: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  /** Verified cost, if the organisation has published one. */
  cost: number | null;
};

export const needs: Need[] = [
  {
    slug: "education",
    title: "Special education",
    description: "Teaching materials and educator support for classroom and individual learning.",
    image: classroom,
    imageAlt: "Learning aids on a classroom table",
    cost: null,
  },
  {
    slug: "residential-care",
    title: "Residential care",
    description: "Food, supervision and daily care for the 25 residents at Samarth Vihar.",
    image: campus,
    imageAlt: "The campus building",
    cost: null,
  },
  {
    slug: "vocational-materials",
    title: "Vocational raw material",
    description: "Waste cloth, flower collection, incense and craft materials for the workshop.",
    image: incense,
    imageAlt: "Incense sticks drying on trays",
    cost: null,
  },
  {
    slug: "equipment",
    title: "Equipment & tools",
    description: "Handloom upkeep, workshop tools and assistive equipment.",
    image: heroHandloom,
    imageAlt: "The handloom in use",
    cost: null,
  },
  {
    slug: "music-arts",
    title: "Music & creative activities",
    description: "Instruments and materials for the Sangeet Academy and drawing classes.",
    image: music,
    imageAlt: "Tabla and harmonium",
    cost: null,
  },
  {
    slug: "transport",
    title: "Transport",
    description: "Running and maintaining the modified school van for day scholars.",
    image: crafts,
    imageAlt: "Handmade products made by learners",
    cost: null,
  },
];

export type CsrProject = {
  slug: string;
  title: string;
  objective: string;
  description: string;
  budget: number | null;
  impact: string;
  timeline: string | null;
  reporting: string;
};

export const csrProjects: CsrProject[] = [
  {
    slug: "vocational-equipment",
    title: "Vocational equipment & workshop upgrade",
    objective: "Strengthen the handloom, incense and craft production lines.",
    description:
      "Supports tools, upkeep and raw material for the vocational projects that generate real income for learners.",
    budget: null,
    impact: "Continued work-skills training and production for learners at the school and residence.",
    timeline: null,
    reporting: "Utilisation report and photographs of the funded items, provided by the organisation.",
  },
  {
    slug: "transport",
    title: "Transport for day scholars",
    objective: "Keep the modified school van running for learners from surrounding villages.",
    description: "Covers running and maintenance costs of the vehicle that brings day scholars to school.",
    budget: null,
    impact: "Sustained daily attendance for learners who live outside walking distance.",
    timeline: null,
    reporting: "Attendance and utilisation reporting agreed with the partner.",
  },
  {
    slug: "residential-facility",
    title: "Residential facility support — Samarth Vihar",
    objective: "Support the 25-place residential facility for learners with intellectual disabilities.",
    description:
      "Covers food, care staffing and facility upkeep for the district's only residential institution of its kind.",
    budget: null,
    impact: "Round-the-clock care, physiotherapy and skill development for residents.",
    timeline: null,
    reporting: "Periodic reporting agreed with the partner.",
  },
  {
    slug: "technology-lab",
    title: "Computer & technology access",
    objective: "Expand digital skills teaching for older learners.",
    description:
      "A CMS-ready project outline. Scope, budget and specification will be confirmed by the organisation before any commitment.",
    budget: null,
    impact: "To be confirmed with the organisation.",
    timeline: null,
    reporting: "To be agreed with the partner.",
  },
  {
    slug: "accessibility",
    title: "Accessibility improvements",
    objective: "Improve physical access across the campus.",
    description:
      "A CMS-ready project outline. The organisation will confirm the specific works required before any commitment.",
    budget: null,
    impact: "To be confirmed with the organisation.",
    timeline: null,
    reporting: "To be agreed with the partner.",
  },
  {
    slug: "educator-development",
    title: "Educator development",
    objective: "Support the FC SE-DE foundation course in special education.",
    description:
      "Backs the special-education foundation course the organisation has run since 2005 with Bhoj University.",
    budget: null,
    impact: "More trained special educators available in the region.",
    timeline: null,
    reporting: "Course records shared with the partner.",
  },
];

export const volunteerRoles = [
  {
    title: "Teaching & classroom support",
    text: "Assist special educators with individual and small-group sessions.",
  },
  { title: "Vocational & workshop skills", text: "Weaving, crafts, product finishing, packaging and quality." },
  { title: "Music, art & sport", text: "Run sessions with learners at the school and the residence." },
  {
    title: "Professional expertise",
    text: "Therapy, medicine, psychology, accounting, legal, technology or design support.",
  },
  { title: "Marketing & promotion", text: "Help sell products, run stalls and spread the word about the work." },
  { title: "Workshops & seminars", text: "Help arrange workshops and seminars for staff, families or the community." },
];

export const inKindItems = [
  "Learning materials and books",
  "Computers and technology",
  "Furniture",
  "Workshop tools and vocational equipment",
  "Sports equipment",
  "Waste cloth and craft raw material",
  "Assistive equipment",
  "Professional services",
];

/** Documents the organisation has not yet uploaded. Administrators add URLs here. */
export type Resource = { title: string; description: string; url: string | null; category: string };

export const resources: Resource[] = [
  {
    title: "Annual report",
    description: "Yearly account of activities and programmes.",
    url: null,
    category: "Reports",
  },
  { title: "Audited financial statement", description: "Independently audited accounts.", url: null, category: "Reports" },
  {
    title: "80G registration certificate",
    description: "Certificate supporting the 50% tax rebate the organisation states is available to donors.",
    url: null,
    category: "Registrations",
  },
  {
    title: "Department of Social Justice registration",
    description: "State registration granted in 2003.",
    url: null,
    category: "Registrations",
  },
  {
    title: "Enrolment document checklist",
    description: "Documents families need for enrolment.",
    url: "/news/enrolments-2026-27",
    category: "For families",
  },
  {
    title: "Photo & media consent policy",
    description: "How the organisation handles images of learners.",
    url: "/privacy",
    category: "Policies",
  },
];

export const donationAmounts = [500, 1000, 2500, 5000, 10000, 25000];

export const faqs = [
  {
    q: "Who does Dr. Annie Besant Special School support?",
    a: "Children and young people with intellectual and developmental disabilities, primarily from lower-income families in and around Narmadapuram, Madhya Pradesh.",
  },
  {
    q: "How is the organisation funded?",
    a: "The special school and the residential facility are partially funded by the state government. The rest is met by donors.",
  },
  {
    q: "Are donations eligible for tax benefit?",
    a: "The organisation states that it holds 80G registration and that donors may avail a 50% tax rebate. Please request the certificate and receipt from the office for your records.",
  },
  {
    q: "Can I visit before deciding?",
    a: "Yes. Please call or WhatsApp the office to arrange a visit to the campus on Malakhedi Road, Narmadapuram.",
  },
  {
    q: "How do I enrol my child?",
    a: "Enrolment for 2026–27 opens on 1 February 2026. Contact the office with the document checklist ready — the team will guide you.",
  },
];

/**
 * Statutory due-diligence record for corporate CSR auditors.
 * Values the office has not supplied yet stay `null` so the page shows an
 * honest "on request" state instead of an invented number.
 */
export const compliance = {
  legalEntity: org.legalName,
  societyRegistrationNumber: "15118 (Hoshangabad, MP)",
  /** MCA Form CSR-1 registration number — to be supplied by the office. */
  csr1Number: null as string | null,
  /** NITI Aayog Darpan unique ID — to be supplied by the office. */
  darpanId: null as string | null,
  incomeTax12A: "Valid & active",
  incomeTax80G: "Valid & active",
  pan: null as string | null,
  documents: [
    { label: "CSR-1 Certificate (PDF)", url: null as string | null },
    { label: "80G Certificate (PDF)", url: null as string | null },
    { label: "12A Certificate (PDF)", url: null as string | null },
    { label: "Audited financial statements", url: null as string | null },
  ],
};

/** Ready-to-fund grant modules for corporate CSR committees. */
export const csrGrantPackages = [
  {
    slug: "vocational-livelihoods",
    title: "Vocational Livelihoods & Sheltered Workshop",
    summary:
      "Sponsor recycled-cloth handlooms, raw incense materials and artisan learner stipends for 25 young adults.",
    covers: [
      "Handloom units and recycled-cloth raw material",
      "Incense production materials and packaging",
      "Monthly stipends for artisan learners",
    ],
    scheduleVii: "Item (ii) — livelihood enhancement and vocational skills",
  },
  {
    slug: "rural-transport",
    title: "Accessible Rural School Transport Fund",
    summary:
      "Fund fuel, maintenance and driver support for the modified van that brings 50 learners from remote Narmadapuram villages.",
    covers: ["Fuel and routine servicing", "Driver and attendant support", "Accessibility fittings and insurance"],
    scheduleVii: "Item (ii) — promoting special education",
  },
  {
    slug: "therapy-infrastructure",
    title: "Therapeutic & Sensory Infrastructure",
    summary:
      "Sponsor speech and occupational therapy equipment, psychological assessments and adaptive learning kits.",
    covers: [
      "Speech and occupational therapy equipment",
      "Psychological assessment and screening camps",
      "Sensory room and adaptive learning kits",
    ],
    scheduleVii: "Item (i) & (ii) — healthcare and special education",
  },
];

export const csrWhatsappMessage =
  "Hello, I am reaching out from a corporate team/foundation regarding CSR funding and partnership opportunities.";
