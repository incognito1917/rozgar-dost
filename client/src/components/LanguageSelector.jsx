import React, { useEffect } from 'react';

const LanguageSelector = ({ onSelect }) => {
  useEffect(() => {
    // Play initial voice prompt in both languages
    const speakPrompt = () => {
      const msg = new SpeechSynthesisUtterance();
      msg.text = "Please select your language. कृपया अपनी भाषा चुनें।";
      // Try to find a Hindi or English voice
      const voices = window.speechSynthesis.getVoices();
      const hiVoice = voices.find(voice => voice.lang.includes('hi'));
      if (hiVoice) {
        msg.voice = hiVoice;
      }
      window.speechSynthesis.speak(msg);
    };

    // Chrome load voices delay fix
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = speakPrompt;
    }
    
    // Trigger immediately in case voices are already loaded
    speakPrompt();

    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleSelection = (lang) => {
    window.speechSynthesis.cancel();
    onSelect(lang);
  };

  return (
    <div className="screen justify-center">
      <div className="text-center" style={{ margin: '2rem 0' }}>
        <h1 className="app-logo" style={{ fontSize: '2.8rem', marginBottom: '0.5rem' }}>रोज़गार दोस्त</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>RozgaarDost</p>
      </div>

      <div className="glass-card text-center">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Select Language / भाषा चुनें</h2>
        
        <div className="lang-grid">
          <div className="lang-card" onClick={() => handleSelection('en')}>
            <h3>English</h3>
            <span>Speak in English</span>
          </div>
          
          <div className="lang-card" onClick={() => handleSelection('hi')}>
            <h3 style={{ fontFamily: 'var(--font-hindi)' }}>हिंदी</h3>
            <span style={{ fontFamily: 'var(--font-hindi)' }}>हिंदी में बात करें</span>
          </div>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '1rem' }}>
          🔊 Audio instructions will play automatically.<br />
          स्वचालित ऑडियो निर्देश सुनाई देंगे।
        </p>
      </div>
    </div>
  );
};

export default LanguageSelector;
