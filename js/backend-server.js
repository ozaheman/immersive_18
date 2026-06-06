// backend-server.js - Consistently working version provided by user
// Install: npm install express nodemailer multer cors

const express = require('express');
const nodemailer = require('nodemailer');
const multer = require('multer');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Helper: Parse SMTP config and create a transporter
function createTransporter(smtp) {
    const port = parseInt(smtp.port) || 587;
    const isSecure = port === 465;

    return nodemailer.createTransport({
        host: smtp.server,
        port: port,
        secure: isSecure,
        auth: {
            user: smtp.user,
            pass: smtp.pass
        },
        tls: {
            rejectUnauthorized: false
        },
        connectionTimeout: 30000,
        greetingTimeout: 30000,
        socketTimeout: 30000
    });
}

// API endpoint to send email
app.post('/api/send-email', upload.any(), async (req, res) => {
    try {
        const { to, cc, subject, message, smtpConfig } = req.body;
        const smtp = JSON.parse(smtpConfig);
        const attachments = req.files || [];

        console.log(`[SEND] To: ${to}, Server: ${smtp.server}:${smtp.port}, User: ${smtp.user}`);

        const transporter = createTransporter(smtp);
        await transporter.verify();

        const mailOptions = {
            from: `"ERP System" <${smtp.user}>`,
            to: to,
            cc: cc || undefined,
            subject: subject,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>${subject}</h2>
                    <div style="margin: 20px 0;">${message.replace(/\n/g, '<br>')}</div>
                    <hr>
                    <small>Sent from ERP Email Client</small>
                </div>
            `,
            attachments: attachments.map(file => ({
                filename: file.originalname,
                path: file.path
            }))
        };

        const info = await transporter.sendMail(mailOptions);
        
        attachments.forEach(file => {
            require('fs').unlink(file.path, (err) => {
                if (err) console.error('Error deleting temp file:', err);
            });
        });

        res.json({ success: true, messageId: info.messageId, timestamp: new Date().toISOString() });
        
    } catch (error) {
        console.error('[SEND ERROR]', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
});

/**
 * POST /api/send-batch
 * New: Handle multiple recipients more efficiently
 */
app.post('/api/send-batch', upload.any(), async (req, res) => {
    try {
        let { recipients, subject, message, smtpConfig } = req.body;
        if (typeof recipients === 'string') recipients = JSON.parse(recipients);
        const smtp = JSON.parse(smtpConfig);
        const attachments = req.files || [];

        const transporter = createTransporter(smtp);
        await transporter.verify();

        const results = [];
        for (let i = 0; i < recipients.length; i++) {
            const email = recipients[i];
            try {
                await transporter.sendMail({
                    from: `"ERP System" <${smtp.user}>`,
                    to: email,
                    subject,
                    html: message,
                    attachments: attachments.map(file => ({ filename: file.originalname, path: file.path }))
                });
                results.push({ email, status: 'sent' });
            } catch (err) {
                results.push({ email, status: 'failed', error: err.message });
            }
        }

        // Cleanup
        attachments.forEach(file => {
            require('fs').unlink(file.path, (err) => {});
        });

        const successful = results.filter(r => r.status === 'sent').length;
        res.json({ success: true, summary: { total: recipients.length, successful, failed: recipients.length - successful }, results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// API endpoint to validate SMTP settings
app.post('/api/validate-email', upload.any(), async (req, res) => {
    try {
        const { smtpConfig } = req.body;
        const smtp = JSON.parse(smtpConfig || '{}');
        const transporter = createTransporter(smtp);
        await transporter.verify();
        res.json({ success: true, message: 'Connection verified successfully' });
    } catch (error) {
        console.error('[VALIDATE ERROR]', error.code, error.message);
        let msg = error.message;
        if (error.code === 'ETIMEDOUT') msg = 'Connection timed out. Check your SMTP server and port.';
        if (error.code === 'EAUTH') msg = 'Authentication failed. Check your user and app password.';
        res.status(500).json({ success: false, message: msg });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Email backend server running on http://localhost:${PORT}`);
});