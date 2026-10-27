import { scrollToTarget } from "../Hooks/useSmoothScroll.js";

export function scrollToProjects() {
  const target = document.getElementById("case-studies") ? "#case-studies" : "#projects";
  scrollToTarget(target, -20);
}
