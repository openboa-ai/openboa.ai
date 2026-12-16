import Link from "next/link";
import { Button, LivingCultureAvatar, OpenBoaLockup } from "@openboa/yogurt";
import { useRef, useLayoutEffect, useState } from "react";
import { cast } from "@/features/shelf/slate/collection";
import "./shelf.css";

type Board = {
  replay: () => void;
  audio: (on: boolean) => boolean;
  dispose: () => void;
};

export function Shelf({
  mount,
  children,
  navigation,
}: {
  mount: (canvas: HTMLCanvasElement, menu: HTMLDetailsElement) => Board | undefined;
  children: React.ReactNode;
  navigation: React.ReactNode;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const board = useRef<Board>(undefined);
  const [sweep, setSweep] = useState(0);
  const [following, setFollowing] = useState<number>();
  const timer = useRef(0);
  function glance(i: number) {
    window.clearTimeout(timer.current);
    setFollowing(i);
    timer.current = window.setTimeout(() => setFollowing(undefined), 640);
  }
  const [sound, setSound] = useState(false);
  useLayoutEffect(() => {
    const controller = mount(ref.current!, menu.current!);
    board.current = controller;
    return () => {
      window.clearTimeout(timer.current);
      controller?.dispose();
    };
  }, [mount]);
  return (
    <div className="slate" id="pantry">
      <nav aria-label="OpenBoa">
        <Link
          className="sl-home"
          href="/"
          aria-label="OpenBoa home"
          onNavigate={(event) => {
            if (!board.current) return;
            event.preventDefault();
            setSweep((v) => v + 1);
            board.current.replay();
          }}
        >
          <OpenBoaLockup sweepNonce={sweep} />
        </Link>
        <Button
          className="sl-sound"
          size="touch"
          emphasis="quiet"
          aria-pressed={sound}
          aria-label="Mechanical sound"
          title={sound ? "Sound off" : "Sound on"}
          onClick={() => setSound(board.current?.audio(!sound) ?? false)}
        >
          <svg aria-hidden="true" viewBox="0 0 28 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            {[6, 14, 10, 21, 13, 6, 10].map((h, i) => (
              <path d={"M" + (2 + i * 4) + " " + (12 - h / 2) + "v" + h} key={i} />
            ))}
          </svg>
        </Button>
        <details
          ref={menu}
          className="sl-menu"
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
              event.currentTarget.open = false;
          }}
        >
          <summary aria-label="Menu">
            <i />
            <i />
          </summary>
          <div
            onClick={(e) => {
              if ((e.target as Element).closest("a")) menu.current!.open = false;
            }}
          >
            {navigation}
          </div>
        </details>
      </nav>
      <section className="sl-content" aria-label="OpenBoa story">
        <div className="sl-board">
          <canvas className="sl-art" ref={ref} aria-hidden="true" data-agent-hidden="" />
          {cast.map(({ form, pigment }, i) => (
            <div
              key={form}
              className="sl-resident"
              aria-hidden="true"
              data-agent-hidden=""
              data-actor={i}
              onPointerMove={() => glance(i)}
              onPointerLeave={() => setFollowing(undefined)}
            >
              <LivingCultureAvatar
                seed={form}
                form={form}
                pigment={pigment}
                size={100}
                trackCursor={following === i}
                showProps={false}
                label=""
              />
            </div>
          ))}
        </div>
      </section>
      {children}
    </div>
  );
}
