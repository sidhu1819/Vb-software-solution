import {
  createAuthUser,
  deleteAuthUser,
  generatePassword,
  getAdminEmail,
  getAdminSession,
  siteUrl,
} from "@/lib/auth";
import {
  dbDelete,
  dbInsertOne,
  dbUpdate,
  describeDbError,
  findCustomerByEmail,
  getBooking,
} from "@/lib/db";
import { buildLoginDetailsEmail, sendEmail } from "@/lib/email";
import { apiError, apiOk, cleanText, isEmail, isUuid, readJson } from "@/lib/http";
import { isValidDateString } from "@/lib/slots";
import type { Customer, Project } from "@/lib/types";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const bookingId = cleanText(body.bookingId, 40);
  const projectTitle = cleanText(body.projectTitle, 160);
  const customerName = cleanText(body.customerName, 120);
  const customerEmail = cleanText(body.customerEmail, 200).toLowerCase();
  const dueOn = cleanText(body.dueOn, 10);

  if (!isUuid(bookingId)) return apiError("Lead not found.", 404);
  if (projectTitle.length < 2) return apiError("Enter a project title.", 400);
  if (customerName.length < 2) return apiError("Enter the customer name.", 400);
  if (!isEmail(customerEmail)) return apiError("Enter a valid customer email address.", 400);
  if (dueOn && !isValidDateString(dueOn)) {
    return apiError("Enter a valid due date, or leave it empty.", 400);
  }

  try {
    const booking = await getBooking(bookingId);
    if (!booking) return apiError("Lead not found.", 404);
    if (booking.project) {
      return apiError("This lead is already accepted. Open the project to manage it.", 409);
    }

    let customer = await findCustomerByEmail(customerEmail);
    let createdAuthId: string | null = null;
    let createdCustomerId: string | null = null;
    let createdLogin = false;
    let temporaryPassword: string | null = null;

    if (!customer) {
      temporaryPassword = generatePassword();
      const authResult = await createAuthUser(customerEmail, temporaryPassword);
      if (!authResult.ok) {
        if (authResult.existing) {
          return apiError(
            "A Supabase login already exists for this email address, but no customer record uses it. Use another email or remove that login in Supabase, Authentication, Users.",
            409,
          );
        }
        return apiError(authResult.error, 502);
      }

      createdAuthId = authResult.id;
      try {
        customer = await dbInsertOne<Customer>("customers", {
          auth_user_id: createdAuthId,
          name: customerName,
          email: customerEmail,
          phone: booking.phone || null,
          company: booking.company || null,
        });
        createdCustomerId = customer.id;
        createdLogin = true;
      } catch (error) {
        await deleteAuthUser(createdAuthId);
        throw error;
      }
    } else if (!customer.auth_user_id) {
      // The customer row exists but has no linked login. Create one now.
      temporaryPassword = generatePassword();
      const authResult = await createAuthUser(customerEmail, temporaryPassword);
      if (!authResult.ok) {
        return apiError(authResult.error, authResult.existing ? 409 : 502);
      }
      createdAuthId = authResult.id;
      try {
        const rows = await dbUpdate<Customer>("customers", `id=eq.${customer.id}`, {
          auth_user_id: createdAuthId,
        });
        customer = rows[0] ?? { ...customer, auth_user_id: createdAuthId };
        createdLogin = true;
      } catch (error) {
        await deleteAuthUser(createdAuthId);
        throw error;
      }
    }

    const reusedCustomer = !createdLogin;

    let project: Project;
    try {
      project = await dbInsertOne<Project>("projects", {
        customer_id: customer.id,
        booking_id: bookingId,
        title: projectTitle,
        service: booking.service,
        status: "accepted",
        due_on: dueOn || null,
      });
    } catch (error) {
      if (createdAuthId) await deleteAuthUser(createdAuthId);
      if (createdCustomerId) {
        await dbDelete("customers", `id=eq.${createdCustomerId}`).catch(() => undefined);
      }
      throw error;
    }

    try {
      await dbUpdate("bookings", `id=eq.${bookingId}`, { status: "accepted" });
    } catch (error) {
      // Keep things consistent: undo the new records so the lead can be accepted again.
      await dbDelete("projects", `id=eq.${project.id}`).catch(() => undefined);
      if (createdAuthId) await deleteAuthUser(createdAuthId);
      if (createdCustomerId) {
        await dbDelete("customers", `id=eq.${createdCustomerId}`).catch(() => undefined);
      }
      throw error;
    }

    let loginEmailSent = false;
    if (createdLogin && temporaryPassword) {
      const details = buildLoginDetailsEmail({
        name: customer.name,
        email: customer.email,
        password: temporaryPassword,
        loginUrl: `${siteUrl()}/login`,
        projectTitle,
      });
      const result = await sendEmail({
        to: customer.email,
        subject: details.subject,
        html: details.html,
        text: details.text,
        replyTo: getAdminEmail(),
      });
      loginEmailSent = result.ok;
      if (!result.ok) {
        console.error("Login details email failed:", result.error);
      }
    }

    return apiOk(
      {
        projectId: project.id,
        customerId: customer.id,
        customerEmail: customer.email,
        reusedCustomer,
        loginEmailSent,
        temporaryPassword: reusedCustomer ? null : temporaryPassword,
      },
      201,
    );
  } catch (error) {
    console.error("Accept lead failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
