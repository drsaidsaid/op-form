# OP Forms – Typeform-Style WordPress Form Builder  
**Document Type:** Product Requirements Document (PRD)  
**Version:** 1.0  
**Status:** Draft  
**Owner:** Dr. Said  
**Target Platform:** WordPress (self-hosted)

---

## 1. Overview

### 1.1 Product Summary

**OP Forms** is a private WordPress plugin (not for public marketplace) that provides a **Typeform-style, one-question-per-page form builder**. It enables the product owner to create unlimited, visually clean, multi-step forms with conditional logic and per-form segmentation to qualify leads, candidates, or survey respondents.

Key capabilities:

- Visual, non-technical **form builder UI** inside WordPress admin (minimalist, Jotform-inspired).
- **Multi-step forms**: one question per screen, with Next/Back navigation and progress indication.
- **Per-form conditional flow** between questions (basic v1).
- Optional **per-form segmentation** (e.g., `highly_qualified`, `warm`, `unqualified`) based on simple answer rules.
- **Different final CTAs / behaviors per segment** (thank-you screen vs redirect).
- **Lead storage inside WordPress** plus **email notification** to the admin.
- Architecture prepared for future integration with:
  - WhatsApp Cloud API (for WhatsApp notifications).
  - ProfitPulse (ProfitsPlus) API (for pushing qualified leads to the external app).

### 1.2 Objectives

1. Replace external SaaS tools like Typeform/Jotform for:
   - Lead qualification.
   - Hiring qualification flows.
   - Market research and other structured questionnaires.
2. Provide a simple, visual, non-technical way to build multi-step, logic-based forms.
3. Build in segmentation so that:
   - Highly qualified leads get priority call CTAs.
   - Warm leads get nurturing CTAs (e.g., WhatsApp group).
   - Unqualified leads get softer thank-you messages.
4. Keep all data **inside WordPress**, with clear storage and basic notification.

### 1.3 Out of Scope (for v1)

- WhatsApp Cloud API integration (will be added later).
- ProfitPulse (ProfitsPlus) API integration (will be added later).
- Complex conditional logic (e.g., multiple conditions per question or advanced branching trees).
- Advanced validation or anti-spam (beyond basic required fields and HTML validation).
- Public plugin marketplace packaging (no need for WordPress.org-level polish).

---

## 2. Use Cases & Personas

### 2.1 Primary Persona

**Dr. Said – Business Owner & Coach**

- Non-technical, uses WordPress for marketing and funnels.
- Wants to build and maintain forms without writing code or dealing with JSON.
- Needs to filter visitors into segments:
  - Highly qualified → sales calls.
  - Warm → nurturing (WhatsApp group, email).
  - Unqualified → free content only.

### 2.2 Core Use Cases

1. **Lead Qualification Form**
   - Asks about business status, income level, readiness to invest, etc.
   - Segments respondents into:
     - Highly qualified (book call).
     - Warm (join WhatsApp group).
     - Unqualified (free group/content).
   - Stores all leads inside WordPress and sends an email notification.

2. **Salespeople Hiring Form**
   - Asks skills, experience, goals, etc.
   - Segments into:
     - Invite to interview.
     - Keep in talent pool.
     - Reject politely.
   - Uses different end messages per segment.

3. **Market Research / Survey**
   - Collects data, may not need segmentation.
   - Shows simple thank-you screen.

---

## 3. Functional Requirements

### 3.1 WordPress Integration

**FR-1: Custom Post Types**

1. **Form CPT**
   - Name: `op_form`
   - Label: “OP Forms”
   - Visibility:
     - Not publicly viewable as a single post.
     - Managed via WordPress admin menu.
   - Supports:
     - Title (form name).
   - Used to store:
     - Form builder configuration (questions, segments).
     - Form-level settings (notifications, segmentation toggle).

2. **Lead CPT**
   - Name: `op_form_lead`
   - Label: “OP Leads”
   - Visibility:
     - Not publicly viewable.
     - Managed via WordPress admin.
   - Supports:
     - Title (lead label, typically full name).
   - Used to store:
     - Linked form ID.
     - Answers.
     - Segment assignment.
     - Extracted phone.

---

### 3.2 Admin – Form Builder

**FR-2: Form Builder Meta Box**

Each `op_form` edit screen must display a **Form Builder** meta box which:

- Shows a **visual list of questions**.
- Allows:
  - Adding a question.
  - Editing question fields.
  - Deleting a question.
  - Reordering questions (e.g., up/down buttons).

