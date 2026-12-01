import React, { useState } from 'react';

const LAN_HOST = process.env.REACT_APP_LAN_HOST || '10.117.156.58';

const ShareButton = ({
  title = 'CrestView Realty — Properties & Lands',
  text = 'Check out this property on CrestView Realty!',
  path = null,
  compact = false,
  className = '',
}) => {
  const [copied, setCopied] = useState('');

  const origin = window.location.origin;
  const resolvedPath = path || `${window.location.pathname}${window.location.search}`;
  const shareUrl = `${origin}${resolvedPath}`;
  const lanUrl =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? `${window.location.protocol}//${LAN_HOST}:${window.location.port || '3000'}${resolvedPath}`
      : shareUrl;

  const handleCopy = async (url, label) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(label);
      setTimeout(() => setCopied(''), 2500);
    } catch {
      window.prompt('Copy this link to share with your friends:', url);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
      } catch {
        // user cancelled share sheet
      }
    } else {
      handleCopy(shareUrl, 'link');
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${text}\n${lanUrl}`)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(lanUrl)}&text=${encodeURIComponent(text)}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\nLink: ${lanUrl}`)}`;

  return (
    <div className={`dropdown d-inline-block ${className}`} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        className={`btn dropdown-toggle ${compact ? 'btn-outline-navy btn-sm' : 'btn-outline-light btn-sm'}`}
        data-bs-toggle="dropdown"
        aria-expanded="false"
        aria-label="Share link with friends"
      >
        <i className="bi bi-share-fill me-1" aria-hidden="true" />
        {!compact && <span>{copied ? 'Copied!' : 'Share'}</span>}
      </button>

      <ul className="dropdown-menu dropdown-menu-end shadow p-2" style={{ minWidth: '250px', zIndex: 1055 }}>
        <li>
          <h6 className="dropdown-header px-2 py-1">Share with Friends</h6>
        </li>
        <li>
          <button
            type="button"
            className="dropdown-item rounded d-flex align-items-center justify-content-between"
            onClick={() => handleCopy(shareUrl, 'link')}
          >
            <span>
              <i className="bi bi-link-45deg me-2 text-navy" aria-hidden="true" />
              Copy Page Link
            </span>
            {copied === 'link' && <span className="badge bg-success">Copied</span>}
          </button>
        </li>
        {lanUrl !== shareUrl && (
          <li>
            <button
              type="button"
              className="dropdown-item rounded d-flex align-items-center justify-content-between"
              onClick={() => handleCopy(lanUrl, 'lan')}
            >
              <span>
                <i className="bi bi-wifi me-2 text-navy" aria-hidden="true" />
                Copy Wi-Fi Friend Link
              </span>
              {copied === 'lan' && <span className="badge bg-success">Copied</span>}
            </button>
          </li>
        )}
        <li>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="dropdown-item rounded"
          >
            <i className="bi bi-whatsapp me-2 text-success" aria-hidden="true" />
            Share on WhatsApp
          </a>
        </li>
        <li>
          <a
            href={telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="dropdown-item rounded"
          >
            <i className="bi bi-telegram me-2 text-primary" aria-hidden="true" />
            Share on Telegram
          </a>
        </li>
        <li>
          <a href={emailUrl} className="dropdown-item rounded">
            <i className="bi bi-envelope-fill me-2 text-warning" aria-hidden="true" />
            Share via Email
          </a>
        </li>
        {typeof navigator !== 'undefined' && navigator.share && (
          <li>
            <button
              type="button"
              className="dropdown-item rounded"
              onClick={handleNativeShare}
            >
              <i className="bi bi-phone me-2" aria-hidden="true" />
              Device Share Sheet
            </button>
          </li>
        )}
      </ul>
    </div>
  );
};

export default ShareButton;
