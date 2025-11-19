// src/components/DailyMissionBlock.jsx

import { FaCheckCircle, FaChevronRight } from 'react-icons/fa';
import '../css/DailyMissionBlock.css'

// 🚨 1. Props의 타입을 정의하는 인터페이스 생성
interface Mission {
    id: number;
    title: string;
    points: number;
    completed: boolean;
    // 필요한 다른 필드도 있다면 여기에 추가
}

interface DailyMissionBlockProps {
    mission: Mission;
    // 🚨 2. onClick Prop의 타입을 명시 (인자 없이 void를 반환하는 함수)
    onClick: () => void; 
}

function DailyMissionBlock({ mission, onClick }: DailyMissionBlockProps) {
    // mission 객체는 { id, title, points, completed } 를 포함
    
    return (
        <div className={`mission-block ${mission.completed ? 'completed' : ''}`} onClick={onClick}>
            {/* 1. 미션 제목 및 포인트 */}
            <div className="mission-content">
                <p className="mission-title">{mission.title}</p>
                <p className="mission-points">+{mission.points} P</p>
            </div>
            
            {/* 2. 완료 상태 표시 */}
            <div className="mission-status-icon">
                {mission.completed ? (
                    // 💡 미션 완료 시 체크 표시
                    <FaCheckCircle size={20} color="#4CAF50" />
                ) : (
                    // 💡 미션 미완료 시 이동 화살표
                    <FaChevronRight size={16} color="#ccc" />
                )}
            </div>
        </div>
    );
}

export default DailyMissionBlock;