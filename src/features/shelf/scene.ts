export const chapters = [
  { id: "pantry", name: "Home", path: "/" },
  { id: "lamp", name: "Light", path: "/" },
  { id: "city", name: "Crossing", path: "/" },
  { id: "approach", name: "Approach", path: "/approach" },
  { id: "vision", name: "Vision", path: "/vision" },
] as const;

export type Pose = { level: number; dial: number; view: number };
export const defaultPose: Readonly<Pose> = { level: 0, dial: 0.5, view: 0.5 };
export const projects = [
  { id: "garden", floor: "top", name: "garden", article: "a", lead: 5 },
  { id: "concert", floor: "middle", name: "concert hall", article: "a", lead: 1 },
  { id: "observatory", floor: "bottom", name: "observatory", article: "an", lead: 2 },
] as const;

export type ProjectId = (typeof projects)[number]["id"];

export function sceneStatus(position: number, level: number, arrived: boolean) {
  const { floor, name, article } = projects[level];
  switch (position) {
    case 1:
      return "Light on the " + floor + " floor. The agents are planning " + article + " " + name + ".";
    case 2:
      return arrived ? "The car has reached the " + floor + " floor." : "";
    case 3:
      return "Move the crane to position " + article + " " + name + ". Scroll to lower it.";
    case 4:
      return "The " + name + " has landed. Move the cable car with Left or Right.";
    default:
      return "";
  }
}

type Address = Pick<Location, "pathname" | "hash" | "search">;

export function chapterIndex(path: string, hash = "") {
  const index = chapters.findIndex((chapter) =>
    chapter.path === path && (path !== "/" || hash === "#" + chapter.id),
  );
  return Math.max(0, index);
}

export function chapterHref(step: number) {
  const { id, path } = chapters[step];
  return path === "/" && step > 0 ? "/#" + id : path;
}

export function readScene(address: Address, landing?: ProjectId) {
  const start = chapterIndex(address.pathname, address.hash);
  if (start < 3) {
    // Remember a landing in this history entry without changing the chapter link.
    const level = projects.findIndex((project) => project.id === landing);
    const initial = start > 0 && level >= 0 ? { ...defaultPose, level } : undefined;
    return { start, expanded: false, initial };
  }

  const params = new URLSearchParams(address.search);
  const position = (key: string) => {
    const value = params.get(key)?.trim();
    const n = Number(value);
    return value && n >= 0 && n <= 1 ? n : 0.5;
  };
  const city = params.get("city");
  const initial: Pose = {
    level: Math.max(0, projects.findIndex((project) => project.id === city)),
    dial: position("crane"),
    view: start === 4 ? position("view") : defaultPose.view,
  };
  return { start, initial, expanded: address.hash === "#read" };
}

export function sceneUrl(address: Address, step: number, pose: Pose, reading = false) {
  const params = new URLSearchParams(address.search);
  function write(key: string, value?: string) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  write("city", step >= 3 && pose.level ? projects[pose.level]?.id : undefined);
  write("crane", step >= 3 && pose.dial !== defaultPose.dial ? String(pose.dial) : undefined);
  write("view", step === 4 && pose.view !== defaultPose.view ? String(pose.view) : undefined);
  const query = params.size ? "?" + params.toString() : "";
  const [path, hash] = chapterHref(step).split("#");
  return path + query + (reading ? "#read" : hash ? "#" + hash : "");
}
