const SEED_VACANCIES = [
  {
    _id: "vac_1",
    title: "Electrician Helper (बिजली सहायक)",
    company: "Raj Construction Ltd",
    wage: 650,
    location: "Noida Sector 62",
    expectations: "Basic knowledge of household wiring and safety checks. Must bring own tester.",
    vacanciesCount: 3,
    openToFreshers: true,
    applicants: []
  },
  {
    _id: "vac_2",
    title: "Apprentice Stitcher (सिलाई शिक्षु)",
    company: "Shree Balaji Garments",
    wage: 500,
    location: "Lajpat Nagar Market, Delhi",
    expectations: "Operating basic sewing machine, sewing straight seams, active learning attitude.",
    vacanciesCount: 2,
    openToFreshers: true,
    applicants: []
  },
  {
    _id: "vac_3",
    title: "Senior House Painter (वरिष्ठ चित्रकार)",
    company: "Deco Paints & Co",
    wage: 950,
    location: "Indiranagar, Bangalore",
    expectations: "Wall priming, emulsion painting, texture paint finishing. Experience of 2+ years required.",
    vacanciesCount: 1,
    openToFreshers: false,
    applicants: []
  },
  {
    _id: "vac_4",
    title: "Delivery Rider (डिलिवरी पार्टनर)",
    company: "QuickKart Logistics",
    wage: 700,
    location: "South Delhi Area",
    expectations: "Own electric bike or bicycle. Basic navigation using phone. Hindi or English speaking.",
    vacanciesCount: 10,
    openToFreshers: true,
    applicants: []
  }
];

const SEED_WORKERS = [
  {
    _id: "work_1",
    name: "Ramesh Kumar",
    language: "hi",
    skills: ["electrician"],
    experience: 1,
    quizCompleted: true,
    portfolio: [],
    ratings: [
      { rating: 5, comment: "Punctual and followed all safety instructions.", contractor: "Kumar Builders" }
    ],
    isFresher: false,
    itiCertified: false
  }
];

export const initDb = () => {
  if (!localStorage.getItem('rozgaar_workers')) {
    localStorage.setItem('rozgaar_workers', JSON.stringify(SEED_WORKERS));
  }
  if (!localStorage.getItem('rozgaar_vacancies')) {
    localStorage.setItem('rozgaar_vacancies', JSON.stringify(SEED_VACANCIES));
  }
};

const getWorkers = () => {
  initDb();
  return JSON.parse(localStorage.getItem('rozgaar_workers') || '[]');
};

const saveWorkers = (workers) => {
  localStorage.setItem('rozgaar_workers', JSON.stringify(workers));
};

const getVacancies = () => {
  initDb();
  return JSON.parse(localStorage.getItem('rozgaar_vacancies') || '[]');
};

const saveVacancies = (vacancies) => {
  localStorage.setItem('rozgaar_vacancies', JSON.stringify(vacancies));
};

