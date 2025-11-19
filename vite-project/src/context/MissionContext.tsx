// src/context/MissionContext.jsx (최종 백엔드 연결 버전)

import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const initialContextValue: MissionContextValue = {
    missions: [],
    resetMissions: async () => {}, // 더미 함수
    completeMission: async (_missionId: number) => {}, // 더미 함수
};
const MissionContext = createContext<MissionContextValue>(initialContextValue);

// 💡 초기 미션 데이터 (포인트 정보는 백엔드와 동일해야 함)
const initialMissions = [
    { id: 1, title: "양치 컵 사용하기", points: 10, completed: false, description: "양치할 때 물을 틀어 놓지 않고 컵에 받아 사용하세요." },
    { id: 2, title: "대중교통 1회 이용", points: 50, completed: false, description: "하루에 한 번 대중교통을 이용하여 탄소 배출을 줄여보세요." },
    { id: 3, title: "종이컵 대신 텀블러", points: 20, completed: false, description: "카페 방문 시 텀블러를 사용하여 일회용 컵 사용을 줄입니다." },
];

interface MissionProviderProps {
    children: React.ReactNode;
}

// 🚨 Mission 객체 타입 정의 (Dashboard에서도 사용)
export interface Mission {
    id: number;
    title: string;
    points: number;
    completed: boolean;
    // ... 필요한 다른 필드 ...
}
// 🚨 Context Value 타입 정의
export interface MissionContextValue {
    missions: Mission[]; // missions는 Mission 객체 배열
    resetMissions: () => Promise<void>; // resetMissions는 Promise<void>를 반환하는 함수
    // completeMission 등 다른 함수도 여기에 포함
    completeMission: (missionId: number) => Promise<void>;
}

