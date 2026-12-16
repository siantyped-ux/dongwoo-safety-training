import { useMemo, useState, type ChangeEvent } from 'react';
import { ImagePlus, Printer, Trash2, X } from 'lucide-react';
import type { Course, Employee, TrainingRecord } from '../types';
import { formatKoreanDuration } from '../utils/format';
import { isAlwaysCourse } from '../utils/i18n';
import { getNextMonthlyTrainingSchedule } from '../utils/schedule';

interface TrainingReportModalProps {
  employees: Employee[];
  courses: Course[];
  records: TrainingRecord[];
  initialCourseId: string;
  onClose: () => void;
}

const EDUCATION_METHODS = [
  '비대면 실시간 화상교육 (Google Meet) + 온라인 확인평가 · 본인 전자서명',
  '집체교육 (사내 강사 주관 · 시청각 자료 활용) + 확인평가 · 본인 전자서명',
  '사내 자체 인터넷 원격교육 (시청시간 검증 · 확인평가 · 본인 전자서명)',
];

const INSTRUCTOR_QUALIFICATIONS = [
  '안전보건관리책임자 (대표이사)',
  '관리감독자 (부서장 / 팀장)',
  '해당 작업 3년 이상 경력 사업주 지정 강사 (안전보건교육규정 별표 1)',
  '안전관리자 / 안전보건관리담당자 / 외부 전문강사',
];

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
  const [eduMethod, setEduMethod] = useState(EDUCATION_METHODS[0]);
  const [eduDateTime, setEduDateTime] = useState(
    () => getNextMonthlyTrainingSchedule().displayReport
  );
  const [eduPlace, setEduPlace] = useState('비대면 화상회의실 (Google Meet) / 사업장');
  const [instructorName, setInstructorName] = useState('이성규 부장');
  const [instructorQual, setInstructorQual] = useState(INSTRUCTOR_QUALIFICATIONS[1]);
  const [photos, setPhotos] = useState<string[]>([]);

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

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 2 - photos.length);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result || '');
        if (url) {
          setPhotos((prev) => (prev.length < 2 ? [...prev, url] : prev));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const completedCount = attendeeRows.filter((r) => r.rec?.status === '이수완료').length;
  const totalCount = attendeeRows.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const printDate = new Date().toISOString().slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-900/60 p-3 backdrop-blur-xs sm:p-5">
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white shadow-2xl">
        {/* 상단 컨트롤 및 법정 기재항목 입력 바 (인쇄 제외) */}
        <div className="no-print border-b border-surface-200 bg-surface-50 px-5 py-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-ink-900">
                산업안전보건교육 실시일지 (법정 증빙 서식)
              </h2>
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

          {/* 교육방법 · 강사자격 · 증빙사진 설정 */}
          <div className="grid gap-2.5 rounded-xl border border-surface-200 bg-white p-3 text-xs sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-ink-600">교육 방법</label>
              <select
                value={eduMethod}
                onChange={(e) => setEduMethod(e.target.value)}
                className="mt-1 w-full rounded-lg border border-surface-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
              >
                {EDUCATION_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-ink-600">실시 일시</label>
              <input
                type="text"
                value={eduDateTime}
                onChange={(e) => setEduDateTime(e.target.value)}
                className="mt-1 w-full rounded-lg border border-surface-200 px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-ink-600">강사(감수자) 성명</label>
              <input
                type="text"
                value={instructorName}
                onChange={(e) => setInstructorName(e.target.value)}
                placeholder="예: 이성규 부장"
                className="mt-1 w-full rounded-lg border border-surface-200 px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-ink-600">법정 강사 자격 근거</label>
              <select
                value={instructorQual}
                onChange={(e) => setInstructorQual(e.target.value)}
                className="mt-1 w-full rounded-lg border border-surface-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
              >
                {INSTRUCTOR_QUALIFICATIONS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-ink-600">교육 장소</label>
              <input
                type="text"
                value={eduPlace}
                onChange={(e) => setEduPlace(e.target.value)}
                className="mt-1 w-full rounded-lg border border-surface-200 px-2.5 py-1.5 text-xs outline-none focus:border-brand-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-100 pt-2 sm:col-span-3">
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 font-semibold text-brand-700 hover:bg-brand-100">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Google Meet 캡처 / 현장 교육 사진 첨부 ({photos.length}/2)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={photos.length >= 2}
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {photos.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPhotos([])}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-danger-600 hover:bg-danger-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    사진 초기화
                  </button>
                )}
              </div>
              <span className="text-[11px] text-ink-500">
                ※ 비대면 실시간(Google Meet) 또는 집체교육 시 강사 자격 기재 + 현장/화상 캡처 사진 첨부를 권장합니다.
              </span>
            </div>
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
                  <p className="text-xs font-semibold text-ink-500">
                    (주)동우프론테크 사내교육포털
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900">
                    {isAlwaysCourse(course)
                      ? '사내 법정의무교육 실시일지'
                      : '산업안전보건교육 실시일지'}
                  </h1>
                  <p className="mt-1 text-xs text-ink-500">
                    출력일: {printDate} · 교육코드: {course.id} · 보관기간: 3년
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
                      실시 일시
                    </th>
                    <td className="border border-ink-700 px-3 py-2">{eduDateTime || '-'}</td>
                  </tr>
                  <tr>
                    <th className="border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      교육 장소
                    </th>
                    <td className="border border-ink-700 px-3 py-2">{eduPlace || '-'}</td>
                    <th className="border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      이수 현황
                    </th>
                    <td className="border border-ink-700 px-3 py-2 font-semibold">
                      대상 {totalCount}명 / 이수 {completedCount}명 ({completionRate}%)
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      강사 (감수자)
                    </th>
                    <td className="border border-ink-700 px-3 py-2 font-semibold">
                      {instructorName.trim() || '(서명 시 기재)'}
                    </td>
                    <th className="border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      강사 자격 근거
                    </th>
                    <td className="border border-ink-700 px-3 py-2">{instructorQual}</td>
                  </tr>
                  <tr>
                    <th className="border border-ink-700 bg-surface-50 px-3 py-2 text-left font-semibold">
                      교육 방법
                    </th>
                    <td colSpan={3} className="border border-ink-700 px-3 py-2">
                      {eduMethod}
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
                    <th className="w-8 border border-ink-700 py-2">No</th>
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

              {/* 현장 / Google Meet 증빙 사진 섹션 */}
              {photos.length > 0 && (
                <div className="mt-5">
                  <h2 className="text-sm font-bold text-ink-900">
                    교육 실시 증빙 사진 (화상교육 캡처 / 현장 사진)
                  </h2>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {photos.map((src, i) => (
                      <div
                        key={i}
                        className="overflow-hidden rounded-lg border border-ink-700 bg-surface-50 p-1.5"
                      >
                        <img
                          src={src}
                          alt={`교육 실시 증빙 사진 ${i + 1}`}
                          className="h-44 w-full object-contain bg-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="mt-4 text-[10px] leading-relaxed text-ink-500">
                ※ 본 문서는 「산업안전보건법」 제29조 및 「안전보건교육규정」에 따라 작성된 교육
                실시 증빙 자료이며, 강사 자격 증빙서류와 함께 최소 3년간 보관합니다.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
