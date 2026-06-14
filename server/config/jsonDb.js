const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');

const getFilePath = (collection) => {
  return path.join(dataDir, `${collection}.json`);
};

const readData = (collection) => {
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    // Return default seed data if file doesn't exist
    if (collection === 'vacancies') {
      return [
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
    }
    if (collection === 'workers') {
      return [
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
          isFresher: false
        }
      ];
    }
    return [];
  }
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error(`Error reading ${collection}.json`, err);
    return [];
  }
};

const writeData = (collection, data) => {
  const filePath = getFilePath(collection);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(`Error writing ${collection}.json`, err);
  }
};

const generateId = () => {
  return '_' + Math.random().toString(36).substr(2, 9);
};

const jsonDb = {
  workers: {
    find: async (query = {}) => {
      let data = readData('workers');
      // Simple query filtering (e.g. { skills: 'electrician' })
      return data.filter(item => {
        for (let key in query) {
          if (Array.isArray(item[key])) {
            if (!item[key].includes(query[key])) return false;
          } else if (item[key] !== query[key]) {
            return false;
          }
        }
        return true;
      });
    },
    findById: async (id) => {
      let data = readData('workers');
      return data.find(item => item._id === id) || null;
    },
    create: async (doc) => {
      let data = readData('workers');
      const newDoc = { _id: generateId(), ...doc, ratings: doc.ratings || [], portfolio: doc.portfolio || [] };
      data.push(newDoc);
      writeData('workers', data);
      return newDoc;
    },
    findByIdAndUpdate: async (id, update) => {
      let data = readData('workers');
      const idx = data.findIndex(item => item._id === id);
      if (idx === -1) return null;
      
      // Handle Mongoose-like update operators or direct merges
      let item = data[idx];
      const actualUpdate = update.$set || update;
      
      if (update.$push) {
        for (let key in update.$push) {
          if (!Array.isArray(item[key])) item[key] = [];
          item[key].push(update.$push[key]);
        }
      }
      
      data[idx] = { ...item, ...actualUpdate };
      writeData('workers', data);
      return data[idx];
    }
  },
  vacancies: {
    find: async (query = {}) => {
      let data = readData('vacancies');
      return data.filter(item => {
        for (let key in query) {
          if (query[key] !== undefined && item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findById: async (id) => {
      let data = readData('vacancies');
      return data.find(item => item._id === id) || null;
    },
    create: async (doc) => {
      let data = readData('vacancies');
      const newDoc = { _id: generateId(), ...doc, applicants: [] };
      data.push(newDoc);
      writeData('vacancies', data);
      return newDoc;
    },
    findByIdAndUpdate: async (id, update) => {
      let data = readData('vacancies');
      const idx = data.findIndex(item => item._id === id);
      if (idx === -1) return null;
      
      let item = data[idx];
      const actualUpdate = update.$set || update;
      
      if (update.$push) {
        for (let key in update.$push) {
          if (!Array.isArray(item[key])) item[key] = [];
          item[key].push(update.$push[key]);
        }
      }
      
      data[idx] = { ...item, ...actualUpdate };
      writeData('vacancies', data);
      return data[idx];
    }
  }
};

module.exports = jsonDb;
