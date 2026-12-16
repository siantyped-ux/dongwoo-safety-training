import type { CompletionStatus, Course } from '../types';

export type QuizLang = 'ko' | 'zh' | 'bn';

export function nationalityToLang(nationality?: string): QuizLang {
  const n = (nationality || '').trim();
  if (n.includes('중국') || n.toLowerCase().includes('china')) return 'zh';
  if (n.includes('방글라데시') || n.toLowerCase().includes('bangladesh')) return 'bn';
  return 'ko';
}

export const LANG_OPTIONS: Array<{
  code: QuizLang;
  shortLabel: string;
  label: string;
  nationalityLabel: string;
}> = [
  { code: 'ko', shortLabel: '한국어', label: '한국어', nationalityLabel: '내국인' },
  { code: 'zh', shortLabel: '中文', label: '中文 (중국어)', nationalityLabel: '중국' },
  { code: 'bn', shortLabel: 'বাংলা', label: 'বাংলা (방글라데시)', nationalityLabel: '방글라데시' },
];

export function isAlwaysCourse(course: Course): boolean {
  const id = (course.id || '').toUpperCase();
  const cat = course.category || '';
  return (
    id.includes('ALWAYS') ||
    cat.includes('상시') ||
    cat.includes('성희롱') ||
    cat.includes('개인정보') ||
    cat.includes('장애인') ||
    cat.includes('괴롭힘')
  );
}

const COURSE_I18N: Record<
  string,
  Record<QuizLang, { title: string; description: string; category: string }>
> = {
  'EDU-2026-MEET-01': {
    ko: {
      title: '[매월 정기] 마지막 주 월요일 오후 4:00~5:00 안전보건교육 (Google Meet)',
      description:
        '매월 마지막 주 월요일 오후 4:00 ~ 5:00 진행되는 사내 정기 산업안전보건교육입니다. Google Meet 화상회의실에 카메라를 켜고 입장한 뒤, 교육 종료 후 확인 퀴즈와 본인 전자서명을 완료하세요.',
      category: '정기 안전보건교육',
    },
    zh: {
      title: '【每月定期】最后一周周一 16:00~17:00 产业安全保健教育 (Google Meet)',
      description:
        '每月最后一个周一 16:00~17:00 举行的公司定期安全保健实时视频教育。请开启摄像头进入 Google Meet，培训结束后返回本页面完成中文测验和电子签名。',
      category: '定期安全教育',
    },
    bn: {
      title: '[মাসিক নিয়মিত] প্রতি মাসের শেষ সোমবার বিকাল ৪:০০~৫:০০ নিরাপত্তা প্রশিক্ষণ (Google Meet)',
      description:
        'প্রতি মাসের শেষ সোমবার বিকাল ৪:০০ থেকে ৫:০০ পর্যন্ত লাইভ নিরাপত্তা প্রশিক্ষণ অনুষ্ঠিত হয়। ক্যামেরা চালু (ON) রেখে Google Meet-এ যোগ দিন এবং শেষে বাংলা কুইজ ও স্বাক্ষর সম্পন্ন করুন।',
      category: 'নিয়মিত নিরাপত্তা শিক্ষা',
    },
  },
  'EDU-2026-ALWAYS-01': {
    ko: {
      title: '[상시 필수 ①] 직장 내 성희롱 예방교육 (1시간 · 고용노동부 공식)',
      description:
        '고용노동부 공식 1시간(59분 49초) 단독 교육 영상입니다. 직장 내 성희롱 판단 기준, 예방 수칙 및 피해 발생 시 (주)동우프론테크 고충상담·처리·징계 절차 안내(고충상담 담당: 관리부/경영지원팀)를 포함합니다.',
      category: '상시 법정의무교육',
    },
    zh: {
      title: '【常设必修 ①】职场性骚扰预防教育（1小时 · 雇佣劳动部官方）',
      description:
        '雇佣劳动部官方 1 小时（59分49秒）完整法定必修视频：包含职场性骚扰认定标准、预防守则，以及发生问题时(株)东宇普朗科技的申诉咨询与处理程序（申诉负责部门：管理部/经营支援组）。',
      category: '常设法定义务教育',
    },
    bn: {
      title: '[সর্বদা বাধ্যতামূলক ①] কর্মক্ষেত্রে যৌন হয়রানি প্রতিরোধ প্রশিক্ষণ (১ ঘণ্টা · শ্রম মন্ত্রণালয়)',
      description:
        'শ্রম মন্ত্রণালয়ের অফিসিয়াল ১ ঘণ্টার (৫৯মি ৪৯সে) সম্পূর্ণ ভিডিও। কর্মক্ষেত্রে যৌন হয়রানি প্রতিরোধ ও (주)동우프론테크-এর অভিযোগ পরামর্শ প্রক্রিয়া (ব্যবস্থাপনা টিম) অন্তর্ভুক্ত রয়েছে।',
      category: 'বাধ্যতামূলক শিক্ষা',
    },
  },
  'EDU-2026-ALWAYS-02': {
    ko: {
      title: '[상시 필수 ②] 개인정보 보호교육 (17분 37초)',
      description:
        '업무 중 다루는 직원·고객·거래처 개인정보의 개념, 수집·이용 원칙 및 유출 사고 예방 실무 수칙을 학습하는 법정 필수 교육입니다.',
      category: '상시 법정의무교육',
    },
    zh: {
      title: '【常设必修 ②】个人信息保护教育（17分37秒）',
      description:
        '学习工作中涉及的员工、客户及合作方个人信息的概念、收集使用原则及防止信息泄露的实务守则。',
      category: '常设法定义务教育',
    },
    bn: {
      title: '[সর্বদা বাধ্যতামূলক ②] ব্যক্তিগত তথ্য সুরক্ষা প্রশিক্ষণ (১৭মি ৩৭সে)',
      description:
        'কাজের সময় কর্মী ও গ্রাহকদের ব্যক্তিগত তথ্যের সঠিক ব্যবহার এবং তথ্য ফাঁস প্রতিরোধের নিয়মাবলী সম্পর্কে বাধ্যতামূলক শিক্ষা।',
      category: 'বাধ্যতামূলক শিক্ষা',
    },
  },
  'EDU-2026-ALWAYS-03': {
    ko: {
      title: '[상시 필수 ③] 직장 내 장애인 인식개선 교육 (14분 01초)',
      description:
        '한국장애인고용공단 공식 자료를 바탕으로 장애에 대한 올바른 이해, 직장 내 차별 금지 및 정당한 편의 제공 원칙을 익히는 법정 필수 교육입니다.',
      category: '상시 법정의무교육',
    },
    zh: {
      title: '【常设必修 ③】职场残疾人意识改善教育（14分01秒）',
      description:
        '基于韩国残疾人雇佣公团官方资料，学习正确认识残障、禁止职场歧视及提供合理便利原则的法定义务教育。',
      category: '常设法定义务教育',
    },
    bn: {
      title: '[সর্বদা বাধ্যতামূলক ③] কর্মক্ষেত্রে প্রতিবন্ধী সচেতনতা প্রশিক্ষণ (১৪মি ০১সে)',
      description:
        'কোরিয়া প্রতিবন্ধী কর্মসংস্থান সংস্থার অফিসিয়াল ভিডিওর মাধ্যমে কর্মক্ষেত্রে বৈষম্যহীন আচরণ ও সহযোগিতার নিয়মাবলী শিখুন।',
      category: 'বাধ্যতামূলক শিক্ষা',
    },
  },
  'EDU-2026-ALWAYS-04': {
    ko: {
      title: '[상시 필수 ④] 직장 내 괴롭힘 예방교육 (16분 17초)',
      description:
        '고용노동부 공식 교육 영상으로 직장 내 괴롭힘의 성립 요건, 주요 사례, 예방 수칙 및 발생 시 신고·보호 조치를 학습합니다.',
      category: '상시 법정의무교육',
    },
    zh: {
      title: '【常设必修 ④】职场霸凌预防教育（16分17秒）',
      description:
        '通过雇佣劳动部官方教育视频，学习职场霸凌的认定要件、典型案例、预防守则及发生时的举报与保护措施。',
      category: '常设法定义务教育',
    },
    bn: {
      title: '[সর্বদা বাধ্যতামূলক ④] কর্মক্ষেত্রে হয়রানি (বুলিং) প্রতিরোধ প্রশিক্ষণ (১৬মি ১৭সে)',
      description:
        'শ্রম মন্ত্রণালয়ের অফিসিয়াল ভিডিওর মাধ্যমে কর্মক্ষেত্রে হয়রানির ধরন, প্রতিরোধের উপায় এবং রিপোর্টিং প্রক্রিয়া শিখুন।',
      category: 'বাধ্যতামূলক শিক্ষা',
    },
  },
};

export function getLocalizedCourseInfo(course: Course, lang: QuizLang) {
  const matched = COURSE_I18N[course.id]?.[lang];
  if (matched) return matched;
  return {
    title: course.title,
    description: course.description,
    category: course.category || (isAlwaysCourse(course) ? '상시 법정의무교육' : '사내교육'),
  };
}

const STATUS_I18N: Record<CompletionStatus, Record<QuizLang, string>> = {
  미수강: { ko: '미수강', zh: '未开始', bn: 'শুরু হয়নি' },
  진행중: { ko: '진행중', zh: '学习中', bn: 'চলমান' },
  퀴즈대기: { ko: '퀴즈대기', zh: '待测验', bn: 'কুইজ বাকি' },
  서명대기: { ko: '서명대기', zh: '待签名', bn: 'স্বাক্ষর বাকি' },
  이수완료: { ko: '이수완료', zh: '已完成', bn: 'সম্পন্ন' },
};

export function getLocalizedStatusLabel(status: CompletionStatus, lang: QuizLang): string {
  return STATUS_I18N[status]?.[lang] || status;
}

export interface GuideStepText {
  step: number;
  title: string;
  desc: string;
  tips: string[];
  imageFile: string;
}

export interface MobileMeetStepText {
  step: number;
  badge: string;
  title: string;
  desc: string;
  tips: string[];
  hasStoreLinks?: boolean;
  mockupLines: string[];
}

export interface LocalizedUiText {
  // 헤더
  portalTitle: string;
  portalSub: string;
  guideBtn: string;
  homeBtn: string;
  adminBtn: string;
  employeeViewBtn: string;
  logoutBtn: string;
  liveBadge: string;
  liveBadgeShort: string;
  demoBadge: string;
  demoBadgeShort: string;

