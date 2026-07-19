import { Link, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import LoginScreen from "./components/LoginScreen.jsx";
import "./App.css";

export default function App() {
  const { user, loading, logout } = useAuth();

  if (loading) return null;
  if (!user) return <LoginScreen />;

  return (
    <div className="container">
      <header className="page-header">
        <h1>LinkedIn 예약 포스팅</h1>
        <nav>
          <Link to="/">목록</Link>
          <Link to="/new">새 포스트 예약</Link>
          <Link to="/settings">설정</Link>
        </nav>
        <div className="user-menu">
          <span>{user.email}</span>
          <button type="button" onClick={logout}>
            로그아웃
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
