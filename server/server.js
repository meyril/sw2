require('dotenv').config({ path: '../.env' });

const express = require('express');
const cors = require('cors');
const app = express();
const port = 8080; // 프론트엔드 포트와 다르게 설정

const mongoose = require('mongoose')
const Mission = require('./models/Mission');

const DB_URI = process.env.MONGO_URI;
if (!DB_URI) {
    console.error("🚨 환경 변수 MONGO_URI가 설정되지 않았습니다. .env 파일을 확인하세요.");
    process.exit(1); // 환경 변수 없으면 서버 종료
}
mongoose.connect(DB_URI)
  .then(() => {
    console.log('MongoDB가 연결되었다');
    initializeMissions();
  })
  .catch((err) => console.log('failed', err));

const initialMissions = [
    { missionId: 1, title: "양치 컵 사용하기", rewardPoints: 10, type: "daily", description: "양치할 때 물을 틀어 놓지 않고 컵에 받아 사용하세요." },
    { missionId: 2, title: "대중교통 1회 이용", rewardPoints: 50, type: "daily", description: "하루에 한 번 대중교통을 이용하여 탄소 배출을 줄여보세요." },
    { missionId: 3, title: "종이컵 대신 텀블러", rewardPoints: 20, type: "daily", description: "카페 방문 시 텀블러를 사용하여 일회용 컵 사용을 줄입니다." },
];
async function initializeMissions() {
    try {
        // 데이터가 이미 있는지 확인합니다.
        const count = await Mission.countDocuments();
        if (count === 0) {
            // 데이터가 없으면 모두 삽입합니다.
            await Mission.insertMany(initialMissions);
            console.log('✅ 초기 미션 데이터가 MongoDB에 성공적으로 삽입되었습니다.');
        } else {
            console.log('💡 미션 데이터가 이미 존재하여 삽입을 건너뛰었습니다.');
        }
    } catch (error) {
        console.error('🚨 미션 초기화 중 오류 발생:', error);
    }
}


app.use(cors()) // CORS 허용 (개발 단계에서 간편)
app.use(express.json()) // 클라이언트가 보낸 JSON 데이터를 처리할 수 있도록 설정

app.use('/api/auth', require('./routes/auth'));
app.use('/api/points', require('./routes/points'));
app.use('/api/missions', require('./routes/missions')); // 미션 라우트

// 루트 경로 테스트 (sanity check)
app.get('/', (req, res) => {
  res.send('환경 앱 백엔드 서버가 잘 작동하고 있습니다!');
});

// 서버 시작
app.listen(port, () => {
  console.log(`서버가 http://localhost:${port} 에서 실행 중입니다.`);
});