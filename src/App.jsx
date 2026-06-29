import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Activity,
  Building2,
  CheckCircle2,
  Trash2,
  Plus,
  Search,
  MessageSquare,
  Leaf,
  Truck,
  MapPin,
  TrendingUp,
  Briefcase,
  ShieldCheck,
  FileText,
  Sparkles,
  Clock,
  ArrowRight,
  DollarSign,
  Settings,
  AlertTriangle,
  Check,
  RotateCcw,
  Menu,
} from "lucide-react";

import {
  initialIndustries,
  initialByproducts,
  initialDemands,
  initialTransactions,
} from "./utils/mockData";
import { standardizeInput } from "./utils/standardizer";
import { calculateMatch, findMatchesForWaste, findMatchesForDemand, getDistance } from "./utils/matcher";

function App() {
  // Login & Authentication states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState("admin@apexsteel.com");
  const [loginPassword, setLoginPassword] = useState("symbiolink2026");
  const [loginError, setLoginError] = useState("");

  // Navigation & User simulation states
  const [activeTab, setActiveTab] = useState("dashboard");
  const [industries, setIndustries] = useState(initialIndustries);
  const [byproducts, setByproducts] = useState(initialByproducts);
  const [demands, setDemands] = useState(initialDemands);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [currentUserId, setCurrentUserId] = useState("ind-1"); // Apex Steel default

  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginEmail.includes("@")) {
      setLoginError("Please enter a valid company email address.");
      return;
    }
    setIsLoggedIn(true);
    setLoginError("");
  };


  // Form states (Byproduct list)
  const [rawDesc, setRawDesc] = useState("");
  const [rawQty, setRawQty] = useState("");
  const [rawUnit, setRawUnit] = useState("tons");
  const [rawPrice, setRawPrice] = useState("0");
  const [costType, setCostType] = useState("free");
  const [availability, setAvailability] = useState("Immediate");
  const [properties, setProperties] = useState("");
  
  // Standardizer AI preview state
  const [standardizedPreview, setStandardizedPreview] = useState(null);

  // Form states (Demand list)
  const [reqMaterial, setReqMaterial] = useState("");
  const [reqQty, setReqQty] = useState("");
  const [reqUnit, setReqUnit] = useState("tons");
  const [reqHazard, setReqHazard] = useState("low");

  // Matching Selection
  const [selectedWasteForMatch, setSelectedWasteForMatch] = useState(null);

  // Chat & Negotiation states
  const [activeChannel, setActiveChannel] = useState(null); // 'wasteId-demandId'
  const [chatInput, setChatInput] = useState("");
  const [chats, setChats] = useState({});
  const [activeContract, setActiveContract] = useState(null);
  const [isTyping, setIsTyping] = useState(false);

  // Search in Marketplace
  const [marketSearch, setMarketSearch] = useState("");
  const [marketFilter, setMarketFilter] = useState("all");

  const chatEndRef = useRef(null);

  // Current logged in industry
  const currentUser = useMemo(() => {
    return industries.find(ind => ind.id === currentUserId) || industries[0];
  }, [industries, currentUserId]);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, activeChannel, isTyping]);

  // Initializing pre-filled chats for active transactions
  useEffect(() => {
    const defaultChats = {
      "tx-2-chat": [
        {
          id: "m1",
          senderId: "ind-5",
          senderName: "EcoFood Processing",
          text: "Hi Apex Steel, our pre-treated organic wastewater is ready for your cooling loops. The system matches us at 87% due to close distance (42km) and state compatibility.",
          timestamp: "10:30 AM",
        },
        {
          id: "m2",
          senderId: "ind-1",
          senderName: "Apex Steel Mill",
          text: "Excellent. Let's arrange logistics. Our cooling towers can process water of this pH level easily. Is it free of charges?",
          timestamp: "10:45 AM",
        },
        {
          id: "m3",
          senderId: "ind-5",
          senderName: "EcoFood Processing",
          text: "Yes, we are listing it for free to avoid municipal wastewater treatment surcharges. It is a win-win for both.",
          timestamp: "10:48 AM",
        },
      ]
    };
    setChats(defaultChats);
  }, []);

  // AI recommendations selector based on current user context
  const aiRecommendations = useMemo(() => {
    if (currentUser.id === "ind-1") {
      // Apex Steel
      return {
        tip: "Replace process cooling water with Pre-treated Organic Wastewater from EcoFood Processing.",
        savings: "$4,000 / year",
        co2: "80 tons CO₂",
        matchPct: 87,
        source: "EcoFood Processing",
        action: "Connect now to arrange pipeline diversion."
      };
    } else if (currentUser.id === "ind-2") {
      // Titan Cement
      return {
        tip: "Replace raw Pozzolanic materials with Blast Furnace Steel Slag from Apex Steel Mill.",
        savings: "$19,500 / year",
        co2: "182 tons CO₂",
        matchPct: 92,
        source: "Apex Steel Mill",
        action: "Establish slag grinding circuit."
      };
    } else if (currentUser.id === "ind-3") {
      // Green Valley Paper
      return {
        tip: "Route your Residual Waste Steam to nearby Titan Cement Plant for preheating raw material kilns.",
        savings: "$12,000 / year",
        co2: "76 tons CO₂",
        matchPct: 85,
        source: "Titan Cement Plant",
        action: "Initiate pipeline feasibility study."
      };
    } else {
      return {
        tip: "Check matching dashboard to discover replace-raw-material opportunities with adjacent facilities.",
        savings: "Varies",
        co2: "Highly optimized",
        matchPct: 75,
        source: "Ecosystem",
        action: "Submit a new waste or demand listing."
      };
    }
  }, [currentUser]);

  // Aggregate Sustainability Metrics (Environmental Impact)
  const stats = useMemo(() => {
    let co2 = 0;
    let landfill = 0;
    let financial = 0;
    let transactionsCount = transactions.length;

    transactions.forEach(tx => {
      co2 += tx.co2Saved || 0;
      landfill += tx.landfillDiverted || 0;
      financial += tx.financialSavings || 0;
    });

    return {
      co2Saved: Math.round(co2),
      landfillDiverted: Math.round(landfill),
      financialSavings: Math.round(financial),
      activeTrans: transactionsCount,
    };
  }, [transactions]);

  // Handle uploader NLP trigger
  const handleAnalyzeInput = () => {
    if (!rawDesc) return;
    const result = standardizeInput(rawDesc, rawQty, rawUnit);
    setStandardizedPreview(result);
  };

  // Submit byproduct listing
  const handleSubmitByproduct = (e) => {
    e.preventDefault();
    if (!rawDesc || !rawQty) return;

    // Standardize if not done yet
    const standardized = standardizedPreview || standardizeInput(rawDesc, rawQty, rawUnit);

    const newListing = {
      id: `waste-${Date.now()}`,
      userId: currentUser.id,
      companyName: currentUser.name,
      material: standardized.material,
      displayName: standardized.displayName,
      category: standardized.category,
      quantity: parseFloat(rawQty),
      unit: standardized.unit,
      hazardLevel: standardized.hazard_level,
      state: standardized.state,
      properties: properties || "Industrial byproduct, verified safety standards",
      availability: availability || "Immediate",
      cost: costType,
      price: costType === "sell" ? parseFloat(rawPrice) : 0,
      co2Factor: emissionsFactors[standardized.category] || 0.20,
    };

    setByproducts(prev => [newListing, ...prev]);
    
    // Reset uploader form
    setRawDesc("");
    setRawQty("");
    setProperties("");
    setStandardizedPreview(null);
    setActiveTab("marketplace");
  };

  // Submit demand listing
  const handleSubmitDemand = (e) => {
    e.preventDefault();
    if (!reqMaterial || !reqQty) return;

    const newDemand = {
      id: `demand-${Date.now()}`,
      userId: currentUser.id,
      companyName: currentUser.name,
      requiredMaterial: reqMaterial.toLowerCase().replace(/\s+/g, "_"),
      displayName: reqMaterial,
      category: "other_waste", // will resolve in matching
      requiredQuantity: parseFloat(reqQty),
      unit: reqUnit,
      state: "solid",
      acceptableHazard: reqHazard,
    };

    setDemands(prev => [newDemand, ...prev]);
    setReqMaterial("");
    setReqQty("");
    setActiveTab("marketplace");
  };

  // Filter listings in marketplace
  const filteredByproducts = useMemo(() => {
    return byproducts.filter(item => {
      const matchesSearch = item.displayName.toLowerCase().includes(marketSearch.toLowerCase()) ||
                            item.companyName.toLowerCase().includes(marketSearch.toLowerCase());
      if (marketFilter === "all") return matchesSearch;
      return matchesSearch && item.category === marketFilter;
    });
  }, [byproducts, marketSearch, marketFilter]);

  const filteredDemands = useMemo(() => {
    return demands.filter(item => {
      const matchesSearch = item.displayName.toLowerCase().includes(marketSearch.toLowerCase()) ||
                            item.companyName.toLowerCase().includes(marketSearch.toLowerCase());
      if (marketFilter === "all") return matchesSearch;
      return matchesSearch && item.category === marketFilter;
    });
  }, [demands, marketSearch, marketFilter]);

  // AI Matching List
  const userByproducts = useMemo(() => {
    return byproducts.filter(b => b.userId === currentUser.id);
  }, [byproducts, currentUser]);

  const selectedWasteMatches = useMemo(() => {
    if (!selectedWasteForMatch) return [];
    return findMatchesForWaste(selectedWasteForMatch, demands, industries);
  }, [selectedWasteForMatch, demands, industries]);

  // Handle switching users to test platform context
  const handleUserChange = (e) => {
    setCurrentUserId(e.target.value);
    setSelectedWasteForMatch(null);
    setActiveChannel(null);
  };

  // Initiate chat / Exchange negotiation
  const handleStartExchange = (waste, demand, generator, consumer, matchInfo) => {
    const channelId = `${waste.id}-${demand.id}`;
    
    // Build initial chat if doesn't exist
    if (!chats[channelId]) {
      const initialMsgs = [
        {
          id: `sys-${Date.now()}`,
          isSystem: true,
          text: `🔗 System Match Activated (${matchInfo.score}% Compatibility Rating)`,
        },
        {
          id: `m-${Date.now()}-1`,
          senderId: generator.id,
          senderName: generator.name,
          text: `Hello, we listed ${waste.quantity} ${waste.unit} of ${waste.displayName}. The platform identified a high compatibility symbiosis with your demand. Would you like to proceed with the exchange?`,
          timestamp: "Just Now",
        }
      ];

      setChats(prev => ({
        ...prev,
        [channelId]: initialMsgs
      }));
    }

    setActiveChannel({
      id: channelId,
      waste,
      demand,
      generator,
      consumer,
      matchInfo,
      step: 1 // Negotiation sequence
    });

    setActiveTab("chat");
  };

  // Chat message sending and Auto-negotiator responder
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeChannel) return;

    const currentChannelId = activeChannel.id;
    const userMsg = {
      id: `usr-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: chatInput,
      timestamp: "Just Now",
    };

    setChats(prev => ({
      ...prev,
      [currentChannelId]: [...(prev[currentChannelId] || []), userMsg]
    }));

    setChatInput("");
    setIsTyping(true);

    // Trigger simulated response based on role and step
    setTimeout(() => {
      setIsTyping(false);
      let responseText = "";
      let nextStep = activeChannel.step;

      const isGenerator = currentUser.id === activeChannel.generator.id;
      const partnerName = isGenerator ? activeChannel.consumer.name : activeChannel.generator.name;
      const partnerId = isGenerator ? activeChannel.consumer.id : activeChannel.generator.id;

      if (activeChannel.step === 1) {
        responseText = `Yes! We are highly interested. The material specifications (${activeChannel.waste.properties}) perfectly align with our operations. Can we discuss the transport arrangement and coordinate routes?`;
        nextStep = 2;
      } else if (activeChannel.step === 2) {
        responseText = `We ran the routing optimizer. Total distance is ${activeChannel.matchInfo.distance} km, creating an estimated shipping cost of $${activeChannel.matchInfo.transportCost}. Let's split this cost or structure it in the supply contract. What are your pricing expectations?`;
        nextStep = 3;
      } else if (activeChannel.step === 3) {
        const pricingInfo = activeChannel.waste.cost === "free" ? "as free of charge" : `at $${activeChannel.waste.price} per unit`;
        responseText = `Perfect. Since the item is listed ${pricingInfo}, we have finalized the parameters: Expected Financial Savings of $${activeChannel.matchInfo.expectedSavings} and CO₂ reduction of ${activeChannel.matchInfo.co2Saved} tons. The platform has compiled the official Industrial Symbiosis Agreement! Open the contract to sign and activate the shipment link.`;
        nextStep = 4;
      } else {
        responseText = "We are ready to proceed. Let's sign the contract agreement to schedule logistics dispatch.";
      }

      const partnerMsg = {
        id: `prt-${Date.now()}`,
        senderId: partnerId,
        senderName: partnerName,
        text: responseText,
        timestamp: "Just Now",
      };

      setChats(prev => ({
        ...prev,
        [currentChannelId]: [...(prev[currentChannelId] || []), partnerMsg]
      }));

      // Update channel step
      setActiveChannel(prev => ({ ...prev, step: nextStep }));
    }, 1500);
  };

  // Compile Contract
  const handleOpenContract = () => {
    if (!activeChannel) return;
    const { waste, demand, generator, consumer, matchInfo } = activeChannel;
    
    const draftContract = {
      id: `contract-${Date.now()}`,
      channelId: activeChannel.id,
      generatorName: generator.name,
      consumerName: consumer.name,
      material: waste.displayName,
      quantity: matchInfo.matchedQuantity,
      unit: waste.unit,
      price: waste.cost === "free" ? "Free / Resource Exchange" : `$${waste.price} per unit`,
      distance: matchInfo.distance,
      co2Saved: matchInfo.co2Saved,
      savings: matchInfo.expectedSavings,
      transitCost: matchInfo.transportCost,
      date: new Date().toISOString().split("T")[0],
      signedByGenerator: false,
      signedByConsumer: false,
    };

    setActiveContract(draftContract);
  };

  // Sign contract
  const handleSignContract = (role) => {
    if (!activeContract) return;

    const updatedContract = { ...activeContract };
    if (role === "generator") updatedContract.signedByGenerator = true;
    if (role === "consumer") updatedContract.signedByConsumer = true;

    setActiveContract(updatedContract);

    // If both signed, complete the transaction in state
    if (updatedContract.signedByGenerator && updatedContract.signedByConsumer) {
      const newTx = {
        id: `tx-${Date.now()}`,
        wasteId: activeChannel.waste.id,
        wasteName: activeChannel.waste.displayName,
        wasteGenerator: activeChannel.generator.name,
        demandId: activeChannel.demand.id,
        wasteUser: activeChannel.consumer.name,
        quantity: activeContract.quantity,
        unit: activeContract.unit,
        status: "completed",
        co2Saved: activeContract.co2Saved,
        landfillDiverted: activeContract.unit === "tons" ? activeContract.quantity : 0,
        financialSavings: activeContract.savings,
        date: activeContract.date,
      };

      setTransactions(prev => [newTx, ...prev]);

      // Remove the matched byproduct amount or delete if fully consumed
      setByproducts(prev => {
        return prev.map(w => {
          if (w.id === activeChannel.waste.id) {
            const rem = w.quantity - activeContract.quantity;
            return rem > 0 ? { ...w, quantity: rem } : null;
          }
          return w;
        }).filter(Boolean);
      });

      // Remove or decrease demand amount
      setDemands(prev => {
        return prev.map(d => {
          if (d.id === activeChannel.demand.id) {
            const rem = d.requiredQuantity - activeContract.quantity;
            return rem > 0 ? { ...d, requiredQuantity: rem } : null;
          }
          return d;
        }).filter(Boolean);
      });

      // Post confirmation in chat
      const sysConfMsg = {
        id: `sys-conf-${Date.now()}`,
        isSystem: true,
        text: `✅ EXCHANGE TRANSACTION AGREEMENT SIGNED! Transaction successfully generated. Shipping manifest sent to Logistics.`,
      };

      setChats(prev => ({
        ...prev,
        [activeChannel.id]: [...(prev[activeChannel.id] || []), sysConfMsg]
      }));

      // Close modal with success alert
      setTimeout(() => {
        setActiveContract(null);
      }, 1000);
    }
  };

  const emissionsFactors = {
    metal_waste: 0.28,
    thermal_energy: 0.19,
    chemical_waste: 0.42,
    wastewater: 0.08,
    plastics: 1.15,
    organic_waste: 0.12,
  };

  if (!isLoggedIn) {
    return (
      <div className="login-wrapper">
        <div className="login-card">
          <div className="login-brand-panel">
            <div className="login-brand-header">
              <div className="logo-icon">
                <Leaf size={20} color="#000" />
              </div>
              <span className="logo-text" style={{ fontSize: '24px' }}>SymbioLink</span>
            </div>
            <div className="login-brand-body">
              <h2>Industrial Symbiosis Ecosystem Portal</h2>
              <p>
                Connect industrial waste streams with raw material manufacturing loops to drive down operating costs and calculate carbon offsets.
              </p>
              <ul className="login-feature-list">
                <li className="login-feature-item">
                  <Check size={14} /> AI Waste Standardization & Ingestion
                </li>
                <li className="login-feature-item">
                  <Check size={14} /> Multi-Factor Synergy Matching Radar
                </li>
                <li className="login-feature-item">
                  <Check size={14} /> Logistics Optimization & Routing
                </li>
                <li className="login-feature-item">
                  <Check size={14} /> ESG Carbon & landfill Auditing
                </li>
              </ul>
            </div>
            <div className="login-brand-footer">
              © 2026 SymbioLink Inc. Clean-Tech Alliance.
            </div>
          </div>

          <div className="login-form-panel">
            <h3 className="login-form-title">Ecosystem Sign In</h3>
            <p className="login-form-subtitle">Access your industrial node portal</p>
            
            <form onSubmit={handleLogin}>
              {loginError && (
                <div style={{ padding: '10px', background: 'rgba(255, 77, 77, 0.1)', border: '1px solid var(--accent-red)', borderRadius: '8px', color: 'var(--accent-red)', fontSize: '12px', marginBottom: '16px' }}>
                  {loginError}
                </div>
              )}
              
              <div className="form-group">
                <label className="form-label">Simulate Node Profile</label>
                <select
                  className="form-control"
                  value={currentUserId}
                  onChange={(e) => setCurrentUserId(e.target.value)}
                  style={{ marginBottom: '16px' }}
                >
                  {industries.map(ind => (
                    <option key={ind.id} value={ind.id}>
                      {ind.name} ({ind.type}) {ind.id === "ind-6" ? " - Unverified" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Company Email</label>
                <div className="login-input-wrapper">
                  <Building2 size={16} className="login-input-icon" />
                  <input
                    type="email"
                    className="form-control login-input"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. admin@apexsteel.com"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Gate Passkey</label>
                <div className="login-input-wrapper">
                  <ShieldCheck size={16} className="login-input-icon" />
                  <input
                    type="password"
                    className="form-control login-input"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '10px' }}>
                Enter Symbiosis Network
              </button>
            </form>

            <div className="login-footer-links">
              <a href="#" onClick={(e) => { e.preventDefault(); alert("Gate passkey is prefilled as: symbiolink2026"); }}>Forgot Passkey?</a>
              <a href="#" onClick={(e) => { e.preventDefault(); alert("Contact Platform Admin (admin@symbiolink.org) to register a new company."); }}>Register Industry</a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* SIDEBAR NAVIGATION */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Leaf size={20} color="#000" />
          </div>
          <span className="logo-text">SymbioLink</span>
          <span className="logo-tag">B2B</span>
        </div>

        <ul className="sidebar-menu">
          <li
            className={`menu-item ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            <Activity size={18} />
            Ecosystem Dashboard
          </li>
          <li
            className={`menu-item ${activeTab === "standardizer" ? "active" : ""}`}
            onClick={() => setActiveTab("standardizer")}
          >
            <Sparkles size={18} />
            AI Resource Ingestion
          </li>
          <li
            className={`menu-item ${activeTab === "matching" ? "active" : ""}`}
            onClick={() => setActiveTab("matching")}
          >
            <ShieldCheck size={18} />
            AI Matching Radar
          </li>
          <li
            className={`menu-item ${activeTab === "marketplace" ? "active" : ""}`}
            onClick={() => setActiveTab("marketplace")}
          >
            <Briefcase size={18} />
            Marketplace Explorer
          </li>
          <li
            className={`menu-item ${activeTab === "logistics" ? "active" : ""}`}
            onClick={() => setActiveTab("logistics")}
          >
            <Truck size={18} />
            Logistics Router
          </li>
          <li
            className={`menu-item ${activeTab === "impact" ? "active" : ""}`}
            onClick={() => setActiveTab("impact")}
          >
            <TrendingUp size={18} />
            Impact Analytics
          </li>
        </ul>

        {/* SIMULATION CONTROLLER (CONTEXT SWITCHER) */}
        <div className="sidebar-user">
          <div className="current-user-card">
            <div className="avatar-initials">
              {currentUser.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div className="user-details">
              <span className="user-name">{currentUser.name}</span>
              <span className="user-role">{currentUser.type}</span>
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: "9px" }}>Simulate Perspective As:</label>
            <select
              className="role-select"
              value={currentUserId}
              onChange={handleUserChange}
              style={{ width: "100%" }}
            >
              {industries.map(ind => (
                <option key={ind.id} value={ind.id}>
                  {ind.name} {ind.id === "ind-6" ? "(Unverified)" : ""}
                </option>
              ))}
            </select>
          </div>
          <button 
            className="btn-logout"
            onClick={() => setIsLoggedIn(false)}
            style={{ marginTop: '12px' }}
          >
            <RotateCcw size={14} />
            Sign Out Node
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT CONTAINER */}
      <main className="main-content">
        
        {/* VIEW 1: ECOSYSTEM DASHBOARD */}
        {activeTab === "dashboard" && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Symbiosis Operations Center</h1>
                <p>Monitor industrial exchanges, CO₂ offsets, and savings within the cluster</p>
              </div>
              <div className="header-actions">
                <span className="badge badge-low" style={{ padding: "8px 12px", borderRadius: "10px" }}>
                  Active Nodes: {industries.length} verified
                </span>
              </div>
            </header>

            {/* KEY METRICS GRID */}
            <section className="stats-grid">
              <div className="card stat-card eco">
                <div className="stat-flex">
                  <div>
                    <span className="stat-label">CO₂ Displaced</span>
                    <div className="stat-value">{stats.co2Saved.toLocaleString()}</div>
                    <span className="stat-change up">↑ 14% vs last month</span>
                  </div>
                  <div className="stat-icon">
                    <Leaf size={24} />
                  </div>
                </div>
              </div>

              <div className="card stat-card primary">
                <div className="stat-flex">
                  <div>
                    <span className="stat-label">Landfill Diverted</span>
                    <div className="stat-value">{stats.landfillDiverted.toLocaleString()}</div>
                    <span className="stat-label">tons material</span>
                  </div>
                  <div className="stat-icon">
                    <Trash2 size={24} />
                  </div>
                </div>
              </div>

              <div className="card stat-card purple">
                <div className="stat-flex">
                  <div>
                    <span className="stat-label">Economic Value</span>
                    <div className="stat-value">${stats.financialSavings.toLocaleString()}</div>
                    <span className="stat-change up">↑ Net cost reduction</span>
                  </div>
                  <div className="stat-icon">
                    <DollarSign size={24} />
                  </div>
                </div>
              </div>

              <div className="card stat-card alert">
                <div className="stat-flex">
                  <div>
                    <span className="stat-label">Circular Deals</span>
                    <div className="stat-value">{stats.activeTrans}</div>
                    <span className="stat-label">Active Exchanges</span>
                  </div>
                  <div className="stat-icon">
                    <Activity size={24} />
                  </div>
                </div>
              </div>
            </section>

            {/* RECOMMENDER WIDGET & CHARTS */}
            <div className="dashboard-grid">
              <div className="card">
                <h3 className="card-title">
                  <TrendingUp size={20} /> Active Cluster Exchanges
                </h3>
                <div className="table-container">
                  <table className="table-custom">
                    <thead>
                      <tr>
                        <th>Material Resource</th>
                        <th>Generator</th>
                        <th>User</th>
                        <th>Volume</th>
                        <th>Status</th>
                        <th>Est. CO₂ saved</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map(tx => (
                        <tr key={tx.id}>
                          <td style={{ fontWeight: 600 }}>{tx.wasteName}</td>
                          <td>{tx.wasteGenerator}</td>
                          <td>{tx.wasteUser}</td>
                          <td>{tx.quantity} {tx.unit}</td>
                          <td>
                            <span className={`badge ${tx.status === "completed" ? "badge-low" : "badge-medium"}`}>
                              {tx.status}
                            </span>
                          </td>
                          <td style={{ color: "var(--primary-green)", fontWeight: 600 }}>
                            {tx.co2Saved} Tons
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SIDEBAR WIDGETS */}
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                {/* AI RECOMMENDATION BOX */}
                <div className="card" style={{ borderLeft: "4px solid var(--primary-cyan)" }}>
                  <h4 style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--primary-cyan)", marginBottom: "12px", fontSize: "16px" }}>
                    <Sparkles size={16} /> AI Symbiosis Proposal
                  </h4>
                  <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "16px" }}>
                    "{aiRecommendations.tip}"
                  </p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", padding: "10px", background: "rgba(0,0,0,0.2)", borderRadius: "8px", marginBottom: "16px", fontSize: "12px" }}>
                    <div>
                      <div style={{ color: "var(--text-muted)", fontSize: "9px", uppercase: true }}>Savings</div>
                      <div style={{ fontWeight: 700, color: "#fff" }}>{aiRecommendations.savings}</div>
                    </div>
                    <div>
                      <div style={{ color: "var(--text-muted)", fontSize: "9px", uppercase: true }}>Offsets</div>
                      <div style={{ fontWeight: 700, color: "var(--primary-green)" }}>{aiRecommendations.co2}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px" }}>
                    <span style={{ color: "var(--primary-cyan)", fontWeight: 600 }}>Match Pct: {aiRecommendations.matchPct}%</span>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: "6px 12px", fontSize: "11px" }}
                      onClick={() => setActiveTab("matching")}
                    >
                      Analyze Match
                    </button>
                  </div>
                </div>

                {/* USER METRICS SUMMARY */}
                <div className="card">
                  <h4 style={{ fontSize: "15px", marginBottom: "14px" }}>My Sustainability Index</h4>
                  <div style={{ display: "flex", alignItems: "center", justify: "space-between", gap: "20px" }}>
                    <div style={{
                      width: "65px",
                      height: "65px",
                      borderRadius: "50%",
                      background: "conic-gradient(var(--primary-green) " + currentUser.sustainabilityScore + "%, #1e293b 0%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}>
                      <div style={{
                        width: "55px",
                        height: "55px",
                        borderRadius: "50%",
                        background: "var(--bg-dark)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "16px",
                        fontWeight: 800,
                        color: "var(--primary-green)"
                      }}>
                        {currentUser.sustainabilityScore}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: 700 }}>Grade: {currentUser.sustainabilityScore >= 85 ? "A" : currentUser.sustainabilityScore >= 75 ? "B" : "C"} Rating</div>
                      <p style={{ fontSize: "11px", color: "--text-secondary" }}>Based on resource recycling efficiency, water recovery, and emission factors.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: AI RESOURCE INGESTION & DATA STANDARDIZATION */}
        {activeTab === "standardizer" && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>AI Resource Ingestion Portal</h1>
                <p>Submit raw byproduct output and standardize using the NLP processing model</p>
              </div>
            </header>

            <div className="dashboard-grid">
              <div className="card">
                <h3 className="card-title">
                  <Plus size={20} /> Register Industrial Resource
                </h3>
                <form onSubmit={handleSubmitByproduct}>
                  <div className="form-group">
                    <label className="form-label">Raw Byproduct Description</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. steel dust from furnace / warm water discharge from chiller"
                      value={rawDesc}
                      onChange={(e) => setRawDesc(e.target.value)}
                      required
                    />
                    <small style={{ color: "var(--text-muted)", fontSize: "11px", marginTop: "4px", display: "block" }}>
                      AI maps key terms to materials, categories, physical states, and hazard flags automatically.
                    </small>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Quantity</label>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="e.g. 500"
                        value={rawQty}
                        onChange={(e) => setRawQty(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Unit</label>
                      <select
                        className="form-control"
                        value={rawUnit}
                        onChange={(e) => setRawUnit(e.target.value)}
                      >
                        <option value="tons">Tons</option>
                        <option value="kg">Kilograms (kg)</option>
                        <option value="m³">Cubic meters (m³)</option>
                        <option value="MWh">Megawatt hours (MWh)</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Price Model</label>
                      <select
                        className="form-control"
                        value={costType}
                        onChange={(e) => setCostType(e.target.value)}
                      >
                        <option value="free">Free Contribution</option>
                        <option value="sell">Sell Resource</option>
                        <option value="exchange">Exchange Agreement</option>
                      </select>
                    </div>
                    {costType === "sell" && (
                      <div className="form-group">
                        <label className="form-label">Unit Price ($)</label>
                        <input
                          type="number"
                          className="form-control"
                          value={rawPrice}
                          onChange={(e) => setRawPrice(e.target.value)}
                          placeholder="e.g. 45"
                        />
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Physical Properties / Availability</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. size 10-30mm, temperature 140C, continuous line stream"
                      value={properties}
                      onChange={(e) => setProperties(e.target.value)}
                    />
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleAnalyzeInput}
                      disabled={!rawDesc}
                    >
                      Analyze Raw Text
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Validate & List Resource
                    </button>
                  </div>
                </form>
              </div>

              {/* LIVE AI STANDARDIZATION PANEL */}
              <div>
                <div className="card">
                  <h3 className="card-title">
                    <Sparkles size={20} /> AI Standardization Engine
                  </h3>
                  {standardizedPreview ? (
                    <div className="standardizer-output">
                      <div className="output-header">
                        <span style={{ fontWeight: 700, fontSize: "14px", color: "var(--primary-cyan)" }}>
                          Standardized JSON Schema
                        </span>
                        <div className="pulse-dot"></div>
                      </div>
                      <pre className="json-preview">
                        {JSON.stringify(standardizedPreview, null, 2)}
                      </pre>
                      <div style={{ marginTop: "16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "12px" }}>
                        <div>
                          <span style={{ color: "var(--text-secondary)" }}>Category:</span>
                          <span className={`badge badge-cat badge-${standardizedPreview.category}`} style={{ marginLeft: "6px" }}>
                            {standardizedPreview.category}
                          </span>
                        </div>
                        <div>
                          <span style={{ color: "var(--text-secondary)" }}>Hazard level:</span>
                          <span className={`badge badge-${standardizedPreview.hazard_level}`} style={{ marginLeft: "6px" }}>
                            {standardizedPreview.hazard_level}
                          </span>
                        </div>
                        <div style={{ marginTop: "6px" }}>
                          <span style={{ color: "var(--text-secondary)" }}>Physical State:</span>
                          <span style={{ color: "#fff", marginLeft: "6px", textTransform: "capitalize", fontWeight: 600 }}>
                            {standardizedPreview.state}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 0", color: "var(--text-secondary)", textAlign: "center" }}>
                      <AlertTriangle size={36} color="var(--text-muted)" style={{ marginBottom: "16px" }} />
                      <p style={{ fontSize: "13px" }}>Enter description and click "Analyze Raw Text" to inspect NLP classification schema</p>
                    </div>
                  )}
                </div>

                <div className="card" style={{ marginTop: "24px" }}>
                  <h3 className="card-title">Submit Demanded Resource</h3>
                  <form onSubmit={handleSubmitDemand}>
                    <div className="form-group">
                      <label className="form-label">Material Name Needed</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Iron Slag or process water"
                        value={reqMaterial}
                        onChange={(e) => setReqMaterial(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Required Qty</label>
                        <input
                          type="number"
                          className="form-control"
                          placeholder="e.g. 800"
                          value={reqQty}
                          onChange={(e) => setReqQty(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Acceptable Hazard Limit</label>
                        <select
                          className="form-control"
                          value={reqHazard}
                          onChange={(e) => setReqHazard(e.target.value)}
                        >
                          <option value="none">No Hazard Level</option>
                          <option value="low">Low Hazard Only</option>
                          <option value="medium">Medium acceptable</option>
                          <option value="high">High acceptable</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="btn btn-secondary" style={{ width: "100%" }}>
                      Post Demand Listing
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: AI MATCHING RADAR */}
        {activeTab === "matching" && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>AI Symbiosis Matching Radar</h1>
                <p>Run multi-factor matching algorithms to link your operations with neighboring industrial facilities</p>
              </div>
            </header>

            <div className="dashboard-grid">
              {/* LIST OF CURRENT USER BYPRODUCTS */}
              <div className="card">
                <h3 className="card-title">
                  <Activity size={20} /> Select Your Listed Resource to Match
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {userByproducts.length === 0 ? (
                    <div style={{ padding: "30px", textAlign: "center", color: "var(--text-secondary)" }}>
                      You have no active listings. Go to "AI Resource Ingestion" to create one.
                    </div>
                  ) : (
                    userByproducts.map(waste => (
                      <div
                        key={waste.id}
                        className={`match-item ${selectedWasteForMatch?.id === waste.id ? "selected-border" : ""}`}
                        style={{
                          cursor: "pointer",
                          borderColor: selectedWasteForMatch?.id === waste.id ? "var(--primary-cyan)" : "var(--border-light)",
                          background: selectedWasteForMatch?.id === waste.id ? "rgba(0, 242, 254, 0.03)" : "rgba(255,255,255,0.01)"
                        }}
                        onClick={() => setSelectedWasteForMatch(waste)}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: "15px" }}>{waste.displayName}</div>
                          <div style={{ display: "flex", gap: "8px", marginTop: "6px", alignItems: "center" }}>
                            <span className={`badge badge-cat badge-${waste.category}`}>{waste.category}</span>
                            <span className="badge badge-none">{waste.quantity} {waste.unit}</span>
                          </div>
                        </div>
                        <ArrowRight size={18} color="var(--text-secondary)" />
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* DETAILED MATCH RECOMMENDATIONS */}
              <div className="card">
                <h3 className="card-title">
                  <Sparkles size={20} /> AI Ranked Synergy Recommendations
                </h3>
                {!selectedWasteForMatch ? (
                  <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-secondary)" }}>
                    <ShieldCheck size={40} color="var(--text-muted)" style={{ marginBottom: "16px" }} />
                    <p>Select one of your byproducts from the left panel to scan the cluster demands and rank matches.</p>
                  </div>
                ) : selectedWasteMatches.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-secondary)" }}>
                    No viable demand matches found for this byproduct in the cluster.
                  </div>
                ) : (
                  <div className="matching-results">
                    {selectedWasteMatches.map(match => {
                      const scorePct = match.score;
                      return (
                        <div key={match.demand.id} className="match-item" style={{ gridTemplateColumns: "1fr auto" }}>
                          <div className="match-info">
                            <span style={{ fontSize: "11px", color: "var(--text-secondary)", uppercase: true }}>
                              Buyer: <strong style={{ color: "#fff" }}>{match.consumer.name}</strong>
                            </span>
                            <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                              {match.demand.displayName}
                            </div>
                            
                            {/* Score parameters */}
                            <div className="match-stats-row">
                              <div className="match-micro-stat">
                                <span className="match-micro-label">Transit Dist</span>
                                <span className="match-micro-value">{match.distance} km</span>
                              </div>
                              <div className="match-micro-stat">
                                <span className="match-micro-label">CO₂ Offset</span>
                                <span className="match-micro-value" style={{ color: "var(--primary-green)" }}>
                                  {match.co2Saved} tons
                                </span>
                              </div>
                              <div className="match-micro-stat">
                                <span className="match-micro-label">Financial Value</span>
                                <span className="match-micro-value" style={{ color: "var(--primary-cyan)" }}>
                                  ${match.expectedSavings.toLocaleString()}
                                </span>
                              </div>
                            </div>
                            
                            {/* Formula decomposition popover indicator */}
                            <div style={{ display: "flex", gap: "10px", marginTop: "10px", fontSize: "10px", color: "var(--text-muted)" }}>
                              <span>Compatibility: {match.subScores.C}/100</span>
                              <span>Quantity: {match.subScores.Q}/100</span>
                              <span>Dist. Decay: {match.subScores.D}/100</span>
                              <span>Hazard limit: {match.subScores.H}/100</span>
                            </div>

                            <button
                              className="btn btn-primary"
                              style={{ width: "100%", padding: "8px", fontSize: "12px", marginTop: "12px" }}
                              onClick={() => handleStartExchange(
                                selectedWasteForMatch,
                                match.demand,
                                currentUser,
                                match.consumer,
                                match
                              )}
                            >
                              Connect & Initiate Negotiation Chat
                            </button>
                          </div>

                          <div className="match-score-radial" style={{ "--score-pct": `${scorePct * 3.6}deg` }}>
                            <span className="score-text">{scorePct}%</span>
                            <span className="score-label">Match</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 4: MARKETPLACE EXPLORER */}
        {activeTab === "marketplace" && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Marketplace Explorer</h1>
                <p>Browse available byproduct listings and demands posted by the industrial cluster</p>
              </div>
            </header>

            {/* FILTER CONSOLE */}
            <div className="card" style={{ marginBottom: "32px", padding: "16px" }}>
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                <div style={{ flexGrow: 1, position: "relative" }}>
                  <Search size={18} style={{ position: "absolute", left: "14px", top: "13px", color: "var(--text-muted)" }} />
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search material types, company name, properties..."
                    style={{ paddingLeft: "44px" }}
                    value={marketSearch}
                    onChange={(e) => setMarketSearch(e.target.value)}
                  />
                </div>
                <div>
                  <select
                    className="form-control"
                    style={{ width: "180px" }}
                    value={marketFilter}
                    onChange={(e) => setMarketFilter(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    <option value="metal_waste">Metals & Ashes</option>
                    <option value="thermal_energy">Process Steam / Heat</option>
                    <option value="chemical_waste">Chemical Liquids</option>
                    <option value="wastewater">Industrial Wastewater</option>
                    <option value="plastics">Polymers & Plastics</option>
                    <option value="organic_waste">Organics & Biomass</option>
                  </select>
                </div>
              </div>
            </div>

            {/* RESOURCE LISTINGS */}
            <div className="dashboard-grid">
              <div className="card">
                <h3 className="card-title">
                  <Leaf size={18} /> Available Byproduct Listings
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {filteredByproducts.map(item => (
                    <div key={item.id} className="match-item">
                      <div>
                        <div style={{ display: "flex", justify: "space-between", alignItems: "flex-start", flexWrap: "wrap", marginBottom: "6px" }}>
                          <div>
                            <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>{item.companyName}</span>
                            <h4 style={{ fontSize: "16px", fontWeight: 700, margin: "2px 0" }}>{item.displayName}</h4>
                          </div>
                          <span className={`badge badge-cat badge-${item.category}`}>{item.category}</span>
                        </div>
                        <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "10px" }}>{item.properties}</p>
                        <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "var(--text-muted)" }}>
                          <span>Qty: <strong>{item.quantity} {item.unit}</strong></span>
                          <span>Availability: <strong>{item.availability}</strong></span>
                          <span>State: <strong>{item.state}</strong></span>
                          <span>Hazard: <strong className={`badge badge-${item.hazardLevel || "low"}`} style={{ fontSize: "9px", padding: "2px 6px" }}>{item.hazardLevel || "low"}</strong></span>
                        </div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px" }}>
                        <span style={{ fontWeight: 800, color: "var(--primary-cyan)", fontSize: "15px" }}>
                          {item.cost === "free" ? "Free Contribution" : `$${item.price} / unit`}
                        </span>
                        {item.userId !== currentUser.id && (
                          <button
                            className="btn btn-secondary"
                            style={{ padding: "6px 12px", fontSize: "11px" }}
                            onClick={() => {
                              // Find compatible demand for currentUser or draft standard demand
                              const cDemand = demands.find(d => d.userId === currentUser.id) || {
                                id: `demand-mock-${Date.now()}`,
                                userId: currentUser.id,
                                requiredMaterial: item.material,
                                displayName: item.displayName,
                                category: item.category,
                                requiredQuantity: item.quantity,
                                acceptableHazard: "high"
                              };
                              const calcInfo = calculateMatch(item, cDemand, industries.find(i => i.id === item.userId), currentUser);
                              handleStartExchange(item, cDemand, industries.find(i => i.id === item.userId), currentUser, calcInfo);
                            }}
                          >
                            Initiate Swap
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DEMANDS COLUMN */}
              <div className="card">
                <h3 className="card-title">
                  <Briefcase size={18} /> Active Material Demands
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {filteredDemands.map(item => (
                    <div key={item.id} className="match-item" style={{ padding: "16px" }}>
                      <div>
                        <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>{item.companyName}</span>
                        <h4 style={{ fontSize: "15px", fontWeight: 700, margin: "2px 0" }}>{item.displayName}</h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "11px", color: "var(--text-muted)", marginTop: "8px" }}>
                          <span>Required: <strong>{item.requiredQuantity} {item.unit}</strong></span>
                          <span>Max Hazard Allowed: <strong className={`badge badge-${item.acceptableHazard}`} style={{ fontSize: "8px", padding: "1px 4px" }}>{item.acceptableHazard}</strong></span>
                        </div>
                      </div>
                      {item.userId !== currentUser.id && (
                        <button
                          className="btn btn-secondary"
                          style={{ padding: "6px 10px", fontSize: "11px", alignSelf: "flex-end" }}
                          onClick={() => {
                            // Find compatible waste or draft
                            const cWaste = byproducts.find(b => b.userId === currentUser.id) || {
                              id: `waste-mock-${Date.now()}`,
                              userId: currentUser.id,
                              material: item.requiredMaterial,
                              displayName: item.displayName,
                              category: item.category,
                              quantity: item.requiredQuantity,
                              hazardLevel: "none",
                              state: item.state,
                              cost: "free",
                              price: 0
                            };
                            const calcInfo = calculateMatch(cWaste, item, currentUser, industries.find(i => i.id === item.userId));
                            handleStartExchange(cWaste, item, currentUser, industries.find(i => i.id === item.userId), calcInfo);
                          }}
                        >
                          Match Offer
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5: LOGISTICS ROUTER */}
        {activeTab === "logistics" && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Logistics Router & Transit Optimizer</h1>
                <p>Track shipping corridors, optimize dispatch schedules, and coordinate shared industrial loops</p>
              </div>
            </header>

            <div className="logistics-grid">
              {/* THE GRID COORDINATE MAP */}
              <div className="card" style={{ padding: "12px" }}>
                <div className="map-container">
                  <div className="map-grid-lines"></div>
                  
                  {/* Draw shipping corridors using SVG */}
                  <svg className="map-svg-overlay">
                    {/* Active completed transactions coordinates line mapping */}
                    {transactions.map((tx, idx) => {
                      const indG = industries.find(i => i.name === tx.wasteGenerator);
                      const indC = industries.find(i => i.name === tx.wasteUser);
                      if (!indG || !indC) return null;
                      return (
                        <line
                          key={tx.id || idx}
                          x1={`${indG.location.x}%`}
                          y1={`${indG.location.y}%`}
                          x2={`${indC.location.x}%`}
                          y2={`${indC.location.y}%`}
                          className="map-line-path active"
                        />
                      );
                    })}
                  </svg>

                  {/* Draw industry nodes */}
                  {industries.map(ind => {
                    const hasActiveTx = transactions.some(t => t.wasteGenerator === ind.name || t.wasteUser === ind.name);
                    const isSelectedUser = ind.id === currentUser.id;
                    return (
                      <div
                        key={ind.id}
                        className={`map-node ${isSelectedUser ? "selected" : hasActiveTx ? "generator" : "neutral"}`}
                        style={{
                          left: `${ind.location.x}%`,
                          top: `${ind.location.y}%`,
                        }}
                      >
                        <div className="map-node-label">
                          {ind.name} ({ind.location.name})
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: "flex", justify: "space-between", gap: "10px", padding: "10px", fontSize: "11px", color: "var(--text-muted)" }}>
                  <span style={{ display: "flex", items: "center", gap: "4px" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--primary-cyan)", display: "inline-block" }}></span> Current perspective</span>
                  <span style={{ display: "flex", items: "center", gap: "4px" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--primary-green)", display: "inline-block" }}></span> Active flow corridor</span>
                  <span style={{ display: "flex", items: "center", gap: "4px" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--text-muted)", display: "inline-block" }}></span> Offline site</span>
                </div>
              </div>

              {/* ROUTE SCHEDULER */}
              <div className="card">
                <h3 className="card-title">
                  <Truck size={18} /> Freight Optimization Console
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                  <div className="recommendation-alert" style={{ margin: 0 }}>
                    <div className="reco-icon">
                      <Settings size={20} />
                    </div>
                    <div className="reco-body">
                      <h4>CO₂ Efficient Batch Transport</h4>
                      <p>Grouping freight shipments with adjacent industries in Sector 4 reduces freight rates by 15% and eliminates empty backhaul emissions.</p>
                    </div>
                  </div>

                  <div style={{ border: "1px solid var(--border-light)", borderRadius: "10px", padding: "16px" }}>
                    <h4 style={{ fontSize: "14px", marginBottom: "12px", borderBottom: "1px solid var(--border-light)", paddingBottom: "6px" }}>
                      Active Transit Pipelines
                    </h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {transactions.filter(t => t.status === "active" || t.status === "completed").map(t => {
                        const generator = industries.find(ind => ind.name === t.wasteGenerator);
                        const consumer = industries.find(ind => ind.name === t.wasteUser);
                        const distance = generator && consumer ? Math.round(getDistance(generator.location, consumer.location) * 2) : 40;
                        return (
                          <div key={t.id} style={{ display: "flex", flexDirection: "column", gap: "4px", padding: "8px", background: "rgba(255,255,255,0.02)", borderRadius: "6px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
                              <strong style={{ color: "var(--primary-cyan)" }}>{t.wasteName}</strong>
                              <span>{distance} km</span>
                            </div>
                            <div style={{ fontSize: "11px", color: "var(--text-secondary)", display: "flex", justify: "space-between" }}>
                              <span>{t.wasteGenerator} → {t.wasteUser}</span>
                              <span style={{ color: "var(--primary-green)" }}>Dispatch scheduled</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 6: IMPACT ANALYTICS */}
        {activeTab === "impact" && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Ecological & Financial Impact Analysis</h1>
                <p>Real-time audit indicators measuring resource recovery loops and carbon mitigations</p>
              </div>
            </header>

            {/* IMPACT GAUGES */}
            <section className="impact-grid">
              <div className="card impact-metric-box">
                <div className="impact-radial-container">
                  <svg className="impact-circle-svg">
                    <circle className="circle-bg" cx="70" cy="70" r="55"></circle>
                    <circle 
                      className="circle-progress eco" 
                      cx="70" 
                      cy="70" 
                      r="55" 
                      strokeDasharray="345" 
                      strokeDashoffset={Math.max(0, 345 - (345 * (stats.co2Saved / 1000)))}
                    ></circle>
                  </svg>
                  <div className="radial-center-text">
                    <span className="radial-number">{stats.co2Saved}</span>
                    <span className="radial-lbl">Tons CO₂</span>
                  </div>
                </div>
                <h4>Carbon Offsets Generated</h4>
                <p style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "6px" }}>
                  Displaced fossil fuel combustion and mineral calcination inputs.
                </p>
              </div>

              <div className="card impact-metric-box">
                <div className="impact-radial-container">
                  <svg className="impact-circle-svg">
                    <circle className="circle-bg" cx="70" cy="70" r="55"></circle>
                    <circle 
                      className="circle-progress primary" 
                      cx="70" 
                      cy="70" 
                      r="55" 
                      strokeDasharray="345" 
                      strokeDashoffset={Math.max(0, 345 - (345 * (stats.landfillDiverted / 2000)))}
                    ></circle>
                  </svg>
                  <div className="radial-center-text">
                    <span className="radial-number">{stats.landfillDiverted}</span>
                    <span className="radial-lbl">Tons Mass</span>
                  </div>
                </div>
                <h4>Solid Waste Diverted</h4>
                <p style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "6px" }}>
                  Raw tonnage intercepted from municipality tipping fields.
                </p>
              </div>

              <div className="card impact-metric-box">
                <div className="impact-radial-container">
                  <svg className="impact-circle-svg">
                    <circle className="circle-bg" cx="70" cy="70" r="55"></circle>
                    <circle 
                      className="circle-progress purple" 
                      cx="70" 
                      cy="70" 
                      r="55" 
                      strokeDasharray="345" 
                      strokeDashoffset="120"
                    ></circle>
                  </svg>
                  <div className="radial-center-text">
                    <span className="radial-number">82%</span>
                    <span className="radial-lbl">Synergy</span>
                  </div>
                </div>
                <h4>Cluster Efficiency Index</h4>
                <p style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "6px" }}>
                  Proportion of byproduct output successfully linked into recycled feedstock inputs.
                </p>
              </div>
            </section>

            {/* BAR CHART GRAPHIC OVERVIEW */}
            <div className="card">
              <h3 className="card-title">Symbiosis Impact breakdown</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "12px" }}>
                <div>
                  <div style={{ display: "flex", justify: "space-between", fontSize: "13px", marginBottom: "6px" }}>
                    <span>Metal Waste & Steel Slag (Road base + Cement clinker substitute)</span>
                    <strong style={{ color: "var(--primary-cyan)" }}>{stats.landfillDiverted} tons recycled</strong>
                  </div>
                  <div style={{ height: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "6px", overflow: "hidden" }}>
                    <div style={{ height: "100%", background: "var(--gradient-primary)", width: "72%" }}></div>
                  </div>
                </div>

                <div>
                  <div style={{ display: "flex", justify: "space-between", fontSize: "13px", marginBottom: "6px" }}>
                    <span>Process Hot Water & Condensate Recirculation</span>
                    <strong style={{ color: "var(--primary-green)" }}>1,000 m³ recovered</strong>
                  </div>
                  <div style={{ height: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "6px", overflow: "hidden" }}>
                    <div style={{ height: "100%", background: "var(--gradient-eco)", width: "85%" }}></div>
                  </div>
                </div>

                <div>
                  <div style={{ display: "flex", justify: "space-between", fontSize: "13px", marginBottom: "6px" }}>
                    <span>Thermal Energy recovery (Low grade kiln steam)</span>
                    <strong style={{ color: "#b794f4" }}>400 MWh captured</strong>
                  </div>
                  <div style={{ height: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "6px", overflow: "hidden" }}>
                    <div style={{ height: "100%", background: "var(--gradient-purple)", width: "45%" }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 7: CHAT & ACTIVE AGREEMENTS */}
        {activeTab === "chat" && (
          <div>
            <header className="page-header">
              <div className="page-title">
                <h1>Symbiosis Chat & Negotiations console</h1>
                <p>Contract negotiation corridor for aligning logistics specifications and price points</p>
              </div>
            </header>

            <div className="chat-container">
              {/* CHAT CHANNELS */}
              <div className="chat-sidebar">
                <div className="chat-sidebar-header">
                  <input type="text" className="chat-search" placeholder="Search exchanges..." readOnly value="Active Synergies" />
                </div>
                <ul className="chat-channels">
                  {/* Hardcoded mock active channels */}
                  <li 
                    className={`chat-channel-item ${activeChannel?.id === "tx-2-chat" ? "active" : ""}`}
                    onClick={() => setActiveChannel({
                      id: "tx-2-chat",
                      waste: { displayName: "Pre-treated Organic Wastewater", properties: "BOD < 50mg/L", quantity: 1000, unit: "m³", cost: "free" },
                      demand: { displayName: "Cooling Tower Makeup Water" },
                      generator: { name: "EcoFood Processing" },
                      consumer: { name: "Apex Steel Mill" },
                      matchInfo: { score: 87, distance: 42, transportCost: 1200, expectedSavings: 4000, co2Saved: 80, matchedQuantity: 1000 },
                      step: 4
                    })}
                  >
                    <div className="chat-channel-top">
                      <span className="chat-channel-name">EcoFood → Apex Steel</span>
                      <span className="chat-channel-time">10:48 AM</span>
                    </div>
                    <span className="chat-channel-preview">Yes, we are listing it for free...</span>
                  </li>

                  {activeChannel && activeChannel.id !== "tx-2-chat" && (
                    <li className="chat-channel-item active">
                      <div className="chat-channel-top">
                        <span className="chat-channel-name">{activeChannel.generator.name.split(" ")[0]} → {activeChannel.consumer.name.split(" ")[0]}</span>
                        <span className="chat-channel-time">Just Now</span>
                      </div>
                      <span className="chat-channel-preview">Active Match Negotiation</span>
                    </li>
                  )}
                </ul>
              </div>

              {/* CHAT MAIN BOX */}
              {activeChannel ? (
                <div className="chat-main">
                  <div className="chat-main-header">
                    <div className="chat-partner-info">
                      <span className="chat-partner-title">
                        {activeChannel.generator.name} ⇆ {activeChannel.consumer.name}
                      </span>
                      <span className="chat-partner-meta">
                        Material: {activeChannel.waste.displayName} | Similarity Score: {activeChannel.matchInfo.score}%
                      </span>
                    </div>
                    
                    {/* Action buttons */}
                    <div style={{ display: "flex", gap: "10px" }}>
                      <button className="btn btn-secondary" style={{ padding: "6px 12px", fontSize: "11px" }} onClick={() => setActiveTab("matching")}>
                        Back to Radar
                      </button>
                      <button className="btn btn-primary" style={{ padding: "6px 12px", fontSize: "11px" }} onClick={handleOpenContract}>
                        Review Draft Contract
                      </button>
                    </div>
                  </div>

                  {/* CHAT LOG */}
                  <div className="chat-window">
                    {(chats[activeChannel.id] || []).map((msg, i) => {
                      if (msg.isSystem) {
                        return (
                          <div key={msg.id || i} style={{ alignSelf: "center", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-light)", color: "var(--text-secondary)", fontSize: "11px", padding: "6px 16px", borderRadius: "20px" }}>
                            {msg.text}
                          </div>
                        );
                      }
                      const isSelf = msg.senderId === currentUser.id;
                      return (
                        <div key={msg.id || i} className={`chat-bubble ${isSelf ? "self" : "other"}`}>
                          <div style={{ fontWeight: 700, fontSize: "11px", marginBottom: "4px" }}>
                            {msg.senderName}
                          </div>
                          <div>{msg.text}</div>
                          <div className="chat-bubble-meta">
                            <span>{msg.timestamp}</span>
                            {isSelf && <span>✓ Read</span>}
                          </div>
                        </div>
                      );
                    })}

                    {isTyping && (
                      <div className="chat-bubble other" style={{ fontStyle: "italic", color: "var(--text-muted)", display: "flex", gap: "6px" }}>
                        <span>Negotiation agent is drafting message</span>
                        <span className="pulse-dot" style={{ width: "6px", height: "6px", marginTop: "6px" }}></span>
                      </div>
                    )}
                    <div ref={chatEndRef}></div>
                  </div>

                  {/* BOTTOM INPUT BAR */}
                  <form onSubmit={handleSendMessage} className="chat-footer">
                    <input
                      type="text"
                      className="chat-input"
                      placeholder="Type a negotiation counter-offer, check specifications, or say 'sounds good'..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary" style={{ padding: "10px 16px" }}>
                      Send
                    </button>
                  </form>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexGrow: 1, padding: "40px", color: "var(--text-secondary)" }}>
                  <MessageSquare size={40} style={{ marginBottom: "16px", color: "var(--text-muted)" }} />
                  <h3>No Active Negotiation Selected</h3>
                  <p style={{ fontSize: "13px", marginTop: "6px" }}>Select a conversation from the sidebar channel list or launch one from the AI Matching Radar.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* CONTRACT MODAL DIALOG */}
      {activeContract && (
        <div className="contract-modal-overlay">
          <div className="contract-card">
            <header className="contract-header">
              <div>
                <span className="badge badge-low" style={{ marginBottom: "6px" }}>Draft Symbiosis Pact</span>
                <h2 className="contract-title">Industrial Circularity Contract</h2>
              </div>
              <button 
                onClick={() => setActiveContract(null)}
                style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: "18px" }}
              >
                ✕
              </button>
            </header>

            <div className="contract-body">
              <div className="contract-section" style={{ textAlign: "center", borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: "12px", marginBottom: "16px" }}>
                <h4 style={{ color: "var(--primary-cyan)" }}>AGREEMENT DETAILS</h4>
                <p>Contract reference ID: {activeContract.id}</p>
                <p>Date Generated: {activeContract.date}</p>
              </div>

              <div className="contract-section">
                <h5>1. PARTIES</h5>
                <p><strong>Generator:</strong> {activeContract.generatorName}</p>
                <p><strong>Consumer:</strong> {activeContract.consumerName}</p>
              </div>

              <div className="contract-section">
                <h5>2. MATERIAL EXCHANGE PARAMETERS</h5>
                <p><strong>Primary Resource:</strong> {activeContract.material}</p>
                <p><strong>Quantity Allocated:</strong> {activeContract.quantity} {activeContract.unit}</p>
                <p><strong>Transfer Rate Model:</strong> {activeContract.price}</p>
              </div>

              <div className="contract-section">
                <h5>3. ECOLOGICAL & FINANCIAL BENEFITS</h5>
                <p><strong>Annualized Carbon Savings:</strong> {activeContract.co2Saved} Tons CO₂ Displaced</p>
                <p><strong>Net Operating Efficiency Benefit:</strong> ${activeContract.savings.toLocaleString()} / year</p>
                <p><strong>Freight Transport Corridor:</strong> {activeContract.distance} km (Estimated routing cost: ${activeContract.transitCost})</p>
              </div>

              <div className="contract-section">
                <h5>4. LIABILITY & REGULATORY WAIVERS</h5>
                <p>The parties agree that all materials meet the verified threshold properties. The buyer asserts the safety infrastructure is approved for the listed hazard rating.</p>
              </div>
            </div>

            <div style={{ display: "flex", justify: "space-between", marginBottom: "20px" }}>
              <button
                className="btn btn-secondary"
                disabled={activeContract.signedByGenerator}
                onClick={() => handleSignContract("generator")}
              >
                {activeContract.signedByGenerator ? "✓ Generator Signed" : `Sign as ${activeContract.generatorName}`}
              </button>
              <button
                className="btn btn-secondary"
                disabled={activeContract.signedByConsumer}
                onClick={() => handleSignContract("consumer")}
              >
                {activeContract.signedByConsumer ? "✓ Consumer Signed" : `Sign as ${activeContract.consumerName}`}
              </button>
            </div>

            {activeContract.signedByGenerator && activeContract.signedByConsumer ? (
              <div style={{ textAlign: "center", color: "var(--primary-green)", fontWeight: 700, animation: "fadeIn 0.3s" }}>
                🎉 Both Parties Signed! Finalizing Agreement & scheduling transit lanes...
              </div>
            ) : (
              <p style={{ textAlign: "center", fontSize: "11px", color: "var(--text-muted)" }}>
                Both parties must digitally sign to complete the symbiosis exchange record.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
