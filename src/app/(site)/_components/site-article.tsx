import Link from "next/link";
import { StructuredData } from "@/components/structured-data";
import { articles } from "@/lib/brand";
import { pages, pageSchema, type PagePath } from "@/lib/site-pages";
import { RooftopExample } from "./rooftop-example";
import styles from "../reading.module.css";

export function SiteArticle({ path }: { path: PagePath }) {
  const { heading, lead, sections } = articles[path];
  const { image, alt } = pages[path];
  return (
    <>
      <StructuredData data={pageSchema(path)} />
      <article className={styles.article} aria-labelledby="page-heading">
        <nav aria-label="Pages">
          {Object.entries(pages).map(([href, page]) => (
            <Link key={href} href={href} prefetch={false} aria-current={path === href ? "page" : undefined}>
              {page.name}
            </Link>
          ))}
        </nav>
        <div
          className={styles.illustration}
          role="img"
          aria-label={alt}
          style={{ backgroundImage: "url(" + image + ")" }}
        />
        <div className={styles.copy}>
          <h1 id="page-heading">{heading}</h1>
          <p>{lead}</p>
          {sections.map(({ title, body }) => (
            <section key={title}>
              <h2>{title}</h2>
              {typeof body === "string" ? <p>{body}</p> : <RooftopExample examples={body} />}
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
