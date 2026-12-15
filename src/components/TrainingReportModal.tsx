import { useMemo, useState } from 'react';
import { Printer, X } from 'lucide-react';
import type { Course, Employee, TrainingRecord } from '../types';
import { formatKoreanDuration } from '../utils/format';

interface TrainingReportModalProps {
  employees: Employee[];
  courses: Course[];
  records: TrainingRecord[];
  initialCourseId: string;
  onClose: () => void;
}

export function TrainingReportModal({
  employees,
  courses,
  records,
  initialCourseId,
  onClose,
}: TrainingReportModalProps) {
  const defaultCourseId =
    initialCourseId !== 'ALL' && courses.some((c) => c.id === initialCourseId)
      ? initialCourseId
      : courses[0]?.id || '';

  const [courseId, setCourseId] = useState(defaultCourseId);

  const course = courses.find((c) => c.id === courseId) || null;

  const attendeeRows = useMemo(() => {
    if (!course) return [];
    const recMap = new Map<string, TrainingRecord>();
    records
      .filter((r) => r.courseId === course.id)
      .forEach((r) => recMap.set(r.empId, r));

    return employees.map((emp, idx) => {
      const rec = recMap.get(emp.empId) || null;
      return {
        no: idx + 1,
        emp,
        rec,
      };
    });
  }, [course, employees, records]);

  const completedCount = attendeeRows.filter((r) => r.rec?.status === '이수완료').length;
  const totalCount = attendeeRows.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const printDate = new Date().toISOString().slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/60 p-3 backdrop-blur-xs sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-2xl">
        {/* 상단 컨트롤 바 (인쇄 제외) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-surface-200 bg-surface-50 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-sm font-bold text-ink-900">안전보건교육 실시일지 미리보기</h2>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="rounded-lg border border-surface-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-700 outline-none focus:border-brand-500"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              disabled={!course}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50"
            >
              <Printer className="h-4 w-4" />
              인쇄 / PDF 저장
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-400 hover:bg-surface-200 hover:text-ink-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* A4 교육일지 인쇄 영역 */}
        <div className="overflow-y-auto bg-surface-100 p-4 sm:p-6">
          {!course ? (
            <div className="rounded-xl bg-white p-10 text-center text-sm text-ink-500">
              출력할 교육 과정이 없습니다.
            </div>
          ) : (
            <div
              id="printable-training-report"
              className="mx-auto max-w-[210mm] rounded-xl border border-surface-200 bg-white p-6 text-ink-900 shadow-sm sm:p-8"
            >
              {/* 문서 헤더 + 결재란 */}
              <div className="flex flex-col justify-between gap-4 border-b-2 border-ink-900 pb-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold text-ink-500">(주)동우프론테크</p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900">
                    산업안전보건교육 실시일지
                  </h1>
                  <p className="mt-1 text-xs text-ink-500">
                    출력일: {printDate} · 교육코드: {course.id}
                  </p>
                </div>

                <table className="w-56 border-collapse border border-ink-900 text-center text-[11px]">
                  <tbody>
                    <tr className="bg-surface-50">
                      <td className="w-1/3 border border-ink-900 py-1 font-semibold">담당</td>
                      <td className="w-1/3 border border-ink-900 py-1 font-semibold">부서장</td>
                      <td className="w-1/3 border border-ink-900 py-1 font-semibold">대표이사</td>
                    </tr>
                    <tr className="h-12">
                      <td className="border border-ink-900" />
                      <td className="border border-ink-900" />
                      <td className="border border-ink-900" />
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 교육 개요 표 */}
              <table className="mt-4 w-full border-collapse border border-ink-700 text-xs">
                <tbody>
                  <tr>
                    <th className="w-28 border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      교육 과정명
                    </th>
                    <td colSpan={3} className="border border-ink-700 px-3 py-2 font-bold">
                      {course.title}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      교육 구분
                    </th>
                    <td className="border border-ink-700 px-3 py-2">
                      {course.category || '정기안전교육'}
                    </td>
                    <th className="w-28 border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      교육 기한
                    </th>
                    <td className="border border-ink-700 px-3 py-2">
                      {course.dueDate || '-'}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      교육 방법
                    </th>
                    <td className="border border-ink-700 px-3 py-2">
                      온라인 원격 영상교육 (시청시간 검증 · 확인평가 · 본인 전자서명)
                    </td>
                    <th className="border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      이수 현황
                    </th>
                    <td className="border border-ink-700 px-3 py-2 font-semibold">
                      대상 {totalCount}명 / 이수 {completedCount}명 ({completionRate}%)
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      교육 내용
                    </th>
                    <td colSpan={3} className="border border-ink-700 px-3 py-2 leading-relaxed">
                      {course.description || '-'}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* 참석자 및 전자서명 명단 */}
              <h2 className="mt-5 text-sm font-bold text-ink-900">
                교육 참석 및 이수 확인 명단
              </h2>
              <table className="mt-2 w-full border-collapse border border-ink-700 text-center text-[11px]">
                <thead>
                  <tr className="bg-surface-50 font-semibold text-ink-800">
                    <th className="w-9 border border-ink-700 py-2">No</th>
                    <th className="w-16 border border-ink-700 py-2">부서</th>
                    <th className="w-14 border border-ink-700 py-2">직급</th>
                    <th className="w-20 border border-ink-700 py-2">성명</th>
                    <th className="w-24 border border-ink-700 py-2">시청시간(진도)</th>
                    <th className="w-14 border border-ink-700 py-2">평가</th>
                    <th className="w-16 border border-ink-700 py-2">상태</th>
                    <th className="w-28 border border-ink-700 py-2">이수일시</th>
                    <th className="w-28 border border-ink-700 py-2">본인 서명</th>
                  </tr>
                </thead>
                <tbody>
                  {attendeeRows.map(({ no, emp, rec }) => (
                    <tr key={emp.empId} className="h-11">
                      <td className="border border-ink-700 px-1 py-1">{no}</td>
                      <td className="border border-ink-700 px-1 py-1">
                        {emp.department || '-'}
                      </td>
                      <td className="border border-ink-700 px-1 py-1">{emp.position || '-'}</td>
                      <td className="border border-ink-700 px-1 py-1 font-semibold">
                        {emp.name}
                      </td>
                      <td className="border border-ink-700 px-1 py-1">
                        {rec
                          ? `${formatKoreanDuration(rec.watchedSeconds)} (${rec.progressPercent}%)`
                          : '-'}
                      </td>
                      <td className="border border-ink-700 px-1 py-1">
                        {rec && rec.quizTotal > 0 ? `${rec.quizScore}/${rec.quizTotal}` : '-'}
                      </td>
                      <td className="border border-ink-700 px-1 py-1 font-semibold">
                        {rec?.status || '미수강'}
                      </td>
                      <td className="border border-ink-700 px-1 py-1 text-[10px]">
                        {rec?.completedAt || '-'}
                      </td>
                      <td className="border border-ink-700 px-1 py-0.5">
                        {rec?.signatureDataUrl ? (
                          <img
                            src={rec.signatureDataUrl}
                            alt={`${emp.name} 서명`}
                            className="mx-auto h-9 max-w-[96px] object-contain"
                          />
                        ) : (
                          <span className="text-[10px] text-ink-400">미서명</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <p className="mt-4 text-[10px] leading-relaxed text-ink-500">
                ※ 본 문서는 (주)동우프론테크 온라인 안전보건교육 시스템을 통해 기록된 직원별
                고유 출퇴근번호 인증, 영상 시청 시간, 확인 퀴즈 평가 및 본인 전자서명 데이터를
                기반으로 자동 생성되었습니다.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
