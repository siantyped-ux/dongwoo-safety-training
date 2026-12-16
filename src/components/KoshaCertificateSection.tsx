import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Loader2,
  Upload,
} from 'lucide-react';
import { api } from '../services/api';
import type { KoshaCertificate, KoshaLinks } from '../types';

interface KoshaCertificateSectionProps {
  code: string;
  nationality?: string;
}

const KOSHA_EDU_URL = 'https://edu.kosha.or.kr/';

const TRAINING_TYPES = [
  '정기안전보건교육 (생산직 반기 12시간)',
  '정기안전보건교육 (사무직 반기 6시간)',
  '관리감독자 정기교육 (연 16시간)',
  '채용 시 교육',
  '특별안전보건교육',
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
    reader.readAsDataURL(file);
  });
}

export function KoshaCertificateSection({ code, nationality }: KoshaCertificateSectionProps) {
  const [certs, setCerts] = useState<KoshaCertificate[]>([]);
  const [koshaLinks, setKoshaLinks] = useState<KoshaLinks>({
    production: KOSHA_EDU_URL,
    office: '',
    supervisor: '',
  });
  const [loadingList, setLoadingList] = useState(true);

  const [trainingType, setTrainingType] = useState(TRAINING_TYPES[0]);
  const [courseName, setCourseName] = useState('');
  const [hours, setHours] = useState('6');
  const [completedDate, setCompletedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingList(true);
    void api
      .getMyCertificates(code)
      .then((res) => {
        if (!active) return;
        setCerts(res.certificates);
        setKoshaLinks(res.koshaLinks);
      })
      .catch(() => {
        // ignore initial fetch error
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, [code]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError('');
    setSuccessMsg('');
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('파일 크기는 5MB 이하만 업로드할 수 있습니다.');
      e.target.value = '';
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!courseName.trim()) {
      setError('수료한 안전보건공단 교육 과정명을 입력해 주세요.');
      return;
    }
    if (!selectedFile) {
      setError('수료증 파일(PDF 또는 사진)을 선택해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const base64 = await fileToBase64(selectedFile);
      const created = await api.submitCertificate({
        code,
        trainingType,
        courseName: courseName.trim(),
        hours: Math.max(0.5, Number(hours) || 1),
        completedDate,
        fileName: selectedFile.name,
        mimeType: selectedFile.type || 'application/octet-stream',
        fileBase64: base64,
      });
      setCerts((prev) => [created, ...prev]);
      setCourseName('');
      setSelectedFile(null);
      setSuccessMsg('수료증이 정상 제출되었습니다. 관리자 확인 후 법정 이수시간으로 반영됩니다.');
    } catch (err) {
      setError(err instanceof Error ? err.message : '수료증 제출에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const approvedHours = certs
    .filter((c) => c.approvalStatus === '승인완료')
    .reduce((sum, c) => sum + (c.hours || 0), 0);

  return (
    <section className="mt-10 rounded-3xl border border-brand-200 bg-white p-5 shadow-xs sm:p-6">
      {/* 헤더 + 공단 무료 교육 바로가기 */}
      <div className="flex flex-col justify-between gap-4 border-b border-surface-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-safe-50 px-2.5 py-0.5 text-xs font-bold text-safe-700">
            <Award className="h-3.5 w-3.5" />
            법정 의무교육 공식 인정 (비용 0원)
          </span>
          <h2 className="mt-2 text-lg font-bold text-ink-900">
            안전보건공단 무료 인터넷교육 수료증 제출
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-600">
            {nationality === '중국'
              ? '在韩国安全保健公团免费平台完成法定课程后，请在此上传结业证书（PDF或照片）。'
              : nationality === '방글라데시'
                ? 'কোরিয়া নিরাপত্তা সংস্থার (KOSHA) ফ্রি অনলাইন কোর্স শেষ করে সার্টিফিকেট (PDF বা ছবি) এখানে জমা দিন।'
                : '안전보건공단 공식 무료 교육(생산직 반기 12시간 · 사무직 반기 6시간 · 관리감독자 연 16시간) 이수 후 수료증을 제출하면 회사 증빙으로 자동 보관됩니다.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={koshaLinks.production || KOSHA_EDU_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-brand-800"
          >
            <span>
              {koshaLinks.office || koshaLinks.supervisor
                ? '생산직 공단교육 바로가기'
                : '안전보건공단 무료교육 바로가기'}
            </span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {koshaLinks.office && (
            <a
              href={koshaLinks.office}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
            >
              <span>사무직 공단교육</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          {koshaLinks.supervisor && (
            <a
              href={koshaLinks.supervisor}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-safe-100 bg-safe-50 px-3.5 py-2.5 text-xs font-bold text-safe-700 transition hover:bg-safe-100"
            >
              <span>관리감독자 교육</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        {/* 수료증 업로드 폼 */}
        <form
          onSubmit={handleSubmit}
          className="space-y-3.5 rounded-2xl border border-surface-200 bg-surface-50/70 p-4 sm:p-5"
        >
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink-900">
            <Upload className="h-4 w-4 text-brand-600" />
            수료증 업로드 (PDF · 사진)
          </h3>

          <div>
            <label className="block text-xs font-semibold text-ink-700">법정 교육 구분</label>
            <select
              value={trainingType}
              onChange={(e) => setTrainingType(e.target.value)}
              className="mt-1 w-full rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-500"
            >
              {TRAINING_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700">
              수료한 교육 과정명 *
            </label>
            <input
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="예: 제조업 근로자 정기안전보건교육 (6시간)"
              className="mt-1 w-full rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-700">인정 시간 (시간)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="40"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700">수료일자</label>
              <input
                type="date"
                value={completedDate}
                onChange={(e) => setCompletedDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700">
              수료증 파일 첨부 (PDF / JPG / PNG, 5MB 이하) *
            </label>
            <input
              type="file"
              accept=".pdf,image/*"
              onChange={handleFileChange}
              className="mt-1 block w-full cursor-pointer rounded-xl border border-surface-200 bg-white px-3 py-2 text-xs text-ink-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-brand-700"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-danger-600/20 bg-danger-50 px-3 py-2 text-xs font-semibold text-danger-700">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-safe-100 bg-safe-50 px-3 py-2 text-xs font-semibold text-safe-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-safe-600 text-xs font-bold text-white shadow-xs transition hover:bg-safe-700 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>구글 드라이브에 안전하게 업로드 중...</span>
              </>
            ) : (
              <>
                <FileCheck2 className="h-4 w-4" />
                <span>수료증 제출하기</span>
              </>
            )}
          </button>
        </form>

        {/* 내 제출 이력 */}
        <div className="flex flex-col rounded-2xl border border-surface-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink-900">내가 제출한 공단 수료증</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
              <Clock className="h-3.5 w-3.5" />
              승인 누적 {approvedHours}시간
            </span>
          </div>

          {loadingList ? (
            <div className="flex flex-1 items-center justify-center py-10 text-xs text-ink-400">
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              제출 이력을 불러오는 중...
            </div>
          ) : certs.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center text-xs text-ink-400">
              <FileCheck2 className="h-8 w-8 opacity-40" />
              <p className="mt-2">아직 제출한 공단 수료증이 없습니다.</p>
              <p className="mt-0.5">안전보건공단 무료교육 이수 후 왼쪽에서 수료증을 등록해 주세요.</p>
            </div>
          ) : (
            <div className="mt-3 space-y-2.5 overflow-y-auto max-h-72">
              {certs.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-surface-200 bg-surface-50/70 p-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-ink-900">{c.courseName}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        c.approvalStatus === '승인완료'
                          ? 'bg-safe-50 text-safe-700'
                          : c.approvalStatus === '보완요청'
                            ? 'bg-danger-50 text-danger-700'
                            : 'bg-warn-50 text-warn-700'
                      }`}
                    >
                      {c.approvalStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-ink-600">
                    {c.trainingType} · <strong>{c.hours}시간</strong> · 수료일 {c.completedDate}
                  </p>
                  {c.adminMemo && (
                    <p className="mt-1 rounded-lg bg-white px-2.5 py-1 text-ink-600">
                      관리자 메모: {c.adminMemo}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
