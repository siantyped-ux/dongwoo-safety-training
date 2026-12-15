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
  },
};
