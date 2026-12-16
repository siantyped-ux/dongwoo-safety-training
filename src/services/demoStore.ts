import type {
  AdminDashboardData,
  CertApprovalStatus,
  Course,
  Employee,
  KoshaCertificate,
  KoshaLinks,
  QuizQuestion,
  QuizSubmitResult,
  TrainingRecord,
} from '../types';
import { getNextMonthlyTrainingSchedule } from '../utils/schedule';

const STORAGE_KEY = 'dongwoo_safety_demo_v4';
const DEMO_ADMIN_PIN = 'admin2026';

interface DemoEmployee extends Employee {
  code: string;
}

interface DemoState {
  employees: DemoEmployee[];
  courses: Course[];
  quizzes: QuizQuestion[];
  records: TrainingRecord[];
  certificates?: KoshaCertificate[];
  koshaLinks?: KoshaLinks;
}

function nowString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function createInitialDemoState(): DemoState {
  const nextSchedule = getNextMonthlyTrainingSchedule();
  return {
    employees: [
      {
        empId: 'DEMO-01',
        name: '홍길동 (체험계정)',
        position: '팀장',
        department: '생산1부',
        status: '재직',
        nationality: '내국인',
        code: '1234',
      },
      {
        empId: 'DEMO-02',
        name: '김안전 (체험계정)',
        position: '사원',
        department: '생산2부',
        status: '재직',
        nationality: '내국인',
        code: '5678',
      },
      {
        empId: 'DEMO-03',
        name: 'ALEX (Demo)',
        position: '사원',
        department: '생산2부',
        status: '재직',
        nationality: '방글라데시',
        code: '0000',
      },
    ],
    courses: [
      {
        id: 'EDU-2026-MEET-01',
        title: '[매월 정기] 마지막 주 월요일 오후 4:00~5:00 안전보건교육 (Google Meet)',
        description:
          '매월 마지막 주 월요일 오후 4:00 ~ 5:00 진행되는 사내 정기 산업안전보건교육입니다. Google Meet 화상회의실에 카메라를 켜고 입장한 뒤, 교육 종료 후 확인 퀴즈와 본인 전자서명을 완료하세요.',
        videoType: 'meet',
        videoUrl: 'https://meet.google.com/new',
        durationSeconds: 3600,
        minWatchRatio: 100,
        passScorePercent: 70,
        dueDate: nextSchedule.dateIso,
        category: '비대면실시간교육',
        active: true,
        createdAt: '2026-12-16',
      },
      {
        id: 'EDU-2026-ALWAYS-01',
        title: '[상시 필수 ①] 직장 내 성희롱 예방교육 (1시간 · 고용노동부 공식)',
        description:
          '고용노동부 공식 1시간(59분 49초) 단독 교육 영상입니다. 직장 내 성희롱 판단 기준, 예방 수칙 및 피해 발생 시 (주)동우프론테크 고충상담·처리·징계 절차 안내(고충상담 담당: 관리부/경영지원팀)를 포함합니다.',
        videoType: 'youtube',
        videoUrl: 'https://www.youtube.com/watch?v=OoO9ZHuaHN4',
        durationSeconds: 3589,
        minWatchRatio: 90,
        passScorePercent: 70,
        dueDate: '2026-12-31',
        category: '상시 법정의무교육',
        active: true,
        createdAt: '2026-12-16',
      },
      {
        id: 'EDU-2026-ALWAYS-02',
        title: '[상시 필수 ②] 개인정보 보호교육 (17분 37초)',
        description:
          '업무 중 다루는 직원·고객·거래처 개인정보의 개념, 수집·이용 원칙 및 유출 사고 예방 실무 수칙을 학습하는 법정 필수 교육입니다.',
        videoType: 'youtube',
        videoUrl: 'https://www.youtube.com/watch?v=AE4B-CEqfPI',
        durationSeconds: 1057,
        minWatchRatio: 90,
        passScorePercent: 70,
        dueDate: '2026-12-31',
        category: '상시 법정의무교육',
        active: true,
        createdAt: '2026-12-16',
      },
      {
        id: 'EDU-2026-ALWAYS-03',
        title: '[상시 필수 ③] 직장 내 장애인 인식개선 교육 (14분 01초)',
        description:
          '한국장애인고용공단 공식 자료를 바탕으로 장애에 대한 올바른 이해, 직장 내 차별 금지 및 정당한 편의 제공 원칙을 익히는 법정 필수 교육입니다.',
        videoType: 'youtube',
        videoUrl: 'https://www.youtube.com/watch?v=laVfzLzBFQ0',
        durationSeconds: 841,
        minWatchRatio: 90,
        passScorePercent: 70,
        dueDate: '2026-12-31',
        category: '상시 법정의무교육',
        active: true,
        createdAt: '2026-12-16',
      },
      {
        id: 'EDU-2026-ALWAYS-04',
        title: '[상시 필수 ④] 직장 내 괴롭힘 예방교육 (16분 17초)',
        description:
          '고용노동부 공식 교육 영상으로 직장 내 괴롭힘의 성립 요건, 주요 사례, 예방 수칙 및 발생 시 신고·보호 조치를 학습합니다.',
        videoType: 'youtube',
        videoUrl: 'https://www.youtube.com/watch?v=YFnojqczG6E',
        durationSeconds: 977,
        minWatchRatio: 90,
        passScorePercent: 70,
        dueDate: '2026-12-31',
        category: '상시 법정의무교육',
        active: true,
        createdAt: '2026-12-16',
      },
    ],
    quizzes: [
      {
        courseId: 'EDU-2026-MEET-01',
        questionNo: 1,
        question: '작업 시작 전 실시하는 TBM(작업 전 안전점검회의)의 가장 올바른 목적은?',
        options: [
          '퇴근 시간을 미리 확인하기 위함이다',
          '당일 작업 내용과 유해·위험요인, 안전대책을 작업자 전원이 미리 공유하기 위함이다',
          '관리자 혼자 서류만 작성하는 형식적인 절차이다',
          '사고가 발생한 뒤에만 모이는 회의이다',
        ],
        answerIndex: 2,
        explanation:
          'TBM은 작업 전 전 직원이 모여 당일 위험요인과 안전수칙을 미리 공유해 산업재해를 예방하는 활동입니다.',
        translations: {
          zh: {
            question: '作业开始前进行的TBM（班前安全会）最正确的目的是什么？',
            options: [
              '提前确认下班时间',
              '全体作业人员在作业前共同分享当天作业内容、危险因素及安全对策',
              '仅由管理员独自填写文件的形式化程序',
              '仅在事故发生后才召开的会议',
            ],
          },
          bn: {
            question: 'কাজ শুরুর আগে পরিচালিত TBM (নিরাপত্তা বৈঠক)-এর সবচেয়ে সঠিক উদ্দেশ্য কী?',
            options: [
              'আগে থেকে ছুটির সময় নিশ্চিত করা',
              'কাজ শুরুর আগে দিনের কাজের বিবরণ, ঝুঁকি ও নিরাপত্তা ব্যবস্থা সকল কর্মী মিলে শেয়ার করা',
              'শুধু ম্যানেজার একা কাগজপত্র লেখার আনুষ্ঠানিকতা',
              'শুধুমাত্র দুর্ঘটনা ঘটার পর অনুষ্ঠিত বৈঠক',
            ],
          },
        },
      },
      {
        courseId: 'EDU-2026-MEET-01',
        questionNo: 2,
        question: '기계·설비에 이상 소음이나 끼임 위험이 발생했을 때 가장 먼저 해야 할 올바른 조치는?',
        options: [
          '설비가 가동 중인 상태에서 손으로 직접 만져 확인한다',
          '비상정지 버튼을 눌러 설비를 완전히 정지·전원 차단(LOTO)한 후 관리자에게 보고한다',
          '작업 일정이 바쁘므로 끝날 때까지 그대로 사용한다',
          '아무에게도 알리지 않고 자리를 피한다',
        ],
        answerIndex: 2,
        explanation:
          '설비 이상 시 반드시 비상정지 및 전원 차단(LOTO) 후 보고해야 협착·감전 등 중대재해를 예방할 수 있습니다.',
      },
      {
        courseId: 'EDU-2026-MEET-01',
        questionNo: 3,
        question: '개인보호구(안전모, 안전화, 보안경, 절연장갑 등) 착용 및 관리 원칙으로 올바른 것은?',
        options: [
          '불편할 때는 작업 중 잠시 벗어도 된다',
          '작업 전 손상 여부를 점검하고 작업 종료 시까지 올바르게 상시 착용한다',
          '숙련된 직원은 보호구를 착용하지 않아도 된다',
          '관리자가 볼 때만 착용한다',
        ],
        answerIndex: 2,
        explanation:
          '개인보호구는 숙련도와 관계없이 모든 작업자가 작업 전 상태 점검 후 작업 종료 시까지 상시 착용해야 합니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-01',
        questionNo: 1,
        question: '직장 내 성희롱 성립 여부를 판단할 때 가장 중요한 기준은 무엇인가요?',
        options: [
          '행위자의 의도(장난이었는지 여부)만 고려한다',
          '피해자의 주관적 사정과 합리적인 사람의 입장에서 성적 굴욕감·혐오감을 느꼈는지 여부',
          '근무시간 외 회식 자리에서 일어난 일은 성희롱이 아니다',
          '동성 간에는 성희롱이 성립하지 않는다',
        ],
        answerIndex: 2,
        explanation:
          '성희롱은 행위자의 의도와 무관하게 피해자가 성적 굴욕감·혐오감을 느꼈다면 회식·출장·동성 간에도 성립합니다.',
        translations: {
          zh: {
            question: '判断职场性骚扰是否成立时，最重要的标准是什么？',
            options: [
              '仅考虑行为人是否只是开玩笑',
              '综合受害人感受及一般理性人的立场，是否感受到性羞辱或厌恶感',
              '下班后聚餐场合发生的行为不属于性骚扰',
              '同性之间不会构成性骚扰',
            ],
          },
          bn: {
            question: 'কর্মক্ষেত্রে যৌন হয়রানি নির্ণয়ের ক্ষেত্রে সবচেয়ে গুরুত্বপূর্ণ মানদণ্ড কোনটি?',
            options: [
              'শুধু অভিযুক্ত ব্যক্তি মজা করেছেন কি না তা বিবেচনা করা',
              'ভুক্তভোগীর অনুভূতি এবং সাধারণ যুক্তিসঙ্গত দৃষ্টিতে যৌন অপমান বা বিরক্তি বোধ করা',
              'কাজের সময়ের বাইরে ডিনারে ঘটলে তা যৌন হয়রানি নয়',
              'একই লিঙ্গের মধ্যে যৌন হয়রানি হয় না',
            ],
          },
        },
      },
      {
        courseId: 'EDU-2026-ALWAYS-01',
        questionNo: 2,
        question: '직장 내 성희롱을 예방하기 위한 올바른 태도로 적절한 것은?',
        options: [
          '친근감의 표시로 상대방 동의 없이 신체 접촉을 한다',
          '외모·신체·사생활에 대한 성적 농담이나 평가를 삼가고 상호 존중한다',
          '불쾌해 보여도 분위기상 참고 넘어가게 한다',
          '메신저로 음란물이나 부적절한 농담을 보낸다',
        ],
        answerIndex: 2,
        explanation: '불필요한 신체 접촉, 외모 평가, 성적 농담은 모두 성희롱에 해당합니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-01',
        questionNo: 3,
        question: '(주)동우프론테크에서 직장 내 성희롱이 발생하거나 목격했을 때 올바른 대응 절차는?',
        options: [
          '회사 이미지가 나빠질 수 있으니 조용히 숨긴다',
          '피해자에게 참고 넘어가라고 권유한다',
          '사내 고충상담 담당(관리부/경영지원팀) 또는 대표이사에게 신고하고 비밀유지·조사·보호 조치를 받는다',
          '주변 동료들에게 소문을 퍼뜨린다',
        ],
        answerIndex: 3,
        explanation: '사내 고충상담 창구 신고 시 회사는 지체 없이 조사·피해자 보호·비밀유지 의무를 준수합니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-02',
        questionNo: 1,
        question: '개인정보보호법상 개인정보에 해당하는 것으로 올바른 설명은?',
        options: [
          '주민등록번호만 개인정보이고 이름·전화번호는 아니다',
          '살아 있는 개인을 알아볼 수 있는 성명, 연락처, 사번, 계좌번호, 영상정보 등',
          '이미 퇴사한 직원의 인사서류는 보호하지 않아도 된다',
          '거래처 담당자의 명함 연락처는 아무 데나 공유해도 된다',
        ],
        answerIndex: 2,
        explanation: '살아 있는 개인을 직·간접적으로 식별할 수 있는 모든 정보는 개인정보입니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-02',
        questionNo: 2,
        question: '업무 중 개인정보가 담긴 문서나 PC를 안전하게 관리하는 올바른 방법은?',
        options: [
          'PC 화면 보호기 비밀번호를 해제해 둔다',
          '개인정보가 적힌 이면지를 재활용해 메모지로 쓴다',
          '잠금 비밀번호를 설정하고 불필요한 문서는 즉시 파쇄(영구 삭제)한다',
          '비밀번호를 포스트잇에 적어 모니터에 붙여 둔다',
        ],
        answerIndex: 3,
        explanation: 'PC 잠금 비밀번호 설정 및 불필요한 개인정보 문서의 즉시 파쇄가 기본입니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-02',
        questionNo: 3,
        question: '업무 중 실수로 직원이나 고객의 개인정보가 외부로 유출된 것을 발견했을 때 올바른 행동은?',
        options: [
          '혼자 조용히 덮어두고 아무에게도 말하지 않는다',
          '즉시 관리자(개인정보 보호담당자)에게 보고하고 추가 유출 차단 조치를 한다',
          '퇴근할 때까지 기다렸다가 다음 날 생각한다',
          '관련 기록을 몰래 지운다',
        ],
        answerIndex: 2,
        explanation: '유출 인지 시 즉시 보고해야 2차 피해 차단 및 법정 통지 기한을 준수할 수 있습니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-03',
        questionNo: 1,
        question: '직장 내 장애인 인식개선 교육의 핵심 목적으로 가장 올바른 것은?',
        options: [
          '장애를 무조건 도와줘야 하는 동정의 대상으로만 바라본다',
          '장애에 대한 편견을 없애고 비장애인과 동등한 동료로 존중하며 함께 일하는 환경을 만든다',
          '장애인 직원이 없는 사업장은 교육할 필요가 없다',
          '장애인은 모든 제조·사무 업무가 불가능하다고 본다',
        ],
        answerIndex: 2,
        explanation: '장애인 고용 여부와 관계없이 전 사업장이 실시하며 동등한 동료로서의 존중이 목적입니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-03',
        questionNo: 2,
        question: '직장 내에서 장애인 근로자에게 정당한 편의 제공이란 무엇을 의미하나요?',
        options: [
          '다른 직원보다 과도한 특혜를 주는 것',
          '장애인이 동등한 조건에서 직무를 수행할 수 있도록 작업 도구·환경·의사소통 등을 합리적으로 지원하는 것',
          '장애인 근로자를 업무에서 아예 배제하는 것',
          '본인 동의 없이 임의로 부서를 강제 이동시키는 것',
        ],
        answerIndex: 2,
        explanation: '정당한 편의 제공은 동등하게 일할 수 있는 환경을 마련하는 법적 권리입니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-03',
        questionNo: 3,
        question: '장애인 동료와 함께 일할 때 지켜야 할 올바른 에티켓은?',
        options: [
          '상대방이 요청하지 않았는데 무조건 대신 다 해준다',
          '장애를 빗댄 비하 표현이나 별명을 사용하지 않고, 도움이 필요한지 먼저 정중히 물어본다',
          '대화를 피하고 다른 사람을 통해서만 전달한다',
          '장애 원인이나 개인 병력을 호기심으로 캐묻는다',
        ],
        answerIndex: 2,
        explanation: '비하 표현 금지, 직접 대화, 도움이 필요한지 먼저 묻고 존중하는 태도가 기본입니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-04',
        questionNo: 1,
        question: '근로기준법상 직장 내 괴롭힘이 성립하기 위한 3가지 핵심 요건은?',
        options: [
          '우위성 이용 · 업무상 적정범위 초과 · 신체적/정신적 고통 또는 근무환경 악화',
          '반드시 상사가 부하직원에게 폭력을 행사한 경우에만 해당한다',
          '단 한 번의 행위는 절대 직장 내 괴롭힘이 될 수 없다',
          '회사 안에서만 발생해야 하며 메신저나 회식은 제외된다',
        ],
        answerIndex: 1,
        explanation: '우위성 이용, 적정범위 초과, 고통·환경 악화가 성립하면 1회성·온라인 행위도 해당됩니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-04',
        questionNo: 2,
        question: '다음 중 직장 내 괴롭힘에 해당할 가능성이 가장 높은 행동은?',
        options: [
          '안전수칙 위반 시 작업 중지를 요청하고 올바른 절차를 안내한다',
          '정당한 이유 없이 반복적으로 폭언·욕설을 하거나 사적인 심부름·집단 따돌림을 한다',
          '업무 마감 기한을 공유하고 진행 상황을 확인한다',
          '신규 입사자에게 설비 사용법을 차분히 교육한다',
        ],
        answerIndex: 2,
        explanation: '폭언·인격 모독·사적 심부름·따돌림은 직장 내 괴롭힘에 해당합니다.',
      },
      {
        courseId: 'EDU-2026-ALWAYS-04',
        questionNo: 3,
        question: '직장 내 괴롭힘을 겪거나 목격했을 때 사업주와 직원이 취해야 할 올바른 조치는?',
        options: [
          '신고한 직원에게 인사상 불이익을 주어도 된다',
          '누구나 사내 담당자 또는 대표이사에게 신고할 수 있으며, 회사는 객관적 조사·피해자 보호·비밀유지 의무를 진다',
          '피해자가 직접 가해자와 합의할 때까지 회사는 개입하지 않는다',
          '외국인 근로자는 신고 대상에서 제외된다',
        ],
        answerIndex: 2,
        explanation: '국적과 직급에 관계없이 누구나 신고할 수 있으며 회사는 조사·보호·비밀유지 의무를 집니다.',
      },
    ],
    records: [],
  };
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      let migrated = false;
      parsed.courses = parsed.courses.map((c) => {
        if (c.videoUrl.includes('ForBiggerBlazes.mp4')) {
          migrated = true;
          return {
            ...c,
            title: '[필수] 화재 예방 및 소화기 사용법 (30초 빠른 체험 영상)',
            description:
              '사업장 내 화재 발생 시 초기 대응 및 소화기 사용 절차 교육입니다. (MP4 플레이어 테스트용 30초 샘플)',
            videoUrl: 'https://samplelib.com/preview/mp4/sample-30s.mp4',
            durationSeconds: 30,
          };
        }
        return c;
      });
      if (migrated) saveState(parsed);
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const initial = createInitialDemoState();
  saveState(initial);
  return initial;
}

