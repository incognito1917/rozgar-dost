import React, { useState, useEffect } from 'react';
import { db } from '../utils/mockDb';

const EmployerDashboard = ({ language, onLogout }) => {
  const [activeTab, setActiveTab] = useState('post'); // 'post' or 'candidates'
  const [vacancies, setVacancies] = useState([]);
  const [selectedVacancy, setSelectedVacancy] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [wage, setWage] = useState('');
  const [location, setLocation] = useState('');
  const [expectations, setExpectations] = useState('');
  const [vacanciesCount, setVacanciesCount] = useState(1);
  const [openToFreshers, setOpenToFreshers] = useState(true);

  // Rating modal states
  const [ratingWorker, setRatingWorker] = useState(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  const t = (en, hi) => (language === 'hi' ? hi : en);

  const fetchVacancies = () => {
    const data = db.getVacanciesList();
    setVacancies(data);
  };

  useEffect(() => {
    fetchVacancies();
  }, []);

  const handlePostVacancy = (e) => {
    e.preventDefault();
    if (!title || !company || !wage || !location) return;

    db.postVacancy({
      title,
      company,
      wage: Number(wage),
      location,
      expectations,
      vacanciesCount: Number(vacanciesCount),
      openToFreshers
    });

    alert(t("Vacancy posted successfully!", "वैकेंसी सफलतापूर्वक पोस्ट हो गई है!"));
    setTitle('');
    setWage('');
    setLocation('');
    setExpectations('');
    fetchVacancies();
    setActiveTab('candidates');
  };

  const handleSelectVacancy = (vacancyId) => {
    setLoading(true);
    const data = db.getVacancyDetails(vacancyId);
    setSelectedVacancy(data);
    setApplicants(data ? data.applicants : []);
    setLoading(false);
  };

  const handleRateWorker = (e) => {
    e.preventDefault();
    if (!ratingWorker || !selectedVacancy) return;

    db.addWorkerReview(
      ratingWorker._id,
      Number(ratingVal),
      ratingComment,
      selectedVacancy.company
    );

    alert(t("Review submitted successfully! Worker rating updated.", "समीक्षा सफलतापूर्वक दर्ज हो गई! कामगार की रेटिंग अपडेट हो गई है।"));
    
    // Refresh applicant list
    handleSelectVacancy(selectedVacancy._id);
    setRatingWorker(null);
    setRatingComment('');
    setRatingVal(5);
    fetchVacancies();
  };

  return (
    <div className={`screen ${language === 'hi' ? 'hindi-mode' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>{t("Employer Dashboard", "नियोक्ता डैशबोर्ड")}</h2>
        <button onClick={onLogout} className="lang-badge">🚪 Logout</button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <button 
          onClick={() => setActiveTab('post')} 
          className={`btn ${activeTab === 'post' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ flex: 1, padding: '0.6rem 0', fontSize: '0.9rem' }}
        >
          ➕ {t("Post a Gig", "काम पोस्ट करें")}
        </button>
        <button 
          onClick={() => setActiveTab('candidates')} 
          className={`btn ${activeTab === 'candidates' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ flex: 1, padding: '0.6rem 0', fontSize: '0.9rem' }}
        >
          👥 {t("Screened Workers", "सत्यापित उम्मीदवार")}
        </button>
      </div>

      {activeTab === 'post' ? (
        <form onSubmit={handlePostVacancy} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-card">
            <div className="form-group">
              <label className="form-label">{t("Job Title (काम का नाम)", "काम का नाम (Job Title)")}</label>
              <input 
                type="text" 
                className="form-input" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="e.g. Electrician Helper, Painter, Tailor Assistant"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t("Company or Contractor Name", "कंपनी या ठेकेदार का नाम")}</label>
              <input 
                type="text" 
                className="form-input" 
                value={company} 
                onChange={(e) => setCompany(e.target.value)} 
                placeholder="e.g. Delhi Builders, Shree Textiles"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">{t("Daily Wage (₹/day)", "दैनिक वेतन (₹/दिन)")}</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={wage} 
                  onChange={(e) => setWage(e.target.value)} 
                  placeholder="e.g. 600"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t("Vacancies Count", "पद संख्या")}</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={vacanciesCount} 
                  onChange={(e) => setVacanciesCount(Number(e.target.value))} 
                  min="1"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t("Location / Area", "स्थान / क्षेत्र")}</label>
              <input 
                type="text" 
                className="form-input" 
                value={location} 
                onChange={(e) => setLocation(e.target.value)} 
                placeholder="e.g. Sector 62, Noida"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">{t("Expected Work Details", "काम की उम्मीदें / विवरण")}</label>
              <textarea 
                className="form-input" 
                style={{ height: '80px', resize: 'none' }}
                value={expectations} 
                onChange={(e) => setExpectations(e.target.value)} 
                placeholder="e.g. Must bring own tester, basic plastering knowledge..."
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
              <input 
                type="checkbox" 
                id="fresherToggle" 
                checked={openToFreshers}
                onChange={(e) => setOpenToFreshers(e.target.checked)}
                style={{ width: '20px', height: '20px', accentColor: 'var(--color-accent)' }}
              />
              <label htmlFor="fresherToggle" style={{ fontSize: '0.9rem', cursor: 'pointer', fontWeight: '500' }}>
                👶 {t("Open to Freshers (नए कामगारों के लिए उपलब्ध)", "नए कामगारों के लिए उपलब्ध (Open to Freshers)")}
              </label>
            </div>
            {openToFreshers && (
              <p style={{ fontSize: '0.75rem', color: 'var(--color-success)', marginTop: '0.25rem' }}>
                💡 {t("Fresher Mode active: AI matching will prioritize matching new, quiz-verified workers to this role.", "नया कामगार मोड सक्रिय: एआई मैचिंग नए, परीक्षा-सत्यापित कामगारों को प्राथमिकता देगी।")}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginBottom: '1.5rem' }}>
            🚀 {t("Post Job Vacancy", "वैकेंसी लाइव करें")}
          </button>
        </form>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Postings selector dropdown */}
          <div className="glass-card">
            <label className="form-label">{t("Select Vacancy Post to View Candidates", "उम्मीदवार देखने के लिए पोस्ट चुनें")}</label>
            <select 
              className="form-input"
              onChange={(e) => handleSelectVacancy(e.target.value)}
              defaultValue=""
            >
              <option value="" disabled>{t("-- Select Job Post --", "-- काम चुनें --")}</option>
              {vacancies.map(v => (
                <option key={v._id} value={v._id}>
                  {v.title} ({v.company})
                </option>
              ))}
            </select>
          </div>

          {selectedVacancy && (
            <div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>
                {t("Screened Candidates", "एआई-सत्यापित उम्मीदवार")} ({applicants.length})
              </h3>
              
              {loading ? (
                <p style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>{t("Fetching candidates...", "उम्मीदवार खोज रहे हैं...")}</p>
              ) : applicants.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', background: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                  ⚠️ {t("No verified high-match candidates have applied yet. AI pre-screens low matches automatically.", "अभी तक कोई सत्यापित उम्मीदवार नहीं आया है। एआई कम मैच वाले आवेदनों को रोक देता है।")}
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {applicants.map(worker => {
                    const avgRate = worker.ratings && worker.ratings.length > 0
                      ? (worker.ratings.reduce((acc, c) => acc + c.rating, 0) / worker.ratings.length).toFixed(1)
                      : '0.0';
                    return (
                      <div key={worker._id} className="glass-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <h4 style={{ fontSize: '1.15rem' }}>{worker.name}</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                              💼 {worker.experience === 0 ? t("Fresher Apprentice", "नया कामगार / शिक्षु") : `${worker.experience} ${t("Years Experience", "साल का अनुभव")}`}
                            </p>
                          </div>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                            {worker.quizCompleted && (
                              <span className="badge badge-success">🛡️ {t("Verified Quiz Badge", "परीक्षा उत्तीर्ण")}</span>
                            )}
                            {worker.isFresher ? (
                              <span className="badge badge-indigo">👶 {t("Fresher", "नया")}</span>
                            ) : (
                              <span className="badge badge-orange">⭐ {avgRate} ({worker.ratings.length} Reviews)</span>
                            )}
                            {worker.itiCertified && (
                              <span className="badge badge-success" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>🎓 ITI Verified</span>
                            )}
                          </div>
                        </div>

                        {/* Visual Portfolio display */}
                        {worker.portfolio && worker.portfolio.length > 0 && (
                          <div style={{ marginTop: '0.75rem' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                              📸 {t("Visual Work Evidence:", "काम का प्रमाण (तस्वीर):")}
                            </span>
                            <img 
                              src={worker.portfolio[0]} 
                              alt="work portfolio" 
                              style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }} 
                            />
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                          <a href="tel:9999999999" className="btn btn-primary" style={{ textDecoration: 'none', padding: '0.5rem 0', fontSize: '0.85rem', flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            📞 {t("Hire & Call", "कॉल करें और काम दें")}
                          </a>
                          <button 
                            onClick={() => setRatingWorker(worker)}
                            className="btn btn-success" 
                            style={{ padding: '0.5rem 0', fontSize: '0.85rem', flex: 1 }}
                          >
                            ⭐ {t("Rate / Review", "रेटिंग दें")}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Rating Modal popup */}
      {ratingWorker && (
        <div className="modal-overlay">
          <form onSubmit={handleRateWorker} className="modal-content">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', textAlign: 'center' }}>
              ⭐ {t("Rate Worker", "कामगार की समीक्षा करें")}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '1.25rem', textAlign: 'center' }}>
              {t("Reviewing rating for ", "कामगार की समीक्षा कर रहे हैं: ")} <strong>{ratingWorker.name}</strong>
            </p>

            <div className="form-group">
              <label className="form-label">{t("Score / Stars", "रेटिंग स्टार्स (1-5)")}</label>
              <select 
                className="form-input" 
                value={ratingVal} 
                onChange={(e) => setRatingVal(Number(e.target.value))}
              >
                <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent (उत्कृष्ट)</option>
                <option value="4">⭐⭐⭐⭐ 4 - Good (अच्छा)</option>
                <option value="3">⭐⭐⭐ 3 - Average (सामान्य)</option>
                <option value="2">⭐⭐ 2 - Poor (कमजोर)</option>
                <option value="1">⭐ 1 - Very Bad (बहुत खराब)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{t("Feedback / Comments", "टिप्पणी / फीडबैक")}</label>
              <textarea 
                className="form-input" 
                style={{ height: '60px', resize: 'none' }}
                value={ratingComment} 
                onChange={(e) => setRatingComment(e.target.value)} 
                placeholder="e.g. Worked with safety equipment, punctual, polite."
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-success" style={{ padding: '0.6rem 0', flex: 1 }}>
                {t("Submit Review", "समीक्षा जमा करें")}
              </button>
              <button 
                type="button" 
                onClick={() => setRatingWorker(null)} 
                className="btn btn-secondary"
                style={{ padding: '0.6rem 0', flex: 1 }}
              >
                {t("Cancel", "रद्द करें")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EmployerDashboard;
