# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**OP Forms** is a private WordPress plugin that provides a Typeform-style, one-question-per-page form builder. It's designed for lead qualification, hiring flows, and market research with built-in segmentation capabilities.

**Key Features:**
- Multi-step forms with one question per screen
- Conditional logic and per-form segmentation
- Different CTAs/behaviors per segment (thank-you vs redirect)
- Lead storage in WordPress with email notifications
- Architecture prepared for future WhatsApp Cloud API and ProfitPulse API integration

## Architecture

### Custom Post Types

1. **Forms (`op_form`)**
   - Stores form configurations
   - Meta key `_op_form_config`: JSON containing questions array, segments, and segmentation settings
   - Meta key `_op_form_settings`: Form-level settings (notification email, segmentation toggle)

2. **Leads (`op_form_lead`)**
   - Stores form submissions
   - Meta keys:
     - `_op_form_id`: Reference to parent form
     - `_op_answers`: Full answers object
     - `_op_segment`: Assigned segment ID
     - `_op_phone`: Extracted phone number

### Data Models

**Question Object:**
```
{
  id: string,           // e.g., "full_name", "phone", "income_level"
  label: string,        // Question text shown to user
  type: enum,           // short_text, long_text, phone, email, number, single_choice, multiple_choice, dropdown
  required: boolean,
  caption: string,      // Optional helper text
  options: [{label, value}],  // For choice-based questions
  next: string          // Question ID to jump to, or "end" to finish
}
```

**Segment Object:**
```
{
  id: string,           // e.g., "highly_qualified", "warm", "unqualified"
  name: string,         // Display name
  conditions: [{        // Evaluated as logical AND
    questionId: string,
    op: string,         // "equals" or "not_equals" (v1)
    value: string
  }],
  behavior: string,     // "thankyou" or "redirect"
  ctaTitle: string,     // For thankyou behavior
  ctaDesc: string,
  ctaBtnLabel: string,
  ctaBtnUrl: string,
  redirectUrl: string   // For redirect behavior
}
```

### Frontend Architecture

- **Shortcode:** `[op_form id="X"]` embeds forms
- **Rendering:** Container div with `data-form-config` containing JSON config
- **JavaScript:** Handles multi-step navigation, validation, answer collection, and submission
- **State Management:**
  - `currentIndex`: Current question index
  - `answers`: Object mapping question IDs to values
- **Flow Control:** Questions can define custom `next` targets for conditional branching
- **Segmentation:** Evaluated client-side on completion; first matching segment wins

### Backend Architecture

**AJAX Endpoints:**
- `wp_ajax_op_forms_submit` and `wp_ajax_nopriv_op_forms_submit`
- Payload: `{formId, answers, segment}`
- Creates `op_form_lead` post, extracts name/phone, saves meta, sends email

**Email Notifications:**
- Sent via `wp_mail()` for every submission
- Subject: "New lead from OP Form #X [segmentId]"
- Includes extracted fields and all answers

## Development Guidelines

### Form Builder Implementation

The admin form builder should provide:
- Visual question list with add/edit/delete/reorder controls
- Inline editing for all question properties
- Dynamic options management for choice-based questions
- Segmentation UI that appears when enabled
- Clear mapping between question IDs and segment conditions

### Frontend UX Requirements

- One question per page (step)
- Progress indicator (e.g., "2 / 7")
- Next/Back navigation (no Back on first step)
- Minimalist, Typeform-inspired, centered layout
- Mobile-responsive design
- Pre-fill previous answers when navigating back

### Validation Rules

- Required fields block Next button when empty
- For multiple_choice: at least one option must be selected if required
- Use HTML5 input types for basic validation (email, tel, number)

### Segmentation Evaluation

- Iterate segments in array order
- First segment where ALL conditions match wins
- If no match: `segmentId = null` (fallback)
- Comparison rules:
  - `equals`: exact match
  - `not_equals`: not equal
- For multiple_choice answers (arrays), compare against individual values or serialized form

### Field Extraction

Auto-extract from answers for lead metadata:
- **full_name:** First question ID containing "name" (case-insensitive)
- **phone:** First question ID containing "phone" or "simu" (case-insensitive)

### Security

- Sanitize all inputs in AJAX handlers
- Escape all outputs (use `esc_html`, `esc_attr`)
- Validate `formId` and question IDs against actual form config
- Use WordPress capabilities for admin access control

## Future Architecture Considerations

The codebase should be structured to easily add:

1. **WhatsApp Cloud API Integration**
   - Global settings for Business Phone Number ID and Access Token
   - Per-segment WhatsApp notification triggers

2. **ProfitPulse API Integration**
   - Global API credentials settings
   - Webhook/push on qualified lead submission

3. **Advanced Segmentation**
   - Numeric scoring system
   - Complex branching with multiple condition sets
   - OR logic in addition to AND

## Out of Scope for v1

- WhatsApp/ProfitPulse API integrations (architecture only)
- Complex multi-condition logic
- Advanced spam protection (honeypot, rate limiting)
- Public marketplace packaging
