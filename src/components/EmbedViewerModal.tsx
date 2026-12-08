import { useEffect } from 'react';
import { X, Clapperboard, Image as ImageIcon, PenTool, Radio } from 'lucide-react';
import { MediaKind, PortfolioItem } from '../types/portfolio';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import { driveImageUrl, extractDriveId } from '../utils/embedParser';

interface EmbedViewerModalProps {
  item: PortfolioItem | null;
  lang: 'en' | 'ar';
  onClose: () => void;
}

function getCategoryLabel(category: MediaKind, lang: 'en' | 'ar'): string {
  switch (category) {
    case 'video':
      return lang === 'ar' ? 'إنتاج فيديو' : 'Video Production';
    case 'photo':
      return lang === 'ar' ? 'تصوير فوتوغرافي' : 'Photography';
    case 'design':
      return lang === 'ar' ? 'تصميم بصري' : 'Visual Design';
    case 'radio':
      return lang === 'ar' ? 'إذاعة وإعلام' : 'Radio & Media';
  }
}

function CategoryIcon({ category }: { category: MediaKind }) {
  switch (category) {
    case 'video':
      return <Clapperboard className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'photo':
      return <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'design':
      return <PenTool className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'radio':
      return <Radio className="w-3.5 h-3.5" aria-hidden="true" />;
  }
}

export function EmbedViewerModal({ item, lang, onClose }: EmbedViewerModalProps) {
  const resolvedMedia = useResolvedMediaUrl(item?.embedUrl || item?.sourceUrl);
  const resolvedThumb = useResolvedMediaUrl(item?.thumbnailUrl);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [item, onClose]);

  if (!item) return null;

  const driveId = item.platform === 'gdrive' ? extractDriveId(item.embedUrl) : null;
  const drivePhoto =
    driveId && (item.category === 'photo' || item.category === 'design')
      ? driveImageUrl(driveId, 2400)
      : '';

  const isVertical = item.aspectRatio === '9/16' || item.aspectRatio === '4/5';
  const title = lang === 'ar' && item.titleAr ? item.titleAr : item.title;
  const desc = lang === 'ar' && item.descriptionAr ? item.descriptionAr : item.description;

  const aspectClass =
    item.aspectRatio === '9/16'
      ? 'aspect-[9/16] max-h-[74vh] w-auto mx-auto'
      : item.aspectRatio === '4/5'
      ? 'aspect-[4/5] max-h-[74vh] w-auto mx-auto'
      : item.aspectRatio === '1/1'
      ? 'aspect-square max-h-[72vh] w-auto mx-auto'
      : 'aspect-video w-full';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="nab-glass relative w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl border border-[#D4B98A]/25"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10 bg-[#101317]/80">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shrink-0 bg-[#D4B98A]/15 text-[#E8D5B0] border border-[#D4B98A]/35">
              <CategoryIcon category={item.category} />
              {getCategoryLabel(item.category, lang)}
            </span>
            <h3 className="text-lg sm:text-xl font-display tracking-wide text-white truncate">
              {title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close viewer'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#0D1014]">
          <div className="lg:col-span-8 p-4 sm:p-6 flex items-center justify-center bg-[#080A0D]">
            {drivePhoto ? (
              <img
                src={drivePhoto}
                alt={title}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain border border-white/10"
              />
            ) : item.platform === 'image' ? (
              (resolvedMedia || resolvedThumb) ? (
                <img
                  src={resolvedMedia || resolvedThumb}
                  alt={title}
                  className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain border border-white/10"
                />
              ) : null
            ) : item.platform === 'video-file' ? (
              <div
                className={`${aspectClass} ${
                  isVertical ? 'min-w-[280px] sm:min-w-[340px]' : ''
                } relative rounded-xl overflow-hidden bg-black border border-white/10 shadow-inner flex items-center justify-center`}
              >
                {resolvedMedia && (
                  <video
                    src={resolvedMedia}
                    poster={resolvedThumb || undefined}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
            ) : (
              <div
                className={`${aspectClass} ${
                  isVertical ? 'min-w-[280px] sm:min-w-[340px]' : ''
                } relative rounded-xl overflow-hidden bg-[#101317] border border-white/10 shadow-inner`}
              >
                {resolvedMedia && (
                  <iframe
                    src={resolvedMedia}
                    title={title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                    allowFullScreen
                    loading="lazy"
                  />
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 p-6 flex flex-col justify-between border-t lg:border-t-0 lg:border-s border-white/10">
            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#D4B98A] mb-1">
                  {lang === 'ar' ? 'العميل / المشروع' : 'Client / Project'}
                </p>
                <p className="text-base font-medium text-white">{item.client || 'NAB Production'}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#D4B98A] mb-1">
                  {lang === 'ar' ? 'نبذة عن العمل' : 'About This Work'}
                </p>
                <p className="text-sm text-gray-300 leading-relaxed">{desc}</p>
              </div>

              {item.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 text-xs rounded-md bg-white/5 border border-white/10 text-gray-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
              <span>NAB Production</span>
              <span>{item.year}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
