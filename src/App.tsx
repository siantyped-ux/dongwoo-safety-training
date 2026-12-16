import { useCallback, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CourseListView } from './components/CourseListView';
import { CoursePlayerView } from './components/CoursePlayerView';
import { LoginView } from './components/LoginView';
import { UserGuideView } from './components/UserGuideView';
import { ConnectionModal } from './components/ui/ConnectionModal';
import { Header } from './components/ui/Header';
import { api, isLiveMode } from './services/api';
import type { Course, Employee, TrainingRecord } from './types';
import { nationalityToLang, type QuizLang } from './utils/i18n';

const LANG_STORAGE_KEY = 'dongwoo_portal_lang';

function loadInitialLang(): QuizLang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ko' || saved === 'zh' || saved === 'bn') return saved;
  } catch {
    // ignore storage errors
  }
  return 'ko';
}

export default function App() {
  const [live, setLive] = useState(() => isLiveMode());
  const [connectionOpen, setConnectionOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'portal' | 'guide' | 'admin'>('portal');
  const [lang, setLang] = useState<QuizLang>(loadInitialLang);

  const [empCode, setEmpCode] = useState('');
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [deepLinkCourseId] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('course')?.trim() || '';
    } catch {
      return '';
    }
  });

  const handleChangeLang = useCallback((nextLang: QuizLang) => {
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleLogin = async (code: string) => {
    const res = await api.login(code);
    setEmpCode(code);
    setEmployee(res.employee);
    setCourses(res.courses);

    // 직원 국적이 중국/방글라데시인 경우 자동으로 해당 언어 적용
    const detectedLang = nationalityToLang(res.employee.nationality);
    if (detectedLang !== 'ko') {
      handleChangeLang(detectedLang);
    }

    setViewMode('portal');
    if (deepLinkCourseId) {
      const target = res.courses.find((c) => c.id === deepLinkCourseId) || null;
      setSelectedCourse(target);
    } else {
      setSelectedCourse(null);
    }
  };

  const handleRefreshCourses = async () => {
    if (!empCode) return;
    setRefreshing(true);
    try {
      const res = await api.login(empCode);
      setEmployee(res.employee);
      setCourses(res.courses);
    } finally {
      setRefreshing(false);
    }
  };

  const handleRecordUpdated = useCallback((updatedRecord: TrainingRecord) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === updatedRecord.courseId ? { ...c, record: updatedRecord } : c))
    );
  }, []);

  const handleLogout = () => {
    setEmpCode('');
    setEmployee(null);
    setCourses([]);
    setSelectedCourse(null);
    setViewMode('portal');
  };

  const handleConnectionUpdated = () => {
    setLive(isLiveMode());
    handleLogout();
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <Header
        employee={employee}
        isLive={live}
        viewMode={viewMode}
        lang={lang}
        onChangeLang={handleChangeLang}
        onOpenConnection={() => setConnectionOpen(true)}
        onToggleGuide={() => {
          setViewMode((prev) => (prev === 'guide' ? 'portal' : 'guide'));
        }}
        onToggleAdmin={() => {
          setViewMode((prev) => (prev === 'admin' ? 'portal' : 'admin'));
          setSelectedCourse(null);
        }}
        onLogout={handleLogout}
        onGoHome={() => {
          setViewMode('portal');
          setSelectedCourse(null);
        }}
      />

      <main>
        {viewMode === 'admin' ? (
          <AdminDashboardView isLive={live} />
        ) : viewMode === 'guide' ? (
          <UserGuideView lang={lang} onBack={() => setViewMode('portal')} />
        ) : !employee ? (
          <LoginView
            isLive={live}
            lang={lang}
            targetCourseId={deepLinkCourseId}
            onLogin={handleLogin}
            onOpenConnection={() => setConnectionOpen(true)}
            onOpenGuide={() => setViewMode('guide')}
          />
        ) : selectedCourse ? (
          <CoursePlayerView
            employee={employee}
            code={empCode}
            initialCourse={selectedCourse}
            lang={lang}
            onChangeLang={handleChangeLang}
            onBack={() => {
              setSelectedCourse(null);
              void handleRefreshCourses();
            }}
            onRecordUpdated={handleRecordUpdated}
          />
        ) : (
          <CourseListView
            employee={employee}
            courses={courses}
            lang={lang}
            refreshing={refreshing}
            onRefresh={() => void handleRefreshCourses()}
            onSelectCourse={(course) => setSelectedCourse(course)}
          />
        )}
      </main>

      <ConnectionModal
        isOpen={connectionOpen}
        onClose={() => setConnectionOpen(false)}
        onUpdated={handleConnectionUpdated}
      />
    </div>
  );
}
