import { Link, Outlet } from "react-router-dom";
import "./App.css";

export default function App() {
  return (
    <div className="container">
      <header className="page-header">
        <h1>LinkedIn 예약 포스팅</h1>
        <nav>
          <Link to="/">목록</Link>
          <Link to="/new">새 포스트 예약</Link>
          <Link to="/settings">설정</Link>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
