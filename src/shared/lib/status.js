export function statusText(status) {
  return {
    pending: "승인 대기",
    approved: "승인됨",
    rejected: "반려됨",
    assigned: "부과됨",
    done: "완료"
  }[status] || status;
}
