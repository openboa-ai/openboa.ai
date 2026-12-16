import { useEffect } from "react";
import { createYogurtAgent } from "@openboa/yogurt/agent";
import { registerTools } from "@ui-sdk/react/agent";

export function useAgentTools() {
  useEffect(() => {
    const agent = createYogurtAgent({
      allow: (step) => !step.confirm,
    });
    const unregister = registerTools(agent, {
      allow: () => true,
    });
    return () => {
      if (typeof unregister === "function") unregister();
    };
  }, []);
}
