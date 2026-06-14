const { getDbMode } = require('../config/db');
const jsonDb = require('../config/jsonDb');
const WorkerMongo = require('./Worker');
const VacancyMongo = require('./Vacancy');

// Unified models that route to MongoDB or JSON database based on connection status
const models = {
  get Worker() {
    if (getDbMode()) {
      return {
        find: async (query) => WorkerMongo.find(query),
        findById: async (id) => WorkerMongo.findById(id),
        create: async (data) => {
          const worker = new WorkerMongo(data);
          return await worker.save();
        },
        findByIdAndUpdate: async (id, update) => {
          return await WorkerMongo.findByIdAndUpdate(id, update, { new: true });
        }
      };
    } else {
      return jsonDb.workers;
    }
  },
  get Vacancy() {
    if (getDbMode()) {
      return {
        find: async (query) => VacancyMongo.find(query),
        findById: async (id) => VacancyMongo.findById(id).populate('applicants'),
        create: async (data) => {
          const vacancy = new VacancyMongo(data);
          return await vacancy.save();
        },
        findByIdAndUpdate: async (id, update) => {
          return await VacancyMongo.findByIdAndUpdate(id, update, { new: true });
        }
      };
    } else {
      return jsonDb.vacancies;
    }
  }
};

module.exports = models;