  // 로그인
  loginTitle: string;
  loginSub: string;
  loginDesc: string;
  loginCodeError: string;
  loginRegularTitle: string;
  loginRegularLine: string;
  loginNextDatePrefix: string;
  loginDirectBadge: (id: string) => string;
  keypadClear: string;
  loginSubmitting: string;
  loginSubmitBtn: string;
  loginDemoTitle: string;
  loginDemoDesc: string;
  loginDemoLink: string;
  loginGuideLink: string;

  // 대시보드 / 목록
  welcomeTitle: (name: string) => string;
  welcomeSub: string;
  myProgressLabel: string;
  completionRateLabel: string;
  countUnit: string;
  refreshBtn: string;
  regularBannerTitle: string;
  regularBannerSub: (dateText: string) => string;
  part1Title: string;
  part1Sub: string;
  part2Title: string;
  part2Sub: string;
  part2TotalBadge: (completed: number, total: number) => string;
  emptyCourses: string;
  quizMeta: (count: number) => string;
  dueDateLabel: string;
  alwaysAvailableLabel: string;
  meetAttendanceLabel: string;
  watchProgressLabel: string;
  attendedText: string;
  notAttendedText: string;
  completedAtLabel: string;
  btnReview: string;
  btnSignNow: string;
  btnTakeQuiz: string;
  btnJoinMeet: string;
  btnResume: string;
  btnStart: string;
  badgeMeetLive: string;
  badgeAlwaysVideo: string;

  // 플레이어 공통
  backBtn: string;
  loadingCourse: string;
  step1: string;
  step2: string;
  step3: string;
  videoWarnRate: string;
  videoWarnSkip: string;
  videoTabPausedTitle: string;
  videoTabPausedSub: string;
  videoResumeBtn: string;
  videoDoneMsg: string;
  videoRecordingMsg: string;
  videoIdleMsg: string;
  videoCurrentPos: string;
  videoMaxPos: string;
  videoMinRatio: (ratio: number) => string;
  videoContinueBtn: string;
  videoSavingBtn: string;
  videoSavedBtn: (time: string) => string;
  videoSaveBtn: string;
  videoPolicyNote: string;

  // 퀴즈 & 서명 & 안전게이트 & Meet
  quizTitle: string;
  quizSummary: (total: number, passPercent: number) => string;
  quizPassedBadge: (score: number, total: number) => string;
  quizLockedTitle: (minRatio: number) => string;
  quizLockedSub: (currentPercent: number) => string;
  quizSelectAllError: string;
  quizSubmitBtn: string;
  quizSubmittingBtn: string;
  quizRetryBtn: string;
  quizPassHeadingSigned: string;
  quizPassHeadingNextSign: string;
  quizFailHeading: string;
  quizScoreLine: (correct: number, total: number, percent: number, passPercent: number) => string;
  myChoiceLabel: string;
  correctAnswerLabel: string;
  explanationLabel: string;
  backToListBtn: string;
  signTitle: string;
  signSub: string;
  signDoneBadge: string;
  signLockedWithQuiz: string;
  signLockedVideoOnly: string;
  signDoneHeading: string;
  signCompletedAt: string;
  signPlaceholder: string;
  signClearBtn: string;
  signExpandBtn: string;
  signModalTitle: string;
  signModalApplyBtn: string;
  signModalCancelBtn: string;
  signAgreeText: (name: string) => string;
  signNeedStroke: string;
  signNeedAgree: string;
  signSubmitBtn: string;
  signSubmittingBtn: string;
  safetyNoticeTitle: string;
  safetyNoticeBody: string;
  safetyNoticeAgreeBtn: string;
  quizRemainingAttempts: (remaining: number, max: number) => string;
  quizRewatchNotice: string;
  quizRewatchBtn: string;
  meetStepLabel: string;
  meetBadgeText: string;
  meetAttendedBadge: string;
  meetRulesHeader: string;
  meetCheckRequiredErr: string;
  meetEntryLogPrefix: string;
  meetTitle: string;
  meetRules: string[];
  meetSafetyCheck: string;
  meetJoinBtn: string;
  meetJoinedHint: string;
  meetCompleteBtn: string;
  meetCompletedBadge: string;

  // 사용방법 페이지
  guidePageTitle: string;
  guidePageSub: string;
  guideBackBtn: string;
  guideSummaryTitle: string;
  guideRegularCardTitle: string;
  guideRegularCardDesc: string;
  guideAlwaysCardTitle: string;
  guideAlwaysCardDesc: string;
  guideClickZoomHint: string;
  guideTabRegular: string;
  guideTabAlways: string;
  guideMeetBannerTitle: string;
  guideMeetBannerSub: string;
  guideAndroidBtn: string;
  guideIosBtn: string;
  guideMeetChecklistTitle: string;
  guideMeetChecklist: string[];
  guideMobileMeetSteps: MobileMeetStepText[];
  guideSteps: GuideStepText[];
}

