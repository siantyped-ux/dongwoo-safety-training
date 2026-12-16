/**
 * (주)동우프론테크 직원 안전교육 웹앱 - Google Apps Script 백엔드 API
 *
 * [설치 방법]
 * 1. '(주)동우프론테크 직원 안전교육 관리' 구글 스프레드시트 열기
 * 2. 상단 메뉴: 확장 프로그램 -> Apps Script 클릭
 * 3. 기본 코드를 모두 지우고 이 파일의 내용을 그대로 붙여넣기 후 저장
 * 4. (권장) 프로젝트 설정 -> 스크립트 속성에 ADMIN_PIN (예: 원하는 4~8자리 관리자 비밀번호) 추가
 *    (미설정 시 초기 기본 비밀번호는 "admin2026" 입니다)
 * 5. 우측 상단 [배포] -> [새 배포] -> 유형: [웹 앱]
 *    - 다음 사용자 권한으로 실행: 나(본인 계정)
 *    - 액세스 권한이 있는 사용자: 모든 사용자
 * 6. 생성된 웹 앱 URL (https://script.google.com/macros/s/.../exec)을 웹앱 설정에 입력
 */

const SHEET_NAMES = {
  EMPLOYEES: '직원명단',
  EXCLUDED: '제외대상',
  NATIONALITIES: '직원국적',
  ADMIN_SETTINGS: '관리자설정',
  COURSES: '교육과정',
  QUIZZES: '퀴즈문항',
  RECORDS: '시청및이수기록',
  SUMMARY: '교육이수현황',
  CERTIFICATES: '공단수료증제출',
};

const MAX_QUIZ_ATTEMPTS = 3;
const CERT_DRIVE_FOLDER_NAME = '(주)동우프론테크 안전교육 수료증';

const PERMANENT_EXCLUDED_IDS = ['E003', 'E017'];
const PERMANENT_EXCLUDED_NAMES = ['이은규', '김선재'];

const DEFAULT_ADMIN_PIN = 'admin2026';

function getAdminPin_() {
  const props = PropertiesService.getScriptProperties();
  return props.getProperty('ADMIN_PIN') || DEFAULT_ADMIN_PIN;
}

/**
 * [비상 초기화용] Apps Script 편집기에서 이 함수를 선택해 [▶ 실행]하면
 * 관리자 비밀번호가 즉시 초기값(admin2026)으로 복구됩니다.
 */
function resetAdminPinToDefault() {
  PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', DEFAULT_ADMIN_PIN);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const s = ss.getSheetByName(SHEET_NAMES.ADMIN_SETTINGS);
    if (s) {
      s.getRange('B2').setValue('');
      s.getRange('B3').setValue(nowKstString_() + ' (스크립트 초기화)');
    }
  } catch (e) {
    // ignore sheet log error
  }
  Logger.log('관리자 비밀번호가 기본값(' + DEFAULT_ADMIN_PIN + ')으로 초기화되었습니다.');
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function nowKstString_() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
}

function todayKstString_() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
}

function normalizeCode_(val) {
  const digits = String(val === null || val === undefined ? '' : val)
    .trim()
    .replace(/\s+/g, '');
  if (!digits) return '';
  if (/^\d{1,4}$/.test(digits)) {
    return digits.padStart(4, '0');
  }
  return digits;
}

function toBool_(val) {
  if (val === true) return true;
  if (val === false) return false;
  const s = String(val || '').trim().toUpperCase();
  return s === 'TRUE' || s === 'Y' || s === 'YES' || s === '1' || s === '완료';
}

function toNumber_(val, fallback) {
  const n = Number(val);
  return isNaN(n) ? fallback : n;
}

/**
 * GET 요청: 연결 상태 및 시트 연동 상태 확인
 */
function doGet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const empCheck = loadEmployees_(ss);
    return jsonResponse_({
      ok: true,
      service: '(주)동우프론테크 직원 안전교육 API',
      spreadsheetTitle: ss.getName(),
      employeeSyncReady: empCheck.ready,
      activeEmployeeCount: empCheck.employees.length,
      message: empCheck.ready
        ? '정상 연결되었습니다.'
        : '직원명단 탭 A1 셀에서 [액세스 허용] 버튼을 먼저 클릭해 주세요.',
      serverTime: nowKstString_(),
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

/**
 * POST 요청: 모든 웹앱 API 처리 (CORS preflight 방지를 위해 text/plain JSON 본문 수신)
 */
function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    const action = String(body.action || '').trim();

    switch (action) {
      case 'health':
        return handleHealth_();
      case 'login':
        return handleLogin_(body);
      case 'getCourseDetail':
        return handleGetCourseDetail_(body);
      case 'saveProgress':
        return handleSaveProgress_(body);
      case 'submitQuiz':
        return handleSubmitQuiz_(body);
      case 'submitSignature':
        return handleSubmitSignature_(body);
      case 'getMyCertificates':
        return handleGetMyCertificates_(body);
      case 'submitCertificate':
        return handleSubmitCertificate_(body);
      case 'adminLogin':
        return handleAdminLogin_(body);
      case 'adminChangePin':
        return handleAdminChangePin_(body);
      case 'adminResetPin':
        return handleAdminResetPin_(body);
      case 'adminDashboard':
        return handleAdminDashboard_(body);
      case 'adminSaveCourse':
        return handleAdminSaveCourse_(body);
      case 'adminToggleCourse':
        return handleAdminToggleCourse_(body);
      case 'adminUpdateCertificate':
        return handleAdminUpdateCertificate_(body);
      case 'adminSaveKoshaLinks':
        return handleAdminSaveKoshaLinks_(body);
      default:
        return jsonResponse_({ ok: false, error: '지원하지 않는 요청입니다: ' + action });
    }
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message || String(err) });
  }
}

