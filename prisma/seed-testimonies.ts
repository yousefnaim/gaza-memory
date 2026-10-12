/*
 * Seed data for `Testimony`: the nine cards from the Figma testimonies page
 * (frame 203:10298), kept as static data until users submit their own.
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

export const TESTIMONY_SEED: SeedTestimony[] = FIGMA.map((card) => ({
  verification: "verified",
  featured: false,
  fromJournalist: false,
  ...card,
  body: fullText(card.excerpt),
}));
