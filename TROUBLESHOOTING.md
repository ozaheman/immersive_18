# Email System - Quick Troubleshooting Guide

## Issue: CORS Error - "Cross-Origin Request Blocked"

### Root Cause
The backend server is not running on port 3000, or CORS is not properly configured.

### Solution
1. **Start the backend server:**
   ```bash
   # Option A - Double-click (Windows)
   start-email-server.bat
   
   # Option B - Command line
   node email-server.js
   
   # Option C - PowerShell
   ./start-email-server.ps1
   ```

2. **Verify it's running:**
   - You should see a startup message with ✅ indicators
   - Check `http://localhost:3000/api/health` in your browser
   - It should return: `{"status":"ok","message":"Email Backend Service Running"}`

---

## Issue: "No active Email Backend detected on port 3000"

### Root Cause
Backend server is not running or not accessible.

### Checklist
- [ ] Is Node.js installed? Run: `node --version`
- [ ] Is the backend started? Check for terminal window with email server
- [ ] Is port 3000 in use? Try: `netstat -ano | findstr :3000` (Windows)
- [ ] Is firewall blocking it? Check Windows Defender Firewall

### Solution
```bash
# Kill any process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <process_id> /F

# Or use a different port in email-server.js
# Change: const PORT = process.env.PORT || 3000;
# To:     const PORT = process.env.PORT || 3001;
```

---

## Issue: "405 Method Not Allowed"

### Root Cause
The frontend is trying to reach a static file server (port 5500) instead of the Node.js backend (port 3000).

### Solution
Make sure you're:
1. ✓ Running `node email-server.js` on port 3000
2. ✓ Accessing the page from a web server OR via `file://` protocol
3. ✓ Email client is configured to use `http://localhost:3000`

---

## Issue: SMTP Authentication Failed

### Root Cause
Invalid email credentials or incorrect SMTP settings.

### Gmail Solution
1. Use your full Gmail address: `your-email@gmail.com`
2. **Don't use your Gmail password!** Use an App Password instead:
   - Go to: https://myaccount.google.com/apppasswords
   - Sign in with your Google account
   - Select "Mail" and "Windows Computer"
   - Copy the 16-character password
   - Use this in the Email Settings

3. SMTP Settings for Gmail:
   ```
   Server: smtp.gmail.com
   Port: 587
   Email: your-email@gmail.com
   Password: 16-char app password
   TLS: ✓ Enabled
   ```

### Outlook Solution
1. Email: Your full Outlook email address
2. Password: Your Microsoft account password (or app-specific if 2FA enabled)
3. SMTP Settings:
   ```
   Server: smtp.office365.com
   Port: 587
   Email: your-email@outlook.com
   Password: Your password
   TLS: ✓ Enabled
   ```

### Yahoo Mail Solution
1. Email: Your Yahoo email address
2. Password: Generate an app password:
   - Go to: https://login.yahoo.com/
   - Account Security → Generate app password
   - Use the generated password

3. SMTP Settings:
   ```
   Server: smtp.mail.yahoo.com
   Port: 587
   Email: your-email@yahoo.com
   Password: Generated app password
   TLS: ✓ Enabled
   ```

---

## Issue: Email Marked as Spam

### Root Cause
Missing or incorrect email headers, or sender domain reputation issues.

### Solutions
1. **Verify Email Headers** (backend adds automatically)
   - X-Priority
   - X-Mailer
   - List-Unsubscribe
   - MIME-Version

2. **Domain Configuration** (if using your own domain)
   - Set up SPF records
   - Set up DKIM records
   - Set up DMARC policy
   - (Ask your domain registrar or hosting provider)

3. **Sending Best Practices**
   - Use a professional email address
   - Don't send too many emails too quickly
   - Test with your own email first
   - Ask recipients to mark emails as "Not Spam"

4. **Email Content**
   - Avoid ALL CAPS
   - Don't include suspicious links
   - Use HTML formatting properly
   - Include unsubscribe information

