"use client";

import { Accordion, Button, CausalShutter, Yogurt } from "@openboa/yogurt";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { articles, EXTERNAL_LINKS, storyCaptions } from "@/lib/brand";
import { ChapterMark, Signal } from "./engravings";
import { RooftopContext, RooftopExample } from "./rooftop-example";
import { Shelf } from "./shelf";
import { useStage } from "../_hooks/use-stage";
import { chapters, chapterHref } from "@/features/shelf/scene";
import "./stage.css";

function Elsewhere() {
  return (
    <div className="ob-social">
      <a href={EXTERNAL_LINKS.github} rel="noopener noreferrer" target="_blank">
        GitHub ↗
      </a>
      <a href={EXTERNAL_LINKS.x} rel="noopener noreferrer" target="_blank">
        X ↗
      </a>
    </div>
  );
}

function Essay({ approach, advance }: { approach: boolean; advance: (section: number) => void }) {
  const { heading, lead, sections } = articles[approach ? "/approach" : "/vision"];
  const [active, setActive] = useState<number>(() => history.state?.reading?.section ?? 0);
  return (
    <>
      <h2 id="ob-heading">{heading}</h2>
      <p>{lead}</p>
      <div className="ob-fold">
        {sections.map(({ title, body }, i) => (
          <Accordion
            key={title}
            label={title}
            open={active === i}
            onOpenChange={(open) => setActive(open ? i : -1)}
          >
            {typeof body === "string" ? <p>{body}</p> : <RooftopExample examples={body} />}
          </Accordion>
        ))}
      </div>
      <footer className="ob-colophon">
        <Elsewhere />
        <Button size="touch" emphasis="quiet" onClick={() => advance(active)}>
          {approach ? "Vision →" : "Back to shelf ↑"}
        </Button>
      </footer>
    </>
  );
}

export function SiteStage({ children }: { children: ReactNode }) {
  const {
    scene, chapter, project, mountBook, control, appearance, setAppearance,
    reading, showEssay, readChapter, closePage, advance,
  } = useStage();

  const menu = (
    <div className="ob-index">
      <div
        className="ob-chapters"
        onPointerLeave={() => control.current?.preview()}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) control.current?.preview();
        }}
      >
        {chapters.map(({ name }, i) => (
          <Link
            key={name}
            className="ob-entry"
            href={chapterHref(i)}
            aria-current={i === scene ? "location" : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") control.current?.preview(i);
            }}
            onFocus={() => control.current?.preview(i)}
            onNavigate={(event) => {
              if (!control.current) return;
              event.preventDefault();
              control.current.select(i);
            }}
          >
            <ChapterMark step={i} />
            <span>{name}</span>
            <svg className="ob-point" viewBox="0 0 28 28" aria-hidden="true">
              <path d="M2 14h23m-9-9 9 9-9 9" fill="none" stroke="currentColor" strokeWidth="1.65" />
            </svg>
          </Link>
        ))}
      </div>
      <div className="ob-base">
        <Elsewhere />
        <Button
          size="touch"
          emphasis="quiet"
          onClick={() => setAppearance(appearance === "light" ? "dark" : "light")}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" fill="none" />
            <path fill="currentColor" d="M8 1a7 7 0 0 0 0 14Z" />
          </svg>
          {appearance === "light" ? "Night" : "Day"}
        </Button>
      </div>
    </div>
  );
  const stage = (
    <Yogurt className="ob-site" appearance={appearance} material="neutral">
      <Shelf mount={mountBook} navigation={menu}>
        <span className="sl-label sv-route" role="status" />
        <div className="sv-caption" role="status" aria-live="polite">
          <div className="ob-legend">
            {scene < 3 ? (
              <span>{storyCaptions[scene]}</span>
            ) : (
              <Button
                size="touch"
                emphasis="quiet"
                type="button"
                className="ob-read"
                aria-haspopup="dialog"
                aria-label={storyCaptions[scene] + " · Read " + chapters[chapter].name}
                onClick={readChapter}
              >
                <CausalShutter triggerKey={scene} mode="optical">
                  {storyCaptions[scene]}
                </CausalShutter>
                <span aria-hidden="true">↗</span>
              </Button>
            )}
            {scene === 0 && (
              <Button
                size="touch"
                emphasis="quiet"
                type="button"
                className="ob-begin"
                aria-label="Continue to Light"
                onClick={() => control.current?.begin()}
              >
                <Signal />
              </Button>
            )}
            {scene === 4 && (
              <div className="ob-final">
                <Button size="touch" emphasis="quiet" type="button" onClick={() => control.current?.save()}>
                  Save city ↓
                </Button>
              </div>
            )}
          </div>
        </div>
        <dialog
          ref={reading}
          className="ob-notes"
          aria-labelledby={showEssay ? "ob-heading" : undefined}
          onCancel={(event) => {
            event.preventDefault();
            closePage();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closePage();
          }}
        >
          <div className="ob-top">
            <span>{chapters[chapter].name}</span>
            <Button size="touch" emphasis="quiet" aria-label="Close" type="button" onClick={closePage}>
              <svg viewBox="0 0 24 24" aria-hidden="true" width="24" height="24">
                <path d="m4 4 16 16M4 20 20 4" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </Button>
          </div>
          {showEssay && chapter !== 0 && (
            <article>
              <Essay key={chapter} approach={chapter === 3} advance={advance} />
            </article>
          )}
        </dialog>
        <span className="sl-label" id="sv-instructions">
          Scroll, swipe or use the up and down arrows to move through the story. Use left and right to direct
          the lamp, move the crane or ride the cable car. Move the light across the shelf. Follow the agents as they
          build a bridge and work together on a rooftop. In the city, drag the car or move to a new floor.
          Open Approach and Vision with their captions. Move sideways to carry the roof. Scroll
          again to set it in place. Save city keeps your view of the skyline.
        </span>
      </Shelf>
    </Yogurt>
  );
  return (
    <RooftopContext value={project}>
      {children}
      {stage}
    </RooftopContext>
  );
}
