export type QuizLang = 'ko' | 'zh' | 'bn';

export function nationalityToLang(nationality?: string): QuizLang {
  const n = (nationality || '').trim();
  if (n.includes('중국') || n.toLowerCase().includes('china')) return 'zh';
  if (n.includes('방글라데시') || n.toLowerCase().includes('bangladesh')) return 'bn';
  return 'ko';
}

export const LANG_OPTIONS: Array<{ code: QuizLang; label: string; nationalityLabel: string }> = [
  { code: 'ko', label: '한국어', nationalityLabel: '내국인' },
  { code: 'zh', label: '中文 (중국어)', nationalityLabel: '중국' },
  { code: 'bn', label: 'বাংলা (방글라데시)', nationalityLabel: '방글라데시' },
];

export interface LocalizedUiText {
  step1: string;
  step2: string;
  step3: string;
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
  meetTitle: string;
  meetRules: string[];
  meetSafetyCheck: string;
  meetJoinBtn: string;
  meetJoinedHint: string;
  meetCompleteBtn: string;
  meetCompletedBadge: string;
}

export const UI_TEXT: Record<QuizLang, LocalizedUiText> = {
  ko: {
    step1: '영상 시청',
    step2: '확인 퀴즈',
    step3: '전자서명',
    quizTitle: '이수 확인 퀴즈',
    quizSummary: (total, pass) => `총 ${total}문항 · ${pass}% 이상 정답 시 통과`,
    quizPassedBadge: (s, t) => `퀴즈 통과 (${s}/${t})`,
    quizLockedTitle: (r) => `영상을 ${r}% 이상 시청하면 퀴즈가 열립니다`,
    quizLockedSub: (c) => `현재 시청 진도율: ${c}%`,
    quizSelectAllError: '모든 문항의 정답을 선택해 주세요.',
    quizSubmitBtn: '퀴즈 제출하기',
    quizSubmittingBtn: '채점 및 이수 기록 저장 중...',
    quizRetryBtn: '퀴즈 다시 풀기',
    quizPassHeadingSigned: '축하합니다! 안전교육 이수가 완료되었습니다.',
    quizPassHeadingNextSign: '퀴즈를 통과했습니다! 아래 전자서명을 완료해 주세요.',
    quizFailHeading: '아쉽습니다. 통과 기준에 미달하여 다시 풀어주세요.',
    quizScoreLine: (c, t, p, pass) => `점수: ${c} / ${t}문항 (${p}% · 통과 기준 ${pass}%)`,
    myChoiceLabel: '내 선택',
    correctAnswerLabel: '정답',
    explanationLabel: '해설',
    backToListBtn: '교육 목록으로 돌아가기',
    signTitle: '참석 확인 전자서명',
    signSub: '안전보건교육 이수 증빙을 위해 본인 자필 서명을 입력해 주세요.',
    signDoneBadge: '최종 이수 완료',
    signLockedWithQuiz: '영상 시청과 확인 퀴즈를 모두 통과하면 서명란이 열립니다',
    signLockedVideoOnly: '영상 시청을 완료하면 서명란이 열립니다',
    signDoneHeading: '안전교육 이수 및 본인 서명이 완료되었습니다!',
    signCompletedAt: '최종 이수 일시',
    signPlaceholder: '여기에 손가락 또는 마우스로 서명해 주세요',
    signClearBtn: '지우기',
    signExpandBtn: '화면 고정·크게 서명',
    signModalTitle: '화면 고정 서명 (스크롤 잠금)',
    signModalApplyBtn: '서명 적용하기',
    signModalCancelBtn: '닫기',
    signAgreeText: (name) =>
      `본인(${name})은 본 안전보건교육 영상을 직접 시청하고 확인 평가를 완료하였으며, 교육 내용을 현장에서 준수할 것을 확인합니다.`,
    signNeedStroke: '서명란에 본인 서명을 입력해 주세요.',
    signNeedAgree: '교육 이수 확인 동의에 체크해 주세요.',
    signSubmitBtn: '서명 제출하고 최종 이수 완료',
    signSubmittingBtn: '전자서명 및 최종 이수 기록 저장 중...',
    safetyNoticeTitle: '작업 중 · 운전 중 수강 금지 안내',
    safetyNoticeBody:
      '산업안전보건교육 규정에 따라 작업 중이거나 차량·지게차 운전 중에는 절대 영상을 시청할 수 없습니다. 안전한 휴게 공간이나 지정 장소에서 수강하실 것을 확인해 주세요.',
    safetyNoticeAgreeBtn: '안전한 장소임을 확인하고 영상 시청 시작',
    quizRemainingAttempts: (rem, max) => `남은 재응시 기회: ${rem}회 (최대 ${max}회, 초과 시 영상 재수강)`,
    quizRewatchNotice:
      '평가 3회 연속 미달로 「안전보건교육규정」에 따라 영상을 처음부터 90% 이상 재수강한 뒤 다시 응시해야 합니다.',
    quizRewatchBtn: '영상 처음부터 다시 시청하기',
    meetStepLabel: '실시간 화상교육',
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
  },
  zh: {
    step1: '观看视频',
    step2: '安全测验',
    step3: '电子签名',
    quizTitle: '安全教育确认测验',
    quizSummary: (total, pass) => `共 ${total} 题 · 正确率达到 ${pass}% 及以上即为通过`,
    quizPassedBadge: (s, t) => `测验通过 (${s}/${t})`,
    quizLockedTitle: (r) => `视频观看进度达到 ${r}% 以上后将自动解锁测验`,
    quizLockedSub: (c) => `当前观看进度：${c}%`,
    quizSelectAllError: '请选择所有题目的答案。',
    quizSubmitBtn: '提交测验答案',
    quizSubmittingBtn: '正在评分并保存记录...',
    quizRetryBtn: '重新答题',
    quizPassHeadingSigned: '恭喜！您已完成本次安全教育。',
    quizPassHeadingNextSign: '测验已通过！请在下方完成本人电子签名。',
    quizFailHeading: '未达到通过标准，请查看解析后重新答题。',
    quizScoreLine: (c, t, p, pass) => `得分：${c} / ${t} 题（${p}% · 通过标准 ${pass}%）`,
    myChoiceLabel: '我的选择',
    correctAnswerLabel: '正确答案',
    explanationLabel: '解析',
    backToListBtn: '返回课程列表',
    signTitle: '本人出席确认电子签名',
    signSub: '为了完成安全教育结业证明，请在下方手写本人签名。',
    signDoneBadge: '已完成结业',
    signLockedWithQuiz: '完成视频观看并通过安全测验后即可解锁签名栏',
    signLockedVideoOnly: '完成视频观看后即可解锁签名栏',
    signDoneHeading: '安全教育结业与本人签名已完成！',
    signCompletedAt: '结业完成时间',
    signPlaceholder: '请在此处使用手指或鼠标手写签名',
    signClearBtn: '清除',
    signExpandBtn: '全屏锁定签名',
    signModalTitle: '全屏锁定签名（防止页面滑动）',
    signModalApplyBtn: '应用签名',
    signModalCancelBtn: '关闭',
    signAgreeText: (name) =>
      `本人（${name}）确认已亲自观看本次安全教育视频并完成确认测验，并将在工作现场严格遵守安全守则。`,
    signNeedStroke: '请在签名区输入本人签名。',
    signNeedAgree: '请勾选安全教育结业确认同意项。',
    signSubmitBtn: '提交签名并完成结业',
    signSubmittingBtn: '正在保存签名与结业记录...',
    safetyNoticeTitle: '禁止在作业中或驾驶中观看视频',
    safetyNoticeBody:
      '根据产业安全保健教育规定，严禁在作业期间或驾驶车辆、叉车时观看安全教育视频。请确认您目前处于安全的休息空间或指定场所。',
    safetyNoticeAgreeBtn: '确认处于安全场所并开始观看',
    quizRemainingAttempts: (rem, max) => `剩余补考机会：${rem} 次（最多 ${max} 次，超过需重看视频）`,
    quizRewatchNotice:
      '连续3次未通过测验，根据安全教育规定，需重新观看视频90%以上后方可再次参加测验。',
    quizRewatchBtn: '重新观看教育视频',
    meetStepLabel: '实时视频教育',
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
  },
  bn: {
    step1: 'ভিডিও দেখা',
    step2: 'নিরাপত্তা কুইজ',
    step3: 'স্বাক্ষর',
    quizTitle: 'নিরাপত্তা প্রশিক্ষণ নিশ্চিতকরণ কুইজ',
    quizSummary: (total, pass) => `মোট ${total}টি প্রশ্ন · পাসের জন্য ${pass}% বা তার বেশি নম্বর প্রয়োজন`,
    quizPassedBadge: (s, t) => `কুইজ পাস (${s}/${t})`,
    quizLockedTitle: (r) => `ভিডিও কমপক্ষে ${r}% দেখার পর কুইজ আনলক হবে`,
    quizLockedSub: (c) => `বর্তমান অগ্রগতি: ${c}%`,
    quizSelectAllError: 'অনুগ্রহ করে সব প্রশ্নের উত্তর নির্বাচন করুন।',
    quizSubmitBtn: 'কুইজ জমা দিন',
    quizSubmittingBtn: 'নম্বর যাচাই ও সংরক্ষণ হচ্ছে...',
    quizRetryBtn: 'আবার কুইজ দিন',
    quizPassHeadingSigned: 'অভিনন্দন! আপনার নিরাপত্তা প্রশিক্ষণ সম্পূর্ণ হয়েছে।',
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
    signLockedWithQuiz: 'ভিডিও দেখা ও কুইজ পাস করার পর স্বাক্ষরের অংশটি খুলবে',
    signLockedVideoOnly: 'ভিডিও দেখা শেষ হলে স্বাক্ষরের অংশটি খুলবে',
    signDoneHeading: 'নিরাপত্তা প্রশিক্ষণ এবং আপনার স্বাক্ষর সফলভাবে সম্পন্ন হয়েছে!',
    signCompletedAt: 'সমাপ্তির সময়',
    signPlaceholder: 'এখানে আঙুল বা মাউস দিয়ে স্বাক্ষর করুন',
    signClearBtn: 'মুছে ফেলুন',
    signExpandBtn: 'বড় স্ক্রিনে স্বাক্ষর',
    signModalTitle: 'স্ক্রিন লক স্বাক্ষর (নড়বে না)',
    signModalApplyBtn: 'স্বাক্ষর প্রয়োগ করুন',
    signModalCancelBtn: 'বন্ধ করুন',
    signAgreeText: (name) =>
      `আমি (${name}) নিশ্চিত করছি যে আমি নিজে এই নিরাপত্তা প্রশিক্ষণ ভিডিওটি দেখেছি ও কুইজ সম্পন্ন করেছি এবং কর্মক্ষেত্রে নিরাপত্তা বিধি মেনে চলব।`,
    signNeedStroke: 'অনুগ্রহ করে স্বাক্ষরের ঘরে আপনার স্বাক্ষর দিন।',
    signNeedAgree: 'অনুগ্রহ করে সম্মতি চেকবক্সে টিক দিন।',
    signSubmitBtn: 'স্বাক্ষর জমা দিয়ে সমাপ্ত করুন',
    signSubmittingBtn: 'স্বাক্ষর ও তথ্য সংরক্ষণ হচ্ছে...',
    safetyNoticeTitle: 'কাজ বা গাড়ি চালানোর সময় ভিডিও দেখা নিষেধ',
    safetyNoticeBody:
      'নিরাপত্তা প্রশিক্ষণ বিধি অনুযায়ী, কাজ করার সময় বা গাড়ি/ফর্কলিফট চালানোর সময় কখনোই ভিডিও দেখা যাবে না। অনুগ্রহ করে নিশ্চিত করুন যে আপনি নিরাপদ স্থানে বসে ভিডিওটি দেখছেন।',
    safetyNoticeAgreeBtn: 'নিরাপদ স্থানে আছি নিশ্চিত করে ভিডিও শুরু করুন',
    quizRemainingAttempts: (rem, max) => `বাকি সুযোগ: ${rem} বার (সর্বোচ্চ ${max} বার, এরপর পুনরায় ভিডিও দেখতে হবে)`,
    quizRewatchNotice:
      'টানা ৩ বার অকৃতকার্য হওয়ায় বিধি অনুযায়ী ভিডিওটি পুনরায় ৯০% এর বেশি দেখে আবার কুইজ দিতে হবে।',
    quizRewatchBtn: 'ভিডিও আবার শুরু থেকে দেখুন',
    meetStepLabel: 'লাইভ ক্লাস (Meet)',
    meetTitle: 'Google Meet লাইভ নিরাপত্তা প্রশিক্ষণ',
    meetRules: [
      'কাজ করার সময়, গাড়ি চালানো বা চলাচলের সময় যোগ দেবেন না। নিরাপদ স্থানে বসে যোগ দিন।',
      'প্রশিক্ষণ চলাকালীন পুরো সময় অবশ্যই ক্যামেরা চালু (ON) রাখুন যাতে আপনার মুখ দেখা যায়।',
      'প্রশিক্ষকের স্ক্রিন শেয়ার করা ভিডিও ও নির্দেশনা মনোযোগ দিয়ে দেখুন এবং প্রশ্নোত্তরে অংশ নিন।',
      'লাইভ প্রশিক্ষণ শেষ হলে এই পেজে ফিরে এসে [উপস্থিতি সম্পন্ন] বাটনে ক্লিক করে কুইজ ও স্বাক্ষর সম্পন্ন করুন।',
    ],
    meetSafetyCheck: 'আমি নিরাপদ স্থানে বসে ক্যামেরা চালু রেখে লাইভ নিরাপত্তা প্রশিক্ষণে অংশগ্রহণ করব।',
    meetJoinBtn: 'Google Meet লাইভ ক্লাসে যোগ দিন',
    meetJoinedHint: 'Google Meet ক্লাস শেষ হলে নিচের বাটনে ক্লিক করে কুইজ ও স্বাক্ষর আনলক করুন।',
    meetCompleteBtn: 'লাইভ ক্লাস সম্পন্ন → কুইজ ও স্বাক্ষর করুন',
    meetCompletedBadge: 'লাইভ ক্লাস উপস্থিতি নিশ্চিত হয়েছে (নিচে কুইজ ও স্বাক্ষর করুন)',
  },
};
