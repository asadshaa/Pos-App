const User = require('../models/User');
const OTP = require('../models/OTP');
const { generateNumericOtp, hashOtp, verifyOtpHash } = require('../utils/generateOtp');
// ✅ EMAIL DISABLED FOR TERMINAL OTP MODE
// const { sendMail } = require('../utils/mailer');

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const jwtSign = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

// ✅ SIGNUP ROUTE — TERMINAL OTP ONLY (NO EMAIL)
exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // ✅ BASIC VALIDATION
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Missing fields' });
    }

    // ✅ CHECK IF USER EXISTS
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    // ✅ CREATE USER
    const user = new User({ name, email });
    await user.setPassword(password);
    await user.save();

    // ✅ GENERATE OTP
    const otpPlain = generateNumericOtp(6);
    const otpHash = await hashOtp(otpPlain);

    const expiresAt = new Date(
      Date.now() +
        parseInt(process.env.OTP_EXPIRATION_MINUTES || 15) * 60 * 1000
    );

    await OTP.create({
      userId: user._id,
      otpHash,
      expiresAt,
    });

    // ✅ ✅ ✅ TERMINAL OTP DISPLAY (INSTEAD OF EMAIL)
    console.log('====================================');
    console.log('✅ NEW USER OTP GENERATED');
    console.log('📧 Email:', email);
    console.log('🔢 OTP:', otpPlain);
    console.log('⏳ Expires in:', process.env.OTP_EXPIRATION_MINUTES || 15, 'minutes');
    console.log('====================================');

    return res.status(201).json({
      message: 'User created — OTP generated (check server terminal)',
      userId: user._id,
    });
  } catch (err) {
    console.error('❌ SIGNUP ERROR:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ VERIFY OTP
exports.verifyOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!userId || !otp) {
      return res.status(400).json({ message: 'Missing fields' });
    }

    const otpDoc = await OTP.findOne({ userId }).sort({ createdAt: -1 });

    if (!otpDoc) {
      return res.status(400).json({ message: 'OTP not found or expired' });
    }

    // ✅ CHECK EXPIRY
    if (new Date() > otpDoc.expiresAt) {
      await OTP.deleteOne({ _id: otpDoc._id });
      return res.status(400).json({ message: 'OTP expired' });
    }

    // ✅ VERIFY OTP HASH
    const isMatch = await verifyOtpHash(otp, otpDoc.otpHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    // ✅ MARK USER AS VERIFIED
    await User.findByIdAndUpdate(userId, { isVerified: true });

    // ✅ DELETE USED OTP
    await OTP.deleteOne({ _id: otpDoc._id });

    // ✅ ISSUE JWT TOKEN
    const user = await User.findById(userId);
    const token = jwtSign({ id: user._id, email: user.email });

    return res.json({
      message: 'Verified successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error('❌ OTP VERIFY ERROR:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ LOGIN (ONLY VERIFIED USERS)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Missing fields' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const passOk = await user.verifyPassword(password);
    if (!passOk) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Please verify your account with OTP first',
      });
    }

    const token = jwtSign({ id: user._id, email: user.email });

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error('❌ LOGIN ERROR:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
