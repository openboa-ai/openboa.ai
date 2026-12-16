"use client";

import { createContext, useContext } from "react";
import type { ProjectId } from "@/features/shelf/scene";

export const RooftopContext = createContext<ProjectId | undefined>(undefined);

export function RooftopExample({ examples }: { examples: Record<ProjectId, string> }) {
  const project = useContext(RooftopContext);
  if (project) return <p>{examples[project]}</p>;

  // Without the interactive stage, the static article includes every example.
  return Object.entries(examples).map(([id, text]) => <p key={id}>{text}</p>);
}
