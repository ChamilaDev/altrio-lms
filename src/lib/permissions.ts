// Roles and permissions for workspace staff. Copy to src/lib/permissions.ts.
export const ROLES = ["owner", "teacher", "assistant", "classAdmin", "marker", "accountant"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  teacher: "Teacher",
  assistant: "Teaching assistant",
  classAdmin: "Class admin",
  marker: "Marker",
  accountant: "Accountant",
};

export const ROLE_HELP: Record<Exclude<Role, "owner">, string> = {
  teacher: "Can teach and manage their batches, but not payments or staff.",
  assistant: "Can upload content, mark work, take attendance and run live classes.",
  classAdmin: "Handles students, attendance, announcements and fee records.",
  marker: "Only sees submissions to mark in their batches.",
  accountant: "Only sees and records payments.",
};

export const PERMISSIONS = [
  { key: "students.manage", label: "Add & remove students", desc: "Create accounts, import CSV" },
  { key: "students.approve", label: "Approve join requests", desc: "From class code or link" },
  { key: "students.assign", label: "Assign students to batches & courses", desc: "Within their batches" },
  { key: "courses.edit", label: "Create & edit courses", desc: "Units, lessons, settings" },
  { key: "content.upload", label: "Upload content", desc: "Videos, YouTube links, notes" },
  { key: "grading.mark", label: "Mark submissions", desc: "Papers, essays, assignments" },
  { key: "attendance.take", label: "Take attendance", desc: "Live and in-person classes" },
  { key: "live.run", label: "Run live classes", desc: "Start Zoom / Meet from Altrio LMS" },
  { key: "payments.view", label: "View payments", desc: "Fees, receipts, reports" },
  { key: "payments.record", label: "Record payments & refunds", desc: "Cash, bank transfer, card" },
  { key: "comms.send", label: "Send announcements & SMS", desc: "Uses SMS credits" },
  { key: "workspace.manage", label: "Manage staff & workspace", desc: "Invite staff, billing, settings" },
] as const;
export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

// Order matches ROLES: owner, teacher, assistant, classAdmin, marker, accountant
const M: Record<PermissionKey, [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1]> = {
  "students.manage": [1, 1, 0, 1, 0, 0],
  "students.approve": [1, 1, 1, 1, 0, 0],
  "students.assign": [1, 1, 1, 1, 0, 0],
  "courses.edit": [1, 1, 0, 0, 0, 0],
  "content.upload": [1, 1, 1, 0, 0, 0],
  "grading.mark": [1, 1, 1, 0, 1, 0],
  "attendance.take": [1, 1, 1, 1, 0, 0],
  "live.run": [1, 1, 1, 0, 0, 0],
  "payments.view": [1, 0, 0, 1, 0, 1],
  "payments.record": [1, 0, 0, 0, 0, 1],
  "comms.send": [1, 1, 0, 1, 0, 0],
  "workspace.manage": [1, 0, 0, 0, 0, 0],
};

export type Overrides = Partial<Record<`${PermissionKey}:${Role}`, boolean>>;

export function defaultCan(role: Role, key: PermissionKey): boolean {
  return M[key][ROLES.indexOf(role)] === 1;
}

/** Owner always has every permission; overrides come from the workspace store. */
export function can(role: Role, key: PermissionKey, overrides: Overrides = {}): boolean {
  if (role === "owner") return true;
  const o = overrides[`${key}:${role}`];
  return o ?? defaultCan(role, key);
}

/** Which nav items a role sees in the teacher sidebar. */
export const NAV_PERMISSION: Partial<Record<string, PermissionKey>> = {
  "/t/students": "students.approve",
  "/t/courses": "content.upload",
  "/t/assessments": "grading.mark",
  "/t/live": "live.run",
  "/t/payments": "payments.view",
  "/t/staff": "workspace.manage",
  "/t/announcements": "comms.send",
  "/t/settings": "workspace.manage",
};
