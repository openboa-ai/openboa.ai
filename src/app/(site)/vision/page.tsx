import { pageMetadata } from "@/lib/site-pages";
import { SiteArticle } from "../_components/site-article";

export const metadata = pageMetadata("/vision");

export default function VisionPage() {
  return <SiteArticle path="/vision" />;
}