**Question data model (per question):**

- `id` (string):
  - Unique per form.
  - Editable.
  - Used for:
    - Conditions.
    - Storage.
    - Future API integrations.
  - Examples: `full_name`, `phone`, `income_level`, `ready_to_invest_30_days`.

- `label` (string):
  - Human-readable question text shown to the user.

- `type` (enum):
  - Values:
    - `short_text`
    - `long_text`
    - `phone`
    - `email`
    - `number`
    - `single_choice`
    - `multiple_choice`
    - `dropdown`

- `required` (boolean):
  - If true, user must answer before progressing.

- `caption` (string, optional):
  - Helper text displayed under the question, similar to Jotform’s description.

- `options` (array of `{ label, value }`):
  - Only used for:
    - `single_choice`
    - `multiple_choice`
    - `dropdown`.
  - `label` is what user sees.
  - `value` is what is stored and used in conditions.

- `next` (string, optional):
  - Controls flow:
    - If set to a **valid question ID**, the form jumps to that question after this one.
    - If set to `"end"`, the form ends after this question.
    - If empty:
      - Default is to go to the next question in array order, or end if this is the last question.

**FR-3: Question Types**

All the following must be supported in the builder and frontend:

1. **Short Text (`short_text`)**
   - Single-line input.

2. **Long Text (`long_text`)**
   - Multi-line textarea.

3. **Phone (`phone`)**
   - Input type `tel`.

4. **Email (`email`)**
   - Input type `email`.

5. **Number (`number`)**
   - Input type `number`.

6. **Single Choice (`single_choice`)**
   - Radio buttons; one value allowed.

7. **Multiple Choice (`multiple_choice`)**
   - Checkboxes; multiple values allowed.

8. **Dropdown (`dropdown`)**
   - Single selection from a `<select>` element.

**FR-4: Config Storage**

- The entire builder configuration is stored as JSON in post meta:
  - Meta key: `_op_form_config`.
- JSON includes:
  - `questions`: array of question objects (as above).
  - `segmentsEnabled`: boolean.
  - `segments`: array of segment objects (see Section 3.3).

---

### 3.3 Admin – Form Settings & Segmentation

**FR-5: Form Settings Meta Box**

Each `op_form` edit screen must include a **Form Settings** meta box with:

- `notify_email` (string):
  - Email address for notifications.
  - Default to WordPress admin email on new forms.

- `segmentation_enabled` (boolean):
  - Checkbox to enable/disable segmentation for this form.

These settings are stored as an array in meta key: `_op_form_settings`.

**FR-6: Segmentation Configuration**

When `segmentation_enabled` (or `segmentsEnabled` in config) is true, the builder must allow managing **segments** in the form configuration.

**Segment data model:**

- `id` (string):
  - Machine-readable segment ID.  
  - Examples: `highly_qualified`, `warm`, `unqualified`.

- `name` (string):
  - Display name for internal use in admin.

- `conditions` (array):
  - Each condition is:
    - `{ questionId: string, op: string, value: string }`
  - `questionId`:
    - Must reference a valid question `id`.
  - `op`:
    - For v1:
      - `equals`
      - `not_equals`
  - `value`:
    - Value to compare against the stored answer (as stored in `answers[questionId]`).

- `behavior` (string):
  - Allowed values:
    - `thankyou`
    - `redirect`

- `ctaTitle` (string, optional; for `thankyou` behavior):
  - Title for the thank-you screen.

- `ctaDesc` (string, optional; for `thankyou` behavior):
  - Description text under the title.

- `ctaBtnLabel` (string, optional; for `thankyou` behavior):
  - Label for CTA button.

- `ctaBtnUrl` (string, optional; for `thankyou` behavior):
  - URL target for CTA button.

- `redirectUrl` (string, optional; for `redirect` behavior):
  - URL to redirect to immediately after submission.

**Segmentation evaluation rules:**

- Used when the form is submitted:
  - If segmentation is disabled or no segments exist:
    - `segmentId = null` (no segment).
  - If enabled:
    - Iterate segments **in array order**.
    - For each segment:
      - Evaluate all `conditions` as a logical AND:
        - For each condition:
          - Read `val = answers[questionId]`.
          - If `op === "equals"` → require `val === value`.
          - If `op === "not_equals"` → require `val !== value`.
      - The **first** segment where all conditions match becomes the assigned segment.
    - If no segment matches:
      - `segmentId = null` (fallback).

---

### 3.4 Frontend – Form Display & Flow

