import { Icon } from "@/components/icon";

type FaqListProps = {
  items: { question: string; answer: string }[];
};

export function FaqList({ items }: FaqListProps) {
  return (
    <div className="flex flex-col gap-100">
      {items.map((item) => (
        <details
          key={item.question}
          className="group rounded-2xl border border-line bg-white px-300 py-100 transition-colors duration-300 ease-base hover:border-ember open:border-ember"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-200 py-100 text-left title-3 text-brown-deep">
            <span>{item.question}</span>
            <span className="flex h-500 w-500 shrink-0 items-center justify-center rounded-full bg-sand text-brown transition-transform duration-500 ease-base group-open:rotate-180">
              <Icon name="caret-down" size={16} weight="bold" />
            </span>
          </summary>
          <p className="body-6 max-w-160 pb-100 text-brown-soft">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
