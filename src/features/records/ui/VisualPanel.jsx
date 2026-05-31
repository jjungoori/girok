import { CalendarCheck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function VisualPanel({ heatmap, chartData }) {
  return (
    <section className="visual-panel">
      <div className="section-title">
        <CalendarCheck size={20} />
        <h2>학습 잔디</h2>
      </div>
      <div className="heatmap" aria-label="최근 16주 학습 활동">
        {heatmap.map((week, weekIndex) => (
          <div className="heat-week" key={weekIndex}>
            {week.map((day) => (
              <div className={`heat-cell level-${day.level}`} key={day.date} title={day.date} />
            ))}
          </div>
        ))}
      </div>
      <div className="legend">
        <span>적음</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <i className={`heat-cell level-${level}`} key={level} />
        ))}
        <span>많음</span>
      </div>
      <div className="chart-stack">
        <ChartCard title="출석">
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis ticks={[0, 1]} />
              <Tooltip />
              <Bar dataKey="attendance" name="출석" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </section>
  );
}

function ChartCard({ title, children }) {
  return (
    <article className="chart-card">
      <h3>{title}</h3>
      {children}
    </article>
  );
}
