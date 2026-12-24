import test from "node:test";
import assert from "node:assert/strict";
import {
  getInitials,
  isSafeHttpUrl,
  isWithinQuietHours,
  slugify,
} from "../src/lib/format";
import {
  loginSchema,
  registerSchema,
  reminderSchema,
  reportSchema,
  scheduledNotificationSchema,
  submissionSchema,
  supportTicketSchema,
} from "../src/lib/validation";

test("isSafeHttpUrl allows safe relative and http(s) URLs and rejects javascript/protocol-relative", () => {
  assert.equal(isSafeHttpUrl("/discover"), true);
  assert.equal(isSafeHttpUrl("https://manakinspire.org/guides"), true);
  assert.equal(isSafeHttpUrl("http://localhost:3000"), true);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpUrl("//evil.example/path"), false);
  assert.equal(isSafeHttpUrl("data:text/html,hi"), false);
  assert.equal(isSafeHttpUrl(""), false);
});

test("isWithinQuietHours handles overnight and daytime windows", () => {
  // Overnight 22:00 -> 07:00
  assert.equal(isWithinQuietHours("22:00", "07:00", "23:30"), true);
  assert.equal(isWithinQuietHours("22:00", "07:00", "03:15"), true);
  assert.equal(isWithinQuietHours("22:00", "07:00", "07:00"), false);
  assert.equal(isWithinQuietHours("22:00", "07:00", "14:00"), false);
  // Daytime 13:00 -> 15:00
  assert.equal(isWithinQuietHours("13:00", "15:00", "13:30"), true);
  assert.equal(isWithinQuietHours("13:00", "15:00", "12:59"), false);
  assert.equal(isWithinQuietHours("13:00", "15:00", "15:00"), false);
  // Disabled when equal
  assert.equal(isWithinQuietHours("09:00", "09:00", "09:00"), false);
});

test("getInitials and slugify produce predictable output", () => {
  assert.equal(getInitials("Aarav Sharma"), "AS");
  assert.equal(getInitials("", "hello@manak.org"), "HE");
  assert.equal(slugify("Digital Safety & Privacy Guide!"), "digital-safety-privacy-guide");
});

test("registerSchema enforces strong password and explicit consent", () => {
  const missingConsent = registerSchema.safeParse({
    fullName: "Aarav Sharma",
    email: "aarav@example.com",
    password: "Password1",
    termsAccepted: false,
  });
  assert.equal(missingConsent.success, false);

  const weakPassword = registerSchema.safeParse({
    fullName: "Aarav Sharma",
    email: "aarav@example.com",
    password: "password",
    termsAccepted: true,
  });
  assert.equal(weakPassword.success, false);

  const valid = registerSchema.safeParse({
    fullName: "Aarav Sharma",
    email: "aarav@example.com",
    password: "Password1",
    termsAccepted: true,
  });
  assert.equal(valid.success, true);
});

test("loginSchema, reminderSchema, submissionSchema, reportSchema, supportTicketSchema validate properly", () => {
  assert.equal(
    loginSchema.safeParse({ email: "user@example.com", password: "secret" }).success,
    true
  );

  assert.equal(
    reminderSchema.safeParse({
      title: "Pay electricity bill",
      notes: "Before 5 PM",
      due_at: "2026-12-30T10:00",
      repeat_rule: "monthly",
      priority: "high",
      notify_in_app: true,
      notify_push: false,
      notify_email: true,
    }).success,
    true
  );

  assert.equal(
    submissionSchema.safeParse({
      title: "Local Help Desk",
      summary: "Free digital literacy desk every Saturday morning.",
      details: "Open from 9 AM to 1 PM at the central library with volunteers.",
      external_url: "javascript:void(0)",
    }).success,
    false
  );

  assert.equal(
    reportSchema.safeParse({
      target_type: "directory_item",
      reason: "Outdated link",
      details: "The renewal portal link moved to the new municipal domain.",
    }).success,
    true
  );

  assert.equal(
    supportTicketSchema.safeParse({
      name: "Meera Nair",
      email: "meera@example.com",
      type: "feedback",
      subject: "Dark theme readability",
      message: "The contrast in dark mode is very comfortable on the eyes.",
    }).success,
    true
  );

  assert.equal(
    scheduledNotificationSchema.safeParse({
      title: "Scheduled Maintenance",
      message: "Brief maintenance window tonight between 02:00 and 02:15 UTC.",
      category: "system",
      priority: "normal",
      channels: ["in_app", "email"],
      audience_type: "all_consented",
      scheduled_for: "2026-12-26T02:00:00Z",
    }).success,
    true
  );
});
