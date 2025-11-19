// src/components/MissionDetailPage.jsx

import { useParams, useNavigate } from 'react-router-dom'; // 💡 useLocation 제거
import { useMissions } from '../context/MissionContext';

// 💡 임시 미션 데이터 목록 (Dashboard에서 사용한 것과 동일해야 함)
// 실제 환경에서는 이 데이터를 API 호출로 가져와야 합니다.
const allMissions = [
    { id: 1, title: "양치 컵 사용하기", points: 10, description: "양치할 때 물을 틀어 놓지 않고 컵에 받아 사용하세요. 물 절약과 환경 보호를 실천하세요!" },
    { id: 2, title: "대중교통 1회 이용", points: 50, description: "하루에 한 번 자가용 대신 대중교통을 이용하여 탄소 배출을 줄여보세요. 이동 인증 사진을 첨부하세요." },
    { id: 3, title: "종이컵 대신 텀블러", points: 20, description: "카페 방문 시 개인 텀블러를 사용하여 일회용 컵 쓰레기를 줄입니다. 텀블러 사용 인증 사진을 첨부하세요." },
];

function MissionDetailPage() {
    const { missionId } = useParams(); // URL에서 ID 추출
    const navigate = useNavigate();
    
    // 💡 Context에서 미션 완료 함수를 가져옵니다.
    const { completeMission } = useMissions();

    // 💡 1. 미션 ID를 이용해 상세 데이터 찾기
    let mission = null;
    if (missionId) { // missionId가 undefined가 아닌 string일 경우에만 실행
        // 🚨 missionId가 string임을 보장하므로 parseInt의 인수로 사용할 수 있습니다.
        // 💡 parseInt 대신 Number()를 사용하면 더 명확합니다.
        mission = allMissions.find(m => m.id === Number(missionId));
    }
    //const mission = allMissions.find(m => m.id === parseInt(missionId));

    // 💡 2. 미션 데이터가 없을 경우 처리
    if (!mission) {
        return (
            <div className="page-container">
                <button 
                    onClick={() => navigate(-1)}
                    style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', padding: '10px 0', fontWeight: 'bold', color: '#333' }}
                >
                    {'<'} 뒤로가기
                </button>
                <h2>⚠️ 오류</h2>
                <p>미션 ID {missionId || '정보 없음'}에 해당하는 정보를 찾을 수 없습니다.</p>
            </div>
        );
    }
    
    const handleBack = () => {
        navigate(-1);
    };

    const handleCertification = async () => {
        // 💡 실제 구현: 여기서 백엔드 API (POST /api/missions/report)를 호출하여 완료 처리
        await completeMission(mission.id);
        //alert(`${mission.id}번 미션 성공 처리 완료! 이제 대시보드로 복귀합니다.`);
        
        // 💡 대시보드로 복귀. Dashboard는 다시 렌더링되면서 상태를 갱신합니다.
        navigate('/'); 
    };

    return (
        <div className="page-container">
            <button 
                onClick={handleBack}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', padding: '10px 0', fontWeight: 'bold', color: '#333' }}
            >
                {'<'} 뒤로가기
            </button>
            
            <h2>{mission.title}</h2>
            
            <div style={{ padding: '15px', border: '1px solid #eee', borderRadius: '8px', marginBottom: '20px' }}>
                <p style={{ fontWeight: 'bold', color: '#4CAF50', margin: '0 0 10px 0' }}>획득 포인트: +{mission.points} P</p>
                <p>미션 ID: **{missionId}**</p>
                <p style={{ lineHeight: '1.6' }}>**상세 내용:** {mission.description}</p>
            </div>
            
            <button> 파일첨부 </button>
            <p></p>
            {/* 미션 인증하기 버튼 */}
            <button 
                onClick={handleCertification}
                style={{ 
                    padding: '12px 25px', 
                    backgroundColor: '#4CAF50', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '8px', 
                    fontSize: '16px',
                    fontWeight: 'bold',
                    marginTop: '20px'
                }}
            >
                미션 인증하기 (대시보드로 복귀)
            </button>
        </div>
    );
}
export default MissionDetailPage;