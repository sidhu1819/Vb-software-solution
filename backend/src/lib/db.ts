import type {
  AdminUser,
  Booking,
  BookingWithProject,
  Customer,
  CustomerInvoice,
  Invoice,
  InvoiceWithRefs,
  Message,
  Project,
  ProjectFile,
  ProjectUpdate,
  ProjectWithCustomer,
} from "@/lib/types";

export class DbNotConfiguredError extends Error {
  constructor() {
    super("Database is not connected yet.");
    this.name = "DbNotConfiguredError";
  }
}

export function supabaseAdminConfig(): { url: string; key: string } | null {
  const url = (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY ?? "").trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/+$/, ""), key };
}

type RequestOptions = { method?: string; body?: unknown; prefer?: string };

async function supabaseFetch(path: string, options: RequestOptions = {}): Promise<Response> {
  const config = supabaseAdminConfig();
  if (!config) throw new DbNotConfiguredError();

  return fetch(`${config.url}/rest/v1/${path}`, {
    method: options.method ?? "GET",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      Accept: "application/json",
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(options.prefer ? { Prefer: options.prefer } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });
}

function failed(table: string, response: Response, detail: string): Error {
  console.error(`Supabase request failed (${table}):`, detail);
  const error = new Error(`Database request failed: ${detail}`) as Error & { status?: number };
  error.status = response.status;
  return error;
}

export async function dbSelect<T>(table: string, query: string): Promise<T[]> {
  const response = await supabaseFetch(`${table}?${query}`);
  if (!response.ok) {
    throw failed(table, response, `${response.status} ${await response.text().catch(() => "")}`);
  }
  return (await response.json()) as T[];
}

export async function dbInsert<T>(
  table: string,
  row: unknown,
  prefer = "return=representation",
): Promise<T[]> {
  const response = await supabaseFetch(table, { method: "POST", body: row, prefer });
  if (!response.ok) {
    throw failed(table, response, `${response.status} ${await response.text().catch(() => "")}`);
  }
  if (!prefer.includes("return=representation")) return [];
  return (await response.json()) as T[];
}

export async function dbInsertOne<T>(table: string, row: unknown): Promise<T> {
  const rows = await dbInsert<T>(table, row);
  const first = rows[0];
  if (!first) throw new Error(`No row was returned from ${table}.`);
  return first;
}

export async function dbUpdate<T>(table: string, filter: string, patch: unknown): Promise<T[]> {
  const response = await supabaseFetch(`${table}?${filter}`, {
    method: "PATCH",
    body: patch,
    prefer: "return=representation",
  });
  if (!response.ok) {
    throw failed(table, response, `${response.status} ${await response.text().catch(() => "")}`);
  }
  return (await response.json()) as T[];
}

export async function dbDelete<T = { id: string }>(table: string, filter: string): Promise<T[]> {
  const response = await supabaseFetch(`${table}?${filter}`, {
    method: "DELETE",
    prefer: "return=representation",
  });
  if (!response.ok) {
    throw failed(table, response, `${response.status} ${await response.text().catch(() => "")}`);
  }
  return (await response.json()) as T[];
}

export function describeDbError(error: unknown): string {
  if (error instanceof DbNotConfiguredError) {
    return "The database is not connected yet. Add the Supabase URL and service role key to the server environment, then try again.";
  }
  const message = error instanceof Error ? error.message : String(error);
  if (/does not exist|could not find the table|schema cache|PGRST205|42P01/i.test(message)) {
    return "The database tables are missing. Run supabase/schema.sql in the Supabase SQL editor, then try again.";
  }
  if (/duplicate key|23505/i.test(message)) {
    return "A record with these details already exists.";
  }
  return "Could not complete the database request. Try again in a moment.";
}

// ---------- Leads ----------

export function listBookings(): Promise<Booking[]> {
  return dbSelect<Booking>("bookings", "select=*&order=created_at.desc");
}

export async function getBooking(id: string): Promise<BookingWithProject | null> {
  const rows = await dbSelect<BookingWithProject>(
    "bookings",
    `select=*,project:projects(id,status)&id=eq.${id}&limit=1`,
  );
  return rows[0] ?? null;
}

// ---------- Customers ----------

export function listCustomers(): Promise<Customer[]> {
  return dbSelect<Customer>("customers", "select=*&order=created_at.desc");
}

export async function getCustomer(id: string): Promise<Customer | null> {
  const rows = await dbSelect<Customer>("customers", `select=*&id=eq.${id}&limit=1`);
  return rows[0] ?? null;
}

export async function findCustomerByEmail(email: string): Promise<Customer | null> {
  const rows = await dbSelect<Customer>(
    "customers",
    `select=*&email=eq.${encodeURIComponent(email.toLowerCase())}&limit=1`,
  );
  return rows[0] ?? null;
}

export async function findCustomerByAuthId(authUserId: string): Promise<Customer | null> {
  const rows = await dbSelect<Customer>(
    "customers",
    `select=*&auth_user_id=eq.${authUserId}&limit=1`,
  );
  return rows[0] ?? null;
}

// ---------- Admin users ----------

export function listAdmins(): Promise<AdminUser[]> {
  return dbSelect<AdminUser>("admins", "select=*&order=created_at.asc");
}

export async function findAdminByEmail(email: string): Promise<AdminUser | null> {
  const rows = await dbSelect<AdminUser>(
    "admins",
    `select=*&email=eq.${encodeURIComponent(email.toLowerCase())}&limit=1`,
  );
  return rows[0] ?? null;
}

export async function findAdminByAuthId(authUserId: string): Promise<AdminUser | null> {
  const rows = await dbSelect<AdminUser>(
    "admins",
    `select=*&auth_user_id=eq.${encodeURIComponent(authUserId)}&limit=1`,
  );
  return rows[0] ?? null;
}

// ---------- Projects ----------

export function listProjects(): Promise<ProjectWithCustomer[]> {
  return dbSelect<ProjectWithCustomer>(
    "projects",
    "select=*,customer:customers(id,name,email,company)&order=created_at.desc",
  );
}

export function listCustomerProjects(customerId: string): Promise<Project[]> {
  return dbSelect<Project>(
    "projects",
    `select=*&customer_id=eq.${customerId}&order=created_at.desc`,
  );
}

export async function getProject(id: string): Promise<ProjectWithCustomer | null> {
  const rows = await dbSelect<ProjectWithCustomer>(
    "projects",
    `select=*,customer:customers(id,name,email,company)&id=eq.${id}&limit=1`,
  );
  return rows[0] ?? null;
}

export async function getCustomerProject(id: string, customerId: string): Promise<Project | null> {
  const rows = await dbSelect<Project>(
    "projects",
    `select=*&id=eq.${id}&customer_id=eq.${customerId}&limit=1`,
  );
  return rows[0] ?? null;
}

export function listProjectUpdates(projectId: string): Promise<ProjectUpdate[]> {
  return dbSelect<ProjectUpdate>(
    "project_updates",
    `select=*&project_id=eq.${projectId}&order=created_at.desc`,
  );
}

export function listProjectFiles(projectId: string): Promise<ProjectFile[]> {
  return dbSelect<ProjectFile>(
    "project_files",
    `select=*&project_id=eq.${projectId}&order=created_at.desc`,
  );
}

export function listProjectInvoices(projectId: string): Promise<Invoice[]> {
  return dbSelect<Invoice>(
    "invoices",
    `select=*&project_id=eq.${projectId}&order=issued_on.desc,created_at.desc`,
  );
}

// ---------- Invoices ----------

export function listInvoices(): Promise<InvoiceWithRefs[]> {
  return dbSelect<InvoiceWithRefs>(
    "invoices",
    "select=*,customer:customers(id,name,email),project:projects(id,title)&order=issued_on.desc,created_at.desc",
  );
}

export function listCustomerInvoices(customerId: string): Promise<CustomerInvoice[]> {
  return dbSelect<CustomerInvoice>(
    "invoices",
    `select=*,project:projects(id,title)&customer_id=eq.${customerId}&order=issued_on.desc,created_at.desc`,
  );
}

export async function getInvoice(id: string): Promise<Invoice | null> {
  const rows = await dbSelect<Invoice>("invoices", `select=*&id=eq.${id}&limit=1`);
  return rows[0] ?? null;
}

// ---------- Messages ----------

export function listMessages(customerId: string): Promise<Message[]> {
  return dbSelect<Message>(
    "messages",
    `select=*&customer_id=eq.${customerId}&order=created_at.asc`,
  );
}

export async function getUnreadAdminMessageCounts(): Promise<Record<string, number>> {
  const rows = await dbSelect<Pick<Message, "customer_id">>(
    "messages",
    "select=customer_id&sender=eq.customer&read_by_admin=eq.false",
  );
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.customer_id] = (counts[row.customer_id] ?? 0) + 1;
  }
  return counts;
}