export const UI_TEXT: Record<QuizLang, LocalizedUiText> = {
  ko: {
    portalTitle: '(주)동우프론테크 사내교육포털',
    portalSub: 'Dongwoo Frontech Education Portal',
    guideBtn: '사용방법',
    homeBtn: '교육 홈',
    adminBtn: '관리자',
    employeeViewBtn: '직원 화면',
    logoutBtn: '로그아웃',
    liveBadge: '구글 시트 연동됨',
    liveBadgeShort: '연동',
    demoBadge: '체험 모드',
    demoBadgeShort: '체험',

    loginTitle: '(주)동우프론테크 사내교육포털',
    loginSub: '정기 안전보건교육 · 상시 법정의무교육 통합 로그인',
    loginDesc: '출퇴근 시 사용하는 본인 출퇴근번호 4자리를 입력해 주세요.',
    loginCodeError: '출퇴근번호 4자리를 모두 입력해 주세요.',
    loginRegularTitle: '정기 안전보건교육 일정',
    loginRegularLine: '매월 마지막 주 월요일 오후 4:00 ~ 5:00 (Google Meet)',
    loginNextDatePrefix: '다음 정기교육',
    loginDirectBadge: (id) => `지정 교육(${id}) 바로 입장 링크`,
    keypadClear: '초기화',
    loginSubmitting: '확인 중...',
    loginSubmitBtn: '사내교육포털 입장하기',
    loginDemoTitle: '현재 로컬 체험 모드로 실행 중입니다',
    loginDemoDesc: '테스트 번호 1234 (또는 5678, 0000)로 바로 체험해 보세요.',
    loginDemoLink: '구글 시트 연동 설정',
    loginGuideLink: '처음이신가요? 사진으로 보는 사용방법 보기',

    welcomeTitle: (name) => `${name}님, 안녕하세요!`,
    welcomeSub:
      '정기 안전보건교육(매월 마지막 주 월요일 16~17시)과 상시 법정의무교육 4과목을 이수해 주세요.',
    myProgressLabel: '나의 전체 이수 현황',
    completionRateLabel: '달성률',
    countUnit: '건',
    refreshBtn: '새로고침',
    regularBannerTitle: '정기 안전보건교육: 매월 마지막 주 월요일 16:00 ~ 17:00',
    regularBannerSub: (dateText) =>
      `다음 예정일: ${dateText} · Google Meet 비대면 실시간 화상교육 (카메라 ON 필수)`,
    part1Title: '정기 안전보건교육 (실시간 Google Meet)',
    part1Sub: '매월 마지막 주 월요일 오후 4:00~5:00 실시간 출석 후 퀴즈 · 서명 완료',
    part2Title: '상시 법정의무교육 (4과목 · 성희롱 1시간 단독)',
    part2Sub:
      '성희롱 예방 · 개인정보 보호 · 장애인 인식개선 · 괴롭힘 예방 — 편한 시간에 시청 후 과목별 퀴즈와 전자서명을 완료하세요.',
    part2TotalBadge: (c, t) => `상시교육 ${c} / ${t}과목 완료`,
    emptyCourses: '현재 등록된 활성 교육 과정이 없습니다.',
    quizMeta: (count) => `확인 퀴즈 ${count}문항 (70점 통과)`,
    dueDateLabel: '교육일',
    alwaysAvailableLabel: '상시 수강 가능',
    meetAttendanceLabel: '실시간 화상교육 참석',
    watchProgressLabel: '영상 시청 진도율',
    attendedText: '참석완료',
    notAttendedText: '미참석',
    completedAtLabel: '이수 완료',
    btnReview: '이수 내역 확인',
    btnSignNow: '전자서명하고 최종 완료하기',
    btnTakeQuiz: '확인 퀴즈 풀기',
    btnJoinMeet: 'Google Meet 입장 · 퀴즈 · 서명',
    btnResume: '이어서 시청하기',
    btnStart: '교육 시작하기',
    badgeMeetLive: 'Google Meet 실시간',
    badgeAlwaysVideo: '상시 YouTube 교육',

    backBtn: '교육 목록으로',
    loadingCourse: '교육 영상과 퀴즈를 불러오는 중입니다...',
    step1: '영상 시청',
    step2: '확인 퀴즈',
    step3: '전자서명',
    videoWarnRate: '교육 영상은 1배속(정상 속도)으로만 시청할 수 있습니다.',
    videoWarnSkip: '아직 시청하지 않은 구간으로 건너뛸 수 없습니다.',
    videoTabPausedTitle: '다른 화면으로 이동하여 재생이 일시정지되었습니다',
    videoTabPausedSub: '아래 버튼을 눌러 이어서 시청해 주세요.',
    videoResumeBtn: '계속 시청하기',
    videoDoneMsg: '영상 시청 기준을 충족했습니다 (퀴즈 응시 가능)',
    videoRecordingMsg: '시청 시간 기록 중...',
    videoIdleMsg: '영상을 재생하면 시청 시간이 자동 기록됩니다',
    videoCurrentPos: '현재 위치',
    videoMaxPos: '최대 도달',
    videoMinRatio: (r) => `이수 기준 ${r}% 이상`,
    videoContinueBtn: '이어보기',
    videoSavingBtn: '저장 중...',
    videoSavedBtn: (time) => `저장됨 (${time})`,
    videoSaveBtn: '진도 저장',
    videoPolicyNote:
      '미시청 구간 빨리감기 및 배속 재생이 제한되며, 다른 탭으로 이동하면 영상이 자동 일시정지됩니다.',

    quizTitle: '이수 확인 퀴즈',
    quizSummary: (total, pass) => `총 ${total}문항 · ${pass}% 이상 정답 시 통과`,
    quizPassedBadge: (s, t) => `퀴즈 통과 (${s}/${t})`,
    quizLockedTitle: (r) => `영상을 ${r}% 이상 시청하면 퀴즈가 열립니다`,
    quizLockedSub: (c) => `현재 시청 진도율: ${c}%`,
    quizSelectAllError: '모든 문항의 정답을 선택해 주세요.',
    quizSubmitBtn: '퀴즈 제출하기',
    quizSubmittingBtn: '채점 및 이수 기록 저장 중...',
    quizRetryBtn: '퀴즈 다시 풀기',
    quizPassHeadingSigned: '축하합니다! 교육 이수가 완료되었습니다.',
    quizPassHeadingNextSign: '퀴즈를 통과했습니다! 아래 전자서명을 완료해 주세요.',
    quizFailHeading: '아쉽습니다. 통과 기준에 미달하여 다시 풀어주세요.',
    quizScoreLine: (c, t, p, pass) => `점수: ${c} / ${t}문항 (${p}% · 통과 기준 ${pass}%)`,
    myChoiceLabel: '내 선택',
    correctAnswerLabel: '정답',
    explanationLabel: '해설',
    backToListBtn: '교육 목록으로 돌아가기',
    signTitle: '참석 확인 전자서명',
    signSub: '교육 이수 증빙을 위해 본인 자필 서명을 입력해 주세요.',
    signDoneBadge: '최종 이수 완료',
    signLockedWithQuiz: '영상 시청(또는 화상교육 참석)과 퀴즈를 통과하면 서명란이 열립니다',
    signLockedVideoOnly: '영상 시청을 완료하면 서명란이 열립니다',
    signDoneHeading: '교육 이수 및 본인 서명이 완료되었습니다!',
    signCompletedAt: '최종 이수 일시',
    signPlaceholder: '여기에 손가락 또는 마우스로 서명해 주세요',
    signClearBtn: '지우기',
    signExpandBtn: '화면 고정·크게 서명',
    signModalTitle: '화면 고정 서명 (스크롤 잠금)',
    signModalApplyBtn: '서명 적용하기',
    signModalCancelBtn: '닫기',
    signAgreeText: (name) =>
      `본인(${name})은 본 사내 법정교육을 직접 이수하고 확인 평가를 완료하였으며, 교육 내용을 현장에서 준수할 것을 확인합니다.`,
    signNeedStroke: '서명란에 본인 서명을 입력해 주세요.',
    signNeedAgree: '교육 이수 확인 동의에 체크해 주세요.',
    signSubmitBtn: '서명 제출하고 최종 이수 완료',
    signSubmittingBtn: '전자서명 및 최종 이수 기록 저장 중...',
    safetyNoticeTitle: '작업 중 · 운전 중 수강 금지 안내',
    safetyNoticeBody:
      '안전 규정에 따라 작업 중이거나 차량·지게차 운전 중에는 절대 영상을 시청할 수 없습니다. 안전한 휴게 공간이나 지정 장소에서 수강하실 것을 확인해 주세요.',
    safetyNoticeAgreeBtn: '안전한 장소임을 확인하고 영상 시청 시작',
    quizRemainingAttempts: (rem, max) => `남은 재응시 기회: ${rem}회 (최대 ${max}회, 초과 시 재수강)`,
    quizRewatchNotice:
      '평가 3회 연속 미달로 규정에 따라 영상을 처음부터 90% 이상 재수강한 뒤 다시 응시해야 합니다.',
    quizRewatchBtn: '영상 처음부터 다시 시청하기',
    meetStepLabel: '실시간 화상교육',
    meetBadgeText: 'Google Meet LIVE · 법정 비대면 실시간 교육',
    meetAttendedBadge: '참석 확인됨',
    meetRulesHeader: '비대면 실시간 교육 수료 인정 필수 수칙 (카메라 ON · 이동/작업 중 금지)',
    meetCheckRequiredErr: '먼저 안전한 장소 · 카메라 ON 참여 확인에 체크해 주세요.',
    meetEntryLogPrefix: '입장 기록',
    meetTitle: 'Google Meet 비대면 실시간 화상교육',
    meetRules: [
      '작업 중·운전 중·이동 중에는 절대 접속할 수 없습니다. 안전한 장소에서 참여하세요.',
      '교육 시작부터 종료까지 반드시 카메라를 켜서 얼굴이 보이도록 유지해 주세요.',
      '강사가 화면 공유로 송출하는 시청각 자료와 현장 설명·질의응답을 끝까지 시청하세요.',
      '실시간 교육이 종료되면 이 화면으로 돌아와 [참석 완료] 버튼을 누른 뒤 퀴즈와 전자서명을 완료하세요.',
    ],
    meetSafetyCheck: '안전한 장소에서 카메라를 켜고 실시간 화상교육에 성실히 참여할 것을 확인합니다.',
    meetJoinBtn: 'Google Meet 화상교육 입장하기',
    meetJoinedHint: 'Google Meet 화상교육이 끝난 뒤 아래 버튼을 누르면 확인 퀴즈와 전자서명이 열립니다.',
    meetCompleteBtn: '화상교육 참석 완료 → 퀴즈 · 서명 진행하기',
    meetCompletedBadge: '실시간 화상교육 참석 확인 완료 (아래 퀴즈 및 서명 진행 가능)',

    guidePageTitle: '사내교육포털 사용방법 안내',
    guidePageSub: '실제 화면 사진으로 1분 만에 따라 하는 로그인 · 교육 수강 · 퀴즈 · 전자서명 가이드',
    guideBackBtn: '교육포털로 돌아가기',
    guideSummaryTitle: '(주)동우프론테크 2가지 교육 파트 안내',
    guideRegularCardTitle: '① 정기 안전보건교육 (매월 마지막 주 월요일 16:00~17:00)',
    guideRegularCardDesc:
      '카메라를 켜고 Google Meet 실시간 화상교육에 참여한 뒤, 포털로 돌아와 참석 확인 · 퀴즈 · 전자서명을 완료합니다.',
    guideAlwaysCardTitle: '② 상시 법정의무교육 (4과목 · 성희롱 1시간 단독)',
    guideAlwaysCardDesc:
      '성희롱 예방 · 개인정보 보호 · 장애인 인식개선 · 괴롭힘 예방 영상을 편한 시간에 시청하고 과목별 퀴즈와 전자서명을 제출합니다.',
    guideClickZoomHint: '사진을 누르면 크게 볼 수 있습니다',
    guideTabRegular: '정기 안전교육 (모바일 Google Meet)',
    guideTabAlways: '상시 법정의무교육 (4과목 영상)',
    guideMeetBannerTitle: '스마트폰으로 정기 안전보건교육 참여하기 (매월 마지막 주 월요일 16:00~17:00)',
    guideMeetBannerSub:
      'Google Meet 앱 설치부터 카메라 켜고 입장, 교육 후 퀴즈·전자서명까지 모바일 기준 순서대로 따라 하세요.',
    guideAndroidBtn: '안드로이드 (Play 스토어) 설치',
    guideIosBtn: '아이폰 (App Store) 설치',
    guideMeetChecklistTitle: '교육 시작 5분 전 필수 체크사항',
    guideMeetChecklist: [
      '배터리 30% 이상 충전 또는 충전기 연결 · 와이파이(Wi-Fi) 연결 권장',
      '작업 중·운전 중 절대 참여 금지 (휴게실 등 안전한 장소에서 착석)',
      '카메라 ON (얼굴 보이게 유지) · 마이크는 질문할 때만 켜기',
    ],
    guideMobileMeetSteps: [
      {
        step: 1,
        badge: '사전 준비 (최초 1회)',
        title: '스마트폰에 Google Meet 앱 설치하기',
        desc: '교육 시작 전에 미리 스마트폰 앱스토어에서 공식 「Google Meet」 앱을 무료로 설치합니다. 아래 버튼을 누르면 바로 설치 화면으로 이동합니다.',
        tips: [
          '안드로이드(갤럭시 등): Play 스토어 → "Google Meet" 검색 → [설치] 터치',
          '아이폰(iPhone): App Store → "Google Meet" 검색 → [받기] 터치',
          '초록·노랑·파랑·빨강 4색 카메라 모양 아이콘이 Google 공식 앱입니다.',
        ],
        hasStoreLinks: true,
        mockupLines: ['Play 스토어 / App Store', 'Google Meet (Google LLC)', '[ 설치 / 받기 ]'],
      },
      {
        step: 2,
        badge: '사전 준비 (최초 1회)',
        title: 'Google Meet 앱 열기 → 구글 로그인 및 카메라·마이크 허용',
        desc: '설치된 Google Meet 앱을 처음 한 번 열어 본인 구글 계정으로 로그인합니다. 권한 요청 팝업이 뜨면 반드시 [허용]을 눌러 주세요.',
        tips: [
          '안드로이드 폰은 이미 로그인된 구글 계정이 자동으로 연결됩니다.',
          '"카메라 액세스 허용"과 "오디오 녹음(마이크) 허용"을 꼭 허용해야 출석 확인이 가능합니다.',
          '실수로 거부했다면 스마트폰 [설정 → 앱 → Meet → 권한]에서 카메라·마이크를 켜 주세요.',
        ],
        mockupLines: ['Google Meet 권한 요청', '카메라 사용 허용 → [ 허용 ]', '마이크 사용 허용 → [ 허용 ]'],
      },
      {
        step: 3,
        badge: '교육 당일 15:55',
        title: '사내교육포털 접속 → 출퇴근번호 4자리 로그인',
        desc: '매월 마지막 주 월요일 오후 3시 55분(5분 전)에 카카오톡·문자로 받은 사내교육포털 링크를 열고 본인 출퇴근번호 4자리로 로그인합니다.',
        tips: [
          '상단 언어 버튼(한국어 · 中文 · বাংলা)으로 편한 언어를 먼저 선택할 수 있습니다.',
          '로그인 후 상단 [정기 안전보건교육 (Google Meet)] 카드의 입장 버튼을 누르세요.',
        ],
        mockupLines: ['(주)동우프론테크 사내교육포털', '출퇴근번호 4자리 입력 (••••)', '[ 정기 안전보건교육 입장 ]'],
      },
      {
        step: 4,
        badge: '화상교육 입장',
        title: '안전 확인 체크 → [Google Meet 입장] → 카메라 ON 참여',
        desc: '안전 장소·카메라 ON 확인에 체크한 뒤 파란색 [Google Meet 화상교육 입장하기] 버튼을 누르면 설치해 둔 Meet 앱이 자동으로 열립니다.',
        tips: [
          'Meet 대기 화면에서 [카메라 아이콘]은 켜고(ON), [마이크 아이콘]은 끄고(OFF) [참여하기]를 누르세요.',
          '"참여 요청" 버튼이 보이면 누른 뒤 강사가 수락할 때까지 2~3초만 기다려 주세요.',
        ],
        mockupLines: ['☑ 안전한 장소 · 카메라 ON 확인', '▶ Google Meet 화상교육 입장하기', '카메라 ON · 마이크 OFF → [ 참여하기 ]'],
      },
      {
        step: 5,
        badge: '16:00 ~ 17:00',
        title: '실시간 안전교육 시청 & 질의응답 참여',
        desc: '강사가 화면 공유로 보여주는 안전교육 영상과 현장 설명을 끝까지 시청합니다. 스마트폰을 가로로 돌리면 영상이 더 크게 보입니다.',
        tips: [
          '시작·종료 출석 확인 시 본인 얼굴이 보이도록 카메라를 켜 두어야 법정 교육으로 인정됩니다.',
          '소리가 작거나 안 들리면 스마트폰 옆면 볼륨 버튼과 화면 상단 스피커 아이콘을 확인하세요.',
        ],
        mockupLines: ['● LIVE 16:00 ~ 17:00 (1시간)', '강사 화면 공유 영상 시청 중', '얼굴 노출(카메라 ON) 유지'],
      },
      {
        step: 6,
        badge: '교육 종료 직후',
        title: '포털로 돌아와 [참석 완료] → 퀴즈 · 본인 전자서명 제출',
        desc: 'Meet 빨간색 통화 종료 버튼을 누르고, 아까 열어 둔 사내교육포털 화면으로 돌아와 [화상교육 참석 완료] 버튼을 누릅니다.',
        tips: [
          '버튼을 누르면 바로 2단계 [다국어 확인 퀴즈(70점 통과)]와 3단계 [본인 전자서명]이 열립니다.',
          '모바일 서명 시 [화면 고정·크게 서명] 버튼을 누르면 화면이 움직이지 않아 손가락으로 편하게 서명할 수 있습니다.',
        ],
        mockupLines: ['1. [ 화상교육 참석 완료 ] 터치', '2. 확인 퀴즈 3문항 풀기 (70점+)', '3. 자필 전자서명 → 최종 이수완료!'],
      },
    ],
    guideSteps: [
      {
        step: 1,
        title: '언어 선택 및 출퇴근번호 4자리 로그인',
        desc: '상단에서 편한 언어(한국어 · 中文 · বাংলা)를 고른 뒤, 매일 출퇴근 시 사용하는 본인 출퇴근번호 4자리를 입력하고 입장합니다.',
        tips: [
          '앞자리가 0으로 시작하는 번호(예: 0123)도 그대로 4자리 입력합니다.',
          '상단 언어 버튼을 누르면 포털 전체 화면과 퀴즈·서명 안내가 선택한 언어로 바뀝니다.',
        ],
        imageFile: 'guide/step1-login.png',
      },
      {
        step: 2,
        title: '정기 안전교육 · 상시 법정의무교육 선택',
        desc: '로그인하면 상단에 [정기 안전보건교육(Google Meet)]과 하단에 [상시 법정의무교육 4과목]이 나뉘어 보입니다. 수강할 과목의 시작 버튼을 누르세요.',
        tips: [
          '상시교육 4과목(성희롱·개인정보·장애인인식개선·괴롭힘)은 합쳐서 약 1시간 분량이며, 원하는 순서대로 나누어 들을 수 있습니다.',
          '중간에 닫아도 10초마다 시청 진도가 자동 저장되어 나중에 이어볼 수 있습니다.',
        ],
        imageFile: 'guide/step2-courses.png',
      },
      {
        step: 3,
        title: '안전 확인 후 영상 시청 (또는 Google Meet 입장)',
        desc: '작업 중·운전 중 수강 금지 안내를 확인한 뒤 영상을 시청합니다. 정기교육은 Google Meet에 카메라를 켜고 입장한 뒤 종료 시 [참석 완료]를 누릅니다.',
        tips: [
          '상시교육 영상은 1배속 고정 및 미시청 구간 빨리감기가 차단되며, 다른 앱/탭으로 이동하면 자동 일시정지됩니다.',
          '90% 이상 시청을 완료하면 자동으로 2단계 확인 퀴즈가 열립니다.',
        ],
        imageFile: 'guide/step3-player.png',
      },
      {
        step: 4,
        title: '과목별 이수 확인 퀴즈 풀기 (70점 이상 통과)',
        desc: '교육 내용을 확인하는 객관식 3문항 퀴즈를 풉니다. 선택한 언어(한국어 · 中文 · বাংলা)로 문제와 해설이 표시됩니다.',
        tips: [
          '3문항 중 70% 이상(3문항 중 3문항 또는 기준 점수 이상) 정답 시 통과합니다.',
          '오답이 있어도 최대 3회까지 재응시할 수 있으며, 통과 즉시 아래 전자서명란이 열립니다.',
        ],
        imageFile: 'guide/step4-quiz.png',
      },
      {
        step: 5,
        title: '본인 자필 전자서명 제출 → 최종 이수완료',
        desc: '손가락이나 마우스로 본인 서명을 입력하고 확인 동의에 체크한 뒤 제출하면 최종 이수완료가 기록됩니다.',
        tips: [
          '스마트폰에서 화면이 흔들릴 때는 [화면 고정·크게 서명] 버튼을 누르면 스크롤이 잠긴 큰 패드에서 편하게 서명할 수 있습니다.',
          '모든 이수 기록은 회사 구글 시트에 실시간 저장되어 별도로 보고하지 않으셔도 됩니다.',
        ],
        imageFile: 'guide/step5-sign.png',
      },
    ],
  },

  zh: {
    portalTitle: '(株)东宇普朗科技 社内教育门户',
    portalSub: 'Dongwoo Frontech Education Portal',
    guideBtn: '使用指南',
    homeBtn: '教育首页',
    adminBtn: '管理员',
    employeeViewBtn: '员工页面',
    logoutBtn: '退出登录',
    liveBadge: '已连接谷歌表格',
    liveBadgeShort: '已连接',
    demoBadge: '体验模式',
    demoBadgeShort: '体验',

    loginTitle: '(株)东宇普朗科技 社内教育门户',
    loginSub: '定期安全保健教育 · 常设法定义务教育 统一登录',
    loginDesc: '请输入您每天上下班打卡使用的 4 位考勤编号。',
    loginCodeError: '请输入完整的 4 位考勤编号。',
    loginRegularTitle: '定期安全保健教育日程',
    loginRegularLine: '每月最后一个周一 16:00 ~ 17:00 (Google Meet)',
    loginNextDatePrefix: '下次定期培训',
    loginDirectBadge: (id) => `指定课程 (${id}) 直达链接`,
    keypadClear: '清除',
    loginSubmitting: '验证中...',
    loginSubmitBtn: '进入社内教育门户',
    loginDemoTitle: '当前为本地体验模式',
    loginDemoDesc: '可使用测试编号 1234（或 5678、0000）立即体验。',
    loginDemoLink: '谷歌表格连接设置',
    loginGuideLink: '第一次使用？点击查看图文操作指南',

    welcomeTitle: (name) => `${name}，您好！`,
    welcomeSub: '请完成定期安全保健教育（每月最后一个周一 16~17点）以及 4 门常设法定义务教育。',
    myProgressLabel: '我的总体完成进度',
    completionRateLabel: '完成率',
    countUnit: '门',
    refreshBtn: '刷新',
    regularBannerTitle: '定期安全保健教育：每月最后一个周一 16:00 ~ 17:00',
    regularBannerSub: (dateText) =>
      `下次培训时间：${dateText} · Google Meet 实时视频教育（必须开启摄像头）`,
    part1Title: '定期安全保健教育（Google Meet 实时视频）',
    part1Sub: '每月最后一个周一 16:00~17:00 实时出席后完成测验与电子签名',
    part2Title: '常设法定义务教育（4门课程 · 性骚扰1小时完整版）',
    part2Sub:
      '性骚扰预防 · 个人信息保护 · 残疾人意识改善 · 职场霸凌预防 — 可在空闲时间观看视频，并完成每门课程的测验与本人签名。',
    part2TotalBadge: (c, t) => `常设教育已完成 ${c} / ${t} 门`,
    emptyCourses: '当前暂无已发布的课程。',
    quizMeta: (count) => `确认测验 ${count} 题（70分通过）`,
    dueDateLabel: '培训日期',
    alwaysAvailableLabel: '随时可学',
    meetAttendanceLabel: '实时视频教育出席',
    watchProgressLabel: '视频观看进度',
    attendedText: '已出席',
    notAttendedText: '未出席',
    completedAtLabel: '完成时间',
    btnReview: '查看完成记录',
    btnSignNow: '前往电子签名完成结业',
    btnTakeQuiz: '开始确认测验',
    btnJoinMeet: '进入 Google Meet · 测验 · 签名',
    btnResume: '继续观看视频',
    btnStart: '开始学习',
    badgeMeetLive: 'Google Meet 实时',
    badgeAlwaysVideo: '常设 YouTube 课程',

    backBtn: '返回课程列表',
    loadingCourse: '正在加载课程视频与测验...',
    step1: '观看视频',
    step2: '确认测验',
    step3: '电子签名',
    videoWarnRate: '教育视频仅限以 1.0 倍正常速度观看。',
    videoWarnSkip: '无法快进跳过尚未观看的视频内容。',
    videoTabPausedTitle: '您已切换至其他页面，视频已自动暂停',
    videoTabPausedSub: '请点击下方按钮继续观看。',
    videoResumeBtn: '继续观看',
    videoDoneMsg: '已达到视频观看标准（已解锁确认测验）',
    videoRecordingMsg: '正在记录观看时长...',
    videoIdleMsg: '播放视频后将自动记录观看进度',
    videoCurrentPos: '当前位置',
    videoMaxPos: '最远进度',
    videoMinRatio: (r) => `结业标准 ${r}% 以上`,
    videoContinueBtn: '继续播放',
    videoSavingBtn: '保存中...',
    videoSavedBtn: (time) => `已保存 (${time})`,
    videoSaveBtn: '保存进度',
    videoPolicyNote: '未观看区间禁止快进和倍速播放，切换至其他页面时视频将自动暂停。',

    quizTitle: '结业确认测验',
    quizSummary: (total, pass) => `共 ${total} 题 · 正确率达到 ${pass}% 及以上即为通过`,
    quizPassedBadge: (s, t) => `测验通过 (${s}/${t})`,
    quizLockedTitle: (r) => `视频观看进度达到 ${r}% 以上后将自动解锁测验`,
    quizLockedSub: (c) => `当前观看进度：${c}%`,
    quizSelectAllError: '请选择所有题目的答案。',
    quizSubmitBtn: '提交测验答案',
    quizSubmittingBtn: '正在评分并保存记录...',
    quizRetryBtn: '重新答题',
    quizPassHeadingSigned: '恭喜！您已完成本门课程。',
    quizPassHeadingNextSign: '测验已通过！请在下方完成本人电子签名。',
    quizFailHeading: '未达到通过标准，请查看解析后重新答题。',
    quizScoreLine: (c, t, p, pass) => `得分：${c} / ${t} 题（${p}% · 通过标准 ${pass}%）`,
    myChoiceLabel: '我的选择',
    correctAnswerLabel: '正确答案',
    explanationLabel: '解析',
    backToListBtn: '返回课程列表',
    signTitle: '本人出席确认电子签名',
    signSub: '为了完成课程结业证明，请在下方手写本人签名。',
    signDoneBadge: '已完成结业',
    signLockedWithQuiz: '完成视频观看（或实时培训出席）并通过测验后即可解锁签名栏',
    signLockedVideoOnly: '完成视频观看后即可解锁签名栏',
    signDoneHeading: '课程结业与本人签名已完成！',
    signCompletedAt: '结业完成时间',
    signPlaceholder: '请在此处使用手指或鼠标手写签名',
    signClearBtn: '清除',
    signExpandBtn: '全屏锁定签名',
    signModalTitle: '全屏锁定签名（防止页面滑动）',
    signModalApplyBtn: '应用签名',
    signModalCancelBtn: '关闭',
    signAgreeText: (name) =>
      `本人（${name}）确认已亲自完成本次社内法定教育和确认测验，并将在工作现场严格遵守相关规定。`,
    signNeedStroke: '请在签名区输入本人签名。',
    signNeedAgree: '请勾选课程结业确认同意项。',
    signSubmitBtn: '提交签名并完成结业',
    signSubmittingBtn: '正在保存签名与结业记录...',
    safetyNoticeTitle: '禁止在作业中或驾驶中观看视频',
    safetyNoticeBody:
      '根据安全管理规定，严禁在作业期间或驾驶车辆、叉车时观看教育视频。请确认您目前处于安全的休息空间或指定场所。',
    safetyNoticeAgreeBtn: '确认处于安全场所并开始观看',
    quizRemainingAttempts: (rem, max) => `剩余补考机会：${rem} 次（最多 ${max} 次，超过需重看视频）`,
    quizRewatchNotice: '连续 3 次未通过测验，需重新观看视频 90% 以上后方可再次参加测验。',
    quizRewatchBtn: '重新观看教育视频',
    meetStepLabel: '实时视频教育',
    meetBadgeText: 'Google Meet LIVE · 法定线上实时教育',
    meetAttendedBadge: '已确认出席',
    meetRulesHeader: '线上实时教育结业必备守则（必须开启摄像头 · 禁止作业/移动中参加）',
    meetCheckRequiredErr: '请先勾选确认安全场所及开启摄像头参加。',
    meetEntryLogPrefix: '进入记录',
    meetTitle: 'Google Meet 线上实时安全教育',
    meetRules: [
      '严禁在作业、驾驶或移动途中参加，请在安全场所接入。',
      '培训全程请务必开启摄像头，确保本人面部清晰可见。',
      '请全程观看讲师屏幕共享的教学视频、现场说明并参与实时问答。',
      '实时培训结束后，请返回本页面点击“已完成出席”，随后完成中文测验与电子签名。',
    ],
    meetSafetyCheck: '本人确认在安全场所开启摄像头并认真参加本次线上实时安全教育。',
    meetJoinBtn: '进入 Google Meet 实时培训',
    meetJoinedHint: 'Google Meet 培训结束后，点击下方按钮即可解锁测验和电子签名。',
    meetCompleteBtn: '已完成实时培训 → 进入测验与签名',
    meetCompletedBadge: '已确认参加实时视频教育（请在下方完成测验与签名）',

    guidePageTitle: '社内教育门户使用指南',
    guidePageSub: '通过真实界面截图，1 分钟快速了解登录 · 观看课程 · 测验 · 电子签名流程',
    guideBackBtn: '返回教育门户',
    guideSummaryTitle: '(株)东宇普朗科技 两大教育板块说明',
    guideRegularCardTitle: '① 定期安全保健教育（每月最后一个周一 16:00~17:00）',
    guideRegularCardDesc:
      '开启摄像头参加 Google Meet 实时安全培训，结束后返回门户点击确认出席并完成测验与签名。',
    guideAlwaysCardTitle: '② 常设法定义务教育（4门课程 · 性骚扰1小时完整版）',
    guideAlwaysCardDesc:
      '性骚扰预防 · 个人信息保护 · 残疾人意识改善 · 职场霸凌预防，可在方便时间观看视频并完成测验与签名。',
    guideClickZoomHint: '点击图片可放大查看',
    guideTabRegular: '定期安全教育（手机 Google Meet）',
    guideTabAlways: '常设法定义务教育（4门视频）',
    guideMeetBannerTitle: '使用手机参加定期安全保健教育（每月最后一个周一 16:00~17:00）',
    guideMeetBannerSub:
      '从安装 Google Meet 应用、开启摄像头入会，到培训后完成中文测验和电子签名，请按以下 6 步操作。',
    guideAndroidBtn: '安卓 (Play 商店) 安装',
    guideIosBtn: '苹果 (App Store) 安装',
    guideMeetChecklistTitle: '培训开始前 5 分钟必查事项',
    guideMeetChecklist: [
      '请确保手机电量在 30% 以上或连接充电器，建议连接 Wi-Fi',
      '严禁在作业中或驾驶中参加（请在休息室等安全场所坐好）',
      '全程开启摄像头（确保面部可见）· 仅在提问时开启麦克风',
    ],
    guideMobileMeetSteps: [
      {
        step: 1,
        badge: '事前准备（仅需1次）',
        title: '在手机上安装 Google Meet 应用',
        desc: '请在培训开始前，前往手机应用商店免费下载官方「Google Meet」应用。点击下方按钮可直接跳转安装页面。',
        tips: [
          '安卓手机（三星等）：打开 Play 商店 → 搜索 "Google Meet" → 点击【安装】',
          '苹果手机（iPhone）：打开 App Store → 搜索 "Google Meet" → 点击【获取】',
          '请认准绿/黄/蓝/红四色摄像机图标的 Google 官方应用。',
        ],
        hasStoreLinks: true,
        mockupLines: ['Play 商店 / App Store', 'Google Meet (Google LLC)', '[ 安装 / 获取 ]'],
      },
      {
        step: 2,
        badge: '事前准备（仅需1次）',
        title: '打开 Meet 应用 → 登录谷歌账号并允许相机/麦克风权限',
        desc: '首次打开安装好的 Google Meet 应用并使用谷歌账号登录。弹出权限提示时，请务必点击【允许】。',
        tips: [
          '安卓手机通常会自动关联已登录的谷歌账号。',
          '必须允许“相机权限”和“麦克风权限”，否则无法显示面部，影响考勤认定。',
          '如误点拒绝，请在手机【设置 → 应用 → Meet → 权限】中重新开启相机和麦克风。',
        ],
        mockupLines: ['Google Meet 权限请求', '允许使用相机 → [ 允许 ]', '允许使用麦克风 → [ 允许 ]'],
      },
      {
        step: 3,
        badge: '培训当天 15:55',
        title: '打开社内教育门户 → 输入 4 位考勤编号登录',
        desc: '每月最后一个周一 15:55（提前 5 分钟）打开公司发送的门户链接，输入本人 4 位考勤编号登录。',
        tips: [
          '可在顶部先切换为【中文】，整个界面都会显示为中文。',
          '登录后点击上方【定期安全保健教育 (Google Meet)】卡片进入。',
        ],
        mockupLines: ['(株)东宇普朗科技 社内教育门户', '输入 4 位考勤编号 (••••)', '[ 进入定期安全保健教育 ]'],
      },
      {
        step: 4,
        badge: '进入视频会议',
        title: '勾选安全确认 → 点击【进入 Google Meet】→ 开摄像头加入',
        desc: '勾选确认安全场所及开启摄像头后，点击蓝色【进入 Google Meet 实时培训】按钮，手机将自动拉起 Meet 应用。',
        tips: [
          '在入会前画面中：保持【摄像头开启 ON】、【麦克风关闭 OFF】，然后点击【加入】。',
          '若显示“请求加入”，点击后等待讲师批准 2~3 秒即可进入。',
        ],
        mockupLines: ['☑ 确认安全场所并开启摄像头', '▶ 进入 Google Meet 实时培训', '摄像头 ON · 麦克风 OFF → [ 加入 ]'],
      },
      {
        step: 5,
        badge: '16:00 ~ 17:00',
        title: '观看实时安全教育与屏幕共享视频',
        desc: '全程观看讲师屏幕共享的安全教学视频和现场说明。将手机横屏放置可以更清晰地查看视频画面。',
        tips: [
          '培训开始和结束核对考勤时必须保持摄像头开启并露出面部，才算符合法定教育标准。',
          '如果听不到声音，请检查手机侧边音量键及画面顶部的扬声器图标是否打开。',
        ],
        mockupLines: ['● LIVE 16:00 ~ 17:00 (1小时)', '正在观看讲师共享视频', '保持摄像头开启 (露出面部)'],
      },
      {
        step: 6,
        badge: '培训结束后',
        title: '返回门户点击【已完成实时培训】→ 完成中文测验与电子签名',
        desc: '点击 Meet 红色挂断按钮离开会议后，切回刚才打开的社内教育门户页面，点击【已完成实时培训】按钮。',
        tips: [
          '点击后将立即解锁第 2 步【中文确认测验（70分通过）】和第 3 步【本人电子签名】。',
          '手机签名时建议点击【全屏锁定签名】，可防止页面滑动，手写签名更顺畅。',
        ],
        mockupLines: ['1. 点击 [ 已完成实时培训 ]', '2. 完成 3 道中文测验 (70分+)', '3. 手写电子签名 → 完成结业！'],
      },
    ],
    guideSteps: [
      {
        step: 1,
        title: '选择语言并使用 4 位考勤编号登录',
        desc: '在页面顶部选择熟悉语言（한국어 · 中文 · বাংলা），输入每天打卡用的 4 位考勤编号后点击进入。',
        tips: [
          '以 0 开头的编号（如 0123）也请完整输入 4 位数字。',
          '切换顶部语言按钮后，整个门户界面、测验题目和签名提示都会同步切换为中文。',
        ],
        imageFile: 'guide/step1-login.png',
      },
      {
        step: 2,
        title: '选择定期安全教育或常设法定义务教育',
        desc: '登录后页面分为上方的【定期安全保健教育】和下方的【常设法定义务教育 4 门课程】，点击对应课程按钮开始学习。',
        tips: [
          '4 门常设教育总时长约 1 小时，可按任意顺序分次观看。',
          '系统每 10 秒自动保存进度，中途关闭后下次可继续从断点观看。',
        ],
        imageFile: 'guide/step2-courses.png',
      },
      {
        step: 3,
        title: '确认安全提示后观看视频（或进入 Google Meet）',
        desc: '确认未在作业或驾驶状态后开始播放视频；定期安全教育请开启摄像头进入 Google Meet，结束后点击【已完成实时培训】。',
        tips: [
          '常设视频限制 1 倍速播放且禁止快进，切换页面时会自动暂停。',
          '视频观看进度达到 90% 以上后，下方第 2 步确认测验会自动解锁。',
        ],
        imageFile: 'guide/step3-player.png',
      },
      {
        step: 4,
        title: '完成每门课程的中文确认测验（70 分以上通过）',
        desc: '回答 3 道选择题确认已掌握课程内容，题目与答案解析均支持中文显示。',
        tips: [
          '正确率达到 70% 及以上即为通过，最多可作答 3 次。',
          '通过测验后，下方第 3 步本人电子签名栏会自动解锁。',
        ],
        imageFile: 'guide/step4-quiz.png',
      },
      {
        step: 5,
        title: '手写本人电子签名并提交 → 最终结业',
        desc: '使用手指或鼠标手写签名，勾选确认同意项后点击提交，系统会自动记录为“已完成”。',
        tips: [
          '在手机上签名时，点击【全屏锁定签名】可防止页面上下滚动，签名更轻松。',
          '完成记录会自动同步至公司谷歌表格，无需额外口头汇报。',
        ],
        imageFile: 'guide/step5-sign.png',
      },
    ],
  },

  bn: {
    portalTitle: 'Dongwoo Frontech প্রশিক্ষণ পোর্টাল',
    portalSub: '(주)동우프론테크 사내교육포털',
    guideBtn: 'ব্যবহারের নিয়ম',
    homeBtn: 'হোম',
    adminBtn: 'অ্যাডমিন',
    employeeViewBtn: 'কর্মী পেজ',
    logoutBtn: 'লগআউট',
    liveBadge: 'Google Sheet যুক্ত',
    liveBadgeShort: 'যুক্ত',
    demoBadge: 'ডেমো মোড',
    demoBadgeShort: 'ডেমো',

    loginTitle: 'Dongwoo Frontech প্রশিক্ষণ পোর্টাল',
    loginSub: 'নিয়মিত নিরাপত্তা শিক্ষা ও বাধ্যতামূলক প্রশিক্ষণ লগইন',
    loginDesc: 'প্রতিদিনের হাজিরার ৪ সংখ্যার নম্বর (출퇴근번호) লিখুন।',
    loginCodeError: 'অনুগ্রহ করে ৪ সংখ্যার হাজিরা নম্বর পুরোপুরি লিখুন।',
    loginRegularTitle: 'নিয়মিত নিরাপত্তা প্রশিক্ষণের সময়সূচি',
    loginRegularLine: 'প্রতি মাসের শেষ সোমবার বিকাল ৪:০০ ~ ৫:০০ (Google Meet)',
    loginNextDatePrefix: 'পরবর্তী ক্লাস',
    loginDirectBadge: (id) => `নির্দিষ্ট কোর্স (${id}) সরাসরি লিংক`,
    keypadClear: 'মুছুন',
    loginSubmitting: 'যাচাই হচ্ছে...',
    loginSubmitBtn: 'প্রশিক্ষণ পোর্টালে প্রবেশ করুন',
    loginDemoTitle: 'বর্তমানে ডেমো মোডে চলছে',
    loginDemoDesc: 'টেস্ট নম্বর 1234 (অথবা 5678, 0000) দিয়ে পরীক্ষা করুন।',
    loginDemoLink: 'Google Sheet সেটিংস',
    loginGuideLink: 'প্রথমবার ব্যবহার করছেন? ছবিসহ ব্যবহারের নিয়ম দেখুন',

    welcomeTitle: (name) => `${name}, স্বাগতম!`,
    welcomeSub:
      'নিয়মিত নিরাপত্তা প্রশিক্ষণ (মাসের শেষ সোমবার ৪:০০~৫:০০) এবং ৪টি বাধ্যতামূলক কোর্স সম্পন্ন করুন।',
    myProgressLabel: 'আমার মোট অগ্রগতি',
    completionRateLabel: 'সম্পন্নের হার',
    countUnit: 'টি',
    refreshBtn: 'রিফ্রেশ',
    regularBannerTitle: 'নিয়মিত নিরাপত্তা প্রশিক্ষণ: প্রতি মাসের শেষ সোমবার বিকাল ৪:০০ ~ ৫:০০',
    regularBannerSub: (dateText) =>
      `পরবর্তী তারিখ: ${dateText} · Google Meet লাইভ ক্লাস (ক্যামেরা ON বাধ্যতামূলক)`,
    part1Title: 'নিয়মিত নিরাপত্তা প্রশিক্ষণ (Google Meet লাইভ)',
    part1Sub: 'মাসের শেষ সোমবার বিকাল ৪:০০~৫:০০ লাইভ ক্লাস শেষে কুইজ ও স্বাক্ষর দিন',
    part2Title: 'সর্বদা উন্মুক্ত বাধ্যতামূলক শিক্ষা (৪টি বিষয় · যৌন হয়রানি ১ ঘণ্টা)',
    part2Sub:
      'যৌন হয়রানি প্রতিরোধ · ব্যক্তিগত তথ্য সুরক্ষা · প্রতিবন্ধী সচেতনতা · কর্মক্ষেত্রের হয়রানি প্রতিরোধ — সুবিধাজনক সময়ে দেখে কুইজ ও স্বাক্ষর সম্পন্ন করুন।',
    part2TotalBadge: (c, t) => `সম্পন্ন: ${c} / ${t}টি বিষয়`,
    emptyCourses: 'বর্তমানে কোনো সক্রিয় কোর্স নেই।',
    quizMeta: (count) => `কুইজ ${count}টি প্রশ্ন (৭০% এ পাস)`,
    dueDateLabel: 'তারিখ',
    alwaysAvailableLabel: 'যেকোনো সময় দেখা যাবে',
    meetAttendanceLabel: 'লাইভ ক্লাস উপস্থিতি',
    watchProgressLabel: 'ভিডিও দেখার অগ্রগতি',
    attendedText: 'উপস্থিত',
    notAttendedText: 'অনুপস্থিত',
    completedAtLabel: 'সম্পন্নের সময়',
    btnReview: 'সম্পন্ন তথ্য দেখুন',
    btnSignNow: 'এখনই স্বাক্ষর করে সম্পন্ন করুন',
    btnTakeQuiz: 'কুইজ শুরু করুন',
    btnJoinMeet: 'Google Meet যোগ দিন · কুইজ · স্বাক্ষর',
    btnResume: 'আবার দেখা শুরু করুন',
    btnStart: 'প্রশিক্ষণ শুরু করুন',
    badgeMeetLive: 'Google Meet লাইভ',
    badgeAlwaysVideo: 'YouTube ভিডিও কোর্স',

    backBtn: 'তালিকায় ফিরে যান',
    loadingCourse: 'ভিডিও এবং কুইজ লোড হচ্ছে...',
    step1: 'ভিডিও দেখা',
    step2: 'কুইজ',
    step3: 'স্বাক্ষর',
    videoWarnRate: 'ভিডিওটি শুধুমাত্র স্বাভাবিক গতিতে (1.0x) দেখতে হবে।',
    videoWarnSkip: 'না দেখা অংশে টেনে সামনে যাওয়া নিষেধ।',
    videoTabPausedTitle: 'অন্য স্ক্রিনে যাওয়ায় ভিডিওটি থেমে গেছে',
    videoTabPausedSub: 'পুনরায় দেখার জন্য নিচের বাটনে চাপ দিন।',
    videoResumeBtn: 'দেখা চালিয়ে যান',
    videoDoneMsg: 'ভিডিও দেখার শর্ত পূরণ হয়েছে (কুইজ আনলক হয়েছে)',
    videoRecordingMsg: 'দেখার সময় সংরক্ষণ হচ্ছে...',
    videoIdleMsg: 'ভিডিও চালালে দেখার সময় স্বয়ংক্রিয়ভাবে রেকর্ড হবে',
    videoCurrentPos: 'বর্তমান সময়',
    videoMaxPos: 'সর্বোচ্চ দেখা',
    videoMinRatio: (r) => `পাসের শর্ত ${r}%+`,
    videoContinueBtn: 'চালিয়ে যান',
    videoSavingBtn: 'সংরক্ষণ হচ্ছে...',
    videoSavedBtn: (time) => `সংরক্ষিত (${time})`,
    videoSaveBtn: 'অগ্রগতি সেভ',
    videoPolicyNote:
      'না দেখা অংশে স্কিপ করা ও স্পিড বাড়ানো নিষেধ, এবং অন্য ট্যাবে গেলে ভিডিও স্বয়ংক্রিয়ভাবে থেমে যাবে।',

    quizTitle: 'প্রশিক্ষণ নিশ্চিতকরণ কুইজ',
    quizSummary: (total, pass) => `মোট ${total}টি প্রশ্ন · পাসের জন্য ${pass}% বা তার বেশি নম্বর প্রয়োজন`,
    quizPassedBadge: (s, t) => `কুইজ পাস (${s}/${t})`,
    quizLockedTitle: (r) => `ভিডিও কমপক্ষে ${r}% দেখার পর কুইজ আনলক হবে`,
    quizLockedSub: (c) => `বর্তমান অগ্রগতি: ${c}%`,
    quizSelectAllError: 'অনুগ্রহ করে সব প্রশ্নের উত্তর নির্বাচন করুন।',
    quizSubmitBtn: 'কুইজ জমা দিন',
    quizSubmittingBtn: 'নম্বর যাচাই ও সংরক্ষণ হচ্ছে...',
    quizRetryBtn: 'আবার কুইজ দিন',
    quizPassHeadingSigned: 'অভিনন্দন! আপনার প্রশিক্ষণ সম্পূর্ণ হয়েছে।',
    quizPassHeadingNextSign: 'কুইজ পাস করেছেন! চূড়ান্ত সমাপ্তির জন্য নিচে স্বাক্ষর করুন।',
    quizFailHeading: 'পাস নম্বর অর্জিত হয়নি। ব্যাখ্যা দেখে আবার চেষ্টা করুন।',
    quizScoreLine: (c, t, p, pass) => `স্কোর: ${c} / ${t} (${p}% · পাস মানদণ্ড ${pass}%)`,
    myChoiceLabel: 'আমার উত্তর',
    correctAnswerLabel: 'সঠিক উত্তর',
    explanationLabel: 'ব্যাখ্যা',
    backToListBtn: 'প্রশিক্ষণ তালিকায় ফিরে যান',
    signTitle: 'উপস্থিতি নিশ্চিতকরণ ডিজিটাল স্বাক্ষর',
    signSub: 'প্রশিক্ষণ সমাপ্তির প্রমাণের জন্য নিচে আপনার স্বাক্ষর দিন।',
    signDoneBadge: 'সম্পূর্ণ হয়েছে',
    signLockedWithQuiz: 'ভিডিও দেখা (বা লাইভ ক্লাস) ও কুইজ পাস করার পর স্বাক্ষরের অংশটি খুলবে',
    signLockedVideoOnly: 'ভিডিও দেখা শেষ হলে স্বাক্ষরের অংশটি খুলবে',
    signDoneHeading: 'প্রশিক্ষণ এবং আপনার স্বাক্ষর সফলভাবে সম্পন্ন হয়েছে!',
    signCompletedAt: 'সমাপ্তির সময়',
    signPlaceholder: 'এখানে আঙুল বা মাউস দিয়ে স্বাক্ষর করুন',
    signClearBtn: 'মুছে ফেলুন',
    signExpandBtn: 'বড় স্ক্রিনে স্বাক্ষর',
    signModalTitle: 'স্ক্রিন লক স্বাক্ষর (নড়বে না)',
    signModalApplyBtn: 'স্বাক্ষর প্রয়োগ করুন',
    signModalCancelBtn: 'বন্ধ করুন',
    signAgreeText: (name) =>
      `আমি (${name}) নিশ্চিত করছি যে আমি নিজে এই বাধ্যতামূলক প্রশিক্ষণ ও কুইজ সম্পন্ন করেছি এবং কর্মক্ষেত্রে নিয়মাবলী মেনে চলব।`,
    signNeedStroke: 'অনুগ্রহ করে স্বাক্ষরের ঘরে আপনার স্বাক্ষর দিন।',
    signNeedAgree: 'অনুগ্রহ করে সম্মতি চেকবক্সে টিক দিন।',
    signSubmitBtn: 'স্বাক্ষর জমা দিয়ে সমাপ্ত করুন',
    signSubmittingBtn: 'স্বাক্ষর ও তথ্য সংরক্ষণ হচ্ছে...',
    safetyNoticeTitle: 'কাজ বা গাড়ি চালানোর সময় ভিডিও দেখা নিষেধ',
    safetyNoticeBody:
      'নিরাপত্তা বিধি অনুযায়ী কাজ করার সময় বা গাড়ি/ফর্কলিফট চালানোর সময় কখনোই ভিডিও দেখা যাবে না। অনুগ্রহ করে নিরাপদ স্থানে বসে ভিডিওটি দেখুন।',
    safetyNoticeAgreeBtn: 'নিরাপদ স্থানে আছি নিশ্চিত করে শুরু করুন',
    quizRemainingAttempts: (rem, max) => `বাকি সুযোগ: ${rem} বার (সর্বোচ্চ ${max} বার)`,
    quizRewatchNotice: 'টানা ৩ বার অকৃতকার্য হওয়ায় ভিডিওটি পুনরায় ৯০% এর বেশি দেখে আবার কুইজ দিতে হবে।',
    quizRewatchBtn: 'ভিডিও আবার শুরু থেকে দেখুন',
    meetStepLabel: 'লাইভ ক্লাস (Meet)',
    meetBadgeText: 'Google Meet LIVE · লাইভ নিরাপত্তা প্রশিক্ষণ',
    meetAttendedBadge: 'উপস্থিতি নিশ্চিত',
    meetRulesHeader: 'লাইভ প্রশিক্ষণের জরুরি নিয়ম (ক্যামেরা ON · কাজের সময় যোগ দেওয়া নিষেধ)',
    meetCheckRequiredErr: 'অনুগ্রহ করে প্রথমে নিরাপদ স্থান ও ক্যামেরা ON সম্মতিতে টিক দিন।',
    meetEntryLogPrefix: 'প্রবেশের সময়',
    meetTitle: 'Google Meet লাইভ নিরাপত্তা প্রশিক্ষণ',
    meetRules: [
      'কাজ করার সময়, গাড়ি চালানো বা চলাচলের সময় যোগ দেবেন না। নিরাপদ স্থানে বসে যোগ দিন।',
      'প্রশিক্ষণ চলাকালীন পুরো সময় অবশ্যই ক্যামেরা চালু (ON) রাখুন যাতে আপনার মুখ দেখা যায়।',
      'প্রশিক্ষকের স্ক্রিন শেয়ার করা ভিডিও ও নির্দেশনা মনোযোগ দিয়ে দেখুন এবং প্রশ্নোত্তরে অংশ নিন।',
      'লাইভ প্রশিক্ষণ শেষ হলে এই পেজে ফিরে এসে [লাইভ ক্লাস সম্পন্ন] বাটনে ক্লিক করে কুইজ ও স্বাক্ষর দিন।',
    ],
    meetSafetyCheck: 'আমি নিরাপদ স্থানে বসে ক্যামেরা চালু রেখে লাইভ নিরাপত্তা প্রশিক্ষণে অংশগ্রহণ করব।',
    meetJoinBtn: 'Google Meet লাইভ ক্লাসে যোগ দিন',
    meetJoinedHint: 'Google Meet ক্লাস শেষ হলে নিচের বাটনে ক্লিক করে কুইজ ও স্বাক্ষর আনলক করুন।',
    meetCompleteBtn: 'লাইভ ক্লাস সম্পন্ন → কুইজ ও স্বাক্ষর করুন',
    meetCompletedBadge: 'লাইভ ক্লাস উপস্থিতি নিশ্চিত হয়েছে (নিচে কুইজ ও স্বাক্ষর করুন)',

    guidePageTitle: 'প্রশিক্ষণ পোর্টাল ব্যবহারের নিয়মাবলী',
    guidePageSub: 'আসল স্ক্রিনশট দেখে ১ মিনিটে শিখে নিন লগইন · ভিডিও দেখা · কুইজ · ডিজিটাল স্বাক্ষর',
    guideBackBtn: 'পোর্টালে ফিরে যান',
    guideSummaryTitle: '(주)동우프론테크 ২টি প্রশিক্ষণ বিভাগ',
    guideRegularCardTitle: '① নিয়মিত নিরাপত্তা প্রশিক্ষণ (মাসের শেষ সোমবার ৪:০০~৫:০০)',
    guideRegularCardDesc:
      'ক্যামেরা চালু রেখে Google Meet লাইভ ক্লাসে অংশ নিন এবং শেষে কুইজ ও স্বাক্ষর সম্পন্ন করুন।',
    guideAlwaysCardTitle: '② বাধ্যতামূলক শিক্ষা (৪টি কোর্স · যৌন হয়রানি ১ ঘণ্টা)',
    guideAlwaysCardDesc:
      'যৌন হয়রানি · তথ্য সুরক্ষা · প্রতিবন্ধী সচেতনতা · বুলিং প্রতিরোধ — সুবিধাজনক সময়ে দেখে কুইজ ও স্বাক্ষর জমা দিন।',
    guideClickZoomHint: 'বড় করে দেখতে ছবিতে ক্লিক করুন',
    guideTabRegular: 'নিয়মিত নিরাপত্তা ক্লাস (মোবাইল Meet)',
    guideTabAlways: 'বাধ্যতামূলক শিক্ষা (৪টি ভিডিও)',
    guideMeetBannerTitle: 'মোবাইলে নিয়মিত নিরাপত্তা প্রশিক্ষণে অংশগ্রহণের নিয়ম (মাসের শেষ সোমবার ৪:০০~৫:০০)',
    guideMeetBannerSub:
      'Google Meet অ্যাপ ইনস্টল করা থেকে শুরু করে ক্যামেরা চালু করে যোগদান, কুইজ ও স্বাক্ষর পর্যন্ত ৬টি সহজ ধাপ অনুসরণ করুন।',
    guideAndroidBtn: 'অ্যান্ড্রয়েড (Play Store) ইনস্টল',
    guideIosBtn: 'আইফোন (App Store) ইনস্টল',
    guideMeetChecklistTitle: 'ক্লাস শুরুর ৫ মিনিট আগে জরুরি চেক',
    guideMeetChecklist: [
      'ফোনের চার্জ ৩০% এর বেশি রাখুন এবং Wi-Fi সংযোগ ব্যবহার করুন',
      'কাজ বা গাড়ি চালানোর সময় যোগ দেবেন না (নিরাপদ স্থানে বসুন)',
      'পুরো সময় ক্যামেরা চালু (ON) রাখুন · শুধু কথা বলার সময় মাইক চালু করুন',
    ],
    guideMobileMeetSteps: [
      {
        step: 1,
        badge: 'আগের প্রস্তুতি (১ বার)',
        title: 'মোবাইলে Google Meet অ্যাপ ইনস্টল করুন',
        desc: 'প্রশিক্ষণ শুরুর আগে মোবাইলের অ্যাপ স্টোর থেকে অফিসিয়াল 「Google Meet」 অ্যাপটি বিনামূল্যে ইনস্টল করুন। নিচের বাটনে চাপ দিলে সরাসরি ইনস্টল পেজে যাবে।',
        tips: [
          'অ্যান্ড্রয়েড (স্যামসাং ইত্যাদি): Play Store → "Google Meet" লিখে সার্চ → [Install] চাপুন',
          'আইফোন (iPhone): App Store → "Google Meet" লিখে সার্চ → [Get] চাপুন',
          'সবুজ-হলুদ-নীল-লাল ক্যামেরা আইকনটি Google-এর অফিসিয়াল অ্যাপ।',
        ],
        hasStoreLinks: true,
        mockupLines: ['Play Store / App Store', 'Google Meet (Google LLC)', '[ Install / Get ]'],
      },
      {
        step: 2,
        badge: 'আগের প্রস্তুতি (১ বার)',
        title: 'Meet অ্যাপ ওপেন করে Google লগইন ও ক্যামেরা/মাইক Allow দিন',
        desc: 'ইনস্টল করা Google Meet অ্যাপটি প্রথমবার ওপেন করে আপনার Google অ্যাকাউন্ট দিয়ে লগইন করুন। পারমিশন চাইলে অবশ্যই [Allow / অনুমতি দিন] চাপুন।',
        tips: [
          'অ্যান্ড্রয়েড ফোনে আগে থেকে থাকা Google অ্যাকাউন্ট স্বয়ংক্রিয়ভাবে যুক্ত হয়ে যাবে।',
          'ক্যামেরা এবং মাইক্রোফোন Allow না করলে আপনার মুখ দেখা যাবে না এবং হাজিরা গণ্য হবে না।',
          'ভুলে Deny দিলে ফোনের [Settings → Apps → Meet → Permissions] থেকে চালু করুন।',
        ],
        mockupLines: ['Google Meet পারমিশন', 'ক্যামেরা ব্যবহার → [ Allow ]', 'মাইক্রোফোন ব্যবহার → [ Allow ]'],
      },
      {
        step: 3,
        badge: 'ক্লাসের দিন ৩:৫৫',
        title: 'প্রশিক্ষণ পোর্টালে প্রবেশ ও ৪ সংখ্যার নম্বর দিয়ে লগইন',
        desc: 'প্রতি মাসের শেষ সোমবার বিকাল ৩:৫৫ (৫ মিনিট আগে) কোম্পানির দেওয়া লিংকে প্রবেশ করে আপনার ৪ সংখ্যার হাজিরা নম্বর দিয়ে লগইন করুন।',
        tips: [
          'উপরে [বাংলা] বাটন চাপলে পুরো ওয়েবসাইট বাংলায় দেখা যাবে।',
          'লগইন করার পর উপরের [নিয়মিত নিরাপত্তা প্রশিক্ষণ (Google Meet)] কার্ডে চাপ দিন।',
        ],
        mockupLines: ['Dongwoo Frontech পোর্টাল', '৪ সংখ্যার নম্বর লিখুন (••••)', '[ নিয়মিত ক্লাসে প্রবেশ ]'],
      },
      {
        step: 4,
        badge: 'লাইভ ক্লাসে যোগদান',
        title: 'সম্মতি টিক → [Google Meet যোগ দিন] → ক্যামেরা ON করে Join',
        desc: 'নিরাপদ স্থান ও ক্যামেরা ON বক্সে টিক দিয়ে নীল রঙের [Google Meet লাইভ ক্লাসে যোগ দিন] বাটনে চাপ দিলে Meet অ্যাপটি স্বয়ংক্রিয়ভাবে খুলে যাবে।',
        tips: [
          'যোগ দেওয়ার আগে [ক্যামেরা ON] এবং [মাইক OFF] রেখে [Join / যোগ দিন] বাটনে চাপ দিন।',
          '"Ask to join" দেখালে চাপ দিয়ে ২-৩ সেকেন্ড অপেক্ষা করুন, প্রশিক্ষক অনুমতি দেবেন।',
        ],
        mockupLines: ['☑ নিরাপদ স্থান ও ক্যামেরা ON', '▶ Google Meet লাইভ ক্লাসে যোগ দিন', 'ক্যামেরা ON · মাইক OFF → [ Join ]'],
      },
      {
        step: 5,
        badge: 'বিকাল ৪:০০ ~ ৫:০০',
        title: 'লাইভ নিরাপত্তা ভিডিও দেখা ও প্রশ্নোত্তরে অংশগ্রহণ',
        desc: 'প্রশিক্ষকের স্ক্রিন শেয়ার করা ভিডিও ও নির্দেশনা মনোযোগ দিয়ে দেখুন। ফোনটি আড়াআড়ি (লম্বালম্বি ঘুরিয়ে) ধরলে ভিডিও বড় দেখাবে।',
        tips: [
          'হাজিরা নিশ্চিত করার জন্য ক্লাস শুরু থেকে শেষ পর্যন্ত ক্যামেরা চালু রেখে মুখ দেখান।',
          'শব্দ না শুনলে ফোনের ভলিউম বাটন এবং Meet-এর উপরের স্পিকার আইকন চালু আছে কি না দেখুন।',
        ],
        mockupLines: ['● LIVE বিকাল ৪:০০ ~ ৫:০০ (১ ঘণ্টা)', 'প্রশিক্ষকের শেয়ার করা ভিডিও চলছে', 'ক্যামেরা চালু (ON) রাখুন'],
      },
      {
        step: 6,
        badge: 'ক্লাস শেষ হওয়ার পর',
        title: 'পোর্টালে ফিরে [লাইভ ক্লাস সম্পন্ন] → বাংলা কুইজ ও স্বাক্ষর দিন',
        desc: 'Meet-এর লাল বাটনে চাপ দিয়ে কল কেটে আবার প্রশিক্ষণ পোর্টালের ব্রাউজার পেজে ফিরে আসুন এবং [লাইভ ক্লাস সম্পন্ন] বাটনে চাপ দিন।',
        tips: [
          'সাথে সাথে ২য় ধাপের [বাংলা কুইজ (৭০% এ পাস)] এবং ৩য় ধাপের [ডিজিটাল স্বাক্ষর] খুলে যাবে।',
          'মোবাইলে সহজে স্বাক্ষরের জন্য [বড় স্ক্রিনে স্বাক্ষর] বাটন ব্যবহার করুন।',
        ],
        mockupLines: ['1. [ লাইভ ক্লাস সম্পন্ন ] বাটন চাপুন', '2. ৩টি বাংলা কুইজের উত্তর দিন', '3. স্বাক্ষর জমা দিন → সম্পন্ন!'],
      },
    ],
    guideSteps: [
      {
        step: 1,
        title: 'ভাষা নির্বাচন ও ৪ সংখ্যার নম্বর দিয়ে লগইন',
        desc: 'উপরে আপনার ভাষা (한국어 · 中文 · বাংলা) বেছে নিন এবং প্রতিদিনের ৪ সংখ্যার হাজিরা নম্বর দিয়ে প্রবেশ করুন।',
        tips: [
          '০ দিয়ে শুরু হওয়া নম্বরও (যেমন 0123) সম্পূর্ণ ৪ সংখ্যা লিখুন।',
          'উপরের ভাষা বাটন চাপলে পুরো ওয়েবসাইট ও কুইজ বাংলায় দেখা যাবে।',
        ],
        imageFile: 'guide/step1-login.png',
      },
      {
        step: 2,
        title: 'নিয়মিত বা বাধ্যতামূলক কোর্স নির্বাচন করুন',
        desc: 'লগইন করলে উপরে নিয়মিত নিরাপত্তা ক্লাস এবং নিচে ৪টি বাধ্যতামূলক কোর্স দেখা যাবে। শুরু বাটনে চাপ দিন।',
        tips: [
          '৪টি বাধ্যতামূলক কোর্স মিলিয়ে মোট প্রায় ১ ঘণ্টা, যেকোনো সময় ভাগ করে দেখতে পারবেন।',
          'প্রতি ১০ সেকেন্ডে অগ্রগতি স্বয়ংক্রিয়ভাবে সেভ হয়।',
        ],
        imageFile: 'guide/step2-courses.png',
      },
      {
        step: 3,
        title: 'নিরাপদ স্থান নিশ্চিত করে ভিডিও দেখুন (বা Meet-এ যোগ দিন)',
        desc: 'কাজ বা গাড়ি চালানোর সময় না দেখে নিরাপদ স্থানে বসে ভিডিও দেখুন। লাইভ ক্লাসে ক্যামেরা ON রাখুন।',
        tips: [
          'ভিডিও টেনে সামনে নেওয়া যায় না এবং অন্য ট্যাবে গেলে স্বয়ংক্রিয়ভাবে থেমে যাবে।',
          '৯০% দেখা শেষ হলে নিচে ২য় ধাপের কুইজ খুলে যাবে।',
        ],
        imageFile: 'guide/step3-player.png',
      },
      {
        step: 4,
        title: 'প্রতিটি বিষয়ের বাংলা কুইজ সম্পন্ন করুন (৭০% এ পাস)',
        desc: 'কোর্সের মূল বিষয় যাচাইয়ের জন্য ৩টি বহুনির্বাচনী প্রশ্নের উত্তর দিন।',
        tips: [
          '৭০% বা তার বেশি নম্বর পেলে পাস হবে (সর্বোচ্চ ৩ বার চেষ্টা করা যাবে)।',
          'পাস করার সাথে সাথে নিচে স্বাক্ষরের ঘর খুলে যাবে।',
        ],
        imageFile: 'guide/step4-quiz.png',
      },
      {
        step: 5,
        title: 'নিজের স্বাক্ষর জমা দিয়ে সমাপ্ত করুন',
        desc: 'আঙুল বা মাউস দিয়ে স্বাক্ষর করুন, সম্মতি বক্সে টিক দিন এবং জমা দিন বাটনে চাপ দিন।',
        tips: [
          'মোবাইলে স্ক্রিন নড়ে গেলে [বড় স্ক্রিনে স্বাক্ষর] বাটনে চাপ দিলে স্ক্রিন লক হয়ে সহজে স্বাক্ষর করা যাবে।',
          'আপনার সম্পন্ন হওয়ার তথ্য স্বয়ংক্রিয়ভাবে কোম্পানির Google Sheet-এ সেভ হয়ে যাবে।',
        ],
        imageFile: 'guide/step5-sign.png',
      },
    ],
  },
};
