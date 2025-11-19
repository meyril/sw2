import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../css/LoginForm.css';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const apiEndpoint = '/api/auth/login'; 

    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // 서버에서 받은 사용자 정보와 토큰을 가정
        // data 객체의 구조는 { token: 'JWT토큰', user: { id: '...', email: '...' } } 일 것입니다.
        const { token, user: userData } = data; 
        
        // 🚨🚨🚨 수정된 핵심 로직 🚨🚨🚨
        // userData 객체는 token 필드가 없으므로, 토큰을 명시적으로 추가하여 AuthContext의 UserType을 만족시킵니다.
        const fullUserData = {
            ...userData, // 서버에서 받은 사용자 ID, 이메일, 닉네임, 포인트 등
            token: token // 🔑 MissionContext에서 필요한 JWT 토큰을 user 객체에 직접 넣어줍니다.
        };
        
        // 1. 전역 로그인 상태 업데이트 및 로컬 스토리지 저장
        login(fullUserData); // 💡 token이 포함된 전체 데이터를 전달합니다.
        
        // 2. (선택적) 이전에 로컬스토리지에 별도 저장하던 로직은 이제 필요 없습니다.
        // login(fullUserData) 내부에서 localStorage에 전체 user 정보를 저장합니다.
        // localStorage.setItem('token', token); // ❌ 이 줄은 주석 처리하거나 삭제합니다.
        
        // 3. 홈 화면으로 리다이렉트
        navigate('/', { replace: true });

      } else {
        // 인증 실패 (401 Unauthorized, 404 Not Found 등)
        setError(data.message || '로그인에 실패했습니다. 이메일과 비밀번호를 확인하세요.');
      }
    } catch (err) {
      console.error('로그인 중 네트워크 오류:', err);
      setError('서버와 통신할 수 없습니다. 연결 상태를 확인해주세요.');
    }
  };

  return (
    <div className="page-container login-form-container">
      <h2 className="header">로그인</h2>
      <form onSubmit={handleSubmit} className="login-form">
        
        <div className="form-group">
          <label htmlFor="email">이메일</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="form-input"
          />
        </div>

        {error && <p className="error-message">{error}</p>}

        <button type="submit" className="login-submit-button">
          로그인
        </button>
      </form>
      
      <p className="register-link-text">
        계정이 없으신가요? <Link to="/register" className="register-link">회원가입하기</Link>
      </p>
      
      <div className="nav-padding-space"></div>
    </div>
  );
}

export default LoginForm;