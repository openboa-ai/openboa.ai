import { pageMetadata } from "@/lib/site-pages";
import { SiteArticle } from "../_components/site-article";

export const metadata = pageMetadata("/approach");

export default function ApproachPage() {
  return <SiteArticle path="/approach" />;
}
