import { useEffect } from 'react';
import { getLanguageConfig, SUPPORTED_LANGUAGES } from '../data/i18nConfig';

interface PageMetaOptions {
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function upsertMetaTag(attribute: 'name' | 'property', key: string, content: string): void {
  let tag = document.querySelector(`meta[${attribute}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function syncHreflangAlternates(origin: string, pathname: string): void {
  document
    .querySelectorAll('link[rel="alternate"][data-sw-hreflang="1"]')
    .forEach((el) => el.remove());

  const cleanPath = pathname || '/';

  // x-default
  const defaultLink = document.createElement('link');
  defaultLink.setAttribute('rel', 'alternate');
  defaultLink.setAttribute('hreflang', 'x-default');
  defaultLink.setAttribute('href', `${origin}${cleanPath}`);
  defaultLink.setAttribute('data-sw-hreflang', '1');
  document.head.appendChild(defaultLink);

  // All 14 supported global languages
  for (const l of SUPPORTED_LANGUAGES) {
    const alt = document.createElement('link');
    alt.setAttribute('rel', 'alternate');
    alt.setAttribute('hreflang', l.code);
    const href =
      cleanPath === '/'
        ? l.code === 'en'
          ? `${origin}/`
          : `${origin}/${l.code}`
        : l.code === 'en'
          ? `${origin}${cleanPath}`
          : `${origin}${cleanPath}?lang=${l.code}`;
    alt.setAttribute('href', href);
    alt.setAttribute('data-sw-hreflang', '1');
    document.head.appendChild(alt);
  }
}

export function usePageMeta({ title, description, ogType = 'website', ogImage, jsonLd }: PageMetaOptions): void {
  useEffect(() => {
    document.title = title;
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    const canonicalUrl = `${origin}${pathname}`;
    const activeLang = getLanguageConfig(document.documentElement.lang);

    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:site_name', 'SPORT WORLD');
    upsertMetaTag('property', 'og:locale', activeLang.ogLocale);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertCanonical(canonicalUrl);
    syncHreflangAlternates(origin, pathname);

    if (ogImage) {
      const absoluteImg = ogImage.startsWith('http') ? ogImage : `${origin}${ogImage}`;
      upsertMetaTag('property', 'og:image', absoluteImg);
      upsertMetaTag('name', 'twitter:image', absoluteImg);
    }

    const scriptId = 'sport-world-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }
    const ssrScript = document.getElementById('sport-world-ssr-jsonld');
    if (ssrScript) {
      ssrScript.remove();
    }

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById(scriptId);
      if (s) s.remove();
    };
  }, [title, description, ogType, ogImage, jsonLd]);
}
