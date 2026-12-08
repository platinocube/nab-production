import { useEffect, useState } from 'react';
import { getMediaBlobUrl } from '../utils/mediaDb';

export function useResolvedMediaUrl(rawUrl: string | undefined): string {
  const [resolved, setResolved] = useState<string>(() =>
    rawUrl && !rawUrl.startsWith('idb://') ? rawUrl : ''
  );

  useEffect(() => {
    if (!rawUrl) {
      setResolved('');
      return;
    }
    if (!rawUrl.startsWith('idb://')) {
      setResolved(rawUrl);
      return;
    }

    let cancelled = false;
    let objectUrlToRevoke = '';

    getMediaBlobUrl(rawUrl).then((url) => {
      if (cancelled) {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
        return;
      }
      if (url.startsWith('blob:')) objectUrlToRevoke = url;
      setResolved(url);
    });

    return () => {
      cancelled = true;
      if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);
    };
  }, [rawUrl]);

  return resolved;
}