**FR-7: Shortcode Embedding**

- Provide a shortcode: `[op_form id="FORM_ID"]`.

Behavior:

- Looks up the `op_form` by ID.
- Loads `_op_form_config`.
- Renders a container element:

  ```html
  <div class="op-form-wrapper"
       data-form-id="FORM_ID"
       data-form-config="...JSON-encoded-config...">
    <!-- Frontend JS will render the steps -->
  </div>
  ```

- If form or config not found, render a simple error message.

**FR-8: UI Style Requirements**

- One question per “page” (step).
- Elements:
  - Progress indicator: e.g., “2 / 7”.
  - Question label.
  - Caption/helper text.
  - Input controls.
  - Navigation:
    - “Next” button (primary).
    - “Back” button on all steps except the first.
- Layout:
  - Minimalist, Typeform-inspired.
  - Centered, mobile-friendly card.

**FR-9: Frontend Logic**

Frontend script responsibilities:

- Parse JSON config from `data-form-config`.
- Maintain:
  - `currentIndex` (index in `questions` array).
  - `answers` object: `{ [questionId]: value }`.

- Behavior:

  1. **Initial state**:
     - Start at `currentIndex = 0`.

  2. **Render current question**:
     - Based on `questions[currentIndex]`.
     - Pre-fill with `answers[q.id]` if user visited this question before.

  3. **Collect answer**:
     - For scalar types (`short_text`, `long_text`, `phone`, `email`, `number`, `dropdown`):
       - Retrieve a single value (string/number).
     - For `single_choice`:
       - Retrieve chosen option `value`.
     - For `multiple_choice`:
       - Retrieve array of selected option `value`s.

  4. **Validation**:
     - If `required` is false: skip validation.
     - If `required` is true:
       - For scalar: value must be non-empty.
       - For multiple choice: at least one option must be selected.
       - If invalid: show a simple error (e.g., alert or inline message) and block navigation.

  5. **Save answer**:
     - Save into `answers[q.id]`.

  6. **Determine next question**:
     - If current question has `next`:
       - If `next === "end"` → finish form.
       - Else if `next` matches an existing question `id` → jump to that question.
       - Else → finish as a fallback.
     - If no `next`:
       - Default: go to `currentIndex + 1`.
       - If this was the last question → finish form.

  7. **Back navigation**:
     - If “Back” is clicked and `currentIndex > 0`:
       - Decrement `currentIndex`.
       - Re-render previous question with saved `answers`.

**FR-10: Completion Behavior (Thank-You / Redirect)**

Upon completion:

1. **Evaluate segment**:
   - Use segmentation rules from Section 3.3.
   - Determine `segmentId` and segment object (or `null`).

2. **Behavior**:
   - If segment exists AND `segment.behavior === "redirect"` AND `redirectUrl` is present:
     - Send AJAX request to save submission.
     - After request completes (success or failure), redirect to `redirectUrl`.
   - Otherwise (segment is null OR behavior is `"thankyou"` or missing):
     - Render an in-form **thank-you screen**:
       - Title:
         - Use `segment.ctaTitle` if segment exists and this is set.
         - Else a generic default (e.g., “Asante kwa kujibu maswali.”).
       - Description:
         - Use `segment.ctaDesc` if present.
       - Optional CTA button:
         - If `ctaBtnLabel` and `ctaBtnUrl` set → display button linking to `ctaBtnUrl`.
     - In parallel, send AJAX request to save submission.

---

### 3.5 Submission Storage & Notification

**FR-11: AJAX Submission Endpoint**

- Create WordPress AJAX actions:

  - `wp_ajax_op_forms_submit`
  - `wp_ajax_nopriv_op_forms_submit`

- Request payload:

  - `formId` (int): ID of `op_form`.
  - `answers` (object): dictionary `{ questionId: value }`, where value is either scalar or array.
  - `segment` (string): assigned segment ID or empty.

- Behavior:

  1. Validate payload (basic checks: `formId` present, `answers` non-empty).
  2. Create a new `op_form_lead` post:
     - `post_title`:
       - If possible, use extracted full name.
       - Else: `Lead from Form #<formId>`.
     - Store as `publish` (can be changed later to `private` if desired).
  3. Extract useful fields:
     - `full_name`:
       - From the first question whose `id` contains `"name"` (case-insensitive).
     - `phone`:
       - From first question whose `id` contains `"phone"` or `"simu"` (case-insensitive).
  4. Save meta:
     - `_op_form_id` (int).
     - `_op_answers` (full `answers` object).
     - `_op_segment` (string).
     - `_op_phone` (string).
  5. Send email (see FR-12).
  6. Return JSON response:
     - On success: `{ success: true, message: "Submitted successfully." }`.
     - On failure: `{ success: false, message: "Error message." }`.

