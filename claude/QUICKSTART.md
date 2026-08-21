# 🚀 Quick Start Guide - IPO Hacker with Upstox

Get your IPO tracking app running in 5 minutes!

## ⚡ Fast Setup

### Step 1: Install Node.js
Download from [nodejs.org](https://nodejs.org/) (v14 or higher)

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Get Upstox Credentials
1. Visit https://upstox.com/developer/
2. Create account → Create App
3. Set redirect URL: `http://localhost:3000/callback`
4. Copy your **Client ID** and **Client Secret**

### Step 4: Configure
Create `.env` file:
```env
UPSTOX_CLIENT_ID=your_client_id_here
UPSTOX_CLIENT_SECRET=your_client_secret_here
UPSTOX_REDIRECT_URI=http://localhost:3000/callback
PORT=3000
```

### Step 5: Run
```bash
npm start
```

Open: **http://localhost:3000** 🎉

---

## 📱 What You Get

✅ **Real-time IPO Scanner** - Live data from Upstox  
✅ **GMP Tracking** - Grey market premium with charts  
✅ **Subscription Monitor** - QIB/NII/Retail live updates  
✅ **Allotment Calculator** - Probability estimation  
✅ **Auto-refresh** - Updates every 2 minutes  
✅ **OAuth Security** - Secure Upstox authentication  
✅ **Mobile Responsive** - Works on all devices  

---

## 🔐 Authentication Flow

1. Click "API Settings" in sidebar
2. Click "Connect to Upstox"
3. Login to your Upstox account
4. Authorize the app
5. Start fetching live data!

---

## 📊 Available APIs

### IPO Data
- `GET /api/ipo/list` - All IPOs with live data
- `GET /api/ipo/:id/gmp` - GMP history

### Market Data
- `POST /api/market/quotes` - Live quotes
- `GET /api/market/status` - Market status
- `GET /api/market/historical` - Historical data

### Auth
- `GET /auth/login` - Start OAuth
- `POST /callback` - OAuth callback
- `GET /api/auth/status` - Check status

---

## 🐛 Common Issues

**"Port 3000 already in use"**
```bash
# Use different port
PORT=3001 npm start
```

**"Cannot connect to Upstox"**
- Check your credentials in `.env`
- Verify redirect URI matches exactly
- Ensure your Upstox app is active

**"Module not found"**
```bash
npm install
```

---

## 📂 File Structure

```
ipo-hacker/
├── server.js              # Backend server
├── package.json           # Dependencies
├── .env                   # Your credentials (create this)
├── .env.example           # Template
├── public/
│   └── index.html        # Frontend (auto-copied)
├── ipo-hacker-upstox.html # Original frontend
├── README.md              # Full documentation
├── DEPLOYMENT.md          # Deployment guide
└── start.sh              # Auto-setup script
```

---

## 🎯 Usage Tips

1. **First Time Setup**: Use the API Settings page to configure
2. **OAuth Login**: Connect once, tokens valid for 24 hours
3. **Manual Refresh**: Click refresh button anytime
4. **Auto Updates**: Data refreshes every 2 minutes automatically
5. **Mobile**: Fully responsive, use on any device

---

## 🚀 One-Line Start (Linux/Mac)

```bash
chmod +x start.sh && ./start.sh
```

---

## 📚 Documentation

- **README.md** - Complete feature documentation
- **DEPLOYMENT.md** - Production deployment guide
- **Upstox API Docs** - https://upstox.com/developer/

---

## ⚠️ Important Notes

- **API Rate Limits**: 1000 requests/minute for market data
- **Token Expiry**: Access tokens valid for 24 hours
- **GMP Data**: Unofficial, for informational purposes only
- **Security**: Never commit `.env` file to git

---

## 🆘 Need Help?

1. Check `README.md` for detailed docs
2. Check `DEPLOYMENT.md` for hosting guides
3. Visit Upstox docs: https://upstox.com/developer/
4. Check server logs: `npm start` output

---

## ✅ Verification Checklist

- [ ] Node.js installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created with credentials
- [ ] Upstox app created with correct redirect URI
- [ ] Server starts without errors
- [ ] Can access http://localhost:3000
- [ ] OAuth login works
- [ ] Live data appears

---

**Current Date**: August 20, 2026  
**Version**: 1.0.0  
**Status**: Production Ready ✅

Happy IPO tracking! 📈🚀
