import type { TestimonyType } from "./schemas";
import type { VideoSource } from "./video";

/*
 * Static content of the written testimony page until texts are submitted by
 * users: the opening callout, the body, one photo and a pull quote.
 */

export type WrittenMedia = {
  /** The highlighted opening paragraph. */
  lead: string;
  paragraphs: string[];
  image: string;
  /** Pull quote shown under the photo. */
  quote: string;
  /** Closing paragraphs, after the quote. */
  afterQuote: string[];
  source: VideoSource;
};

const DEFAULT_MEDIA: WrittenMedia = {
  lead: "في الصباح الباكر، قبل أن تشرق الشمس على الحي، أحمل غالونين فارغين وأمشي نحو نقطة توزيع المياه. صار هذا المشوار جزءاً من يومنا، نخرج إليه كما كنا نخرج إلى المدرسة والعمل، ونعود منه بما يكفي ليوم واحد فقط.",
  paragraphs: [
    "كان الماء قبل الحرب شيئاً لا نفكر فيه. نفتح الصنبور فيأتي، ونملأ الأباريق ونحن نتحدث في أمور أخرى. اليوم أعرف كم يزن اللتر الواحد على كتف طفل في العاشرة، وأعرف كم خطوة بين باب بيتنا وأول الطابور، وكم دقيقة يستغرقها الانتظار حين يتعطل الخزان.",
    "في الطابور تتشكل حكايات صغيرة. رجل يحمل عن امرأة مسنّة دلوها، وأطفال يحوّلون الانتظار إلى لعبة يعدّون فيها الواقفين أمامهم، وجارة تقتسم ما تبقى معها من الخبز مع من لم يتناول فطوره بعد. لا أحد يطلب شيئاً، لكن الجميع يعرف ما يحتاجه الآخر.",
    "تعلّمت أن أحسب الماء كما تحسب الأمهات الرغيف: للشرب أولاً، ثم للطهو، ثم للأطفال حين يعودون متسخين من اللعب، وأخيراً لما تبقى من الغسيل. وصار الاستحمام مناسبة نحتفل بها يوم الجمعة.",
  ],
  image: "/testimonies/morning-in-gaza.jpg",
  quote: "ثم بعد الماء مجرد حاجة يومية: صار موعداً نلتقي فيه، نسأل عن الغائب، ونطمئن على الجيران.",
  afterQuote: [
    "أكتب هذه الشهادة لأن التفاصيل الصغيرة هي التي تضيع أولاً. لن يتذكر أحد بعد سنوات عدد الغالونات التي حملتها، لكنني أريد أن يعرف من يقرأ أن وراء كل غالون وجهاً وحكاية وقدمين متعبتين.",
  ],
  source: {
    name: "أبو سامر",
    description: "شاهد من حي الرمال",
    method: "text",
    recordedAt: "2024-01-22T08:00:00+02:00",
    archivedAt: "2024-01-23T12:20:00+02:00",
    reference: "GM-2024-021",
  },
};

const WRITTEN_MEDIA: Record<string, WrittenMedia> = {};

/** Text, photo and source of a written testimony, or null for other kinds. */
export function getWrittenMedia(id: string, type: TestimonyType): WrittenMedia | null {
  if (type !== "text") return null;
  return WRITTEN_MEDIA[id] ?? DEFAULT_MEDIA;
}
