/*
 * Seed data for `Testimony`: the nine cards from the Figma testimonies page
 * (frame 203:10298) plus the map fixtures repeated with other types, events
 * and dates so filters and pagination behave like real data.
 */

export type SeedTestimony = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  image: string;
  type: string;
  event: string;
  governorate: string;
  place: string;
  occurredAt: Date;
  durationSec: number | null;
  views: number;
  verification: "verified" | "pending";
  featured: boolean;
  fromJournalist: boolean;
  authorName: string;
};

type Filler = {
  slug: string;
  title: string;
  excerpt: string;
  type: string;
  event: string;
  governorate: string;
  place: string;
  date: string;
  durationSec: number | null;
  views: number;
};

const day = (value: string) => new Date(`${value}T00:00:00.000Z`);

/** Longer text for the detail page, built from the excerpt. */
const fullText = (excerpt: string) =>
  [excerpt, "هذه الشهادة جزء من أرشيف ذاكرة غزة، وتُنشر كما رواها صاحبها لتبقى شاهدة للأجيال القادمة."].join("\n\n");

type Card = Omit<SeedTestimony, "body" | "featured" | "fromJournalist" | "verification"> &
  Partial<Pick<SeedTestimony, "featured" | "fromJournalist" | "verification">>;

const FIGMA: Card[] = [
  {
    id: "morning-in-gaza",
    title: "صباح مختلف في غزة",
    excerpt:
      "في ذلك الصباح، لم يكن الصوت مجرد قصف، بل كان نهاية حيّنا كما نعرفه. أروي هنا تفاصيل ما حدث منذ اللحظات الأولى، وكيف خرجنا من منزلنا تحت الركام، إلى رحلة النزوح المليئة بالمجهول.",
    image: "/testimonies/morning-in-gaza.jpg",
    type: "personal",
    event: "displacement",
    governorate: "gaza",
    place: "gaza-city",
    occurredAt: day("2024-01-12"),
    durationSec: null,
    views: 1204,
    featured: true,
    authorName: "أم محمد",
  },
  {
    id: "our-home",
    title: "منزلنا الذي كان",
    excerpt: "هنا كان بيتنا. أروي حكاية منزل تحول إلى ركام، والذكريات التي ما زالت حية رغم الدمار...",
    image: "/testimonies/our-home.jpg",
    type: "personal",
    event: "bombing",
    governorate: "north-gaza",
    place: "north-gaza",
    occurredAt: day("2024-01-18"),
    durationSec: 204,
    views: 412,
    authorName: "أبو خالد",
  },
  {
    id: "journalist-day",
    title: "يوم في حياة صحفي",
    excerpt: "أحمل كاميرتي لأوثق ما يحدث. هذه مشاهد من يوم كامل في تغطية العدوان على حيينا...",
    image: "/testimonies/journalist-day.jpg",
    type: "report",
    event: "daily-life",
    governorate: "gaza",
    place: "gaza-city",
    occurredAt: day("2023-11-20"),
    durationSec: null,
    views: 356,
    fromJournalist: true,
    authorName: "محمود الغول",
  },
  {
    id: "childhood-rubble",
    title: "طفولة تحت الركام",
    excerpt: "لم أعد أسمع صوت اللعب في الحي، بل صوت الطائرات. هذه قصتي وقصة أصدقائي مع مدرستنا...",
    image: "/testimonies/childhood-rubble.jpg",
    type: "personal",
    event: "loss",
    governorate: "khan-younis",
    place: "khan-younis",
    occurredAt: day("2024-03-03"),
    durationSec: 175,
    views: 298,
    authorName: "يوسف",
  },
  {
    id: "unlike-yesterday-shore",
    title: "على شاطئ لا يشبه الأمس",
    excerpt: "كنا نذهب إلى البحر لنتنفس، أما الآن فهو شاهد على كل ما فقدناه. هذه شهادتي عن قلب الساحل...",
    image: "/testimonies/unlike-yesterday-shore.jpg",
    type: "personal",
    event: "daily-life",
    governorate: "rafah",
    place: "rafah",
    occurredAt: day("2024-02-02"),
    durationSec: null,
    views: 187,
    verification: "pending",
    authorName: "سلمى",
  },
  {
    id: "message-to-the-world",
    title: "رسالة إلى العالم",
    excerpt: "أقول للعالم: نحن هنا، وهذه هي حياتنا اليومية تحت القصف. شهادة مصورة من قلب غزة.",
    image: "/testimonies/message-to-the-world.jpg",
    type: "video",
    event: "siege",
    governorate: "gaza",
    place: "gaza-city",
    occurredAt: day("2024-02-02"),
    durationSec: 317,
    views: 641,
    authorName: "د. ليلى",
  },
  {
    id: "memory-unbroken",
    title: "ذاكرة لا تنكسر",
    excerpt: "أنا من جيل عاصر نكبة 48، وأعيش اليوم تجربة جديدة. هذه شهادتي عن الصمود والذاكرة...",
    image: "/testimonies/memory-unbroken.jpg",
    type: "audio",
    event: "displacement",
    governorate: "khan-younis",
    place: "khan-younis",
    occurredAt: day("2024-03-05"),
    durationSec: 482,
    views: 233,
    authorName: "الحاجة فاطمة",
  },
  {
    id: "school-that-was",
    title: "المدرسة التي كانت",
    excerpt: "هنا تعلمنا، وهنا كبرت أحلامنا. شهادة عن مدرسة تحولت إلى مأوى للنازحين بعد تدميرها.",
    image: "/testimonies/school-that-was.jpg",
    type: "text",
    event: "bombing",
    governorate: "gaza",
    place: "gaza-city",
    occurredAt: day("2024-01-27"),
    durationSec: null,
    views: 164,
    verification: "pending",
    authorName: "الأستاذ سامي",
  },
  {
    id: "dreams-never-die",
    title: "أحلام لا تموت",
    excerpt: "رغم كل شيء، ما زلت أحلم. هذه قصتي عن الإصرار على الحياة في غزة.",
    image: "/testimonies/dreams-never-die.jpg",
    type: "personal",
    event: "daily-life",
    governorate: "middle",
    place: "bureij",
    occurredAt: day("2024-03-14"),
    durationSec: null,
    views: 119,
    authorName: "رنا",
  },
];

