import React, { useState } from 'react';
import { BookOpen, Plus, Trash2, Edit3, Save, X, Lightbulb, GraduationCap } from 'lucide-react';
import { Subject, DifficultyLevel, WeaknessLevel } from '../types';

interface SubjectManagerProps {
  subjects: Subject[];
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subjectId: string) => void;
}

const PALETTE = [
  '#EF4444', // Rose Red
  '#F59E0B', // Amber Orange
  '#3B82F6', // Royal Blue
  '#10B981', // Emerald Green
  '#8B5CF6', // Purple-Vibrant
  '#EC4899', // Pink-Punch
  '#06B6D4', // Cyan-Ocean
];

export default function SubjectManager({
  subjects,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
}: SubjectManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Medium');
  const [weakness, setWeakness] = useState<WeaknessLevel>('Neutral');
  const [color, setColor] = useState(PALETTE[2]);
  const [chaptersTotal, setChaptersTotal] = useState(10);
  const [chaptersCompleted, setChaptersCompleted] = useState(0);

  // Edit State
  const [editName, setEditName] = useState('');
  const [editDifficulty, setEditDifficulty] = useState<DifficultyLevel>('Medium');
  const [editWeakness, setEditWeakness] = useState<WeaknessLevel>('Neutral');
  const [editColor, setEditColor] = useState('#3B82F6');
  const [editChaptersTotal, setEditChaptersTotal] = useState(10);
  const [editChaptersCompleted, setEditChaptersCompleted] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddSubject({
      name: name.trim(),
      difficulty,
      weakness,
      color,
      chaptersTotal: Math.max(1, chaptersTotal),
      chaptersCompleted: Math.min(chaptersTotal, Math.max(0, chaptersCompleted))
    });

    // Reset Form
    setName('');
    setDifficulty('Medium');
    setWeakness('Neutral');
    setColor(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
    setChaptersTotal(10);
    setChaptersCompleted(0);
    setShowAddForm(false);
  };

  const startEdit = (sub: Subject) => {
    setEditingSubId(sub.id);
    setEditName(sub.name);
    setEditDifficulty(sub.difficulty);
    setEditWeakness(sub.weakness);
    setEditColor(sub.color);
    setEditChaptersTotal(sub.chaptersTotal);
    setEditChaptersCompleted(sub.chaptersCompleted);
  };

  const handleUpdate = (id: string) => {
    if (!editName.trim()) return;

    onEditSubject({
      id,
      name: editName.trim(),
      difficulty: editDifficulty,
      weakness: editWeakness,
      color: editColor,
      chaptersTotal: Math.max(1, editChaptersTotal),
      chaptersCompleted: Math.min(editChaptersTotal, Math.max(0, editChaptersCompleted))
    });

    setEditingSubId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header and Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Manage Your Subjects</h2>
          <p className="text-xs text-slate-500 font-mono mt-0.5">Configure subject difficulty layers and textbook progress trackers.</p>
        </div>
        <button
          id="btn-toggle-add-subject"
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-slate-950 text-white font-medium text-xs px-3.5 py-2 rounded-xl hover:bg-slate-800 transition duration-150 flex items-center space-x-2 cursor-pointer"
        >
          {showAddForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          <span>{showAddForm ? 'Close Setup' : 'Add Subject Blueprint'}</span>
        </button>
      </div>

      {/* Add Subject Collapsible Panel */}
      {showAddForm && (
        <form
          id="add-subject-form"
          onSubmit={handleSubmit}
          className="bg-white border border-slate-205/60 p-5 rounded-2xl animate-in fade-in duration-200 space-y-4 shadow-none"
        >
          <h3 className="text-[10px] font-bold tracking-wider text-slate-500 font-mono uppercase flex items-center space-x-1.5 mb-2">
            <GraduationCap className="h-3.5 w-3.5 text-slate-900" />
            <span>Create New Subject Blueprint</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1.5">Subject Title</label>
              <input
                id="input-subject-name"
                type="text"
                placeholder="e.g. Java OOP Frameworks, Discrete Mathematics"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs font-mono border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-slate-900"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1.5">Difficulty Profile</label>
              <select
                id="select-subject-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                className="w-full text-xs border border-slate-200 rounded-xl px-2 py-2 focus:outline-none bg-white"
              >
                <option value="Easy">Easy (Light workload priority)</option>
                <option value="Medium">Medium (Balanced allocation)</option>
                <option value="Hard">Hard (High focus & double slots)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1.5">Self-Weakness Rating</label>
              <select
                id="select-subject-weakness"
                value={weakness}
                onChange={(e) => setWeakness(e.target.value as WeaknessLevel)}
                className="w-full text-xs border border-slate-200 rounded-xl px-2 py-2 focus:outline-none bg-white"
              >
                <option value="Strong">Strong (Understand concepts easily)</option>
                <option value="Neutral">Neutral (Moderate review needed)</option>
                <option value="Weak">Weak (Needs intensive repetition)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1.5">Textbook Chapters (Syllabus Size)</label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-[9px] text-slate-400 font-mono mb-1">Total Chapters</span>
                  <input
                    id="input-chapters-total"
                    type="number"
                    min="1"
                    value={chaptersTotal}
                    onChange={(e) => setChaptersTotal(parseInt(e.target.value) || 1)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-2 py-1.5 focus:outline-none"
                  />
                </div>
                <div>
                  <span className="block text-[9px] text-slate-400 font-mono mb-1">Completed Chapters</span>
                  <input
                    id="input-chapters-completed"
                    type="number"
                    min="0"
                    max={chaptersTotal}
                    value={chaptersCompleted}
                    onChange={(e) => setChaptersCompleted(parseInt(e.target.value) || 0)}
                    className="w-full text-xs border border-slate-200 rounded-xl px-2 py-1.5 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-medium text-slate-600 mb-1.5">Subject Accent Color</label>
              <div className="flex flex-wrap gap-2 pt-1">
                {PALETTE.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`h-7 w-7 rounded-full border border-slate-200 transition duration-150 flex items-center justify-center cursor-pointer ${
                      color === c ? 'scale-110 shadow-xs ring-1 ring-slate-900 ring-offset-2' : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: c }}
                  >
                    {color === c && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white block" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-3">
            <button
              id="btn-cancel-add-subject"
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-xl"
            >
              Cancel
            </button>
            <button
              id="submit-add-subject"
              type="submit"
              className="bg-slate-950 text-white font-semibold text-xs px-4 py-1.5 rounded-xl hover:bg-slate-800 transition cursor-pointer"
            >
              Add Subject Card
            </button>
          </div>
        </form>
      )}

      {/* Main Subject Grid Cards */}
      <div id="subject-cards-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((sub) => {
          const isEditing = editingSubId === sub.id;
          const chaptersPercent = Math.round((sub.chaptersCompleted / sub.chaptersTotal) * 100);

          return (
            <div
              key={sub.id}
              className="bg-white border border-slate-200/60 rounded-xl overflow-hidden hover:border-slate-400 transition flex flex-col justify-between"
              style={{ borderTop: `3px solid ${sub.color}` }}
            >
              {isEditing ? (
                // EDIT COMPONENT STATE
                <div className="p-4 space-y-4 flex-1">
                  <div>
                    <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-450 mb-1 font-mono">Edit Subject Title</span>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full text-xs font-mono border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-450 mb-1 font-mono">Difficulty</span>
                      <select
                        value={editDifficulty}
                        onChange={(e) => setEditDifficulty(e.target.value as DifficultyLevel)}
                        className="w-full text-xs border border-slate-200 rounded-xl p-1.5 bg-white"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-450 mb-1 font-mono">Weakness</span>
                      <select
                        value={editWeakness}
                        onChange={(e) => setEditWeakness(e.target.value as WeaknessLevel)}
                        className="w-full text-xs border border-slate-200 rounded-xl p-1.5 bg-white"
                      >
                        <option value="Strong">Strong</option>
                        <option value="Neutral">Neutral</option>
                        <option value="Weak">Weak</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-450 mb-1 font-mono">Completed</span>
                      <input
                        type="number"
                        min="0"
                        max={editChaptersTotal}
                        value={editChaptersCompleted}
                        onChange={(e) => setEditChaptersCompleted(parseInt(e.target.value) || 0)}
                        className="w-full text-xs border border-slate-200 rounded-xl p-1.5"
                      />
                    </div>
                    <div>
                      <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-450 mb-1 font-mono">Total</span>
                      <input
                        type="number"
                        min="1"
                        value={editChaptersTotal}
                        onChange={(e) => setEditChaptersTotal(parseInt(e.target.value) || 1)}
                        className="w-full text-xs border border-slate-200 rounded-xl p-1.5"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-450 mb-1 font-mono">Accent Paint</span>
                    <div className="flex gap-1.5 pt-1">
                      {PALETTE.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setEditColor(c)}
                          className={`h-5 w-5 rounded-full border border-slate-200 ${editColor === c ? 'ring-1 ring-slate-900 ring-offset-1 scale-105' : ''}`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-1.5 pt-2">
                    <button
                      onClick={() => setEditingSubId(null)}
                      className="px-2.5 py-1 text-[11px] font-medium border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleUpdate(sub.id)}
                      className="px-3 py-1 text-[11px] font-semibold bg-slate-950 text-white rounded-lg hover:bg-slate-800"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                // READ COMPONENT CARD
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-slate-900 text-[14px] leading-snug line-clamp-1" title={sub.name}>{sub.name}</h3>
                      <div className="flex space-x-1 ml-2 shrink-0">
                        <button
                          onClick={() => startEdit(sub)}
                          className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded transition cursor-pointer"
                          title="Edit settings"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you certain you want to delete "${sub.name}"?`)) {
                              onDeleteSubject(sub.id);
                            }
                          }}
                          className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition cursor-pointer"
                          title="Delete card"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2 py-0.5 border border-slate-200 rounded text-[9.5px] font-medium text-slate-650 bg-slate-50">
                        {sub.difficulty}
                      </span>
                      <span className="px-2 py-0.5 border border-slate-200 rounded text-[9.5px] font-medium text-slate-650 bg-slate-50">
                        {sub.weakness === 'Weak' ? 'Needs Work' : sub.weakness === 'Neutral' ? 'Satisfactory' : 'Strong'}
                      </span>
                    </div>
                  </div>

                  {/* Textbook Progress Meter */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-slate-400">Chapters:</span>
                      <span className="text-slate-700 font-semibold">{sub.chaptersCompleted} / {sub.chaptersTotal} ({chaptersPercent}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${chaptersPercent}%`,
                          backgroundColor: sub.color
                        }}
                      />
                    </div>
                  </div>

                  {/* Syllabus helper tip */}
                  <div className="bg-slate-50/50 px-3 py-2 rounded-xl border border-slate-200/50 flex items-start space-x-2">
                    <Lightbulb className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-slate-500 leading-normal font-mono">
                      {chaptersPercent === 100 ? (
                        <span className="text-slate-900 font-semibold">✨ Fully covered.</span>
                      ) : chaptersPercent > 60 ? (
                        <span>{sub.chaptersTotal - sub.chaptersCompleted} left. Deep stage.</span>
                      ) : (
                        <span>Initial phase. Schedule more priority.</span>
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {subjects.length === 0 && (
          <div className="col-span-full border border-dashed border-slate-205 rounded-2xl p-10 text-center bg-slate-50/50">
            <BookOpen className="h-8 w-8 text-slate-350 mx-auto mb-2 opacity-80" />
            <span className="block font-bold text-slate-800 text-sm">No active subjects registered</span>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Click "Add Subject" to begin charting your curriculum tracks.</p>
          </div>
        )}
      </div>
    </div>
  );
}