function loadExcluded_(ss) {
  const ids = {};
  const names = {};
  PERMANENT_EXCLUDED_IDS.forEach(function (id) {
    ids[id] = true;
  });
  PERMANENT_EXCLUDED_NAMES.forEach(function (n) {
    names[n] = true;
  });

  const exSheet = ss.getSheetByName(SHEET_NAMES.EXCLUDED);
  if (exSheet && exSheet.getLastRow() >= 2) {
    const rows = exSheet.getRange(2, 1, exSheet.getLastRow() - 1, 2).getDisplayValues();
    rows.forEach(function (r) {
      const id = String(r[0] || '').trim();
      const name = String(r[1] || '').trim();
      if (id) ids[id] = true;
      if (name) names[name] = true;
    });
  }
  return { ids: ids, names: names };
}

function loadNationalityMap_(ss) {
  const map = {};
  const natSheet = ss.getSheetByName(SHEET_NAMES.NATIONALITIES);
  if (natSheet && natSheet.getLastRow() >= 2) {
    const rows = natSheet.getRange(2, 1, natSheet.getLastRow() - 1, 3).getDisplayValues();
    rows.forEach(function (r) {
      const id = String(r[0] || '').trim();
      const nat = String(r[2] || '').trim();
      if (id && nat) {
        map[id] = nat;
      }
    });
  }
  return map;
}

/**
 * 직원명단 시트 로드 (A~F열 연동 + 사번 기준 직원국적 매핑)
 */
function loadEmployees_(ss) {
  const sheet = ss.getSheetByName(SHEET_NAMES.EMPLOYEES);
  if (!sheet) {
    return { ready: false, employees: [], error: '직원명단 시트를 찾을 수 없습니다.' };
  }

  const lastRow = sheet.getLastRow();
  if (lastRow < 1) {
    return { ready: false, employees: [], error: '직원명단 시트가 비어 있습니다.' };
  }

  const colCount = Math.max(7, Math.min(sheet.getLastColumn(), 7));
  const displayValues = sheet.getRange(1, 1, Math.min(lastRow, 200), colCount).getDisplayValues();
  const firstCell = String(displayValues[0][0] || '').trim();

  if (firstCell.indexOf('#REF!') === 0 || firstCell.indexOf('#ERROR!') === 0 || firstCell === '') {
    return {
      ready: false,
      employees: [],
      error: "구글 시트 '직원명단' 탭 A1 셀에서 [액세스 허용] 버튼을 먼저 클릭해 주세요.",
    };
  }

  const excluded = loadExcluded_(ss);
  const nationalityMap = loadNationalityMap_(ss);
  const employees = [];
  for (let i = 1; i < displayValues.length; i++) {
    const row = displayValues[i];
    const empId = String(row[0] || '').trim();
    const name = String(row[1] || '').trim();
    const position = String(row[2] || '').trim();
    const department = String(row[3] || '').trim();
    const code = normalizeCode_(row[4]);
    const status = String(row[5] || '').trim();
    const nationality = nationalityMap[empId] || String(row[6] || '').trim() || '내국인';

    if (!empId || !name) continue;
    if (status && status !== '재직') continue;
    if (excluded.ids[empId] || excluded.names[name]) continue;

    employees.push({
      empId: empId,
      name: name,
      position: position,
      department: department,
      code: code,
      status: status || '재직',
      nationality: nationality,
    });
  }

  return { ready: true, employees: employees };
}

function findEmployeeByCode_(ss, rawCode) {
  const code = normalizeCode_(rawCode);
  if (!code) {
    throw new Error('출퇴근번호 4자리를 입력해 주세요.');
  }
  const empData = loadEmployees_(ss);
  if (!empData.ready) {
    throw new Error(empData.error);
  }
  const found = empData.employees.find(function (emp) {
    return emp.code === code;
  });
  if (!found) {
    throw new Error('일치하는 재직 직원의 출퇴근번호를 찾을 수 없습니다.');
  }
  return found;
}

function loadCourses_(ss, includeInactive) {
  const sheet = ss.getSheetByName(SHEET_NAMES.COURSES);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 12).getValues();
  const list = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const id = String(r[0] || '').trim();
    if (!id) continue;
    const active = toBool_(r[9]);
    if (!includeInactive && !active) continue;

    list.push({
      rowIndex: i + 2,
      id: id,
      title: String(r[1] || '').trim(),
      description: String(r[2] || '').trim(),
      videoType: String(r[3] || 'youtube').trim().toLowerCase(),
      videoUrl: String(r[4] || '').trim(),
      durationSeconds: toNumber_(r[5], 0),
      minWatchRatio: toNumber_(r[6], 90),
      passScorePercent: toNumber_(r[7], 60),
      dueDate: r[8] instanceof Date
        ? Utilities.formatDate(r[8], 'Asia/Seoul', 'yyyy-MM-dd')
        : String(r[8] || '').trim(),
      active: active,
      createdAt: r[10] instanceof Date
        ? Utilities.formatDate(r[10], 'Asia/Seoul', 'yyyy-MM-dd')
        : String(r[10] || '').trim(),
      category: String(r[11] || '정기안전교육').trim(),
    });
  }
  return list;
}

