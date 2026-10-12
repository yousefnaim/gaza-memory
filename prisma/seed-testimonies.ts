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
    title: "رسالة إلى العالم: نحن هنا، وهذه هي حياتنا اليومية تحت القصف المكثف",
    excerpt:
      "توثيق حي بالصوت والصورة يسجل تفاصيل البقاء الإنساني والصمود وسط الركام وانقطاع المياه والاتصالات في محيط مخيم جباليا، تم التقاطه وتدقيقه عبر سلسلة الحيازة الجنائية المفتوحة.",
    image: "/testimonies/message-to-the-world.jpg",
    type: "video",
    event: "siege",
    governorate: "gaza",
    place: "shujaiya",
    occurredAt: day("2023-10-18"),
    durationSec: 324,
    views: 641,
    authorName: "أحمد أبو عودة",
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

const RELATED: Card[] = [
  {
    id: "harsh-road-to-deir-al-balah",
    title: "طريق النزوح الشاق من الشمال إلى دير البلح",
    excerpt:
      "في تلك الليلة لم يكن لنا أن نتوقعها. اجتاح الحي بقوة وانهار منزلنا فوق رؤوسنا، وخرجنا بما نرتديه من ملابس وأوراق فقط.",
    image: "/testimonies/video/city-minaret.jpg",
    type: "video",
    event: "displacement",
    governorate: "gaza",
    place: "gaza-city",
    occurredAt: day("2024-01-27"),
    durationSec: 204,
    views: 412,
    authorName: "نور",
  },
  {
    id: "crossing-north",
    title: "عبور الشمال إلى مناطق آمنة",
    excerpt:
      "محاولات العائلات لعبور المناطق الخطرة بحثًا عن الأمان، مصحوبة بالتحديات الإنسانية والخوف من المجهول في كل خطوة.",
    image: "/testimonies/video/family-ruins.jpg",
    type: "video",
    event: "displacement",
    governorate: "north-gaza",
    place: "north-gaza",
    occurredAt: day("2024-03-17"),
    durationSec: 432,
    views: 298,
    authorName: "عمر",
  },
  {
    id: "inside-gaza",
    title: "شهادات من داخل غزة",
    excerpt: "قصص حقيقية من الناس الذين واجهوا القصف والدمار، وكيف يحاولون بناء حياتهم من جديد رغم كل ما فقدوه.",
    image: "/testimonies/video/family-ruins.jpg",
    type: "video",
    event: "bombing",
    governorate: "gaza",
    place: "gaza-city",
    occurredAt: day("2024-03-16"),
    durationSec: 269,
    views: 356,
    authorName: "هدى",
  },
  {
    id: "bureij-families",
    title: "تجربة الأسر في مخيم البريج",
    excerpt:
      "وصف لحظات العائلة في المخيم، التحديات اليومية، والأمل في العودة إلى الديار رغم طول الانتظار وقسوة الظروف.",
    image: "/testimonies/video/family-ruins.jpg",
    type: "video",
    event: "daily-life",
    governorate: "middle",
    place: "bureij",
    occurredAt: day("2024-03-15"),
    durationSec: 405,
    views: 187,
    authorName: "أبو سليم",
  },
  {
    id: "khan-younis-journey",
    title: "رحلة النزوح إلى خانيونس",
    excerpt: "اضطررنا لمغادرة منزلنا والتوجه جنوبًا مع أطفالنا وكبار السن. كانت الرحلة فاصلة ومليئة بالمخاطر والحواجز.",
    image: "/testimonies/video/family-ruins.jpg",
    type: "video",
    event: "displacement",
    governorate: "khan-younis",
    place: "khan-younis",
    occurredAt: day("2024-03-14"),
    durationSec: 317,
    views: 241,
    authorName: "أم أحمد",
  },
];

const AUDIO: Card[] = [
  {
    id: "voice-from-the-shelter",
    title: "صوت من مركز الإيواء",
    excerpt:
      "في فصل دراسي تحوّل إلى مأوى لمئة وعشرين شخصاً، أسجّل ما نسمعه كل ليلة: بكاء الصغار، ودعاء الكبار، وأمل لا ينطفئ.",
    image: "/testimonies/school-that-was.jpg",
    type: "audio",
    event: "displacement",
    governorate: "north-gaza",
    place: "beit-lahia",
    occurredAt: day("2024-03-09"),
    durationSec: 335,
    views: 148,
    authorName: "سناء",
  },
  {
    id: "mother-voice-under-siege",
    title: "صوت أم من تحت الحصار",
    excerpt:
      "تسجيل صوتي لأم تروي ليالي الحصار الأولى في حي الشجاعية: كيف حملت صغارها وخرجت، وكيف قسّمت ما تبقّى من الطعام على ثلاث عائلات في غرفة واحدة.",
    image: "/testimonies/hero.jpg",
    type: "audio",
    event: "siege",
    governorate: "gaza",
    place: "shujaiya",
    occurredAt: day("2024-02-11"),
    durationSec: 482,
    views: 518,
    authorName: "أم يوسف",
  },
  {
    id: "night-without-light",
    title: "ليلة بلا ضوء",
    excerpt: "عشرون ليلة والمخيم بلا كهرباء. أروي كيف صارت الشموع أعزّ ما نملك وكيف علّمنا الظلام أن نصغي لبعضنا.",
    image: "/testimonies/our-home.jpg",
    type: "audio",
    event: "daily-life",
    governorate: "middle",
    place: "bureij",
    occurredAt: day("2024-02-20"),
    durationSec: 366,
    views: 204,
    authorName: "أبو رامي",
  },
  {
    id: "bread-queue",
    title: "طابور الخبز",
    excerpt: "ست ساعات واقفة أمام المخبز لأحمل رغيفين لأطفالي. شهادة عن الانتظار الطويل وعن الكرم الذي ما زال بيننا.",
    image: "/testimonies/childhood-rubble.jpg",
    type: "audio",
    event: "siege",
    governorate: "khan-younis",
    place: "khan-younis",
    occurredAt: day("2024-02-26"),
    durationSec: 298,
    views: 172,
    authorName: "هالة",
  },
  {
    id: "last-call",
    title: "آخر مكالمة",
    excerpt: "كانت مكالمتنا الأخيرة قصيرة، لكنها بقيت معي كل يوم. أحكي عن أخي وعن الصوت الذي أحاول ألا أنساه.",
    image: "/testimonies/unlike-yesterday-shore.jpg",
    type: "audio",
    event: "loss",
    governorate: "rafah",
    place: "rafah",
    occurredAt: day("2024-03-01"),
    durationSec: 411,
    views: 296,
    authorName: "مصطفى",
  },
];

