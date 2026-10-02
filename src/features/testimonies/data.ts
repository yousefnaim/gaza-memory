import { EVENT_TYPES, TESTIMONY_TYPES, type Testimony } from "./schemas";

/*
 * Static testimonies until users submit them. The six unique cards from
 * Figma (frames 203:9434 / 209:11615) are repeated with other types, events
 * and dates so filters and pagination behave like real data.
 */

type BaseTestimony = Omit<Testimony, "id" | "occurredAt" | "image"> & { slug: string; date: string };

const BASE: BaseTestimony[] = [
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

function imageFor(type: Testimony["type"]) {
  return type === "video" || type === "audio" ? "/map/testimonies/video.jpg" : "/map/testimonies/personal.jpg";
}

export const TESTIMONY_FIXTURES: Testimony[] = BASE.flatMap(({ slug, date, ...base }, b) =>
  Array.from({ length: COPIES }, (_, copy): Testimony => {
    const type = copy === 0 ? base.type : TESTIMONY_TYPES[(b + copy) % TESTIMONY_TYPES.length]!;
    const event = copy === 0 ? base.event : EVENT_TYPES[(b + copy * 2) % EVENT_TYPES.length]!;
    return {
      ...base,
      id: copy === 0 ? slug : `${slug}-${copy + 1}`,
      type,
      event,
      image: imageFor(type),
      occurredAt: new Date(Date.parse(date) - copy * 9 * DAY_MS).toISOString(),
      durationSec: RECORDED.has(type) ? (base.durationSec ?? 180) + copy * 23 : null,
      views: base.views + copy * 37,
    };
  }),
);
