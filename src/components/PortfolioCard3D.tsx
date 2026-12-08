import { useRef, useState } from 'react';
import { Play, Image as ImageIcon, Clapperboard, PenTool, Radio } from 'lucide-react';
import { MediaKind, PortfolioItem } from '../types/portfolio';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';

interface PortfolioCard3DProps {
  item: PortfolioItem;
  lang: 'en' | 'ar';
  onOpen: (item: PortfolioItem) => void;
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

export function PortfolioCard3D({ item, lang, onOpen }: PortfolioCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const resolvedThumb = useResolvedMediaUrl(item.thumbnailUrl);
  const resolvedVideo = useResolvedMediaUrl(
    item.platform === 'video-file' ? item.embedUrl : undefined
  );

  const title = lang === 'ar' && item.titleAr ? item.titleAr : item.title;
  const desc = lang === 'ar' && item.descriptionAr ? item.descriptionAr : item.description;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 8 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition:
          tilt.rx === 0 && tilt.ry === 0
            ? 'transform 0.45s cubic-bezier(0.22,1,0.36,1)'
            : 'none',
      }}
      className="group nab-glass rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#D4B98A]/45 transition-colors"
    >
      {/* Visual / Media Area */}
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="relative w-full aspect-video bg-[#0B0D10] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4B98A]"
        aria-label={`${lang === 'ar' ? 'عرض العمل:' : 'View project:'} ${title}`}
      >
        {resolvedThumb ? (
          <img
            src={resolvedThumb}
            alt={title}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500"
          />
        ) : resolvedVideo ? (
          <video
            src={resolvedVideo}
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500"
          />
        ) : (
          <div className="w-full h-full relative flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_70%_25%,rgba(212,185,138,0.16),transparent_55%),radial-gradient(circle_at_25%_75%,rgba(89,183,217,0.12),transparent_50%),linear-gradient(135deg,#101317_0%,#181D24_100%)]">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 bg-[#101317]/80 border border-[#D4B98A]/35 text-[#E8D5B0] shadow-lg">
              <CategoryIcon category={item.category} />
            </div>
            <span className="text-xs uppercase tracking-[0.22em] text-gray-300">
              {getCategoryLabel(item.category, lang)}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#101317] via-transparent to-black/30 opacity-80 group-hover:opacity-65 transition-opacity" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md bg-[#101317]/80 text-[#E8D5B0] border border-[#D4B98A]/30">
            <CategoryIcon category={item.category} />
            {getCategoryLabel(item.category, lang)}
          </span>

          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#101317]/80 text-gray-200 border border-white/10">
            {item.year}
          </span>
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="w-13 h-13 rounded-full bg-[#101317]/85 border border-[#D4B98A]/60 text-[#E8D5B0] flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:bg-[#D4B98A] group-hover:text-[#101317] transition-all duration-300">
            {item.category === 'photo' || item.category === 'design' ? (
              <ImageIcon className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Play className="w-5 h-5 translate-x-0.5" aria-hidden="true" />
            )}
          </span>
        </div>
      </button>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#D4B98A] mb-1.5">
            <span className="uppercase tracking-[0.16em] truncate">{item.client}</span>
          </div>
          <h3 className="text-2xl font-display tracking-wide text-white leading-tight mb-2">
            {title}
          </h3>
          <p className="text-sm text-gray-300/90 line-clamp-2 leading-relaxed">{desc}</p>
        </div>

        <div className="pt-3 border-t border-white/10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onOpen(item)}
            className="text-xs font-semibold uppercase tracking-wider text-[#E8D5B0] hover:text-white transition-colors cursor-pointer py-1"
          >
            {lang === 'ar' ? 'استعراض العمل ←' : 'View Project →'}
          </button>

          {item.tags.length > 0 && (
            <span className="text-[11px] text-gray-400 truncate max-w-[160px]">
              {item.tags[0]}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
