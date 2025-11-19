const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true, // 💡 MongoDB에서 이메일 중복을 강제하는 설정
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
  totalPoints: {
    type: Number,
    default: 0,
    min: 0,
  },
  // 필요한 다른 필드 (예: totalPoints, missionsCompleted 등) 추가
});

const User = mongoose.model('User', userSchema);
module.exports = User;