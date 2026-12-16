import type { Metadata } from "next";
import { articles, OPENBOA_VISION as vision, SITE_URL } from "./brand";

export const pages = {
  "/": {
    name: "Home",
    title: "OpenBoa — " + vision.nameOrigin.expansion,
    description:
      "How big could one person’s dream grow with a city of AI agents? OpenBoa explores the Business of Agents.",
    image: "/openboa-open-graph.png",
    alt: "Six agents among the objects on an OpenBoa shelf.",
  },
  "/approach": {
    name: "Approach",
    title: "Our approach to an agent-native world — OpenBoa",
    description: articles["/approach"].lead,
    image: "/openboa-approach.png",
    alt: "Six agents lift a garden onto a roof.",
  },
  "/vision": {
    name: "Vision",
    title: "Our vision for an agent-native world — OpenBoa",
    description: articles["/vision"].lead,
    image: "/openboa-vision.png",
    alt: "The garden finds its place above a city of arches.",
  },
} as const;

export type PagePath = keyof typeof pages;

export function pageMetadata(path: PagePath): Metadata {
  const { title, description, image, alt } = pages[path];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      siteName: "OpenBoa",
      locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt }],
    },
  };
}

export function pageSchema(path: PagePath) {
  const { title, description, image } = pages[path];
  const url = new URL(path, SITE_URL).href;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url + "#webpage",
    url,
    name: title,
    description,
    inLanguage: "en",
    isPartOf: { "@id": SITE_URL + "/#website" },
    primaryImageOfPage: { "@type": "ImageObject", url: SITE_URL + image },
  };
}
