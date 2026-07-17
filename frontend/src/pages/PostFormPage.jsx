import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { fetchPost, createPost, updatePost } from "../api";
import { utcNaiveToLocalDate } from "../utils/datetime";

const MIN_LEAD_MINUTES = 2;

export default function PostFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [content, setContent]         = useState("");
  const [schedDate, setSchedDate]     = useState(""); // YYYY-MM-DD
  const [schedTime, setSchedTime]     = useState(""); // HH:mm (24h)
  const [loading, setLoading]         = useState(isEdit);
  const [submitting, setSubmitting]   = useState(false);
  const [formError, setFormError]     = useState("");
  const [originalStatus, setOriginalStatus] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    fetchPost(id)
      .then((post) => {
        setContent(post.content);
        setOriginalStatus(post.status);
        const local = dayjs(utcNaiveToLocalDate(post.scheduled_at));
        setSchedDate(local.format("YYYY-MM-DD"));
        setSchedTime(local.format("HH:mm"));
      })
      .catch((e) => setFormError(e.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const isReschedule = isEdit && (originalStatus === "cancelled" || originalStatus === "failed");

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (!content.trim()) return setFormError("내용을 입력해주세요.");
    if (!schedDate || !schedTime) return setFormError("발행 날짜와 시간을 선택해주세요.");

    const scheduled = new Date(`${schedDate}T${schedTime}`);
    const minAllowed = new Date(Date.now() + MIN_LEAD_MINUTES * 60 * 1000);
    if (scheduled <= minAllowed) {
      return setFormError(`발행 시각은 현재로부터 최소 ${MIN_LEAD_MINUTES}분 이후여야 합니다.`);
    }

    setSubmitting(true);
    try {
      const isoScheduledAt = scheduled.toISOString();
      if (isEdit) {
        await updatePost(id, { content, scheduled_at: isoScheduledAt });
      } else {
        await createPost(content, isoScheduledAt);
      }
      navigate("/");
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  const minDate = dayjs().format("YYYY-MM-DD");

  if (loading) return <section className="card"><p>불러오는 중...</p></section>;

  return (
    <section className="card">
      <h2>{isReschedule ? "포스트 재예약" : isEdit ? "포스트 수정" : "새 포스트 예약"}</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="LinkedIn에 발행할 내용을 입력하세요. (최대 3,000자)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          maxLength={3000}
        />
        <div className="char-count">{content.length} / 3,000</div>

        <label htmlFor="sched-date">발행 시각</label>
        <div className="datetime-row">
          <input
            id="sched-date"
            type="date"
            value={schedDate}
            min={minDate}
            onChange={(e) => setSchedDate(e.target.value)}
          />
          <input
            id="sched-time"
            type="time"
            lang="ko-KR"
            step={60}
            value={schedTime}
            onChange={(e) => setSchedTime(e.target.value)}
          />
        </div>

        {formError && <p className="error">{formError}</p>}

        <button type="submit" disabled={submitting}>
          {submitting
            ? "저장 중..."
            : isReschedule
            ? "재예약 등록"
            : isEdit
            ? "수정 저장"
            : "예약 등록"}
        </button>
      </form>
    </section>
  );
}
