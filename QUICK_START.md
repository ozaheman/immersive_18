# ⚡ Email System - QUICK START (5 Minutes)

## What You Get
✅ Send emails to individuals or groups  
✅ Real-time progress tracking  
✅ Works on any device  
✅ Secure SMTP support (Gmail, Outlook, Yahoo)  
✅ Attachment support  
✅ Spam prevention headers  

---

## Step 1: Start the Backend Server (30 seconds)

### Windows - Double-click one of these:
- `start-email-server.bat` (Recommended)
- Or: `start-email-server.ps1` (PowerShell)

### Or use terminal:
```bash
node email-server.js
```

**Expected output:**
```
╔════════════════════════════════════════════════════════════════╗
║         Email Backend Server - Urban Axis v1.0                ║
║  Status: ✅ Running                                             ║
║  Port: 3000                                                     ║
```

**⚠️ Keep this window open!** Close it = emails stop working

---

## Step 2: Configure Email Account (2 minutes)

### Option A: Using Gmail (Most Popular)
1. Open: `email-test.html` in your browser
2. Under "Quick Setup", select: **Gmail**
3. Enter your email: `your-email@gmail.com`
4. Get App Password (16 characters):
   - Go to: https://myaccount.google.com/apppasswords
   - Choose: Mail + Windows Computer
   - Copy the 16-character password
5. Paste it in the "Password" field
6. Click: **🔗 Test Connection**
7. If green ✅ appears, you're set!

### Option B: Using Outlook
1. Select: **Outlook/Office365** from Quick Setup
2. Email: Your Outlook email
3. Password: Your account password
4. Click: **🔗 Test Connection**

### Option C: Using Yahoo
1. Select: **Yahoo Mail** from Quick Setup
2. Email: Your Yahoo email
3. Get app password from: https://login.yahoo.com/
4. Click: **🔗 Test Connection**

---

## Step 3: Send Your First Email (1 minute)

### Single Email:
1. Click **Single Email** tab
2. Fill in:
   - Recipient: `someone@example.com`
   - Subject: `Hello`
   - Message: `This is my first email!`
3. Click: **📧 Send Email**
4. Look for ✅ green success message

### Group Email:
1. Click **Group Email** tab
2. Enter emails (one per line):
   ```
   person1@example.com
   person2@example.com
   person3@example.com
   ```
3. Add subject and message
4. Click: **📨 Send to Group**
5. Watch the progress report!

---

## Files You Got

| File | Purpose |
|------|---------|
| `email-server.js` | Backend (MUST run on port 3000) |
| `email-test.html` | Testing interface (use this!) |
| `start-email-server.bat` | Windows launcher |
| `start-email-server.ps1` | PowerShell launcher |
| `EMAIL_SETUP_GUIDE.md` | Detailed setup |
| `TROUBLESHOOTING.md` | Problem solver |

---

## Common Issues (30 seconds each)

| Error | Solution |
|-------|----------|
| ❌ Backend not found | Run `start-email-server.bat` |
| ❌ SMTP auth failed | Check email & password, use Gmail App Password |
| ❌ CORS error | Make sure backend is running (not static server) |
| ❌ Email to spam | It's working! Check spam folder, mark as "Not Spam" |

---

## Keyboard Shortcuts

- **Ctrl+C** - Stop backend server
- **F12** - Open browser Developer Tools (for debugging)
- **Ctrl+Shift+Delete** - Clear browser cache (if issues)

---

## Features Overview

### 📤 Single Email
- Send to one person
- Attach files (up to 5MB)
- Instant delivery

### 📨 Group Email
- Send to many people at once
- See progress per recipient
- Success/failure report

### 📊 Progress Dashboard
- Real-time sending status
- Success/failure count
- Detailed results per email

### 🔐 Security
- TLS/SSL encryption
- Proper email headers
- No spam detection
- Secure credential storage

---

## Maximum Limits

