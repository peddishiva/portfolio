'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { SkillRow } from '@/types/portfolio';
import { Plus, Edit2, Trash2, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2, X, Star } from 'lucide-react';

const PRESET_CATEGORIES = [
  'Programming & Core',
  'AI / ML & NLP',
  'Full-Stack & Web',
  'Tools & Automation',
  'Applied AI Systems',
];

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<SkillRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillRow | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Programming & Core',
    description: '',
    display_order: 1,
    is_primary: false,
    is_published: true,
  });

  const loadSkills = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      setSkills(data || []);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to load skills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const openAddModal = () => {
    setEditingSkill(null);
    setFormData({
      name: '',
      category: selectedCategory !== 'All' ? selectedCategory : 'Programming & Core',
      description: '',
      display_order: skills.length + 1,
      is_primary: false,
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (skill: SkillRow) => {
    setEditingSkill(skill);
    setFormData({
      name: skill.name,
      category: skill.category,
      description: skill.description || '',
      display_order: skill.display_order,
      is_primary: skill.is_primary,
      is_published: skill.is_published,
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const supabase = createClient();
      const payload = {
        name: formData.name.trim(),
        category: formData.category.trim(),
        description: formData.description.trim() || null,
        display_order: Number(formData.display_order),
        is_primary: formData.is_primary,
        is_published: formData.is_published,
        updated_at: new Date().toISOString(),
      };

      if (editingSkill) {
        const { error } = await supabase.from('skills').update(payload).eq('id', editingSkill.id);
        if (error) throw error;
        setSuccessMsg(`Skill "${formData.name}" updated!`);
      } else {
        const { error } = await supabase.from('skills').insert([payload]);
        if (error) throw error;
        setSuccessMsg(`Skill "${formData.name}" created!`);
      }

      setIsModalOpen(false);
      await loadSkills();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublished = async (skill: SkillRow) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('skills')
        .update({ is_published: !skill.is_published, updated_at: new Date().toISOString() })
        .eq('id', skill.id);

      if (error) throw error;
      setSkills((prev) =>
        prev.map((s) => (s.id === skill.id ? { ...s, is_published: !s.is_published } : s))
      );
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase.from('skills').delete().eq('id', id);
      if (error) throw error;
      setSkills((prev) => prev.filter((s) => s.id !== id));
      setDeleteConfirmId(null);
      setSuccessMsg('Skill removed.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete skill');
    }
  };

  const filteredSkills =
    selectedCategory === 'All'
      ? skills
      : skills.filter((s) => s.category.toLowerCase() === selectedCategory.toLowerCase());

  const categories = ['All', ...Array.from(new Set(skills.map((s) => s.category)))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8D8D5] dark:border-[#333333] pb-6">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-1">
            [ DOCK // Py · Nl · Fs · n8n &amp; TECH STACK ]
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
            Tech Stack &amp; Skills
          </h1>
          <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
            Categories 01–04 power the Dock shortcut icons (Py, Nl, Fs, n8n), the TECH STACK icon badge, and the Tech Stack window.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3 border border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 border border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Category Filter Chips */}
      <div className="flex flex-wrap gap-2 pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] border-[#111111] dark:border-[#F5F5F2] font-bold'
                : 'border-[#D8D8D5] dark:border-[#333333] hover:bg-[#EAEAEA] dark:hover:bg-[#252525]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs font-mono text-[#666666] dark:text-[#A8A8A8]">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
          Loading skills from database...
        </div>
      ) : filteredSkills.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-[#D8D8D5] dark:border-[#333333] text-xs font-mono text-[#666666]">
          No skills found in this category. Click "Add Skill" to create one.
        </div>
      ) : (
        <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] divide-y divide-[#D8D8D5] dark:divide-[#333333]">
          {filteredSkills.map((skill) => (
            <div
              key={skill.id}
              className="p-4 flex items-center justify-between gap-4 hover:bg-[#F9F9F7] dark:hover:bg-[#1D1D1D]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[10px] font-mono text-[#888888] w-6 text-right">
                  #{skill.display_order}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#111111] dark:text-[#F5F5F2]">
                      {skill.name}
                    </span>
                    {skill.is_primary && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.2 border border-amber-200 dark:border-amber-800">
                        <Star className="w-2.5 h-2.5 fill-current" />
                        <span>PRIMARY</span>
                      </span>
                    )}
                    {!skill.is_published && (
                      <span className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.2">
                        DRAFT
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-[#666666] dark:text-[#A8A8A8] mt-0.5">
                    <span className="uppercase">{skill.category}</span>
                    {skill.description && (
                      <>
                        <span>·</span>
                        <span>{skill.description}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleTogglePublished(skill)}
                  className="p-1.5 border border-[#D8D8D5] dark:border-[#333333]"
                  title={skill.is_published ? 'Unpublish' : 'Publish'}
                >
                  {skill.is_published ? (
                    <Eye className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 text-[#888888]" />
                  )}
                </button>

                <button
                  onClick={() => openEditModal(skill)}
                  className="p-1.5 border border-[#D8D8D5] dark:border-[#333333]"
                  title="Edit Skill"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setDeleteConfirmId(skill.id)}
                  className="p-1.5 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400"
                  title="Delete Skill"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 max-w-sm w-full space-y-4">
            <h4 className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2]">Delete Skill</h4>
            <p className="text-xs text-[#666666] dark:text-[#A8A8A8]">
              Are you sure you want to remove this skill from the database?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 text-xs font-mono border border-[#D8D8D5] dark:border-[#333333]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-3 py-1.5 text-xs font-mono bg-rose-600 text-white font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-[#D8D8D5] dark:border-[#333333] pb-3">
              <h3 className="text-base font-bold">
                {editingSkill ? 'Edit Skill' : 'Add New Skill'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Skill Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Python or Whisper"
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Category *
                </label>
                <input
                  type="text"
                  list="category-suggestions"
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
                <datalist id="category-suggestions">
                  {PRESET_CATEGORIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Tag / Focus
                  </label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="e.g. Primary, Core"
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: Number(e.target.value) })}
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-mono cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_primary}
                    onChange={(e) => setFormData({ ...formData, is_primary: e.target.checked })}
                  />
                  <span>Primary Highlight</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-mono cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  />
                  <span>Published</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#D8D8D5] dark:border-[#333333]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 text-xs font-mono border border-[#D8D8D5] dark:border-[#333333]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 text-xs font-mono bg-[#111111] text-white dark:bg-white dark:text-black font-bold"
                >
                  {submitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
