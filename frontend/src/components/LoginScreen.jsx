import { API_BASE } from "../api";

export default function LoginScreen() {
  return (
    <div className="login-screen">
      <h1>LinkedIn 예약 포스팅</h1>
      <p>계속하려면 Google 계정으로 로그인하세요.</p>
      <a className="google-login-button" href={`${API_BASE}/auth/login`}>
        Google로 로그인
      </a>
    </div>
  );
}
