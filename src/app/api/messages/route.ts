import { getSession } from "@/lib/auth";
import { dbInsertOne, describeDbError, getCustomer } from "@/lib/db";
import { apiError, apiOk, cleanText, isUuid, readJson } from "@/lib/http";
import type { Message } from "@/lib/types";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return apiError("Sign in to send a message.", 401);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your message. Try again.", 400);

  const text = cleanText(body.body, 4000);
  if (!text) return apiError("Write a message before sending.", 400);

  try {
    let customerId: string;

    if (session.role === "admin") {
      const requested = cleanText(body.customerId, 40);
      if (!isUuid(requested)) return apiError("Choose a customer.", 400);
      const customer = await getCustomer(requested);
      if (!customer) return apiError("Customer not found.", 404);
      customerId = customer.id;
    } else {
      if (!session.customerId) return apiError("Sign in again to send a message.", 401);
      customerId = session.customerId;
    }

    const message = await dbInsertOne<Message>("messages", {
      customer_id: customerId,
      sender: session.role === "admin" ? "admin" : "customer",
      body: text,
      read_by_admin: session.role === "admin",
      read_by_customer: session.role === "customer",
    });

    return apiOk({ message }, 201);
  } catch (error) {
    console.error("Message send failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
