import React, { useState, useEffect } from 'react';
import { db } from '../utils/mockDb';

const WorkerDashboard = ({ language, worker, onLogout, onViewPassport, onViewCoach }) => {
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingJob, setApplyingJob] = useState(null);
  const [applyResult, setApplyResult] = useState(null);
  const [checkingMatch, setCheckingMatch] = useState(false);

  const t = (en, hi) => (language === 'hi' ? hi : en);

  const fetchVacancies = () => {
    setLoading(true);
    const data = db.getVacanciesList();
    setVacancies(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchVacancies();
  }, [worker]);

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

  const speakJobDetails = (job) => {
    const jobTitle = job.title;
    const company = job.company;
    const wage = job.wage;
    const location = job.location;
    
    const details = language === 'hi'
      ? `${jobTitle}। कंपनी है ${company}। वेतन है ${wage} रूपए प्रतिदिन। स्थान है ${location}।`
      : `${jobTitle} at ${company}. Salary is ${wage} rupees daily. Location is ${location}.`;

    speakText(details);
  };

  const handleApply = (job) => {
    setApplyingJob(job);
    setCheckingMatch(true);
    setApplyResult(null);

    speakText(t("AI Pre-screening Matcher running. Evaluating your skills, quiz history and digital credentials...", "एआई मैच जांच चल रही है। आपके कौशल, टेस्ट इतिहास और डिजिटल प्रमाणपत्रों की जांच की जा रही है..."));

    // Simulating AI scanner processing
    setTimeout(() => {
      const result = db.applyForVacancy(job._id, worker._id);
      
      setCheckingMatch(false);
      setApplyResult(result);
      fetchVacancies(); // Refresh applications state

      if (result.success) {
        speakText(t(
          `Match successful! Score ${result.matchScore} percent. Application submitted to ${job.company}!`,
          `मैच सफल रहा! स्कोर ${result.matchScore} प्रतिशत है। आपका आवेदन ${job.company} को भेज दिया गया है!`
        ));
      } else {
        speakText(t(
          `Match score is low, ${result.matchScore} percent. Your application is blocked. Please read the suggestions to improve.`,
          `मैच स्कोर केवल ${result.matchScore} प्रतिशत है। आपका आवेदन रोक दिया गया है। कृपया प्रोफ़ाइल सुधारने के सुझाव सुनें।`
        ));
      }
    }, 2000);
  };

  const speakGuidance = (guidanceList) => {
    if (!guidanceList || guidanceList.length === 0) return;
    const text = guidanceList.map(g => t(g.en, g.hi)).join('. ');
    speakText(text);
  };

  const getAverageRating = () => {
    if (!worker.ratings || worker.ratings.length === 0) return '0.0';
    const sum = worker.ratings.reduce((acc, curr) => acc + curr.rating, 0);
    return (sum / worker.ratings.length).toFixed(1);
  };

  return (
    <div className={`screen ${language === 'hi' ? 'hindi-mode' : ''}`}>
      {/* Worker Banner */}
      <div className="glass-card" style={{ borderLeft: '4px solid var(--color-accent)' }}>
        <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem' }}>{worker.name}</h2>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
              {worker.skills.map(s => (
                <span key={s} className="badge badge-indigo">
                  {s.toUpperCase()}
                </span>
              ))}
            </div>
          </div>
          <button onClick={onLogout} className="lang-badge">🚪 Logout</button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          {worker.quizCompleted ? (
            <span className="badge badge-success">🛡️ {t("Verified Skill Badge", "सत्यापित हुनर")}</span>
          ) : (
            <span className="badge badge-orange">⚠️ {t("Unverified Profile", "असत्यापित प्रोफ़ाइल")}</span>
          )}

          {worker.isFresher ? (
            <span className="badge badge-indigo">🆕 {t("Fresher (नया कामगार)", "नया कामगार")}</span>
          ) : (
            <span className="badge badge-success">⭐ {getAverageRating()} / 5.0 ({worker.ratings.length} {t("Reviews", "समीक्षा")})</span>
          )}

          {worker.itiCertified && (
            <span className="badge badge-success">🛡️ ITI {worker.itiTrade.toUpperCase()}</span>
          )}
        </div>

        {/* Dashboard Shortcut Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          {worker.itiCertified && (
            <button 
              onClick={onViewPassport} 
              className="btn btn-secondary" 
              style={{ flex: 1, padding: '0.5rem 0', fontSize: '0.8rem', gap: '0.25rem' }}
            >
              🛡️ {t("Skill Passport", "कौशल पासपोर्ट")}
            </button>
          )}
          <button 
            onClick={onViewCoach} 
            className="btn btn-secondary" 
            style={{ flex: 1, padding: '0.5rem 0', fontSize: '0.8rem', gap: '0.25rem' }}
          >
            🤖 {t("Interview Coach", "इंटरव्यू कोच")}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0.5rem 0 1rem' }}>
        <h3 style={{ fontSize: '1.1rem' }}>{t("Available Gigs Nearby", "आपके लिए उपलब्ध काम")}</h3>
        <button onClick={() => speakText(t("Here are the jobs matching your skills. Tap the speaker to hear details.", "यहाँ आपके हुनर से मिलते-जुलते काम दिए गए हैं। जानकारी सुनने के लिए स्पीकर बटन दबाएं।"))} className="speaker-btn">🔊</button>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', marginTop: '2rem' }}>{t("Loading jobs...", "काम लोड हो रहे हैं...")}</p>
      ) : vacancies.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', marginTop: '2rem' }}>{t("No vacancies posted yet.", "अभी कोई काम उपलब्ध नहीं है।")}</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {vacancies.map(job => {
            const hasApplied = job.applicants.includes(worker._id);
            const isSkillMatch = worker.skills.some(skill => 
              job.title.toLowerCase().includes(skill.toLowerCase()) || 
              job.expectations.toLowerCase().includes(skill.toLowerCase())
            );
            const showHighMatch = isSkillMatch && (worker.quizCompleted || job.openToFreshers);
            
            return (
              <div key={job._id} className={`glass-card job-card ${showHighMatch ? 'high-match' : ''}`}>
                <div className="job-header">
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: '600' }}>{job.title}</h4>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{job.company}</span>
                  </div>
                  <span className="job-wage">₹{job.wage}<span style={{ fontSize: '0.75rem', fontWeight: 'normal' }}>/{t("day", "दिन")}</span></span>
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: '0.5rem 0 0.75rem' }}>
                  {job.expectations}
                </p>

                <div className="job-meta-row">
                  <span>📍 {job.location}</span>
                  {job.openToFreshers ? (
                    <span style={{ color: 'var(--color-success)' }}>👶 {t("Fresher Friendly", "नए कामगारों के लिए")}</span>
                  ) : (
                    <span>👔 {t("Experience Preferred", "अनुभव आवश्यक")}</span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <button onClick={() => speakJobDetails(job)} className="speaker-btn" style={{ flexShrink: 0 }}>
                    🔊
                  </button>
                  {hasApplied ? (
                    <span className="badge badge-success" style={{ padding: '0.6rem 1rem', fontSize: '0.9rem', flex: 1, justifyContent: 'center' }}>
                      ✔️ {t("Applied Successfully", "आवेदन सबमिट हो गया")}
                    </span>
                  ) : (
                    <button onClick={() => handleApply(job)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', flex: 1 }}>
                      {t("Apply via AI Match 🤝", "आवेदन करें 🤝")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* AI Pre-Screening Modal Popup */}
      {applyingJob && (
        <div className="modal-overlay">
          <div className="modal-content">
            {checkingMatch ? (
              <div className="text-center" style={{ padding: '2rem 0' }}>
                <div style={{ fontSize: '3rem', animation: 'pulse-mic 1.5s infinite', display: 'inline-block', marginBottom: '1rem' }}>🤖</div>
                <h3>{t("AI Match Pre-screening...", "एआई मैच जांच चल रही है...")}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                  {t("Evaluating skill tags, ITI certificate, quiz results, proximity & trust history...", "कौशल टैग, आईटीआई डिग्री, टेस्ट स्कोर, दूरी और रेटिंग इतिहास का मूल्यांकन किया जा रहा है...")}
                </p>
                <div style={{ display: 'inline-block', width: '30px', height: '30px', border: '3px solid rgba(255,140,0,0.2)', borderTopColor: 'var(--color-accent)', borderRadius: '50%', animation: 'pulse-mic 1s infinite', marginTop: '1.5rem' }}></div>
              </div>
            ) : applyResult ? (
              <div>
                <div className="text-center" style={{ marginBottom: '1.5rem' }}>
                  {applyResult.success ? (
                    <span style={{ fontSize: '3.5rem', color: 'var(--color-success)' }}>✅</span>
                  ) : (
                    <span style={{ fontSize: '3.5rem', color: '#ef4444' }}>❌</span>
                  )}
                  <h3 style={{ marginTop: '0.5rem', fontSize: '1.25rem' }}>
                    {applyResult.success 
                      ? t("AI Verification Match: SUCCESS!", "एआई सत्यापन मैच: सफल!")
                      : t("AI Verification Match: FAILED", "एआई सत्यापन मैच: विफल")}
                  </h3>
                  <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.06)', padding: '0.25rem 0.75rem', borderRadius: '15px', marginTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.9rem', color: applyResult.success ? 'var(--color-success)' : '#ef4444', fontWeight: 'bold' }}>
                      {t("Match Score", "मैच स्कोर")}: {applyResult.matchScore}%
                    </span>
                  </div>
                </div>

                {applyResult.success ? (
                  <div className="glass-card" style={{ background: 'rgba(16,185,129,0.05)', borderColor: 'var(--color-success)', marginBottom: '1.5rem' }}>
                    <p style={{ fontSize: '0.9rem', textAlign: 'center', lineHeight: '1.5' }}>
                      🎉 {t(applyResult.message, applyResult.message_hi)}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                      <a href="tel:9999999999" className="btn btn-success" style={{ textDecoration: 'none', flex: 1, padding: '0.6rem 0' }}>
                        📞 {t("Call Contractor", "ठेकेदार को फोन करें")}
                      </a>
                      <a href="https://wa.me/9999999999" className="btn btn-secondary" style={{ textDecoration: 'none', flex: 1, padding: '0.6rem 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        💬 WhatsApp
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="glass-card" style={{ background: 'rgba(239,68,68,0.05)', borderColor: '#ef4444', marginBottom: '1.5rem' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#f87171', marginBottom: '0.5rem' }}>
                      ⚠️ {t(applyResult.message, applyResult.message_hi)}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{t("How to qualify (सुधार के तरीके):", "सुधार के तरीके (How to qualify):")}</span>
                      <button onClick={() => speakGuidance(applyResult.guidance)} className="speaker-btn" style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}>🔊</button>
                    </div>
                    <ul style={{ paddingLeft: '1.25rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      {applyResult.guidance.map((g, i) => (
                        <li key={i} style={{ marginBottom: '0.5rem' }}>
                          {t(g.en, g.hi)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button onClick={() => setApplyingJob(null)} className="btn btn-secondary">
                  {t("Close", "बंद करें")}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkerDashboard;
