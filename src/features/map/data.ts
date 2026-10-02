import type { CitySlug, CityStat, MapOverview } from "./schemas";

/*
 * Static values copied from Figma until an admin manages them. Pin positions
 * are measured on public/home/gaza-map.jpg (1916×821): the tip of each marker,
 * as a fraction of the image size.
 */

export const MAP_OVERVIEW: MapOverview = {
  testimonies: 132,
  visualMaterials: 428,
  destructionPct: 30,
  casualties: 1399,
};

export const CITY_FIXTURES: Record<CitySlug, CityStat> = {
  "north-gaza": {
    slug: "north-gaza",
    description: {
      ar: "شمال غزة، بوابة القطاع الشمالية، عاش أقسى موجات النزوح والدمار، وما زال أهله يتمسكون بالعودة إلى بيوتهم وأحيائهم.",
      en: "North Gaza, the Strip's northern gateway, lived through the harshest waves of displacement and destruction, yet its people still hold on to returning home.",
    },
    image: "/home/city-gaza.jpg",
    reportsToday: 96,
    casualties: 512,
    destructionPct: 75,
    testimonies: 3150,
    visualMaterials: 2210,
    incidents: 1180,
    stories: 298,
    pin: { x: 0.6654, y: 0.1973 },
  },
  gaza: {
    slug: "gaza",
    description: {
      ar: "مدينة غزة، قلب القطاع النابض، شاهدة على تاريخ طويل من الصمود والحياة. هنا تتداخل الحكايات مع المكان، وتبقى الذاكرة حية رغم كل محاولات الطمس الممنهج.",
      en: "Gaza City, the beating heart of the Strip, bears witness to a long history of resilience and life. Here stories weave into place, and memory stays alive despite every attempt to erase it.",
    },
    image: "/home/city-gaza.jpg",
    reportsToday: 145,
    casualties: 612,
    destructionPct: 70,
    testimonies: 5280,
    visualMaterials: 3420,
    incidents: 1640,
    stories: 356,
    pin: { x: 0.6247, y: 0.3228 },
  },
  middle: {
    slug: "middle",
    description: {
      ar: "المحافظة الوسطى بمخيماتها ومدنها، من دير البلح إلى النصيرات والبريج، صارت ملجأً لعشرات آلاف النازحين وشاهدة على حكاياتهم.",
      en: "The Middle Area, with its camps and towns from Deir al-Balah to Nuseirat and Bureij, became a refuge for tens of thousands of displaced people and a witness to their stories.",
    },
    image: "/home/city-gaza.jpg",
    reportsToday: 74,
    casualties: 236,
    destructionPct: 25,
    testimonies: 1940,
    visualMaterials: 1260,
    incidents: 610,
    stories: 187,
    pin: { x: 0.5585, y: 0.4568 },
  },
  "khan-younis": {
    slug: "khan-younis",
    description: {
      ar: "خان يونس، مدينة القلعة والأسواق القديمة، تحمل في شوارعها ذاكرة أجيال، وتروي اليوم قصص من صمدوا فيها رغم الدمار.",
      en: "Khan Younis, city of the old castle and markets, carries generations of memory in its streets and today tells the stories of those who stayed despite the destruction.",
    },
    image: "/home/city-gaza.jpg",
    reportsToday: 132,
    casualties: 428,
    destructionPct: 30,
    testimonies: 2870,
    visualMaterials: 1930,
    incidents: 940,
    stories: 241,
    pin: { x: 0.5177, y: 0.6236 },
  },
  rafah: {
    slug: "rafah",
    description: {
      ar: "رفح، البوابة الجنوبية للقطاع، احتضنت أكبر موجات النزوح، وبقيت شاهدة على معاناة العائلات على الحدود.",
      en: "Rafah, the Strip's southern gateway, sheltered the largest waves of displacement and remains a witness to families' suffering at the border.",
    },
    image: "/home/city-gaza.jpg",
    reportsToday: 81,
    casualties: 305,
    destructionPct: 45,
    testimonies: 1720,
    visualMaterials: 1080,
    incidents: 530,
    stories: 164,
    pin: { x: 0.4436, y: 0.7113 },
  },
};
