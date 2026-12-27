import {
  createAuthUser,
  deleteAuthUser,
  generatePassword,
  getAdminEmail,
  getAdminSession,
  siteUrl,
} from "@/lib/auth";
import {
  dbInsertOne,
  dbUpdate,
  describeDbError,
  findCustomerByEmail,
  listCustomers,
  listProjects,
} from "@/lib/db";
import { buildLoginDetailsEmail, sendEmail } from "@/lib/email";
import { apiError, apiOk, cleanText, isEmail, readJson } from "@/lib/http";
import type { Customer } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  try {
    const [customers, projects] = await Promise.all([listCustomers(), listProjects()]);
    return apiOk({ customers, projects });
  } catch (error) {
    console.error("Admin customers load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 200).toLowerCase();
  const phone = cleanText(body.phone, 40);
  const company = cleanText(body.company, 120);

  if (name.length < 2) return apiError("Enter the customer name.", 400);
  if (!isEmail(email)) return apiError("Enter a valid customer email address.", 400);

  let createdAuthId: string | null = null;

  try {
    let customer = await findCustomerByEmail(email);
    if (customer?.auth_user_id) {
      return apiError("A customer login already exists for this email address.", 409);
    }

    const temporaryPassword = generatePassword();
    const authResult = await createAuthUser(email, temporaryPassword);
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
      if (customer) {
        // The customer row exists but has no linked login. Link one now.
        const rows = await dbUpdate<Customer>("customers", `id=eq.${customer.id}`, {
          auth_user_id: createdAuthId,
          ...(phone ? { phone } : {}),
          ...(company ? { company } : {}),
        });
        customer = rows[0] ?? { ...customer, auth_user_id: createdAuthId };
      } else {
        customer = await dbInsertOne<Customer>("customers", {
          auth_user_id: createdAuthId,
          name,
          email,
          phone: phone || null,
          company: company || null,
        });
      }
    } catch (error) {
      await deleteAuthUser(createdAuthId);
      throw error;
    }

    const details = buildLoginDetailsEmail({
      name: customer.name,
      email: customer.email,
      password: temporaryPassword,
      loginUrl: `${siteUrl()}/login`,
    });
    const emailResult = await sendEmail({
      to: customer.email,
      subject: details.subject,
      html: details.html,
      text: details.text,
      replyTo: getAdminEmail(),
    });
    const loginEmailSent = emailResult.ok;
    if (!emailResult.ok) console.error("Customer login email failed:", emailResult.error);

    return apiOk(
      {
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
        },
        loginEmailSent,
        temporaryPassword: loginEmailSent ? null : temporaryPassword,
      },
      201,
    );
  } catch (error) {
    if (createdAuthId) await deleteAuthUser(createdAuthId).catch(() => undefined);
    console.error("Create customer failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
