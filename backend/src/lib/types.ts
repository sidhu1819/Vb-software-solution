export type LeadStatus =
  | "new"
  | "in_review"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled";

export type ProjectStatus = "accepted" | "in_progress" | "completed" | "cancelled";
export type InvoiceStatus = "unpaid" | "paid" | "cancelled";
export type Status = LeadStatus | InvoiceStatus;
export type MessageSender = "admin" | "customer";

export const leadStatuses: LeadStatus[] = [
  "new",
  "in_review",
  "accepted",
  "in_progress",
  "completed",
  "cancelled",
];

export const projectStatuses: ProjectStatus[] = [
  "accepted",
  "in_progress",
  "completed",
  "cancelled",
];

export const invoiceStatuses: InvoiceStatus[] = ["unpaid", "paid", "cancelled"];

export const statusLabels: Record<Status, string> = {
  new: "New",
  in_review: "In review",
  accepted: "Accepted",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  unpaid: "Unpaid",
  paid: "Paid",
};

export type Booking = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  company: string | null;
  service: string;
  budget: string | null;
  message: string | null;
  preferred_date: string;
  preferred_slot: string;
  status: LeadStatus;
  notes: string | null;
};

export type BookingWithProject = Booking & {
  project: { id: string; status: ProjectStatus } | null;
};

export type Customer = {
  id: string;
  created_at: string;
  auth_user_id: string | null;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  notes: string | null;
};

export type AdminUser = {
  id: string;
  created_at: string;
  auth_user_id: string | null;
  email: string;
  name: string;
  created_by: string | null;
};

export type PasswordResetRow = {
  id: string;
  created_at: string;
  auth_user_id: string;
  email: string;
  role: "admin" | "customer";
  token_hash: string;
  expires_at: string;
  used_at: string | null;
};

export type CustomerBrief = {
  id: string;
  name: string;
  email: string;
  company?: string | null;
};

export type Project = {
  id: string;
  created_at: string;
  updated_at: string;
  customer_id: string;
  booking_id: string | null;
  title: string;
  service: string | null;
  summary: string | null;
  status: ProjectStatus;
  due_on: string | null;
};

export type ProjectWithCustomer = Project & {
  customer: CustomerBrief;
};

export type ProjectUpdate = {
  id: string;
  created_at: string;
  project_id: string;
  title: string;
  body: string;
};

export type ProjectFile = {
  id: string;
  created_at: string;
  project_id: string;
  name: string;
  storage_path: string | null;
  external_url: string | null;
  size_bytes: number | null;
  mime_type: string | null;
};

export type Invoice = {
  id: string;
  created_at: string;
  invoice_number: string;
  customer_id: string;
  project_id: string | null;
  description: string;
  amount: number | string;
  status: InvoiceStatus;
  issued_on: string;
  due_on: string | null;
  paid_on: string | null;
  notes: string | null;
};

export type InvoiceWithRefs = Invoice & {
  customer: { id: string; name: string; email: string } | null;
  project: { id: string; title: string } | null;
};

export type CustomerInvoice = Invoice & {
  project: { id: string; title: string } | null;
};

export type Message = {
  id: string;
  created_at: string;
  customer_id: string;
  sender: MessageSender;
  body: string;
  read_by_admin: boolean;
  read_by_customer: boolean;
};

const dayFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const indiaDateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

const indiaTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

export function formatDay(value: string | null | undefined): string {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(parsed.getTime()) ? value : dayFormatter.format(parsed);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : indiaDateTimeFormatter.format(parsed);
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : indiaDateTimeFormatter.format(parsed);
}

export function formatMessageTime(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return `${dayFormatter.format(parsed)}, ${indiaTimeFormatter.format(parsed)} IST`;
}

export function formatINR(value: number | string): string {
  const amount = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(amount)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
