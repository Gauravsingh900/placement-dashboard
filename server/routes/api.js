// routes/api.js — All API routes in one place.
// Public: register/login. Everything else needs a JWT (auth middleware).
const router = require('express').Router();
const auth = require('../middleware/auth');
const authC = require('../controllers/authController');
const companyC = require('../controllers/companyController');
const dsaC = require('../controllers/dsaController');
const studyC = require('../controllers/studyController');
const statsC = require('../controllers/statsController');

// Auth
router.post('/auth/register', authC.register);
router.post('/auth/login', authC.login);
router.get('/auth/me', auth, authC.me);

// Companies CRUD
router.get('/companies', auth, companyC.list);
router.post('/companies', auth, companyC.create);
router.put('/companies/:id', auth, companyC.update);
router.delete('/companies/:id', auth, companyC.remove);

// DSA topics CRUD
router.get('/dsa', auth, dsaC.list);
router.post('/dsa', auth, dsaC.create);
router.put('/dsa/:id', auth, dsaC.update);
router.delete('/dsa/:id', auth, dsaC.remove);

// Tasks + study logs
router.get('/tasks', auth, studyC.listTasks);
router.post('/tasks', auth, studyC.createTask);
router.patch('/tasks/:id/toggle', auth, studyC.toggleTask);
router.delete('/tasks/:id', auth, studyC.deleteTask);
router.get('/logs', auth, studyC.listLogs);
router.post('/logs', auth, studyC.createLog);
router.delete('/logs/:id', auth, studyC.deleteLog);

// Dashboard stats + backup
router.get('/stats', auth, statsC.getStats);
router.get('/export', auth, statsC.exportData);
router.post('/import', auth, statsC.importData);

module.exports = router;
