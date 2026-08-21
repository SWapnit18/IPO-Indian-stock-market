# IPO Hacker - Full Stack Application with Upstox API Integration

A comprehensive IPO tracking application with real-time data from Upstox API, featuring OAuth authentication, live market data, GMP tracking, and subscription analysis.

## 🚀 Features

### Frontend
- ✅ Fully responsive design (mobile, tablet, desktop)
- ✅ Real-time IPO scanner with live data
- ✅ GMP (Grey Market Premium) tracking with charts
- ✅ Live subscription status (QIB, NII, Retail)
- ✅ Allotment probability calculator
- ✅ Auto-refresh every 2 minutes
- ✅ Connection status indicators
- ✅ Beautiful dark theme UI

### Backend
- ✅ Upstox OAuth 2.0 authentication flow
- ✅ Secure token management
- ✅ API proxy for CORS handling
- ✅ Real-time market quotes
- ✅ Historical data fetching
- ✅ IPO data aggregation
- ✅ Error handling and logging

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Upstox Developer Account ([Sign up here](https://upstox.com/developer/))

## 🔧 Installation

### 1. Clone or Download the Project

```bash
# Navigate to the project directory
cd ipo-hacker
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Upstox credentials:

```env
UPSTOX_CLIENT_ID=your_client_id_here
UPSTOX_CLIENT_SECRET=your_client_secret_here
UPSTOX_REDIRECT_URI=http://localhost:3000/callback
PORT=3000
```

### 4. Get Upstox API Credentials

1. Go to [Upstox Developer Portal](https://upstox.com/developer/api-documentation/)
2. Register for a developer account
3. Create a new app
4. Set redirect URL to: `http://localhost:3000/callback`
5. Copy your **API Key** (Client ID) and **API Secret**
6. Paste them in your `.env` file

## 🎯 Usage

### Start the Server

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

The server will start at: **http://localhost:3000**

### Access the Application

1. Open your browser and go to: **http://localhost:3000**
2. Click "API Settings" in the sidebar
3. Enter your Upstox credentials
4. Click "Test Connection" to verify
5. Start exploring live IPO data!

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/auth/login` | Initiate OAuth flow |
| POST | `/callback` | OAuth callback handler |
| GET | `/api/auth/status` | Check authentication status |
| POST | `/api/logout` | Clear authentication tokens |

### IPO Data

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ipo/list` | Get all IPOs with live data |
| GET | `/api/ipo/:id/gmp` | Get GMP history for specific IPO |

### Market Data

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/market/quotes` | Get live market quotes |
| GET | `/api/market/status` | Get market status |
| GET | `/api/market/historical` | Get historical candle data |

### Configuration

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/configure` | Update API configuration |
| GET | `/api/health` | Health check endpoint |

## 🔐 OAuth Flow

The application uses Upstox OAuth 2.0 for secure authentication:

1. User clicks "Connect to Upstox"
2. Redirects to Upstox login page
3. User authorizes the application
4. Upstox redirects back with authorization code
5. Backend exchanges code for access token
6. Token is stored and used for API requests

## 📊 Data Flow

```
Frontend → Backend Server → Upstox API → Backend → Frontend
```

The backend acts as a proxy to:
- Handle CORS restrictions
- Secure API credentials
- Manage authentication tokens
- Aggregate data from multiple sources

## 🎨 Frontend Features

### IPO Scanner
- Live list of all IPOs (Open, Upcoming, Closed)
- Real-time GMP updates
- Subscription status
- Smart buy/watch/avoid signals
- Search and filter functionality

### GMP Tracker
- Historical GMP charts
- Trend analysis
- Estimated listing price
- Percentage calculations

### Subscription Analyzer
- Category-wise breakdown (QIB, NII, Retail)
- Visual bar charts
- Real-time updates

### Allotment Calculator
- Probability estimation
- Uses live subscription data
- Multiple lot calculations

## 🔒 Security

- API credentials stored in environment variables
- Tokens never exposed to frontend
- CORS protection enabled
- Input validation on all endpoints
- Secure token storage

## 🚀 Deployment

### Option 1: Heroku

```bash
# Install Heroku CLI
heroku login
heroku create your-app-name
heroku config:set UPSTOX_CLIENT_ID=your_id
heroku config:set UPSTOX_CLIENT_SECRET=your_secret
heroku config:set UPSTOX_REDIRECT_URI=https://your-app.herokuapp.com/callback
git push heroku main
```

### Option 2: Vercel

```bash
# Install Vercel CLI
npm i -g vercel
vercel
# Add environment variables in Vercel dashboard
```

### Option 3: Traditional VPS

```bash
# On your server
git clone your-repo
cd ipo-hacker
npm install
pm2 start server.js
pm2 save
pm2 startup
```

## 📝 Configuration Options

### Server Configuration

Edit `server.js` to customize:

```javascript
const PORT = process.env.PORT || 3000;
const UPSTOX_CONFIG = {
  baseURL: 'https://api.upstox.com/v2',
  clientId: process.env.UPSTOX_CLIENT_ID,
  clientSecret: process.env.UPSTOX_CLIENT_SECRET,
  redirectUri: process.env.UPSTOX_REDIRECT_URI
};
```

### Auto-refresh Interval

Edit frontend JavaScript to change refresh interval:

```javascript
// Auto-refresh every 2 minutes (120000ms)
setInterval(refreshAllData, 120000);
```

## 🐛 Troubleshooting

### "Authentication failed" error
- Verify your Client ID and Client Secret are correct
- Ensure redirect URI matches exactly (including http/https)
- Check if your Upstox app is active

### CORS errors
- Make sure backend server is running
- Check if CORS is enabled in server.js
- Verify the frontend is making requests to correct backend URL

### "Failed to fetch IPO data"
- Check if access token is valid
- Verify Upstox API is accessible
- Check server logs for detailed error messages

### Connection timeout
- Ensure your internet connection is stable
- Check if Upstox API is down (status page)
- Increase request timeout in axios configuration

## 🔄 API Rate Limits

Upstox API has rate limits:
- **Market Data**: 1000 requests per minute
- **Historical Data**: 500 requests per minute
- **Orders**: 100 requests per minute

The application automatically handles rate limiting and queues requests.

## 📱 Mobile Support

Fully responsive design with:
- Touch-friendly navigation
- Optimized tables with horizontal scroll
- Mobile drawer menu
- Adaptive layouts for all screen sizes

## 🛠️ Tech Stack

**Frontend:**
- HTML5, CSS3, JavaScript (Vanilla)
- Chart.js for data visualization
- Responsive CSS with custom properties
- Google Fonts (Space Grotesk, IBM Plex Mono)

**Backend:**
- Node.js
- Express.js
- Axios for HTTP requests
- CORS middleware
- Body-parser

## 📚 Additional Resources

- [Upstox API Documentation](https://upstox.com/developer/api-documentation/)
- [OAuth 2.0 Flow Guide](https://upstox.com/developer/api-documentation/login-flow)
- [WebSocket Streaming](https://upstox.com/developer/api-documentation/websocket-streaming)
- [Rate Limits](https://upstox.com/developer/api-documentation/rate-limits)

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## ⚠️ Disclaimer

This application is for informational purposes only. It does not constitute financial advice. Always verify IPO details from official sources (SEBI, NSE, BSE) before making investment decisions. GMP (Grey Market Premium) data is unofficial and unregulated.

## 📞 Support

For issues related to:
- **Upstox API**: Contact Upstox support
- **Application bugs**: Open an issue on GitHub
- **Feature requests**: Submit a pull request

---

**Built with ❤️ for IPO investors and traders**

Last updated: August 20, 2026
