"use client";

import { useEffect, useRef } from "react";

type TaglineRevealProps = {
  lines: string[];
  className?: string;
};

export function TaglineReveal({ lines, className = "" }: TaglineRevealProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const words = Array.from(container.querySelectorAll<HTMLElement>(".tagline-word"));
    if (words.length === 0) return;

    if (typeof IntersectionObserver === "undefined") {
      for (const word of words) word.classList.add("is-active");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-active");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -38% 0px", threshold: 0 },
    );

    for (const word of words) observer.observe(word);
    return () => observer.disconnect();
  }, []);

  return (
    <p ref={containerRef} className={className}>
      {lines.map((line, lineIndex) => (
        <span key={lineIndex} className="block">
          {line.split(" ").map((word, wordIndex) => (
            <span key={`${lineIndex}-${wordIndex}`}>
              <span className="tagline-word">{word}</span>{" "}
            </span>
          ))}
        </span>
      ))}
    </p>
  );
}
