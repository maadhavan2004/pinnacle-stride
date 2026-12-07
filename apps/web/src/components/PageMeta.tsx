import { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description?: string;
  noindex?: boolean;
}

const DEFAULT_DESCRIPTION =
  'A product-building technology startup that also delivers custom digital solutions to businesses. Fast, elegant, accessible web applications and AI systems.';

export function PageMeta({ title, description, noindex = false }: PageMetaProps) {
  useEffect(() => {
    document.title = title;

    let descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!descMeta) {
      descMeta = document.createElement('meta');
      descMeta.name = 'description';
      document.head.appendChild(descMeta);
    }
    descMeta.content = description || DEFAULT_DESCRIPTION;

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (noindex) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.name = 'robots';
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = 'noindex, nofollow';
    } else if (robotsMeta) {
      robotsMeta.content = 'index, follow';
    }
  }, [title, description, noindex]);

  return null;
}
