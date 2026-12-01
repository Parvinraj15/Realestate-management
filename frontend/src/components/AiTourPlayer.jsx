import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const TOUR_SCENES = [
  {
    id: 'welcome',
    badge: 'Scene 1 of 4 • Welcome',
    title: 'Welcome to CrestView Realty',
    subtitle: 'Your trusted platform for Chennai lands, rental villas, luxury houses, and commercial spaces.',
    narration:
      'Welcome to CrestView Realty! Explore verified residential lands in Chennai, luxury rental villas on East Coast Road, and modern family homes, all with transparent Rupee pricing.',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
    ctaLabel: 'Browse Buy Listings',
    ctaLink: '/buy',
  },
  {
    id: 'chennai-lands',
    badge: 'Scene 2 of 4 • Chennai Lands',
    title: 'Explore Chennai & Tamil Nadu Plots',
    subtitle: 'CMDA & DTCP approved plots in OMR Sholinganallur, ECR Neelankarai, and Tambaram West.',
    narration:
      'Looking for land in Chennai? Filter by Chennai to inspect OMR Sholinganallur, ECR Neelankarai, and Tambaram plots with clear patta titles and exact GPS coordinates.',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80',
    ctaLabel: 'View Chennai Lands',
    ctaLink: '/buy?location=Chennai',
  },
  {
    id: 'maps-visit',
    badge: 'Scene 3 of 4 • Virtual Visit',
    title: 'In-App Google Maps & Satellite Visit',
    subtitle: 'Click Visit and Navigate on any card for Satellite Land View, 360 Street View, and Turn-by-Turn Routes.',
    narration:
      'You can visit any land or villa right inside the app! Click Visit and Navigate to switch to Satellite Land View, explore nearby schools and hospitals, or start GPS directions.',
    image:
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80',
    ctaLabel: 'Try Virtual Visit',
    ctaLink: '/rent',
  },
  {
    id: 'pdf-contact',
    badge: 'Scene 4 of 4 • Instant PDF & Booking',
    title: 'Instant PDF Receipts & Visit Booking',
    subtitle: 'Download formatted PDF receipts, book property tours, or email our team directly.',
    narration:
      'Ready to take the next step? Book an in-person visit or send your details on the Contact page to download an instant PDF receipt and connect with our team.',
    image:
      'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1400&q=80',
    ctaLabel: 'Contact & Get PDF',
    ctaLink: '/contact',
  },
];

const AiTourPlayer = () => {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const timerRef = useRef(null);

  const currentScene = TOUR_SCENES[sceneIndex];
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopSpeech = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    if (!playing) {
      stopSpeech();
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    if (voiceEnabled && speechSupported) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentScene.narration);
      utterance.rate = 0.98;
      utterance.pitch = 1.02;
      window.speechSynthesis.speak(utterance);
    }

    timerRef.current = setTimeout(() => {
      setSceneIndex((prev) => (prev + 1) % TOUR_SCENES.length);
    }, 6500);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [playing, sceneIndex, voiceEnabled, currentScene.narration, speechSupported]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleTogglePlay = () => {
    setPlaying((p) => !p);
  };

  const handleToggleVoice = () => {
    if (voiceEnabled) {
      stopSpeech();
    }
    setVoiceEnabled((v) => !v);
  };

  return (
    <div className="bg-navy rounded-4 overflow-hidden shadow-lg border border-warning">
      <div className="position-relative" style={{ height: '380px', overflow: 'hidden' }}>
        <img
          key={currentScene.id}
          src={currentScene.image}
          alt={currentScene.title}
          className="w-100 h-100 object-fit-cover"
          style={{
            transition: 'transform 6s ease-out',
            transform: playing ? 'scale(1.08)' : 'scale(1)',
          }}
        />
        <div
          className="position-absolute inset-0"
          style={{
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(6,20,46,0.25) 0%, rgba(6,20,46,0.88) 100%)',
          }}
        />

        <div className="position-absolute top-0 start-0 end-0 p-3 d-flex justify-content-between align-items-center">
          <span className="badge bg-gold text-dark px-3 py-2">{currentScene.badge}</span>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={handleToggleVoice}
              aria-label={voiceEnabled ? 'Mute AI voice-over' : 'Unmute AI voice-over'}
            >
              <i className={`bi ${voiceEnabled ? 'bi-volume-up-fill text-gold' : 'bi-volume-mute-fill'} me-1`} aria-hidden="true" />
              {voiceEnabled ? 'Voice On' : 'Muted'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-gold"
              onClick={handleTogglePlay}
            >
              <i className={`bi ${playing ? 'bi-pause-fill' : 'bi-play-fill'} me-1`} aria-hidden="true" />
              {playing ? 'Pause Tour' : 'Play AI Video Tour'}
            </button>
          </div>
        </div>

        <div className="position-absolute bottom-0 start-0 end-0 p-4 text-white">
          <h3 className="h4 fw-bold text-white mb-1">{currentScene.title}</h3>
          <p className="small text-light opacity-90 mb-2">{currentScene.subtitle}</p>
          <div className="p-2 rounded bg-dark bg-opacity-50 border border-secondary small mb-3">
            <i className="bi bi-soundwave text-gold me-2" aria-hidden="true" />
            <em>&ldquo;{currentScene.narration}&rdquo;</em>
          </div>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex gap-1">
              {TOUR_SCENES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`btn btn-sm ${idx === sceneIndex ? 'btn-gold' : 'btn-outline-light'}`}
                  onClick={() => setSceneIndex(idx)}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            <Link to={currentScene.ctaLink} className="btn btn-gold btn-sm">
              {currentScene.ctaLabel} &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiTourPlayer;
