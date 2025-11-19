const express = require('express');
const router = express.Router();
const User = require('../models/User'); 
// 사용자 인증을 위한 미들웨어(예: JWT)가 필요하지만, 데모를 위해 생략하고 ID로 직접 처리한다고 가정합니다.

// POST /api/points/add
// 특정 유저에게 포인트를 추가하는 API (미션 완료 시 사용)
router.post('/add', async (req, res) => {
  const { userId, pointsToAdd } = req.body; // 프론트엔드에서 유저 ID와 추가 포인트를 받음
  
  // 1. 유효성 검사
  if (!userId || typeof pointsToAdd !== 'number' || pointsToAdd <= 0) {
    return res.status(400).json({ message: '유효한 사용자 ID와 포인트 값을 제공해야 합니다.' });
  }

  try {
    // 2. MongoDB의 $inc(증가) 연산자를 사용하여 포인트 필드를 안전하게 업데이트
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { totalPoints: pointsToAdd } }, // totalPoints 필드를 pointsToAdd 만큼 증가
      { new: true } // 업데이트된 문서를 반환하도록 설정
    );

    if (!updatedUser) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }

    res.status(200).json({ 
      message: `${pointsToAdd} 포인트가 적립되었습니다.`,
      newPoints: updatedUser.totalPoints
    });

  } catch (error) {
    console.error('포인트 적립 오류:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;