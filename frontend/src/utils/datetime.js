/** 백엔드가 내려주는 scheduled_at은 timezone 표기가 없는 UTC 시각 문자열이다.
 *  "Z"를 붙여 UTC로 명시한 뒤 Date로 변환하면 로컬 시각으로 정확히 표시할 수 있다. */
export function utcNaiveToLocalDate(naiveUtcString) {
  return new Date(naiveUtcString + "Z");
}
