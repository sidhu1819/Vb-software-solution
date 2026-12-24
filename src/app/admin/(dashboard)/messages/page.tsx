import { connection } from "next/server";
import Link from "next/link";
import { MessageComposer } from "@/components/message-composer";
import { SetupNotice } from "@/components/setup-notice";
import {
  dbUpdate,
  describeDbError,
  getUnreadAdminMessageCounts,
  listCustomers,
  listMessages,
} from "@/lib/db";
import { formatMessageTime, type Customer, type Message } from "@/lib/types";

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminMessagesPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const requestedId = typeof params.customer === "string" ? params.customer : "";

  let customers: Customer[] | null = null;
  let loadError = "";
  try {
    customers = await listCustomers();
  } catch (error) {
    loadError = describeDbError(error);
  }

  const header = (
    <div className="flex flex-col gap-100">
      <h1 className="heading-4 text-brown-deep">Messages</h1>
      <p className="body-6 text-brown-soft">
        One thread per customer. New customer messages show an unread count on the left.
      </p>
    </div>
  );

  if (!customers) {
    return (
      <div className="flex flex-col gap-400">
        {header}
        <SetupNotice message={loadError} />
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="flex flex-col gap-400">
        {header}
        <div className="card p-300">
          <p className="body-6 text-brown-soft">
            No customers yet. Accept a lead first, then message the customer here.
          </p>
        </div>
      </div>
    );
  }

  let selected = customers.find((customer) => customer.id === requestedId) ?? customers[0];
  let unreadCounts: Record<string, number> = {};
  let messages: Message[] = [];
  let threadError = "";

  try {
    if (!customers.some((customer) => customer.id === requestedId)) {
      const countsBefore = await getUnreadAdminMessageCounts();
      const withUnread = customers.find((customer) => (countsBefore[customer.id] ?? 0) > 0);
      if (withUnread) selected = withUnread;
    }

    await dbUpdate(
      "messages",
      `customer_id=eq.${selected.id}&sender=eq.customer&read_by_admin=eq.false`,
      { read_by_admin: true },
    );
    [messages, unreadCounts] = await Promise.all([
      listMessages(selected.id),
      getUnreadAdminMessageCounts(),
    ]);
  } catch (error) {
    threadError = describeDbError(error);
  }

  return (
    <div className="flex flex-col gap-400">
      {header}

      <div className="grid gap-300 lg:grid-cols-12">
        <section className="flex flex-col gap-200 lg:col-span-4">
          <h2 className="heading-6 text-brown-deep">Customers</h2>
          <ul className="flex flex-col gap-100">
            {customers.map((customer) => {
              const unread = unreadCounts[customer.id] ?? 0;
              const active = customer.id === selected.id;
              return (
                <li key={customer.id}>
                  <Link
                    href={`/admin/messages?customer=${customer.id}`}
                    aria-current={active ? "true" : undefined}
                    className={`flex flex-col gap-25 rounded-lg border px-200 py-100 transition-colors duration-300 ease-base ${
                      active
                        ? "border-brown bg-sand"
                        : "border-line bg-white hover:border-ember"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-100">
                      <span className="title-3 text-brown-deep">{customer.name}</span>
                      {unread > 0 && !active ? (
                        <span className="rounded-full bg-brown px-75 py-25 caption-5 text-gold">
                          {unread}
                        </span>
                      ) : null}
                    </span>
                    <span className="caption-5 break-words text-brown-soft">
                      {customer.company || customer.email}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card flex flex-col gap-300 p-300 md:p-400 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-200 border-b border-line pb-300">
            <div className="flex flex-col gap-50">
              <h2 className="heading-6 text-brown-deep">{selected.name}</h2>
              <p className="body-6 break-words text-brown-soft">{selected.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-200">
              <Link href={`/admin/customers/${selected.id}`} className="btn-outline button-sm">
                Open customer
              </Link>
              <Link
                href="/admin"
                className="caption-1 text-brown underline decoration-ember decoration-2 underline-offset-4"
              >
                Dashboard
              </Link>
            </div>
          </div>

          {threadError ? (
            <SetupNotice message={threadError} />
          ) : messages.length === 0 ? (
            <p className="body-6 text-brown-soft">
              No messages yet. Write the first message to the customer below.
            </p>
          ) : (
            <ul className="flex flex-col gap-200">
              {messages.map((message) => (
                <li
                  key={message.id}
                  className={`flex flex-col gap-50 ${
                    message.sender === "admin" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-200 py-100 ${
                      message.sender === "admin"
                        ? "bg-brown text-cream"
                        : "border border-line bg-white text-brown-deep"
                    }`}
                  >
                    <p className="body-6 whitespace-pre-line break-words">{message.body}</p>
                  </div>
                  <span className="caption-5 text-brown-soft">
                    {message.sender === "admin" ? "You" : selected.name} ·{" "}
                    {formatMessageTime(message.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {threadError ? null : (
            <div className="border-t border-line pt-300">
              <MessageComposer
                customerId={selected.id}
                placeholder={`Reply to ${selected.name}...`}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
