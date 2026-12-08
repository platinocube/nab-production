import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Phone,
  Mail,
  ArrowDownRight,
  Clapperboard,
  PenTool,
  Radio,
  Sparkles,
  Clock,
  Award,
  Target,
  Globe,
  MessageCircle,
  Check,
  Copy,
  Lock,
} from 'lucide-react';
import { BRAND_INFO, SERVICE_PILLARS, WHY_NAB_PILLARS } from './data/brandData';
import { CinemaStage3D } from './components/CinemaStage3D';
import { PortfolioCard3D } from './components/PortfolioCard3D';
import { EmbedViewerModal } from './components/EmbedViewerModal';
import { DashboardView } from './components/DashboardView';
import { AdminLoginModal } from './components/AdminLoginModal';
import { usePortfolioStore } from './hooks/usePortfolioStore';
import { supabase } from './lib/supabase';
import { MediaKind, PortfolioItem } from './types/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string | undefined>(undefined);
  const [view, setView] = useState<'portfolio' | 'dashboard'>('portfolio');
  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(false);
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [activeCategory, setActiveCategory] = useState<'all' | MediaKind>('all');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const mainRef = useRef<HTMLDivElement | null>(null);

  const {
    items,
    loading: portfolioLoading,
    error: portfolioError,
    addItem,
    updateItem,
    deleteItem,
    toggleFeatured,
    moveItem,
    importItems,
    resetDefaults,
  } = usePortfolioStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      const authed = Boolean(user);
      setIsAdminAuthed(authed);
      setAdminEmail(user?.email ?? undefined);
      if (window.location.hash === '#dashboard') {
        if (authed) setView('dashboard');
        else setLoginModalOpen(true);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      const authed = Boolean(user);
      setIsAdminAuthed(authed);
      setAdminEmail(user?.email ?? undefined);
      if (!authed) {
        setView('portfolio');
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    window.location.hash = view === 'dashboard' ? 'dashboard' : '';
  }, [view]);

  useEffect(() => {
    if (view !== 'portfolio') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.nab-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, [view, lang]);

  const visiblePortfolio = useMemo(() => {
    return items.filter((item) => {
      if (activeCategory === 'all') return true;
      return item.category === activeCategory;
    });
  }, [items, activeCategory]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND_INFO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleOpenAdmin = () => {
    if (isAdminAuthed) {
      setView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setLoginModalOpen(true);
    }
  };

  const handleLoginSuccess = () => {
    setIsAdminAuthed(true);
    setLoginModalOpen(false);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAdminAuthed(false);
    setView('portfolio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const serviceIcon = (id: string) => {
    switch (id) {
      case 'content':
        return <Sparkles className="w-5 h-5 text-[#D4B98A]" aria-hidden="true" />;
      case 'video':
        return <Clapperboard className="w-5 h-5 text-[#59B7D9]" aria-hidden="true" />;
      case 'design':
        return <PenTool className="w-5 h-5 text-[#E8D5B0]" aria-hidden="true" />;
      default:
        return <Radio className="w-5 h-5 text-[#D4B98A]" aria-hidden="true" />;
    }
  };

  const whyIcon = (id: string) => {
    switch (id) {
      case 'punctuality':
        return <Clock className="w-6 h-6 text-[#D4B98A]" aria-hidden="true" />;
      case 'cinematic':
        return <Award className="w-6 h-6 text-[#59B7D9]" aria-hidden="true" />;
      default:
        return <Target className="w-6 h-6 text-[#E8D5B0]" aria-hidden="true" />;
    }
  };

  return (
    <div
      id="nab-scroll-root"
      ref={mainRef}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#101317] nab-radial-backdrop text-[#F3F4F6] relative overflow-x-hidden"
    >
      {/* 3D WebGL Scroll Motion Backdrop */}
      <CinemaStage3D scrollContainerId="nab-scroll-root" />

      {/* Subtle Dark Vignette Overlay for Readable Contrast */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[1] pointer-events-none bg-[radial-gradient(circle_at_center,transparent_25%,rgba(16,19,23,0.72)_100%)]"
      />

      {/* Sticky Studio Navigation (Public) */}
      <header className="fixed top-4 left-4 right-4 z-40 max-w-7xl mx-auto">
        <nav
          aria-label="Primary Navigation"
          className="nab-glass rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4 shadow-2xl"
        >
          <button
            type="button"
            onClick={() => {
              setView('portfolio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 cursor-pointer text-left shrink-0"
          >
            <img
              src={`${import.meta.env.BASE_URL}nab-logo.png`}
              alt="NAB Production Logo"
              className="h-9 sm:h-10 w-auto object-contain drop-shadow-[0_2px_10px_rgba(212,185,138,0.3)]"
            />
            <div className="hidden sm:block leading-none">
              <span className="font-display text-xl tracking-wider text-white block">
                NAB PRODUCTION
              </span>
              <span className="text-[10px] uppercase tracking-[0.26em] text-[#D4B98A]">
                {lang === 'ar' ? BRAND_INFO.taglineAr : BRAND_INFO.tagline}
              </span>
            </div>
          </button>

          {view === 'portfolio' && (
            <div className="hidden lg:flex items-center gap-6 text-xs uppercase tracking-[0.18em] text-gray-300">
              <a href="#who-we-are" className="hover:text-[#E8D5B0] transition-colors py-2">
                {lang === 'ar' ? 'من نحن' : 'Who We Are'}
              </a>
              <a href="#what-we-do" className="hover:text-[#E8D5B0] transition-colors py-2">
                {lang === 'ar' ? 'خدماتنا' : 'What We Do'}
              </a>
              <a href="#featured-work" className="hover:text-[#E8D5B0] transition-colors py-2">
                {lang === 'ar' ? 'أعمالنا' : 'Featured Work'}
              </a>
              <a href="#why-nab" className="hover:text-[#E8D5B0] transition-colors py-2">
                {lang === 'ar' ? 'لماذا NAB' : 'Why NAB'}
              </a>
              <a href="#contact" className="hover:text-[#E8D5B0] transition-colors py-2">
                {lang === 'ar' ? 'تواصل معنا' : 'Contact'}
              </a>
            </div>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 transition-colors cursor-pointer"
              aria-label="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#59B7D9]" aria-hidden="true" />
              <span>{lang === 'en' ? 'عربي' : 'EN'}</span>
            </button>

            {view === 'dashboard' ? (
              <button
                type="button"
                onClick={() => setView('portfolio')}
                className="nab-btn-gold inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {lang === 'ar' ? 'عرض الموقع' : 'View Website'}
              </button>
            ) : (
              <a
                href="#contact"
                className="nab-btn-gold inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {lang === 'ar' ? 'ابدأ مشروعك' : 'Get in Touch'}
              </a>
            )}
          </div>
        </nav>
      </header>

      {view === 'dashboard' && isAdminAuthed ? (
        <DashboardView
          items={items}
          dbError={portfolioError}
          lang={lang}
          userEmail={adminEmail}
          onAdd={addItem}
          onUpdate={updateItem}
          onDelete={deleteItem}
          onToggleFeatured={toggleFeatured}
          onMove={moveItem}
          onImport={importItems}
          onReset={resetDefaults}
          onPreviewItem={(it) => setSelectedItem(it)}
          onBackToSite={() => setView('portfolio')}
          onLogout={handleLogout}
        />
      ) : (
        <main className="relative z-10">
          {/* HERO SECTION */}
          <section className="min-h-screen flex items-center pt-28 pb-16 px-4 sm:px-8 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-[#D4B98A]/30 text-xs uppercase tracking-[0.24em] text-[#E8D5B0]">
                  <span className="w-2 h-2 rounded-full bg-[#59B7D9] animate-pulse" />
                  {lang === 'ar' ? BRAND_INFO.taglineAr : BRAND_INFO.tagline}
                </div>

                <h1 className="font-display text-6xl sm:text-7xl lg:text-[6.2rem] leading-[0.92] tracking-wide text-white">
                  {lang === 'ar' ? (
                    <>
                      نصنع القصص <span className="nab-gold-gradient">بجودة سينمائية</span>
                    </>
                  ) : (
                    <>
                      WE BRING <span className="nab-gold-gradient">STORIES TO LIFE</span>
                    </>
                  )}
                </h1>

                <p className="text-base sm:text-lg text-gray-300 max-w-2xl leading-relaxed">
                  {lang === 'ar'
                    ? 'إنتاج سينمائي، مونتاج، تصميم بصري، وإعداد برامج إذاعية وإعلامية — كل ذلك برؤية إبداعية متكاملة ترتقي بهويتك البصرية.'
                    : 'Radio broadcasting expertise, cinematic video production, creative design, and social media storytelling engineered for measurable impact.'}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#featured-work"
                    className="nab-btn-gold inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-display text-xl tracking-wider cursor-pointer"
                  >
                    <span>{lang === 'ar' ? 'استكشف الأعمال' : 'EXPLORE PORTFOLIO'}</span>
                    <ArrowDownRight className="w-5 h-5" aria-hidden="true" />
                  </a>

                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold bg-white/5 hover:bg-white/10 text-white border border-white/15 transition-colors cursor-pointer"
                  >
                    <Phone className="w-4 h-4 text-[#D4B98A]" aria-hidden="true" />
                    <span>{lang === 'ar' ? 'تواصل معنا' : 'Contact NAB Production'}</span>
                  </a>
                </div>
              </div>

              {/* 3D Framed Emblem Showcase */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center">
                <div className="nab-glass relative rounded-3xl p-8 sm:p-10 w-full max-w-md flex flex-col items-center justify-center border border-[#D4B98A]/30 shadow-[0_30px_80px_rgba(0,0,0,0.65)]">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-px rounded-3xl bg-gradient-to-br from-[#D4B98A]/20 via-transparent to-[#59B7D9]/20 pointer-events-none"
                  />
                  <img
                    src={`${import.meta.env.BASE_URL}nab-logo.png`}
                    alt="NAB Production Studios Metallic Emblem"
                    className="w-64 sm:w-72 h-auto object-contain drop-shadow-[0_18px_35px_rgba(0,0,0,0.75)] relative z-10"
                  />
                  <div className="mt-6 pt-5 border-t border-white/10 w-full flex items-center justify-between text-[11px] uppercase tracking-[0.22em] text-gray-400">
                    <span>{lang === 'ar' ? 'تصوير وإنتاج' : 'Photo & Video'}</span>
                    <span className="text-[#D4B98A]">NAB Studios</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* WHO WE ARE */}
          <section id="who-we-are" className="py-24 px-4 sm:px-8 max-w-7xl mx-auto">
            <div className="nab-reveal nab-glass rounded-3xl p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-4 space-y-3">
                <span className="text-xs uppercase tracking-[0.28em] text-[#59B7D9] font-semibold">
                  {lang === 'ar' ? '01 / الهوية' : '01 / IDENTITY'}
                </span>
                <h2 className="font-display text-5xl sm:text-6xl tracking-wide text-white leading-none">
                  {lang === 'ar' ? 'من نحن' : 'WHO WE ARE'}
                </h2>
                <div className="w-16 h-1 bg-gradient-to-r from-[#D4B98A] to-[#59B7D9] rounded-full" />
              </div>

              <div className="lg:col-span-8 space-y-6">
                <p className="text-base sm:text-xl text-gray-200 leading-relaxed font-light">
                  {lang === 'ar' ? BRAND_INFO.whoWeAreAr : BRAND_INFO.whoWeAreEn}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10">
                  {[
                    { k: 'Radio & Media', ar: 'إذاعة وإعلام' },
                    { k: 'Video Editing', ar: 'مونتاج سينمائي' },
                    { k: 'Creative Design', ar: 'تصميم إبداعي' },
                    { k: 'Script & Strategy', ar: 'نصوص واستراتيجية' },
                  ].map((badge) => (
                    <div
                      key={badge.k}
                      className="px-3.5 py-3 rounded-xl bg-[#101317]/75 border border-white/10 text-center"
                    >
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#E8D5B0]">
                        {lang === 'ar' ? badge.ar : badge.k}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* WHAT WE DO */}
          <section id="what-we-do" className="py-24 px-4 sm:px-8 max-w-7xl mx-auto">
            <div className="nab-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <span className="text-xs uppercase tracking-[0.28em] text-[#D4B98A] font-semibold">
                  {lang === 'ar' ? '02 / قدرات الإنتاج' : '02 / CAPABILITIES'}
                </span>
                <h2 className="font-display text-5xl sm:text-6xl tracking-wide text-white mt-2">
                  {lang === 'ar' ? 'ماذا نقدم' : 'WHAT WE DO'}
                </h2>
              </div>
              <p className="text-sm text-gray-400 max-w-md">
                {lang === 'ar'
                  ? 'حلول إنتاج متكاملة من الفكرة والسكريبت حتى التصوير والمونتاج والنشر.'
                  : 'End-to-end production pipelines tailored for brands, broadcast programs, and digital campaigns.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SERVICE_PILLARS.map((pillar) => (
                <div
                  key={pillar.id}
                  className="nab-reveal nab-glass rounded-2xl p-7 sm:p-8 hover:border-[#D4B98A]/45 transition-all duration-300 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-11 h-11 rounded-xl bg-[#101317] border border-white/15 flex items-center justify-center">
                        {serviceIcon(pillar.id)}
                      </div>
                      <span className="font-display text-3xl text-white/20">{pillar.number}</span>
                    </div>

                    <h3 className="font-display text-3xl tracking-wide text-white mb-4">
                      {lang === 'ar' ? pillar.titleAr : pillar.titleEn}
                    </h3>

                    <ul className="space-y-3 text-sm text-gray-300 leading-relaxed">
                      {(lang === 'ar' ? pillar.pointsAr : pillar.pointsEn).map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5">
                          <span
                            className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                            style={{ backgroundColor: pillar.accent }}
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FEATURED WORK (CLEAN PUBLIC PORTFOLIO) */}
          <section id="featured-work" className="py-24 px-4 sm:px-8 max-w-7xl mx-auto">
            <div className="nab-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <span className="text-xs uppercase tracking-[0.28em] text-[#59B7D9] font-semibold">
                  {lang === 'ar' ? '03 / معرض الأعمال' : '03 / SELECTED PORTFOLIO'}
                </span>
                <h2 className="font-display text-5xl sm:text-6xl tracking-wide text-white mt-2">
                  {lang === 'ar' ? 'أبرز الأعمال' : 'FEATURED WORK'}
                </h2>
                <p className="text-sm text-gray-300 mt-1 max-w-xl">
                  {lang === 'ar'
                    ? 'استعرض مجموعة من مشاريع الفيديو والتصوير والتصميم البصري والإنتاج الإعلامي.'
                    : 'Explore our curated film reels, photography, visual designs, and broadcast productions.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'video', 'photo', 'design', 'radio'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-[#D4B98A] text-[#101317]'
                        : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10'
                    }`}
                  >
                    {cat === 'all'
                      ? lang === 'ar'
                        ? 'الكل'
                        : 'All'
                      : cat === 'video'
                      ? lang === 'ar'
                        ? 'فيديو'
                        : 'Video'
                      : cat === 'photo'
                      ? lang === 'ar'
                        ? 'تصوير'
                        : 'Photography'
                      : cat === 'design'
                      ? lang === 'ar'
                        ? 'تصميم'
                        : 'Design'
                      : lang === 'ar'
                      ? 'إذاعة وإعلام'
                      : 'Radio & Media'}
                  </button>
                ))}
              </div>
            </div>

            {portfolioLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="nab-glass rounded-2xl overflow-hidden animate-pulse"
                  >
                    <div className="aspect-video bg-white/5" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 w-24 bg-white/10 rounded" />
                      <div className="h-6 w-2/3 bg-white/10 rounded" />
                      <div className="h-3 w-full bg-white/5 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : visiblePortfolio.length === 0 ? (
              <div className="nab-glass rounded-2xl p-12 sm:p-16 text-center border border-[#D4B98A]/20">
                <div className="w-14 h-14 rounded-2xl bg-[#101317] border border-[#D4B98A]/30 flex items-center justify-center mx-auto mb-4 text-[#D4B98A]">
                  <Clapperboard className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-3xl tracking-wide text-white mb-2">
                  {items.length === 0
                    ? lang === 'ar'
                      ? 'المعرض قيد التجهيز'
                      : 'PORTFOLIO SHOWCASE COMING SOON'
                    : lang === 'ar'
                    ? 'لا توجد أعمال ضمن هذا التصنيف حالياً'
                    : 'NO PROJECTS IN THIS CATEGORY YET'}
                </h3>
                <p className="text-sm text-gray-400 max-w-md mx-auto">
                  {items.length === 0
                    ? lang === 'ar'
                      ? 'سيتم نشر أحدث مشاريع التصوير والمونتاج والإنتاج الإبداعي هنا قريباً.'
                      : 'Curated photo, video, and creative production highlights will appear here shortly.'
                    : lang === 'ar'
                    ? 'اختر تصنيفاً آخر لاستعراض بقية الأعمال.'
                    : 'Select another category above to explore available productions.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {visiblePortfolio.map((item) => (
                  <PortfolioCard3D
                    key={item.id}
                    item={item}
                    lang={lang}
                    onOpen={(it) => setSelectedItem(it)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* WHY NAB PRODUCTION */}
          <section id="why-nab" className="py-24 px-4 sm:px-8 max-w-7xl mx-auto">
            <div className="nab-reveal text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs uppercase tracking-[0.28em] text-[#D4B98A] font-semibold">
                {lang === 'ar' ? '04 / الميزة التنافسية' : '04 / THE NAB STANDARD'}
              </span>
              <h2 className="font-display text-5xl sm:text-6xl tracking-wide text-white mt-2">
                {lang === 'ar' ? 'لماذا NAB PRODUCTION؟' : 'WHY NAB PRODUCTION?'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WHY_NAB_PILLARS.map((item) => (
                <div
                  key={item.id}
                  className="nab-reveal nab-glass rounded-2xl p-7 border border-white/10 hover:border-[#D4B98A]/45 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#101317] border border-white/15 flex items-center justify-center mb-5">
                    {whyIcon(item.id)}
                  </div>
                  <h3 className="font-display text-3xl tracking-wide text-[#E8D5B0] mb-3">
                    {lang === 'ar' ? item.titleAr : item.titleEn}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {lang === 'ar' ? item.descAr : item.descEn}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* CONTACT SECTION & DISCREET FOOTER ADMIN BUTTON */}
          <section id="contact" className="py-24 px-4 sm:px-8 max-w-7xl mx-auto">
            <div className="nab-reveal nab-glass rounded-3xl p-8 sm:p-12 lg:p-16 border border-[#D4B98A]/30 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
              <div className="space-y-4 max-w-xl">
                <span className="text-xs uppercase tracking-[0.28em] text-[#59B7D9] font-semibold">
                  {lang === 'ar' ? '05 / ابدأ مشروعك' : '05 / LET’S CREATE'}
                </span>
                <h2 className="font-display text-5xl sm:text-6xl tracking-wide text-white leading-none">
                  {lang === 'ar' ? 'تواصل معنا الآن' : 'CONTACT US ON'}
                </h2>
                <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                  {lang === 'ar'
                    ? 'جاهزون لتحويل فكرتك إلى حملة أو فيديو أو إنتاج إعلامي يترك أثراً حقيقياً.'
                    : 'Ready to craft your next commercial, social reel campaign, or media production? Reach out directly.'}
                </p>
              </div>

              <div className="w-full lg:w-auto flex flex-col sm:flex-row lg:flex-col gap-4">
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`tel:${BRAND_INFO.phone}`}
                    className="nab-btn-gold inline-flex items-center gap-3 px-6 py-4 rounded-xl font-semibold text-sm cursor-pointer"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span dir="ltr">{BRAND_INFO.phoneDisplay}</span>
                  </a>

                  <a
                    href="https://wa.me/962797806899"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-5 py-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${BRAND_INFO.email}`}
                    className="flex-1 inline-flex items-center gap-3 px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/15 text-sm transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#D4B98A] shrink-0" aria-hidden="true" />
                    <span className="truncate">{BRAND_INFO.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="p-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-200 border border-white/15 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <footer className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
              <div className="flex items-center gap-3">
                <img src={`${import.meta.env.BASE_URL}nab-logo.png`} alt="NAB Production" className="h-6 w-auto" />
                <span>© {new Date().getFullYear()} NAB Production — Creative Production</span>
              </div>

              <button
                type="button"
                onClick={handleOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] text-gray-500 hover:text-[#E8D5B0] hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors cursor-pointer"
              >
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>{lang === 'ar' ? 'إدارة الموقع' : 'Admin'}</span>
              </button>
            </footer>
          </section>
        </main>
      )}

      {/* Embedded Interactive Lightbox Viewer */}
      <EmbedViewerModal
        item={selectedItem}
        lang={lang}
        onClose={() => setSelectedItem(null)}
      />

      {/* Email + Password Admin Gate */}
      <AdminLoginModal
        isOpen={loginModalOpen}
        lang={lang}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
}

export default App;
