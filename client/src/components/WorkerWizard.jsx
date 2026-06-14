import React, { useState } from 'react';

const trades = [
  { id: 'electrician', name_en: 'Electrician', name_hi: 'इलेक्ट्रीशियन', icon: '⚡', desc_en: 'Electrician. Wiring and repairs.', desc_hi: 'इलेक्ट्रीशियन। वायरिंग और बिजली मरम्मत।' },
  { id: 'tailor', name_en: 'Tailor', name_hi: 'दर्जी', icon: '🧵', desc_en: 'Tailor. Clothes stitching and alteration.', desc_hi: 'दर्जी। कपड़ों की सिलाई और सुधार।' },
  { id: 'painter', name_en: 'Painter', name_hi: 'चित्रकार', icon: '🎨', desc_en: 'Painter. House wall painting.', desc_hi: 'चित्रकार। घरों की पुताई और रंगाई।' },
  { id: 'delivery', name_en: 'Delivery Partner', name_hi: 'डिलिवरी पार्टनर', icon: '🛵', desc_en: 'Delivery. Transporting food and packages.', desc_hi: 'डिलिवरी पार्टनर। भोजन और सामान पहुँचाना।' },
  { id: 'cook', name_en: 'Cook', name_hi: 'रसोइया', icon: '🍳', desc_en: 'Cook. Food preparation and cooking.', desc_hi: 'रसोइया। भोजन बनाना और पकाना।' },
  { id: 'plumber', name_en: 'Plumber', name_hi: 'नलसाज', icon: '🔧', desc_en: 'Plumber. Pipe fitting and water repairs.', desc_hi: 'नलसाज। पाइप फिटिंग और पानी मरम्मत।' }
];

