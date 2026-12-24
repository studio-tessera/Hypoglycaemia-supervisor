import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/") && !val.startsWith("//")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid http(s) URL or relative path." }
  );

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(100),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Za-z]/, "Include at least one letter.")
    .regex(/[0-9]/, "Include at least one number."),
  termsAccepted: z.boolean().refine((v) => v === true, {
    message: "Please accept the Terms of Service and Privacy Policy to continue.",
  }),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Za-z]/, "Include at least one letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  display_name: z.string().trim().max(60).optional().or(z.literal("")),
  phone: z.string().trim().max(24).optional().or(z.literal("")),
  location: z.string().trim().max(100).optional().or(z.literal("")),
  bio: z.string().trim().max(400).optional().or(z.literal("")),
  timezone: z.string().trim().min(1).max(64),
  theme_preference: z.enum(["light", "dark", "system"]),
  profile_visibility: z.enum(["private", "community"]),
  analytics_consent: z.boolean(),
  marketing_consent: z.boolean(),
});

export const reminderSchema = z.object({
  title: z.string().trim().min(2, "Enter a reminder title.").max(140),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
  due_at: z.string().min(1, "Choose a date and time."),
  repeat_rule: z.enum(["none", "daily", "weekly", "monthly"]),
  priority: z.enum(["low", "normal", "high", "urgent"]),
  notify_in_app: z.boolean(),
  notify_push: z.boolean(),
  notify_email: z.boolean(),
});

export const submissionSchema = z.object({
  category_id: z.string().trim().optional().or(z.literal("")),
  title: z.string().trim().min(4, "Title must be at least 4 characters.").max(140),
  summary: z.string().trim().min(10, "Provide a concise summary (min 10 characters).").max(280),
  details: z.string().trim().min(20, "Provide helpful details (min 20 characters).").max(2500),
  location: z.string().trim().max(100).optional().or(z.literal("")),
  external_url: optionalUrlSchema,
});

export const reportSchema = z.object({
  target_type: z.enum([
    "announcement",
    "directory_item",
    "submission",
    "user",
    "platform_issue",
    "other",
  ]),
  target_id: z.string().trim().optional().or(z.literal("")),
  reason: z.string().trim().min(3, "Select or enter a reason.").max(120),
  details: z.string().trim().min(10, "Please describe the issue clearly.").max(1500),
  reporter_email: z.string().trim().email("Enter a valid email.").optional().or(z.literal("")),
});

export const supportTicketSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid email address."),
  type: z.enum(["support", "issue", "feedback"]),
  subject: z.string().trim().min(4, "Enter a brief subject.").max(150),
  message: z.string().trim().min(15, "Provide at least 15 characters so we can help.").max(3000),
});

export const announcementSchema = z.object({
  category_id: z.string().trim().optional().or(z.literal("")),
  title: z.string().trim().min(4).max(160),
  summary: z.string().trim().min(8).max(320),
  body: z.string().trim().min(15).max(5000),
  severity: z.enum(["info", "advisory", "important", "maintenance"]),
  is_pinned: z.boolean(),
  status: z.enum(["draft", "published", "archived"]),
  action_label: z.string().trim().max(40).optional().or(z.literal("")),
  action_url: optionalUrlSchema,
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(60),
  description: z.string().trim().max(240).optional().or(z.literal("")),
  icon: z.string().trim().max(40).default("compass"),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true),
});

export const scheduledNotificationSchema = z.object({
  title: z.string().trim().min(3).max(140),
  message: z.string().trim().min(8).max(1000),
  category: z.enum(["system", "reminder", "announcement", "community", "security", "service"]),
  priority: z.enum(["low", "normal", "high", "urgent"]),
  action_url: optionalUrlSchema,
  channels: z.array(z.enum(["in_app", "push", "email"])).min(1, "Select at least one channel."),
  audience_type: z.enum(["all_consented", "admins", "single_user"]),
  target_user_id: z.string().uuid().optional().or(z.literal("")),
  scheduled_for: z.string().min(1),
  dispatch_now: z.boolean().optional(),
});

export const pushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(10),
    auth: z.string().min(5),
  }),
});
