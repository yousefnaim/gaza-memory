import type { TestimonyType } from "./schemas";
import type { TranscriptSegment, VideoSource } from "./video";

/*
 * Static content of the audio testimony page until recordings and transcripts
 * are uploaded. `src` is the audio file; without one the player shows its
 * waveform and controls disabled.
 */

export type AudioMedia = {
  src?: string;
  /** Bar heights, 0–100. */
  waveform: number[];
  transcript: TranscriptSegment[];
  source: VideoSource;
};

/** A deterministic, speech-like waveform: a slow envelope with quicker ripples. */
function waveform(bars: number, seed: number) {
  return Array.from({ length: bars }, (_, i) => {
    const envelope = 0.55 + 0.35 * Math.sin(i / 7 + seed);
    const ripple = 0.5 + 0.5 * Math.sin(i * 1.9 + seed * 3) * Math.cos(i / 3.1 + seed);
    return Math.round(Math.max(10, Math.min(100, 100 * envelope * (0.35 + 0.65 * Math.abs(ripple)))));
  });
}

const DEFAULT_MEDIA: AudioMedia = {
  waveform: waveform(96, 1),
  source: {
    name: "أم يوسف",
    description: "شاهدة من حي الشجاعية",
    method: "audio",
    recordedAt: "2024-02-11T21:30:00+02:00",
    archivedAt: "2024-02-12T10:15:00+02:00",
    reference: "GM-2024-067",
  },
  transcript: [
    {
      speaker: "أم يوسف",
      topic: "الليلة الأولى",
      text: '"كنا نائمين حين سمعنا الصوت الأول، ظننته رعداً. ركضت إلى غرفة الأولاد وحملت الصغير وصرخت بالباقين أن يخرجوا. لم نأخذ شيئاً معنا، لا أوراقاً ولا ماء، فقط أنفاسنا وأيدي بعضنا."',
      start: 0,
      end: 130,
    },
    {
      speaker: "أم يوسف",
      topic: "تحت الحصار",
      text: '"مرت ثلاثة أيام ونحن في غرفة واحدة مع ثلاث عائلات. الماء ينقص والخبز صار ذكرى. كنت أقسّم حبة التمر بين الأطفال وأقول لهم إنها حلوى العيد، وهم يصدقونني لأنهم يريدون أن يصدقوا."',
      start: 131,
      end: 290,
    },
    {
      speaker: "أم يوسف",
      topic: "رسالة إلى من يسمع",
      text: '"لا أطلب شيئاً سوى أن يعرف العالم أننا كنا هنا، وأن لأطفالي أسماء ووجوهاً وأحلاماً. إذا سمعتم صوتي فاحفظوه، فهو كل ما بقي لنا من البيت."',
      start: 291,
      end: 482,
    },
  ],
};

const AUDIO_MEDIA: Record<string, AudioMedia> = {};

/** Player and transcript data for a testimony, or null when it isn't an audio testimony. */
export function getAudioMedia(id: string, type: TestimonyType): AudioMedia | null {
  if (type !== "audio") return null;
  return AUDIO_MEDIA[id] ?? DEFAULT_MEDIA;
}
