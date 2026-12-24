import { statusLabels, type Status } from "@/lib/types";

const tones: Record<Status, string> = {
  new: "bg-gold text-brown-deep",
  in_review: "bg-sand text-brown border border-ember",
  accepted: "bg-ember/40 text-brown-deep",
  in_progress: "bg-brown text-gold",
  completed: "bg-brown-deep text-gold",
  cancelled: "bg-white text-brown-soft border border-line",
  unpaid: "bg-gold text-brown-deep",
  paid: "bg-brown text-gold",
};

export function StatusBadge({ status, className = "" }: { status: Status; className?: string }) {
  return (
    <span
      className={`inline-flex w-fit items-center whitespace-nowrap rounded-full px-100 py-50 caption-4 ${tones[status]} ${className}`}
    >
      {statusLabels[status]}
    </span>
  );
}