function safeTranslate_(text, targetLang) {
  const s = String(text || '').trim();
  if (!s) return '';
  try {
    return LanguageApp.translate(s, 'ko', targetLang);
  } catch (e) {
    return s;
  }
}

function loadQuizzesByCourse_(ss, courseId, includeAnswer) {
  const sheet = ss.getSheetByName(SHEET_NAMES.QUIZZES);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const maxCols = Math.max(9, Math.min(sheet.getLastColumn(), 21));
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, maxCols).getValues();
  const list = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (String(r[0] || '').trim() !== courseId) continue;

    const koQ = String(r[2] || '').trim();
    const koOpts = [
      String(r[3] || '').trim(),
      String(r[4] || '').trim(),
      String(r[5] || '').trim(),
      String(r[6] || '').trim(),
    ].filter(function (opt) {
      return opt !== '';
    });
    const koExp = String(r[8] || '').trim();

    const zhQ = String(r[9] || '').trim() || safeTranslate_(koQ, 'zh-CN');
    const zhOpts = koOpts.map(function (opt, idx) {
      const val = String(r[10 + idx] || '').trim();
      return val || safeTranslate_(opt, 'zh-CN');
    });
    const zhExp = includeAnswer ? String(r[14] || '').trim() || safeTranslate_(koExp, 'zh-CN') : '';

    const bnQ = String(r[15] || '').trim() || safeTranslate_(koQ, 'bn');
    const bnOpts = koOpts.map(function (opt, idx) {
      const val = String(r[16 + idx] || '').trim();
      return val || safeTranslate_(opt, 'bn');
    });
    const bnExp = includeAnswer ? String(r[20] || '').trim() || safeTranslate_(koExp, 'bn') : '';

    const item = {
      courseId: courseId,
      questionNo: toNumber_(r[1], list.length + 1),
      question: koQ,
      options: koOpts,
      translations: {
        ko: { question: koQ, options: koOpts },
        zh: { question: zhQ, options: zhOpts },
        bn: { question: bnQ, options: bnOpts },
      },
    };
    if (includeAnswer) {
      item.answerIndex = toNumber_(r[7], 1); // 1-based
      item.explanation = koExp;
      item.explanations = {
        ko: koExp,
        zh: zhExp,
        bn: bnExp,
      };
    }
    list.push(item);
  }

  list.sort(function (a, b) {
    return a.questionNo - b.questionNo;
  });
  return list;
}

function loadRecords_(ss) {
  const sheet = ss.getSheetByName(SHEET_NAMES.RECORDS);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const colCount = Math.max(21, Math.min(sheet.getLastColumn(), 22));
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, colCount).getValues();
  const list = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const recordId = String(r[0] || '').trim();
    if (!recordId) continue;
    list.push({
      rowIndex: i + 2,
      recordId: recordId,
      courseId: String(r[1] || '').trim(),
      courseTitle: String(r[2] || '').trim(),
      empId: String(r[3] || '').trim(),
      name: String(r[4] || '').trim(),
      department: String(r[5] || '').trim(),
      position: String(r[6] || '').trim(),
      firstAccessAt: String(r[7] || '').trim(),
      lastAccessAt: String(r[8] || '').trim(),
      watchedSeconds: toNumber_(r[9], 0),
      maxReachedSeconds: toNumber_(r[10], 0),
      durationSeconds: toNumber_(r[11], 0),
      progressPercent: toNumber_(r[12], 0),
      videoCompleted: toBool_(r[13]),
      quizScore: toNumber_(r[14], 0),
      quizTotal: toNumber_(r[15], 0),
      quizPassed: toBool_(r[16]),
      status: String(r[17] || '미수강').trim(),
      completedAt: String(r[18] || '').trim(),
      signatureCompleted: toBool_(r[19]),
      signatureDataUrl: String(r[20] || '').trim(),
      quizAttempts: toNumber_(r[21], 0),
    });
  }
  return list;
}

function loadCertificates_(ss) {
  const sheet = ss.getSheetByName(SHEET_NAMES.CERTIFICATES);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 16).getValues();
  const list = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const id = String(r[0] || '').trim();
    if (!id) continue;
    list.push({
      rowIndex: i + 2,
      id: id,
      submittedAt: String(r[1] || '').trim(),
      empId: String(r[2] || '').trim(),
      name: String(r[3] || '').trim(),
      department: String(r[4] || '').trim(),
      position: String(r[5] || '').trim(),
      nationality: String(r[6] || '').trim() || '내국인',
      trainingType: String(r[7] || '정기안전보건교육').trim(),
      courseName: String(r[8] || '').trim(),
      hours: toNumber_(r[9], 0),
      completedDate:
        r[10] instanceof Date
          ? Utilities.formatDate(r[10], 'Asia/Seoul', 'yyyy-MM-dd')
          : String(r[10] || '').trim(),
      fileName: String(r[11] || '').trim(),
      fileType: String(r[12] || '').trim(),
      fileUrl: String(r[13] || '').trim(),
      approvalStatus: String(r[14] || '검토대기').trim(),
      adminMemo: String(r[15] || '').trim(),
    });
  }
  return list;
}

function loadKoshaLinks_(ss) {
  const defaults = {
    production: 'https://edu.kosha.or.kr/',
    office: '',
    supervisor: '',
  };
  const s = ss.getSheetByName(SHEET_NAMES.ADMIN_SETTINGS);
  if (!s || s.getLastRow() < 4) return defaults;
  const vals = s.getRange('B4:B6').getDisplayValues();
  return {
    production: String((vals[0] && vals[0][0]) || '').trim() || defaults.production,
    office: String((vals[1] && vals[1][0]) || '').trim(),
    supervisor: String((vals[2] && vals[2][0]) || '').trim(),
  };
}

