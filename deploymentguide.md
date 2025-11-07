# 🚀 Complete Deployment Guide
## Rayvaanah Realtors - Lead Generation Website

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Frontend Deployment](#frontend-deployment)
3. [Backend Setup](#backend-setup)
4. [Database Configuration](#database-configuration)
5. [Email Configuration](#email-configuration)
6. [CRM Integration](#crm-integration)
7. [Analytics Setup](#analytics-setup)
8. [Domain & SSL](#domain--ssl)
9. [Testing](#testing)
10. [Go Live Checklist](#go-live-checklist)

---

## 1. Prerequisites

### Required Accounts:
- [ ] Domain registrar (GoDaddy, Namecheap, etc.)
- [ ] Hosting provider (recommended: AWS, DigitalOcean, or Vercel)
- [ ] Email service (Gmail, SendGrid, or Mailgun)
- [ ] MongoDB Atlas account (free tier available)
- [ ] Google Analytics 4 account
- [ ] Facebook Business Manager
- [ ] Google Search Console
- [ ] CRM system (Zoho/Salesforce/HubSpot)

### Required Software:
- Node.js (v14 or higher)
- npm or yarn
- Git
- Code editor (VS Code recommended)

---

## 2. Frontend Deployment

### Option A: Static Hosting (Vercel - Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to your project
cd rayvaanah-website

# Deploy
vercel

# Follow prompts:
# - Link to your Vercel account
# - Name your project
# - Set root directory to ./
# - Override build command: (leave empty for static)
# - Override output directory: (leave empty)
```

**Vercel Configuration (vercel.json):**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "*.html",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/$1"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

### Option B: AWS S3 + CloudFront

```bash
# Install AWS CLI
aws configure

# Create S3 bucket
aws s3 mb s3://rayvaanah-website

# Enable static website hosting
aws s3 website s3://rayvaanah-website --index-document index.html --error-document 404.html

# Upload files
aws s3 sync . s3://rayvaanah-website --exclude ".git/*" --exclude "node_modules/*"

# Set public read permissions
aws s3api put-bucket-policy --bucket rayvaanah-website --policy file://bucket-policy.json
```

**bucket-policy.json:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::rayvaanah-website/*"
    }
  ]
}
```

### Option C: Traditional Hosting (cPanel)

1. **Upload Files via FTP:**
   - Host: ftp.yourhost.com
   - Username: your-username
   - Upload all files to `public_html/`

2. **Set Permissions:**
   ```bash
   chmod 755 -R public_html/
   chmod 644 public_html/*.html
   ```

3. **Configure .htaccess:**
```apache
# Redirect to HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
</IfModule>

# Browser Caching
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/webp "access plus 1 year"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
</IfModule>

# Security Headers
<IfModule mod_headers.c>
    Header set X-Content-Type-Options "nosniff"
    Header set X-Frame-Options "SAMEORIGIN"
    Header set X-XSS-Protection "1; mode=block"
    Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
```

---

## 3. Backend Setup

### Step 1: Clone and Install

```bash
# Clone repository
git clone https://github.com/yourusername/rayvaanah-backend.git
cd rayvaanah-backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your credentials
nano .env
```

### Step 2: Deploy to Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create rayvaanah-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your-mongodb-uri
heroku config:set EMAIL_USER=your-email
heroku config:set EMAIL_PASSWORD=your-password

# Deploy
git push heroku main

# Check logs
heroku logs --tail
```

### Step 3: Deploy to DigitalOcean

```bash
# SSH into your droplet
ssh root@your-server-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
npm install -g pm2

# Clone repository
git clone https://github.com/yourusername/rayvaanah-backend.git
cd rayvaanah-backend

# Install dependencies
npm install --production

# Start with PM2
pm2 start server.js --name rayvaanah-api
pm2 save
pm2 startup

# Setup Nginx reverse proxy
sudo nano /etc/nginx/sites-available/rayvaanah-api

# Add this configuration:
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name api.rayvaanah.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/rayvaanah-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Setup SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.rayvaanah.com
```

---

## 4. Database Configuration

### MongoDB Atlas Setup

1. **Create Cluster:**
   - Go to mongodb.com/cloud/atlas
   - Sign up / Login
   - Create free M0 cluster
   - Choose region closest to your users (e.g., Mumbai)

2. **Configure Access:**
   ```
   - Database Access: Create user
   - Username: rayvaanah_admin
   - Password: [Generate secure password]
   - Database User Privileges: Read and write to any database
   
   - Network Access: Add IP Address
   - Allow access from anywhere: 0.0.0.0/0
   - Or add your server IP
   ```

3. **Get Connection String:**
   ```
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy connection string:
   mongodb+srv://rayvaanah_admin:<password>@cluster0.xxxxx.mongodb.net/rayvaanah?retryWrites=true&w=majority
   
   - Add to .env file:
   MONGODB_URI=your-connection-string-here
   ```

---

## 5. Email Configuration

### Option A: Gmail (Development)

1. **Enable 2-Step Verification:**
   - Go to Google Account settings
   - Security → 2-Step Verification
   - Turn on

2. **Create App Password:**
   - Security → App passwords
   - Select app: Mail
   - Select device: Other (Custom name)
   - Name: Rayvaanah Website
   - Copy generated password

3. **Configure .env:**
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password
EMAIL_FROM=noreply@rayvaanah.com
```

### Option B: SendGrid (Production)

1. **Create Account:** sendgrid.com
2. **Verify Domain:**
   - Settings → Sender Authentication
   - Authenticate Your Domain
   - Add DNS records to your domain

3. **Create API Key:**
   - Settings → API Keys
   - Create API Key
   - Full Access
   - Copy key

4. **Configure .env:**
```bash
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxxx
```

5. **Update server.js:**
```javascript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendEmail(to, subject, html) {
    const msg = {
        to: to,
        from: 'noreply@rayvaanah.com',
        subject: subject,
        html: html,
    };
    
    await sgMail.send(msg);
}
```

---

## 6. CRM Integration

### Zoho CRM Setup

1. **Create Zoho CRM Account:**
   - Go to zoho.com/crm
   - Sign up for free account
   - Complete setup wizard

2. **Create API Credentials:**
   ```
   - Settings → Developer Space → API
   - Register Client:
     - Client Name: Rayvaanah Website
     - Homepage URL: https://rayvaanah.com
     - Authorized Redirect URIs: https://rayvaanah.com/callback
   - Copy Client ID and Client Secret
   ```

3. **Generate Tokens:**
```bash
# Get authorization code
https://accounts.zoho.com/oauth/v2/auth?scope=ZohoCRM.modules.ALL&client_id=YOUR_CLIENT_ID&response_type=code&access_type=offline&redirect_uri=https://rayvaanah.com/callback

# Exchange for tokens
curl -X POST https://accounts.zoho.com/oauth/v2/token \
  -d "code=YOUR_AUTH_CODE" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "redirect_uri=https://rayvaanah.com/callback" \
  -d "grant_type=authorization_code"
```

4. **Add to .env:**
```bash
ZOHO_CLIENT_ID=your-client-id
ZOHO_CLIENT_SECRET=your-client-secret
ZOHO_REFRESH_TOKEN=your-refresh-token
```

### HubSpot Setup

1. **Create HubSpot Account:** hubspot.com
2. **Get API Key:**
   - Settings → Integrations → API Key
   - Generate Key
3. **Add to .env:**
```bash
HUBSPOT_API_KEY=your-api-key
```

---

## 7. Analytics Setup

### Google Analytics 4

1. **Create GA4 Property:**
   - Go to analytics.google.com
   - Admin → Create Property
   - Property name: Rayvaanah Realtors
   - Time zone: India
   - Currency: INR
   - Create Data Stream (Web)

2. **Get Measurement ID:**
   - Copy Measurement ID (G-XXXXXXXXXX)
   - Already in index.html: G-R2JGB47SVR
   - Replace with your ID

3. **Set Up Conversions:**
   ```
   - Admin → Events
   - Mark as conversion:
     - generate_lead
     - phone_click
     - form_submission
     - calculator_used
   ```

### Facebook Pixel

1. **Create Pixel:**
   - Go to Facebook Business Manager
   - Events Manager → Connect Data Sources
   - Web → Facebook Pixel
   - Copy Pixel ID

2. **Update index.html:**
```javascript
fbq('init', 'YOUR_PIXEL_ID'); // Replace YOUR_PIXEL_ID
```

3. **Verify Installation:**
   - Install Facebook Pixel Helper Chrome extension
   - Visit your website
   - Check if pixel is firing

### Google Search Console

1. **Add Property:**
   - search.google.com/search-console
   - Add property: https://rayvaanah.com
   
2. **Verify Ownership:**
   - HTML file method:
   - Download verification file
   - Upload to root directory
   - Click Verify

3. **Submit Sitemap:**
```xml
<!-- Create sitemap.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://rayvaanah.com/</loc>
    <lastmod>2024-01-01</lastmod>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://rayvaanah.com/about.html</loc>
    <lastmod>2024-01-01</lastmod>
    <priority>0.8</priority>
  </url>
  <!-- Add all pages -->
</urlset>
```
   - Submit: https://rayvaanah.com/sitemap.xml

---

## 8. Domain & SSL

### Domain Configuration

1. **Update DNS Records:**
```
Type    Name    Value                           TTL
A       @       your-server-ip                  3600
A       www     your-server-ip                  3600
CNAME   api     your-backend-domain.com         3600
```

2. **SSL Certificate (Let's Encrypt):**
```bash
# For frontend
sudo certbot --nginx -d rayvaanah.com -d www.rayvaanah.com

# For API
sudo certbot --nginx -d api.rayvaanah.com

# Auto-renewal
sudo certbot renew --dry-run
```

---

## 9. Testing

### Pre-Launch Testing Checklist

**Functionality:**
- [ ] All pages load correctly
- [ ] All images display
- [ ] Videos play
- [ ] Forms submit successfully
- [ ] Phone links work
- [ ] Email links work
- [ ] WhatsApp button works
- [ ] Cost calculator functions
- [ ] Modal popups open/close
- [ ] Exit-intent triggers
- [ ] Mobile menu works

**Performance:**
- [ ] Page load time < 3 seconds
- [ ] Mobile performance score > 85 (PageSpeed Insights)
- [ ] Desktop performance score > 90
- [ ] All assets compressed (Gzip/Brotli)

**SEO:**
- [ ] Meta tags on all pages
- [ ] Schema markup validates (schema.org validator)
- [ ] Sitemap.xml accessible
- [ ] robots.txt configured
- [ ] Canonical tags set
- [ ] Open Graph images work

**Analytics:**
- [ ] GA4 tracking active
- [ ] Facebook Pixel firing
- [ ] Conversion events tracking
- [ ] Form submissions logging
- [ ] Phone clicks tracking

**Security:**
- [ ] HTTPS enforced
- [ ] SSL certificate valid
- [ ] Security headers set
- [ ] CORS configured
- [ ] Rate limiting active
- [ ] SQL injection protected
- [ ] XSS protection enabled

**Email:**
- [ ] Form confirmation emails send
- [ ] Admin notification emails received
- [ ] Email formatting correct
- [ ] Unsubscribe link works

**Mobile:**
- [ ] Responsive on all devices
- [ ] Touch targets 48x48px minimum
- [ ] Text readable without zooming
- [ ] No horizontal scrolling
- [ ] Mobile menu usable

---

## 10. Go Live Checklist

### Week Before Launch

- [ ] Backup current website (if exists)
- [ ] Test on staging server
- [ ] Set up monitoring (UptimeRobot)
- [ ] Configure error logging (Sentry)
- [ ] Brief team on new system
- [ ] Prepare social media announcements

### Launch Day

1. **Morning (8 AM):**
   - [ ] Final backup
   - [ ] Update DNS (allow 24-48hrs propagation)
   - [ ] Deploy to production
   - [ ] Verify deployment

2. **Afternoon (2 PM):**
   - [ ] Test all forms
   - [ ] Send test leads
   - [ ] Check email notifications
   - [ ] Verify analytics tracking
   - [ ] Test mobile version

3. **Evening (6 PM):**
   - [ ] Monitor error logs
   - [ ] Check server performance
   - [ ] Respond to test leads
   - [ ] Post on social media

### Week After Launch

- [ ] Monitor daily traffic
- [ ] Check conversion rates
- [ ] Review lead quality
- [ ] Fix any bugs
- [ ] Optimize based on data
- [ ] Collect user feedback

---

## 📞 Support & Maintenance

### Monitoring Tools

1. **Uptime Monitoring:** UptimeRobot (free)
2. **Error Tracking:** Sentry.io
3. **Performance:** Google PageSpeed Insights
4. **Security:** Cloudflare

### Regular Maintenance

**Daily:**
- Check lead submissions
- Review error logs
- Monitor uptime

**Weekly:**
- Review analytics
- Check form conversion rates
- Update content

**Monthly:**
- Performance optimization
- Security updates
- Backup verification
- SEO audit

---

## 🆘 Troubleshooting

### Common Issues

**Forms not submitting:**
```bash
# Check backend logs
heroku logs --tail

# Test API endpoint
curl -X POST https://api.rayvaanah.com/api/health

# Verify CORS settings
```

**Emails not sending:**
```bash
# Test SMTP connection
telnet smtp.gmail.com 587

# Check email credentials in .env
# Verify app password (not regular password)
```

**Analytics not tracking:**
```
# Open browser console
# Check for GA4 errors
# Verify Measurement ID
# Test with GA Debugger extension
```

---

## 📚 Additional Resources

- [Google Analytics 4 Setup Guide](https://support.google.com/analytics/answer/9304153)
- [Facebook Pixel Documentation](https://developers.facebook.com/docs/facebook-pixel)
- [MongoDB Atlas Tutorials](https://docs.atlas.mongodb.com/)
- [Let's Encrypt Documentation](https://letsencrypt.org/docs/)
- [Zoho CRM API](https://www.zoho.com/crm/developer/docs/api/v2/)

---

## ✅ Success Metrics

**Month 1 Goals:**
- 100+ website visitors/day
- 50+ leads/month
- 20+ qualified inquiries
- 5+ project consultations

**Monitor:**
- Bounce rate < 50%
- Average session > 2 minutes
- Form conversion rate > 2%
- Mobile traffic > 60%

---

**Need help? Contact your development team or email: support@rayvaanah.com**