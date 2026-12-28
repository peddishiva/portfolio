'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { LanguageRow } from '@/types/portfolio';
import { Plus, Edit2, Trash2, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2, X, Languages } from 'lucide-react';

export default function AdminLanguagesPage() {
  const [items, setItems] = useState<LanguageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LanguageRow | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    proficiency: 'Professional Working Proficiency',
    display_order: 1,
    is_published: true,
  });

  const loadLanguages = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      setItems(data || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load languages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLanguages();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      proficiency: 'Professional Working Proficiency',
      display_order: items.length + 1,
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: LanguageRow) => {
    setEditingItem(item);
    setFormData({
      name: item.language || (item as any).name || '',
      proficiency: item.proficiency,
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
      const payload = {
        language: formData.name.trim(),
        proficiency: formData.proficiency.trim(),
        display_order: Number(formData.display_order),
        is_published: formData.is_published,
        updated_at: new Date().toISOString(),
      };

      if (editingItem) {
        const { error } = await supabase.from('languages').update(payload).eq('id', editingItem.id);
        if (error) throw error;
        setSuccessMsg(`Language "${formData.name}" updated!`);
      } else {
        const { error } = await supabase.from('languages').insert([payload]);
        if (error) throw error;
        setSuccessMsg(`Language "${formData.name}" added!`);
      }

      setIsModalOpen(false);
      await loadLanguages();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase.from('languages').delete().eq('id', id);
      if (error) throw error;
      setItems((prev) => prev.filter((i) => i.id !== id));
      setDeleteConfirmId(null);
      setSuccessMsg('Language deleted.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete');
    }
  };

  const handleTogglePublished = async (item: LanguageRow) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('languages')
        .update({ is_published: !item.is_published, updated_at: new Date().toISOString() })
        .eq('id', item.id);
      if (error) throw error;
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, is_published: !i.is_published } : i))
      );
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle publication status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8D8D5] dark:border-[#333333] pb-6">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-1">
            [ ICON // N LANGUAGES ]
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
            Languages
          </h1>
          <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
            Published entries set the desktop icon count badge and populate the Languages window.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Language</span>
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
          Loading languages...
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-[#D8D8D5] dark:border-[#333333] text-xs font-mono text-[#666666]">
          No languages recorded yet. Click "Add Language" to create one.
        </div>
      ) : (
        <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] divide-y divide-[#D8D8D5] dark:divide-[#333333]">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-4 flex items-center justify-between gap-4 hover:bg-[#F9F9F7] dark:hover:bg-[#1D1D1D]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[10px] font-mono text-[#888888] w-6 text-right">
                  #{item.display_order}
                </span>

                <div>
                  <h3 className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2]">
                    {item.language || (item as any).name}
                  </h3>
                  <div className="text-[11px] font-mono text-[#666666] dark:text-[#A8A8A8]">
                    {item.proficiency}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleTogglePublished(item)}
                  className="p-1.5 border border-[#D8D8D5] dark:border-[#333333] cursor-pointer"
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
            <h4 className="text-sm font-bold">Delete Language</h4>
            <p className="text-xs text-[#666666] dark:text-[#A8A8A8]">
              Are you sure you want to remove this language?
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
          <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between border-b border-[#D8D8D5] dark:border-[#333333] pb-3">
              <h3 className="text-base font-bold">
                {editingItem ? 'Edit Language' : 'Add Language'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Language Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. English, Telugu, Hindi"
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Proficiency *
                </label>
                <select
                  value={formData.proficiency}
                  onChange={(e) => setFormData({ ...formData, proficiency: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                >
                  <option value="Native or Bilingual Proficiency">Native or Bilingual Proficiency</option>
                  <option value="Professional Working Proficiency">Professional Working Proficiency</option>
                  <option value="Full Professional Proficiency">Full Professional Proficiency</option>
                  <option value="Limited Working Proficiency">Limited Working Proficiency</option>
                  <option value="Elementary Proficiency">Elementary Proficiency</option>
                </select>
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
