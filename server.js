// Backend API Server - Node.js + Express
// Install dependencies: npm install express cors body-parser nodemailer dotenv

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Email Configuration
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Database connection (example using MongoDB)
// Uncomment and configure if using MongoDB
/*
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const LeadSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    company: String,
    interestType: String, // **NEW**
    projectType: String,
    location: String,
    message: String,
    source: String,
    utm_source: String,
    utm_medium: String,
    utm_campaign: String,
    createdAt: { type: Date, default: Date.now }
});

const Lead = mongoose.model('Lead', LeadSchema);
*/

// ===== API ENDPOINTS =====

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Submit Lead
app.post('/api/submit-lead', async (req, res) => {
    try {
        const leadData = req.body;
        
        // Validate required fields
        if (!leadData.email || !leadData.phone || !leadData.interestType) { // **UPDATED**
            return res.status(400).json({
                success: false,
                message: 'Email, phone, and interest type are required'
            });
        }
        
        // Generate reference number
        const referenceNumber = generateReferenceNumber();
        
        // Save to database (example)
        /*
        const lead = new Lead({
            ...leadData,
            referenceNumber
        });
        await lead.save();
        */
        
        // Send notification email to admin
        await sendAdminNotification(leadData, referenceNumber);
        
        // Send confirmation email to user
        await sendUserConfirmation(leadData, referenceNumber);
        
        // Send to CRM (Zoho, Salesforce, etc.)
        await sendToCRM(leadData);
        
        // Log for analytics
        console.log('New Lead:', {
            reference: referenceNumber,
            email: leadData.email,
            interest: leadData.interestType, // **NEW**
            type: leadData.projectType,
            source: leadData.source
        });
        
        res.json({
            success: true,
            referenceNumber,
            message: 'Lead submitted successfully'
        });
        
    } catch (error) {
        console.error('Lead submission error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again.'
        });
    }
});

// CRM Integration (Example for Zoho CRM)
app.post('/api/crm-integration', async (req, res) => {
    try {
        const leadData = req.body;
        
        // Example Zoho CRM integration
        const zohoCRMData = {
            data: [{
                First_Name: leadData.first_name,
                Last_Name: leadData.last_name,
                Email: leadData.email,
                Phone: leadData.phone,
                Company: leadData.company,
                Lead_Source: leadData.lead_source || 'Website',
                Description: leadData.message,
                // **NEW** Custom field for interest
                // 'Interest_Type': leadData.interestType 
            }]
        };
        
        // ... (Send to Zoho CRM API) ...
        
        res.json({
            success: true,
            message: 'Data sent to CRM successfully'
        });
        
    } catch (error) {
        console.error('CRM integration error:', error);
        res.status(500).json({
            success: false,
            message: 'CRM integration failed'
        });
    }
});


// ===== HELPER FUNCTIONS =====

// Generate Reference Number
function generateReferenceNumber() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `RR-${year}${month}${day}-${random}`;
}

// Send Admin Notification Email
async function sendAdminNotification(leadData, referenceNumber) {
    
    // **NEW** Determine subject line based on interest
    let subjectInterest = leadData.interestType === 'real_estate' ? 'Real Estate' : 'Infrastructure';

    const emailBody = `
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #0A4D3C, #D4B06A); color: white; padding: 20px; text-align: center; }
                .content { background: #f9f9f9; padding: 20px; }
                .field { margin-bottom: 15px; }
                .label { font-weight: bold; color: #0A4D3C; }
                .value { margin-left: 10px; }
                .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>New ${subjectInterest} Lead!</h1>
                    <p>Reference: ${referenceNumber}</p>
                </div>
                <div class="content">
                    <div class="field">
                        <span class="label">Name:</span>
                        <span class="value">${leadData.firstName || ''} ${leadData.lastName || ''}</span>
                    </div>
                    <div class="field">
                        <span class="label">Email:</span>
                        <span class="value">${leadData.email}</span>
                    </div>
                    <div class="field">
                        <span class="label">Phone:</span>
                        <span class="value">${leadData.phone}</span>
                    </div>
                    <div class="field" style="background: #ffffdd; padding: 10px; border: 1px solid #D4B06A;">
                        <span class="label">Interest:</span>
                        <span class="value" style="font-weight: bold;">${leadData.interestType || 'N/A'}</span>
                    </div>
                    <div class="field">
                        <span class="label">Service Type:</span>
                        <span class="value">${leadData.projectType || 'N/A'}</span>
                    </div>
                    <div class="field">
                        <span class="label">Company:</span>
                        <span class="value">${leadData.company || 'N/A'}</span>
                    </div>
                    <div class="field">
                        <span class="label">Location:</span>
                        <span class="value">${leadData.projectLocation || leadData.location || 'N/A'}</span>
                    </div>
                    <div class="field">
                        <span class="label">Message:</span>
                        <span class="value">${leadData.message || 'N/A'}</span>
                    </div>
                    <div class="field">
                        <span class="label">Source:</span>
                        <span class="value">${leadData.source || 'Unknown'}</span>
                    </div>
                </div>
                <div class="footer">
                    <p>This is an automated notification from rayvaanahrealtors.com.</p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@rayvaanahrealtors.com',
        to: process.env.ADMIN_EMAIL || 'info@rayvaanahrealtors.com',
        subject: `New ${subjectInterest} Lead: ${leadData.projectType || 'General Inquiry'} - ${referenceNumber}`,
        html: emailBody
    };
    
    await transporter.sendMail(mailOptions);
}

// Send User Confirmation Email
async function sendUserConfirmation(leadData, referenceNumber) {
    
    // **NEW** Dynamic content
    let inquiryType = leadData.interestType === 'real_estate' ? 'real estate' : 'infrastructure';
    
    const emailBody = `
        <html>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Thank You for Contacting Rayvaanah Realtors!</h1>
                </div>
                <div class="content">
                    <p>Dear ${leadData.firstName || 'Valued Client'},</p>
                    
                    <p>Thank you for your interest in Rayvaanah Realtors. We have received your ${inquiryType} inquiry and our specialist team will get back to you within 24 hours.</p>
                    
                    <div class="reference">
                        <strong>Your Reference Number:</strong><br>
                        <span style="font-size: 20px; font-family: monospace;">${referenceNumber}</span>
                    </div>
                    
                    <p>Please keep this reference number for future correspondence.</p>
                    
                    <div class="cta">
                        <p>Need immediate assistance?</p>
                        <a href="tel:+919876543210" class="button">Call Us: +91 98765 43210</a>
                    </div>
                    
                    <p>Best regards,<br>
                    <strong>Rayvaanah Realtors Team</strong></p>
                </div>
                <div class="footer">
                    <p><strong>Rayvaanah Realtors</strong></p>
                    <p>123 Business District, Mumbai, Maharashtra 400001</p>
                    <p><a href="https://rayvaanahrealtors.com">www.rayvaanahrealtors.com</a></p>
                </div>
            </div>
        </body>
        </html>
    `;
    
    const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@rayvaanahrealtors.com',
        to: leadData.email,
        subject: `Thank You for Contacting Rayvaanah - Ref: ${referenceNumber}`,
        html: emailBody
    };
    
    await transporter.sendMail(mailOptions);
}

// Send to CRM
async function sendToCRM(leadData) {
    // Implement your CRM integration here
    console.log('Sending to CRM:', leadData.email, 'Interest:', leadData.interestType);
}

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📧 Email configured: ${process.env.EMAIL_USER ? 'Yes' : 'No'}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
});

// Export for testing
module.exports = app;