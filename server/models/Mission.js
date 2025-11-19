// server/models/Mission.js

const mongoose = require('mongoose');

const MissionSchema = new mongoose.Schema({
    // 미션의 고유 식별자 (프론트엔드에서 참조하기 쉬운 숫자 또는 짧은 문자열)
    missionId: {
        type: Number,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    // 미션 성공 시 획득 포인트
    rewardPoints: {
        type: Number,
        required: true
    },
    // 미션 타입 (예: daily, weekly)
    type: {
        type: String,
        enum: ['daily', 'weekly', 'one-time'],
        default: 'daily'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Mission', MissionSchema);