export const db = {
  // Workers
  registerWorker: (data) => {
    const workers = getWorkers();
    const newWorker = {
      _id: 'work_' + Math.random().toString(36).substr(2, 9),
      name: data.name,
      language: data.language || 'hi',
      skills: data.skills || [],
      experience: Number(data.experience) || 0,
      quizCompleted: false,
      portfolio: [],
      ratings: [],
      isFresher: true,
      itiCertified: data.itiCertified || false,
      itiTrade: data.itiTrade || '',
      itiCertificateNo: data.itiCertificateNo || ''
    };
    workers.push(newWorker);
    saveWorkers(workers);
    return newWorker;
  },

  getWorker: (id) => {
    const workers = getWorkers();
    return workers.find(w => w._id === id) || null;
  },

  updateWorker: (id, updates) => {
    const workers = getWorkers();
    const idx = workers.findIndex(w => w._id === id);
    if (idx === -1) return null;

    let worker = workers[idx];
    if (updates.portfolioItem) {
      worker.portfolio = [...(worker.portfolio || []), updates.portfolioItem];
    }
    
    // Merge standard properties
    for (let key in updates) {
      if (key !== 'portfolioItem') {
        worker[key] = updates[key];
      }
    }

    workers[idx] = worker;
    saveWorkers(workers);
    return worker;
  },

  addWorkerReview: (workerId, rating, comment, contractorName) => {
    const workers = getWorkers();
    const idx = workers.findIndex(w => w._id === workerId);
    if (idx === -1) return null;

    let worker = workers[idx];
    const newReview = {
      rating: Number(rating),
      comment: comment || '',
      contractor: contractorName || 'Verified Employer',
      date: new Date().toISOString()
    };

    worker.ratings = [...(worker.ratings || []), newReview];
    worker.isFresher = false; // Now has completed work and been rated
    workers[idx] = worker;
    saveWorkers(workers);
    return worker;
  },

  // Vacancies
  getVacanciesList: () => {
    return getVacancies();
  },

  getVacancyDetails: (id) => {
    const vacancies = getVacancies();
    const vac = vacancies.find(v => v._id === id);
    if (!vac) return null;

    // Populate applicants
    const workers = getWorkers();
    const populatedApplicants = vac.applicants.map(appId => 
      workers.find(w => w._id === appId)
    ).filter(Boolean);

    return { ...vac, applicants: populatedApplicants };
  },

  postVacancy: (data) => {
    const vacancies = getVacancies();
    const newVacancy = {
      _id: 'vac_' + Math.random().toString(36).substr(2, 9),
      title: data.title,
      company: data.company,
      wage: Number(data.wage),
      location: data.location,
      expectations: data.expectations || 'No special requirements listed.',
      vacanciesCount: Number(data.vacanciesCount) || 1,
      openToFreshers: data.openToFreshers === undefined ? true : data.openToFreshers,
      applicants: []
    };
    vacancies.push(newVacancy);
    saveVacancies(vacancies);
    return newVacancy;
  },

  // AI pre-screening applicant matcher
  applyForVacancy: (vacancyId, workerId) => {
    const vacancies = getVacancies();
    const workers = getWorkers();

    const vacIdx = vacancies.findIndex(v => v._id === vacancyId);
    const worker = workers.find(w => w._id === workerId);

    if (vacIdx === -1 || !worker) {
      return { success: false, message: "Invalid job or worker profile." };
    }

    let vacancy = vacancies[vacIdx];

    // Check if already applied
    if (vacancy.applicants.includes(workerId)) {
      return { success: false, message: "Already applied for this vacancy." };
    }

    // AI MATCH ENGINE MATH
    let skillScore = 0;       // Max 40%
    let quizScore = 0;        // Max 20%
    let proximityScore = 20;  // Max 20% (Simulated local match)
    let trustScore = 0;       // Max 20%
    let itiBoost = 0;         // Max 30% (Extra Boost)

    const titleLower = vacancy.title.toLowerCase();
    const expectationsLower = vacancy.expectations.toLowerCase();

    // 1. Skill Match (40%)
    let tradeMatched = false;
    worker.skills.forEach(skill => {
      const skillLower = skill.toLowerCase();
      if (titleLower.includes(skillLower) || expectationsLower.includes(skillLower)) {
        tradeMatched = true;
      }
    });

    if (tradeMatched) {
      skillScore = 40;
    } else {
      skillScore = worker.skills.length > 0 ? 15 : 0;
    }

    // 2. Quiz Badge Match (20%)
    if (worker.quizCompleted) {
      quizScore = 20;
    }

    // 3. Proximity Match (20%)
    // Simulated proximity
    proximityScore = worker.experience > 0 ? 20 : 15;

    // 4. Trust/Experience Rating Match (20%)
    if (worker.isFresher) {
      // Fresher Model: Boost if job is open to freshers
      if (vacancy.openToFreshers) {
        trustScore = 20; 
      } else {
        trustScore = 5; 
      }
    } else {
      // Experienced Model: rating calculation
      const ratingCount = worker.ratings.length;
      const totalRatings = worker.ratings.reduce((acc, curr) => acc + curr.rating, 0);
      const avgRating = totalRatings / ratingCount;
      trustScore = Math.round((avgRating / 5) * 20);
    }

    // 5. ITI Certification Boost (+30%)
    if (worker.itiCertified) {
      // Check if ITI trade matches the vacancy trade/expectations
      const matchesIitTrade = worker.itiTrade && 
        (titleLower.includes(worker.itiTrade.toLowerCase()) || expectationsLower.includes(worker.itiTrade.toLowerCase()));
      if (matchesIitTrade) {
        itiBoost = 30;
      } else {
        itiBoost = 15; // General credential boost
      }
    }

    let totalMatchScore = skillScore + quizScore + proximityScore + trustScore + itiBoost;
    // Cap score at 100%
    if (totalMatchScore > 100) totalMatchScore = 100;

    const isApproved = totalMatchScore >= 75;

    const guidance = [];
    if (totalMatchScore < 75) {
      if (!worker.quizCompleted) {
        guidance.push({
          en: "Take the Trade Assessment Quiz to boost your match rating by 20%.",
          hi: "अपना मैच रेटिंग 20% बढ़ाने के लिए कौशल परीक्षण प्रश्नोत्तरी (Quiz) पूरा करें।"
        });
      }
      if (worker.portfolio.length === 0) {
        guidance.push({
          en: "Upload photos of your past work to complete your visual portfolio and build trust.",
          hi: "विश्वास बढ़ाने के लिए अपने पिछले काम की तस्वीरें (Portfolio) अपलोड करें।"
        });
      }
      if (worker.skills.length === 0) {
        guidance.push({
          en: "Add your trade skills (e.g. Painter, Electrician) to match job requirements.",
          hi: "नौकरी की आवश्यकताओं से मिलान करने के लिए अपने कौशल (जैसे चित्रकार, इलेक्ट्रीशियन) जोड़ें।"
        });
      }
      if (!vacancy.openToFreshers && worker.isFresher && !worker.itiCertified) {
        guidance.push({
          en: "This job prefers experienced workers. If you are an ITI Graduate, verify your Digital Passport to earn a +30% boost.",
          hi: "यह नौकरी अनुभवी लोगों के लिए है। यदि आप आईटीआई स्नातक हैं, तो +30% बूस्ट पाने के लिए अपना डिजिटल पासपोर्ट सत्यापित करें।"
        });
      }
    }

    if (isApproved) {
      // Add worker to applicant list
      vacancy.applicants = [...(vacancy.applicants || []), workerId];
      vacancies[vacIdx] = vacancy;
      saveVacancies(vacancies);
      
      return {
        success: true,
        matchScore: totalMatchScore,
        message: "Applied successfully. Employer has been notified!",
        message_hi: "सफलतापूर्वक आवेदन किया गया। ठेकेदार को सूचित कर दिया गया है!"
      };
    } else {
      return {
        success: false,
        matchScore: totalMatchScore,
        message: "Application blocked. You need to improve your match profile.",
        message_hi: "आवेदन रोक दिया गया। आपको अपनी प्रोफ़ाइल में सुधार करने की आवश्यकता है।",
        guidance
      };
    }
  }
};
