import { BookOpen, Save } from "lucide-react";

export function RecordForm({ form, setForm, onSubmit, saving, message, submitLabel, title = "학습 기록" }) {
  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  return (
    <form className="record-panel" onSubmit={onSubmit}>
      <div className="section-title">
        <BookOpen size={20} />
        <h2>{title}</h2>
      </div>
      <label>
        날짜
        <input type="date" value={form.date} onChange={(event) => updateField("date", event.target.value)} />
      </label>
      <div className="toggle-row">
        <label className="check-line">
          <input type="checkbox" checked={form.classDay} onChange={(event) => updateField("classDay", event.target.checked)} />
          수업일
        </label>
        <label className="check-line">
          <input
            type="checkbox"
            checked={form.attended}
            disabled={!form.classDay}
            onChange={(event) => updateField("attended", event.target.checked)}
          />
          출석
        </label>
      </div>
      <label>
        비고
        <textarea value={form.note} onChange={(event) => updateField("note", event.target.value)} />
      </label>
      <div className="form-actions">
        <button className="primary-button" type="submit" disabled={saving}>
          <Save size={18} />
          {saving ? "저장 중" : submitLabel}
        </button>
        {message && <span>{message}</span>}
      </div>
    </form>
  );
}