---

## Issue: "Connection Timeout" or Email Takes Too Long

### Root Cause
Network latency, SMTP server slow, or too many emails at once.

### Solutions
1. **Increase Timeout** (in email-server.js, lines 37-38):
   ```javascript
   connectionTimeout: 10000,  // 10 seconds
   socketTimeout: 10000,      // 10 seconds
   ```

2. **Send in Batches**
   - Don't send more than 100-200 emails at once
   - Add delays between batches
   - Use group email feature (it adds 500ms delays)

3. **Check Network**
   - Test internet connection
   - Try a different SMTP server
   - Check if ISP is blocking port 587

---

## Issue: "Backend running but emails not sending"

### Debugging Steps
1. **Check Backend Logs**
   - Look at the terminal where you started the server
   - Should see error messages there

2. **Test Single Email First**
   - Don't start with group emails
   - Use email-test.html for isolated testing

3. **Verify SMTP Credentials**
   - Click "Test Connection" button
   - If it fails, your credentials are wrong

4. **Check Browser Console**
   - Right-click → Inspect Element → Console tab
   - Look for error messages
   - Screenshot and save for support

---

## Issue: Files Not Attaching or "File Too Large"

### Root Cause
File size exceeds 5MB limit or wrong file format.

### Solutions
1. **File Size Limit** (in email-server.js, line 19):
   ```javascript
   limits: { fileSize: 5 * 1024 * 1024 } // 5MB
   // To increase to 10MB:
   // limits: { fileSize: 10 * 1024 * 1024 }
   ```

2. **Compress Files**
   - Use WinZip or 7-Zip to compress
   - Keep under 5MB

3. **Supported Files**
   - PDF, Images (PNG, JPG), Documents (DOC, XLSX)
   - Text files (TXT, CSV)
   - Archives (ZIP, RAR)

---

## Issue: "Cannot find module 'nodemailer'"

### Root Cause
Dependencies not installed properly.

### Solution
```bash
# Reinstall dependencies
npm install

# Or clean install
rm -r node_modules
npm install

# On Windows:
rmdir /s node_modules
npm install
```

---

## Performance Monitoring

### Check Server Health
```javascript
// In browser console:
fetch('http://localhost:3000/api/health')
  .then(r => r.json())
  .then(data => console.log(data))
```

### Monitor Email Sending
- Look for "Batch Send Report" after group emails
- Check success/failure count
- Review detailed results with each recipient's status

---

## Advanced Troubleshooting

### Enable Debug Mode
1. Edit `email-server.js` line 37:
   ```javascript
   logger: false,  // Set to true
   debug: false,   // Set to true
   ```

2. Restart server and check console for detailed logs

### Test Email Sending Directly
```bash
# Use this to test (requires curl)
curl -X POST http://localhost:3000/api/send-email \
  -F "to=test@example.com" \
  -F "subject=Test" \
  -F "message=Hello" \
  -F "smtpConfig={\"server\":\"smtp.gmail.com\",\"port\":\"587\",\"user\":\"your@email.com\",\"pass\":\"password\",\"secure\":true}"
```

---

## Getting Help

1. **Check logs** - Both browser console and backend terminal
2. **Test connection** - Use "Test SMTP Connection" button
3. **Use test page** - Open `email-test.html` for isolated testing
4. **Check documentation** - See `EMAIL_SETUP_GUIDE.md`
5. **Restart** - Sometimes a fresh start solves issues
   - Stop backend (Ctrl+C)
   - Close browser tab
   - Start backend again
   - Refresh browser page

---

## Quick Health Check

Run this periodically to ensure everything is working:

1. Backend running? `curl http://localhost:3000/api/health`
2. SMTP configured? "Test Connection" button returns ✓
3. Can send test email? Use email-test.html
4. Can send group email? Try with 2-3 test addresses

---

**Last Updated:** May 2026
**System Version:** Urban Axis Email v1.0