const WorkerWizard = ({ language, onComplete, onBack }) => {
  const [name, setName] = useState('');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [experience, setExperience] = useState(0);
  const [portfolioPhotos, setPortfolioPhotos] = useState([]);
  const [isListeningName, setIsListeningName] = useState(false);
  const [isListeningSkills, setIsListeningSkills] = useState(false);
  const [voiceDescription, setVoiceDescription] = useState('');

  // ITI Certification states
  const [itiCertified, setItiCertified] = useState(false);
  const [itiTrade, setItiTrade] = useState('electrician');
  const [itiCertificateNo, setItiCertificateNo] = useState('');

  const t = (en, hi) => (language === 'hi' ? hi : en);

  const speakText = (text) => {
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance();
    msg.text = text;
    msg.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.includes(language === 'hi' ? 'hi' : 'en'));
    if (voice) msg.voice = voice;
    window.speechSynthesis.speak(msg);
  };

  const handleSelectSkill = (skillId, descText) => {
    setSelectedSkills(prev => 
      prev.includes(skillId) ? prev.filter(s => s !== skillId) : [...prev, skillId]
    );
    if (descText) speakText(descText);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPortfolioPhotos(prev => [...prev, reader.result]);
      speakText(t("Photo added to your work portfolio.", "तस्वीर आपके पोर्टफोलियो में जोड़ दी गई है।"));
    };
    reader.readAsDataURL(file);
  };

  const handleVoiceInputName = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListeningName(true);
      speakText(t("Speak your name now.", "अब अपना नाम बोलें।"));
    };

    recognition.onresult = (event) => {
      const speechToText = event.results[0][0].transcript;
      setName(speechToText);
      speakText(t(`Name set to ${speechToText}`, `आपका नाम ${speechToText} सेट हो गया है`));
    };

    recognition.onend = () => {
      setIsListeningName(false);
    };

    recognition.start();
  };

  const handleVoiceInputSkills = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListeningSkills(true);
      speakText(t("Describe what work you can do. For example, I can paint houses and putty walls.", "आप क्या काम कर सकते हैं बोलकर बताएं। जैसे, मैं घरों में पेंट और पुट्टी लगा सकता हूँ।"));
    };

    recognition.onresult = (event) => {
      const speechToText = event.results[0][0].transcript.toLowerCase();
      setVoiceDescription(speechToText);
      
      // Parse speech text for trades keyword matches
      const detectedSkills = [];
      
      // Electrician keywords
      if (speechToText.includes('electric') || speechToText.includes('wire') || speechToText.includes('light') || speechToText.includes('तार') || speechToText.includes('बिजली') || speechToText.includes('करंट') || speechToText.includes('बोर्ड')) {
        detectedSkills.push('electrician');
      }
      // Tailor keywords
      if (speechToText.includes('tailor') || speechToText.includes('stitch') || speechToText.includes('cloth') || speechToText.includes('sew') || speechToText.includes('दर्जी') || speechToText.includes('सिलाई') || speechToText.includes('कपड़ा') || speechToText.includes('सूट')) {
        detectedSkills.push('tailor');
      }
      // Painter keywords
      if (speechToText.includes('paint') || speechToText.includes('wall') || speechToText.includes('color') || speechToText.includes('पुताई') || speechToText.includes('रंगाई') || speechToText.includes('पेंट') || speechToText.includes('दीवार') || speechToText.includes('पुट्टी')) {
        detectedSkills.push('painter');
      }
      // Delivery keywords
      if (speechToText.includes('delivery') || speechToText.includes('bike') || speechToText.includes('rider') || speechToText.includes('डिलिवरी') || speechToText.includes('पार्सल') || speechToText.includes('पहुंचाना') || speechToText.includes('मोटरसाइकिल')) {
        detectedSkills.push('delivery');
      }
      // Cook keywords
      if (speechToText.includes('cook') || speechToText.includes('food') || speechToText.includes('kitchen') || speechToText.includes('रसोई') || speechToText.includes('खाना') || speechToText.includes('पकाना') || speechToText.includes('रोटी')) {
        detectedSkills.push('cook');
      }
      // Plumber keywords
      if (speechToText.includes('plumb') || speechToText.includes('pipe') || speechToText.includes('water') || speechToText.includes('tap') || speechToText.includes('नल') || speechToText.includes('पाइप') || speechToText.includes('पानी') || speechToText.includes('लीक')) {
        detectedSkills.push('plumber');
      }

      if (detectedSkills.length > 0) {
        setSelectedSkills(detectedSkills);
        speakText(t(
          `Skills identified! Selected ${detectedSkills.join(' and ')}.`,
          `आपके बोले अनुसार हुनर पहचान लिए गए हैं! हुनर चुने गए: ${detectedSkills.map(s => t(trades.find(tr => tr.id === s).name_en, trades.find(tr => tr.id === s).name_hi)).join(', ')}`
        ));
      } else {
        speakText(t("I couldn't identify any matching trades. Please select options manually.", "मैं कोई हुनर नहीं पहचान पाया। कृपया सूची से मैन्युअली चुनें।"));
      }
    };

    recognition.onend = () => {
      setIsListeningSkills(false);
    };

    recognition.start();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      speakText(t("Please write or speak your name.", "कृपया अपना नाम लिखें या बोलें।"));
      return;
    }
    if (selectedSkills.length === 0) {
      speakText(t("Please select at least one trade skill.", "कृपया कम से कम एक हुनर चुनें।"));
      return;
    }
    if (itiCertified && !itiCertificateNo.trim()) {
      speakText(t("Please enter your ITI certificate number.", "कृपया अपना आईटीआई प्रमाणपत्र नंबर दर्ज करें।"));
      return;
    }

    onComplete({
      name,
      skills: selectedSkills,
      experience,
      portfolioItem: portfolioPhotos[0] || null,
      itiCertified,
      itiTrade,
      itiCertificateNo
    });
  };

  return (
    <div className={`screen ${language === 'hi' ? 'hindi-mode' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <button onClick={onBack} className="speaker-btn">◀</button>
        <h2 style={{ fontSize: '1.25rem' }}>{t("Create Worker Profile", "कामगार प्रोफ़ाइल बनाएं")}</h2>
        <button onClick={() => speakText(t("Fill details. Tap microphone to speak your name or describe your skills verbally.", "विवरण भरें। अपना नाम बोलने या बोलकर हुनर दर्ज करने के लिए माइक दबाएं।"))} className="speaker-btn">🔊</button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="glass-card">
          <div className="form-group">
            <label className="form-label">{t("Your Full Name (आपका पूरा नाम)", "आपका पूरा नाम (Your Full Name)")}</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                className="form-input" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder={t("Type your name...", "अपना नाम लिखें...")} 
                required
              />
              <button 
                type="button" 
                onClick={handleVoiceInputName} 
                className={`speaker-btn ${isListeningName ? 'playing' : ''}`}
                style={{ width: '46px', height: '46px', flexShrink: 0 }}
              >
                🎙️
              </button>
            </div>
          </div>
        </div>

        {/* Voice Skill Descriptor Option */}
        <div className="glass-card" style={{ border: '1px dashed var(--color-accent)' }}>
          <label className="form-label">🗣️ {t("Describe your skills verbally", "बोलकर हुनर दर्ज करें (Voice Match)")}</label>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
            {t("Describe what you can do. Our AI will automatically select your skills!", "आप क्या काम कर सकते हैं बोलें। हमारी प्रणाली स्वतः आपका हुनर चुन लेगी!")}
          </p>
          <button 
            type="button" 
            onClick={handleVoiceInputSkills} 
            className={`btn btn-secondary ${isListeningSkills ? 'playing' : ''}`}
            style={{ display: 'flex', gap: '0.5rem', width: 'auto', border: isListeningSkills ? '1px solid var(--color-accent)' : '1px solid var(--border-color)' }}
          >
            {isListeningSkills ? '🎙️ ' + t("Listening...", "सुन रहा हूँ...") : '🎙️ ' + t("Describe Skills Now", "अभी बोलकर दर्ज करें")}
          </button>
          {voiceDescription && (
            <p style={{ fontSize: '0.8rem', fontStyle: 'italic', marginTop: '0.5rem', color: 'var(--color-accent)' }}>
              "{voiceDescription}"
            </p>
          )}
        </div>

        <div className="glass-card">
          <h3 className="form-label" style={{ marginBottom: '0.25rem' }}>{t("Select Your Skills (हुनर चुनें)", "अपना हुनर चुनें (Select Skills)")}</h3>
          <div className="skills-grid">
            {trades.map(trade => (
              <div 
                key={trade.id} 
                className={`skill-card ${selectedSkills.includes(trade.id) ? 'selected' : ''}`}
                onClick={() => handleSelectSkill(trade.id, t(trade.desc_en, trade.desc_hi))}
              >
                <span className="skill-icon">{trade.icon}</span>
                <span className="skill-name">{t(trade.name_en, trade.name_hi)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ITI Certification Validation */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <input 
              type="checkbox" 
              id="itiToggle" 
              checked={itiCertified}
              onChange={(e) => {
                setItiCertified(e.target.checked);
                if (e.target.checked) speakText(t("ITI Graduate Passport selected. Get ready for a +30% match boost!", "आईटीआई ग्रेजुएट पासपोर्ट चुना गया। +30% मैच बूस्ट पाने के लिए तैयार रहें!"));
              }}
              style={{ width: '20px', height: '20px', accentColor: 'var(--color-accent)' }}
            />
            <label htmlFor="itiToggle" style={{ fontSize: '0.9rem', cursor: 'pointer', fontWeight: '500' }}>
              🛡️ {t("I am an ITI Graduate (मैं आईटीआई पास हूँ)", "मैं आईटीआई पास हूँ (I am an ITI Graduate)")}
            </label>
          </div>

          {itiCertified && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem', borderLeft: '2px solid var(--color-accent)', paddingLeft: '0.75rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>{t("ITI Certified Trade", "आईटीआई हुनर/ट्रेड")}</label>
                <select 
                  className="form-input" 
                  value={itiTrade} 
                  onChange={(e) => setItiTrade(e.target.value)}
                  style={{ padding: '0.6rem' }}
                >
                  <option value="electrician">{t("Electrician (बिजली मिस्त्री)", "इलेक्ट्रीशियन")}</option>
                  <option value="tailor">{t("Tailoring / Stitching", "दर्जी / सिलाई")}</option>
                  <option value="painter">{t("Painter (पुताईकार)", "चित्रकार")}</option>
                  <option value="plumber">{t("Plumber (नलसाज)", "नलसाज")}</option>
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.8rem' }}>{t("Certificate No. (e.g. NCVT-XXXX)", "प्रमाणपत्र संख्या")}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={itiCertificateNo} 
                  onChange={(e) => setItiCertificateNo(e.target.value)} 
                  placeholder="e.g. NCVT-EL-2026-9923"
                  style={{ padding: '0.6rem' }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="glass-card">
          <label className="form-label">
            {t("Work Experience: ", "काम का अनुभव: ")}
            <span style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>
              {experience === 0 ? t("Fresher (नया कामगार)", "नया कामगार (Fresher)") : `${experience} ${t("Years", "साल")}`}
            </span>
          </label>
          <input 
            type="range" 
            min="0" 
            max="10" 
            value={experience} 
            onChange={(e) => setExperience(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--color-accent)', margin: '1rem 0' }}
          />
        </div>

        <div className="glass-card">
          <label className="form-label">{t("Add Work Photos (काम की तस्वीरें)", "काम की तस्वीरें जोड़ें (Work Photos)")}</label>
          <div className="portfolio-preview-container">
            {portfolioPhotos.map((photo, i) => (
              <img key={i} src={photo} className="portfolio-img" alt="work portfolio" />
            ))}
            <label className="upload-placeholder">
              <span style={{ fontSize: '1.5rem' }}>📷</span>
              <span style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>{t("Add Photo", "जोड़ें")}</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ marginTop: 'auto', marginBottom: '1.5rem' }}>
          {t("Next: Take Skills Quiz ➡️", "आगे बढ़ें: कौशल परीक्षा दें ➡️")}
        </button>
      </form>
    </div>
  );
};

export default WorkerWizard;
