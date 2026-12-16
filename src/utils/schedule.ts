export interface MonthlyScheduleInfo {
  date: Date;
  dateIso: string;
  monthNumber: number;
  displayKo: string;
  displayZh: string;
  displayBn: string;
  displayReport: string;
  dDayText: string;
  isToday: boolean;
}

export function getLastMondayOfMonth(year: number, monthIndex: number): Date {
  // 해당 월의 마지막 날
  const lastDay = new Date(year, monthIndex + 1, 0);
  const dayOfWeek = lastDay.getDay(); // 0=일, 1=월, ..., 6=토
  const diff = (dayOfWeek + 6) % 7; // 월요일(1)로부터 며칠 지났는지
  return new Date(year, monthIndex, lastDay.getDate() - diff, 16, 0, 0, 0);
}

export function getNextMonthlyTrainingSchedule(now: Date = new Date()): MonthlyScheduleInfo {
  // 정기 안전보건교육은 2027년 1월부터 매월 마지막 주 월요일에 실시
  const effectiveNow =
    now.getFullYear() < 2027 ? new Date(2027, 0, 1, 0, 0, 0, 0) : now;

  const thisMonthLastMon = getLastMondayOfMonth(
    effectiveNow.getFullYear(),
    effectiveNow.getMonth()
  );
  const endOfThisSession = new Date(
    thisMonthLastMon.getFullYear(),
    thisMonthLastMon.getMonth(),
    thisMonthLastMon.getDate(),
    17,
    30,
    0,
    0
  );

  const target =
    effectiveNow.getTime() <= endOfThisSession.getTime()
      ? thisMonthLastMon
      : getLastMondayOfMonth(effectiveNow.getFullYear(), effectiveNow.getMonth() + 1);

  const y = target.getFullYear();
  const m = target.getMonth() + 1;
  const d = target.getDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  const dateIso = `${y}-${pad(m)}-${pad(d)}`;

  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const targetMidnight = new Date(y, target.getMonth(), d).getTime();
  const diffDays = Math.round((targetMidnight - todayMidnight) / (1000 * 60 * 60 * 24));

  const isToday = diffDays === 0;
  const dDayText = isToday ? '오늘 16:00 진행' : `D-${diffDays}`;

  return {
    date: target,
    dateIso,
    monthNumber: m,
    displayKo: `${y}년 ${m}월 ${d}일 (월) 오후 4:00 ~ 5:00`,
    displayZh: `${y}年${m}月${d}日（周一）16:00 ~ 17:00（每月最后一个周一）`,
    displayBn: `${y}-${pad(m)}-${pad(d)} (সোমবার) বিকাল ৪:০০ ~ ৫:০০ (প্রতি মাসের শেষ সোমবার)`,
    displayReport: `${dateIso} (월) 16:00 ~ 17:00 (1시간)`,
    dDayText,
    isToday,
  };
}
