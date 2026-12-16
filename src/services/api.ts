import type {
  AdminDashboardData,
  CertApprovalStatus,
  Course,
  Employee,
  HealthResponse,
  KoshaCertificate,
  KoshaLinks,
  QuizQuestion,
  QuizSubmitResult,
  TrainingRecord,
} from '../types';
import { demoStore } from './demoStore';

const API_URL_STORAGE_KEY = 'dongwoo_gas_api_url';

export function getApiUrl(): string {
  const fromStorage = localStorage.getItem(API_URL_STORAGE_KEY)?.trim() || '';
  if (fromStorage) return fromStorage;
  const fromEnv = (import.meta.env.VITE_GAS_API_URL as string | undefined)?.trim() || '';
  return fromEnv;
}

export function setApiUrl(url: string) {
  const cleaned = url.trim();
  if (!cleaned) {
    localStorage.removeItem(API_URL_STORAGE_KEY);
  } else {
    localStorage.setItem(API_URL_STORAGE_KEY, cleaned);
  }
}

export function isLiveMode(): boolean {
  return Boolean(getApiUrl());
}

async function postGas<T>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  const url = getApiUrl();
  if (!url) {
    throw new Error('Google Apps Script URL이 설정되지 않았습니다.');
  }

  const res = await fetch(url, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({ action, ...payload }),
  });

  if (!res.ok) {
    throw new Error(`서버 응답 오류 (HTTP ${res.status})`);
  }

  const data = (await res.json()) as { ok?: boolean; error?: string } & T;
  if (!data.ok) {
    throw new Error(data.error || '요청을 처리하지 못했습니다.');
  }
  return data;
}

