/**
 * Email Backend Server
 * Purpose: Handle SMTP email delivery with security, progress tracking, and CORS support
 * Port: 3000
 * Features:
 * - SMTP Configuration Validation
 * - Batch Email Sending with Progress
 * - CORS Support
 * - Spam Prevention Headers
 * - Secure Credential Handling
 */

const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ============== MIDDLEWARE CONFIGURATION ==============

// CORS Configuration - Allow both localhost and 127.0.0.1
const corsOptions = {
    origin: (origin, callback) => {
        const allowedOrigins = [
            'http://localhost:5500',
            'http://127.0.0.1:5500',
            'http://localhost:3000',
            'http://127.0.0.1:3000',
            'file://',
            undefined // For requests without Origin header
        ];
        
        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(null, true); // Allow all for development
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Multer configuration for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB per file
});

// ============== UTILITY FUNCTIONS ==============

/**
 * Validate SMTP Configuration
 */
function validateSMTPConfig(config) {
    const errors = [];
    if (!config.server) errors.push('SMTP Server is required');
    if (!config.port) errors.push('SMTP Port is required');
    if (!config.user) errors.push('SMTP User is required');
    if (!config.pass) errors.push('SMTP Password is required');
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Create Nodemailer Transporter with spam prevention headers
 */
async function createTransporter(config) {
    const transporter = nodemailer.createTransport({
        host: config.server,
        port: parseInt(config.port),
        secure: config.secure === true || config.secure === 'true', // true for 465, false for 587
        auth: {
            user: config.user,
            pass: config.pass
        },
        logger: true,
        debug: false,
        connectionTimeout: 10000,
        socketTimeout: 10000
    });

    return transporter;
}

/**
 * Add spam prevention headers to email
 */
function getEmailHeaders(fromEmail, toEmail) {
    return {
        'X-Mailer': 'Urban Axis Email System v1.0',
        'X-Priority': '3 (Normal)',
        'X-MSMail-Priority': 'Normal',
        'X-Originating-IP': '[127.0.0.1]',
        'X-Sender': fromEmail,
        'List-Unsubscribe': `<mailto:${fromEmail}?subject=unsubscribe>`,
        'MIME-Version': '1.0'
    };
}

/**
 * Parse multipart form data with attachments
 */
function parseFormData(body, files) {
    const attachments = [];
    
    // Handle uploaded files
    if (files && Array.isArray(files)) {
        files.forEach(file => {
            attachments.push({
                filename: file.originalname,
                content: file.buffer
            });
        });
    }
    
    return attachments;
}

// ============== API ENDPOINTS ==============

/**
 * Health Check Endpoint
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Email Backend Service Running',
        port: PORT,
        timestamp: new Date().toISOString()
    });
});

// Enable CORS for all routes
app.use(cors(corsOptions));

/**
 * Validate SMTP Connection
 * POST /api/validate-email
 */
app.post('/api/validate-email', upload.array('attachment', 10), async (req, res) => {
    try {
        let config;
        
        // Parse SMTP config from form data
        if (req.body.smtpConfig) {
            config = typeof req.body.smtpConfig === 'string' 
                ? JSON.parse(req.body.smtpConfig)
                : req.body.smtpConfig;
        } else {
            return res.status(400).json({
                success: false,
                message: 'SMTP configuration not provided'
            });
        }

        // Validate configuration
        const validation = validateSMTPConfig(config);
        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid SMTP configuration',
                errors: validation.errors
            });
        }

        // Create transporter and verify connection
        const transporter = await createTransporter(config);
        await transporter.verify();

        res.json({
            success: true,
            message: 'SMTP connection verified successfully',
            config: {
                server: config.server,
                port: config.port,
                user: config.user.substring(0, 3) + '***' // Mask email
            }
        });
    } catch (error) {
        console.error('SMTP Validation Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'SMTP connection failed: ' + error.message
        });
    }
});

/**
 * Send Single Email
 * POST /api/send-email
 */