const FILLER: Filler[] = [
  {
    slug: "shujaiya-home",
    title: "قصف منزلنا في حي الشجاعية",
    excerpt:
      "في تلك الليلة لم يكن لنا أن نتوقعها. اجتاح الحي بقوة وانهار منزلنا فوق رؤوسنا، وخرجنا بما نرتديه من ملابس وأوراق فقط.",
    type: "personal",
    event: "bombing",
    governorate: "gaza",
    place: "gaza-city",
    date: "2024-01-27",
    durationSec: 204,
    views: 412,
  },
  {
    slug: "crossing-north",
    title: "عبور الشمال إلى مناطق آمنة",
    excerpt:
      "محاولات العائلات لعبور المناطق الخطرة بحثًا عن الأمان، مصحوبة بالتحديات الإنسانية والخوف من المجهول في كل خطوة.",
    type: "video",
    event: "displacement",
    governorate: "north-gaza",
    place: "north-gaza",
    date: "2024-03-17",
    durationSec: 432,
    views: 298,
  },
  {
    slug: "inside-gaza",
    title: "شهادات من داخل غزة",
    excerpt: "قصص حقيقية من الناس الذين واجهوا القصف والدمار، وكيف يحاولون بناء حياتهم من جديد رغم كل ما فقدوه.",
    type: "video",
    event: "bombing",
    governorate: "gaza",
    place: "gaza-city",
    date: "2024-03-16",
    durationSec: 269,
    views: 356,
  },
  {
    slug: "bureij-families",
    title: "تجربة الأسر في مخيم البريج",
    excerpt:
      "وصف لحظات العائلة في المخيم، التحديات اليومية، والأمل في العودة إلى الديار رغم طول الانتظار وقسوة الظروف.",
    type: "video",
    event: "daily-life",
    governorate: "middle",
    place: "bureij",
    date: "2024-03-15",
    durationSec: 405,
    views: 187,
  },
  {
    slug: "khan-younis-journey",
    title: "رحلة النزوح إلى خانيونس",
    excerpt: "اضطررنا لمغادرة منزلنا والتوجه جنوبًا مع أطفالنا وكبار السن. كانت الرحلة فاصلة ومليئة بالمخاطر والحواجز.",
    type: "video",
    event: "displacement",
    governorate: "khan-younis",
    place: "khan-younis",
    date: "2024-03-14",
    durationSec: 317,
    views: 241,
  },
  {
    slug: "air-strike-survival",
    title: "النجاة من الهجوم الجوي",
    excerpt: "في قلب الدمار، تمكنت عائلتنا من العثور على ملجأ مؤقت وسط الأنقاض بعد ليلة طويلة من القصف المتواصل.",
    type: "video",
    event: "bombing",
    governorate: "north-gaza",
    place: "beit-lahia",
    date: "2024-03-18",
    durationSec: 485,
    views: 329,
  },
];

const DAY_MS = 24 * 60 * 60 * 1000;
const RECORDED = new Set(["personal", "video", "audio"]);
const COPIES = 5;
const TYPES = ["personal", "video", "audio", "photo", "report", "text"];
const EVENTS = ["bombing", "displacement", "siege", "loss", "daily-life"];
const AUTHORS = ["أم أحمد", "أبو سليم", "هدى", "عمر", "نور"];
const IMAGES = [
  "/testimonies/our-home.jpg",
  "/testimonies/childhood-rubble.jpg",
  "/testimonies/unlike-yesterday-shore.jpg",
  "/testimonies/memory-unbroken.jpg",
  "/testimonies/school-that-was.jpg",
  "/testimonies/dreams-never-die.jpg",
];

const generated: Card[] = FILLER.flatMap(({ slug, date, ...base }, b) =>
  Array.from({ length: COPIES }, (_, copy): Card => {
    const type = copy === 0 ? base.type : TYPES[(b + copy) % TYPES.length]!;
    return {
      ...base,
      id: copy === 0 ? slug : `${slug}-${copy + 1}`,
      type,
      event: copy === 0 ? base.event : EVENTS[(b + copy * 2) % EVENTS.length]!,
      image: IMAGES[(b + copy) % IMAGES.length]!,
      occurredAt: new Date(Date.parse(date) - copy * 120 * DAY_MS),
      durationSec: RECORDED.has(type) ? (base.durationSec ?? 180) + copy * 23 : null,
      views: base.views + copy * 37,
      verification: copy % 4 === 3 ? "pending" : "verified",
      fromJournalist: type === "report",
      authorName: AUTHORS[(b + copy) % AUTHORS.length]!,
    };
  }),
);

export const TESTIMONY_SEED: SeedTestimony[] = [...FIGMA, ...generated].map((card) => ({
  verification: "verified",
  featured: false,
  fromJournalist: false,
  ...card,
  body: fullText(card.excerpt),
}));
