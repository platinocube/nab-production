import { PortfolioItem } from '../types/portfolio';

export const BRAND_INFO = {
  name: 'NAB Production',
  tagline: 'Creative Production',
  taglineAr: 'إنتاج إبداعي متكامل',
  colorHex: '#101317',
  phone: '+962797806899',
  phoneDisplay: '+962 79 780 6899',
  email: 'nizar.batayneh97@gmail.com',
  whoWeAreEn:
    "At NAB Production, we don't just produce content; we bring stories to life. Backed by extensive hands-on expertise in radio broadcasting, video editing, cinematic production, and creative design, we bridge the gap between sharp media insight and modern visual aesthetics. We are your all-in-one creative partner—crafting compelling ideas, writing engaging scripts, and turning your vision into high-impact digital and social media experiences that drive real results.",
  whoWeAreAr:
    'في NAB Production، لا ننتج المحتوى فحسب؛ بل نمنح القصص حياةً حقيقية. بفضل خبرتنا العملية الواسعة في البث الإذاعي، والمونتاج، والإنتاج السينمائي، والتصميم الإبداعي، نجمع بين الرؤية الإعلامية الدقيقة والجماليات البصرية الحديثة. نحن شريكك الإبداعي المتكامل — من ابتكار الأفكار وكتابة النصوص الجذابة، إلى تحويل رؤيتك إلى تجارب رقمية وإعلامية عالية التأثير تحقق نتائج ملموسة.',
};

export interface ServicePillar {
  id: string;
  number: string;
  titleEn: string;
  titleAr: string;
  pointsEn: string[];
  pointsAr: string[];
  accent: string;
}

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    id: 'content',
    number: '01',
    titleEn: 'Content Creation & Scriptwriting',
    titleAr: 'صناعة المحتوى وكتابة النصوص',
    accent: '#D4B98A',
    pointsEn: [
      'Brainstorming creative and engaging ideas for social media campaigns and videos.',
      'Writing professional scripts and content that captivates audiences and drives engagement.',
      'Developing comprehensive content strategies for programs and digital platforms.',
    ],
    pointsAr: [
      'العصف الذهني وابتكار أفكار إبداعية وجذابة لحملات التواصل الاجتماعي والفيديوهات.',
      'كتابة سكريبتات ومحتوى احترافي يجذب الجمهور ويرفع التفاعل.',
      'تطوير استراتيجيات محتوى متكاملة للبرامج والمنصات الرقمية.',
    ],
  },
  {
    id: 'video',
    number: '02',
    titleEn: 'Video Production & Editing',
    titleAr: 'الإنتاج والمونتاج السينمائي',
    accent: '#59B7D9',
    pointsEn: [
      'Professional and cinematic video editing for social media platforms (Reels, TikTok, Shorts).',
      'Producing promos, commercial ads, and promotional videos.',
      'Color grading to give your visuals a rich, high-end look.',
    ],
    pointsAr: [
      'مونتاج احترافي وسينمائي لمنصات التواصل الاجتماعي (Reels, TikTok, Shorts).',
      'إنتاج البروموهات، والإعلانات التجارية، والفيديوهات الترويجية.',
      'تلوين احترافي (Color Grading) يمنح اللقطات طابعاً سينمائياً فاخراً.',
    ],
  },
  {
    id: 'design',
    number: '03',
    titleEn: 'Graphic & Visual Design',
    titleAr: 'التصميم الجرافيكي والبصري',
    accent: '#E8D5B0',
    pointsEn: [
      'Designing striking social media posts and visual assets tailored to modern trends.',
      "Creating cohesive graphic assets that elevate your brand's presence.",
    ],
    pointsAr: [
      'تصميم منشورات وهويات بصرية لافتة تواكب أحدث الاتجاهات.',
      'إنشاء حزم جرافيك متكاملة تعزز حضور علامتك التجارية.',
    ],
  },
  {
    id: 'radio',
    number: '04',
    titleEn: 'Radio & Media Production',
    titleAr: 'الإنتاج الإذاعي والإعلامي',
    accent: '#9CA3AF',
    pointsEn: [
      'Structuring rundowns and developing professional content for broadcast and media programs.',
      'Leveraging deep media expertise to build high-value, structured content.',
    ],
    pointsAr: [
      'إعداد الـ Rundown وتطوير محتوى احترافي للبرامج الإذاعية والإعلامية.',
      'توظيف الخبرة الإعلامية العميقة لبناء محتوى منظم وعالي القيمة.',
    ],
  },
];

export const WHY_NAB_PILLARS = [
  {
    id: 'punctuality',
    titleEn: 'Punctuality & Efficiency',
    titleAr: 'الالتزام والكفاءة',
    descEn:
      'Strict adherence to deadlines and fast, reliable delivery without compromising quality.',
    descAr: 'الالتزام الصارم بالمواعيد والتسليم السريع والموثوق دون المساس بالجودة.',
  },
  {
    id: 'cinematic',
    titleEn: 'Cinematic Quality',
    titleAr: 'جودة سينمائية فائقة',
    descEn:
      "High-end production standards that rival top-tier agencies and elevate your brand's visual identity.",
    descAr: 'معايير إنتاج عالية تضاهي كبرى الوكالات وترتقي بالهوية البصرية لعلامتك.',
  },
  {
    id: 'vision',
    titleEn: 'Strategic Vision',
    titleAr: 'رؤية استراتيجية',
    descEn:
      'Deep understanding of social media algorithms and audience engagement, going far beyond technical editing to deliver real impact.',
    descAr:
      'فهم عميق لخوارزميات التواصل وتفاعل الجمهور، لتقديم أثر حقيقي يتجاوز المونتاج التقليدي.',
  },
];

// Empty by default until the studio owner uploads photos, videos, or media via the Admin Dashboard.
export const INITIAL_PORTFOLIO_ITEMS: PortfolioItem[] = [];
