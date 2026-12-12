import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { mediaUrl } from "@/lib/cms";
import { isSafeCmsMediaPath } from "@/lib/cms-media-access";

export function PrivateCmsMediaPreview({
  path,
  alt,
  className,
}: {
  path: string | null | undefined;
  alt: string;
  className: string;
}) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setSignedUrl(null);

    if (path && isSafeCmsMediaPath(path)) {
      void supabase.storage
        .from("cms-media")
        .createSignedUrl(path, 3600)
        .then(({ data, error }) => {
          if (active) setSignedUrl(error ? null : (data?.signedUrl ?? null));
        });
    }

    return () => {
      active = false;
    };
  }, [path]);

  if (!path) return null;

  const src = signedUrl ?? mediaUrl(path);
  if (!src) return null;

  return <img src={src} alt={alt} className={className} />;
}