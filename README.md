# OP Forms

A WordPress plugin that provides a Typeform-style, one-question-per-page form builder with conditional logic and segmentation.

## Features

- **Multi-step Forms**: One question per screen with smooth navigation
- **Visual Form Builder**: Non-technical, drag-and-drop interface in WordPress admin
- **Question Types**:
  - Short Text
  - Long Text
  - Phone
  - Email
  - Number
  - Single Choice (Radio)
  - Multiple Choice (Checkbox)
  - Dropdown
- **Conditional Logic**: Jump to specific questions or end the form based on answers
- **Segmentation**: Automatically segment leads based on their answers
- **Custom CTAs**: Different thank-you messages or redirects per segment
- **Lead Management**: Store all submissions in WordPress with detailed views
- **Email Notifications**: Automatic notifications for each submission
- **Mobile Responsive**: Beautiful, Typeform-inspired UI that works on all devices

## Installation

1. Upload the `op-forms` folder to `/wp-content/plugins/`
2. Activate the plugin through the 'Plugins' menu in WordPress
3. You'll see two new menu items: "OP Forms" and "OP Leads"

## Usage

### Creating a Form

1. Go to **OP Forms** → **Add New**
2. Enter a form title
3. Click **Add Question** to add your first question
4. Configure each question:
   - **Question ID**: Machine-readable identifier (e.g., `full_name`, `phone`)
   - **Label**: The question text shown to users
   - **Type**: Choose from 8 question types
   - **Caption**: Optional helper text
   - **Required**: Toggle whether the question is mandatory
   - **Options**: For choice-based questions (radio, checkbox, dropdown)
   - **Next Question**: Control conditional flow
5. Click **Edit** on each question to expand and configure it
6. Use the ↑ ↓ buttons to reorder questions
7. Set the **Notification Email** in the Form Settings box (sidebar)
8. **Publish** the form

### Adding Segmentation

1. In the form builder, check **Enable Segmentation**
2. Click **Add Segment** to create a segment
3. Configure each segment:
   - **Segment ID**: Machine-readable ID (e.g., `highly_qualified`)
   - **Name**: Display name for admin
   - **Conditions**: Add rules that must ALL match (AND logic)
     - Select question, operator (equals/not equals), and value
   - **Behavior**: Choose "Thank You Screen" or "Redirect"
   - For Thank You: Set title, description, button label and URL
   - For Redirect: Set redirect URL
4. Segments are evaluated in order - first matching segment wins

### Embedding a Form

1. After publishing, copy the shortcode from the **Shortcode** meta box
2. Paste it into any page or post: `[op_form id="123"]`
3. The form will appear on the frontend with your custom styling

### Viewing Leads

1. Go to **OP Leads** to see all submissions
2. View columns for: Lead name, Form, Segment, Phone, Date
3. Click on a lead to view full details and all answers

## Conditional Logic Examples

### Example 1: Skip Questions
Set a question's "Next Question" to jump ahead based on context:
- Question 1: "Do you own a business?" → If yes, go to Question 3
- Question 2: (skipped if yes above)
- Question 3: "What's your revenue?"

### Example 2: End Early
Set "Next Question" to "End form" to complete the form early based on answers.

## Segmentation Examples

### Example: Lead Qualification

**Segment 1: Highly Qualified**
- Conditions:
  - `ready_to_invest` equals `yes`
  - `income_level` equals `100k+`
- Behavior: Thank You Screen
- CTA: "Book Your Free Consultation" → link to calendar

**Segment 2: Warm**
- Conditions:
  - `ready_to_invest` equals `maybe`
- Behavior: Redirect
- URL: https://yoursite.com/whatsapp-group

**Segment 3: Unqualified**
- Conditions:
  - `ready_to_invest` equals `no`
- Behavior: Thank You Screen
- CTA: "Join Free Community" → link to free resources

## Field Extraction

The plugin automatically extracts these fields from answers for easy viewing:

- **Full Name**: From any question ID containing "name", "full_name", or "jina"
- **Phone**: From any question ID containing "phone", "simu", "tel", or "mobile"

Make sure to use these keywords in your question IDs for automatic extraction.

## Email Notifications

Every form submission sends an email containing:
- Form name and ID
- Segment (if matched)
- Extracted name and phone
- All question IDs and answers
- Link to view the lead in admin

Configure the notification email in **Form Settings** (defaults to WordPress admin email).

## Requirements

- WordPress 5.0 or higher
- PHP 7.0 or higher
- jQuery (bundled with WordPress)

## Future Enhancements

The architecture is prepared for:
- WhatsApp Cloud API integration
- ProfitPulse API integration
- Advanced scoring systems
- Enhanced spam protection

## Support

For issues or questions, refer to the PRD.md file in the plugin directory for detailed technical documentation.

## License

GPL-2.0+
