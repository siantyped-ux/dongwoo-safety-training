import type { Course, Employee, KoshaCertificate, TrainingRecord } from '../types';
import { formatKoreanDuration } from './format';

export async function exportTrainingExcel(
  employees: Employee[],
  courses: Course[],
  records: TrainingRecord[],
  selectedCourseId: string = 'ALL',
  certificates: KoshaCertificate[] = []
) {
  const XLSX = await import('xlsx');
  const activeCourses = courses.filter((c) => c.active !== false);
  const targetCourses =
    selectedCourseId === 'ALL'
      ? activeCourses
      : courses.filter((c) => c.id === selectedCourseId);

  const recordMap = new Map<string, TrainingRecord>();
  records.forEach((r) => {
    recordMap.set(`${r.courseId}_${r.empId}`, r);
  });

  // 시트 1: 직원별 교육 이수 현황 요약표
  const summaryRows = employees.map((emp) => {
    const row: Record<string, string | number> = {
      사번: emp.empId,
      이름: emp.name,
      국적: emp.nationality || '내국인',
      부서: emp.department || '-',
      직급: emp.position || '-',
    };

    let completedCount = 0;
    targetCourses.forEach((course) => {
      const rec = recordMap.get(`${course.id}_${emp.empId}`);
      const status = rec?.status ?? '미수강';
      if (status === '이수완료') completedCount += 1;
      const progressText = rec ? ` (${rec.progressPercent}%)` : '';
      row[`${course.title}`] = `${status}${progressText}`;
    });

    row['이수완료 건수'] = completedCount;
    row['대상 교육 수'] = targetCourses.length;
    row['이수율'] =
      targetCourses.length > 0
        ? `${Math.round((completedCount / targetCourses.length) * 100)}%`
        : '0%';

    return row;
  });

  // 시트 2: 상세 시청·퀴즈·이수 기록
  const filteredRecords =
    selectedCourseId === 'ALL'
      ? records
      : records.filter((r) => r.courseId === selectedCourseId);

  const detailRows = filteredRecords.map((rec) => ({
    교육ID: rec.courseId,
    교육명: rec.courseTitle,
    사번: rec.empId,
    이름: rec.name,
    부서: rec.department || '-',
    직급: rec.position || '-',
    최종이수상태: rec.status,
    시청진도율: `${rec.progressPercent}%`,
    누적시청시간: formatKoreanDuration(rec.watchedSeconds),
    영상전체길이: formatKoreanDuration(rec.durationSeconds),
    영상시청완료: rec.videoCompleted ? '완료' : '미완료',
    퀴즈점수: rec.quizTotal > 0 ? `${rec.quizScore} / ${rec.quizTotal}` : '-',
    퀴즈통과여부: rec.quizTotal > 0 ? (rec.quizPassed ? '통과' : '미통과') : '-',
    전자서명여부: rec.signatureCompleted ? '서명완료' : '미서명',
    최초접속시각: rec.firstAccessAt || '-',
    최근접속시각: rec.lastAccessAt || '-',
    이수완료시각: rec.completedAt || '-',
  }));

  const wb = XLSX.utils.book_new();

  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    ...targetCourses.map(() => ({ wch: 24 })),
    { wch: 14 },
    { wch: 12 },
    { wch: 10 },
  ];
  XLSX.utils.book_append_sheet(wb, summarySheet, '직원별 이수현황');

  const detailSheet = XLSX.utils.json_to_sheet(
    detailRows.length > 0
      ? detailRows
      : [{ 안내: '아직 저장된 시청 및 이수 기록이 없습니다.' }]
  );
  detailSheet['!cols'] = [
    { wch: 15 },
    { wch: 30 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 14 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 20 },
    { wch: 20 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, detailSheet, '상세 시청기록');

  // 시트 3: 안전보건공단 무료교육 수료증 제출 내역
  const certRows = certificates.map((c) => ({
    제출ID: c.id,
    제출일시: c.submittedAt,
    사번: c.empId,
    이름: c.name,
    부서: c.department || '-',
    직급: c.position || '-',
    국적: c.nationality || '내국인',
    교육구분: c.trainingType,
    교육과정명: c.courseName,
    인정시간: `${c.hours}시간`,
    수료일자: c.completedDate,
    파일명: c.fileName,
    승인상태: c.approvalStatus,
    관리자메모: c.adminMemo || '-',
    증빙링크: c.fileUrl.startsWith('http') ? c.fileUrl : '(이미지 첨부)',
  }));

  const certSheet = XLSX.utils.json_to_sheet(
    certRows.length > 0
      ? certRows
      : [{ 안내: '아직 제출된 안전보건공단 수료증이 없습니다.' }]
  );
  certSheet['!cols'] = [
    { wch: 20 },
    { wch: 20 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 10 },
    { wch: 26 },
    { wch: 30 },
    { wch: 12 },
    { wch: 14 },
    { wch: 24 },
    { wch: 12 },
    { wch: 20 },
    { wch: 40 },
  ];
  XLSX.utils.book_append_sheet(wb, certSheet, '공단 수료증 제출내역');

  const today = new Date().toISOString().slice(0, 10);
  const fileSuffix = selectedCourseId === 'ALL' ? '전체' : selectedCourseId;
  XLSX.writeFile(wb, `동우프론테크_안전교육_이수현황_${fileSuffix}_${today}.xlsx`);
}
