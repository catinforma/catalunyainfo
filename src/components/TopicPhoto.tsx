import { JsonLd } from "@/components/JsonLd";
import { PlacePhoto } from "@/components/PlacePhoto";
import { photoImageObject } from "@/lib/content/place-photos";
import type { Locale } from "@/lib/i18n/config";
import { graph } from "@/lib/seo/jsonld";
import { topicPhoto } from "@/lib/seo/topic-photos";

/**
 * The page's topic photograph (lib/seo/topic-photos.ts), the same one its
 * og:image crops: below the answer, lazy, with its credit and licence
 * (components/PlacePhoto.tsx), and its ImageObject (`<url>#photo`) with
 * Google's image licence fields. Nothing for a path without one.
 */
export function TopicPhoto({ path, locale }: { path: string; locale: Locale }) {
  const photo = topicPhoto(path, locale);
  if (!photo) return null;
  return (
    <>
      <PlacePhoto photo={photo} locale={locale} />
      <JsonLd json={graph([photoImageObject(photo, path)])} />
    </>
  );
}