function saveState(state: DemoState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export const demoStore = {
  login(code: string): { employee: Employee; courses: Course[] } {
    const state = loadState();
    const normalized = code.trim().padStart(4, '0');
    const emp = state.employees.find((e) => e.code === normalized);
    if (!emp) {
      throw new Error(
        '체험 모드에서는 1234, 5678, 0000 중 하나를 입력해 주세요. (실제 직원 번호는 Google Apps Script 연동 후 사용 가능)'
      );
    }

    const courses = state.courses
      .filter((c) => c.active !== false)
      .map((c) => {
        const quizCount = state.quizzes.filter((q) => q.courseId === c.id).length;
        const record =
          state.records.find((r) => r.courseId === c.id && r.empId === emp.empId) || null;
        return { ...c, quizCount, record };
      });

    return {
      employee: {
        empId: emp.empId,
        name: emp.name,
        position: emp.position,
        department: emp.department,
      },
      courses,
    };
  },

  getCourseDetail(
    code: string,
    courseId: string
  ): { course: Course; quizzes: QuizQuestion[]; record: TrainingRecord | null } {
    const state = loadState();
    const normalized = code.trim().padStart(4, '0');
    const emp = state.employees.find((e) => e.code === normalized);
    if (!emp) throw new Error('인증 정보를 확인할 수 없습니다.');

    const course = state.courses.find((c) => c.id === courseId);
    if (!course) throw new Error('교육 과정을 찾을 수 없습니다.');

    const quizzes = state.quizzes
      .filter((q) => q.courseId === courseId)
      .sort((a, b) => a.questionNo - b.questionNo)
      .map(({ courseId: cid, questionNo, question, options, translations }) => ({
        courseId: cid,
        questionNo,
        question,
        options,
        translations,
      }));

    const record =
      state.records.find((r) => r.courseId === courseId && r.empId === emp.empId) || null;

    return { course, quizzes, record };
  },

  saveProgress(params: {
    code: string;
    courseId: string;
    watchedSeconds: number;
    maxReachedSeconds: number;
    durationSeconds: number;
    meetCompleted?: boolean;
  }): TrainingRecord {
    const state = loadState();
    const normalized = params.code.trim().padStart(4, '0');
    const emp = state.employees.find((e) => e.code === normalized);
    if (!emp) throw new Error('인증 정보를 확인할 수 없습니다.');

    const course = state.courses.find((c) => c.id === params.courseId);
    if (!course) throw new Error('교육 과정을 찾을 수 없습니다.');

    const quizzes = state.quizzes.filter((q) => q.courseId === course.id);
    const hasQuiz = quizzes.length > 0;
    const idx = state.records.findIndex(
      (r) => r.courseId === course.id && r.empId === emp.empId
    );
    const existing = idx >= 0 ? state.records[idx] : null;

    const isMeetCompleted = course.videoType === 'meet' && Boolean(params.meetCompleted);
    const effectiveDuration = Math.max(
      course.durationSeconds || 0,
      params.durationSeconds || 0,
      existing?.durationSeconds || 0
    );
    const watchedSeconds = isMeetCompleted
      ? effectiveDuration || 3600
      : Math.max(existing?.watchedSeconds || 0, Math.round(params.watchedSeconds));
    const maxReachedSeconds = isMeetCompleted
      ? effectiveDuration || 3600
      : Math.max(existing?.maxReachedSeconds || 0, Math.round(params.maxReachedSeconds));
    const progressPercent = isMeetCompleted
      ? 100
      : effectiveDuration > 0
        ? Math.min(
            100,
            Math.round((Math.min(watchedSeconds, effectiveDuration) / effectiveDuration) * 100)
          )
        : 0;
    const videoCompleted =
      Boolean(existing?.videoCompleted) ||
      isMeetCompleted ||
      (effectiveDuration > 0 && progressPercent >= course.minWatchRatio);

    const quizPassed = Boolean(existing?.quizPassed);
    const signatureCompleted = Boolean(existing?.signatureCompleted);
    const signatureDataUrl = existing?.signatureDataUrl || '';
    const now = nowString();
    let status: TrainingRecord['status'] = '진행중';
    let completedAt = existing?.completedAt || '';

    if (videoCompleted && (!hasQuiz || quizPassed) && signatureCompleted) {
      status = '이수완료';
      if (!completedAt) completedAt = now;
    } else if (videoCompleted && (!hasQuiz || quizPassed)) {
      status = '서명대기';
    } else if (videoCompleted && hasQuiz) {
      status = '퀴즈대기';
    }

    const updated: TrainingRecord = {
      recordId: existing?.recordId || `${course.id}_${emp.empId}`,
      courseId: course.id,
      courseTitle: course.title,
      empId: emp.empId,
      name: emp.name,
      department: emp.department,
      position: emp.position,
      firstAccessAt: existing?.firstAccessAt || now,
      lastAccessAt: now,
      watchedSeconds,
      maxReachedSeconds,
      durationSeconds: effectiveDuration,
      progressPercent,
      videoCompleted,
      quizScore: existing?.quizScore || 0,
      quizTotal: quizzes.length,
      quizPassed,
      status,
      completedAt,
      signatureCompleted,
      signatureDataUrl,
    };

    if (idx >= 0) {
      state.records[idx] = updated;
    } else {
      state.records.push(updated);
    }
    saveState(state);
    return updated;
  },

  submitQuiz(params: {
    code: string;
    courseId: string;
    answers: number[];
  }): { quizResult: QuizSubmitResult; record: TrainingRecord } {
    const state = loadState();
    const normalized = params.code.trim().padStart(4, '0');
    const emp = state.employees.find((e) => e.code === normalized);
    if (!emp) throw new Error('인증 정보를 확인할 수 없습니다.');

    const course = state.courses.find((c) => c.id === params.courseId);
    if (!course) throw new Error('교육 과정을 찾을 수 없습니다.');

    const quizzes = state.quizzes
      .filter((q) => q.courseId === course.id)
      .sort((a, b) => a.questionNo - b.questionNo);
    const idx = state.records.findIndex(
      (r) => r.courseId === course.id && r.empId === emp.empId
    );
    const existing = idx >= 0 ? state.records[idx] : null;
    if (!existing || !existing.videoCompleted) {
      throw new Error('영상을 기준 시청률 이상 시청한 후 퀴즈를 제출할 수 있습니다.');
    }

    let correctCount = 0;
    const results = quizzes.map((q, i) => {
      const selected = Number(params.answers[i] || 0);
      const correctAnswer = q.answerIndex || 1;
      const isCorrect = selected === correctAnswer;
      if (isCorrect) correctCount += 1;
      return {
        questionNo: q.questionNo,
        selected,
        correctAnswer,
        isCorrect,
        explanation: q.explanation || '',
      };
    });

    const total = quizzes.length;
    const scorePercent = Math.round((correctCount / total) * 100);
    const passThreshold = Math.max(70, course.passScorePercent || 70);
    const passed = scorePercent >= passThreshold;
    const now = nowString();
    const finalPassed = existing.quizPassed || passed;
    const signatureCompleted = Boolean(existing.signatureCompleted);
    const currentAttempts = (existing.quizAttempts || 0) + 1;
    const requireRewatch = !finalPassed && currentAttempts >= 3;

    const updated: TrainingRecord = {
      ...existing,
      lastAccessAt: now,
      watchedSeconds: requireRewatch ? 0 : existing.watchedSeconds,
      maxReachedSeconds: requireRewatch ? 0 : existing.maxReachedSeconds,
      progressPercent: requireRewatch ? 0 : existing.progressPercent,
      videoCompleted: requireRewatch ? false : true,
      quizScore: Math.max(existing.quizScore || 0, correctCount),
      quizTotal: total,
      quizPassed: finalPassed,
      quizAttempts: requireRewatch ? 0 : currentAttempts,
      status: requireRewatch
        ? '진행중'
        : finalPassed
          ? signatureCompleted
            ? '이수완료'
            : '서명대기'
          : '퀴즈대기',
      completedAt: existing.completedAt || (finalPassed && signatureCompleted ? now : ''),
    };

    state.records[idx] = updated;
    saveState(state);

    return {
      quizResult: {
        correctCount,
        total,
        scorePercent,
        passScorePercent: passThreshold,
        passed,
        attemptsUsed: currentAttempts,
        maxAttempts: 3,
        remainingAttempts: Math.max(0, 3 - currentAttempts),
        requireRewatch,
        results,
      },
      record: updated,
    };
  },

  submitSignature(params: {
    code: string;
    courseId: string;
    signatureDataUrl: string;
  }): TrainingRecord {
    const state = loadState();
    const normalized = params.code.trim().padStart(4, '0');
    const emp = state.employees.find((e) => e.code === normalized);
    if (!emp) throw new Error('인증 정보를 확인할 수 없습니다.');

    const course = state.courses.find((c) => c.id === params.courseId);
    if (!course) throw new Error('교육 과정을 찾을 수 없습니다.');

    const quizzes = state.quizzes.filter((q) => q.courseId === course.id);
    const hasQuiz = quizzes.length > 0;
    const idx = state.records.findIndex(
      (r) => r.courseId === course.id && r.empId === emp.empId
    );
    const existing = idx >= 0 ? state.records[idx] : null;
    if (!existing || !existing.videoCompleted) {
      throw new Error('영상 시청을 먼저 완료해 주세요.');
    }
    if (hasQuiz && !existing.quizPassed) {
      throw new Error('이수 확인 퀴즈를 먼저 통과해 주세요.');
    }

    const now = nowString();
    const updated: TrainingRecord = {
      ...existing,
      lastAccessAt: now,
      status: '이수완료',
      completedAt: existing.completedAt || now,
      signatureCompleted: true,
      signatureDataUrl: params.signatureDataUrl,
    };
    state.records[idx] = updated;
    saveState(state);
    return updated;
  },

  getMyCertificates(code: string): { certificates: KoshaCertificate[]; koshaLinks: KoshaLinks } {
    const state = loadState();
    const normalized = code.trim().padStart(4, '0');
    const emp = state.employees.find((e) => e.code === normalized);
    if (!emp) throw new Error('인증 정보를 확인할 수 없습니다.');
    return {
      certificates: (state.certificates || []).filter((c) => c.empId === emp.empId),
      koshaLinks: state.koshaLinks || {
        production: 'https://edu.kosha.or.kr/',
        office: '',
        supervisor: '',
      },
    };
  },

  adminSaveKoshaLinks(adminPin: string, koshaLinks: KoshaLinks): KoshaLinks {
    this.adminLogin(adminPin);
    const state = loadState();
    const next: KoshaLinks = {
      production: koshaLinks.production.trim() || 'https://edu.kosha.or.kr/',
      office: koshaLinks.office.trim(),
      supervisor: koshaLinks.supervisor.trim(),
    };
    state.koshaLinks = next;
    saveState(state);
    return next;
  },

  submitCertificate(params: {
    code: string;
    trainingType: string;
    courseName: string;
    hours: number;
    completedDate: string;
    fileName: string;
    mimeType: string;
    fileBase64: string;
  }): KoshaCertificate {
    const state = loadState();
    const normalized = params.code.trim().padStart(4, '0');
    const emp = state.employees.find((e) => e.code === normalized);
    if (!emp) throw new Error('인증 정보를 확인할 수 없습니다.');

    const cert: KoshaCertificate = {
      id: `CERT-${Date.now()}`,
      submittedAt: nowString(),
      empId: emp.empId,
      name: emp.name,
      department: emp.department,
      position: emp.position,
      nationality: emp.nationality || '내국인',
      trainingType: params.trainingType,
      courseName: params.courseName,
      hours: params.hours,
      completedDate: params.completedDate,
      fileName: params.fileName,
      fileType: params.mimeType,
      fileUrl: `data:${params.mimeType};base64,${params.fileBase64}`,
      approvalStatus: '검토대기',
      adminMemo: '',
    };
    state.certificates = [cert, ...(state.certificates || [])];
    saveState(state);
    return cert;
  },

  adminUpdateCertificate(
    adminPin: string,
    certId: string,
    approvalStatus: CertApprovalStatus,
    adminMemo: string
  ) {
    this.adminLogin(adminPin);
    const state = loadState();
    const target = (state.certificates || []).find((c) => c.id === certId);
    if (!target) throw new Error('수료증 제출 내역을 찾을 수 없습니다.');
    target.approvalStatus = approvalStatus;
    target.adminMemo = adminMemo;
    saveState(state);
    return { certId, approvalStatus };
  },

  adminLogin(adminPin: string) {
    const savedPin = localStorage.getItem('dongwoo_demo_admin_pin') || DEMO_ADMIN_PIN;
    if (adminPin.trim() !== savedPin) {
      throw new Error('관리자 비밀번호가 올바르지 않습니다.');
    }
    return true;
  },

  adminChangePin(currentPin: string, newPin: string) {
    this.adminLogin(currentPin);
    localStorage.setItem('dongwoo_demo_admin_pin', newPin.trim());
    return { message: '관리자 비밀번호가 변경되었습니다. (체험 모드)' };
  },

  adminResetPin(newPin: string) {
    const next = newPin.trim() || DEMO_ADMIN_PIN;
    localStorage.setItem('dongwoo_demo_admin_pin', next);
    return {
      message: newPin.trim()
        ? '새 관리자 비밀번호로 초기화되었습니다. (체험 모드)'
        : '관리자 비밀번호가 기본값(admin2026)으로 초기화되었습니다. (체험 모드)',
    };
  },

  adminDashboard(adminPin: string): AdminDashboardData {
    this.adminLogin(adminPin);
    const state = loadState();
    return {
      spreadsheetUrl:
        'https://docs.google.com/spreadsheets/d/1fU9C2zDudTDcUKI8OGQZlQtt3hDxspVzHBgDSJCfKiI/edit',
      employeeSyncReady: true,
      employees: state.employees.map((e) => ({
        empId: e.empId,
        name: e.name,
        position: e.position,
        department: e.department,
        status: e.status,
        maskedCode: `**${e.code.slice(-2)}`,
      })),
      courses: state.courses.map((c) => ({
        ...c,
        quizzes: state.quizzes.filter((q) => q.courseId === c.id),
      })),
      records: state.records,
      certificates: state.certificates || [],
      koshaLinks: state.koshaLinks || {
        production: 'https://edu.kosha.or.kr/',
        office: '',
        supervisor: '',
      },
    };
  },

  adminSaveCourse(
    adminPin: string,
    course: Partial<Course>,
    quizzes: Array<{
      question: string;
      options: string[];
      answerIndex: number;
      explanation: string;
    }>
  ) {
    this.adminLogin(adminPin);
    const state = loadState();
    const courseId =
      (course.id || '').trim() || `EDU-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(10 + Math.random() * 89)}`;

    const nextCourse: Course = {
      id: courseId,
      title: (course.title || '').trim(),
      description: (course.description || '').trim(),
      videoType: course.videoType || 'youtube',
      videoUrl: (course.videoUrl || '').trim(),
      durationSeconds: Number(course.durationSeconds || 0),
      minWatchRatio: Number(course.minWatchRatio || 90),
      passScorePercent: Number(course.passScorePercent || 60),
      dueDate: course.dueDate || '',
      category: course.category || '정기안전교육',
      active: course.active !== false,
      createdAt: course.createdAt || new Date().toISOString().slice(0, 10),
    };

    const existingIdx = state.courses.findIndex((c) => c.id === courseId);
    if (existingIdx >= 0) {
      state.courses[existingIdx] = nextCourse;
    } else {
      state.courses.unshift(nextCourse);
    }

    state.quizzes = state.quizzes.filter((q) => q.courseId !== courseId);
    quizzes.forEach((q, idx) => {
      state.quizzes.push({
        courseId,
        questionNo: idx + 1,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()),
        answerIndex: Number(q.answerIndex || 1),
        explanation: q.explanation.trim(),
      });
    });

    saveState(state);
    return { courseId };
  },

  adminToggleCourse(adminPin: string, courseId: string) {
    this.adminLogin(adminPin);
    const state = loadState();
    const target = state.courses.find((c) => c.id === courseId);
    if (!target) throw new Error('교육을 찾을 수 없습니다.');
    target.active = target.active === false;
    saveState(state);
    return { courseId, active: target.active };
  },
};