const WRITTEN: Card[] = [
  {
    id: "water-journey",
    title: "حين صار الطريق إلى الماء رحلة يومية",
    excerpt:
      "في الصباح الباكر، قبل أن تشرق الشمس على الحي، أحمل غالونين فارغين وأمشي نحو نقطة توزيع المياه. صار المشوار جزءاً من يومنا، ونعود منه بما يكفي ليوم واحد فقط.",
    image: "/testimonies/morning-in-gaza.jpg",
    type: "text",
    event: "daily-life",
    governorate: "gaza",
    place: "gaza-city",
    occurredAt: day("2024-01-22"),
    durationSec: null,
    views: 377,
    authorName: "أبو سامر",
  },
  {
    id: "letters-to-my-brother",
    title: "رسائل إلى أخي البعيد",
    excerpt:
      "كتبت له كل ليلة رسالة لم أستطع إرسالها. هذه بعضها: عن البيت، وعن أمي، وعن شجرة الليمون التي ما زالت واقفة.",
    image: "/testimonies/our-home.jpg",
    type: "text",
    event: "loss",
    governorate: "north-gaza",
    place: "beit-lahia",
    occurredAt: day("2024-02-05"),
    durationSec: null,
    views: 211,
    authorName: "ندى",
  },
  {
    id: "notebook-in-the-tent",
    title: "دفتر في خيمة النزوح",
    excerpt:
      "في الخيمة دفتر صغير أدوّن فيه ما يحدث كل يوم: من وُلد، ومن غادر، وما وُزّع من الطعام. أكتب كي لا ينسى أحد.",
    image: "/testimonies/school-that-was.jpg",
    type: "text",
    event: "displacement",
    governorate: "rafah",
    place: "rafah",
    occurredAt: day("2024-02-14"),
    durationSec: null,
    views: 189,
    authorName: "إبراهيم",
  },
  {
    id: "bakery-memories",
    title: "رائحة الفرن القديم",
    excerpt:
      "كان فرن الحي يوقظنا برائحة الخبز كل فجر. اليوم أقف في طابور طويل لأحصل على رغيف، وأتذكر كيف كان الخبز يأتي إلينا.",
    image: "/testimonies/childhood-rubble.jpg",
    type: "text",
    event: "siege",
    governorate: "middle",
    place: "bureij",
    occurredAt: day("2024-02-28"),
    durationSec: null,
    views: 143,
    authorName: "أم محمود",
  },
  {
    id: "teacher-last-lesson",
    title: "الدرس الأخير في الصف",
    excerpt: "جمعت تلاميذي في ساحة المدرسة وأعطيتهم درساً لم يكن في المنهاج: كيف نبقى بشراً حين يصير كل شيء صعباً.",
    image: "/testimonies/dreams-never-die.jpg",
    type: "text",
    event: "daily-life",
    governorate: "khan-younis",
    place: "khan-younis",
    occurredAt: day("2024-03-07"),
    durationSec: null,
    views: 256,
    authorName: "الأستاذة رنا",
  },
  {
    id: "roof-garden",
    title: "حديقة فوق السطح",
    excerpt: "زرعت النعناع في علب الصفيح فوق سطح بيتنا المتضرر. صار الأخضر الصغير وعداً بأن الحياة تجد طريقها.",
    image: "/testimonies/unlike-yesterday-shore.jpg",
    type: "text",
    event: "daily-life",
    governorate: "gaza",
    place: "shujaiya",
    occurredAt: day("2024-03-12"),
    durationSec: null,
    views: 98,
    authorName: "سعاد",
  },
];

export const TESTIMONY_SEED: SeedTestimony[] = [...FIGMA, ...RELATED, ...AUDIO, ...WRITTEN].map((card) => ({
  verification: "verified",
  featured: false,
  fromJournalist: false,
  ...card,
  body: fullText(card.excerpt),
}));
