const MAX_LENGTH = 60;

/** 포스트 내용에서 첫 문장을 타이틀로 추출한다. */
export function extractTitle(content) {
  const newlineIdx = content.indexOf("\n");
  const punctuationMatch = content.match(/[.!?]/);
  const punctuationIdx = punctuationMatch ? punctuationMatch.index : -1;

  const candidates = [newlineIdx, punctuationIdx].filter((i) => i >= 0);
  const cutIdx = candidates.length > 0 ? Math.min(...candidates) : -1;

  const title = (cutIdx >= 0 ? content.slice(0, cutIdx) : content).trim();

  if (!title) return "(내용 없음)";
  return title.length > MAX_LENGTH ? title.slice(0, MAX_LENGTH) + "…" : title;
}
