type PixelClusterProps = {
  className?: string;
  tone?: "gold" | "ember" | "brown";
};

const tones = {
  gold: { solid: "bg-gold", soft: "bg-gold/50" },
  ember: { solid: "bg-ember", soft: "bg-ember/50" },
  brown: { solid: "bg-brown", soft: "bg-brown/40" },
} as const;

const pattern = [1, 0, 2, 1, 0, 1, 0, 0, 2, 0, 1, 0, 1, 0, 0, 2];

export function PixelCluster({ className = "", tone = "ember" }: PixelClusterProps) {
  const { solid, soft } = tones[tone];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute grid grid-cols-4 gap-50 ${className}`}
    >
      {pattern.map((cell, index) => (
        <span
          key={index}
          className={`h-75 w-75 rounded-xs ${
            cell === 1 ? solid : cell === 2 ? soft : "bg-transparent"
          }`}
        />
      ))}
    </div>
  );
}
