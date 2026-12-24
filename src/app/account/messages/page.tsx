import { connection } from "next/server";
import { MessageComposer } from "@/components/message-composer";
import { SetupNotice } from "@/components/setup-notice";
import { requireCustomer } from "@/lib/auth";
import { dbUpdate, describeDbError, listMessages } from "@/lib/db";
import { formatMessageTime, type Message } from "@/lib/types";

export const instant = false;

export default async function AccountMessagesPage() {
  await connection();
  const session = await requireCustomer();

  let messages: Message[] | null = null;
  let loadError = "";
  try {
    try {
      await dbUpdate(
        "messages",
        `customer_id=eq.${session.customerId}&sender=eq.admin&read_by_customer=eq.false`,
        { read_by_customer: true },
      );
    } catch (error) {
      console.error("Could not mark messages as read:", error);
    }
    messages = await listMessages(session.customerId);
  } catch (error) {
    loadError = describeDbError(error);
  }

  return (
    <div className="flex flex-col gap-400">
      <div className="flex flex-col gap-100">
        <h1 className="heading-4 text-brown-deep">Messages</h1>
        <p className="body-6 text-brown-soft">
          Talk to the VB Software Solutions team about your project.
        </p>
      </div>

      <section className="card flex flex-col gap-300 p-300 md:p-400">
        {!messages ? (
          <SetupNotice message={loadError} />
        ) : messages.length === 0 ? (
          <p className="body-6 text-brown-soft">
            No messages yet. Send us a message and we will reply here.
          </p>
        ) : (
          <ul className="flex flex-col gap-200">
            {messages.map((message) => (
              <li
                key={message.id}
                className={`flex flex-col gap-50 ${
                  message.sender === "customer" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-200 py-100 ${
                    message.sender === "customer"
                      ? "bg-brown text-cream"
                      : "border border-line bg-cream text-brown-deep"
                  }`}
                >
                  <p className="body-6 whitespace-pre-line break-words">{message.body}</p>
                </div>
                <span className="caption-5 text-brown-soft">
                  {message.sender === "customer" ? "You" : "VB Software Solutions"} ·{" "}
                  {formatMessageTime(message.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}

        {messages ? (
          <div className="border-t border-line pt-300">
            <MessageComposer placeholder="Write a message to our team..." />
          </div>
        ) : null}
      </section>
    </div>
  );
}
