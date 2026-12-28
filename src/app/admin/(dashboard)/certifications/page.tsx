'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CertificationRow } from '@/types/portfolio';
import { Plus, Edit2, Trash2, Eye, EyeOff, CheckCircle2, AlertCircle, Loader2, X, Award, Star } from 'lucide-react';

export default function AdminCertificationsPage() {
  const [items, setItems] = useState<CertificationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CertificationRow | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    organization: '',
    issued_by: '',
    description: '',
    verification_label: 'VERIFIED CREDENTIAL',
    year: '2024',
    category: 'Cloud Engineering',
    display_order: 1,
    is_featured: false,
    is_published: true,
  });

  const loadCertifications = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('certifications')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      setItems(data || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load certifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertifications();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      organization: '',
      issued_by: '',
      description: '',
      verification_label: 'VERIFIED CREDENTIAL',
      year: '2025',
      category: 'Cloud Engineering',
      display_order: items.length + 1,
      is_featured: false,
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: CertificationRow) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      organization: item.organization,
      issued_by: item.issued_by || '',
      description: item.description || '',
      verification_label: item.verification_label || 'VERIFIED CREDENTIAL',
      year: item.year || '',
      category: item.category || '',
      display_order: item.display_order,
      is_featured: item.is_featured,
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
        title: formData.title.trim(),
        organization: formData.organization.trim(),
        issued_by: formData.issued_by.trim() || formData.organization.trim(),
        description: formData.description.trim() || null,
        verification_label: formData.verification_label.trim() || 'VERIFIED CREDENTIAL',
        year: formData.year.trim() || null,
        category: formData.category.trim() || null,
        display_order: Number(formData.display_order),
        is_featured: formData.is_featured,
        is_published: formData.is_published,
        updated_at: new Date().toISOString(),
      };

      if (editingItem) {
        const { error } = await supabase.from('certifications').update(payload).eq('id', editingItem.id);
        if (error) throw error;
        setSuccessMsg(`Certification "${formData.title}" updated!`);
      } else {
        const { error } = await supabase.from('certifications').insert([payload]);
        if (error) throw error;
        setSuccessMsg(`Certification "${formData.title}" created!`);
      }

      setIsModalOpen(false);
      await loadCertifications();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublished = async (item: CertificationRow) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('certifications')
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
      const { error } = await supabase.from('certifications').delete().eq('id', id);
      if (error) throw error;
      setItems((prev) => prev.filter((i) => i.id !== id));
      setDeleteConfirmId(null);
      setSuccessMsg('Certification deleted.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8D8D5] dark:border-[#333333] pb-6">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-1">
            [ ICON // N CREDENTIALS &amp; DOCK ARCHIVE ]
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
            Credentials Archive
          </h1>
          <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
            Published credentials set the home-screen count badge and populate the expandable list inside the Credentials &amp; Recognition window.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Credential</span>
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
          Loading credentials...
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-[#D8D8D5] dark:border-[#333333] text-xs font-mono text-[#666666]">
          No credentials found. Click "Add Credential" to create one.
        </div>
      ) : (
        <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] divide-y divide-[#D8D8D5] dark:divide-[#333333]">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F9F9F7] dark:hover:bg-[#1D1D1D]"
            >
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="bg-[#EFEFEA] dark:bg-[#2A2A2A] px-2 py-0.5 font-bold">
                    #{String(item.display_order).padStart(2, '0')}
                  </span>
                  <span className="text-[#666666] dark:text-[#A8A8A8] uppercase">
                    {item.organization}
                  </span>
                  {item.year && <span className="text-[#888888]">· {item.year}</span>}
                  {item.is_featured && (
                    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 border border-amber-200 dark:border-amber-800">
                      <Star className="w-3 h-3 fill-current" />
                      <span>FEATURED</span>
                    </span>
                  )}
                  {!item.is_published && (
                    <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.2">
                      DRAFT
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-[#111111] dark:text-[#F5F5F2]">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="text-xs text-[#666666] dark:text-[#A8A8A8] line-clamp-1">
                    {item.description}
                  </p>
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
            <h4 className="text-sm font-bold">Delete Credential</h4>
            <p className="text-xs text-[#666666] dark:text-[#A8A8A8]">
              Are you sure you want to delete this certification?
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
                {editingItem ? 'Edit Credential' : 'Add Credential'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Credential Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Google Associate Cloud Engineer"
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    placeholder="e.g. Google Cloud or Oracle"
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Issued By (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.issued_by}
                    onChange={(e) => setFormData({ ...formData, issued_by: e.target.value })}
                    placeholder="e.g. NPTEL / IIT"
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Year
                  </label>
                  <input
                    type="text"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    placeholder="2024"
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Cloud"
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                    Order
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
                  Verification Label
                </label>
                <input
                  type="text"
                  value={formData.verification_label}
                  onChange={(e) => setFormData({ ...formData, verification_label: e.target.value })}
                  placeholder="VERIFIED CREDENTIAL"
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-[#666666] dark:text-[#A8A8A8] mb-1">
                  Description / Topics Covered
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Coursework, practical competencies, and validated skills"
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 text-xs font-mono cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                  />
                  <span>Featured Card</span>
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
