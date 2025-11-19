// server/models/UserMission.js

const mongoose = require('mongoose');

const UserMissionSchema = new mongoose.Schema({
    // 회원 모델 참조
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // 미션 모델 참조 대신 missionId만 저장하여 데이터 조회 효율화
    missionId: { 
        type: Number,
        required: true
    },
    // 성공/실패 여부
    isSuccessful: {
        type: Boolean,
        required: true
    },
    completedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('UserMission', UserMissionSchema);