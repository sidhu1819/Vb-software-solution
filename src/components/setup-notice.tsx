import { Icon } from "@/components/icon";

export function SetupNotice({ message }: { message: string }) {
  return (
    <div className="card flex flex-col items-start gap-200 p-300 md:p-400">
      <span className="flex h-600 w-600 items-center justify-center rounded-full bg-sand text-brown">
        <Icon name="warning" size={24} />
      </span>
      <h2 className="heading-6 text-brown-deep">Setup needed</h2>
      <p className="body-3 text-brown-soft">{message}</p>
    </div>
  );
}
