import React from 'react';

const DigitalPassport = ({ worker, language, onClose }) => {
  const t = (en, hi) => (language === 'hi' ? hi : en);

  // Generate a mock stylized QR Code SVG
  const generateQRCodeSVG = () => {
    return (
      <svg width="120" height="120" viewBox="0 0 100 100" style={{ background: '#fff', padding: '6px', borderRadius: '8px' }}>
        {/* QR Borders and Corners */}
        <rect x="5" y="5" width="25" height="25" fill="#1e293b" />
        <rect x="8" y="8" width="19" height="19" fill="#fff" />
        <rect x="12" y="12" width="11" height="11" fill="#1e293b" />

        <rect x="70" y="5" width="25" height="25" fill="#1e293b" />
        <rect x="73" y="8" width="19" height="19" fill="#fff" />
        <rect x="77" y="12" width="11" height="11" fill="#1e293b" />

        <rect x="5" y="70" width="25" height="25" fill="#1e293b" />
        <rect x="8" y="73" width="19" height="19" fill="#fff" />
        <rect x="12" y="77" width="11" height="11" fill="#1e293b" />

        {/* Dynamic Mock Bits */}
        <rect x="35" y="10" width="8" height="8" fill="#1e293b" />
        <rect x="50" y="5" width="12" height="6" fill="#1e293b" />
        <rect x="45" y="20" width="15" height="8" fill="#1e293b" />
        <rect x="10" y="40" width="18" height="6" fill="#1e293b" />
        <rect x="35" y="35" width="30" height="30" fill="#1e293b" />
        <rect x="40" y="40" width="20" height="20" fill="#fff" />
        <rect x="45" y="45" width="10" height="10" fill="#1e293b" />
        
        <rect x="75" y="40" width="10" height="12" fill="#1e293b" />
        <rect x="85" y="50" width="8" height="8" fill="#1e293b" />
        <rect x="40" y="75" width="15" height="15" fill="#1e293b" />
        <rect x="75" y="75" width="20" height="10" fill="#1e293b" />
        <rect x="70" y="90" width="12" height="5" fill="#1e293b" />
        <rect x="15" y="85" width="8" height="8" fill="#fff" />
      </svg>
    );
  };

  return (
    <div className={`screen ${language === 'hi' ? 'hindi-mode' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button onClick={onClose} className="speaker-btn">◀</button>
        <h2 style={{ fontSize: '1.25rem' }}>🛡️ {t("ITI Skill Passport", "कौशल पासपोर्ट")}</h2>
        <div style={{ width: '36px' }}></div> {/* Spacer */}
      </div>

      <div className="glass-card text-center" style={{ 
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9))',
        border: '1px solid rgba(255, 140, 0, 0.25)', 
        borderRadius: '24px', 
        padding: '2rem 1.5rem',
        boxShadow: '0 0 25px rgba(255, 140, 0, 0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow Header */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '6px',
          background: 'linear-gradient(90deg, #ff8c00, #ff4500)'
        }}></div>

        <div style={{ marginBottom: '1.5rem' }}>
          <span className="badge badge-success" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
            🇮🇳 Verified NCVT / ITI Graduate
          </span>
        </div>

        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '0.5px', marginBottom: '0.25rem' }}>
          {worker.name}
        </h3>
        <p style={{ color: 'var(--color-accent)', fontWeight: '600', fontSize: '0.95rem' }}>
          Certified {worker.itiTrade ? worker.itiTrade.toUpperCase() : worker.skills[0]?.toUpperCase()}
        </p>

        {/* Details Grid */}
        <div className="glass-card" style={{ 
          background: 'rgba(0, 0, 0, 0.25)', 
          margin: '1.5rem 0', 
          padding: '1rem', 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '0.75rem',
          textAlign: 'left',
          fontSize: '0.85rem'
        }}>
          <div>
            <span style={{ color: 'var(--color-text-muted)', display: 'block' }}>{t("Certificate No.", "प्रमाणपत्र संख्या")}</span>
            <span style={{ fontWeight: '600' }}>{worker.itiCertificateNo || "ITI-2026-EL-8893"}</span>
          </div>
          <div>
            <span style={{ color: 'var(--color-text-muted)', display: 'block' }}>{t("Verify Authority", "सत्यापन निकाय")}</span>
            <span style={{ fontWeight: '600' }}>NCVT, Govt of India</span>
          </div>
          <div>
            <span style={{ color: 'var(--color-text-muted)', display: 'block' }}>{t("Skills Verified", "सत्यापित हुनर")}</span>
            <span style={{ fontWeight: '600' }}>{worker.skills.map(s => s.toUpperCase()).join(', ')}</span>
          </div>
          <div>
            <span style={{ color: 'var(--color-text-muted)', display: 'block' }}>{t("Pass Status", "स्थिति")}</span>
            <span style={{ fontWeight: '600', color: 'var(--color-success)' }}>🛡️ Active (सक्रिय)</span>
          </div>
        </div>

        {/* QR Code Container */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', margin: '1.5rem 0' }}>
          {generateQRCodeSVG()}
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            {t("Scan to verify qualification details", "विवरण सत्यापित करने के लिए स्कैन करें")}
          </span>
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', width: 'auto' }}
            onClick={() => alert(t("Digital passport shared on WhatsApp!", "डिजिटल पासपोर्ट व्हाट्सएप पर साझा किया गया!"))}
          >
            📲 {t("Share Passport", "साझा करें")}
          </button>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', width: 'auto' }}
            onClick={() => window.print()}
          >
            🖨️ {t("Print ID", "प्रिंट करें")}
          </button>
        </div>
      </div>

      <div className="glass-card" style={{ background: 'rgba(16, 185, 129, 0.08)', borderColor: 'var(--color-success)' }}>
        <h4 style={{ fontSize: '0.95rem', color: 'var(--color-success)', marginBottom: '0.25rem' }}>
          ℹ️ {t("How it helps you:", "यह आपकी कैसे मदद करता है:")}
        </h4>
        <p style={{ fontSize: '0.8rem', lineHeight: '1.5', color: 'var(--color-text-muted)' }}>
          {t(
            "This digital passport verifies your formal vocational training directly with employers. The AI matching engine will automatically give you a +30% boost for matching trade vacancies, bypassing experience gates!",
            "यह डिजिटल पासपोर्ट नियोक्ताओं के साथ सीधे आपके व्यावसायिक प्रशिक्षण को प्रमाणित करता है। एआई मैचिंग इंजन आपको खाली पदों के लिए सीधे +30% बूस्ट देगा, जिससे अनुभव बाधाओं को पार करने में मदद मिलेगी!"
          )}
        </p>
      </div>
    </div>
  );
};

export default DigitalPassport;
