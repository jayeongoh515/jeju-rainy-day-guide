// AI 연결 설정: AI 관련 설정은 이 파일 한 곳에서만 바꿉니다.
// 지금은 '연결 안 함' 상태입니다. 결과 화면의 AI 추천 자리는 보이지만,
// 누르면 규칙 추천 결과를 그대로 보여 줍니다.
//
// 연결하는 방법: enabled를 true로 바꾸고 endpoint에 중계 서버 주소를 넣습니다.
// 내 컴퓨터에서만 다른 값을 쓰고 싶으면 같은 폴더에 config.local.js를 만들어
//   window.AI_CONFIG_LOCAL = { enabled: true, endpoint: "http://localhost:8787/api" };
// 처럼 적습니다. 그 파일은 .gitignore에 있어서 GitHub에 올라가지 않습니다.
// 주의: API 키는 이 파일(브라우저에 그대로 내려가는 파일)에 절대 넣지 않습니다.
//       키는 중계 서버에만 두고, 앱은 중계 서버 주소만 알아야 합니다.
window.AI_CONFIG = {
  enabled: false,                              // true: AI 사용 / false: 연결 안 함(규칙 추천만)
  endpoint: "",                                // 중계 서버 주소. 예: "https://example.com/api/recommend"
  model: "",                                   // 중계 서버가 쓸 모델 이름(비우면 중계 서버 기본값)
  timeoutMs: 15000,                            // 이 시간 안에 답이 없으면 규칙 추천으로 대신함
  systemPromptPath: "prompts/system-prompt.md",// 매번 똑같이 보낼 고정 지시 파일
  maxNoteLength: 120,                          // 사용자가 적는 요청 글자 수 제한
  headers: {}                                  // 중계 서버가 요구하는 공개 헤더(비밀 값 금지)
};
