# Deployment Guide - IPO Hacker with Upstox Integration

Complete guide for deploying the IPO Hacker application with real-time Upstox API integration.

## 📋 Pre-Deployment Checklist

- [ ] Upstox Developer Account created
- [ ] API credentials obtained (Client ID & Secret)
- [ ] Node.js installed (v14+)
- [ ] Git installed (for deployment)
- [ ] Domain name (optional, for production)

---

## 🚀 Quick Start (Local Development)

### 1. Setup

```bash
# Extract files to a directory
cd ipo-hacker

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your credentials

# Start server
npm start
```

Visit: **http://localhost:3000**

### 2. Get Upstox Credentials

1. Visit [Upstox Developer Portal](https://upstox.com/developer/)
2. Sign up / Login
3. Create New App:
   - **App Name**: IPO Hacker
   - **Redirect URI**: `http://localhost:3000/callback`
   - **App Type**: Web Application
4. Copy **API Key** and **API Secret**
5. Add to `.env` file

---

## 🌐 Production Deployment Options

### Option 1: Heroku (Easiest)

#### Step 1: Prepare
```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login
```

#### Step 2: Create App
```bash
# Create app
heroku create your-ipo-app-name

# Add Node.js buildpack
heroku buildpacks:set heroku/nodejs
```

#### Step 3: Configure Environment
```bash
heroku config:set UPSTOX_CLIENT_ID=your_client_id
heroku config:set UPSTOX_CLIENT_SECRET=your_secret
heroku config:set UPSTOX_REDIRECT_URI=https://your-ipo-app-name.herokuapp.com/callback
heroku config:set NODE_ENV=production
```

#### Step 4: Update Upstox App
- Go to Upstox Developer Portal
- Update redirect URI to: `https://your-ipo-app-name.herokuapp.com/callback`

#### Step 5: Deploy
```bash
# Initialize git if needed
git init
git add .
git commit -m "Initial deployment"

# Deploy
git push heroku main

# Open app
heroku open
```

#### Monitor Logs
```bash
heroku logs --tail
```

---

### Option 2: Vercel (Frontend + Serverless)

#### Step 1: Install Vercel CLI
```bash
npm i -g vercel
```

#### Step 2: Deploy
```bash
# Login
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy: Yes
# - Link to existing project: No
# - Project name: ipo-hacker
# - Directory: ./
```

#### Step 3: Add Environment Variables
```bash
vercel env add UPSTOX_CLIENT_ID
vercel env add UPSTOX_CLIENT_SECRET
vercel env add UPSTOX_REDIRECT_URI

# Or via dashboard:
# https://vercel.com/dashboard → Project → Settings → Environment Variables
```

#### Step 4: Production Deploy
```bash
vercel --prod
```

---

### Option 3: DigitalOcean / AWS / GCP

#### Prerequisites
- Ubuntu 20.04+ server
- Domain name pointed to server IP
- SSH access

#### Step 1: Server Setup
```bash
# Connect to server
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install PM2
npm install -g pm2

# Install Nginx
apt install -y nginx

# Install Certbot (for SSL)
apt install -y certbot python3-certbot-nginx
```

#### Step 2: Deploy Application
```bash
# Create app directory
mkdir -p /var/www/ipo-hacker
cd /var/www/ipo-hacker

# Clone or upload files
# Option A: Git
git clone your-repo-url .

# Option B: Upload via SCP
# From local machine:
# scp -r * root@your-server-ip:/var/www/ipo-hacker/

# Install dependencies
npm install --production

# Create .env file
nano .env
# Add your credentials
```

#### Step 3: Configure PM2
```bash
# Start application
pm2 start server.js --name ipo-hacker

# Save PM2 config
pm2 save

# Setup startup script
pm2 startup systemd
# Run the command it outputs

# Check status
pm2 status
pm2 logs ipo-hacker
```

#### Step 4: Configure Nginx
```bash
# Create Nginx config
nano /etc/nginx/sites-available/ipo-hacker

# Add this configuration:
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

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
ln -s /etc/nginx/sites-available/ipo-hacker /etc/nginx/sites-enabled/

# Test configuration
nginx -t

# Restart Nginx
systemctl restart nginx
```

#### Step 5: Setup SSL
```bash
# Get SSL certificate
certbot --nginx -d your-domain.com

# Auto-renewal (already configured)
certbot renew --dry-run
```

#### Step 6: Update Upstox
- Update redirect URI to: `https://your-domain.com/callback`

---

### Option 4: Docker Deployment

#### Step 1: Create Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

#### Step 2: Create docker-compose.yml
```yaml
version: '3.8'

services:
  ipo-hacker:
    build: .
    ports:
      - "3000:3000"
    environment:
      - UPSTOX_CLIENT_ID=${UPSTOX_CLIENT_ID}
      - UPSTOX_CLIENT_SECRET=${UPSTOX_CLIENT_SECRET}
      - UPSTOX_REDIRECT_URI=${UPSTOX_REDIRECT_URI}
      - NODE_ENV=production
    restart: unless-stopped
```

#### Step 3: Deploy
```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## 🔒 Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env` file
- ✅ Use environment variables for all secrets
- ✅ Different credentials for dev/staging/prod

### 2. HTTPS
- ✅ Always use HTTPS in production
- ✅ Use Let's Encrypt for free SSL
- ✅ Force HTTPS redirect

### 3. API Security
- ✅ Validate all inputs
- ✅ Implement rate limiting
- ✅ Use CORS properly
- ✅ Keep dependencies updated

### 4. Token Management
- ✅ Store tokens securely (Redis recommended)
- ✅ Implement token refresh logic
- ✅ Never expose tokens to frontend
- ✅ Set appropriate token expiry

---

## 📊 Monitoring & Maintenance

### PM2 Monitoring
```bash
# Real-time monitoring
pm2 monit

# View logs
pm2 logs ipo-hacker

# Restart app
pm2 restart ipo-hacker

# Reload (zero downtime)
pm2 reload ipo-hacker
```

### Health Checks
```bash
# Check API health
curl http://localhost:3000/api/health

# Check authentication status
curl http://localhost:3000/api/auth/status
```

### Log Management
```bash
# Install PM2 log rotation
pm2 install pm2-logrotate

# Configure
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to Upstox"
**Solution:**
1. Verify credentials in `.env`
2. Check redirect URI matches exactly
3. Ensure Upstox app is active
4. Check server logs: `pm2 logs`

### Issue: "CORS error"
**Solution:**
1. Verify backend is running
2. Check CORS configuration in `server.js`
3. Ensure frontend points to correct backend URL

### Issue: "Port already in use"
**Solution:**
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 npm start
```

### Issue: "Module not found"
**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

---

## 🔄 Updates & Maintenance

### Update Application
```bash
# Pull latest code
git pull origin main

# Install new dependencies
npm install

# Restart application
pm2 restart ipo-hacker
```

### Update Node.js
```bash
# Using nvm
nvm install 18
nvm use 18

# Reinstall dependencies
rm -rf node_modules
npm install
```

### Backup
```bash
# Backup application
tar -czf ipo-hacker-backup-$(date +%Y%m%d).tar.gz /var/www/ipo-hacker

# Backup environment
cp .env .env.backup
```

---

## 📈 Performance Optimization

### 1. Enable Compression
Add to `server.js`:
```javascript
const compression = require('compression');
app.use(compression());
```

### 2. Caching
```javascript
// Cache market data for 30 seconds
const cache = require('memory-cache');

app.get('/api/ipo/list', (req, res) => {
  const cached = cache.get('ipo-list');
  if (cached) return res.json(cached);
  
  // Fetch data...
  cache.put('ipo-list', data, 30000);
  res.json(data);
});
```

### 3. Database (Optional)
For production, consider using:
- **PostgreSQL**: For relational data
- **Redis**: For caching and tokens
- **MongoDB**: For flexible schema

---

## 📞 Support & Resources

- **Upstox API Docs**: https://upstox.com/developer/
- **Node.js Docs**: https://nodejs.org/docs/
- **PM2 Docs**: https://pm2.keymetrics.io/
- **Nginx Docs**: https://nginx.org/en/docs/

---

## ✅ Post-Deployment Checklist

- [ ] Application accessible via domain
- [ ] HTTPS configured and working
- [ ] OAuth flow tested end-to-end
- [ ] Live data fetching verified
- [ ] PM2 startup script configured
- [ ] Logs rotation setup
- [ ] Monitoring enabled
- [ ] Backup strategy in place
- [ ] Firewall configured (ports 80, 443)
- [ ] DNS configured correctly

---

**Deployment Date**: 2026-08-20  
**Last Updated**: 2026-08-20

Good luck with your deployment! 🚀
