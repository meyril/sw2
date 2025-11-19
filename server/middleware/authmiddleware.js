const jwt = require('jsonwebtoken');
// 💡 JWT_SECRET이 환경 변수에 설정되어 있지 않다면, .env 파일을 사용하거나 아래처럼 대체합니다.
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key'; 

module.exports = (req, res, next) => {
    const authHeader = req.header('Authorization');
    
    // 1. Authorization 헤더 검증
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: '인증 토큰이 필요합니다.' });
    }

    const token = authHeader.replace('Bearer ', '');

    try {
        // 2. 토큰 검증
        const decoded = jwt.verify(token, JWT_SECRET); 
        
        // 3. 🔑 핵심: missions.js에서 요구하는 req.user.id에 맞게 필드를 할당
        // auth.js의 jwt.sign({ userId: user._id })와 일치하도록 필드를 가져옵니다.
        req.user = { 
            id: decoded.userId // 💡 req.user.id로 접근 가능하도록 'id'로 할당합니다.
        }; 
        
        next(); // 성공적으로 인증되면 다음 미들웨어(라우터 핸들러)로 이동
    } catch (err) {
        // 4. 토큰이 유효하지 않거나 만료된 경우
        return res.status(401).json({ message: '유효하지 않거나 만료된 토큰입니다.' });
    }
};