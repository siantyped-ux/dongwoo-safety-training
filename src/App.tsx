import { useCallback, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CourseListView } from './components/CourseListView';
import { CoursePlayerView } from './components/CoursePlayerView';
import { LoginView } from './components/LoginView';
import { ConnectionModal } from './components/ui/ConnectionModal';
import { Header } from './components/ui/Header';
import { api, isLiveMode } from './services/api';
import type { Course, Employee, TrainingRecord } from './types';

export default function App() {
  const [live, setLive] = useState(() => isLiveMode());
  const [connectionOpen, setConnectionOpen] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);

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

  const handleLogin = async (code: string) => {
    const res = await api.login(code);
    setEmpCode(code);
    setEmployee(res.employee);
    setCourses(res.courses);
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
  };

  const handleConnectionUpdated = () => {
    setLive(isLiveMode());
    handleLogout();
    setIsAdminView(false);
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <Header
        employee={employee}
        isLive={live}
        isAdminView={isAdminView}
        onOpenConnection={() => setConnectionOpen(true)}
        onToggleAdmin={() => {
          setIsAdminView((prev) => !prev);
          setSelectedCourse(null);
        }}
        onLogout={handleLogout}
        onGoHome={() => {
          setIsAdminView(false);
          setSelectedCourse(null);
        }}
      />

      <main>
        {isAdminView ? (
          <AdminDashboardView isLive={live} />
        ) : !employee ? (
          <LoginView
            isLive={live}
            targetCourseId={deepLinkCourseId}
            onLogin={handleLogin}
            onOpenConnection={() => setConnectionOpen(true)}
          />
        ) : selectedCourse ? (
          <CoursePlayerView
            employee={employee}
            code={empCode}
            initialCourse={selectedCourse}
            onBack={() => {
              setSelectedCourse(null);
              void handleRefreshCourses();
            }}
            onRecordUpdated={handleRecordUpdated}
          />
        ) : (
          <CourseListView
            employee={employee}
            code={empCode}
            courses={courses}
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
