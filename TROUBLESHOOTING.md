# Troubleshooting Guide - OP Forms

## Issue 1: Form Shows Only Purple Background, No Questions

### Problem
The form container appears but questions don't render - just a purple background.

### Causes & Solutions

**1. JavaScript Not Loading**
- **Check**: Open browser console (F12) and look for JavaScript errors
- **Fix**: Make sure jQuery is available (bundled with WordPress)
- **Fix**: Clear WordPress cache if using a caching plugin

**2. Form Configuration Missing**
- **Check**: Go to the form in admin and make sure you've added at least one question
- **Fix**: Click "Add Question" and configure at least one question
- **Fix**: Make sure to save/update the form after adding questions

**3. Browser Console Check**
```javascript
// Open console (F12) and type:
jQuery('.op-form-wrapper').length  // Should be > 0
jQuery('.op-form-wrapper').data('form-config')  // Should show JSON
```

**4. Force Script Loading**
- The updated plugin now forces script enqueueing in the shortcode
- If still not working, try disabling other plugins temporarily

---

## Issue 2: Full-Page Mode Not Working

### Problem
The full-page URL shows a 404 or doesn't load.

### Solutions

**1. Flush Permalinks**
- Go to WordPress Admin → Settings → Permalinks
- Click "Save Changes" (don't change anything)
- Try the full-page URL again

**2. Check the URL Format**
```
Correct: http://yoursite.com/?op_form_page=1&form_id=123
Wrong:   http://yoursite.com/op-form-page/1/123
```

**3. Verify Form ID**
- Make sure the `form_id` in the URL matches your actual form ID
- Find form ID in OP Forms → All Forms (check the ID column)

---

## Issue 3: Blank/White Screen

### Causes & Solutions

**1. PHP Error**
- **Check**: Enable WordPress debug mode
- Add to `wp-config.php`:
```php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
define('WP_DEBUG_DISPLAY', false);
```
- Check `wp-content/debug.log` for errors

**2. Plugin Conflict**
- Deactivate all other plugins
- Test if form works
- Reactivate plugins one by one to find conflict

**3. Theme Conflict**
- Switch to a default WordPress theme (Twenty Twenty-Four)
- Test if form works
- If it does, your theme is conflicting

---

## Issue 4: Form Submission Not Working

### Problem
Clicking "Next" or "Submit" does nothing.

### Solutions

**1. Check Console for Errors**
- Open browser console (F12)
- Look for red error messages
- Common errors:
  - "opFormsAjax is not defined" → Script not loading
  - "403 Forbidden" → Nonce issue
  - "500 Internal Server Error" → PHP error on server

**2. Check AJAX URL**
- In console, type:
```javascript
opFormsAjax.ajaxurl  // Should show: /wp-admin/admin-ajax.php
```

**3. Rate Limit Hit**
- If you see "Too many submissions"
- Wait 1 hour, or
- Clear transients via plugin like "Transients Manager"

---

## Issue 5: Questions Not Saving in Admin

### Problem
Adding questions in admin, but they disappear after saving.

### Solutions

**1. Browser Console Errors**
- Check for JavaScript errors when clicking "Add Question"
- Common issue: Old browser version

**2. JSON Validation**
- The form config is saved as JSON
- If there's invalid data, save might fail silently
- Try:
  - Delete all questions
  - Add one simple question
  - Save
  - Add more questions one by one

**3. Server Limits**
- If form is very large, you might hit POST size limits
- Add to `.htaccess`:
```
php_value post_max_size 20M
php_value upload_max_filesize 20M
```

---

## Issue 6: Email Notifications Not Received

### Problem
Forms submit successfully but no email arrives.

### Solutions

**1. Check WordPress Email**
- WordPress emails often go to spam
- Check your spam folder

**2. Test WordPress Email**
- Install plugin: "WP Mail SMTP"
- Configure with real SMTP server (Gmail, SendGrid, etc.)
- WordPress default `wp_mail()` is often blocked by hosts

**3. Check Email Address**
- In form settings, verify notification email is correct
- Make sure it's a valid email format

**4. Check Server Logs**
- Some hosts block outgoing email
- Contact hosting support if emails never send

---

## Issue 7: Styling Conflicts

### Problem
Form looks broken or unstyled.

### Solutions

**1. CSS Specificity**
- Your theme CSS might override form styles
- Try adding `!important` to critical styles, or
- Use the full-page mode (no theme CSS)

**2. Theme CSS Reset**
- Some themes reset all styles globally
- Use full-page URL to avoid theme conflicts

**3. Custom Styling**
- Edit `assets/css/op-forms-public.css`
- Increase specificity: `.op-form-wrapper .op-form-container`

---

## Quick Diagnostic Checklist

Run through this checklist:

- [ ] WordPress version 5.0+
- [ ] PHP version 7.0+
- [ ] Plugin activated successfully
- [ ] At least one form created
- [ ] At least one question added to form
- [ ] Form is published (not draft)
- [ ] Browser console shows no errors
- [ ] jQuery is loaded on the page
- [ ] Shortcode uses correct form ID
- [ ] No caching plugin interfering

---

## Getting Debug Info

If you need to report an issue, collect this info:

1. **WordPress Version**: Admin → Dashboard (top right)
2. **PHP Version**: Admin → Tools → Site Health
3. **Browser Console Errors**: F12 → Console tab → Screenshot
4. **Form Config**:
   - Go to your form in admin
   - Click "Edit"
   - Right-click form builder area
   - "Inspect Element"
   - Find `#op-form-config-input`
   - Copy its value

5. **Plugin Version**: Check `op-forms.php` header

---

## Common Quick Fixes

### "Nothing shows up at all"
1. Verify form ID in shortcode matches actual form
2. Check if form is published
3. Add at least one question to the form

### "Purple box but no questions"
1. Open browser console (F12)
2. Look for JavaScript errors
3. Check if `jQuery` and form scripts are loading

### "Form submits but no email"
1. Check spam folder
2. Install WP Mail SMTP plugin
3. Verify notification email in form settings

### "Can't add questions in admin"
1. Check browser console for errors
2. Clear browser cache
3. Try different browser

---

## Still Having Issues?

1. **Enable Debug Mode**:
```php
// In wp-config.php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
```

2. **Check debug.log**:
```
Location: /wp-content/debug.log
```

3. **Browser Console**:
- Chrome/Edge: F12 → Console
- Firefox: F12 → Console
- Safari: Develop → Show JavaScript Console

4. **Test in Isolation**:
- Use default WordPress theme
- Disable all other plugins
- Create fresh test form

---

## Updated Plugin

If you're experiencing the blank form issue from the screenshot, download the latest version:

**Location**: `/Users/ghalyasaid/Documents/projects/op-forms.zip`

**What was fixed**:
- ✅ Script enqueuing now forced in shortcode
- ✅ Full-page template added
- ✅ Better error handling
- ✅ Improved JavaScript initialization

**How to update**:
1. Deactivate and delete old version
2. Upload new ZIP
3. Activate plugin
4. Test form
