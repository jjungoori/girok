import { Send } from "lucide-react";

export function HomeworkForm({ homework, setHomework, onSubmit }) {
  const updateField = (field, value) => setHomework((current) => ({ ...current, [field]: value }));
  return (
    <form className="record-panel" onSubmit={onSubmit}>
      <div className="section-title">
        <Send size={20} />
        <h2>숙제 부과</h2>
      </div>
      <label>
        숙제 제목
        <input value={homework.title} onChange={(event) => updateField("title", event.target.value)} required />
      </label>
      <label>
        마감일
        <input type="date" value={homework.dueDate} onChange={(event) => updateField("dueDate", event.target.value)} />
      </label>
      <label>
        상세 내용
        <textarea value={homework.detail} onChange={(event) => updateField("detail", event.target.value)} />
      </label>
      <button className="primary-button" type="submit">
        <Send size={18} />
        숙제 부과
      </button>
    </form>
  );
}