export const api = {
  async testConnection(targetUrl: string): Promise<HealthResponse> {
    const cleaned = targetUrl.trim();
    if (!cleaned) {
      return { ok: false, error: 'Apps Script 웹 앱 URL을 입력해 주세요.' };
    }
    try {
      const res = await fetch(cleaned, { method: 'GET', redirect: 'follow' });
      if (!res.ok) {
        return { ok: false, error: `HTTP ${res.status} 오류가 발생했습니다.` };
      }
      return (await res.json()) as HealthResponse;
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? `연결 실패: ${err.message}`
            : '연결에 실패했습니다. 배포 권한(모든 사용자)을 확인해 주세요.',
      };
    }
  },

  async login(code: string): Promise<{ employee: Employee; courses: Course[] }> {
    if (!isLiveMode()) {
      return demoStore.login(code);
    }
    const res = await postGas<{ employee: Employee; courses: Course[] }>('login', { code });
    return { employee: res.employee, courses: res.courses };
  },

  async getCourseDetail(
    code: string,
    courseId: string
  ): Promise<{ course: Course; quizzes: QuizQuestion[]; record: TrainingRecord | null }> {
    if (!isLiveMode()) {
      return demoStore.getCourseDetail(code, courseId);
    }
    const res = await postGas<{
      course: Course;
      quizzes: QuizQuestion[];
      record: TrainingRecord | null;
    }>('getCourseDetail', { code, courseId });
    return { course: res.course, quizzes: res.quizzes, record: res.record };
  },

  async saveProgress(params: {
    code: string;
    courseId: string;
    watchedSeconds: number;
    maxReachedSeconds: number;
    durationSeconds: number;
    meetCompleted?: boolean;
  }): Promise<TrainingRecord> {
    if (!isLiveMode()) {
      return demoStore.saveProgress(params);
    }
    const res = await postGas<{ record: TrainingRecord }>('saveProgress', params);
    return res.record;
  },

  async submitQuiz(params: {
    code: string;
    courseId: string;
    answers: number[];
  }): Promise<{ quizResult: QuizSubmitResult; record: TrainingRecord }> {
    if (!isLiveMode()) {
      return demoStore.submitQuiz(params);
    }
    const res = await postGas<{ quizResult: QuizSubmitResult; record: TrainingRecord }>(
      'submitQuiz',
      params
    );
    return { quizResult: res.quizResult, record: res.record };
  },

  async submitSignature(params: {
    code: string;
    courseId: string;
    signatureDataUrl: string;
  }): Promise<TrainingRecord> {
    if (!isLiveMode()) {
      return demoStore.submitSignature(params);
    }
    const res = await postGas<{ record: TrainingRecord }>('submitSignature', params);
    return res.record;
  },

  async getMyCertificates(
    code: string
  ): Promise<{ certificates: KoshaCertificate[]; koshaLinks: KoshaLinks }> {
    if (!isLiveMode()) {
      return demoStore.getMyCertificates(code);
    }
    const res = await postGas<{ certificates: KoshaCertificate[]; koshaLinks?: KoshaLinks }>(
      'getMyCertificates',
      { code }
    );
    return {
      certificates: res.certificates || [],
      koshaLinks: res.koshaLinks || {
        production: 'https://edu.kosha.or.kr/',
        office: '',
        supervisor: '',
      },
    };
  },

  async adminSaveKoshaLinks(adminPin: string, koshaLinks: KoshaLinks): Promise<KoshaLinks> {
    if (!isLiveMode()) {
      return demoStore.adminSaveKoshaLinks(adminPin, koshaLinks);
    }
    const res = await postGas<{ koshaLinks: KoshaLinks }>('adminSaveKoshaLinks', {
      adminPin,
      koshaLinks,
    });
    return res.koshaLinks;
  },

  async submitCertificate(params: {
    code: string;
    trainingType: string;
    courseName: string;
    hours: number;
    completedDate: string;
    fileName: string;
    mimeType: string;
    fileBase64: string;
  }): Promise<KoshaCertificate> {
    if (!isLiveMode()) {
      return demoStore.submitCertificate(params);
    }
    const res = await postGas<{ certificate: KoshaCertificate }>('submitCertificate', params);
    return res.certificate;
  },

  async adminUpdateCertificate(
    adminPin: string,
    certId: string,
    approvalStatus: CertApprovalStatus,
    adminMemo: string
  ): Promise<{ certId: string; approvalStatus: CertApprovalStatus }> {
    if (!isLiveMode()) {
      return demoStore.adminUpdateCertificate(adminPin, certId, approvalStatus, adminMemo);
    }
    return await postGas<{ certId: string; approvalStatus: CertApprovalStatus }>(
      'adminUpdateCertificate',
      { adminPin, certId, approvalStatus, adminMemo }
    );
  },

  async adminLogin(adminPin: string): Promise<boolean> {
    if (!isLiveMode()) {
      return demoStore.adminLogin(adminPin);
    }
    await postGas('adminLogin', { adminPin });
    return true;
  },

  async adminChangePin(adminPin: string, newPin: string): Promise<{ message: string }> {
    if (!isLiveMode()) {
      return demoStore.adminChangePin(adminPin, newPin);
    }
    const res = await postGas<{ message: string }>('adminChangePin', { adminPin, newPin });
    return { message: res.message || '관리자 비밀번호가 변경되었습니다.' };
  },

  async adminResetPin(newPin: string): Promise<{ message: string }> {
    if (!isLiveMode()) {
      return demoStore.adminResetPin(newPin);
    }
    const res = await postGas<{ message: string }>('adminResetPin', { newPin });
    return { message: res.message || '관리자 비밀번호가 초기화되었습니다.' };
  },

  async adminDashboard(adminPin: string): Promise<AdminDashboardData> {
    if (!isLiveMode()) {
      return demoStore.adminDashboard(adminPin);
    }
    return await postGas<AdminDashboardData>('adminDashboard', { adminPin });
  },

  async adminSaveCourse(
    adminPin: string,
    course: Partial<Course>,
    quizzes: Array<{
      question: string;
      options: string[];
      answerIndex: number;
      explanation: string;
    }>
  ): Promise<{ courseId: string }> {
    if (!isLiveMode()) {
      return demoStore.adminSaveCourse(adminPin, course, quizzes);
    }
    return await postGas<{ courseId: string }>('adminSaveCourse', {
      adminPin,
      course,
      quizzes,
    });
  },

  async adminToggleCourse(
    adminPin: string,
    courseId: string
  ): Promise<{ courseId: string; active: boolean }> {
    if (!isLiveMode()) {
      return demoStore.adminToggleCourse(adminPin, courseId);
    }
    return await postGas<{ courseId: string; active: boolean }>('adminToggleCourse', {
      adminPin,
      courseId,
    });
  },
};
