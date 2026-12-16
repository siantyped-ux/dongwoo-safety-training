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

const STORAGE_KEY = 'dongwoo_safety_demo_v2';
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
    ],
    quizzes: [
      {
        courseId: 'EDU-2026-MEET-01',
        questionNo: 1,
        question: 'Google Meet 비대면 실시간 안전교육 참석 시 올바른 수강 태도는?',
        options: [
          '카메라를 끄고 작업 또는 운전하면서 듣는다',
          '안전한 장소에서 카메라(얼굴)를 켜고 강사 안내와 영상 시청에 집중한다',
          '다른 직원에게 대신 접속해 달라고 부탁한다',
          '입장만 하고 바로 나간다',
        ],
        answerIndex: 2,
        explanation:
          '비대면 실시간 교육은 작업·운전 중 수강이 금지되며, 카메라를 켜고 출석 확인 및 양방향 질의응답에 참여해야 법정 교육으로 인정됩니다.',
      },
      {
        courseId: 'EDU-2026-MEET-01',
        questionNo: 2,
        question: '작업 중 설비 이상이나 위험 요인을 발견했을 때 가장 먼저 해야 할 행동은?',
        options: [
          '가동 중인 상태에서 직접 손으로 점검한다',
          '비상정지 버튼을 눌러 설비를 정지한 뒤 즉시 관리자에게 보고한다',
          '작업이 끝날 때까지 그대로 사용한다',
          '말하지 않고 자리를 비운다',
        ],
        answerIndex: 2,
        explanation:
          '설비 이상 시 반드시 비상정지 및 전원 차단(LOTO) 후 관리자에게 즉시 보고해야 협착·감전 사고를 예방할 수 있습니다.',
      },
      {
        courseId: 'EDU-2026-MEET-01',
        questionNo: 3,
        question: '실시간 안전교육 종료 후 이수 완료를 위해 반드시 완료해야 하는 절차는?',
        options: [
          '교육만 듣고 그냥 창을 닫는다',
          '웹앱으로 돌아와 참석 확인 후 퀴즈(70점 이상)와 본인 전자서명을 완료한다',
          '서명은 다음 달에 몰아서 한다',
          '퀴즈는 생략해도 된다',
        ],
        answerIndex: 2,
        explanation:
          '출석(Google Meet), 확인 퀴즈(70점 이상), 본인 자필 전자서명까지 완료해야 법정 안전보건교육 이수 증빙이 완성됩니다.',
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
      .map(({ courseId: cid, questionNo, question, options }) => ({
        courseId: cid,
        questionNo,
        question,
        options,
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
