import type { Story } from "./schemas";

/*
 * Static content copied from the Figma home page until stories and city stats
 * live in the database. Story text is user content (kept as submitted, in
 * Arabic); place and category names are translated through messages.
 */

type StoryFixture = Omit<Story, "publishedAt"> & { hoursAgo: number };

export const STORY_FIXTURES: StoryFixture[] = [
  {
    id: "first-silence",
    title: "أكثر ما أخافني لم يكن صوت الانفجار",
    excerpt:
      "كنت أخاف من اللحظة التي يسكت فيها كل شيء، لأننا كنا نبدأ بالسؤال: أين وقع؟ ومن كان هناك؟ كنا نحاول أن نتصل بالجميع واحدًا واحدًا.",
    image: "/home/stories/1.jpg",
    category: "field",
    place: "deir-al-balah",
    hoursAgo: 2,
    views: 124,
  },
  {
    id: "walking-south",
    title: "حملنا ما نستطيع ومشينا جنوبًا",
    excerpt:
      "لم نكن نعرف أين سننام في نهاية اليوم. حملنا الماء وبعض الطعام، ومشينا مع عائلات كثيرة الطريق الذي كان يحتاج ساعات طويلة.",
    image: "/home/stories/2.png",
    category: "field",
    place: "gaza",
    hoursAgo: 2,
    views: 124,
  },
  {
    id: "unknown-streets",
    title: "عدت إلى البيت ولم أعرف الشوارع",
    excerpt:
      "بعد فترة رجعت إلى منطقتنا. كنت أعرف كل زاوية فيها، لكنني وقفت للحظات ولم أعرف أين بيتنا. المباني التي كانت تدلني على الطريق اختفت.",
    image: "/home/stories/3.jpg",
    category: "urgent",
    place: "rafah",
    hoursAgo: 5,
    views: 287,
  },
  {
    id: "will-we-return",
    title: "خرجنا من البيت ولم نعرف إن كنا سنعود",
    excerpt:
      "صحينا على أصوات الانفجارات قريبة جدًا. أخذت أمي حقيبة صغيرة فيها الأوراق وبعض الملابس، وخرجنا دون أن ننظر خلفنا.",
    image: "/home/stories/4.jpg",
    category: "environment",
    place: "khan-younis",
    hoursAgo: 24,
    views: 93,
  },
  {
    id: "a-whole-night",
    title: "ليلة كاملة تحت أصوات القصف",
    excerpt:
      "لم ننم تلك الليلة. كنا نجلس جميعًا في غرفة واحدة بعيدًا عن الشبابيك، وكلما سمعنا صوتًا قريبًا كنا ننظر لبعضنا دون أن نتكلم.",
    image: "/home/stories/5.png",
    category: "humanitarian",
    place: "jabalia",
    hoursAgo: 48,
    views: 341,
  },
];
