import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { formatCurrency } from '../api/axiosInstance';
import { fetchPropertyByIdCatalog, searchPropertiesCatalog } from '../api/catalogApi';

const QUICK_PROMPTS = [
  'Read this property details',
  'Show Chennai lands',
  'Show rental villas',
  'Search apartments to buy',
  'Change theme to emerald',
  'Go to contact page',
];

const AiVoiceAssistant = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOutput, setVoiceOutput] = useState(true);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am CrestView AI Voice Assistant. Tap the mic or type a command like "Show Chennai lands", "Show rental villas", or "Read this property".',
    },
  ]);

  const recognitionRef = useRef(null);

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const speak = (text) => {
    if (!voiceOutput || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.02;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const addReply = (text, properties = []) => {
    setMessages((prev) => [...prev, { sender: 'ai', text, properties }]);
    speak(text);
  };

  const processCommand = async (rawCommand) => {
    const cmd = rawCommand.trim();
    if (!cmd) return;

    setMessages((prev) => [...prev, { sender: 'user', text: cmd }]);
    const lower = cmd.toLowerCase();

    // 1. Read current property details if viewing /properties/:id
    const propMatch = location.pathname.match(/^\/properties\/(\d+)/);
    if (
      propMatch &&
      (lower.includes('this property') ||
        lower.includes('read') ||
        lower.includes('tell me about') ||
        lower.includes('details') ||
        lower.includes('explain'))
    ) {
      try {
        const { data: p } = await fetchPropertyByIdCatalog(propMatch[1]);
        const priceStr = formatCurrency(p.price, p.transactionType);
        const reply = `${p.title} is a ${p.propertyTypeLabel} for ${p.transactionType.toLowerCase()} in ${p.address}, ${p.city}, ${p.state}. Priced at ${priceStr}, covering ${p.areaSqft} square feet. Amenities include ${p.amenities || 'standard utilities'}.`;
        addReply(reply);
      } catch {
        addReply('I could not load this property right now. Please try refreshing.');
      }
      return;
    }

    // 2. Theme switching commands
    const themeMap = {
      navy: 'navy-gold',
      gold: 'navy-gold',
      emerald: 'emerald-ivory',
      green: 'emerald-ivory',
      burgundy: 'burgundy-rose',
      red: 'burgundy-rose',
      slate: 'slate-cyan',
      blue: 'slate-cyan',
      cyan: 'slate-cyan',
      terracotta: 'terracotta-sand',
      orange: 'terracotta-sand',
    };
    if (lower.includes('theme') || lower.includes('color')) {
      const matched = Object.keys(themeMap).find((k) => lower.includes(k));
      if (matched) {
        const chosen = themeMap[matched];
        document.documentElement.setAttribute('data-theme', chosen);
        localStorage.setItem('crest_theme', chosen);
        addReply(`I have switched the website theme to ${chosen.replace('-', ' and ')}.`);
        return;
      }
    }

    // 3. Direct page navigation
    if (lower.includes('contact') || lower.includes('email') || lower.includes('pdf')) {
      navigate('/contact');
      addReply('Opening the Contact Us page where you can generate a PDF receipt or send an email.');
      return;
    }
    if (lower.includes('compare')) {
      navigate('/compare');
      addReply('Opening the Property Comparison page.');
      return;
    }
    if (lower.includes('about')) {
      navigate('/about');
      addReply('Opening the About CrestView Realty page.');
      return;
    }
    if (lower.includes('dashboard')) {
      navigate('/dashboard');
      addReply('Opening your User Dashboard.');
      return;
    }
    if (lower.includes('login') || lower.includes('sign in')) {
      navigate('/login');
      addReply('Opening the Login page.');
      return;
    }
    if (lower === 'home' || lower.includes('go home') || lower.includes('main page')) {
      navigate('/');
      addReply('Taking you back to the Home page.');
      return;
    }

    // 4. Smart property search via backend API
    const params = {};
    if (lower.includes('chennai')) params.location = 'Chennai';
    else if (lower.includes('miami')) params.location = 'Miami';
    else if (lower.includes('austin')) params.location = 'Austin';
    else if (lower.includes('new york')) params.location = 'New York';

    if (lower.includes('land') || lower.includes('plot')) params.type = 'RESIDENTIAL_LAND';
    else if (lower.includes('villa')) params.type = 'VILLA';
    else if (lower.includes('apartment') || lower.includes('flat')) params.type = 'APARTMENT';
    else if (lower.includes('house') || lower.includes('home')) params.type = 'HOUSE';
    else if (lower.includes('commercial')) params.type = 'COMMERCIAL_BUILDING';
    else if (lower.includes('shop') || lower.includes('retail')) params.type = 'SHOP';
    else if (lower.includes('office')) params.type = 'OFFICE_SPACE';

    if (lower.includes('rent') || lower.includes('lease')) params.transaction = 'RENT';
    else if (lower.includes('buy') || lower.includes('sale') || lower.includes('purchase')) {
      params.transaction = 'BUY';
    }

    if (Object.keys(params).length > 0 || lower.includes('show') || lower.includes('find') || lower.includes('search')) {
      try {
        const { data } = await searchPropertiesCatalog(params);
        const query = new URLSearchParams();
        if (params.location) query.set('location', params.location);
        if (params.type) query.set('type', params.type);
        const routeBase =
          params.transaction === 'RENT' ? '/rent' : params.transaction === 'BUY' ? '/buy' : '/properties';
        navigate(`${routeBase}${query.toString() ? `?${query.toString()}` : ''}`);

        if (data.length === 0) {
          addReply('I searched our database, but no exact match was found. Showing available listings instead.');
        } else {
          const top = data[0];
          addReply(
            `I found ${data.length} matching ${data.length === 1 ? 'property' : 'properties'}. The top listing is ${top.title} in ${top.city} at ${formatCurrency(top.price, top.transactionType)}.`,
            data.slice(0, 3)
          );
        }
      } catch {
        addReply('I could not reach the property search service right now. Please try again in a moment.');
      }
      return;
    }

    addReply(
      'Try asking me to "Show Chennai lands", "Show rental villas", "Read this property details", "Change theme to emerald", or "Go to contact page".'
    );
  };

  const handleToggleListening = () => {
    if (!SpeechRecognition) {
      addReply(
        'Voice microphone input is not supported in this browser. Please type your request below or click a quick prompt.'
      );
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    stopSpeaking();
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      addReply('Could not hear microphone input. Check microphone permissions or type your question below.');
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        processCommand(transcript);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    processCommand(text);
  };

  return (
    <>
      {/* Floating AI Voice Assistant Toggle Button */}
      <button
        type="button"
        className="btn ai-assistant-fab shadow-lg"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="crest-ai-voice-panel"
        aria-label={open ? 'Close AI Voice Assistant' : 'Open AI Voice Assistant'}
      >
        <i className={`bi ${open ? 'bi-x-lg' : 'bi-mic-fill'} me-2 text-gold`} aria-hidden="true" />
        <span>{open ? 'Close Assistant' : 'AI Voice Assistant'}</span>
      </button>

      {/* AI Voice Assistant Drawer */}
      {open && (
        <section
          id="crest-ai-voice-panel"
          className="ai-assistant-panel shadow-lg"
          aria-label="CrestView AI Voice Assistant"
        >
          <div className="bg-navy text-white px-3 py-2 d-flex justify-content-between align-items-center border-bottom border-warning">
            <div className="d-flex align-items-center gap-2">
              <span className="ai-pulse-dot" aria-hidden="true" />
              <div>
                <h2 className="h6 fw-bold mb-0 text-white">CrestView AI Voice</h2>
                <small className="text-gold">Hands-free Search &amp; Guide</small>
              </div>
            </div>
            <div className="d-flex gap-1">
              {speaking && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-warning py-0 px-2"
                  onClick={stopSpeaking}
                >
                  Stop Voice
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-outline-light py-0 px-2"
                onClick={() => {
                  if (voiceOutput) stopSpeaking();
                  setVoiceOutput((v) => !v);
                }}
                aria-label={voiceOutput ? 'Mute assistant voice' : 'Enable assistant voice'}
              >
                <i className={`bi ${voiceOutput ? 'bi-volume-up-fill text-gold' : 'bi-volume-mute-fill'}`} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="ai-assistant-messages p-3" aria-live="polite">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`mb-2 d-flex flex-column ${
                  m.sender === 'user' ? 'align-items-end' : 'align-items-start'
                }`}
              >
                <div
                  className={`px-3 py-2 rounded-3 small ${
                    m.sender === 'user'
                      ? 'bg-navy text-white'
                      : 'bg-light text-dark border'
                  }`}
                  style={{ maxWidth: '90%' }}
                >
                  {m.text}
                </div>
                {m.properties && m.properties.length > 0 && (
                  <div className="mt-1 d-grid gap-1 w-100">
                    {m.properties.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="btn btn-sm btn-outline-navy text-start d-flex justify-content-between align-items-center"
                        onClick={() => navigate(`/properties/${p.id}`)}
                      >
                        <span className="text-truncate me-2">{p.title}</span>
                        <span className="badge bg-gold text-dark">
                          {formatCurrency(p.price, p.transactionType)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Prompts */}
          <div className="px-3 pb-2 d-flex flex-wrap gap-1 border-top pt-2 bg-light">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                className="btn btn-outline-navy btn-sm py-0 px-2"
                style={{ fontSize: '0.73rem' }}
                onClick={() => processCommand(q)}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Mic & Text Input */}
          <form onSubmit={handleFormSubmit} className="p-2 border-top bg-white d-flex gap-2">
            <button
              type="button"
              className={`btn btn-sm ${listening ? 'btn-danger' : 'btn-gold'}`}
              onClick={handleToggleListening}
              aria-label={listening ? 'Stop listening' : 'Start voice command'}
              title={listening ? 'Listening... click to stop' : 'Speak a command'}
            >
              <i className={`bi ${listening ? 'bi-mic-mute-fill' : 'bi-mic-fill'}`} aria-hidden="true" />
            </button>
            <input
              type="text"
              className="form-control form-control-sm"
              style={{ minHeight: '36px' }}
              placeholder={listening ? 'Listening...' : 'Ask or command...'}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <button type="submit" className="btn btn-navy btn-sm" aria-label="Send command">
              <i className="bi bi-send-fill" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
};

export default AiVoiceAssistant;
