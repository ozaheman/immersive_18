# Email System Setup Guide

## Overview
This is a secure, multi-device email solution for project managers to send individual and group emails with progress tracking.

## Features
✅ **Group Email Support** - Send to multiple recipients at once  
✅ **Progress Tracking** - Real-time feedback on email sending status  
✅ **Attachment Support** - Up to 5MB per file  
✅ **CORS Enabled** - Works across different ports and domains  
✅ **Spam Prevention** - Proper email headers prevent spam detection  
✅ **Secure SMTP** - TLS/SSL support for major providers  
✅ **Error Recovery** - Queue system for failed emails  

## System Requirements
- Node.js 14+ (Download: https://nodejs.org/)
- npm (comes with Node.js)
- Python 2.7 or 3.x (for building native modules)
- 100MB free disk space

## Installation Steps

### Step 1: Install Dependencies
```bash
cd "d:\Heman_desktop\Codes\office tools\v20-imm"
npm install
```

### Step 2: Configure SMTP Settings
Open `site_index.html` in your browser and navigate to the Email Settings section.

#### Recommended Email Providers:

**Gmail:**
- SMTP Server: `smtp.gmail.com`
- Port: `587`
- Email: Your Gmail address
- App Password: [Get 16-char password](https://myaccount.google.com/apppasswords)
- Enable TLS: ✓

**Outlook/Office365:**
- SMTP Server: `smtp.office365.com`
- Port: `587`
- Email: Your Outlook email
- Password: Your account password
- Enable TLS: ✓

**Yahoo Mail:**
- SMTP Server: `smtp.mail.yahoo.com`
- Port: `587`
- Email: Your Yahoo email
- App Password: [Generate here](https://login.yahoo.com/)
- Enable TLS: ✓

**Custom/On-Premises:**
- Enter your server details
- Typically Port: 25, 465, or 587
- TLS: Check with your admin

### Step 3: Start the Backend Server
Run one of the following:

**Option A (Recommended - Windows):**
```bash
# Double-click this file:
start-email-server.bat
```

**Option B (Command Line):**
```bash
node email-server.js
```

**Option C (PowerShell):**
```powershell
node email-server.js
```

You should see:
```
╔════════════════════════════════════════════════════════════════╗
║         Email Backend Server - Urban Axis v1.0                ║
╠════════════════════════════════════════════════════════════════╣
║  Status: ✅ Running                                             ║
║  Port: 3000                                                     ║
║  CORS: Enabled (localhost:5500, 127.0.0.1:5500)               ║
...
```

## Usage

### Single Email
1. Open the Email Client in site_index.html
2. Click "Send Email" tab
3. Fill in recipient, subject, and message
4. Add attachments (optional)
5. Click "Send Email"

### Group Email
1. Open the Email Client
2. Click "Send Group Email" tab
3. Enter email addresses (comma or newline separated):
   ```
   john@company.com
   jane@company.com
   manager@company.com
   ```
4. Add subject and message
5. Click "Send Group Email"
6. Monitor progress in real-time

### Test Connection
1. Click "Test SMTP Connection" in settings
2. If successful, you'll see a confirmation
3. If failed, check your SMTP settings

## Troubleshooting

### Error: "No active Email Backend detected on port 3000"
**Solution:**
- Make sure you ran `node email-server.js` or `start-email-server.bat`
- Check that port 3000 is not blocked by firewall
- Check that Node.js is installed: `node --version`

### Error: "CORS request did not succeed"
**Solution:**
- Backend server must be running on port 3000
- Browser and server must be able to communicate
- On Windows, allow Node.js through firewall:
  - Windows Defender Firewall → Allow an app
  - Find Node.js and check Private networks

### Error: "405 Method Not Allowed"
**Solution:**
- Don't serve emails from a static file server (port 5500)
- Use the Node.js backend (port 3000)
- Make sure email-server.js is in the correct directory

### Error: "SMTP authentication failed"
**Solution:**
- Verify your email address and password
- Gmail: Use a 16-character App Password, not your regular password
- Outlook: Use your app-specific password if 2FA is enabled
- Check SMTP server address (no spaces, correct format)

### Error: "Email sent but appears as spam"
**Solution:**
- The system automatically adds proper email headers
- Configure SPF, DKIM, DMARC records for your domain
- Don't send to too many recipients too quickly
- Use a professional email address with your domain

## Architecture

```
Frontend (site_index.html)
    ↓
JavaScript Email Client (email-client.js)
    ↓
CORS-Enabled Backend (email-server.js on port 3000)
    ↓
Nodemailer SMTP
    ↓
Email Provider (Gmail, Outlook, etc.)
    ↓
Recipients' Inboxes
```

## Security Best Practices

1. **Protect Credentials**
   - Never share your SMTP password
   - Settings are stored locally in browser
   - Use App Passwords instead of account passwords

2. **Verify Recipients**
   - Double-check email addresses before sending
   - Test with a small group first

3. **File Attachments**
   - Maximum 5MB per file
   - Avoid executable files (.exe, .msi, etc.)
   - Scan files for viruses before attaching

4. **Backend Security**
   - Run on internal network only
   - Don't expose port 3000 to internet
   - Use firewall to restrict access

## API Endpoints (for developers)

```
GET  /api/health              - Check server status
POST /api/validate-email      - Test SMTP configuration
POST /api/send-email          - Send single email
POST /api/send-batch          - Send emails in batch (with progress)
```

## Performance Tips

- Send batches of max 100-200 emails per request
- Add 500ms delay between emails to avoid rate limiting
- Gmail allows ~500 emails/day per account
- Outlook allows ~10,000 emails/day per account

## Multi-Device Usage

The email system works on any device:
- **Desktop:** Windows, Mac, Linux
- **Mobile:** Access via browser on Android/iOS
- **Remote:** Access from any machine on the network

Just ensure:
- All devices can reach the port 3000 server
- Use correct server IP/hostname (not localhost from remote devices)

## Support Resources

- Nodemailer Docs: https://nodemailer.com/
- Google App Passwords: https://support.google.com/accounts/answer/185833
- Microsoft 365 Authentication: https://learn.microsoft.com/en-us/exchange/client-developer/legacy-protocols/how-to-authenticate-an-imap-pop-smtp-application-by-using-oauth

## Common Questions

**Q: Can I use this without Node.js?**  
A: No, the backend requires Node.js. However, there are no licensing costs.

**Q: What if my SMTP provider requires OAuth2?**  
A: This version supports basic authentication. For OAuth2, contact support.

**Q: Can I increase the file size limit?**  
A: Yes, edit `email-server.js` line 19: `limits: { fileSize: 10 * 1024 * 1024 }` for 10MB

**Q: How many emails can I send?**  
A: Depends on your email provider's rate limits. Typically 100-500 per hour.

**Q: Can I schedule emails?**  
A: Not currently. The queue system allows staging, but actual sending is immediate.

## Version History

- v1.0 (May 2026): Initial release with group email support, batch sending, progress tracking

---

**Need Help?** Check the diagnostic panel in the Email Client for real-time status information.
