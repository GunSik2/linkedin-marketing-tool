import { useState, useEffect } from "react";
import { fetchSettings, updateSettings } from "../api";

export default function SettingsPage() {
  const [accessToken, setAccessToken] = useState("");
  const [orgUrn, setOrgUrn]           = useState("");
  const [tokenPreview, setTokenPreview] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState("");
  const [saved, setSaved]             = useState(false);

  useEffect(() => {
    fetchSettings()
      .then((s) => {
        setOrgUrn(s.linkedin_org_urn ?? "");
        setTokenPreview(s.has_access_token ? s.access_token_preview : null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);
    try {
      const s = await updateSettings({
        access_token: accessToken.trim() || undefined,
        org_urn: orgUrn.trim(),
      });
      setTokenPreview(s.has_access_token ? s.access_token_preview : null);
      setAccessToken("");
      setSaved(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <section className="card"><p>불러오는 중...</p></section>;

  return (
    <section className="card">
      <h2>LinkedIn 설정</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="access-token">Access Token</label>
        <input
          id="access-token"
          type="password"
          placeholder={
            tokenPreview
              ? `설정됨 (${tokenPreview}) — 변경하려면 새 값 입력`
              : "발급받은 Access Token 붙여넣기"
          }
          value={accessToken}
          onChange={(e) => setAccessToken(e.target.value)}
        />

        <label htmlFor="org-urn">Organization URN</label>
        <input
          id="org-urn"
          type="text"
          placeholder="urn:li:organization:XXXXXXXX"
          value={orgUrn}
          onChange={(e) => setOrgUrn(e.target.value)}
        />

        {error && <p className="error">{error}</p>}
        {saved && <p className="success">저장했습니다.</p>}

        <button type="submit" disabled={saving}>
          {saving ? "저장 중..." : "저장"}
        </button>
      </form>

      <details className="settings-guide">
        <summary>발급 절차 (자세히 보기)</summary>
        <ol>
          <li>
            <a href="https://developer.linkedin.com/apps" target="_blank" rel="noreferrer">
              LinkedIn Developer Console
            </a>
            에서 앱 생성 (회사 페이지 관리자 권한 계정으로)
          </li>
          <li>
            Products에서 <strong>"Community Management API"</strong> 추가 (승인까지 시간이
            걸릴 수 있음)
          </li>
          <li>
            Auth 탭 → Redirect URLs에 아무 URL이나 등록 (예: <code>https://www.linkedin.com</code>).
            실제로 그 서버가 응답할 필요는 없고, 다음 단계에서 리디렉션된 주소창의 코드만
            읽으면 됨
          </li>
          <li>
            같은 Auth 탭에서 <strong>Client ID</strong>, <strong>Client Secret</strong> 확인
          </li>
          <li>
            아래 주소를 브라우저에서 열고 로그인/동의 (Client ID·Redirect URL은 각자 값으로
            교체):
            <pre>
              https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=YOUR_CLIENT_ID&redirect_uri=YOUR_REDIRECT_URL&scope=w_organization_social%20r_organization_social
            </pre>
          </li>
          <li>
            동의 후 리디렉션된 주소창 URL에서 <code>code=</code> 뒤의 값을 복사 (페이지 자체는
            에러가 떠도 무방, 주소창의 값만 있으면 됨)
          </li>
          <li>
            터미널에서 아래 명령으로 Access Token 발급 (값은 각자 것으로 교체):
            <pre>
{`curl -X POST https://www.linkedin.com/oauth/v2/accessToken \\
  -d grant_type=authorization_code \\
  -d code=YOUR_CODE \\
  -d redirect_uri=YOUR_REDIRECT_URL \\
  -d client_id=YOUR_CLIENT_ID \\
  -d client_secret=YOUR_CLIENT_SECRET`}
            </pre>
            응답 JSON의 <code>access_token</code> 값을 위 폼에 붙여넣기
          </li>
          <li>
            Organization URN은 회사 페이지 관리자 URL(
            <code>linkedin.com/company/{"{"}회사명{"}"}/admin/</code>)의 숫자 ID를 사용해{" "}
            <code>urn:li:organization:숫자ID</code> 형태로 입력
          </li>
        </ol>
      </details>
    </section>
  );
}