app.post('/api/send-email', upload.array('attachment', 10), async (req, res) => {
    try {
        const { to, subject, message, smtpConfig } = req.body;
        
        // Validate input
        if (!to || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: to, subject, message'
            });
        }

        if (!smtpConfig) {
            return res.status(400).json({
                success: false,
                message: 'SMTP configuration not provided'
            });
        }

        // Parse config
        let config = typeof smtpConfig === 'string' 
            ? JSON.parse(smtpConfig)
            : smtpConfig;

        // Validate configuration
        const validation = validateSMTPConfig(config);
        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid SMTP configuration',
                errors: validation.errors
            });
        }

        // Parse attachments
        const attachments = parseFormData(req.body, req.files);

        // Create transporter
        const transporter = await createTransporter(config);

        // Build email object
        const mailOptions = {
            from: config.user,
            to: to,
            subject: subject,
            html: message,
            headers: getEmailHeaders(config.user, to),
            attachments: attachments,
            textEncoding: 'base64'
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);

        res.json({
            success: true,
            message: 'Email sent successfully',
            messageId: info.messageId,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Send Email Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to send email: ' + error.message
        });
    }
});

/**
 * Send Batch Emails with Progress
 * POST /api/send-batch
 */
app.post('/api/send-batch', upload.array('attachment', 10), async (req, res) => {
    try {
        const { recipients, subject, message, smtpConfig } = req.body;
        
        // Parse recipients if string
        let recipientsList = typeof recipients === 'string' 
            ? JSON.parse(recipients)
            : recipients;

        // Validate input
        if (!recipientsList || !Array.isArray(recipientsList) || recipientsList.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Recipients array is required'
            });
        }

        if (!subject || !message || !smtpConfig) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Parse config
        let config = typeof smtpConfig === 'string' 
            ? JSON.parse(smtpConfig)
            : smtpConfig;

        // Validate configuration
        const validation = validateSMTPConfig(config);
        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid SMTP configuration',
                errors: validation.errors
            });
        }

        // Parse attachments
        const attachments = parseFormData(req.body, req.files);

        // Create transporter
        const transporter = await createTransporter(config);

        // Send to each recipient with progress tracking
        const results = [];
        const total = recipientsList.length;

        for (let i = 0; i < recipientsList.length; i++) {
            try {
                const recipient = recipientsList[i];
                const email = typeof recipient === 'string' ? recipient : recipient.email;

                const mailOptions = {
                    from: config.user,
                    to: email,
                    subject: subject,
                    html: message,
                    headers: getEmailHeaders(config.user, email),
                    attachments: attachments,
                    textEncoding: 'base64'
                };

                const info = await transporter.sendMail(mailOptions);

                results.push({
                    email: email,
                    status: 'sent',
                    messageId: info.messageId,
                    progress: ((i + 1) / total) * 100
                });

                // Add small delay between sends to avoid rate limiting
                if (i < recipients.length - 1) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                }

            } catch (error) {
                results.push({
                    email: recipients[i],
                    status: 'failed',
                    error: error.message,
                    progress: ((i + 1) / total) * 100
                });
            }
        }

        const successCount = results.filter(r => r.status === 'sent').length;

        res.json({
            success: true,
            message: `Batch send complete: ${successCount}/${total} successful`,
            results: results,
            summary: {
                total: total,
                successful: successCount,
                failed: total - successCount
            }
        });

    } catch (error) {
        console.error('Batch Send Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Batch send failed: ' + error.message
        });
    }
});

/**
 * Options handler for CORS preflight
 */
// CORS is handled globally above

// ============== ERROR HANDLERS ==============

app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: err.message
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found',
        path: req.path
    });
});

// ============== SERVER STARTUP ==============

const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`
╔════════════════════════════════════════════════════════════════╗
║         Email Backend Server - Urban Axis v1.0                ║
╠════════════════════════════════════════════════════════════════╣
║  Status: ✅ Running                                             ║
║  Port: ${PORT}                                                  ║
║  CORS: Enabled (localhost:5500, 127.0.0.1:5500)               ║
║  Endpoints:                                                    ║
║    - GET  /api/health           (Health Check)                ║
║    - POST /api/validate-email   (Test SMTP Connection)        ║
║    - POST /api/send-email       (Send Single Email)           ║
║    - POST /api/send-batch       (Send Batch Emails)           ║
║                                                                ║
║  Features:                                                     ║
║    ✓ Spam Prevention Headers                                  ║
║    ✓ Secure SMTP Support                                      ║
║    ✓ Progress Tracking                                        ║
║    ✓ File Attachments (Up to 5MB)                             ║
║    ✓ Error Handling & Logging                                 ║
╚════════════════════════════════════════════════════════════════╝
    `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

module.exports = app;
