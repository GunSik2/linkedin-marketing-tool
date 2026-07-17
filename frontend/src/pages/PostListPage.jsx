import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { fetchPosts, cancelPost } from "../api";
import { extractTitle } from "../utils/title";
import { utcNaiveToLocalDate } from "../utils/datetime";

const STATUS_LABEL = {
  scheduled: { text: "예약됨", color: "#2563eb" },
  published: { text: "발행됨", color: "#16a34a" },
  failed:    { text: "실패",   color: "#dc2626" },
  cancelled: { text: "취소됨", color: "#9ca3af" },
};

export default function PostListPage() {
  const [posts, setPosts]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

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

  async function handleCancel(id) {
    if (!confirm("예약을 취소할까요?")) return;
    try {
      await cancelPost(id);
      await loadPosts();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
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
              <th>타이틀</th>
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
                  <td className="content-cell">{extractTitle(p.content)}</td>
                  <td>{dayjs(utcNaiveToLocalDate(p.scheduled_at)).format("YYYY-MM-DD HH:mm")}</td>
                  <td>
                    {p.status === "published" && p.linkedin_post_url ? (
                      <a
                        className="badge"
                        style={{ color: s.color }}
                        href={p.linkedin_post_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {s.text}
                      </a>
                    ) : (
                      <span
                        className="badge"
                        style={{ color: s.color }}
                        title={p.status === "failed" ? p.error_message : undefined}
                      >
                        {s.text}
                      </span>
                    )}
                  </td>
                  <td className="actions-cell">
                    {p.status === "failed" && (
                      <Link className="btn-edit" to={`/posts/${p.id}`}>
                        보기
                      </Link>
                    )}
                    {(p.status === "cancelled" || p.status === "failed") && (
                      <Link className="btn-edit" to={`/posts/${p.id}/edit`}>
                        재예약
                      </Link>
                    )}
                    {p.status === "scheduled" && (
                      <>
                        <Link className="btn-edit" to={`/posts/${p.id}/edit`}>
                          수정
                        </Link>
                        <button
                          className="btn-cancel"
                          onClick={() => handleCancel(p.id)}
                        >
                          취소
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
