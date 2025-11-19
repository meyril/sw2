    // server/routes/missions.js

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authmiddleware'); // 💡 인증 미들웨어 (JWT 검증) 가정
const Mission = require('../models/Mission');
const UserMission = require('../models/UserMission');
const User = require('../models/User'); // 💡 포인트 업데이트를 위해 User 모델 필요

// Helper 함수: 오늘 날짜의 시작 시간 (중복 체크용)
const startOfDay = (date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};


// [POST] /api/missions/report - 미션 수행 결과 보고 및 포인트 증감 처리
router.post('/report', authMiddleware, async (req, res) => {
    // authMiddleware를 통해 req.user에 사용자 정보 (예: { id: userId })가 담겨있다고 가정
    const userId = req.user.id; 
    const { missionId, success } = req.body; // missionId: 미션 번호, success: true/false

    if (typeof success !== 'boolean' || !missionId) {
        return res.status(400).json({ message: '필수 필드가 누락되었거나 형식이 잘못되었습니다.' });
    }

    try {
        // 1. 미션 정보 조회 (포인트 획득 값 확인)
        const mission = await Mission.findOne({ missionId });
        if (!mission) { 
            return res.status(404).json({ message: '존재하지 않는 미션 ID입니다.' }); 
        }

        // 2. 일일 미션 중복 수행 체크
        if (mission.type === 'daily') {
            const alreadyDoneToday = await UserMission.findOne({ 
                userId, 
                missionId, 
                isSuccessful: true, // 이미 성공 기록이 있는지 확인
                completedAt: { $gte: startOfDay(new Date()) } 
            });
            
            if (alreadyDoneToday) {
                return res.status(400).json({ message: '이미 오늘 성공한 일일 미션입니다.' });
            }
        }
        
        // 3. 포인트 계산 및 업데이트
        let pointChange = 0;
        let message = '미션 기록이 저장되었습니다.';
        
        if (success) {
            pointChange = mission.rewardPoints;
            message = `미션 성공! ${pointChange}P가 지급되었습니다.`;
        } else {
            // 실패 시 포인트를 차감할 수도 있지만, 여기서는 0으로 설정
            pointChange = 0; 
            message = '미션 실패 기록이 저장되었습니다.';
        }

        // --- 트랜잭션 처리 시작 ---
        
        // A) User 포인트 업데이트
        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            { $inc: { totalPoints: pointChange } }, // totalPoints 필드에 pointChange 값을 증감
            { new: true }
        );

        // B) UserMission 기록 생성
        await UserMission.create({
            userId,
            missionId,
            isSuccessful: success,
            completedAt: new Date(),
        });
        
        // --- 트랜잭션 처리 종료 ---

        return res.status(200).json({ 
            success: true, 
            message,
            newPoints: updatedUser.totalPoints
        });

    } catch (error) {
        console.error('미션 보고 및 포인트 처리 오류:', error);
        return res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
    }
});

// [GET] /api/missions - 모든 미션 목록을 반환
router.get('/', async (req, res) => {
    try {
        const missions = await Mission.find({});
        res.json(missions);
    } catch (error) {
        res.status(500).json({ message: '미션 목록을 불러오는 데 실패했습니다.' });
    }
});

// [GET] /api/missions/user - 현재 사용자의 완료된 미션 ID 목록 반환
router.get('/user', authMiddleware, async (req, res) => {
    const userId = req.user.id; 

    try {
        // 1. 해당 사용자의 성공(isSuccessful: true) 기록만 조회
        const userMissions = await UserMission.find({ 
            userId, 
            isSuccessful: true 
        }).select('missionId -_id'); // missionId 필드만 선택하고 _id는 제외

        // 2. 미션 ID만 추출하여 배열로 반환
        const completedMissionIds = userMissions.map(m => m.missionId);

        return res.status(200).json({ 
            completedMissionIds 
        });

    } catch (error) {
        console.error('사용자 미션 기록 조회 오류:', error);
        return res.status(500).json({ message: '사용자 미션 기록 조회에 실패했습니다.' });
    }
});

// [POST] /api/missions/reset - 사용자 미션 및 포인트 초기화 (디버깅용)
// 💡 이 엔드포인트는 실제 서비스에서는 접근 불가능하도록 강력하게 보호되어야 합니다.
router.post('/reset', authMiddleware, async (req, res) => {
    const userId = req.user.id; 
    
    try {
        // 1. UserMission 기록 삭제 (해당 사용자의 모든 미션 수행 기록 초기화)
        await UserMission.deleteMany({ userId });

        // 2. User 포인트 초기화 (총 포인트를 0으로 설정)
        // 'new: true' 옵션으로 업데이트된 문서를 반환받습니다.
        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            { totalPoints: 0 }, 
            { new: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
        }

        return res.status(200).json({ 
            success: true, 
            message: '사용자의 미션 기록과 포인트가 초기화되었습니다.',
            newPoints: updatedUser.totalPoints
        });

    } catch (error) {
        console.error('데이터 리셋 중 오류:', error);
        return res.status(500).json({ message: '서버 내부 오류가 발생했습니다.' });
    }
});

module.exports = router;