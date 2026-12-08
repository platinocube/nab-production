import { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Star,
  ArrowUp,
  ArrowDown,
  Download,
  Upload,
  RotateCcw,
  Eye,
  Link2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ImagePlus,
  Film,
  LogOut,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { AspectMode, MediaKind, PortfolioItem } from '../types/portfolio';
import { parseEmbedUrl, PLATFORM_META } from '../utils/embedParser';
import { supabase, uploadPortfolioMedia } from '../lib/supabase';

interface DashboardViewProps {
  items: PortfolioItem[];
  dbError: string | null;
  lang: 'en' | 'ar';
  userEmail?: string;
  onAdd: (item: Omit<PortfolioItem, 'id' | 'createdAt'>) => Promise<unknown>;
  onUpdate: (id: string, patch: Partial<PortfolioItem>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onToggleFeatured: (id: string) => Promise<void>;
  onMove: (id: string, direction: 'up' | 'down') => Promise<void>;
  onImport: (items: PortfolioItem[]) => Promise<void>;
  onReset: () => Promise<void>;
  onPreviewItem: (item: PortfolioItem) => void;
  onBackToSite: () => void;
  onLogout: () => void;
}

interface FormState {
  uploadMode: 'upload' | 'link';
  sourceUrl: string;
  uploadedMediaUrl: string;
  uploadedKind: 'image' | 'video-file' | null;
  title: string;
  titleAr: string;
  client: string;
  category: MediaKind;
  aspectRatio: AspectMode;
  thumbnailUrl: string;
  description: string;
  descriptionAr: string;
  year: string;
  tagsText: string;
  featured: boolean;
}

const EMPTY_FORM: FormState = {
  uploadMode: 'upload',
  sourceUrl: '',
  uploadedMediaUrl: '',
  uploadedKind: null,
  title: '',
  titleAr: '',
  client: '',
  category: 'video',
  aspectRatio: '16/9',
  thumbnailUrl: '',
  description: '',
  descriptionAr: '',
  year: '2026',
  tagsText: '',
  featured: true,
};

function DashboardThumb({ item }: { item: PortfolioItem }) {
  if (item.thumbnailUrl) {
    return <img src={item.thumbnailUrl} alt={item.title} className="w-full h-full object-cover" />;
  }
  if (item.platform === 'video-file' && item.embedUrl) {
    return (
      <video src={item.embedUrl} muted playsInline className="w-full h-full object-cover" />
    );
  }
  return (
    <span className="text-[11px] font-semibold uppercase text-[#D4B98A]">{item.category}</span>
  );
}

export function DashboardView({
  items,
  dbError,
  lang,
  userEmail,
  onAdd,
  onUpdate,
  onDelete,
  onToggleFeatured,
  onMove,
  onImport,
  onReset,
  onPreviewItem,
  onBackToSite,
  onLogout,
}: DashboardViewProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<'all' | MediaKind>('all');
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const parsedLink = useMemo(() => {
    if (form.uploadMode !== 'link' || !form.sourceUrl.trim()) return null;
    return parseEmbedUrl(form.sourceUrl);
  }, [form.uploadMode, form.sourceUrl]);

  const handleUrlChange = (val: string) => {
    const nextParsed = val.trim() ? parseEmbedUrl(val) : null;
    setForm((prev) => ({
      ...prev,
      sourceUrl: val,
      aspectRatio: nextParsed ? nextParsed.suggestedAspect : prev.aspectRatio,
      thumbnailUrl:
        prev.thumbnailUrl || (nextParsed?.thumbnailUrl ? nextParsed.thumbnailUrl : ''),
      category:
        nextParsed?.platform === 'image'
          ? 'photo'
          : nextParsed?.platform === 'canva'
          ? 'design'
          : prev.category,
    }));
  };

  const handleMediaFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setStatusMessage(null);
    try {
      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');
      if (!isVideo && !isImage) {
        setStatusMessage({
          type: 'err',
          text:
            lang === 'ar'
              ? 'يرجى اختيار ملف صورة أو فيديو صالح.'
              : 'Please select a valid image or video file.',
        });
        return;
      }

      const publicUrl = await uploadPortfolioMedia(file, isVideo ? 'videos' : 'photos');

      setForm((prev) => ({
        ...prev,
        uploadMode: 'upload',
        uploadedMediaUrl: publicUrl,
        uploadedKind: isVideo ? 'video-file' : 'image',
        category: isVideo ? 'video' : 'photo',
        thumbnailUrl: isImage ? publicUrl : prev.thumbnailUrl,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
      }));
      setStatusMessage({
        type: 'ok',
        text:
          lang === 'ar'
            ? `تم رفع "${file.name}" إلى السحابة بنجاح.`
            : `Uploaded "${file.name}" to cloud storage.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : lang === 'ar'
            ? 'تعذر رفع الملف إلى السحابة.'
            : 'Cloud upload failed. Make sure the SQL setup was executed in Supabase.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const publicUrl = await uploadPortfolioMedia(file, 'covers');
      setForm((prev) => ({ ...prev, thumbnailUrl: publicUrl }));
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Cover upload failed.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setStatusMessage({
        type: 'err',
        text: lang === 'ar' ? 'يرجى إدخال عنوان العمل.' : 'Please provide a project title.',
      });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    try {
      if (form.uploadMode === 'upload') {
        if (!form.uploadedMediaUrl) {
          setStatusMessage({
            type: 'err',
            text:
              lang === 'ar'
                ? 'يرجى رفع صورة أو فيديو أولاً (أو التبديل إلى خيار الرابط).'
                : 'Please upload a photo or video first (or switch to Link mode).',
          });
          setIsSaving(false);
          return;
        }

        const kind = form.uploadedKind || (form.category === 'photo' ? 'image' : 'video-file');
        const payload: Omit<PortfolioItem, 'id' | 'createdAt'> = {
          title: form.title.trim(),
          titleAr: form.titleAr.trim() || undefined,
          client: form.client.trim() || 'NAB Production',
          category: form.category,
          platform: kind,
          sourceUrl: form.uploadedMediaUrl,
          embedUrl: form.uploadedMediaUrl,
          thumbnailUrl: form.thumbnailUrl || (kind === 'image' ? form.uploadedMediaUrl : ''),
          aspectRatio: form.aspectRatio,
          description:
            form.description.trim() || 'Creative production showcase by NAB Production.',
          descriptionAr: form.descriptionAr.trim() || undefined,
          featured: form.featured,
          year: form.year.trim() || '2026',
          tags: form.tagsText
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        };

        if (editingId) {
          await onUpdate(editingId, payload);
          setEditingId(null);
        } else {
          await onAdd(payload);
        }
        setForm(EMPTY_FORM);
        setStatusMessage({
          type: 'ok',
          text:
            lang === 'ar'
              ? 'تم نشر العمل وحفظه لجميع الزوار.'
              : 'Published live to your cloud portfolio!',
        });
        return;
      }

      if (!form.sourceUrl.trim()) {
        setStatusMessage({
          type: 'err',
          text:
            lang === 'ar'
              ? 'يرجى إدخال رابط الفيديو أو التصميم.'
              : 'Please enter a media or design URL.',
        });
        setIsSaving(false);
        return;
      }

      const embedInfo = parseEmbedUrl(form.sourceUrl);
      const payload: Omit<PortfolioItem, 'id' | 'createdAt'> = {
        title: form.title.trim(),
        titleAr: form.titleAr.trim() || undefined,
        client: form.client.trim() || 'NAB Production',
        category: form.category,
        platform: embedInfo.platform,
        sourceUrl: form.sourceUrl.trim(),
        embedUrl: embedInfo.embedUrl,
        thumbnailUrl: form.thumbnailUrl.trim() || embedInfo.thumbnailUrl,
        aspectRatio: form.aspectRatio,
        description:
          form.description.trim() || 'Creative production showcase by NAB Production.',
        descriptionAr: form.descriptionAr.trim() || undefined,
        featured: form.featured,
        year: form.year.trim() || '2026',
        tags: form.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await onUpdate(editingId, payload);
        setEditingId(null);
      } else {
        await onAdd(payload);
      }
      setForm(EMPTY_FORM);
      setStatusMessage({
        type: 'ok',
        text:
          lang === 'ar'
            ? 'تم حفظ العمل ونشره للجميع.'
            : 'Saved and published live for all visitors!',
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save portfolio item.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const startEdit = (item: PortfolioItem) => {
    const isUpload =
      item.platform === 'video-file' ||
      (item.platform === 'image' && item.sourceUrl.includes('/portfolio-media/'));
    setEditingId(item.id);
    setForm({
      uploadMode: isUpload ? 'upload' : 'link',
      sourceUrl: isUpload ? '' : item.sourceUrl,
      uploadedMediaUrl: isUpload ? item.sourceUrl : '',
      uploadedKind: item.platform === 'video-file' ? 'video-file' : 'image',
      title: item.title,
      titleAr: item.titleAr || '',
      client: item.client,
      category: item.category,
      aspectRatio: item.aspectRatio,
      thumbnailUrl: item.thumbnailUrl,
      description: item.description,
      descriptionAr: item.descriptionAr || '',
      year: item.year,
      tagsText: item.tags.join(', '),
      featured: item.featured,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setStatusMessage({
        type: 'err',
        text:
          lang === 'ar'
            ? 'يجب أن تكون كلمة المرور 6 أحرف على الأقل.'
            : 'Password must be at least 6 characters.',
      });
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setStatusMessage({ type: 'err', text: error.message });
      return;
    }
    setNewPassword('');
    setShowSecurity(false);
    setStatusMessage({
      type: 'ok',
      text: lang === 'ar' ? 'تم تحديث كلمة المرور بنجاح.' : 'Password updated successfully.',
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nab-production-portfolio-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsedJson = JSON.parse(String(reader.result));
        if (Array.isArray(parsedJson)) {
          await onImport(parsedJson);
          setStatusMessage({
            type: 'ok',
            text: lang === 'ar' ? 'تم استيراد ملف الأعمال بنجاح.' : 'Portfolio backup imported.',
          });
        }
      } catch (err) {
        setStatusMessage({
          type: 'err',
          text:
            err instanceof Error
              ? err.message
              : lang === 'ar'
              ? 'ملف JSON غير صالح.'
              : 'Invalid JSON backup file.',
        });
      }
    };
    reader.readAsText(file);
  };

  const filteredItems = items.filter((it) =>
    filterCategory === 'all' ? true : it.category === filterCategory
  );

  return (
    <section
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="relative z-10 min-h-screen pt-28 pb-24 px-4 sm:px-8 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-white/10">
        <div>
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#D4B98A] hover:text-white mb-4 cursor-pointer py-1"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {lang === 'ar' ? 'العودة إلى الموقع العام' : 'Back to Public Website'}
          </button>
          <h1 className="text-4xl sm:text-5xl font-display tracking-wide text-white">
            {lang === 'ar' ? 'لوحة تحكم الإدارة' : 'ADMIN DASHBOARD'}
          </h1>
          <p className="text-sm text-gray-300 mt-1 max-w-2xl">
            {lang === 'ar'
              ? 'ارفع صورك وفيديوهاتك أو أضف أعمالك ليتم حفظها سحابياً وظهورها لجميع زوار الموقع.'
              : 'Upload photos and videos or attach links—everything saves to the cloud and appears live for all visitors.'}
            {userEmail ? ` (${userEmail})` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSecurity((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#59B7D9]" aria-hidden="true" />
            {lang === 'ar' ? 'تغيير كلمة المرور' : 'Password'}
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#D4B98A]" aria-hidden="true" />
            {lang === 'ar' ? 'نسخة احتياطية' : 'Export'}
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 cursor-pointer">
            <Upload className="w-4 h-4 text-[#59B7D9]" aria-hidden="true" />
            {lang === 'ar' ? 'استيراد' : 'Import'}
            <input type="file" accept="application/json" onChange={handleImportJson} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={() => onReset().catch((err) => setStatusMessage({ type: 'err', text: String(err) }))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-red-500/15 text-gray-300 hover:text-red-300 border border-white/10 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {lang === 'ar' ? 'مسح الكل' : 'Clear All'}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-red-500/15 hover:bg-red-500/25 text-red-200 border border-red-500/30 cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            {lang === 'ar' ? 'خروج' : 'Sign Out'}
          </button>
        </div>
      </div>

      {dbError && (
        <div
          role="alert"
          className="mb-8 px-4 py-3.5 rounded-xl border bg-amber-500/10 border-amber-500/35 text-amber-200 text-sm flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {lang === 'ar'
                ? 'مطلوب تشغيل كود SQL في Supabase لإنشاء جدول الأعمال:'
                : 'Supabase setup required:'}
            </p>
            <p className="text-xs opacity-90 mt-0.5">{dbError}</p>
          </div>
        </div>
      )}

      {showSecurity && (
        <form
          onSubmit={handleUpdatePassword}
          className="mb-8 nab-glass rounded-2xl p-5 border border-[#59B7D9]/30 flex flex-col sm:flex-row gap-4 items-end"
        >
          <div className="flex-1 w-full">
            <label htmlFor="admin-new-pass" className="block text-xs font-semibold text-gray-300 mb-1.5">
              {lang === 'ar' ? 'كلمة المرور الجديدة (6 أحرف على الأقل)' : 'New Password (min 6 characters)'}
            </label>
            <input
              id="admin-new-pass"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 rounded-xl bg-[#0B0E12] border border-white/15 text-sm text-white"
              required
            />
          </div>
          <button
            type="submit"
            className="nab-btn-gold py-2.5 px-6 rounded-xl text-xs font-semibold uppercase tracking-wider cursor-pointer shrink-0"
          >
            {lang === 'ar' ? 'تحديث كلمة المرور' : 'Update Password'}
          </button>
        </form>
      )}

      {statusMessage && (
        <div
          role="status"
          className={`mb-8 px-4 py-3.5 rounded-xl border flex items-center gap-3 text-sm ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
              : 'bg-red-500/10 border-red-500/30 text-red-200'
          }`}
        >
          {statusMessage.type === 'ok' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 nab-glass rounded-2xl p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-2xl font-display tracking-wide text-[#E8D5B0]">
              {editingId
                ? lang === 'ar'
                  ? 'تعديل العمل'
                  : 'EDIT WORK'
                : lang === 'ar'
                ? 'إضافة عمل جديد للمعرض'
                : 'ADD NEW WORK'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="text-xs text-gray-400 hover:text-white underline cursor-pointer"
              >
                {lang === 'ar' ? 'إلغاء التعديل' : 'Cancel Edit'}
              </button>
            )}
          </div>

          {/* Mode Selector */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#0B0E12] border border-white/10">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, uploadMode: 'upload' }))}
              className={`py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                form.uploadMode === 'upload'
                  ? 'bg-[#D4B98A] text-[#101317]'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <Film className="w-4 h-4" aria-hidden="true" />
              {lang === 'ar' ? 'رفع صورة أو فيديو' : 'Upload Photo / Video'}
            </button>
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, uploadMode: 'link' }))}
              className={`py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                form.uploadMode === 'link'
                  ? 'bg-[#D4B98A] text-[#101317]'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <Link2 className="w-4 h-4" aria-hidden="true" />
              {lang === 'ar' ? 'إضافة عبر رابط' : 'Attach Link (YT / IG / Canva / FB)'}
            </button>
          </div>

          {form.uploadMode === 'upload' ? (
            <div>
              <label className="flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-[#D4B98A]/40 bg-[#0B0E12]/80 hover:border-[#D4B98A] transition-colors cursor-pointer text-center">
                {isUploading ? (
                  <Loader2 className="w-7 h-7 text-[#D4B98A] mb-2 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="w-7 h-7 text-[#D4B98A] mb-2" aria-hidden="true" />
                )}
                <span className="text-sm font-medium text-white">
                  {isUploading
                    ? lang === 'ar'
                      ? 'جاري الرفع إلى السحابة...'
                      : 'Uploading to cloud...'
                    : lang === 'ar'
                    ? 'اختر صورة أو فيديو من جهازك'
                    : 'Choose a Photo or Video from your computer'}
                </span>
                <span className="text-xs text-gray-400 mt-1">
                  MP4, MOV, WebM, JPG, PNG, WebP
                </span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleMediaFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
          ) : (
            <div>
              <label
                htmlFor="embed-source-url"
                className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2"
              >
                {lang === 'ar'
                  ? 'رابط العمل (YouTube / Instagram / Canva / Facebook / Google Drive / Photo)'
                  : 'Media / Design Link (YouTube, Instagram, Canva, Facebook, Vimeo, Google Drive)'}
              </label>
              <div className="relative">
                <Link2 className="w-4 h-4 text-[#D4B98A] absolute top-3.5 left-3.5" aria-hidden="true" />
                <input
                  id="embed-source-url"
                  type="url"
                  value={form.sourceUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white placeholder:text-gray-500"
                />
              </div>
              {parsedLink && (
                <p className="mt-1.5 text-xs text-[#59B7D9]">
                  {lang === 'ar' ? 'المصدر:' : 'Detected:'}{' '}
                  {PLATFORM_META[parsedLink.platform].label}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-title" className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
                {lang === 'ar' ? 'عنوان العمل (EN) *' : 'Project Title *'}
              </label>
              <input
                id="project-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Brand Commercial Promo"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="project-title-ar" className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
                {lang === 'ar' ? 'عنوان العمل (عربي)' : 'Arabic Title (Optional)'}
              </label>
              <input
                id="project-title-ar"
                type="text"
                dir="rtl"
                value={form.titleAr}
                onChange={(e) => setForm((p) => ({ ...p, titleAr: e.target.value }))}
                placeholder="مثال: إعلان تجاري سينمائي"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="project-client" className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
                {lang === 'ar' ? 'العميل / الجهة' : 'Client'}
              </label>
              <input
                id="project-client"
                type="text"
                value={form.client}
                onChange={(e) => setForm((p) => ({ ...p, client: e.target.value }))}
                placeholder="Client Name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="project-category" className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
                {lang === 'ar' ? 'التصنيف' : 'Category'}
              </label>
              <select
                id="project-category"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as MediaKind }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white"
              >
                <option value="video">Video Production</option>
                <option value="photo">Photography</option>
                <option value="design">Visual Design</option>
                <option value="radio">Radio & Media</option>
              </select>
            </div>

            <div>
              <label htmlFor="project-aspect" className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
                {lang === 'ar' ? 'الأبعاد' : 'Aspect Ratio'}
              </label>
              <select
                id="project-aspect"
                value={form.aspectRatio}
                onChange={(e) =>
                  setForm((p) => ({ ...p, aspectRatio: e.target.value as AspectMode }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white"
              >
                <option value="16/9">16:9 Widescreen</option>
                <option value="9/16">9:16 Vertical / Reels</option>
                <option value="4/5">4:5 Portrait</option>
                <option value="1/1">1:1 Square</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="project-thumb" className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
              {lang === 'ar' ? 'صورة الغلاف (اختياري للفيديو)' : 'Cover Thumbnail (Optional)'}
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="project-thumb"
                type="text"
                value={form.thumbnailUrl}
                onChange={(e) => setForm((p) => ({ ...p, thumbnailUrl: e.target.value }))}
                placeholder="https://... or upload cover photo"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-[#E8D5B0] border border-[#D4B98A]/30 cursor-pointer shrink-0">
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
                {lang === 'ar' ? 'رفع غلاف' : 'Upload Cover'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverImageUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-desc" className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
                {lang === 'ar' ? 'وصف العمل' : 'Description'}
              </label>
              <textarea
                id="project-desc"
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Brief details about this project..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white resize-none"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="project-tags" className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-2">
                  {lang === 'ar' ? 'الوسوم' : 'Tags (comma separated)'}
                </label>
                <input
                  id="project-tags"
                  type="text"
                  value={form.tagsText}
                  onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                  placeholder="Commercial, Color Grading, Promo"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E12] border border-white/15 focus:border-[#D4B98A] focus:outline-none text-sm text-white"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2.5 text-sm text-gray-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                    className="w-4 h-4 accent-[#D4B98A]"
                  />
                  {lang === 'ar' ? 'عرض في الأعمال المميزة' : 'Featured Work'}
                </label>

                <input
                  type="text"
                  aria-label="Year"
                  value={form.year}
                  onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                  className="w-20 px-3 py-1.5 rounded-lg bg-[#0B0E12] border border-white/15 text-xs text-center text-white"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isUploading || isSaving}
            className="nab-btn-gold w-full py-3.5 rounded-xl font-display text-xl tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="w-5 h-5" aria-hidden="true" />
            )}
            {editingId
              ? lang === 'ar'
                ? 'حفظ التعديلات'
                : 'SAVE CHANGES'
              : lang === 'ar'
              ? 'نشر في المعرض'
              : 'PUBLISH TO PORTFOLIO'}
          </button>
        </form>

        {/* Preview Panel */}
        <div className="lg:col-span-5 nab-glass rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <h2 className="text-2xl font-display tracking-wide text-white">
                {lang === 'ar' ? 'معاينة المحتوى' : 'PREVIEW'}
              </h2>
            </div>

            {form.uploadMode === 'upload' ? (
              form.uploadedMediaUrl ? (
                form.uploadedKind === 'video-file' ? (
                  <div className="aspect-video rounded-xl overflow-hidden bg-black border border-white/10">
                    <video
                      src={form.uploadedMediaUrl}
                      poster={form.thumbnailUrl || undefined}
                      controls
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="aspect-video rounded-xl overflow-hidden bg-[#0B0E12] border border-white/10">
                    <img
                      src={form.uploadedMediaUrl}
                      alt="Uploaded preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                )
              ) : (
                <div className="aspect-video rounded-xl border border-dashed border-white/15 bg-[#0B0E12]/70 flex flex-col items-center justify-center p-6 text-center">
                  <Film className="w-8 h-8 text-[#D4B98A]/60 mb-3" aria-hidden="true" />
                  <p className="text-sm text-gray-300">
                    {lang === 'ar'
                      ? 'ستظهر معاينة الصورة أو الفيديو المرفوع هنا مباشرة.'
                      : 'Your uploaded photo or video preview will appear right here.'}
                  </p>
                </div>
              )
            ) : !parsedLink ? (
              <div className="aspect-video rounded-xl border border-dashed border-white/15 bg-[#0B0E12]/70 flex flex-col items-center justify-center p-6 text-center">
                <Link2 className="w-8 h-8 text-[#D4B98A]/60 mb-3" aria-hidden="true" />
                <p className="text-sm text-gray-300">
                  {lang === 'ar'
                    ? 'أدخل رابط الفيديو أو التصميم لمعاينته قبل النشر.'
                    : 'Paste a media or design URL to preview it before publishing.'}
                </p>
              </div>
            ) : parsedLink.platform === 'image' ? (
              <div className="aspect-video rounded-xl overflow-hidden bg-[#0B0E12] border border-white/10">
                <img
                  src={parsedLink.embedUrl}
                  alt="Preview"
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="aspect-video rounded-xl overflow-hidden bg-[#0B0E12] border border-white/10">
                <iframe
                  src={parsedLink.embedUrl}
                  title="Preview"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                  allowFullScreen
                />
              </div>
            )}
          </div>

          <div className="mt-5 p-4 rounded-xl bg-[#0B0E12]/90 border border-white/10 text-xs text-gray-300 space-y-1.5">
            <p className="font-semibold text-[#E8D5B0]">
              {lang === 'ar' ? 'حفظ سحابي فوري:' : 'Live Cloud Sync:'}
            </p>
            <p>
              {lang === 'ar'
                ? 'كل عمل يتم إضافته هنا يُحفظ في قاعدة البيانات السحابية ويظهر لجميع الزوار دون الحاجة لإعادة رفع الموقع.'
                : 'Every item published here saves directly to Supabase and appears live for all visitors without redeploying.'}
            </p>
          </div>
        </div>
      </div>

      {/* Existing Items */}
      <div className="nab-glass rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-white/10">
          <h2 className="text-2xl font-display tracking-wide text-white">
            {lang === 'ar'
              ? `مكتبة الأعمال (${filteredItems.length})`
              : `PORTFOLIO ITEMS (${filteredItems.length})`}
          </h2>

          <div className="flex flex-wrap gap-2">
            {(['all', 'video', 'photo', 'design', 'radio'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                  filterCategory === cat
                    ? 'bg-[#D4B98A] text-[#101317]'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <div className="p-10 rounded-xl bg-[#0D1014] border border-dashed border-white/15 text-center text-sm text-gray-400">
              {lang === 'ar'
                ? 'لا توجد أعمال مضافة بعد. استخدم النموذج أعلاه لرفع الصور أو الفيديوهات.'
                : 'No portfolio items yet. Use the form above to upload your first photo, video, or project.'}
            </div>
          ) : (
            filteredItems.map((item, index) => (
              <div
                key={item.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-[#0D1014] border border-white/10 hover:border-[#D4B98A]/35 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-24 h-14 rounded-lg overflow-hidden bg-[#161A20] border border-white/10 shrink-0 flex items-center justify-center">
                    <DashboardThumb item={item} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-[#D4B98A]/15 text-[#E8D5B0] border border-[#D4B98A]/30">
                        {item.category}
                      </span>
                      <span className="text-xs text-gray-400 truncate">{item.client}</span>
                    </div>
                    <p className="text-base font-medium text-white truncate">{item.title}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPreviewItem(item)}
                    title={lang === 'ar' ? 'معاينة' : 'Preview'}
                    className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFeatured(item.id)}
                    title={lang === 'ar' ? 'تمييز' : 'Featured'}
                    className={`p-2.5 rounded-lg cursor-pointer ${
                      item.featured
                        ? 'bg-[#D4B98A]/20 text-[#E8D5B0]'
                        : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    <Star className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMove(item.id, 'up')}
                    disabled={index === 0}
                    title="Move Up"
                    className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMove(item.id, 'down')}
                    disabled={index === filteredItems.length - 1}
                    title="Move Down"
                    className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    title={lang === 'ar' ? 'تعديل' : 'Edit'}
                    className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#59B7D9] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    title={lang === 'ar' ? 'حذف' : 'Delete'}
                    className="p-2.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