function handleHealth_() {
  return doGet();
}

function handleLogin_(body) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const emp = findEmployeeByCode_(ss, body.code);
  const courses = loadCourses_(ss, false);
  const records = loadRecords_(ss).filter(function (rec) {
    return rec.empId === emp.empId;
  });

  const recordMap = {};
  records.forEach(function (rec) {
    recordMap[rec.courseId] = rec;
  });

  const enrichedCourses = courses.map(function (c) {
    const quizzes = loadQuizzesByCourse_(ss, c.id, false);
    const rec = recordMap[c.id] || null;
    return {
      id: c.id,
      title: c.title,
      description: c.description,
      videoType: c.videoType,
      videoUrl: c.videoUrl,
      durationSeconds: c.durationSeconds,
      minWatchRatio: c.minWatchRatio,
      passScorePercent: c.passScorePercent,
      dueDate: c.dueDate,
      category: c.category,
      quizCount: quizzes.length,
      record: rec,
    };
  });

  return jsonResponse_({
    ok: true,
    employee: {
      empId: emp.empId,
      name: emp.name,
      position: emp.position,
      department: emp.department,
      nationality: emp.nationality,
    },
    courses: enrichedCourses,
  });
}

function handleGetCourseDetail_(body) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const emp = findEmployeeByCode_(ss, body.code);
  const courseId = String(body.courseId || '').trim();
  const courses = loadCourses_(ss, false);
  const course = courses.find(function (c) {
    return c.id === courseId;
  });
  if (!course) {
    throw new Error('해당 교육 과정을 찾을 수 없습니다.');
  }

  const quizzes = loadQuizzesByCourse_(ss, courseId, false);
  const records = loadRecords_(ss);
  const record =
    records.find(function (rec) {
      return rec.empId === emp.empId && rec.courseId === courseId;
    }) || null;

  return jsonResponse_({
    ok: true,
    course: course,
    quizzes: quizzes,
    record: record,
  });
}

function handleSaveProgress_(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const emp = findEmployeeByCode_(ss, body.code);
    const courseId = String(body.courseId || '').trim();
    const courses = loadCourses_(ss, false);
    const course = courses.find(function (c) {
      return c.id === courseId;
    });
    if (!course) {
      throw new Error('해당 교육 과정을 찾을 수 없습니다.');
    }

    const quizzes = loadQuizzesByCourse_(ss, courseId, false);
    const hasQuiz = quizzes.length > 0;
    const sheet = ss.getSheetByName(SHEET_NAMES.RECORDS);
    const records = loadRecords_(ss);
    const existing = records.find(function (rec) {
      return rec.empId === emp.empId && rec.courseId === courseId;
    });

    const now = nowKstString_();
    const clientDuration = toNumber_(body.durationSeconds, 0);
    const effectiveDuration = Math.max(
      course.durationSeconds || 0,
      clientDuration || 0,
      existing ? existing.durationSeconds : 0
    );

    const isMeetCourse = course.videoType === 'meet';
    const meetCompleted = isMeetCourse && Boolean(body.meetCompleted);

    const incomingWatched = meetCompleted
      ? effectiveDuration || 3600
      : Math.max(0, Math.round(toNumber_(body.watchedSeconds, 0)));
    const incomingMaxReached = meetCompleted
      ? effectiveDuration || 3600
      : Math.max(0, Math.round(toNumber_(body.maxReachedSeconds, 0)));

    const watchedSeconds = existing
      ? Math.max(existing.watchedSeconds, incomingWatched)
      : incomingWatched;
    const maxReachedSeconds = existing
      ? Math.max(existing.maxReachedSeconds, incomingMaxReached)
      : incomingMaxReached;

    const progressPercent = meetCompleted
      ? 100
      : effectiveDuration > 0
        ? Math.min(100, Math.round((Math.min(watchedSeconds, effectiveDuration) / effectiveDuration) * 100))
        : 0;

    const videoCompleted =
      (existing && existing.videoCompleted) ||
      meetCompleted ||
      (effectiveDuration > 0 && progressPercent >= course.minWatchRatio);

    const quizPassed = existing ? existing.quizPassed : false;
    const quizScore = existing ? existing.quizScore : 0;
    const quizTotal = existing ? existing.quizTotal : quizzes.length;
    const signatureCompleted = existing ? existing.signatureCompleted : false;
    const signatureDataUrl = existing ? existing.signatureDataUrl : '';

    let status = '진행중';
    let completedAt = existing ? existing.completedAt : '';

    if (videoCompleted && (!hasQuiz || quizPassed) && signatureCompleted) {
      status = '이수완료';
      if (!completedAt) completedAt = now;
    } else if (videoCompleted && (!hasQuiz || quizPassed)) {
      status = '서명대기';
    } else if (videoCompleted && hasQuiz) {
      status = '퀴즈대기';
    }

    const recordId = existing ? existing.recordId : courseId + '_' + emp.empId;
    const firstAccessAt = existing ? existing.firstAccessAt : now;

    const rowData = [
      recordId,
      course.id,
      course.title,
      emp.empId,
      emp.name,
      emp.department,
      emp.position,
      firstAccessAt,
      now,
      watchedSeconds,
      maxReachedSeconds,
      effectiveDuration,
      progressPercent,
      videoCompleted,
      quizScore,
      quizTotal,
      quizPassed,
      status,
      completedAt,
      signatureCompleted,
      signatureDataUrl,
      existing ? existing.quizAttempts || 0 : 0,
    ];

    if (existing) {
      sheet.getRange(existing.rowIndex, 1, 1, rowData.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }

    return jsonResponse_({
      ok: true,
      record: {
        recordId: recordId,
        courseId: course.id,
        courseTitle: course.title,
        empId: emp.empId,
        name: emp.name,
        department: emp.department,
        position: emp.position,
        firstAccessAt: firstAccessAt,
        lastAccessAt: now,
        watchedSeconds: watchedSeconds,
        maxReachedSeconds: maxReachedSeconds,
        durationSeconds: effectiveDuration,
        progressPercent: progressPercent,
        videoCompleted: videoCompleted,
        quizScore: quizScore,
        quizTotal: quizTotal,
        quizPassed: quizPassed,
        status: status,
        completedAt: completedAt,
        signatureCompleted: signatureCompleted,
        signatureDataUrl: signatureDataUrl,
        quizAttempts: existing ? existing.quizAttempts || 0 : 0,
      },
    });
  } finally {
    lock.releaseLock();
  }
}

