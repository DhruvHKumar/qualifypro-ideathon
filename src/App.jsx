import React, { useState, useEffect } from 'react';
import {
  MapPin,
  MessageCircle,
  CheckCircle,
  Zap,
  Bike,
  Sparkles,
  ClipboardList,
  DollarSign,
  Repeat,
  AlertTriangle,
  TrendingUp,
  Clock,
  ChevronDown,
  ChevronUp,
  Trash2
} from 'lucide-react';

// --- Data Structure Definitions ---
// LeadStage: 'captured' | 'transit' | 'at-dealer' | 'test-ride-done' | 'processing-final' | 'converted' | 'dropped-off'
// RiskLevel: 'low' | 'medium' | 'high'
// ReEngagementAction: { action, priority, timing, status }
// ScoreBreakdown: { [key: string]: number }
// Lead: { id, name, mobile, location, dealer, stage, intentScore, dropOffRisk, ... }

// --- Webhook Configuration ---
const WEBHOOK_URL = '/webhook/qualify-pro';

// --- API Functions for AI Agent Webhook ---

const callWebhookStage1 = async (formData) => {
  console.log("🚀 Initiating Stage 1 Webhook Call...", formData);
  try {
    const payload = {
      stage: "stage-1-capture",
      data: {
        name: formData.name,
        mobile: `${formData.countryCode} ${formData.mobile}`,
        location: formData.location,
        dealer: formData.dealer,
        purchaseTimeline: formData.purchaseTimeline,
        isWhatsAppOptIn: formData.whatsapp,
        timestamp: new Date().toISOString(),

        // Bike Interest & Preferences
        interestedModels: formData.interestedModels,
        bikeBrand: formData.bikeBrand,
        primaryUseCase: formData.primaryUseCase,
        experienceLevel: formData.experienceLevel,
        currentBike: formData.currentBike,

        // Engagement Context
        leadSource: formData.leadSource,
        modelsViewed: formData.modelsViewed,
        brochureDownloaded: formData.brochureDownloaded,
        compareList: formData.compareList,

        // Behavioral Signals
        sessionDuration: formData.sessionDuration,
        previousVisits: formData.previousVisits,
        testRideTaken: formData.testRideTaken,
        accompaniedBy: formData.accompaniedBy
      }
    };

    console.log("📦 Stage 1 Payload:", JSON.stringify(payload, null, 2));

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    console.log("📡 Stage 1 Response Status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Stage 1 Webhook Error Body:", errorText);
      throw new Error(`Webhook error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log("✅ Stage 1 Webhook Success:", data);

    // Map webhook response to our app's data structure
    return {
      intentScore: data.intentScore || 50,
      intentScoreBreakdown: data.intentScoreBreakdown || {},
      dropOffRisk: data.dropOffRisk || 'medium',
      dropOffProbability: data.dropOffProbability || '50%',
      reEngagementActions: data.reEngagementActions || [],
      insights: data.insights || [],
      vehicleInterest: data.vehicleInterest
    };
  } catch (error) {
    console.error('❌ Stage 1 Webhook Exception:', error);
    alert(`Stage 1 Webhook Failed: ${error.message}. Check console for details.`);
    // Fallback to basic analysis if webhook fails
    throw error;
  }
};


const callWebhookStage2 = async (currentLead, feedback) => {
  console.log("🚀 Initiating Stage 2 Webhook Call...", currentLead, feedback);
  try {
    const payload = {
      stage: "stage-2-feedback",
      leadId: currentLead.id,
      data: {
        rating: feedback.rating,
        timeline: feedback.timeline,
        budget: feedback.budget,
        needsFinance: feedback.finance,
        hasExchange: feedback.exchange,
        previousScore: currentLead.intentScore,

        // Ride-Specific Feedback
        bikeRidden: feedback.bikeRidden,
        favoriteAspect: feedback.favoriteAspect,
        concerns: feedback.concerns,
        comparedWith: feedback.comparedWith,

        // Purchase Intent Signals
        colorPreference: feedback.colorPreference,
        accessoriesInterest: feedback.accessoriesInterest,
        insuranceDiscussed: feedback.insuranceDiscussed,
        rtoRegistrationDiscussed: feedback.rtoRegistrationDiscussed,
        tradeInValuationRequested: feedback.tradeInValuationRequested,
        tradeInBikeDetails: feedback.tradeInBikeDetails,

        // Decision-Making Context
        decisionMakers: feedback.decisionMakers,
        competingOptions: feedback.competingOptions,
        nextStepRequested: feedback.nextStepRequested,
        specificQuestions: feedback.specificQuestions,

        //Follow-up Preferences
        preferredContactMethod: feedback.preferredContactMethod,
        preferredContactTime: feedback.preferredContactTime,
        scheduledFollowUp: feedback.scheduledFollowUp,

        // Engagement Depth
        brochureTaken: feedback.brochureTaken,
        priceDiscussionDepth: feedback.priceDiscussionDepth,
        financeOptionsExplored: feedback.financeOptionsExplored,
        deliveryTimelineAsked: feedback.deliveryTimelineAsked
      }
    };

    console.log("📦 Stage 2 Payload:", JSON.stringify(payload, null, 2));

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    console.log("📡 Stage 2 Response Status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Stage 2 Webhook Error Body:", errorText);
      throw new Error(`Webhook error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log("✅ Stage 2 Webhook Success:", data);

    // Map webhook response to our app's data structure
    return {
      intentScore: data.intentScore || 70,
      intentScoreBreakdown: data.intentScoreBreakdown || {},
      dropOffRisk: data.dropOffRisk || 'low',
      dropOffProbability: data.dropOffProbability || '30%',
      purchaseProbability: data.purchaseProbability || '70%',
      reEngagementActions: data.reEngagementActions || [],
      testRideRating: feedback.rating,
      budget: feedback.budget,
      timeline: feedback.timeline,
      interestedInFinance: feedback.finance,
      exchangeVehicle: feedback.exchange,
      insights: data.insights || [],
      concerns: data.concerns || []
    };
  } catch (error) {
    console.error('❌ Stage 2 Webhook Exception:', error);
    alert(`Stage 2 Webhook Failed: ${error.message}. Check console for details.`);
    // Fallback to basic analysis if webhook fails
    throw error;
  }
};



const INITIAL_LEADS = [];

// --- Sub-Components ---

// 1. Pre-Ride Lead Capture (Stage 1)
const PreRideForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    // Basic Info
    name: '',
    countryCode: '+91',
    mobile: '',
    location: '',
    locationMethod: 'manual',
    dealer: '',
    purchaseTimeline: '',
    whatsapp: true,

    // Bike Interest & Preferences
    interestedModels: [],
    bikeBrand: '',
    primaryUseCase: '',
    experienceLevel: '',
    currentBike: '',

    // Engagement Context
    leadSource: '',
    modelsViewed: [],
    brochureDownloaded: false,
    compareList: [],

    // Behavioral Signals
    sessionDuration: 0,
    previousVisits: 0,
    testRideTaken: false,
    accompaniedBy: ''
  });
  const [detecting, setDetecting] = useState(false);

  const handleDetectLocation = () => {
    const locations = [
      'Indiranagar, Bangalore',
      'Koramangala, Bangalore',
      'HSR Layout, Bangalore',
      'Whitefield, Bangalore',
      'Bandra West, Mumbai',
      'Andheri East, Mumbai',
      'Powai, Mumbai',
      'Connaught Place, Delhi',
      'Hauz Khas, Delhi',
      'Punjabi Bagh, Delhi',
      'Salt Lake, Kolkata',
      'Park Street, Kolkata',
      'Anna Nagar, Chennai',
      'T. Nagar, Chennai',
      'Jubilee Hills, Hyderabad',
      'Banjara Hills, Hyderabad',
      'Aundh, Pune',
      'Viman Nagar, Pune'
    ];
    const randomLocation = locations[Math.floor(Math.random() * locations.length)];
    setDetecting(true);
    setTimeout(() => {
      setFormData(prev => ({ ...prev, location: randomLocation, locationMethod: 'detect' }));
      setDetecting(false);
    }, 1200);
  };

  return (
    <div className="max-w-md w-full bg-white p-6 rounded-xl shadow-lg border border-gray-100 animate-fade-in">
      <div className="mb-6 border-b border-gray-100 pb-4">
        <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">Stage 1</span>
        <h2 className="text-xl font-bold text-gray-900 mt-2">Book Your Test Ride</h2>
        <p className="text-gray-500 text-sm">Enter details to unlock exclusive benefits.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-semibold text-gray-700">Name <span className="text-red-500">*</span></label>
          <input
            type="text"
            className="w-full px-4 py-3 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
            placeholder="e.g. Aditi Rao"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Mobile <span className="text-red-500">*</span></label>
          <div className="flex gap-2 mt-1">
            <select
              className="px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white"
              value={formData.countryCode}
              onChange={e => setFormData({ ...formData, countryCode: e.target.value })}
            >
              <option value="+91">🇮🇳 +91</option>
              <option value="+1">🇺🇸 +1</option>
              <option value="+44">🇬🇧 +44</option>
              <option value="+971">🇦🇪 +971</option>
              <option value="+65">🇸🇬 +65</option>
              <option value="+61">🇦🇺 +61</option>
            </select>
            <input
              type="tel"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="XXXXX XXXXX"
              value={formData.mobile}
              onChange={e => setFormData({ ...formData, mobile: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Location <span className="text-red-500">*</span></label>
          <div className="flex gap-2 mt-1">
            <input
              type="text"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
              placeholder="Area / Pincode"
              value={formData.location}
              onChange={e => setFormData({ ...formData, location: e.target.value, locationMethod: 'manual' })}
            />
            <button
              onClick={handleDetectLocation}
              className="px-4 border border-gray-300 rounded-lg text-orange-600 hover:bg-orange-50 transition-colors"
            >
              {detecting ? <span className="animate-spin">⌛</span> : <MapPin size={20} />}
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Select Dealer <span className="text-red-500">*</span></label>
          <select
            className="w-full px-4 py-3 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white"
            value={formData.dealer}
            onChange={e => setFormData({ ...formData, dealer: e.target.value })}
          >
            <option value="">Select a Dealer</option>
            <option value="Downtown Motors">Downtown Motors (2.5 km)</option>
            <option value="Westside Wheels">Westside Wheels (5 km)</option>
            <option value="Metro Moto Hub">Metro Moto Hub (3.2 km)</option>
            <option value="Highway Kings">Highway Kings (7.5 km)</option>
            <option value="Urban Riders">Urban Riders (4.1 km)</option>
            <option value="Pro Bike World">Pro Bike World (6.8 km)</option>
            <option value="Central Auto Plaza">Central Auto Plaza (1.8 km)</option>
            <option value="Champion Motors">Champion Motors (8.3 km)</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">How soon are you looking to buy? <span className="text-red-500">*</span></label>
          <select
            className="w-full px-4 py-3 mt-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white"
            value={formData.purchaseTimeline}
            onChange={e => setFormData({ ...formData, purchaseTimeline: e.target.value })}
          >
            <option value="">Select Timeline</option>
            <option value="Immediate">Immediate (Within 1 week)</option>
            <option value="1-2 months">1-2 months</option>
            <option value="3-6 months">3-6 months</option>
            <option value="6+ months">6+ months</option>
            <option value="Just exploring">Just exploring</option>
          </select>
        </div>

        {/* Bike Interest & Preferences Section */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Bike Preferences</h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-600">Bike Brand</label>
              <select
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                value={formData.bikeBrand}
                onChange={e => setFormData({ ...formData, bikeBrand: e.target.value })}
              >
                <option value="">Select Brand</option>
                <option value="KTM">KTM</option>
                <option value="Triumph">Triumph</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600">Primary Use</label>
              <select
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                value={formData.primaryUseCase}
                onChange={e => setFormData({ ...formData, primaryUseCase: e.target.value })}
              >
                <option value="">Select Use Case</option>
                <option value="Daily Commute">Daily Commute</option>
                <option value="Weekend Rides">Weekend Rides</option>
                <option value="Touring">Touring</option>
                <option value="Track/Performance">Track/Performance</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label className="text-xs font-semibold text-gray-600">Experience Level</label>
              <select
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                value={formData.experienceLevel}
                onChange={e => setFormData({ ...formData, experienceLevel: e.target.value })}
              >
                <option value="">Select Level</option>
                <option value="First Bike">First Bike</option>
                <option value="Upgrading">Upgrading</option>
                <option value="Experienced Rider">Experienced Rider</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600">Current Bike (if any)</label>
              <input
                type="text"
                disabled={formData.experienceLevel === 'First Bike'}
                className={`w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none ${formData.experienceLevel === 'First Bike' ? 'bg-gray-100 cursor-not-allowed text-gray-400' : ''}`}
                placeholder={formData.experienceLevel === 'First Bike' ? 'N/A - First Bike' : 'e.g. Honda CB300R'}
                value={formData.experienceLevel === 'First Bike' ? '' : formData.currentBike}
                onChange={e => setFormData({ ...formData, currentBike: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Engagement Context Section */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Additional Information</h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-600">How did you find us?</label>
              <select
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                value={formData.leadSource}
                onChange={e => setFormData({ ...formData, leadSource: e.target.value })}
              >
                <option value="">Select Source</option>
                <option value="Walk-in">Walk-in</option>
                <option value="Website">Website</option>
                <option value="Instagram">Instagram</option>
                <option value="Referral">Referral</option>
                <option value="Event">Event</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600">Coming with</label>
              <select
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                value={formData.accompaniedBy}
                onChange={e => setFormData({ ...formData, accompaniedBy: e.target.value })}
              >
                <option value="">Select</option>
                <option value="Alone">Alone</option>
                <option value="Friend">Friend</option>
                <option value="Family">Family</option>
                <option value="Partner">Partner</option>
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.brochureDownloaded}
                onChange={e => setFormData({ ...formData, brochureDownloaded: e.target.checked })}
                className="accent-orange-600"
              />
              <span className="text-xs text-gray-600">Send Brochure via Whatsapp</span>
            </label>
          </div>
        </div>

        <button
          onClick={() => formData.name && formData.mobile && formData.dealer && formData.purchaseTimeline && onSubmit(formData)}
          disabled={!formData.name || !formData.mobile || !formData.dealer || !formData.purchaseTimeline}
          className="w-full bg-gray-900 hover:bg-black text-white py-4 rounded-lg font-bold text-sm tracking-wide shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
        >
          BOOK TEST RIDE
        </button>

        <div className="flex items-center justify-center gap-2 pt-2">
          <input
            type="checkbox"
            checked={formData.whatsapp}
            onChange={() => setFormData({ ...formData, whatsapp: !formData.whatsapp })}
            className="accent-green-600 w-4 h-4"
          />
          <span className="text-xs text-gray-600 flex items-center gap-1">
            Get updates on WhatsApp <MessageCircle size={14} className="text-green-600" />
          </span>
        </div>
      </div>
    </div>
  );
};

// 2. Post-Ride Detailed Form (Stage 2)
const PostRideForm = ({ onSubmit, initialData }) => {
  const [data, setData] = useState({
    // Basic Feedback
    rating: 0,
    finance: false,
    exchange: false,
    timeline: '1 Week',
    budget: '',
    modelVariant: 'Pro',

    // Ride-Specific Feedback
    bikeRidden: '',
    favoriteAspect: [],
    concerns: [],
    comparedWith: '',

    // Purchase Intent Signals
    colorPreference: '',
    accessoriesInterest: [],
    insuranceDiscussed: false,
    rtoRegistrationDiscussed: false,
    tradeInValuationRequested: false,
    tradeInBikeDetails: {
      make: '',
      model: '',
      year: '',
      condition: ''
    },

    // Decision-Making Context
    decisionMakers: '',
    competingOptions: [],
    nextStepRequested: '',
    specificQuestions: '',

    // Follow-up Preferences
    preferredContactMethod: '',
    preferredContactTime: '',
    scheduledFollowUp: null,

    // Engagement Depth
    brochureTaken: false,
    priceDiscussionDepth: '',
    financeOptionsExplored: false,
    deliveryTimelineAsked: false
  });

  return (
    <div className="max-w-md w-full bg-white p-6 rounded-xl shadow-lg border border-gray-100 animate-slide-up">
      <div className="mb-6 text-center">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <CheckCircle className="text-green-600" size={24} />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Ride Complete!</h2>
        <p className="text-sm text-gray-500">Hi {initialData.name}, help us customize your offer.</p>
      </div>

      <div className="space-y-4">
        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">How was the experience?</label>
          <div className="flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setData({ ...data, rating: star })}
                className={`p-1 transition-transform hover:scale-110 ${data.rating >= star ? 'text-yellow-400' : 'text-gray-200'}`}
              >
                <svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        {/* Timeline & Budget */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Timeline</label>
            <select
              className="w-full p-2 border border-gray-300 rounded text-sm"
              value={data.timeline}
              onChange={(e) => setData({ ...data, timeline: e.target.value })}
            >
              <option value="Immediate">Immediate</option>
              <option value="1 Week">Within 1 Week</option>
              <option value="1 Month">Within 1 Month</option>
              <option value="3 Months+">3 Months+</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Budget</label>
            <input
              type="text"
              placeholder="e.g. 1.2L"
              className="w-full p-2 border border-gray-300 rounded text-sm"
              value={data.budget}
              onChange={(e) => setData({ ...data, budget: e.target.value })}
            />
          </div>
        </div>

        {/* Checkboxes */}
        <div className="grid grid-cols-2 gap-3">
          <div
            onClick={() => setData({ ...data, finance: !data.finance })}
            className={`p-3 rounded-lg border-2 cursor-pointer transition-all flex flex-col items-center text-center ${data.finance ? 'border-orange-500 bg-orange-50' : 'border-gray-100 hover:border-orange-200'}`}
          >
            <DollarSign size={20} className={`mb-1 ${data.finance ? 'text-orange-600' : 'text-gray-400'}`} />
            <p className="font-semibold text-xs">Need Loan?</p>
          </div>

          <div
            onClick={() => setData({ ...data, exchange: !data.exchange })}
            className={`p-3 rounded-lg border-2 cursor-pointer transition-all flex flex-col items-center text-center ${data.exchange ? 'border-orange-500 bg-orange-50' : 'border-gray-100 hover:border-orange-200'}`}
          >
            <Repeat size={20} className={`mb-1 ${data.exchange ? 'text-orange-600' : 'text-gray-400'}`} />
            <p className="font-semibold text-xs">Exchange?</p>
          </div>
        </div>

        {/* Ride-Specific Feedback Section */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Test Ride Experience</h3>

          <div>
            <label className="text-xs font-semibold text-gray-600">What did you love most?</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {['Power', 'Handling', 'Comfort', 'Design'].map((aspect) => (
                <label key={aspect} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={data.favoriteAspect.includes(aspect)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setData({ ...data, favoriteAspect: [...data.favoriteAspect, aspect] });
                      } else {
                        setData({ ...data, favoriteAspect: data.favoriteAspect.filter(a => a !== aspect) });
                      }
                    }}
                    className="accent-orange-600"
                  />
                  <span className="text-xs">{aspect}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-3">
            <label className="text-xs font-semibold text-gray-600">Any concerns?</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {['Price', 'Seat Height', 'Maintenance', 'Insurance'].map((concern) => (
                <label key={concern} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={data.concerns.includes(concern)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setData({ ...data, concerns: [...data.concerns, concern] });
                      } else {
                        setData({ ...data, concerns: data.concerns.filter(c => c !== concern) });
                      }
                    }}
                    className="accent-orange-600"
                  />
                  <span className="text-xs">{concern}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Purchase Intent Signals */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Purchase Details</h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-600">Color Preference</label>
              <input
                type="text"
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="e.g. Orange"
                value={data.colorPreference}
                onChange={(e) => setData({ ...data, colorPreference: e.target.value })}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600">Decision Makers</label>
              <select
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                value={data.decisionMakers}
                onChange={(e) => setData({ ...data, decisionMakers: e.target.value })}
              >
                <option value="">Select</option>
                <option value="Self">Self</option>
                <option value="Consulting Family">Consulting Family</option>
                <option value="Consulting Partner">Consulting Partner</option>
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className="text-xs font-semibold text-gray-600">Interested in accessories?</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {['Riding Gear', 'Luggage', 'Exhaust', 'Protection'].map((accessory) => (
                <label key={accessory} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={data.accessoriesInterest.includes(accessory)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setData({ ...data, accessoriesInterest: [...data.accessoriesInterest, accessory] });
                      } else {
                        setData({ ...data, accessoriesInterest: data.accessoriesInterest.filter(a => a !== accessory) });
                      }
                    }}
                    className="accent-orange-600"
                  />
                  <span className="text-xs">{accessory}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={data.insuranceDiscussed}
                onChange={(e) => setData({ ...data, insuranceDiscussed: e.target.checked })}
                className="accent-orange-600"
              />
              <span className="text-xs">Discussed insurance</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={data.financeOptionsExplored}
                onChange={(e) => setData({ ...data, financeOptionsExplored: e.target.checked })}
                className="accent-orange-600"
              />
              <span className="text-xs">Explored finance</span>
            </label>
          </div>
        </div>

        {/* Follow-up Preferences */}
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h3 className="text-sm font-bold text-gray-700 mb-3">Follow-up Preferences</h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-600">Preferred Contact</label>
              <select
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                value={data.preferredContactMethod}
                onChange={(e) => setData({ ...data, preferredContactMethod: e.target.value })}
              >
                <option value="">Select</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Call">Call</option>
                <option value="Email">Email</option>
                <option value="Visit">Visit</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600">Best Time</label>
              <select
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                value={data.preferredContactTime}
                onChange={(e) => setData({ ...data, preferredContactTime: e.target.value })}
              >
                <option value="">Select</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className="text-xs font-semibold text-gray-600">Next Step</label>
            <select
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
              value={data.nextStepRequested}
              onChange={(e) => setData({ ...data, nextStepRequested: e.target.value })}
            >
              <option value="">Select</option>
              <option value="Want Quotation">Want Quotation</option>
              <option value="Need Finance Details">Need Finance Details</option>
              <option value="Checking with Family">Checking with Family</option>
            </select>
          </div>
        </div>

        <button
          onClick={() => onSubmit(data)}
          disabled={data.rating === 0}
          className={`w-full py-4 rounded-lg font-bold shadow-lg transition-colors ${data.rating > 0 ? 'bg-orange-600 hover:bg-orange-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
        >
          UPDATE PREFERENCES
        </button>
      </div>
    </div>
  );
};

// 3. Animation Components
const TransitAnimation = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const steps = [
      setTimeout(() => setStep(1), 500),  // Locating
      setTimeout(() => setStep(2), 1500), // Route Found
      setTimeout(() => setStep(3), 2500), // Arriving
      setTimeout(onComplete, 3500)        // Done
    ];
    return () => steps.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-lg border border-gray-100 text-center animate-fade-in">
      <h3 className="text-lg font-bold text-gray-800 mb-6">Tracking Your Ride</h3>

      {/* Map Visualization */}
      <div className="relative h-32 bg-gray-50 rounded-xl overflow-hidden mb-6 border border-gray-200">
        {/* Grid Background */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '10px 10px' }}></div>

        {/* Path Line */}
        <div className="absolute top-1/2 left-10 right-10 h-1 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-orange-500 transition-all duration-1000 ease-linear"
            style={{ width: `${(step / 3) * 100}%` }}></div>
        </div>

        {/* Checkpoints */}
        <div className="absolute top-1/2 left-10 -translate-y-1/2 -translate-x-1/2">
          <div className={`w-4 h-4 rounded-full border-2 ${step >= 0 ? 'bg-orange-500 border-orange-500' : 'bg-white border-gray-300'}`}></div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2">
          <div className={`w-4 h-4 rounded-full border-2 transition-colors duration-500 ${step >= 1 ? 'bg-orange-500 border-orange-500' : 'bg-white border-gray-300'}`}></div>
        </div>
        <div className="absolute top-1/2 right-10 -translate-y-1/2 translate-x-1/2">
          <div className={`w-4 h-4 rounded-full border-2 transition-colors duration-500 ${step >= 3 ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'}`}></div>
        </div>

        {/* Moving Bike */}
        <div className="absolute top-1/2 -translate-y-1/2 transition-all duration-1000 ease-linear z-10"
          style={{ left: `calc(${10 + ((step / 3) * 80)}% - 16px)` }}>
          <div className="bg-orange-600 p-2 rounded-full text-white shadow-lg transform -scale-x-100">
            <Bike size={20} />
          </div>
        </div>
      </div>

      {/* Status Text */}
      <div className="space-y-1">
        <p className="text-lg font-bold text-gray-800 transition-all duration-300">
          {step === 0 && "Locating nearest dealer..."}
          {step === 1 && "Calculating best route..."}
          {step === 2 && "Heading to destination..."}
          {step === 3 && "Arriving at dealer!"}
        </p>
        <p className="text-xs text-orange-600 font-medium flex items-center justify-center gap-1 animate-pulse">
          <Zap size={12} /> Sending data to AI Agent...
        </p>
      </div>
    </div>
  );
};

// Submitting Animation (prevents double clicks)
const SubmittingAnimation = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const steps = [
      setTimeout(() => setStep(1), 600),
      setTimeout(() => setStep(2), 1200),
      setTimeout(() => setStep(3), 1800),
    ];
    return () => steps.forEach(clearTimeout);
  }, []);

  const stepsList = [
    { label: "Validating your details...", icon: CheckCircle },
    { label: "Logging your entry...", icon: ClipboardList },
    { label: "Connecting to AI Agent...", icon: Zap },
  ];

  return (
    <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-lg border border-gray-100 text-center animate-fade-in">
      <div className="relative mb-6 inline-block">
        <div className="absolute inset-0 bg-orange-100 rounded-full animate-ping opacity-75"></div>
        <div className="relative bg-white p-4 rounded-full border-2 border-orange-100 z-10 shadow-sm">
          <ClipboardList className="text-orange-500 animate-pulse" size={32} />
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-2">Booking Your Test Ride</h3>
      <p className="text-sm text-gray-500 mb-6">Please wait while we process your request...</p>

      <div className="space-y-3 max-w-xs mx-auto text-left">
        {stepsList.map((s, idx) => (
          <div key={idx} className={`flex items-center gap-3 transition-all duration-500 ${step >= idx ? 'opacity-100 transform translate-x-0' : 'opacity-30 transform -translate-x-4'}`}>
            <div className={`p-1.5 rounded-full ${step > idx ? 'bg-green-100 text-green-600' : step === idx ? 'bg-orange-100 text-orange-600 animate-pulse' : 'bg-gray-100 text-gray-400'}`}>
              {step > idx ? <CheckCircle size={14} /> : <s.icon size={14} />}
            </div>
            <span className={`text-sm font-medium ${step === idx ? 'text-gray-900' : 'text-gray-500'}`}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-400 flex items-center justify-center gap-1.5">
          <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
          Processing your request...
        </p>
      </div>
    </div>
  );
};


const ConversionAnimation = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const steps = [
      setTimeout(() => setStep(1), 800),  // Analyzing
      setTimeout(() => setStep(2), 1600), // Risk
      setTimeout(() => setStep(3), 2400), // Offer
      setTimeout(onComplete, 3200)        // Done
    ];
    return () => steps.forEach(clearTimeout);
  }, [onComplete]);

  const stepsList = [
    { label: "Analyzing Test Ride Feedback", icon: MessageCircle },
    { label: "Evaluating Purchase Intent", icon: TrendingUp },
    { label: "Calculating Drop-off Risk", icon: AlertTriangle },
    { label: "Generating Personalized Offer", icon: Sparkles },
  ];

  return (
    <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-lg border border-gray-100 text-center animate-fade-in">
      <div className="relative mb-8 inline-block">
        <div className="absolute inset-0 bg-orange-100 rounded-full animate-ping opacity-75"></div>
        <div className="relative bg-white p-4 rounded-full border-2 border-orange-100 z-10 shadow-sm">
          <Sparkles className="text-orange-500 animate-spin-slow" size={32} />
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-6">AI Agent Analysis</h3>

      <div className="space-y-3 max-w-xs mx-auto text-left">
        {stepsList.map((s, idx) => (
          <div key={idx} className={`flex items-center gap-3 transition-all duration-500 ${step >= idx ? 'opacity-100 transform translate-x-0' : 'opacity-30 transform -translate-x-4'}`}>
            <div className={`p-1.5 rounded-full ${step > idx ? 'bg-green-100 text-green-600' : step === idx ? 'bg-orange-100 text-orange-600 animate-pulse' : 'bg-gray-100 text-gray-400'}`}>
              {step > idx ? <CheckCircle size={14} /> : <s.icon size={14} />}
            </div>
            <span className={`text-sm font-medium ${step === idx ? 'text-gray-900' : 'text-gray-500'}`}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-8 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-400 flex items-center justify-center gap-1.5">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Connected to QualifyPro Neural Engine
        </p>
      </div>
    </div>
  );
};

// --- Main Components ---

const Dashboard = ({ leads, deleteLead }) => {
  const [expandedId, setExpandedId] = useState(null);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
        <h3 className="font-bold text-gray-800">Agent Dashboard (Live)</h3>
        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full animate-pulse">System Active</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
            <tr>
              <th className="px-6 py-3 text-left">Lead</th>
              <th className="px-6 py-3 text-left">Intent Score</th>
              <th className="px-6 py-3 text-left">Risk Analysis</th>
              <th className="px-6 py-3 text-left">Next Best Action</th>
              <th className="px-6 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {leads.map((lead) => (
              <React.Fragment key={lead.id}>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{lead.name}</div>
                    <div className="text-xs text-gray-500">{lead.stage}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${lead.intentScore > 75 ? 'bg-green-500' : lead.intentScore > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${lead.intentScore}%` }}
                        />
                      </div>
                      <span className="font-bold text-xs">{lead.intentScore}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span className={`inline-flex w-fit items-center px-2 py-0.5 rounded text-xs font-medium ${lead.dropOffRisk === 'high' ? 'bg-red-100 text-red-800' :
                        lead.dropOffRisk === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                        {lead.dropOffRisk.toUpperCase()} RISK
                      </span>
                      <span className="text-xs text-gray-500">Drop-off Prob: {lead.dropOffProbability}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {lead.reEngagementActions.length > 0 ? (
                      <div className="flex items-center gap-2 text-gray-700">
                        <Zap size={14} className="text-orange-500" />
                        <span className="truncate max-w-[200px]">{lead.reEngagementActions[0].action}</span>
                      </div>
                    ) : <span className="text-gray-400">-</span>}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteLead(lead.id);
                        }}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        title="Delete Lead"
                      >
                        <Trash2 size={18} />
                      </button>
                      <button
                        onClick={() => setExpandedId(expandedId === lead.id ? null : lead.id)}
                        className="text-gray-400 hover:text-gray-600 p-1"
                      >
                        {expandedId === lead.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                    </div>
                  </td>
                </tr>
                {/* Expanded Details View */}
                {expandedId === lead.id && (
                  <tr className="bg-gray-50/50">
                    <td colSpan={5} className="px-6 py-4">
                      <div className="grid grid-cols-2 gap-6">
                        <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                          <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Score Breakdown</h4>
                          <div className="space-y-2">
                            {lead.intentScoreBreakdown && Object.entries(lead.intentScoreBreakdown).map(([key, val]) => (
                              <div key={key} className="flex justify-between text-xs">
                                <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                <span className="font-bold text-gray-900">+{val} pts</span>
                              </div>
                            ))}
                            <div className="border-t border-gray-100 mt-2 pt-2 flex justify-between text-sm font-bold">
                              <span>Total Intent Score</span>
                              <span className={lead.intentScore > 75 ? 'text-green-600' : 'text-orange-600'}>{lead.intentScore}/100</span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                          <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Re-engagement Plan</h4>
                          <div className="space-y-3">
                            {lead.reEngagementActions.map((action, idx) => (
                              <div key={idx} className="flex gap-3 items-start">
                                <div className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${action.priority === 'high' ? 'bg-red-500' : 'bg-blue-500'}`} />
                                <div>
                                  <p className="text-xs font-medium text-gray-900">{action.action}</p>
                                  <p className="text-[10px] text-gray-500 capitalize">{action.priority} Priority • {action.timing}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default function LeadConversionSystem() {
  const [activeTab, setActiveTab] = useState('journey');
  const [journeyStage, setJourneyStage] = useState('captured');
  const [currentLead, setCurrentLead] = useState(null);
  const [leads, setLeads] = useState(() => {
    const savedLeads = localStorage.getItem('leads');
    return savedLeads ? JSON.parse(savedLeads) : INITIAL_LEADS;
  });

  useEffect(() => {
    localStorage.setItem('leads', JSON.stringify(leads));
  }, [leads]);

  const deleteLead = (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      setLeads(prev => prev.filter(lead => lead.id !== id));
      if (currentLead && currentLead.id === id) {
        setCurrentLead(null);
        setJourneyStage('captured');
      }
    }
  };

  // Handlers for the Journey Flow
  const startJourney = async (formData) => {
    // Show submitting animation immediately to prevent double-clicks
    setJourneyStage('submitting');

    // 1. Create Base Lead
    const baseLead = {
      id: `L-${1045 + leads.length}`,
      name: formData.name,
      mobile: formData.mobile,
      location: formData.location,
      dealer: formData.dealer,
      stage: 'transit',
      lastActive: 'Just now',
      whatsappOptIn: formData.whatsapp,
      notes: ['Form filled'],
      intentScore: 0,
      dropOffRisk: 'high',
      dropOffProbability: '100%',
      reEngagementActions: [],
      insights: []
    };

    // 2. Run AI Analysis Stage 1 via Webhook
    try {
      const stage1Analysis = await callWebhookStage1(formData);
      const newLead = { ...baseLead, ...stage1Analysis };

      setCurrentLead(newLead);
      setLeads(prev => [newLead, ...prev]);
      setJourneyStage('transit');
    } catch (error) {
      console.error("Stage 1 Webhook Failed:", error);
      alert("Failed to start journey. Please check your connection or try again.");
      setJourneyStage('captured'); // Go back to form on error
    }
  };

  const handleTransitComplete = () => {
    setJourneyStage('at-dealer');
    if (currentLead) {
      setLeads(prev => prev.map(l => l.id === currentLead.id ? { ...l, stage: 'at-dealer' } : l));
    }
  };

  const handleCompleteTestRide = () => {
    setJourneyStage('test-ride-done');
  };

  const handlePostRideSubmit = async (data) => {
    if (!currentLead) return;
    setJourneyStage('processing-final');

    // Call Webhook AI Analysis Stage 2
    try {
      const stage2Analysis = await callWebhookStage2(currentLead, data);
      const finalLead = {
        ...currentLead,
        ...stage2Analysis,
        stage: 'converted'
      };

      setCurrentLead(finalLead);
      setLeads(prev => prev.map(l => l.id === finalLead.id ? finalLead : l));
      setJourneyStage('converted');
    } catch (error) {
      console.error("Stage 2 Webhook Failed:", error);
      alert("Failed to submit feedback. Please try again.");
      // Optional: Revert stage change if needed, but 'processing-final' is just a loading state.
      setJourneyStage('test-ride-done'); // Go back to form
    }
  };

  const resetJourney = () => {
    setCurrentLead(null);
    setJourneyStage('captured');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20">

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white font-bold">
            <Zap size={20} fill="currentColor" />
          </div>
          <span className="font-bold text-xl">Qualify<span className="text-orange-600">Pro</span>.ai</span>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('journey')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'journey' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
          >
            Live Customer Journey
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'dashboard' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
          >
            Agent Dashboard
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <p className="text-sm font-bold">Sales Agent</p>
            <p className="text-xs text-green-600">Active Now</p>
          </div>
          <div className="w-9 h-9 bg-gray-200 rounded-full overflow-hidden">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Agent" alt="profile" />
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto py-8 px-4">

        {activeTab === 'dashboard' ? (
          <Dashboard leads={leads} deleteLead={deleteLead} />
        ) : (
          <div className="flex flex-col items-center">

            {/* PROGRESS BAR */}
            <div className="w-full max-w-2xl mb-10">
              <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                <span className={['captured', 'submitting'].includes(journeyStage) ? 'text-orange-600' : 'text-green-600'}>1. Capture</span>
                <span className={['transit', 'at-dealer'].includes(journeyStage) ? 'text-orange-600' : journeyStage === 'captured' ? 'text-gray-300' : 'text-green-600'}>2. Visit</span>
                <span className={['test-ride-done', 'processing-final'].includes(journeyStage) ? 'text-orange-600' : ['converted'].includes(journeyStage) ? 'text-green-600' : 'text-gray-300'}>3. Feedback</span>
                <span className={journeyStage === 'converted' ? 'text-orange-600' : 'text-gray-300'}>4. Result</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500 transition-all duration-1000 ease-in-out"
                  style={{
                    width: ['captured', 'submitting'].includes(journeyStage) ? '25%' :
                      ['transit', 'at-dealer'].includes(journeyStage) ? '50%' :
                        ['test-ride-done', 'processing-final'].includes(journeyStage) ? '75%' : '100%'
                  }}
                />
              </div>
            </div>

            {/* STAGE 1: CAPTURE */}
            {journeyStage === 'captured' && (
              <PreRideForm onSubmit={startJourney} />
            )}

            {/* SUBMITTING ANIMATION */}
            {journeyStage === 'submitting' && (
              <SubmittingAnimation />
            )}

            {/* TRANSIT ANIMATION */}
            {journeyStage === 'transit' && (
              <TransitAnimation onComplete={handleTransitComplete} />
            )}

            {/* STAGE 1.5: AT DEALER (AGENT VIEW) */}
            {journeyStage === 'at-dealer' && currentLead && (
              <div className="w-full max-w-lg bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500 animate-fade-in">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Customer Arrived</h2>
                    <p className="text-gray-500">{currentLead.name} is at {currentLead.dealer}</p>
                  </div>
                  <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
                    ACTION REQUIRED
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">AI Pre-Ride Analysis</h4>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Initial Intent Score</span>
                    <span className="font-bold text-orange-600">{currentLead.intentScore}/100</span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-gray-600">Drop-off Risk</span>
                    <span className={`font-bold ${currentLead.dropOffRisk === 'high' ? 'text-red-600' : 'text-green-600'} uppercase`}>
                      {currentLead.dropOffRisk} ({currentLead.dropOffProbability})
                    </span>
                  </div>

                  <div className="bg-white p-3 rounded border border-gray-200">
                    <p className="text-xs font-bold text-gray-700 mb-1">Recommended Actions:</p>
                    <ul className="text-xs text-gray-600 space-y-1">
                      {currentLead.reEngagementActions.slice(0, 2).map((act, i) => (
                        <li key={i} className="flex items-start gap-1">
                          <span className="text-orange-500 mt-0.5">•</span> {act.action}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  onClick={handleCompleteTestRide}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <ClipboardList size={18} />
                  COMPLETE TEST RIDE
                </button>
              </div>
            )}

            {/* STAGE 2: POST RIDE FORM */}
            {journeyStage === 'test-ride-done' && currentLead && (
              <PostRideForm initialData={currentLead} onSubmit={handlePostRideSubmit} />
            )}

            {/* PROCESSING ANIMATION */}
            {journeyStage === 'processing-final' && (
              <ConversionAnimation onComplete={() => { }} />
            )}

            {/* FINAL RESULT */}
            {journeyStage === 'converted' && currentLead && (
              <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-2xl border border-green-100 text-center animate-scale-up">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="text-green-600" size={32} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Lead Analysis Complete</h2>
                <p className="text-gray-500 mb-6">Data synchronized with Dealer CRM</p>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase font-bold">New Intent Score</p>
                    <p className="text-3xl font-bold text-green-600">{currentLead.intentScore}</p>
                    <p className="text-[10px] text-gray-400">out of 100</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase font-bold">Purchase Prob.</p>
                    <p className="text-2xl font-bold text-blue-600">{currentLead.purchaseProbability}</p>
                    <p className="text-[10px] text-gray-400">AI Prediction</p>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg text-left mb-6">
                  <p className="text-xs font-bold text-blue-800 uppercase mb-2 flex items-center gap-1">
                    <Zap size={12} /> Priority Re-engagement Actions
                  </p>
                  <ul className="space-y-2">
                    {currentLead.reEngagementActions.slice(0, 3).map((act, i) => (
                      <li key={i} className="text-sm text-blue-900 flex gap-2 items-start">
                        <div className="min-w-[4px] h-[4px] rounded-full bg-blue-500 mt-2"></div>
                        {act.action}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={resetJourney}
                  className="text-gray-400 hover:text-gray-600 text-sm flex items-center justify-center gap-1 mx-auto"
                >
                  <Repeat size={14} /> Start New Demo Journey
                </button>
              </div>
            )}

          </div>
        )}

      </main>

      {/* Global CSS for Animations */}
      <style>{`
        .animate-fade-in { animation: fadeIn 0.5s ease-out; }
        .animate-slide-up { animation: slideUp 0.5s ease-out; }
        .animate-scale-up { animation: scaleUp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .animate-spin-slow { animation: spin 3s linear infinite; }
        
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleUp { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        @keyframes drive {
          0% { left: 5%; }
          100% { left: 85%; }
        }
        .animate-drive-right {
          animation: drive 3s ease-in-out forwards;
        }
      `}</style>
    </div>
  );
}