import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  KeyRound,
  Link2,
  Lock,
  Loader2,
  PenTool,
  Plus,
  Printer,
  RefreshCw,
  Save,
  ToggleLeft,
  ToggleRight,
  Users,
  Video,
} from 'lucide-react';
import { api } from '../services/api';
import type { AdminDashboardData, CompletionStatus, Course, KoshaLinks } from '../types';
import { exportTrainingExcel } from '../utils/excelExport';
import { formatKoreanDuration } from '../utils/format';
import { AdminPinModal } from './AdminPinModal';
import { CourseEditorModal } from './CourseEditorModal';
import { TrainingReportModal } from './TrainingReportModal';
import { StatusBadge } from './ui/StatusBadge';

interface AdminDashboardViewProps {
  isLive: boolean;
}

export function AdminDashboardView({ isLive }: AdminDashboardViewProps) {
  const [adminPin, setAdminPin] = useState('');
  const [authedPin, setAuthedPin] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'status' | 'certificates' | 'courses'>('status');
  const [updatingCertId, setUpdatingCertId] = useState<string>('');
  const [copiedCourseId, setCopiedCourseId] = useState<string>('');
  const [koshaLinks, setKoshaLinks] = useState<KoshaLinks>({
    production: 'https://edu.kosha.or.kr/',
    office: '',
    supervisor: '',
  });
  const [savingLinks, setSavingLinks] = useState(false);
  const [linksSavedNotice, setLinksSavedNotice] = useState('');

  const [selectedCourseId, setSelectedCourseId] = useState<string>('ALL');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [pinModalMode, setPinModalMode] = useState<'change' | 'reset' | null>(null);

  const loadDashboard = async (pin: string) => {
    setLoading(true);
    try {
      const res = await api.adminDashboard(pin);
      setData(res);
      if (res.koshaLinks) {
        setKoshaLinks(res.koshaLinks);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCourseLink = async (courseId: string) => {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const directUrl = `${baseUrl}?course=${encodeURIComponent(courseId)}`;
    try {
      await navigator.clipboard.writeText(directUrl);
      setCopiedCourseId(courseId);
      window.setTimeout(() => setCopiedCourseId(''), 2500);
    } catch {
      window.prompt('아래 특정 교육 직통 링크를 복사해 직원에게 공유하세요:', directUrl);
    }
  };

  const handleSaveKoshaLinks = async (e: FormEvent) => {
    e.preventDefault();
    setSavingLinks(true);
    setLinksSavedNotice('');
    try {
      const saved = await api.adminSaveKoshaLinks(authedPin, koshaLinks);
      setKoshaLinks(saved);
      setLinksSavedNotice('지정된 공단 교육 링크가 저장되어 직원 화면에 즉시 반영되었습니다.');
    } finally {
      setSavingLinks(false);
    }
  };

  useEffect(() => {
    if (authedPin) {
      void loadDashboard(authedPin);
    }
  }, [authedPin]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      await api.adminLogin(adminPin);
      setAuthedPin(adminPin);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : '인증에 실패했습니다.');
    } finally {
      setAuthLoading(false);
    }
  };

  const departments = useMemo(() => {
    if (!data) return [];
    const set = new Set<string>();
    data.employees.forEach((e) => {
      set.add(e.department || '미지정');
    });
    return Array.from(set);
  }, [data]);

  const matrixRows = useMemo(() => {
    if (!data) return [];
    const targetCourses =
      selectedCourseId === 'ALL'
        ? data.courses.filter((c) => c.active !== false)
        : data.courses.filter((c) => c.id === selectedCourseId);

    const recordMap = new Map<string, (typeof data.records)[number]>();
    data.records.forEach((r) => {
      recordMap.set(`${r.courseId}_${r.empId}`, r);
    });

    const rows: Array<{
      key: string;
      empId: string;
      name: string;
      department: string;
      position: string;
      courseId: string;
      courseTitle: string;
      status: CompletionStatus;
      progressPercent: number;
      watchedSeconds: number;
      quizScoreText: string;
      signatureCompleted: boolean;
      completedAt: string;
    }> = [];

    data.employees.forEach((emp) => {
      const dept = emp.department || '미지정';
      if (selectedDept !== 'ALL' && dept !== selectedDept) return;

      targetCourses.forEach((course) => {
        const rec = recordMap.get(`${course.id}_${emp.empId}`);
        const status: CompletionStatus = rec?.status ?? '미수강';
        if (selectedStatus !== 'ALL' && status !== selectedStatus) return;

        rows.push({
          key: `${course.id}_${emp.empId}`,
          empId: emp.empId,
          name: emp.name,
          department: dept,
          position: emp.position || '-',
          courseId: course.id,
          courseTitle: course.title,
          status,
          progressPercent: rec?.progressPercent ?? 0,
          watchedSeconds: rec?.watchedSeconds ?? 0,
          quizScoreText:
            rec && rec.quizTotal > 0 ? `${rec.quizScore}/${rec.quizTotal}` : '-',
          signatureCompleted: Boolean(rec?.signatureCompleted),
          completedAt: rec?.completedAt || '-',
        });
      });
    });

    return rows;
  }, [data, selectedCourseId, selectedDept, selectedStatus]);

  if (!authedPin) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-8">
        <div className="rounded-3xl border border-surface-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-700 text-white">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-ink-900">관리자 전용 로그인</h1>
            <p className="mt-1 text-xs text-ink-500">
              이수 현황 조회, 엑셀 다운로드 및 교육 과정 관리를 위해 비밀번호를 입력해 주세요.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="password"
              value={adminPin}
              onChange={(e) => {
                setAuthError('');
                setAdminPin(e.target.value);
              }}
              placeholder="관리자 비밀번호 입력"
              className="w-full rounded-xl border border-surface-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />

            {authError && (
              <div className="rounded-xl border border-danger-600/20 bg-danger-50 px-3.5 py-2 text-xs font-medium text-danger-700">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading || !adminPin.trim()}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 text-sm font-bold text-white transition hover:bg-brand-800 disabled:opacity-50"
            >
              {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              관리자 화면 들어가기
            </button>
          </form>

          <div className="mt-4 flex flex-col items-center gap-2 text-center text-xs text-ink-500">
            <button
              type="button"
              onClick={() => setPinModalMode('reset')}
              className="font-semibold text-brand-700 underline hover:text-brand-800"
            >
              비밀번호를 잊으셨나요? (비상 초기화)
            </button>
            <p className="text-[11px] text-ink-400">
              초기 기본 비밀번호: <code>admin2026</code> (로그인 후 상단에서 변경 가능)
            </p>
          </div>
        </div>

        {pinModalMode === 'reset' && (
          <AdminPinModal
            mode="reset"
            onClose={() => setPinModalMode(null)}
            onPinUpdated={(nextPin) => {
              setAdminPin(nextPin);
              setAuthError('');
            }}
          />
        )}
      </div>
    );
  }

  const activeCourses = data?.courses.filter((c) => c.active !== false) || [];
  const totalSlots = (data?.employees.length || 0) * activeCourses.length;
  const completedSlots =
    data?.records.filter(
      (r) => r.status === '이수완료' && activeCourses.some((c) => c.id === r.courseId)
    ).length || 0;
  const avgRate = totalSlots > 0 ? Math.round((completedSlots / totalSlots) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* 상단 타이틀 & 액션 */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-ink-900 sm:text-2xl">
            안전교육 관리자 대시보드
          </h1>
          <p className="mt-1 text-xs text-ink-500">
            {isLive
              ? '구글 스프레드시트와 실시간 연동 중입니다.'
              : '로컬 체험 모드 데이터입니다. (구글 시트 연동 시 실제 직원 17명이 표시됩니다)'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadDashboard(authedPin)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-100"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            새로고침
          </button>

          {data?.spreadsheetUrl && (
            <a
              href={data.spreadsheetUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-100"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-safe-600" />
              구글 시트 열기
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          <button
            type="button"
            onClick={() => setPinModalMode('change')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-surface-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-100"
          >
            <KeyRound className="h-3.5 w-3.5 text-brand-600" />
            비밀번호 변경
          </button>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            disabled={!data || data.courses.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-brand-800 disabled:opacity-50"
          >
            <Printer className="h-3.5 w-3.5" />
            교육일지 인쇄 / PDF
          </button>

          <button
            type="button"
            onClick={() => {
              if (!data) return;
              void exportTrainingExcel(
                data.employees,
                data.courses,
                data.records,
                selectedCourseId,
                data.certificates || []
              );
            }}
            disabled={!data}
            className="inline-flex items-center gap-1.5 rounded-xl bg-safe-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-safe-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            엑셀(.xlsx) 다운로드
          </button>
        </div>
      </div>

      {/* 요약 지표 카드 */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-surface-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>재직 대상 직원</span>
            <Users className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-ink-900">
            {data?.employees.length ?? 0}
            <span className="ml-1 text-xs font-medium text-ink-500">명</span>
          </p>
        </div>

        <div className="rounded-2xl border border-surface-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>진행 중인 교육</span>
            <Video className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-ink-900">
            {activeCourses.length}
            <span className="ml-1 text-xs font-medium text-ink-500">건</span>
          </p>
        </div>

        <div className="rounded-2xl border border-surface-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>총 이수완료</span>
            <CheckCircle2 className="h-4 w-4 text-safe-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-safe-700">
            {completedSlots}
            <span className="ml-1 text-xs font-medium text-ink-500">/ {totalSlots}건</span>
          </p>
        </div>

        <div className="rounded-2xl border border-surface-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>전체 이수율</span>
            <FileSpreadsheet className="h-4 w-4 text-warn-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-brand-700">{avgRate}%</p>
        </div>
      </div>

      {/* 탭 메뉴 */}
      <div className="mt-6 flex items-center justify-between border-b border-surface-200">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('status')}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
              activeTab === 'status'
                ? 'border-brand-700 text-brand-700'
                : 'border-transparent text-ink-500 hover:text-ink-800'
            }`}
          >
            직원별 이수 현황표
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('certificates')}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
              activeTab === 'certificates'
                ? 'border-brand-700 text-brand-700'
                : 'border-transparent text-ink-500 hover:text-ink-800'
            }`}
          >
            공단 수료증 관리 ({data?.certificates?.length ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('courses')}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
              activeTab === 'courses'
                ? 'border-brand-700 text-brand-700'
                : 'border-transparent text-ink-500 hover:text-ink-800'
            }`}
          >
            교육 과정 · 퀴즈 관리 ({data?.courses.length ?? 0})
          </button>
        </div>

        {activeTab === 'courses' && (
          <button
            type="button"
            onClick={() => {
              setEditingCourse(null);
              setEditorOpen(true);
            }}
            className="mb-1.5 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-800"
          >
            <Plus className="h-3.5 w-3.5" />
            새 교육 등록
          </button>
        )}
      </div>

      {/* 탭 1: 이수 현황표 */}
      {activeTab === 'status' && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs font-medium text-ink-700 outline-none focus:border-brand-500"
            >
              <option value="ALL">전체 활성 교육</option>
              {data?.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs font-medium text-ink-700 outline-none focus:border-brand-500"
            >
              <option value="ALL">전체 부서</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs font-medium text-ink-700 outline-none focus:border-brand-500"
            >
              <option value="ALL">전체 상태</option>
              <option value="이수완료">이수완료</option>
              <option value="서명대기">서명대기</option>
              <option value="퀴즈대기">퀴즈대기</option>
              <option value="진행중">진행중</option>
              <option value="미수강">미수강</option>
            </select>

            <span className="ml-auto text-xs text-ink-500">총 {matrixRows.length}건 표시</span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-surface-200 bg-white shadow-xs">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-surface-200 bg-surface-50 text-ink-600">
                  <th className="px-4 py-3 font-semibold">사번 / 이름</th>
                  <th className="px-4 py-3 font-semibold">부서 · 직급</th>
                  <th className="px-4 py-3 font-semibold">교육명</th>
                  <th className="px-4 py-3 font-semibold">시청 진도</th>
                  <th className="px-4 py-3 font-semibold">퀴즈</th>
                  <th className="px-4 py-3 font-semibold">전자서명</th>
                  <th className="px-4 py-3 font-semibold">상태</th>
                  <th className="px-4 py-3 font-semibold">이수 완료 시각</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {matrixRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-ink-500">
                      조건에 해당하는 기록이 없습니다.
                    </td>
                  </tr>
                ) : (
                  matrixRows.map((row) => (
                    <tr key={row.key} className="hover:bg-surface-50/70">
                      <td className="px-4 py-3 font-semibold text-ink-900">
                        {row.name}{' '}
                        <span className="font-normal text-ink-400">({row.empId})</span>
                      </td>
                      <td className="px-4 py-3 text-ink-600">
                        {row.department} · {row.position}
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-ink-800">
                        {row.courseTitle}
                      </td>
                      <td className="px-4 py-3 text-ink-700">
                        <span className="font-semibold">{row.progressPercent}%</span>
                        <span className="ml-1 text-ink-400">
                          ({formatKoreanDuration(row.watchedSeconds)})
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink-700">{row.quizScoreText}</td>
                      <td className="px-4 py-3">
                        {row.signatureCompleted ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-safe-700">
                            <PenTool className="h-3 w-3" />
                            서명완료
                          </span>
                        ) : (
                          <span className="text-ink-400">미서명</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-4 py-3 text-ink-500">{row.completedAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 탭 2: 안전보건공단 수료증 관리 */}
      {activeTab === 'certificates' && (
        <div className="mt-4 space-y-4">
          {/* 직무별 특정 공단 무료교육 링크 지정 */}
          <form
            onSubmit={handleSaveKoshaLinks}
            className="rounded-2xl border border-brand-200 bg-white p-4 shadow-xs sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink-900">
                  <Link2 className="h-4 w-4 text-brand-600" />
                  직무별 특정 공단 무료교육 링크 붙여넣기
                </h3>
                <p className="mt-0.5 text-xs text-ink-500">
                  안전보건공단(<code>edu.kosha.or.kr</code>)에서 특정 과정을 골라 링크를 붙여넣으면
                  직원 화면에 바로가기 버튼이 자동으로 표시됩니다.
                </p>
              </div>
              <button
                type="submit"
                disabled={savingLinks}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50"
              >
                {savingLinks ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                링크 저장
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-ink-700">
                  생산직 지정 공단교육 링크
                </label>
                <input
                  type="url"
                  value={koshaLinks.production}
                  onChange={(e) =>
                    setKoshaLinks((prev) => ({ ...prev, production: e.target.value }))
                  }
                  placeholder="https://edu.kosha.or.kr/..."
                  className="mt-1 w-full rounded-xl border border-surface-200 px-3 py-2 text-xs outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-700">
                  사무직 지정 공단교육 링크 (선택)
                </label>
                <input
                  type="url"
                  value={koshaLinks.office}
                  onChange={(e) =>
                    setKoshaLinks((prev) => ({ ...prev, office: e.target.value }))
                  }
                  placeholder="https://edu.kosha.or.kr/..."
                  className="mt-1 w-full rounded-xl border border-surface-200 px-3 py-2 text-xs outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-700">
                  관리감독자 지정 교육 링크 (선택)
                </label>
                <input
                  type="url"
                  value={koshaLinks.supervisor}
                  onChange={(e) =>
                    setKoshaLinks((prev) => ({ ...prev, supervisor: e.target.value }))
                  }
                  placeholder="https://edu.kosha.or.kr/..."
                  className="mt-1 w-full rounded-xl border border-surface-200 px-3 py-2 text-xs outline-none focus:border-brand-500"
                />
              </div>
            </div>

            {linksSavedNotice && (
              <p className="text-xs font-semibold text-safe-700">{linksSavedNotice}</p>
            )}
          </form>

          <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-4 text-xs text-brand-900">
            <strong>법정 정기교육 공식 증빙 관리:</strong> 직원들이 안전보건공단 무료
            인터넷교육센터(<code>edu.kosha.or.kr</code>)에서 이수하고 제출한 수료증 원본은
            구글 드라이브 <code>(주)동우프론테크 안전교육 수료증</code> 폴더에 자동 보관됩니다.
          </div>

          <div className="overflow-x-auto rounded-2xl border border-surface-200 bg-white shadow-xs">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-surface-200 bg-surface-50 text-ink-600">
                  <th className="px-4 py-3 font-semibold">제출자</th>
                  <th className="px-4 py-3 font-semibold">법정 교육 구분 / 과정명</th>
                  <th className="px-4 py-3 font-semibold">인정시간</th>
                  <th className="px-4 py-3 font-semibold">수료일자</th>
                  <th className="px-4 py-3 font-semibold">증빙 파일</th>
                  <th className="px-4 py-3 font-semibold">승인 상태</th>
                  <th className="px-4 py-3 font-semibold">관리자 처리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {!data?.certificates || data.certificates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-ink-500">
                      아직 직원들이 제출한 안전보건공단 수료증이 없습니다.
                    </td>
                  </tr>
                ) : (
                  data.certificates.map((cert) => (
                    <tr key={cert.id} className="hover:bg-surface-50/70">
                      <td className="px-4 py-3 font-semibold text-ink-900">
                        {cert.name}{' '}
                        <span className="font-normal text-ink-400">({cert.empId})</span>
                        <div className="text-[11px] font-normal text-ink-500">
                          {cert.department || '-'} · {cert.position || '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink-900">{cert.courseName}</p>
                        <p className="text-[11px] text-ink-500">{cert.trainingType}</p>
                      </td>
                      <td className="px-4 py-3 font-bold text-brand-700">{cert.hours}시간</td>
                      <td className="px-4 py-3 text-ink-600">{cert.completedDate}</td>
                      <td className="px-4 py-3">
                        {cert.fileUrl ? (
                          <a
                            href={cert.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-brand-600 underline"
                          >
                            원본 보기
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            cert.approvalStatus === '승인완료'
                              ? 'bg-safe-50 text-safe-700'
                              : cert.approvalStatus === '보완요청'
                                ? 'bg-danger-50 text-danger-700'
                                : 'bg-warn-50 text-warn-700'
                          }`}
                        >
                          {cert.approvalStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={updatingCertId === cert.id}
                            onClick={async () => {
                              setUpdatingCertId(cert.id);
                              try {
                                await api.adminUpdateCertificate(
                                  authedPin,
                                  cert.id,
                                  '승인완료',
                                  '관리자 확인 완료'
                                );
                                await loadDashboard(authedPin);
                              } finally {
                                setUpdatingCertId('');
                              }
                            }}
                            className="rounded-lg bg-safe-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-safe-700 disabled:opacity-50"
                          >
                            승인
                          </button>
                          <button
                            type="button"
                            disabled={updatingCertId === cert.id}
                            onClick={async () => {
                              const memo =
                                window.prompt('보완 요청 사유를 입력하세요:', cert.adminMemo || '') ??
                                null;
                              if (memo === null) return;
                              setUpdatingCertId(cert.id);
                              try {
                                await api.adminUpdateCertificate(
                                  authedPin,
                                  cert.id,
                                  '보완요청',
                                  memo
                                );
                                await loadDashboard(authedPin);
                              } finally {
                                setUpdatingCertId('');
                              }
                            }}
                            className="rounded-lg border border-danger-600/30 bg-danger-50 px-2.5 py-1 text-[11px] font-bold text-danger-700 hover:bg-danger-600 hover:text-white disabled:opacity-50"
                          >
                            보완요청
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 탭 3: 교육 과정 관리 */}
      {activeTab === 'courses' && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {data?.courses.map((course) => (
            <div
              key={course.id}
              className={`rounded-2xl border bg-white p-5 shadow-xs ${
                course.active !== false
                  ? 'border-surface-200'
                  : 'border-dashed border-surface-200 opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                    {course.id} · {course.videoType.toUpperCase()}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-ink-900">{course.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await api.adminToggleCourse(authedPin, course.id);
                    await loadDashboard(authedPin);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink-600 hover:bg-surface-100"
                  title="활성/비활성 전환"
                >
                  {course.active !== false ? (
                    <>
                      <ToggleRight className="h-5 w-5 text-safe-600" />
                      <span className="text-safe-700">활성</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="h-5 w-5 text-ink-400" />
                      <span>숨김</span>
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2 line-clamp-2 text-xs text-ink-500">{course.description}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink-600">
                <span>최소시청 {course.minWatchRatio}%</span>
                <span>·</span>
                <span>퀴즈 {course.quizzes?.length ?? 0}문항</span>
                <span>·</span>
                <span>기한 {course.dueDate || '미지정'}</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyCourseLink(course.id)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    copiedCourseId === course.id
                      ? 'border-safe-100 bg-safe-50 text-safe-700'
                      : 'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100'
                  }`}
                >
                  {copiedCourseId === course.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      링크 복사됨!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      직통 링크 복사
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCourse(course);
                    setEditorOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-surface-200 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-surface-100"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  교육 · 퀴즈 수정
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editorOpen && (
        <CourseEditorModal
          course={editingCourse}
          onClose={() => setEditorOpen(false)}
          onSave={async (coursePayload, quizzesPayload) => {
            await api.adminSaveCourse(authedPin, coursePayload, quizzesPayload);
            await loadDashboard(authedPin);
          }}
        />
      )}

      {reportOpen && data && (
        <TrainingReportModal
          employees={data.employees}
          courses={data.courses}
          records={data.records}
          initialCourseId={selectedCourseId}
          onClose={() => setReportOpen(false)}
        />
      )}

      {pinModalMode === 'change' && (
        <AdminPinModal
          mode="change"
          currentPin={authedPin}
          onClose={() => setPinModalMode(null)}
          onPinUpdated={(nextPin) => {
            setAuthedPin(nextPin);
            setAdminPin(nextPin);
          }}
        />
      )}
    </div>
  );
}