function handleSubmitQuiz_(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const emp = findEmployeeByCode_(ss, body.code);
    const courseId = String(body.courseId || '').trim();
    const courses = loadCourses_(ss, false);
    const course = courses.find(function (c) {
      return c.id === courseId;
    });
    if (!course) {
      throw new Error('해당 교육 과정을 찾을 수 없습니다.');
    }

    const quizzes = loadQuizzesByCourse_(ss, courseId, true);
    if (quizzes.length === 0) {
      throw new Error('이 교육에는 등록된 퀴즈가 없습니다.');
    }

    const records = loadRecords_(ss);
    const existing = records.find(function (rec) {
      return rec.empId === emp.empId && rec.courseId === courseId;
    });

    if (!existing || !existing.videoCompleted) {
      throw new Error('영상을 기준 시청률 이상 시청한 후 퀴즈를 제출할 수 있습니다.');
    }

    const submitted = Array.isArray(body.answers) ? body.answers : [];
    let correctCount = 0;
    const results = quizzes.map(function (q, idx) {
      const selected = toNumber_(submitted[idx], 0);
      const isCorrect = selected === q.answerIndex;
      if (isCorrect) correctCount++;
      return {
        questionNo: q.questionNo,
        selected: selected,
        correctAnswer: q.answerIndex,
        isCorrect: isCorrect,
        explanation: q.explanation,
        explanations: q.explanations || { ko: q.explanation, zh: q.explanation, bn: q.explanation },
      };
    });

    const total = quizzes.length;
    const scorePercent = Math.round((correctCount / total) * 100);
    const passThreshold = Math.max(70, course.passScorePercent || 70);
    const passed = scorePercent >= passThreshold;
    const now = nowKstString_();

    const finalPassed = existing.quizPassed || passed;
    const bestScore = Math.max(existing.quizScore || 0, correctCount);
    const signatureCompleted = Boolean(existing.signatureCompleted);
    const signatureDataUrl = existing.signatureDataUrl || '';
    const prevAttempts = existing.quizAttempts || 0;
    const currentAttempts = finalPassed ? prevAttempts + 1 : prevAttempts + 1;
    const requireRewatch = !finalPassed && currentAttempts >= MAX_QUIZ_ATTEMPTS;

    const nextWatched = requireRewatch ? 0 : existing.watchedSeconds;
    const nextMaxReached = requireRewatch ? 0 : existing.maxReachedSeconds;
    const nextProgress = requireRewatch ? 0 : existing.progressPercent;
    const nextVideoCompleted = requireRewatch ? false : true;
    const nextAttempts = requireRewatch ? 0 : currentAttempts;
    const status = requireRewatch
      ? '진행중'
      : finalPassed
        ? signatureCompleted
          ? '이수완료'
          : '서명대기'
        : '퀴즈대기';
    const completedAt = existing.completedAt || (finalPassed && signatureCompleted ? now : '');

    const sheet = ss.getSheetByName(SHEET_NAMES.RECORDS);
    const rowData = [
      existing.recordId,
      course.id,
      course.title,
      emp.empId,
      emp.name,
      emp.department,
      emp.position,
      existing.firstAccessAt,
      now,
      nextWatched,
      nextMaxReached,
      existing.durationSeconds,
      nextProgress,
      nextVideoCompleted,
      bestScore,
      total,
      finalPassed,
      status,
      completedAt,
      signatureCompleted,
      signatureDataUrl,
      nextAttempts,
    ];
    sheet.getRange(existing.rowIndex, 1, 1, rowData.length).setValues([rowData]);

    return jsonResponse_({
      ok: true,
      quizResult: {
        correctCount: correctCount,
        total: total,
        scorePercent: scorePercent,
        passScorePercent: passThreshold,
        passed: passed,
        attemptsUsed: currentAttempts,
        maxAttempts: MAX_QUIZ_ATTEMPTS,
        remainingAttempts: Math.max(0, MAX_QUIZ_ATTEMPTS - currentAttempts),
        requireRewatch: requireRewatch,
        results: results,
      },
      record: {
        recordId: existing.recordId,
        courseId: course.id,
        courseTitle: course.title,
        empId: emp.empId,
        name: emp.name,
        department: emp.department,
        position: emp.position,
        firstAccessAt: existing.firstAccessAt,
        lastAccessAt: now,
        watchedSeconds: nextWatched,
        maxReachedSeconds: nextMaxReached,
        durationSeconds: existing.durationSeconds,
        progressPercent: nextProgress,
        videoCompleted: nextVideoCompleted,
        quizScore: bestScore,
        quizTotal: total,
        quizPassed: finalPassed,
        status: status,
        completedAt: completedAt,
        signatureCompleted: signatureCompleted,
        signatureDataUrl: signatureDataUrl,
        quizAttempts: nextAttempts,
      },
    });
  } finally {
    lock.releaseLock();
  }
}

