const express = require('express');
const router = express.Router();
const { saveReport, getReports, downloadPdf } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/save', saveReport);
router.get('/', getReports);
router.get('/:id/pdf', downloadPdf);

module.exports = router;
