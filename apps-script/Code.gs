// 구글시트 → 확장 프로그램 → Apps Script 에 이 코드를 통째로 붙여 넣으세요.
// "결과" 시트와 1행 제목은 첫 제출 때 자동으로 만들어집니다.
// 배포 → 새 배포 → 유형: 웹 앱 → 실행 사용자: 나 / 액세스 권한: 모든 사용자
// 코드를 고치면 "배포 관리 → 편집(연필) → 버전: 새 버전 → 배포"를 해야 반영됩니다.

const SHEET_NAME = "결과";
const HEADER = [
  "제출 날짜·시간", "학번", "이름", "학과",
  "Q1 선택", "Q1 점수", "Q2 선택", "Q2 점수", "Q3 선택", "Q3 점수",
  "Q4 선택", "Q4 점수", "Q5 선택", "Q5 점수",
  "총점", "칭찬 코멘트 1", "칭찬 코멘트 2",
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // 여러 명이 동시에 제출해도 줄이 겹치지 않게
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADER);
      sheet.getRange(1, 1, 1, HEADER.length).setFontWeight("bold").setBackground("#ffd23f");
      sheet.setFrozenRows(1);
    }

    const d = JSON.parse(e.postData.contents);
    const now = Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm:ss");
    const perQuestion = [];
    for (let i = 0; i < 5; i++) perQuestion.push(d.answers[i], d.scores[i]);

    sheet.appendRow([
      now, "'" + d.studentId, d.name, d.major,
      ...perQuestion,
      d.total, d.comments[0], d.comments[1],
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
