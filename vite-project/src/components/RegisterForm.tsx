// src/components/RegisterForm.jsx

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // 💡 useNavigate 추가
import '../css/RegisterForm.css'; // 💡 분리된 CSS 파일 임포트

function RegisterForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  
  const navigate = useNavigate(); // 💡 라우팅을 위해 useNavigate 훅 사용

  // 💡 백엔드로 데이터를 전송하는 함수
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('회원가입 요청 중...');
    setIsSuccess(false);

    const apiEndpoint = '/api/auth/register'; 

    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, username }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`✅ ${data.message} 환영합니다, ${data.user.username}님!`);
        setIsSuccess(true);
        
        // 성공 후 폼 필드 초기화 및 3초 후 로그인 페이지로 리다이렉트
        setEmail('');
        setPassword('');
        setUsername('');

        setTimeout(() => {
            navigate('/login'); // 💡 회원가입 성공 후 로그인 페이지로 이동
        }, 3000);

      } else {
        setMessage(`❌ 회원가입 실패: ${data.message}`);
        setIsSuccess(false);
      }
    } catch (error) {
      console.error('네트워크 또는 서버 연결 오류:', error);
      setMessage('⚠️ 서버와 연결할 수 없습니다. 백엔드 서버를 확인해 주세요.');
      setIsSuccess(false);
    }
  };

  return (
    // 💡 클래스 이름 적용
    <div className="page-container register-form-container"> 
      <h2 className="header">회원가입</h2>
      <form onSubmit={handleSubmit} className="login-form">
        <div className="form-group">
          <label htmlFor="email">이메일</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="form-input" // 💡 클래스 이름 적용
          />
        </div>
        <div className="form-group">
          <label htmlFor="username">닉네임</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="form-input" // 💡 클래스 이름 적용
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
            className="form-input" // 💡 클래스 이름 적용
          />
        </div>
        <button 
          type="submit" 
          className="login-submit-button" // 💡 클래스 이름 적용
        >
          회원가입
        </button>
      </form>
      
      {message && (
        <p className={isSuccess ? "success-message" : "error-message"}>
          {message}
        </p>
      )}

      <p className="register-link-text">
        이미 계정이 있으신가요? <Link to="/login" className="register-link">로그인하기</Link>
      </p>
      
    </div>
  );
}

export default RegisterForm;