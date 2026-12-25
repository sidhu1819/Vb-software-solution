import {
  createAdminAuthUser,
  deleteAuthUser,
  generatePassword,
  getAdminEmail,
  getAdminSession,
  siteUrl,
} from "@/lib/auth";
import { dbInsertOne, describeDbError, findAdminByEmail, listAdmins } from "@/lib/db";
import { buildAdminLoginDetailsEmail, sendEmail } from "@/lib/email";
import { apiError, apiOk, cleanText, isEmail, readJson } from "@/lib/http";
import type { AdminUser } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  try {
    const admins = await listAdmins();
    return apiOk({ admins, primaryEmail: getAdminEmail() });
  } catch (error) {
    console.error("Admin team load failed:", error);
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

  if (name.length < 2) return apiError("Enter the team member's name.", 400);
  if (!isEmail(email)) return apiError("Enter a valid email address.", 400);
  if (email === getAdminEmail()) {
    return apiError("This email is already the primary admin login.", 409);
  }

  let createdAuthId: string | null = null;
  try {
    const existing = await findAdminByEmail(email);
    if (existing) {
      return apiError("An admin login already exists for this email address.", 409);
    }

    const temporaryPassword = generatePassword();
    const authResult = await createAdminAuthUser(email, temporaryPassword);
    if (!authResult.ok) {
      return apiError(authResult.error, authResult.existing ? 409 : 502);
    }
    createdAuthId = authResult.id;

    let admin: AdminUser;
    try {
      admin = await dbInsertOne<AdminUser>("admins", {
        auth_user_id: createdAuthId,
        email,
        name,
        created_by: session.email,
      });
    } catch (error) {
      await deleteAuthUser(createdAuthId);
      throw error;
    }

    const details = buildAdminLoginDetailsEmail({
      name,
      email,
      password: temporaryPassword,
      loginUrl: `${siteUrl()}/admin/login`,
    });
    const emailResult = await sendEmail({
      to: email,
      subject: details.subject,
      html: details.html,
      text: details.text,
      replyTo: getAdminEmail(),
    });
    const loginEmailSent = emailResult.ok;
    if (!emailResult.ok) console.error("Admin login email failed:", emailResult.error);

    return apiOk(
      {
        admin,
        loginEmailSent,
        temporaryPassword: loginEmailSent ? null : temporaryPassword,
      },
      201,
    );
  } catch (error) {
    console.error("Create admin failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
