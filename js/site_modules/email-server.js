// email-server.js - Synced with backend-server.js (Working Version)
// Install: npm install express nodemailer multer cors

const express = require('express');
const nodemailer = require('nodemailer');
const multer = require('multer');
const cors = require('cors');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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

app.post('/api/send-email', upload.any(), async (req, res) => {
    try {
        const { to, cc, subject, message, smtpConfig } = req.body;
        const smtp = JSON.parse(smtpConfig);
        const attachments = req.files || [];

        const transporter = createTransporter(smtp);
        await transporter.verify();

        const mailOptions = {
            from: `"ERP System" <${smtp.user}>`,
            to: to,
            cc: cc || undefined,
            subject: subject,
            html: message,
            attachments: attachments.map(file => ({
                filename: file.originalname,
                path: file.path
            }))
        };

        const info = await transporter.sendMail(mailOptions);
        
        attachments.forEach(file => {
            require('fs').unlink(file.path, (err) => {});
        });

        res.json({ success: true, messageId: info.messageId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/send-batch', upload.any(), async (req, res) => {
    try {
        let { recipients, subject, message, smtpConfig } = req.body;
        if (typeof recipients === 'string') recipients = JSON.parse(recipients);
        const smtp = JSON.parse(smtpConfig);
        const attachments = req.files || [];

        const transporter = createTransporter(smtp);
        await transporter.verify();

        const results = [];
        for (let email of recipients) {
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

        attachments.forEach(file => { require('fs').unlink(file.path, () => {}); });
        const successful = results.filter(r => r.status === 'sent').length;
        res.json({ success: true, summary: { total: recipients.length, successful, failed: recipients.length - successful }, results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/validate-email', upload.any(), async (req, res) => {
    try {
        const { smtpConfig } = req.body;
        const smtp = JSON.parse(smtpConfig || '{}');
        const transporter = createTransporter(smtp);
        await transporter.verify();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => { console.log(`✅ Server running on port ${PORT}`); });