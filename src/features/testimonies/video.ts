import type { TestimonyType } from "./schemas";

/*
 * Static content of the video testimony page until recordings and transcripts
 * are uploaded: the player (Figma node 209:11995), the field summary and the
 * synced transcript (node 209:12718). `src` is the video file; without one
 * the player shows the poster with its controls, as in the design.
 */

export type VideoMarker = {
  /** Position on the timeline, 0–100. */
  at: number;
  /** "flag": a scene worth noting, "ok": a verified moment. */
  tone: "flag" | "ok";
};

export type TranscriptSegment = {
  speaker: string;
  /** What this stretch of the recording is about. */
  topic: string;
  text: string;
  /** Seconds from the start of the video. */
  start: number;
  end: number;
};

/** "المصدر وهوية الموثق" card. */
export type VideoSource = {
  name: string;
  /** Who they are in relation to the event, in the author's words. */
  description: string;
  /** How it was documented: a key of `testimonies.source.methods`. */
  method: "video" | "audio" | "personal" | "text";
  /** ISO 8601 with offset; shown in Gaza time. */
  recordedAt: string;
  archivedAt: string;
  reference: string;
};

export type VideoMedia = {
  poster: string;
  src?: string;
  markers: VideoMarker[];
  /** "السياق الميداني والملخص التنفيذي". */
  summary: string;
  transcript: TranscriptSegment[];
  source: VideoSource;
};

const DEFAULT_MEDIA: VideoMedia = {
  source: {
    name: "أم ياسر",
    description: "شاهد من حي الشجاعية",
    method: "audio",
    recordedAt: "2023-10-18T09:12:00+03:00",
    archivedAt: "2023-10-19T14:40:00+03:00",
    reference: "GM-2023-184",
  },
  poster: "/testimonies/video-poster.jpg",
  markers: [
    { at: 31.65, tone: "flag" },
    { at: 57.47, tone: "ok" },
    { at: 84.65, tone: "flag" },
  ],
  summary:
    "تم تسجيل هذه الشهادة المصورة صباح يوم الأربعاء 18 أكتوبر 2023 عند تقاطع شارع الهوجا في مخيم جباليا شمال قطاع غزة. يظهر التوثيق اللحظات الأولى التي أعقبت غارات جوية مباشرة استهدفت مربعاً سكنياً، ويوثق الصحفي عبر كاميرته شهادات حية لمواطنين وناجين وعمال دفاع مدني يبحثون بالأيدي العارية عن مفقودين. تتضمن اللقطات إثباتات مكانية وزمنية صريحة كأعمدة الدخان، ظل الشمس، وعلامات تجارية ومآذن تؤكد التموضع الجغرافي دون أدنى شك.",
  transcript: [
    {
      speaker: "أنس الشريف (الصحفي الميداني)",
      topic: "مقدمة التوثيق واستعراض الموقع",
      text: '"أنا هنا الآن في قلب مخيم جباليا، تحديداً في منطقة الفالوجا قرب مدرسة الإيواء التابعة للأونروا. الساعة تشير إلى التاسعة صباحاً تماماً. منذ قليل هزّت سلسلة انفجارات متتالية المنطقة السكنية المكتظة بالأطفال والنساء. الدخان يتصاعد من أربعة منازل سويت بالأرض بالكامل، والناس هنا يهرعون بوسائل بدائية لإخراج العالقين..."',
      start: 0,
      end: 45,
    },
    {
      speaker: "أبو ناصر (شاهد عيان وناجٍ من القصف)",
      topic: "المشهد قيد التشغيل الحالي",
      text: '"كنا جالسين بنشرب الشاي وبنحضر للأولاد لقيمات بسيطة. ما حسينا إلا بالسقف بينزل فوق رؤوسنا. ما كان فيه أي تحذير، لا صاروخ استطلاع ولا اتصال ولا أي شيء. البيت كان فيه 22 شخص، نصهم نازحين من بيت حانون لجأوا عندنا. ولادي التنين لسه تحت الأنقاض.. سامعين صوتهم تحت الدرج لكن ما عندنا جرافات نرفع الباطون!"',
      start: 46,
      end: 138,
    },
    {
      speaker: "محمود حسونة (عنصر دفاع مدني)",
      topic: "نداء استغاثة ونقص المعدات",
      text: '"نحن نعمل بإمكانيات الصفر. لا يوجد وقود لسيارات الإطفاء والإنقاذ، نقص حاد في الأكسجين والمعدات الهيدروليكية لقص الحديد. نطلب من المنظمات الدولية إدخال المعدات الثقيلة لإنقاذ أرواح العشرات الذين لا يزالون يصرخون تحت الركام. إذا تأخرت المساعدة لساعتين أخريين سنفقدهم جميعاً خنقاً."',
      start: 139,
      end: 252,
    },
    {
      speaker: "خاتمة التوثيق الميداني",
      topic: "رسالة أخيرة إلى العالم",
      text: '"هذه الصور التي أنقلها ليست خبراً عاجلاً عابراً في نشرات التلفاز، هذه حياتنا كل دقيقة وكل ثانية. نوثق هذه اللحظات كي لا يُقال يوماً أننا مِتنا في صمت دون أن يعرف العالم ما جرى لنا. من شمال غزة المحاصر.. نحن باقون هنا ما بقي الزعتر والزيتون."',
      start: 253,
      end: 340,
    },
  ],
};

const VIDEO_MEDIA: Record<string, VideoMedia> = {};

/** Player and transcript data for a testimony, or null when it isn't a video. */
export function getVideoMedia(id: string, type: TestimonyType): VideoMedia | null {
  if (type !== "video") return null;
  return VIDEO_MEDIA[id] ?? DEFAULT_MEDIA;
}
