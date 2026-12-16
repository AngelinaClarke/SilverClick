export function launchConfetti(): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#0c7c7b", "#f59e0b", "#16a34a", "#0284c7", "#ea580c", "#fbbf24"];
  for (let i = 0; i < 42; i++) {
    const el = document.createElement("span");
    el.className = "confetti-piece";
    el.style.left = `${Math.random() * 100}vw`;
    el.style.backgroundColor = colors[i % colors.length];
    el.style.animationDelay = `${Math.random() * 0.55}s`;
    el.style.animationDuration = `${2 + Math.random() * 1.3}s`;
    document.body.appendChild(el);
    window.setTimeout(() => el.remove(), 4000);
  }
}