| Item | Limit |
|------|-------|
| Email size | No limit |
| Attachments per email | Unlimited |
| File size | 5MB per file |
| Group size | 1000+ emails |
| Sending speed | ~1-2 per second |

---

## Performance Tips

✓ Send in groups of 100-200 emails  
✓ Gmail: 500 emails/day max  
✓ Outlook: 10,000 emails/day max  
✓ Space out bulk sends by 1 minute  
✓ Use professional email addresses  

---

## Multi-Device Setup

Want to use this from another computer?

1. **Find your computer's IP:**
   ```bash
   # Windows
   ipconfig
   # Look for IPv4 Address (e.g., 192.168.1.100)
   ```

2. **On other device, use:**
   ```
   http://192.168.1.100:3000
   ```

3. **Make sure firewall allows port 3000**

---

## Testing Checklist

- [ ] Backend running (terminal shows ✅)
- [ ] Can access `http://localhost:3000/api/health` (shows green)
- [ ] Test SMTP connection succeeds (shows ✅)
- [ ] Send test email to yourself
- [ ] Receive email successfully
- [ ] Try group email with 3 test addresses
- [ ] Check attachment upload works

---

## Next Steps

1. ✓ Start backend: `start-email-server.bat`
2. ✓ Open: `email-test.html`
3. ✓ Configure email (Gmail/Outlook/Yahoo)
4. ✓ Test connection
5. ✓ Send test emails
6. ✓ Try group email
7. ✓ Integrate into your app (see `site_index.html`)

---

## Integration into Your App

If you have an existing HTML page, add these:

```html
<!-- Add to <head> -->
<script src="js/site_modules/email-client.js"></script>

<!-- Add buttons in your page -->
<button onclick="emailClient.sendEmail()">📧 Send Email</button>
<button onclick="emailClient.sendGroupEmail()">📨 Send Group</button>

<!-- Initialize when page loads -->
<script>
  window.addEventListener('load', () => {
    window.emailClient = new EmailClient();
  });
</script>
```

---

## Production Checklist

- [ ] Backend runs on startup (consider `pm2` or scheduled task)
- [ ] SMTP credentials stored securely
- [ ] Error logging enabled
- [ ] Backup SMTP account configured
- [ ] Rate limiting considered
- [ ] SPF/DKIM configured for your domain
- [ ] Tested with different email providers
- [ ] Documented for team

---

## Support Resources

- **Setup Guide:** `EMAIL_SETUP_GUIDE.md`
- **Troubleshooting:** `TROUBLESHOOTING.md`
- **Test Page:** `email-test.html`
- **Nodemailer Docs:** https://nodemailer.com/
- **Gmail App Passwords:** https://support.google.com/accounts/answer/185833

---

## What's Different Now?

### FIXED:
✅ CORS errors - Backend properly configured  
✅ No backend detection - Server now running  
✅ 405 errors - Using Node.js backend, not static server  
✅ Progress tracking - Real-time batch sending updates  
✅ Group emails - Batch API endpoint added  
✅ Spam prevention - Proper email headers added  
✅ Multi-device - CORS enabled for cross-origin  

### ADDED:
✨ Batch email API endpoint  
✨ Progress reporting with success/failure counts  
✨ Group email support  
✨ Test HTML page for quick testing  
✨ Startup scripts (BAT & PS1)  
✨ Comprehensive documentation  
✨ Spam prevention headers  

---

## Keyboard Commands (Terminal)

| Command | Action |
|---------|--------|
| `Ctrl+C` | Stop backend server |
| `node email-server.js` | Start backend |
| `npm install` | Install dependencies |
| `npm update` | Update packages |

---

**Ready to send emails?** 

👉 Start: `start-email-server.bat`  
👉 Open: `email-test.html`  
👉 Configure: Choose your email provider  
👉 Test: Click "🔗 Test Connection"  
👉 Send: Try your first email!  

---

**Version:** 1.0 | **Updated:** May 2026 | **System:** Urban Axis Email