function handleSubmitSignature_(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const emp = findEmployeeByCode_(ss, body.code);
    const courseId = String(body.courseId || '').trim();
    const signatureDataUrl = String(body.signatureDataUrl || '').trim();

    if (!signatureDataUrl || signatureDataUrl.indexOf('data:image/') !== 0) {
      throw new Error('유효한 전자서명 데이터가 아닙니다. 서명을 입력해 주세요.');
    }
    if (signatureDataUrl.length > 48000) {
      throw new Error('서명 이미지 크기가 너무 큽니다. 다시 서명해 주세요.');
    }

    const courses = loadCourses_(ss, false);
    const course = courses.find(function (c) {
      return c.id === courseId;
    });
    if (!course) {
      throw new Error('해당 교육 과정을 찾을 수 없습니다.');
    }

    const quizzes = loadQuizzesByCourse_(ss, courseId, false);
    const hasQuiz = quizzes.length > 0;
    const records = loadRecords_(ss);
    const existing = records.find(function (rec) {
      return rec.empId === emp.empId && rec.courseId === courseId;
    });

    if (!existing || !existing.videoCompleted) {
      throw new Error('영상 시청을 먼저 완료해 주세요.');
    }
    if (hasQuiz && !existing.quizPassed) {
      throw new Error('이수 확인 퀴즈를 통과한 후 전자서명을 제출할 수 있습니다.');
    }

    const now = nowKstString_();
    const completedAt = existing.completedAt || now;
    const sheet = ss.getSheetByName(SHEET_NAMES.RECORDS);

    const rowData = [
      existing.recordId,
      course.id,
      course.title,
      emp.empId,
      emp.name,
      emp.department,
      emp.position,
      existing.firstAccessAt,
      now,
      existing.watchedSeconds,
      existing.maxReachedSeconds,
      existing.durationSeconds,
      existing.progressPercent,
      true,
      existing.quizScore,
      existing.quizTotal,
      existing.quizPassed,
      '이수완료',
      completedAt,
      true,
      signatureDataUrl,
      existing.quizAttempts || 0,
    ];
    sheet.getRange(existing.rowIndex, 1, 1, rowData.length).setValues([rowData]);

    return jsonResponse_({
      ok: true,
      record: {
        recordId: existing.recordId,
        courseId: course.id,
        courseTitle: course.title,
        empId: emp.empId,
        name: emp.name,
        department: emp.department,
        position: emp.position,
        firstAccessAt: existing.firstAccessAt,
        lastAccessAt: now,
        watchedSeconds: existing.watchedSeconds,
        maxReachedSeconds: existing.maxReachedSeconds,
        durationSeconds: existing.durationSeconds,
        progressPercent: existing.progressPercent,
        videoCompleted: true,
        quizScore: existing.quizScore,
        quizTotal: existing.quizTotal,
        quizPassed: existing.quizPassed,
        status: '이수완료',
        completedAt: completedAt,
        signatureCompleted: true,
        signatureDataUrl: signatureDataUrl,
        quizAttempts: existing.quizAttempts || 0,
      },
    });
  } finally {
    lock.releaseLock();
  }
}

function getOrCreateCertFolder_() {
  const iter = DriveApp.getFoldersByName(CERT_DRIVE_FOLDER_NAME);
  if (iter.hasNext()) {
    return iter.next();
  }
  return DriveApp.createFolder(CERT_DRIVE_FOLDER_NAME);
}

function handleGetMyCertificates_(body) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const emp = findEmployeeByCode_(ss, body.code);
  const all = loadCertificates_(ss);
  const mine = all.filter(function (c) {
    return c.empId === emp.empId;
  });
  return jsonResponse_({
    ok: true,
    certificates: mine,
    koshaLinks: loadKoshaLinks_(ss),
  });
}

