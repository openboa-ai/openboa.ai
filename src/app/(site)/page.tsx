import { pageMetadata } from "@/lib/site-pages";
import { SiteArticle } from "./_components/site-article";

export const metadata = pageMetadata("/");

export default function HomePage() {
  return <SiteArticle path="/" />;
}
