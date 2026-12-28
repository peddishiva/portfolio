'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ExperienceRow } from '@/types/portfolio';
import { Plus, Edit2, Trash2, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2, X, Briefcase } from 'lucide-react';

export default function AdminExperiencePage() {
  const [items, setItems] = useState<ExperienceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExperienceRow | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    role: '',
    organization: '',
    period: '',
    description: '',
    points: '',
    technical_focus: '',
    display_order: 1,
    is_published: true,
  });

  const loadExperience = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('experience')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      setItems(data || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load experience');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExperience();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      role: '',
      organization: '',
      period: '2025',
      description: '',
      points: 'Engineered AI modules and test pipelines\nCollaborated on model evaluation and data prep',
      technical_focus: 'Python, AI / ML, NLP',
      display_order: items.length + 1,
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: ExperienceRow) => {
    setEditingItem(item);
    setFormData({
      role: item.role,
      organization: item.organization,
      period: item.period,
      description: item.description || '',
      points: Array.isArray(item.points) ? (item.points as string[]).join('\n') : '',
      technical_focus: Array.isArray(item.technical_focus) ? item.technical_focus.join(', ') : '',
      display_order: item.display_order,
      is_published: item.is_published,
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
      const pointsArray = formData.points.split('\n').map((p) => p.trim()).filter(Boolean);
      const focusArray = formData.technical_focus.split(',').map((f) => f.trim()).filter(Boolean);

      const payload = {
        role: formData.role.trim(),
        organization: formData.organization.trim(),
        period: formData.period.trim(),
        description: formData.description.trim() || null,
        points: pointsArray,
        technical_focus: focusArray,
        display_order: Number(formData.display_order),
        is_published: formData.is_published,
        updated_at: new Date().toISOString(),
      };

      if (editingItem) {
        const { error } = await supabase.from('experience').update(payload).eq('id', editingItem.id);
        if (error) throw error;
        setSuccessMsg(`Experience "${formData.role}" updated!`);
      } else {
        const { error } = await supabase.from('experience').insert([payload]);
        if (error) throw error;
        setSuccessMsg(`Experience "${formData.role}" created!`);
      }

      setIsModalOpen(false);
      await loadExperience();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublished = async (item: ExperienceRow) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('experience')
        .update({ is_published: !item.is_published, updated_at: new Date().toISOString() })
        .eq('id', item.id);

      if (error) throw error;
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, is_published: !i.is_published } : i))
      );
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase.from('experience').delete().eq('id', id);
      if (error) throw error;
      setItems((prev) => prev.filter((i) => i.id !== id));
      setDeleteConfirmId(null);
      setSuccessMsg('Experience deleted.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8D8D5] dark:border-[#333333] pb-6">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-1">
            [ ICON // INFOSYS AI &amp; EXPERIENCE WINDOW ]
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
            Work Experience &amp; Internships
          </h1>
          <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
            Populates the Experience Dock app and the window opened by the INFOSYS AI home-screen icon.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Role</span>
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

      {loading ? (
        <div className="p-12 text-center text-xs font-mono text-[#666666] dark:text-[#A8A8A8]">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
          Loading experience from database...
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-[#D8D8D5] dark:border-[#333333] text-xs font-mono text-[#666666]">
          No experience records found. Click "Add Role" to create one.
        </div>
      ) : (
        <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] divide-y divide-[#D8D8D5] dark:divide-[#333333]">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#F9F9F7] dark:hover:bg-[#1D1D1D]"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="bg-[#EFEFEA] dark:bg-[#2A2A2A] px-2 py-0.5 font-bold">
                    #{item.display_order}
                  </span>
                  <span className="text-[#666666] dark:text-[#A8A8A8]">{item.period}</span>
                  {!item.is_published && (
                    <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.2">
                      DRAFT
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-[#111111] dark:text-[#F5F5F2]">
                  {item.role} · <span className="text-[#666666] dark:text-[#A8A8A8] font-medium">{item.organization}</span>
                </h3>

                {item.description && (
                  <p className="text-xs text-[#555555] dark:text-[#A8A8A8] leading-relaxed">
                    {item.description}
                  </p>
                )}

                {Array.isArray(item.points) && (item.points as string[]).length > 0 && (
                  <ul className="list-disc list-inside text-xs text-[#666666] dark:text-[#888888] space-y-0.5 pt-1">
                    {(item.points as string[]).slice(0, 3).map((pt, idx) => (
                      <li key={idx} className="line-clamp-1">{pt}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleTogglePublished(item)}
                  className="p-1.5 border border-[#D8D8D5] dark:border-[#333333]"
                  title={item.is_published ? 'Unpublish' : 'Publish'}
                >
                  {item.is_published ? (
                    <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-[#888888]" />
                  )}
                </button>
                <button
                  onClick={() => openEditModal(item)}
                  className="p-1.5 border border-[#D8D8D5] dark:border-[#333333]"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirmId(item.id)}
                  className="p-1.5 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 max-w-sm w-full space-y-4">
            <h4 className="text-sm font-bold">Delete Experience Entry</h4>
            <p className="text-xs text-[#666666] dark:text-[#A8A8A8]">
              Are you sure you want to remove this role from the database?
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
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 sm:p-8 max-w-lg w-full my-8 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D8D8D5] dark:border-[#333333] pb-3">
              <h3 className="text-base font-bold">
                {editingItem ? 'Edit Experience' : 'Add Experience'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Role Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g. AI Developer Intern"
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    placeholder="e.g. Infosys Springboard"
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Period *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    placeholder="e.g. 2025 or 2025–2026"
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

              <div>
                <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Description / Overview
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Summary of engineering focus"
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Accomplishments (one per line)
                </label>
                <textarea
                  rows={3}
                  value={formData.points}
                  onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Technical Focus (comma separated)
                </label>
                <input
                  type="text"
                  value={formData.technical_focus}
                  onChange={(e) => setFormData({ ...formData, technical_focus: e.target.value })}
                  placeholder="Python, NLP, Automation"
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="pt-1">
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