**FR-12: Email Notification**

- After lead is saved:
  - Load `_op_form_settings` → `notify_email`.
  - If missing, default to WordPress admin email.

- Send an email using `wp_mail()`:

  - Subject:
    - `"New lead from OP Form #<formId> [<segmentId>]"`  
      (Include segment ID only if not empty.)
  - Body (plain text):
    - Form ID.
    - Segment ID (or “None”).
    - Full name (if extracted).
    - Phone (if extracted).
    - “Answers:” followed by lines:
      - `<questionId>: <value>`

- For v1, email is sent for **every submission**, regardless of segment.

---

### 3.6 Leads Management (Admin)

**FR-13: Global Leads List**

- Use the `op_form_lead` CPT’s WordPress admin list as the primary view.
- Add columns:
  - Lead title.
  - Date.
  - Form ID (or form title).
  - Segment (from `_op_segment`).
  - Phone (from `_op_phone`).

**FR-14: Per-Form Leads Access**

- On the `op_form` edit screen, optionally provide a link or note:
  - “View leads for this form” linking to filtered `op_form_lead` list.
- Implementation may use a custom filter or query parameter to filter leads by `_op_form_id`.

---

## 4. Non-Functional Requirements

**NFR-1: Performance**

- Forms should load quickly and rely primarily on:
  - Static JSON config in `data-*` attribute.
  - Lightweight JS and CSS.
- No unnecessary external requests in v1.

**NFR-2: Security & Sanitization**

- Sanitize all user inputs:
  - `formId`, `answers`, `segment` in AJAX handler.
- Escape all outputs in HTML to prevent XSS:
  - Use `esc_html`, `esc_attr`, etc.
- Only use capabilities allowed for normal WordPress admins.

**NFR-3: Compatibility**

- Target current stable WordPress version at time of development.
- Use jQuery if convenient (bundled with WordPress), or vanilla JS.
- Avoid dependencies on third-party PHP libraries.

**NFR-4: UX**

- Admin UX:
  - Clean and minimal.
  - Builder should be understandable without reading documentation.
- Frontend UX:
  - Mobile-responsive.
  - Accessible enough for typical use (basic labels, button semantics).

---

## 5. Future Enhancements (Not in v1, but Design-Aware)

The architecture should make it easy to add:

1. **WhatsApp Cloud API Integration**
   - Global settings page for:
     - WhatsApp Business Phone Number ID.
     - WhatsApp Access Token.
     - Admin WhatsApp number for notifications.
   - Per-form settings to control:
     - Which segments trigger WhatsApp alerts.
   - Submission handler hooks into a WhatsApp-send function.

2. **ProfitPulse (ProfitsPlus) API**
   - Global settings for API base URL and credentials.
   - Per-form settings to enable pushing qualified leads.
   - Submission handler posts full lead data and segment to the external API.

3. **Advanced Logic**
   - More complex branching rules.
   - Scoring system combining multiple answers into a numeric score, then mapping to segments.

4. **Spam Protection**
   - Honeypot fields.
   - Basic rate limiting.
   - Optional integration with reCAPTCHA or similar.

---

## 6. Acceptance Criteria (v1)

1. I can install and activate the plugin in WordPress.
2. I see an “OP Forms” menu in the admin.
3. I can:
   - Create a new form.
   - Add several questions of different types.
   - Mark some as required.
   - Add options for choice-based questions.
   - Optionally enable segmentation and define 2–3 segments with conditions.
4. I can embed the form on a page using `[op_form id="X"]`.
5. On the frontend:
   - I see one question per page.
   - I can navigate Next/Back.
   - Required fields prevent Next when empty.
   - At the end, I see:
     - A thank-you screen or I am redirected, depending on the segment configuration.
6. Submitting the form:
   - Creates an `op_form_lead` entry with:
     - Linked form ID.
     - Answers.
     - Segment (if any).
   - Sends an email to the configured notification email with basic lead info.
7. I can view all leads under “OP Leads” and see:
   - Form reference.
   - Segment.
   - Phone.
   - Date.
8. No fatal PHP errors or obvious security issues occur under normal usage.

---

**End of PRD – OP Forms v1**
