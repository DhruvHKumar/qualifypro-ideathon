# QualifyPro.ai - AI-Powered Lead Qualification System

An intelligent lead management system for motorcycle dealerships that uses AI to qualify test ride leads and predict purchase intent in real-time.

## 🚀 Features

- **Smart Lead Capture**: Comprehensive pre-ride form with bike preferences, engagement context, and behavioral signals
- **AI-Powered Analysis**: Real-time intent scoring and drop-off risk prediction via n8n webhook integration
- **Interactive Journey Tracking**: Visual animations showing customer journey from booking to conversion
- **Post-Ride Feedback**: Detailed feedback collection with purchase intent signals
- **Agent Dashboard**: Live dashboard with lead scoring, risk analysis, and re-engagement recommendations
- **Duplicate Prevention**: Smart form submission handling to prevent duplicate entries

## 🛠️ Tech Stack

- **Frontend**: React 18.2
- **Styling**: Tailwind CSS 3.4
- **Icons**: Lucide React
- **Build Tool**: Create React App (react-scripts 5.0.1)
- **AI Integration**: n8n webhook (https://n8n.dnklabs.xyz)
- **Deployment**: Netlify

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/DhruvHKumar/qualifypro-ideathon.git
cd qualifypro-ideathon

# Install dependencies
npm install

# Start development server
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## 🏗️ Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` directory.

## 🌐 Deployment

### Netlify (Recommended)

The project is pre-configured for Netlify deployment:

1. **Via Netlify UI**:
   - Connect your GitHub repository to Netlify
   - Netlify will auto-detect settings from `netlify.toml`
   - Deploy!

2. **Via Netlify CLI**:
   ```bash
   npx netlify-cli deploy --prod --dir=build
   ```

### Configuration Files

- **`netlify.toml`**: Build configuration and redirect rules
- **`public/_redirects`**: Backup redirect rules for API proxy and SPA routing
- **`src/setupProxy.js`**: Local development API proxy configuration

## 🔌 API Integration

The app integrates with an n8n AI agent webhook:

- **Endpoint**: `https://n8n.dnklabs.xyz/webhook/qualify-pro`
- **Stage 1**: Lead capture and initial intent scoring
- **Stage 2**: Post-ride feedback and final conversion prediction

### Webhook Payload Structure

**Stage 1 (Lead Capture)**:
```json
{
  "stage": "stage-1-capture",
  "data": {
    "name": "string",
    "mobile": "string",
    "location": "string",
    "dealer": "string",
    "purchaseTimeline": "string",
    "bikeBrand": "string",
    "primaryUseCase": "string",
    // ... additional fields
  }
}
```

**Stage 2 (Post-Ride Feedback)**:
```json
{
  "stage": "stage-2-feedback",
  "leadId": "string",
  "data": {
    "rating": "number",
    "timeline": "string",
    "budget": "string",
    "needsFinance": "boolean",
    // ... additional fields
  }
}
```

## 📁 Project Structure

```
PS2/
├── public/
│   ├── _redirects          # Netlify redirect rules
│   └── index.html
├── src/
│   ├── App.jsx             # Main application component
│   ├── index.css           # Global styles
│   ├── index.js            # Entry point
│   └── setupProxy.js       # Dev server proxy config
├── netlify.toml            # Netlify deployment config
├── package.json
└── tailwind.config.js
```

## 🎨 Key Components

- **PreRideForm**: Initial lead capture with 30+ data points
- **SubmittingAnimation**: Prevents duplicate submissions
- **TransitAnimation**: Visual journey tracking
- **PostRideForm**: Detailed post-ride feedback collection
- **ConversionAnimation**: AI analysis visualization
- **Dashboard**: Agent view with lead scoring and insights

## 🔧 Development

### Local Development with API Proxy

The app uses `http-proxy-middleware` to proxy API requests during development:

```javascript
// src/setupProxy.js
module.exports = function(app) {
  app.use('/webhook', createProxyMiddleware({
    target: 'https://n8n.dnklabs.xyz',
    changeOrigin: true,
  }));
};
```

### Available Dealers

The system includes 8 pre-configured dealers across various locations with distance information.

### Random Location Detection

Click the pin icon to auto-fill with random locations from 18+ major Indian cities.

## 📊 Lead Scoring System

The AI agent analyzes leads based on:

- **Intent Score** (0-100): Purchase likelihood based on engagement signals
- **Drop-off Risk** (Low/Medium/High): Probability of lead abandonment
- **Re-engagement Actions**: Prioritized recommendations for sales agents

## 🔒 Data Persistence

Lead data is stored in browser localStorage for demo purposes. In production, integrate with your CRM system.

## 🤝 Contributing

This is a demo project for the ideathon. For production use, consider:

- Adding authentication
- Integrating with a real CRM
- Implementing server-side data persistence
- Adding error tracking (e.g., Sentry)
- Setting up analytics (e.g., Google Analytics)

## 📄 License

This project is part of an ideathon submission.

## 👥 Author

Dhruv H Kumar

## 🙏 Acknowledgments

- Built with Create React App
- Icons by Lucide
- AI integration powered by n8n
