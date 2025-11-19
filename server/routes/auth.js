const express = require('express');
const router = express.Router();
const User = require('../models/User'); // 1단계에서 정의한 User 모델
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const SALT_ROUNDS = 10; // 비밀번호 해시 강도

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

// POST /api/register
router.post('/register', async (req, res) => {
  const { email, password, username } = req.body;

  // 1. 입력 유효성 검사 (프론트에서도 하지만 백엔드에서도 필수)
  if (!email || !password || !username) {
    return res.status(400).json({ message: '모든 필드를 입력해야 합니다.' });
  }

  try {
    // 2. 💡 이메일 중복 확인
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      // 3. 중복되는 이메일이 있다면 에러 응답
      return res.status(409).json({ message: '이미 존재하는 이메일 주소입니다.' });
    }

    // 4. 비밀번호 해싱 (보안을 위해 필수)
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // 5. 새로운 사용자 문서 생성
    const newUser = new User({
      email,
      password: hashedPassword,
      username,
    });

    // 6. DB에 저장 후 성공 응답
    await newUser.save();
    
    // 비밀번호를 제외한 정보만 클라이언트에 응답
    const userResponse = { 
        id: newUser._id, 
        email: newUser.email, 
        username: newUser.username 
    };

    res.status(201).json({ 
        message: '회원가입이 성공적으로 완료되었습니다.',
        user: userResponse 
    });

  } catch (error) {
    // DB 저장 중 발생한 예상치 못한 오류 처리 (예: DB 연결 끊김 등)
    console.error('회원가입 처리 중 오류 발생:', error);
    res.status(500).json({ message: '서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' });
  }
});

// 💡 새로운 로그인 엔드포인트: /api/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    // 1. 필수 값 검증
    if (!email || !password) {
        return res.status(400).json({ message: '이메일과 비밀번호를 모두 입력해야 합니다.' });
    }

    try {
        // 2. 이메일로 사용자 찾기
        const user = await User.findOne({ email });
        if (!user) {
            // 사용자에게 정확한 정보를 주지 않아 보안을 유지합니다.
            return res.status(401).json({ message: '로그인 정보가 유효하지 않습니다.' });
        }

        // 3. 비밀번호 비교
        // bcrypt.compare(클라이언트가 보낸 비밀번호, DB에 저장된 해시된 비밀번호)
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: '로그인 정보가 유효하지 않습니다.' });
        }

        // 4. 인증 성공: JWT 토큰 생성
        // 토큰 페이로드에 사용자 ID를 넣어 나중에 사용자를 식별합니다.
        const token = jwt.sign(
            { userId: user._id },
            JWT_SECRET,
            { expiresIn: '1d' } // 토큰 유효기간 1일 설정
        );

        // 5. 클라이언트에게 토큰과 사용자 정보 반환
        // 클라이언트에서 user.username, user.totalPoints 등을 사용하도록 비밀번호 제외
        res.status(200).json({
            message: '로그인 성공',
            token,
            user: {
                id: user._id,
                email: user.email,
                username: user.username,
                totalPoints: user.totalPoints,
            }
        });

    } catch (error) {
        console.error('로그인 오류:', error);
        res.status(500).json({ message: '서버 오류가 발생했습니다.' });
    }
});

// [GET] /api/auth/ranking - 모든 유저의 포인트 랭킹 조회
router.get('/ranking', async (req, res) => {
    try {
        // 1. totalPoints(또는 points)를 기준으로 내림차순(-1) 정렬하여 모든 사용자 조회
        // 비밀번호를 제외한 필드만 선택합니다.
        const users = await User.find({})
            .sort({ totalPoints: -1 }) // 🚨 주의: User 스키마에 정의된 포인트 필드명 사용
            .select('username totalPoints'); // 🚨 주의: 스키마 필드명에 맞게 수정 (points 또는 totalPoints)

        // 2. 랭킹을 매겨서 클라이언트에 전송 (필요하다면)
        const rankingData = users.map((user, index) => ({
            id: user._id, // MongoDB ID
            username: user.username,
            totalPoints: user.totalPoints,
            rank: index + 1 // 1등부터 순위 부여
        }));

        res.status(200).json(rankingData);
    } catch (error) {
        console.error('랭킹 조회 오류:', error);
        res.status(500).json({ message: '랭킹을 불러오는 데 실패했습니다.' });
    }
});

module.exports = router;