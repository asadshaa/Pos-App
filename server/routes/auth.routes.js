const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/auth.controller');

router.post('/signup', authCtrl.signup);
router.post('/verify-otp', authCtrl.verifyOtp);
router.post('/login', authCtrl.login);

module.exports = router;   // ✅ THIS LINE IS REQUIRED
