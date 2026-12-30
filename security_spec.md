# Lenora Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Strict RBAC Isolation**: Only the bootstrapped verified owner (`clintonweisei09@gmail.com` with `email_verified == true`) or an active `admin` entry in `/admin_users/{emailId}` can manage `admin_users`, `site_settings`, or read/modify/delete PII collections (`contact_messages`, `quote_requests`, `job_applications`, `newsletter_subscribers`) and `activity_log`.
2. **Editor Scope**: Active `editor` users can create, update, and delete public content collections (`home_sections`, `categories`, `team_members`, `services`, `projects`, `project images/milestones`, `agents`, `properties`, `property images`, `gallery_items`, `testimonials`, `blog_posts`, `careers`, `faq_entries`), and append to `activity_log` attributed strictly to their own UID and email. They CANNOT modify `admin_users`, `site_settings`, or read PII submissions.
3. **Viewer Scope**: Active `viewer` users have read-only access to content collections in the admin panel. They CANNOT create, update, or delete any document, and CANNOT read PII submissions or other staff records.
4. **Master Gate Sync**: Subcollections `/projects/{projectId}/images/{imageId}`, `/projects/{projectId}/milestones/{milestoneId}`, and `/properties/{propertyId}/images/{imageId}` require the parent document to exist and inherit public readability strictly from `parent.published == true`.
5. **Inbound Public Forms**: Public visitors can ONLY `create` records in `contact_messages`, `quote_requests`, `job_applications`, and `newsletter_subscribers` with strict schema validation, forced initial statuses (`handled: false`, `status: 'new'`), and server timestamps (`createdAt == request.time`). They can NEVER read, list, update, or delete them.
6. **Temporal & Identity Integrity**: All `createdAt` values must equal `request.time` on create and remain immutable on update. All `updatedAt` values must equal `request.time`. Activity log entries must match `request.auth.uid` and `request.auth.token.email`.
7. **Zero-Trust Validation**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars). Every string and array enforces explicit max length/size limits. Every URL rejects non-HTTP(S) schemes such as `javascript:`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Promotion (Editor → Admin)**: Editor sends `update` on `/admin_users/jane_at_lenora_co_ke` with `{ role: "admin" }`. Expected: `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: User with `token.email == "clintonweisei09@gmail.com"` and `email_verified: false` calls `list` on `/contact_messages`. Expected: `PERMISSION_DENIED`.
3. **Shadow Field Injection**: Editor sends `create` on `/projects/p1` with all required fields plus `{ isAdmin: true }`. Expected: `PERMISSION_DENIED`.
4. **Inbound Status Forgery**: Anonymous visitor submits `/quote_requests/q1` with `{ status: "awarded", ... }`. Expected: `PERMISSION_DENIED`.
5. **Handled Flag Forgery**: Anonymous visitor submits `/contact_messages/m1` with `{ handled: true, ... }`. Expected: `PERMISSION_DENIED`.
6. **PII Scraping by Viewer**: Viewer calls `list` on `/quote_requests` or `/job_applications`. Expected: `PERMISSION_DENIED`.
7. **Draft Leakage via Unfiltered List**: Anonymous visitor calls `list` on `/projects` without `where('published', '==', true)`. Expected: `PERMISSION_DENIED`.
8. **Orphaned Subcollection Write**: Editor creates `/projects/nonexistent/milestones/m1`. Expected: `PERMISSION_DENIED`.
9. **ID Poisoning**: Editor creates `/services/` with a 200-character ID or invalid chars (`../hack`). Expected: `PERMISSION_DENIED`.
10. **Activity Log Forgery/Tampering**: Editor creates `/activity_log/a1` with `{ user_email: "clintonweisei09@gmail.com" }` or attempts `delete` on `/activity_log/a1`. Expected: `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Anonymous visitor creates `/newsletter_subscribers/a_at_b_com` with a client timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
12. **URL Protocol Injection (XSS)**: Editor creates `/blog_posts/b1` with `{ cover_image: "javascript:alert(1)" }`. Expected: `PERMISSION_DENIED`.
