import React, { useState } from 'react';
import LanguageSelector from './components/LanguageSelector';
import WorkerWizard from './components/WorkerWizard';
import VoiceQuiz from './components/VoiceQuiz';
import WorkerDashboard from './components/WorkerDashboard';
import EmployerDashboard from './components/EmployerDashboard';
import DigitalPassport from './components/DigitalPassport';
import InterviewCoach from './components/InterviewCoach';
import { db } from './utils/mockDb';

const App = () => {
  const [view, setView] = useState('language'); // 'language', 'role', 'worker-wizard', 'worker-quiz', 'worker-dashboard', 'employer-dashboard', 'digital-passport', 'interview-coach'
  const [language, setLanguage] = useState('hi');
  const [currentWorker, setCurrentWorker] = useState(null);
  
  // Temporary wizard state to pass to quiz then save
  const [wizardData, setWizardData] = useState(null);

  const t = (en, hi) => (language === 'hi' ? hi : en);

  const handleLanguageSelect = (lang) => {
    setLanguage(lang);
    setView('role');
  };

  const handleRoleSelect = (role) => {
    if (role === 'worker') {
      setView('worker-wizard');
    } else {
      setView('employer-dashboard');
    }
  };

  const handleWorkerWizardComplete = (data) => {
    setWizardData(data);
    
    // Register worker in mock DB
    const registered = db.registerWorker({
      name: data.name,
      language: language,
      skills: data.skills,
      experience: data.experience,
      itiCertified: data.itiCertified,
      itiTrade: data.itiTrade,
      itiCertificateNo: data.itiCertificateNo
    });

    setCurrentWorker(registered);
    setView('worker-quiz');
  };

  const handleQuizResult = (passed) => {
    if (!currentWorker) return;

    // Save quiz result and portfolio photo
    const updated = db.updateWorker(currentWorker._id, {
      quizCompleted: passed,
      portfolioItem: wizardData?.portfolioItem || null
    });

    setCurrentWorker(updated);
    setView('worker-dashboard');
  };

  const handleSaveInterviewFeedback = (stats) => {
    if (!currentWorker) return;

    // Save interview feedback stats
    const updated = db.updateWorker(currentWorker._id, {
      interviewFeedback: stats
    });

    setCurrentWorker(updated);
    setView('worker-dashboard');
  };

  const speakGuideIntro = () => {
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance();
    msg.text = language === 'hi' 
      ? "आपका स्वागत है। यदि आप काम ढूंढ रहे हैं, तो कामगार कार्ड दबाएं। यदि आप काम देना चाहते हैं, तो ठेकेदार कार्ड दबाएं।" 
      : "Welcome. If you are looking for work, tap the worker card. If you are looking to hire, tap the employer card.";
    msg.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    window.speechSynthesis.speak(msg);
  };

  return (
    <div className={`app-container ${language === 'hi' ? 'hindi-mode' : ''}`}>
      {/* Universal Header */}
      {view !== 'language' && (
        <header className="app-header">
          <div>
            <span className="app-logo">रोज़गार दोस्त</span>
            <span className="logo-sub">{t("RozgaarDost", "रोज़गार दोस्त")}</span>
          </div>
          
          <div className="header-actions">
            <span 
              className="lang-badge" 
              onClick={() => {
                const nextLang = language === 'hi' ? 'en' : 'hi';
                setLanguage(nextLang);
              }}
            >
              {language === 'hi' ? 'English' : 'हिंदी'}
            </span>
            {view === 'role' && (
              <button onClick={speakGuideIntro} className="speaker-btn">
                🔊
              </button>
            )}
          </div>
        </header>
      )}

      {/* Views Switcher */}
      {view === 'language' && (
        <LanguageSelector onSelect={handleLanguageSelect} />
      )}

      {view === 'role' && (
        <div className="screen justify-center">
          <div className="text-center" style={{ margin: '1rem 0 2rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold' }}>
              {t("Welcome to RozgaarDost", "रोज़गार दोस्त में आपका स्वागत है")}
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
              {t("Connecting India's skills with local opportunities", "भारत के हुनर को स्थानीय अवसरों से जोड़ना")}
            </p>
          </div>

          <div className="role-container">
            <div className="role-card" onClick={() => handleRoleSelect('worker')}>
              <div className="role-icon">👷</div>
              <div className="role-info">
                <h3>{t("कामगार (Worker)", "कामगार (Worker)")}</h3>
                <p>{t("Find local gigs, verify skills, earn money", "स्थानीय काम ढूंढें, हुनर प्रमाणित करें, पैसे कमाएं")}</p>
              </div>
            </div>

            <div className="role-card" onClick={() => handleRoleSelect('employer')}>
              <div className="role-icon">💼</div>
              <div className="role-info">
                <h3>{t("ठेकेदार / नियोक्ता (Employer)", "ठेकेदार / नियोक्ता (Employer)")}</h3>
                <p>{t("Post job vacancies, view screened workers, hire local talent", "वैकेंसी पोस्ट करें, स्क्रीन किए गए कामगार देखें, भर्ती करें")}</p>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 'auto', textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
            {t("Made for Social Impact Hackathon | Bharat Ke Liye Banaao", "सोशल इम्पैक्ट हैकथॉन के लिए निर्मित | भारत के लिए बनाओ")}
          </div>
        </div>
      )}

      {view === 'worker-wizard' && (
        <WorkerWizard 
          language={language} 
          onBack={() => setView('role')} 
          onComplete={handleWorkerWizardComplete} 
        />
      )}

      {view === 'worker-quiz' && (
        <VoiceQuiz 
          language={language} 
          workerSkills={wizardData?.skills || []} 
          onQuizResult={handleQuizResult} 
        />
      )}

      {view === 'worker-dashboard' && currentWorker && (
        <WorkerDashboard 
          language={language} 
          worker={currentWorker} 
          onLogout={() => {
            setCurrentWorker(null);
            setView('role');
          }} 
          onViewPassport={() => setView('digital-passport')}
          onViewCoach={() => setView('interview-coach')}
        />
      )}

      {view === 'employer-dashboard' && (
        <EmployerDashboard 
          language={language} 
          onLogout={() => setView('role')} 
        />
      )}

      {view === 'digital-passport' && currentWorker && (
        <DigitalPassport 
          worker={currentWorker} 
          language={language} 
          onClose={() => setView('worker-dashboard')} 
        />
      )}

      {view === 'interview-coach' && currentWorker && (
        <InterviewCoach 
          language={language} 
          workerSkills={currentWorker.skills || []} 
          onSaveFeedback={handleSaveFeedback => {
            handleSaveInterviewFeedback(handleSaveFeedback);
          }} 
          onClose={() => setView('worker-dashboard')} 
        />
      )}
    </div>
  );
};

export default App;