function handleSubmitCertificate_(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const emp = findEmployeeByCode_(ss, body.code);
    const trainingType = String(body.trainingType || '정기안전보건교육').trim();
    const courseName = String(body.courseName || '').trim();
    const hours = toNumber_(body.hours, 0);
    const completedDate = String(body.completedDate || todayKstString_()).trim();
    const fileName = String(body.fileName || 'certificate').trim();
    const mimeType = String(body.mimeType || 'application/octet-stream').trim();
    const fileBase64 = String(body.fileBase64 || '').trim();

    if (!courseName) {
      throw new Error('수료한 교육 과정명을 입력해 주세요.');
    }
    if (!fileBase64) {
      throw new Error('수료증 파일(PDF 또는 사진)을 첨부해 주세요.');
    }

    let fileUrl = '';
    const safeFileName =
      emp.empId + '_' + emp.name + '_' + completedDate + '_' + fileName.replace(/[\\/:*?"<>|]/g, '_');

    try {
      const bytes = Utilities.base64Decode(fileBase64);
      const blob = Utilities.newBlob(bytes, mimeType, safeFileName);
      const folder = getOrCreateCertFolder_();
      const file = folder.createFile(blob);
      fileUrl = file.getUrl();
    } catch (driveErr) {
      // Drive 권한 미승인 시 경량 이미지는 시트 내 데이터 URL로 임시 보관 가능
      const inlineDataUrl = 'data:' + mimeType + ';base64,' + fileBase64;
      if (mimeType.indexOf('image/') === 0 && inlineDataUrl.length < 48000) {
        fileUrl = inlineDataUrl;
      } else {
        throw new Error(
          '수료증 원본을 구글 드라이브에 저장하려면 관리자가 Apps Script에서 Drive 권한을 1회 승인해야 합니다. (' +
            (driveErr.message || String(driveErr)) +
            ')'
        );
      }
    }

    const sheet = ss.getSheetByName(SHEET_NAMES.CERTIFICATES);
    if (!sheet) {
      throw new Error("구글 시트에 '공단수료증제출' 탭이 없습니다.");
    }

    const now = nowKstString_();
    const certId = 'CERT-' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd-HHmmss') + '-' + emp.empId;
    const rowData = [
      certId,
      now,
      emp.empId,
      emp.name,
      emp.department,
      emp.position,
      emp.nationality || '내국인',
      trainingType,
      courseName,
      hours,
      completedDate,
      fileName,
      mimeType,
      fileUrl,
      '검토대기',
      '',
    ];
    sheet.appendRow(rowData);

    return jsonResponse_({
      ok: true,
      certificate: {
        id: certId,
        submittedAt: now,
        empId: emp.empId,
        name: emp.name,
        department: emp.department,
        position: emp.position,
        nationality: emp.nationality || '내국인',
        trainingType: trainingType,
        courseName: courseName,
        hours: hours,
        completedDate: completedDate,
        fileName: fileName,
        fileType: mimeType,
        fileUrl: fileUrl,
        approvalStatus: '검토대기',
        adminMemo: '',
      },
    });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminUpdateCertificate_(body) {
  assertAdmin_(body);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const certId = String(body.certId || '').trim();
    const approvalStatus = String(body.approvalStatus || '승인완료').trim();
    const adminMemo = String(body.adminMemo || '').trim();
    const list = loadCertificates_(ss);
    const target = list.find(function (c) {
      return c.id === certId;
    });
    if (!target) {
      throw new Error('해당 수료증 제출 기록을 찾을 수 없습니다.');
    }
    const sheet = ss.getSheetByName(SHEET_NAMES.CERTIFICATES);
    sheet.getRange(target.rowIndex, 15, 1, 2).setValues([[approvalStatus, adminMemo]]);
    return jsonResponse_({ ok: true, certId: certId, approvalStatus: approvalStatus });
  } finally {
    lock.releaseLock();
  }
}

function assertAdmin_(body) {
  const pin = String(body.adminPin || '').trim();
  if (!pin || pin !== getAdminPin_()) {
    throw new Error('관리자 비밀번호가 올바르지 않습니다.');
  }
}

function handleAdminLogin_(body) {
  assertAdmin_(body);
  return jsonResponse_({ ok: true });
}

function handleAdminChangePin_(body) {
  assertAdmin_(body);
  const newPin = String(body.newPin || '').trim();
  if (newPin.length < 4 || newPin.length > 32) {
    throw new Error('새 비밀번호는 4자 이상 32자 이하로 입력해 주세요.');
  }
  PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', newPin);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = ss.getSheetByName(SHEET_NAMES.ADMIN_SETTINGS);
  if (s) {
    s.getRange('B3').setValue(nowKstString_() + ' (웹앱에서 변경)');
  }
  return jsonResponse_({ ok: true, message: '관리자 비밀번호가 변경되었습니다.' });
}

function handleAdminResetPin_(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const s = ss.getSheetByName(SHEET_NAMES.ADMIN_SETTINGS);
    if (!s) {
      throw new Error("구글 시트에 '관리자설정' 탭이 없습니다.");
    }
    const triggerVal = String(s.getRange('B2').getDisplayValue() || '')
      .trim()
      .toUpperCase();
    if (triggerVal !== 'RESET') {
      throw new Error(
        "보안 확인 실패: 안전교육 구글 시트의 '관리자설정' 탭 B2 셀에 RESET 을 입력한 뒤 다시 시도해 주세요."
      );
    }

    const requestedPin = String(body.newPin || '').trim();
    const nextPin = requestedPin || DEFAULT_ADMIN_PIN;
    if (nextPin.length < 4 || nextPin.length > 32) {
      throw new Error('새 비밀번호는 4자 이상 32자 이하로 입력해 주세요.');
    }

    PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', nextPin);
    s.getRange('B2').setValue('');
    s.getRange('B3').setValue(nowKstString_() + ' (비상 초기화 완료)');

    return jsonResponse_({
      ok: true,
      message: requestedPin
        ? '새 관리자 비밀번호로 안전하게 재설정되었습니다.'
        : '관리자 비밀번호가 기본값(admin2026)으로 초기화되었습니다.',
    });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminDashboard_(body) {
  assertAdmin_(body);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const empData = loadEmployees_(ss);
  const courses = loadCourses_(ss, true);
  const records = loadRecords_(ss);
  const certificates = loadCertificates_(ss);

  const coursesWithQuizzes = courses.map(function (c) {
    return Object.assign({}, c, {
      quizzes: loadQuizzesByCourse_(ss, c.id, true),
    });
  });

  // 보안상 직원 출퇴근번호는 마스킹하여 반환 (예: **07)
  const safeEmployees = empData.employees.map(function (emp) {
    return {
      empId: emp.empId,
      name: emp.name,
      position: emp.position,
      department: emp.department,
      status: emp.status,
      nationality: emp.nationality,
      maskedCode: emp.code ? '**' + emp.code.slice(-2) : '----',
    };
  });

  return jsonResponse_({
    ok: true,
    spreadsheetUrl: ss.getUrl(),
    employeeSyncReady: empData.ready,
    employees: safeEmployees,
    courses: coursesWithQuizzes,
    records: records,
    certificates: certificates,
    koshaLinks: loadKoshaLinks_(ss),
  });
}

function handleAdminSaveKoshaLinks_(body) {
  assertAdmin_(body);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = ss.getSheetByName(SHEET_NAMES.ADMIN_SETTINGS);
  if (!s) {
    throw new Error("구글 시트에 '관리자설정' 탭이 없습니다.");
  }
  const links = body.koshaLinks || {};
  const prod = String(links.production || '').trim() || 'https://edu.kosha.or.kr/';
  const office = String(links.office || '').trim();
  const supervisor = String(links.supervisor || '').trim();
  s.getRange('B4:B6').setValues([[prod], [office], [supervisor]]);
  return jsonResponse_({
    ok: true,
    koshaLinks: { production: prod, office: office, supervisor: supervisor },
  });
}

function handleAdminSaveCourse_(body) {
  assertAdmin_(body);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const course = body.course || {};
    const quizzes = Array.isArray(body.quizzes) ? body.quizzes : [];

    const courseSheet = ss.getSheetByName(SHEET_NAMES.COURSES);
    const quizSheet = ss.getSheetByName(SHEET_NAMES.QUIZZES);
    const existingCourses = loadCourses_(ss, true);

    const courseId = String(course.id || '').trim() || 'EDU-' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd-HHmm');
    const existing = existingCourses.find(function (c) {
      return c.id === courseId;
    });

    const rowData = [
      courseId,
      String(course.title || '').trim(),
      String(course.description || '').trim(),
      String(course.videoType || 'youtube').trim().toLowerCase(),
      String(course.videoUrl || '').trim(),
      toNumber_(course.durationSeconds, 0),
      toNumber_(course.minWatchRatio, 90),
      toNumber_(course.passScorePercent, 60),
      String(course.dueDate || '').trim(),
      course.active !== false,
      existing ? existing.createdAt : todayKstString_(),
      String(course.category || '정기안전교육').trim(),
    ];

    if (!rowData[1] || !rowData[4]) {
      throw new Error('교육명과 영상 URL은 필수입니다.');
    }

    if (existing) {
      courseSheet.getRange(existing.rowIndex, 1, 1, rowData.length).setValues([rowData]);
    } else {
      courseSheet.appendRow(rowData);
    }

    // 기존 해당 교육의 퀴즈 문항 삭제 후 새로 저장 (21열: 한·중·방글라데시 자동번역 포함)
    const quizCols = 21;
    if (quizSheet.getLastRow() >= 2) {
      const readCols = Math.min(quizCols, Math.max(9, quizSheet.getLastColumn()));
      const allQuizRows = quizSheet.getRange(2, 1, quizSheet.getLastRow() - 1, readCols).getValues();
      const keptRows = allQuizRows
        .filter(function (r) {
          return String(r[0] || '').trim() !== courseId;
        })
        .map(function (r) {
          while (r.length < quizCols) r.push('');
          return r;
        });
      quizSheet.getRange(2, 1, quizSheet.getLastRow() - 1, Math.max(readCols, quizCols)).clearContent();
      if (keptRows.length > 0) {
        quizSheet.getRange(2, 1, keptRows.length, quizCols).setValues(keptRows);
      }
    }

    quizzes.forEach(function (q, idx) {
      const opts = Array.isArray(q.options) ? q.options : [];
      const koQ = String(q.question || '').trim();
      const o1 = String(opts[0] || '').trim();
      const o2 = String(opts[1] || '').trim();
      const o3 = String(opts[2] || '').trim();
      const o4 = String(opts[3] || '').trim();
      const koExp = String(q.explanation || '').trim();

      quizSheet.appendRow([
        courseId,
        idx + 1,
        koQ,
        o1,
        o2,
        o3,
        o4,
        toNumber_(q.answerIndex, 1),
        koExp,
        safeTranslate_(koQ, 'zh-CN'),
        safeTranslate_(o1, 'zh-CN'),
        safeTranslate_(o2, 'zh-CN'),
        safeTranslate_(o3, 'zh-CN'),
        safeTranslate_(o4, 'zh-CN'),
        safeTranslate_(koExp, 'zh-CN'),
        safeTranslate_(koQ, 'bn'),
        safeTranslate_(o1, 'bn'),
        safeTranslate_(o2, 'bn'),
        safeTranslate_(o3, 'bn'),
        safeTranslate_(o4, 'bn'),
        safeTranslate_(koExp, 'bn'),
      ]);
    });

    return jsonResponse_({ ok: true, courseId: courseId });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminToggleCourse_(body) {
  assertAdmin_(body);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const courseId = String(body.courseId || '').trim();
    const courses = loadCourses_(ss, true);
    const target = courses.find(function (c) {
      return c.id === courseId;
    });
    if (!target) throw new Error('교육을 찾을 수 없습니다.');

    const sheet = ss.getSheetByName(SHEET_NAMES.COURSES);
    const nextActive = !target.active;
    sheet.getRange(target.rowIndex, 10).setValue(nextActive);
    return jsonResponse_({ ok: true, courseId: courseId, active: nextActive });
  } finally {
    lock.releaseLock();
  }
}
