import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title: string;
  description: string;
  canonical?: string;
  keywords?: string;
  schema?: object;
  pageType?: string;
  /** 'article' for blog posts; defaults to 'website' */
  ogType?: 'website' | 'article';
  /** 1200x630 image for social previews (site path or absolute URL); defaults to the site OG image */
  image?: string;
  /** Extra breadcrumb levels between Home and this page, e.g. Blog for a blog post */
  parents?: { name: string; path: string }[];
  /** For error pages: adds robots noindex and omits the canonical tag */
  noindex?: boolean;
}

const BASE_URL = 'https://cloudopsdesk.in';

const SEOHead: React.FC<SEOHeadProps> = ({
  title, description, canonical, keywords, schema, pageType = 'WebPage',
  ogType = 'website', image: imageProp = '/og-image.png', parents = [], noindex = false,
}) => {
  const image = imageProp.startsWith('http') ? imageProp : `${BASE_URL}${imageProp}`;
  // Every page must point its canonical at itself; '/' is the homepage.
  const fullUrl = canonical && canonical !== '/' ? `${BASE_URL}${canonical}` : `${BASE_URL}/`;
  const breadcrumbSchema = canonical && canonical !== '/' ? {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${BASE_URL}/` },
      ...parents.map((p, i) => ({ "@type": "ListItem", "position": i + 2, "name": p.name, "item": `${BASE_URL}${p.path}` })),
      { "@type": "ListItem", "position": parents.length + 2, "name": title.split('|')[0].trim(), "item": fullUrl }
    ]
  } : null;

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": pageType,
    "name": title,
    "description": description,
    "url": fullUrl,
    "isPartOf": { "@type": "WebSite", "url": BASE_URL },
    "about": { "@type": "Organization", "name": "CloudOpsDesk" },
    "inLanguage": "en"
  };

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      {noindex
        ? <meta name="robots" content="noindex, follow" />
        : <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />}
      {!noindex && <link rel="canonical" href={fullUrl} />}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:site_name" content="CloudOpsDesk" />
      <meta property="og:image" content={image} />
      {image.startsWith(BASE_URL) && <meta property="og:image:width" content="1200" />}
      {image.startsWith(BASE_URL) && <meta property="og:image:height" content="630" />}
      <meta property="og:image:alt" content={title} />
      <meta property="og:locale" content="en_IN" />
      <meta property="article:publisher" content="https://www.facebook.com/people/Cloudopsdesk/61584070590351/" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:site" content="@cloudopsdesk" />
      <script type="application/ld+json">
        {JSON.stringify(webPageSchema)}
      </script>
      {schema && (
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      )}
      {breadcrumbSchema && (
        <script type="application/ld+json">
          {JSON.stringify(breadcrumbSchema)}
        </script>
      )}
    </Helmet>
  );
};

export default SEOHead;
