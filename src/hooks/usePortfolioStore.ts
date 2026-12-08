import { useCallback, useEffect, useState } from 'react';
import { removePortfolioMediaByUrl, supabase } from '../lib/supabase';
import { AspectMode, MediaKind, PlatformType, PortfolioItem } from '../types/portfolio';

interface DbPortfolioRow {
  id: string;
  title: string;
  title_ar: string | null;
  client: string;
  category: string;
  platform: string;
  source_url: string;
  embed_url: string;
  thumbnail_url: string;
  aspect_ratio: string;
  description: string;
  description_ar: string | null;
  featured: boolean;
  year: string;
  tags: string[] | null;
  sort_order: number;
  created_at: string;
}

function mapRowToItem(row: DbPortfolioRow): PortfolioItem {
  return {
    id: row.id,
    title: row.title,
    titleAr: row.title_ar ?? undefined,
    client: row.client,
    category: (row.category as MediaKind) || 'video',
    platform: (row.platform as PlatformType) || 'other',
    sourceUrl: row.source_url,
    embedUrl: row.embed_url,
    thumbnailUrl: row.thumbnail_url || '',
    aspectRatio: (row.aspect_ratio as AspectMode) || '16/9',
    description: row.description || '',
    descriptionAr: row.description_ar ?? undefined,
    featured: row.featured,
    year: row.year || '2026',
    tags: Array.isArray(row.tags) ? row.tags : [],
    createdAt: row.created_at,
  };
}

function mapItemToInsert(
  item: Omit<PortfolioItem, 'id' | 'createdAt'>,
  sortOrder: number
) {
  return {
    title: item.title,
    title_ar: item.titleAr ?? null,
    client: item.client || 'NAB Production',
    category: item.category,
    platform: item.platform,
    source_url: item.sourceUrl,
    embed_url: item.embedUrl,
    thumbnail_url: item.thumbnailUrl || '',
    aspect_ratio: item.aspectRatio,
    description: item.description || '',
    description_ar: item.descriptionAr ?? null,
    featured: item.featured,
    year: item.year || '2026',
    tags: item.tags ?? [],
    sort_order: sortOrder,
  };
}

export function usePortfolioStore() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('portfolio_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    setItems((data as DbPortfolioRow[]).map(mapRowToItem));
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = useCallback(
    async (item: Omit<PortfolioItem, 'id' | 'createdAt'>) => {
      const minOrder = items.length > 0 ? Math.min(...items.map((_, i) => i)) - 1 : 0;
      const { data, error: insertError } = await supabase
        .from('portfolio_items')
        .insert(mapItemToInsert(item, minOrder))
        .select('*')
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      const created = mapRowToItem(data as DbPortfolioRow);
      setItems((prev) => [created, ...prev]);
      return created;
    },
    [items]
  );

  const updateItem = useCallback(async (id: string, patch: Partial<PortfolioItem>) => {
    const dbPatch: Record<string, unknown> = {};
    if (patch.title !== undefined) dbPatch.title = patch.title;
    if (patch.titleAr !== undefined) dbPatch.title_ar = patch.titleAr ?? null;
    if (patch.client !== undefined) dbPatch.client = patch.client;
    if (patch.category !== undefined) dbPatch.category = patch.category;
    if (patch.platform !== undefined) dbPatch.platform = patch.platform;
    if (patch.sourceUrl !== undefined) dbPatch.source_url = patch.sourceUrl;
    if (patch.embedUrl !== undefined) dbPatch.embed_url = patch.embedUrl;
    if (patch.thumbnailUrl !== undefined) dbPatch.thumbnail_url = patch.thumbnailUrl;
    if (patch.aspectRatio !== undefined) dbPatch.aspect_ratio = patch.aspectRatio;
    if (patch.description !== undefined) dbPatch.description = patch.description;
    if (patch.descriptionAr !== undefined) dbPatch.description_ar = patch.descriptionAr ?? null;
    if (patch.featured !== undefined) dbPatch.featured = patch.featured;
    if (patch.year !== undefined) dbPatch.year = patch.year;
    if (patch.tags !== undefined) dbPatch.tags = patch.tags;

    const { data, error: updateError } = await supabase
      .from('portfolio_items')
      .update(dbPatch)
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) {
      throw new Error(updateError.message);
    }

    const updated = mapRowToItem(data as DbPortfolioRow);
    setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
  }, []);

  const deleteItem = useCallback(
    async (id: string) => {
      const target = items.find((it) => it.id === id);
      const { error: deleteError } = await supabase
        .from('portfolio_items')
        .delete()
        .eq('id', id);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      if (target) {
        await removePortfolioMediaByUrl(target.sourceUrl).catch(() => undefined);
        if (target.thumbnailUrl && target.thumbnailUrl !== target.sourceUrl) {
          await removePortfolioMediaByUrl(target.thumbnailUrl).catch(() => undefined);
        }
      }

      setItems((prev) => prev.filter((it) => it.id !== id));
    },
    [items]
  );

  const toggleFeatured = useCallback(
    async (id: string) => {
      const target = items.find((it) => it.id === id);
      if (!target) return;
      await updateItem(id, { featured: !target.featured });
    },
    [items, updateItem]
  );

  const moveItem = useCallback(
    async (id: string, direction: 'up' | 'down') => {
      const idx = items.findIndex((it) => it.id === id);
      if (idx === -1) return;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= items.length) return;

      const reordered = [...items];
      const [removed] = reordered.splice(idx, 1);
      reordered.splice(targetIdx, 0, removed);
      setItems(reordered);

      await Promise.all(
        reordered.map((it, orderIdx) =>
          supabase.from('portfolio_items').update({ sort_order: orderIdx }).eq('id', it.id)
        )
      );
    },
    [items]
  );

  const importItems = useCallback(
    async (incoming: PortfolioItem[]) => {
      if (!Array.isArray(incoming) || incoming.length === 0) return;
      const rows = incoming.map((item, idx) => mapItemToInsert(item, idx));
      const { error: importError } = await supabase.from('portfolio_items').insert(rows);
      if (importError) throw new Error(importError.message);
      await refresh();
    },
    [refresh]
  );

  const resetDefaults = useCallback(async () => {
    const { error: clearError } = await supabase
      .from('portfolio_items')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    if (clearError) throw new Error(clearError.message);
    setItems([]);
  }, []);

  return {
    items,
    loading,
    error,
    refresh,
    addItem,
    updateItem,
    deleteItem,
    toggleFeatured,
    moveItem,
    importItems,
    resetDefaults,
  };
}
