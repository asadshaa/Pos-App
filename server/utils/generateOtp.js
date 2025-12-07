const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const generateNumericOtp = (length = 6) => {
  let otp = '';
  for (let i=0; i<length; i++) otp += Math.floor(Math.random()*10);
  return otp;
};

const hashOtp = async (otp) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
};

const verifyOtpHash = async (otp, hash) => {
  return bcrypt.compare(otp, hash);
};

module.exports = { generateNumericOtp, hashOtp, verifyOtpHash };
