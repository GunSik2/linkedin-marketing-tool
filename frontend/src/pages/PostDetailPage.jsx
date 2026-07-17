import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import dayjs from "dayjs";
import { fetchPost } from "../api";
import { utcNaiveToLocalDate } from "../utils/datetime";

const STATUS_LABEL = {
  scheduled: "예약됨",
  published: "발행됨",
  failed:    "실패",
  cancelled: "취소됨",
};

function formatLocal(naiveUtcString) {
  return dayjs(utcNaiveToLocalDate(naiveUtcString)).format("YYYY-MM-DD HH:mm");
}

export default function PostDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPost(id).then(setPost).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <section className="card"><p className="error">{error}</p></section>;
  if (!post) return <section className="card"><p>불러오는 중...</p></section>;

  return (
    <section className="card">
      <h2>포스트 상세</h2>
      <dl className="detail-list">
        <dt>상태</dt>
        <dd>{STATUS_LABEL[post.status] ?? post.status}</dd>

        <dt>내용</dt>
        <dd className="detail-content">{post.content}</dd>

        <dt>예약 시각</dt>
        <dd>{formatLocal(post.scheduled_at)}</dd>

        {post.status === "failed" && (
          <>
            <dt>시도 시각</dt>
            <dd>{post.failed_at ? formatLocal(post.failed_at) : "-"}</dd>

            <dt>실패 원인</dt>
            <dd className="detail-error">{post.error_message ?? "-"}</dd>
          </>
        )}

        {post.status === "published" && (
          <>
            <dt>발행 시각</dt>
            <dd>{post.published_at ? formatLocal(post.published_at) : "-"}</dd>

            <dt>LinkedIn 링크</dt>
            <dd>
              {post.linkedin_post_url ? (
                <a href={post.linkedin_post_url} target="_blank" rel="noreferrer">
                  {post.linkedin_post_url}
                </a>
              ) : "-"}
            </dd>
          </>
        )}
      </dl>

      <div className="detail-actions">
        {["scheduled", "cancelled", "failed"].includes(post.status) && (
          <Link className="btn-edit" to={`/posts/${post.id}/edit`}>
            {post.status === "scheduled" ? "수정" : "재예약"}
          </Link>
        )}
        <Link to="/">목록으로</Link>
      </div>
    </section>
  );
}
