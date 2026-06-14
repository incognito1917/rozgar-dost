const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB, getDbMode } = require('./config/db');
const { Worker, Vacancy } = require('./models');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Allow large base64 uploads for portfolio photos

// Connect Database
connectDB();

// Test Connection Endpoint
app.get('/api/db-status', (req, res) => {
  res.json({
    connected: true,
    mode: getDbMode() ? 'MongoDB' : 'Local JSON Fallback'
  });
});

// ==========================================
// WORKER ENDPOINTS
// ==========================================

// Register a new worker
app.post('/api/workers', async (req, res) => {
  try {
    const { name, language, skills, experience } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const workerData = {
      name,
      language: language || 'hi',
      skills: skills || [],
      experience: Number(experience) || 0,
      quizCompleted: false,
      portfolio: [],
      ratings: [],
      isFresher: true // Default to true on new registration
    };

    const newWorker = await Worker.create(workerData);
    res.status(201).json(newWorker);
  } catch (err) {
    console.error('Error registering worker:', err);
    res.status(500).json({ error: 'Server error registering worker' });
  }
});

// Get worker by ID
app.get('/api/workers/:id', async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }
    res.json(worker);
  } catch (err) {
    console.error('Error fetching worker:', err);
    res.status(500).json({ error: 'Server error fetching worker' });
  }
});

// Update worker profile (e.g., completes quiz or uploads portfolio)
app.put('/api/workers/:id', async (req, res) => {
  try {
    const { quizCompleted, portfolioItem, skills, name, experience } = req.body;
    const updateData = {};

    if (quizCompleted !== undefined) updateData.quizCompleted = quizCompleted;
    if (skills !== undefined) updateData.skills = skills;
    if (name !== undefined) updateData.name = name;
    if (experience !== undefined) updateData.experience = Number(experience);

    let worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    if (portfolioItem) {
      // Push base64 photo item to portfolio
      const updatedPortfolio = [...(worker.portfolio || []), portfolioItem];
      updateData.portfolio = updatedPortfolio;
    }

    const updatedWorker = await Worker.findByIdAndUpdate(req.params.id, { $set: updateData });
    // Fetch fresh copy
    const freshWorker = await Worker.findById(req.params.id);
    res.json(freshWorker);
  } catch (err) {
    console.error('Error updating worker:', err);
    res.status(500).json({ error: 'Server error updating worker' });
  }
});

// Submit a review/rating for a worker (from Employer)
app.post('/api/workers/:id/reviews', async (req, res) => {
  try {
    const { rating, comment, contractor } = req.body;
    if (!rating) {
      return res.status(400).json({ error: 'Rating is required (1-5)' });
    }

    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    const newReview = {
      rating: Number(rating),
      comment: comment || '',
      contractor: contractor || 'Verified Employer',
      date: new Date()
    };

    // Push review and set isFresher to false since they have completed a job and been reviewed
    await Worker.findByIdAndUpdate(req.params.id, {
      $push: { ratings: newReview },
      $set: { isFresher: false }
    });

    const updatedWorker = await Worker.findById(req.params.id);
    res.json(updatedWorker);
  } catch (err) {
    console.error('Error submitting review:', err);
    res.status(500).json({ error: 'Server error submitting review' });
  }
});


// ==========================================
// VACANCY / JOB ENDPOINTS
// ==========================================

// Get all vacancies
app.get('/api/vacancies', async (req, res) => {
  try {
    const vacancies = await Vacancy.find({});
    res.json(vacancies);
  } catch (err) {
    console.error('Error fetching vacancies:', err);
    res.status(500).json({ error: 'Server error fetching vacancies' });
  }
});

// Get vacancy by ID (populated with applicants)
app.get('/api/vacancies/:id', async (req, res) => {
  try {
    const vacancy = await Vacancy.findById(req.params.id);
    if (!vacancy) {
      return res.status(404).json({ error: 'Vacancy not found' });
    }
    
    // For local JSON fallback populate simulation
    if (!getDbMode()) {
      const allWorkers = await Worker.find({});
      vacancy.applicants = vacancy.applicants.map(appId => 
        allWorkers.find(w => w._id === appId) || appId
      ).filter(Boolean);
    }
    
    res.json(vacancy);
  } catch (err) {
    console.error('Error fetching vacancy details:', err);
    res.status(500).json({ error: 'Server error fetching vacancy details' });
  }
});

