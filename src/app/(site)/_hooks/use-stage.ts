import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAgentTools } from "./use-agent-tools";
import { mount } from "@/features/shelf/director";
import { chapters, chapterIndex, projects, readScene, sceneUrl, type ProjectId } from "@/features/shelf/scene";

export function useStage() {
  const path = usePathname();
  const router = useRouter();
  const [scene, display] = useState(() => chapterIndex(path));
  const [project, setProject] = useState<ProjectId>();
  const [showEssay, setShowEssay] = useState(false);
  const reading = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = reading.current;
    if (!dialog) return;
    if (showEssay && !dialog.open) {
      dialog.showModal();
      // WebKit can scroll back to the focused close button after showModal.
      const top = history.state?.reading?.top ?? 0;
      const frame = requestAnimationFrame(() => { dialog.scrollTop = top; });
      return () => cancelAnimationFrame(frame);
    } else if (!showEssay && dialog.open) dialog.close();
  }, [showEssay]);

  const control = useRef<ReturnType<typeof mount> | null>(null);
  const [appearance, setAppearance] = useState<"light" | "dark">("light");
  useAgentTools();
  // Only route changes go through the router. A gesture edits the current
  // history entry and an open essay gets one reversible history entry.
  const mountBook = useCallback(
    (canvas: HTMLCanvasElement, menu: HTMLDetailsElement) => {
      if (!canvas.getContext("2d", { alpha: false })) return;
      const { start, initial, expanded } = readScene(location, history.state?.landing);
      display(start);
      const active = mount(canvas, menu, {
        start,
        initial,
        display,
        brief: (level) => setProject(projects[level].id),
        visit(step, pose) {
          const dest = sceneUrl(location, step, pose);
          const change = location.pathname !== chapters[step].path;
          if (change) router.push(dest, { scroll: false });
          else history.replaceState({ landing: projects[pose.level].id }, "", dest);
        },
        settled(step, pose) {
          if (reading.current?.open || step !== readScene(location).start) return;
          if (step === 1 || step === 2) {
            history.replaceState({ landing: projects[pose.level].id }, "");
          } else {
            history.replaceState(null, "", sceneUrl(location, step, pose));
          }
        },
      });
      control.current = active;
      canvas.dataset.mounted = "";
      setShowEssay(expanded);
      const sync = () => {
        const next = readScene(location, history.state?.landing);
        // An open essay needs its own chapter before the dialog takes focus.
        active.restore(next.start, next.initial, next.expanded);
        setShowEssay(next.expanded);
      };
      window.addEventListener("popstate", sync);
      window.addEventListener("hashchange", sync);
      return {
        ...active,
        dispose() {
          window.removeEventListener("popstate", sync);
          window.removeEventListener("hashchange", sync);
          delete canvas.dataset.mounted;
          active.dispose();
          control.current = null;
        },
      };
    },
    [router],
  );
  useLayoutEffect(() => {
    const stage = control.current;
    if (!stage) return;
    const step = chapterIndex(path, location.hash);
    stage.restore(step);
    // A route push creates the new entry asynchronously, after visit returns.
    if ((step === 1 || step === 2) && !history.state?.landing) {
      history.replaceState({ landing: projects[stage.snapshot().level].id }, "");
    }
  }, [path]);
  useLayoutEffect(() => {
    document.documentElement.dataset.appearance = appearance;
    control.current?.repaint();
  }, [appearance]);

  const chapter = scene < 3 ? 0 : scene;
  function replaceChapter() {
    const pose = control.current?.snapshot();
    if (!pose) return;
    history.replaceState(null, "", sceneUrl(location, chapter, pose));
    return pose;
  }
  function readChapter() {
    control.current?.dismiss();
    const pose = replaceChapter();
    if (!pose) return;
    history.pushState({ article: true }, "", sceneUrl(location, chapter, pose, true));
    setShowEssay(true);
  }
  function closePage() {
    if (history.state?.article) history.back();
    else replaceChapter();
    setShowEssay(false);
  }
  function advance(section: number) {
    // Save the outgoing reader before navigation unmounts its accordion.
    const top = reading.current?.scrollTop ?? 0;
    history.replaceState({ ...history.state, reading: { top, section } }, "");
    setShowEssay(false);
    if (scene === 3) control.current?.go(4);
    else control.current?.replay();
  }

  return {
    scene, chapter, project, mountBook, control, appearance, setAppearance,
    reading, showEssay, readChapter, closePage, advance,
  };
}
