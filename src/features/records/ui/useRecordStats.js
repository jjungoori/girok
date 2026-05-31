import { useMemo } from "react";

export function useStats(logs) {
  return useMemo(() => {
    const classLogs = logs.filter((log) => log.classDay);
    const attended = classLogs.filter((log) => log.attended).length;
    const notes = logs.filter((log) => log.note).length;
    return {
      total: logs.length,
      classDays: classLogs.length,
      attendanceRate: classLogs.length ? Math.round((attended / classLogs.length) * 100) : 0,
      noteDays: notes
    };
  }, [logs]);
}

export function useChartData(logs) {
  return useMemo(
    () =>
      [...logs].reverse().slice(-20).map((log) => ({
        date: log.date.slice(5),
        attendance: log.attended ? 1 : 0
      })),
    [logs]
  );
}