// Post a new vacancy
app.post('/api/vacancies', async (req, res) => {
  try {
    const { title, company, wage, location, expectations, vacanciesCount, openToFreshers } = req.body;
    if (!title || !company || !wage || !location) {
      return res.status(400).json({ error: 'Missing required vacancy fields' });
    }

    const vacancyData = {
      title,
      company,
      wage: Number(wage),
      location,
      expectations: expectations || 'No special expectations listed.',
      vacanciesCount: Number(vacanciesCount) || 1,
      openToFreshers: openToFreshers === undefined ? true : openToFreshers,
      applicants: []
    };

    const newVacancy = await Vacancy.create(vacancyData);
    res.status(201).json(newVacancy);
  } catch (err) {
    console.error('Error posting vacancy:', err);
    res.status(500).json({ error: 'Server error posting vacancy' });
  }
});

// ==========================================
// AI SCREENING MATCH ENGINE & APPLICATION
// ==========================================

// Apply for a job (AI match screened)
app.post('/api/vacancies/:id/apply', async (req, res) => {
  try {
    const { workerId } = req.body;
    if (!workerId) {
      return res.status(400).json({ error: 'Worker ID is required to apply' });
    }

    // Fetch vacancy and worker
    const vacancy = await Vacancy.findById(req.params.id);
    const worker = await Worker.findById(workerId);

    if (!vacancy) {
      return res.status(404).json({ error: 'Vacancy not found' });
    }
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    // Check if worker already applied
    if (vacancy.applicants.includes(workerId)) {
      return res.status(400).json({ error: 'Already applied for this vacancy' });
    }

    // Calculate AI Match Score
    let skillScore = 0;       // Max 40%
    let quizScore = 0;        // Max 20%
    let proximityScore = 20;  // Max 20% (Assumed close in mock location)
    let trustScore = 0;       // Max 20%

    // 1. Skill Match (40% Weight)
    // Check if worker's trade is matching vacancy title or expectations
    const titleLower = vacancy.title.toLowerCase();
    const expectationsLower = vacancy.expectations.toLowerCase();
    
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
      // Partial match if skills list is non-empty
      skillScore = worker.skills.length > 0 ? 15 : 0;
    }

    // 2. Quiz Badge Match (20% Weight)
    if (worker.quizCompleted) {
      quizScore = 20;
    }

    // 3. Proximity Match (20% Weight)
    // Simulated proximity score based on location text check or default positive mock
    if (worker.experience > 0) {
      proximityScore = 20; // Simulated close match
    } else {
      proximityScore = 15;
    }

    // 4. Trust/Experience Rating Match (20% Weight)
    const ratingCount = worker.ratings ? worker.ratings.length : 0;
    
    if (worker.isFresher) {
      // Fresher Model: If vacancy allows freshers, give Full Trust Score (Boost)
      if (vacancy.openToFreshers) {
        trustScore = 20; 
      } else {
        // Gated, freshers penalized slightly if company requests experience
        trustScore = 5; 
      }
    } else {
      // Experienced Model: Based on actual rating reviews
      const totalRatings = worker.ratings.reduce((acc, curr) => acc + curr.rating, 0);
      const avgRating = totalRatings / ratingCount;
      // Map 1-5 stars to 0-20 points
      trustScore = Math.round((avgRating / 5) * 20);
    }

    const totalMatchScore = skillScore + quizScore + proximityScore + trustScore;

    // AI Gatekeeper Threshold (75%)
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
      if (!vacancy.openToFreshers && worker.isFresher) {
        guidance.push({
          en: "This job prefers experienced workers. Apply to helper/apprentice roles first to build your rating.",
          hi: "यह नौकरी अनुभवी लोगों के लिए है। अपना रेटिंग बनाने के लिए पहले सहायक/शिक्षु (Apprentice) भूमिकाओं में आवेदन करें।"
        });
      }
    }

    if (isApproved) {
      // Add worker to vacancy applicants list
      await Vacancy.findByIdAndUpdate(req.params.id, {
        $push: { applicants: workerId }
      });
      res.json({
        success: true,
        matchScore: totalMatchScore,
        message: "Applied successfully. Employer has been notified!",
        message_hi: "सफलतापूर्वक आवेदन किया गया। ठेकेदार को सूचित कर दिया गया है!"
      });
    } else {
      res.json({
        success: false,
        matchScore: totalMatchScore,
        message: "Application blocked. You need to improve your match profile.",
        message_hi: "आवेदन रोक दिया गया। आपको अपनी प्रोफ़ाइल में सुधार करने की आवश्यकता है।",
        guidance
      });
    }

  } catch (err) {
    console.error('Error in AI matching & application:', err);
    res.status(500).json({ error: 'Server error processing application' });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${getDbMode() ? 'MongoDB' : 'Fallback Local JSON'} mode on port ${PORT}`);
});