export const MissionProvider = ({ children }: MissionProviderProps) => {
    const { user, login } = useAuth(); 
    const [missions, setMissions] = useState(initialMissions);

    // 💡 미션 완료 상태 및 포인트 업데이트 함수 (실제 백엔드 연결)
    const completeMission = async (missionId: number) => { // async 유지
        // 🚨🚨🚨 디버깅 코드 추가 (문제 지점 확인) 🚨🚨🚨
        console.log("-----------------------------------------");
        console.log("미션 완료 시도:", missionId);
        console.log("1. User 객체:", user);
        console.log("2. User Token 존재 여부:", user && user.token ? "✅ 존재함" : "❌ 존재하지 않음");
        console.log("-----------------------------------------");
        // 🚨🚨🚨 디버깅 코드 끝 🚨🚨🚨

        const mission = missions.find(m => m.id === missionId);
        // user.token이 req.headers.authorization에 사용된다고 가정합니다.
        if (!user || !user.token || !mission) { 
            console.error("유효성 검사 실패 원인:", { 
                user: !!user, 
                token: !!user?.token, 
                mission: !!mission 
            });
            alert('로그인 또는 미션 정보가 유효하지 않습니다.');
            return;
        }
        
        if (mission.completed) {
            alert(`✅ ${mission.title} 미션은 이미 완료되었습니다.`);
            return;
        }

        try {
            // 🚨 1. 백엔드 API 호출: /api/missions/report로 success: true 전송
            const response = await fetch('http://localhost:8080/api/missions/report', { 
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    // user.token을 JWT 인증 미들웨어에 사용한다고 가정
                    'Authorization': `Bearer ${user.token}` 
                },
                body: JSON.stringify({ 
                    missionId: missionId,
                    success: true // 💡 미션 성공 보고
                })
            });

            const data = await response.json(); // 서버 응답을 JSON으로 파싱

            if (!response.ok) {
                // 서버에서 보낸 오류 메시지 출력
                throw new Error(data.message || `서버 응답 오류: ${response.status}`);
            }

            // 💡 2. 서버 통신 성공 시, 프론트엔드 상태 업데이트
            
            // a) 미션 상태 업데이트
            setMissions(prevMissions => prevMissions.map(m => 
                m.id === missionId ? { ...m, completed: true } : m
            ));

            // b) 사용자 총 포인트 업데이트 (서버가 newPoints를 반환하므로 해당 값으로 교체)
            // 백엔드가 반환한 newPoints 값을 사용합니다.
            if (data.newPoints !== undefined) {
                // 기존 user 정보에 totalPoints만 업데이트된 새로운 객체를 만들어 login에 전달
                const updatedUser = {
                    ...user, // 기존 토큰, ID, 이메일 등 유지
                    totalPoints: data.newPoints // 💡 서버에서 받은 최종 포인트로 덮어쓰기
                };
                
                // 🚨 login 함수 호출: AuthProvider 내부에서 setUser와 localStorage 업데이트 모두 처리됨
                login(updatedUser);
            }

            alert(`🎉 ${mission.title} 미션 성공! ${data.message}`);
            
        } catch (error) {
            console.error('미션 완료 실패:', error);
            
            let errorMessage: string = '알 수 없는 오류가 발생했습니다.';

            // 🚨 타입 가드 추가: error가 Error 클래스의 인스턴스인지 확인합니다.
            if (error instanceof Error) {
                errorMessage = error.message;
            } else if (typeof error === 'string') {
                // 문자열 형태의 오류가 던져진 경우를 대비
                errorMessage = error;
            }
            
            // 🚨 alert에서 안전하게 errorMessage 사용
            alert(`미션 완료에 실패했습니다: ${errorMessage}`);
        }
    };

   const resetMissions = async () => { // 1. async 추가
        // user와 token이 없으면 리셋 불가
        if (!user || !user.token) {
            alert("로그인 정보가 없어 미션을 초기화할 수 없습니다.");
            return;
        }

        try {
            // 2. 백엔드 API 호출
            const response = await fetch('http://localhost:8080/api/missions/reset', { 
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${user.token}` 
                }
            });

            const data = await response.json();

            if (!response.ok) {
                // 서버에서 보낸 오류 메시지 처리
                throw new Error(data.message || `서버 응답 오류: ${response.status}`);
            }

            // 3. 서버 통신 성공 시, 프론트엔드 상태 초기화
            
            // a) 미션 상태 업데이트 (completed: false로 초기화)
            const resetData = initialMissions.map(m => ({ ...m, completed: false }));
            setMissions(resetData);
            
            // b) 사용자 총 포인트 업데이트 (서버에서 반환한 newPoints=0을 사용)
            if (data.newPoints !== undefined) {
                const updatedUser = {
                    ...user, // 기존 토큰, ID, 이메일 등 유지
                    totalPoints: data.newPoints // 서버에서 받은 0으로 덮어쓰기
                };
                
                // AuthProvider의 login 함수를 통해 상태 및 LocalStorage 업데이트
                login(updatedUser); 
            }

            alert(data.message); // 예: "사용자의 미션 기록과 포인트가 초기화되었습니다."
            
        } catch (error) {
            console.error('미션 리셋 실패:', error);
            
            let errorMessage: string = '알 수 없는 오류가 발생했습니다.';

            // 🚨 타입 가드 추가: error가 Error 클래스의 인스턴스인지 확인합니다.
            if (error instanceof Error) {
                errorMessage = error.message;
            } else if (typeof error === 'string') {
                // 문자열 형태의 오류가 던져진 경우를 대비
                errorMessage = error;
            }
            
            // 🚨 alert에서 안전하게 errorMessage 사용
            alert(`미션 리셋에 실패했습니다: ${errorMessage}`);
        }
    };

    const syncUserMissions = async () => {
        if (!user || !user.token) {
            // 로그아웃 상태이거나 토큰이 없으면 초기 상태로 복구
            setMissions(initialMissions); 
            return;
        }

        try {
            const response = await fetch('http://localhost:8080/api/missions/user', {
                headers: {
                    'Authorization': `Bearer ${user.token}` 
                }
            });

            if (!response.ok) {
                console.error("미션 동기화 실패. 서버 응답:", response.status);
                return;
            }

            const data = await response.json();
            const completedIds = data.completedMissionIds;

            const numericCompletedIds = completedIds.map((id: string) => Number(id));

            // 2. 프론트엔드 미션 상태 업데이트
            setMissions(prevMissions => prevMissions.map(m => {
                const isCompleted = numericCompletedIds.includes(m.id);
                // m.id는 숫자, completedIds는 문자열일 수 있으므로 includes가 작동하는지 확인 필요
                // 프론트엔드 ID가 숫자(1, 2, 3)라면, 백엔드 ID도 숫자로 보내야 정확히 작동합니다.
                return { 
                    ...m, 
                    completed: isCompleted 
                };
            }));
            
        } catch (error) {
            console.error('미션 동기화 중 오류 발생:', error);
        }
    };

    useEffect(() => {
        syncUserMissions();
    }, [user]); 

    return (
        <MissionContext.Provider value={{ missions, completeMission, resetMissions }}>
            {children}
        </MissionContext.Provider>
    );
};

// 🚨 useMissions 훅 수정 (null 체크 및 타입 단언)
export const useMissions = (): MissionContextValue => {
    // 💡 context는 MissionContextValue | null 타입
    const context = useContext(MissionContext);

    // 🚨 context가 null이거나 undefined인 경우 오류 발생
    if (context === null || context === undefined) {
        throw new Error('useMissions는 MissionProvider 내부에서 사용되어야 합니다.');
    }

    // 🚨 context가 MissionContextValue 타입임을 보장 (as 단언 불필요)
    return context; 
};