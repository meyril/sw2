import { createContext, useState, useContext, useEffect } from 'react';

export interface UserType {
    id: string; 
    email: string; 
    username: string; 
    totalPoints: number; 
    token: string;
}
export interface AuthContextType {
    isLoggedIn: boolean;
    user: UserType | null; // 이제 user는 UserType 또는 null입니다.
    login: (userData: UserType) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  // 💡 isLogin은 로그인 상태, user는 사용자 정보(ID, 닉네임, 포인트 등)
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);

  // 💡 (선택 사항) 초기 로드 시 로컬 스토리지 확인
  useEffect(() => {
    // 예: 토큰이나 사용자 정보를 로컬 스토리지에서 복원하는 로직
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          setIsLoggedIn(true); // 로컬 스토리지에 데이터가 있을 때만 true
      } catch (e) {
          // 파싱 오류 발생 시 로그인 상태를 false로 유지
          localStorage.removeItem('user');
      }
    }
  }, []);

  // 로그인 처리 함수 (나중에 API 호출 후 호출될 것임)
  const login = (userData: UserType) => {
    setIsLoggedIn(true);
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData)); // 정보 저장
  };

  // 로그아웃 처리 함수
  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);
    localStorage.removeItem('user'); // 정보 제거
    // 💡 로그아웃 후 홈 화면으로 리다이렉트 (React Router 필요)
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// 💡 커스텀 훅: 다른 컴포넌트에서 상태를 쉽게 사용하도록 함
export const useAuth = () => {
    const context = useContext(AuthContext);

    // 💡 3. 컨텍스트가 undefined(즉, AuthProvider 밖에 있음)일 경우 오류 발생
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context; // 💡 여기서 TypeScript는 context가 AuthContextType임을 확신
};