import { useState, useEffect, useCallback } from "react";
import dayjs from "dayjs";
import { fetchPosts, createPost, cancelPost } from "./api";
import "./App.css";

const STATUS_LABEL = {
  scheduled: { text: "예약됨", color: "#2563eb" },
  published: { text: "발행됨", color: "#16a34a" },
  failed:    { text: "실패",   color: "#dc2626" },
  cancelled: { text: "취소됨", color: "#9ca3af" },
};

export default function App() {
  const [posts, setPosts]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [content, setContent]   = useState("");
  const [schedAt, setSchedAt]   = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError]   = useState("");

  const loadPosts = useCallback(async () => {
    try {
      const data = await fetchPosts();
      setPosts(data);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
    const id = setInterval(loadPosts, 30000); // 30초마다 자동 새로고침
    return () => clearInterval(id);
  }, [loadPosts]);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (!content.trim()) return setFormError("내용을 입력해주세요.");
    if (!schedAt) return setFormError("발행 시각을 선택해주세요.");

    setSubmitting(true);
    try {
      await createPost(content, new Date(schedAt).toISOString());
      setContent("");
      setSchedAt("");
      await loadPosts();
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id) {
    if (!confirm("예약을 취소할까요?")) return;
    try {
      await cancelPost(id);
      await loadPosts();
    } catch (e) {
      alert(e.message);
    }
  }

  // datetime-local 최솟값: 현재 시각 + 2분
  const minDatetime = dayjs().add(2, "minute").format("YYYY-MM-DDTHH:mm");

  return (
    <div className="container">
      <h1>LinkedIn 예약 포스팅</h1>

      {/* 작성 폼 */}
      <section className="card">
        <h2>새 포스트 예약</h2>
        <form onSubmit={handleSubmit}>
          <textarea
            placeholder="LinkedIn에 발행할 내용을 입력하세요. (최대 3,000자)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            maxLength={3000}
          />
          <div className="char-count">{content.length} / 3,000</div>

          <label htmlFor="sched">발행 시각</label>
          <input
            id="sched"
            type="datetime-local"
            value={schedAt}
            min={minDatetime}
            onChange={(e) => setSchedAt(e.target.value)}
          />

          {formError && <p className="error">{formError}</p>}

          <button type="submit" disabled={submitting}>
            {submitting ? "등록 중..." : "예약 등록"}
          </button>
        </form>
      </section>

      {/* 포스트 목록 */}
      <section className="card">
        <h2>예약 목록</h2>
        {loading && <p>불러오는 중...</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && posts.length === 0 && (
          <p className="empty">예약된 포스트가 없습니다.</p>
        )}
        {posts.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>내용</th>
                <th>발행 시각</th>
                <th>상태</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => {
                const s = STATUS_LABEL[p.status] ?? { text: p.status, color: "#6b7280" };
                return (
                  <tr key={p.id}>
                    <td className="content-cell">
                      {p.content.length > 80
                        ? p.content.slice(0, 80) + "…"
                        : p.content}
                    </td>
                    <td>{dayjs(p.scheduled_at).format("YYYY-MM-DD HH:mm")}</td>
                    <td>
                      <span className="badge" style={{ color: s.color }}>
                        {s.text}
                      </span>
                      {p.status === "failed" && p.error_message && (
                        <span className="error-tip" title={p.error_message}> ⚠</span>
                      )}
                    </td>
                    <td>
                      {p.status === "scheduled" && (
                        <button
                          className="btn-cancel"
                          onClick={() => handleCancel(p.id)}
                        >
                          취소
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
