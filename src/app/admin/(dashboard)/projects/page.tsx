'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { portfolioData } from '@/data/portfolioData';
import { ProjectRow } from '@/types/portfolio';
import { safeAssetUrl } from '@/lib/siteSettings';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Github,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Star,
  ExternalLink,
  Upload,
} from 'lucide-react';

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectRow | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'Applied AI & Speech Intelligence',
    short_description: '',
    description: '',
    technologies: 'Python, FastAPI',
    github_url: 'https://github.com/peddishiva',
    live_url: '',
    image_url: '',
    facts: '',
    metrics: '',
    display_order: 1,
    is_featured: false,
    is_published: true,
  });

  const loadProjects = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        setProjects(data);
      } else {
        // Map from fallbackData if table is initially empty
        const initialList: ProjectRow[] = portfolioData.projects.items.map((p, idx) => ({
          id: p.id,
          title: p.title,
          slug: p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          category: p.category,
          short_description: p.description,
          description: p.description,
          technologies: p.technologies,
          github_url: p.githubUrl,
          live_url: p.liveUrl || null,
          facts: p.verifiedFacts as any,
          metrics: p.visualFlow as any,
          architecture: p.architectureTabs as any,
          display_order: idx + 1,
          is_featured: idx < 2,
          is_published: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));
        setProjects(initialList);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openAddModal = () => {
    setEditingProject(null);
    setFormData({
      title: '',
      slug: '',
      category: 'Applied AI & Speech Intelligence',
      short_description: '',
      description: '',
      technologies: 'Python, FastAPI',
      github_url: 'https://github.com/peddishiva',
      live_url: '',
      image_url: '',
      facts: 'Separates speaker channels using PyAnnote diarization\nTranscribes conversations with Whisper\nEvaluates compliance checklists via LLM analysis',
      metrics: 'Audio Ingest -> Diarization\nTranscription via Whisper\nCompliance Scoring via LLM',
      display_order: projects.length + 1,
      is_featured: false,
      is_published: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (proj: ProjectRow) => {
    setEditingProject(proj);
    setFormData({
      title: proj.title,
      slug: proj.slug,
      category: proj.category,
      short_description: proj.short_description || '',
      description: proj.description,
      technologies: Array.isArray(proj.technologies) ? proj.technologies.join(', ') : '',
      github_url: proj.github_url || '',
      live_url: proj.live_url || '',
      image_url: proj.image_url || '',
      facts: Array.isArray(proj.facts) ? (proj.facts as string[]).join('\n') : '',
      metrics: Array.isArray(proj.metrics) ? (proj.metrics as string[]).join('\n') : '',
      display_order: proj.display_order,
      is_featured: proj.is_featured,
      is_published: proj.is_published,
    });
    setIsModalOpen(true);
  };

  const handleUploadProjectImage = async (file: File) => {
    setUploadingImage(true);
    setErrorMsg(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', 'projects');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error || 'Upload failed.');
      setFormData((prev) => ({ ...prev, image_url: body.url }));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const supabase = createClient();
      const techArray = formData.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const factsArray = formData.facts
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean);

      const metricsArray = formData.metrics
        .split('\n')
        .map((m) => m.trim())
        .filter(Boolean);

      const autoSlug = formData.slug.trim() || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

      const existingArch =
        editingProject?.architecture &&
        Array.isArray(editingProject.architecture) &&
        editingProject.architecture.length > 0
          ? editingProject.architecture
          : [
              {
                id: 'overview',
                label: 'OVERVIEW',
                description: formData.description.trim() || 'Project architecture details will be added soon.',
                steps:
                  metricsArray.length > 0
                    ? metricsArray.map((step, sIdx) => ({
                        step: `0${sIdx + 1}`,
                        title: step,
                        detail: `Pipeline stage: ${step}`,
                        tag: 'PIPELINE',
                      }))
                    : [],
              },
            ];

      const payload = {
        title: formData.title.trim(),
        slug: autoSlug,
        category: formData.category.trim(),
        short_description: formData.short_description.trim() || null,
        description: formData.description.trim(),
        technologies: techArray,
        github_url: formData.github_url.trim() || null,
        live_url: formData.live_url.trim() || null,
        ...(formData.image_url.trim()
          ? { image_url: safeAssetUrl(formData.image_url.trim(), '') || null }
          : { image_url: null }),
        facts: factsArray,
        metrics: metricsArray,
        architecture: existingArch,
        display_order: Number(formData.display_order),
        is_featured: formData.is_featured,
        is_published: formData.is_published,
        updated_at: new Date().toISOString(),
      };

      if (editingProject) {
        const { error } = await supabase
          .from('projects')
          .update(payload)
          .eq('id', editingProject.id);

        if (error) throw error;
        setSuccessMsg(`Project "${formData.title}" updated successfully!`);
      } else {
        const { error } = await supabase
          .from('projects')
          .insert([payload]);

        if (error) throw error;
        setSuccessMsg(`Project "${formData.title}" created successfully!`);
      }

      setIsModalOpen(false);
      await loadProjects();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublished = async (proj: ProjectRow) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('projects')
        .update({ is_published: !proj.is_published, updated_at: new Date().toISOString() })
        .eq('id', proj.id);

      if (error) throw error;

      setProjects((prev) =>
        prev.map((p) => (p.id === proj.id ? { ...p, is_published: !p.is_published } : p))
      );
      setSuccessMsg(`Toggled publication for "${proj.title}"`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle project status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) throw error;

      setProjects((prev) => prev.filter((p) => p.id !== id));
      setDeleteConfirmId(null);
      setSuccessMsg('Project removed successfully!');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete project');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8D8D5] dark:border-[#333333] pb-6">
        <div>
          <div className="text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase mb-1">
            [ DOCK // PROJECTS &amp; 2 DESKTOP PINS ]
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
            Projects Directory
          </h1>
          <p className="text-xs text-[#666666] dark:text-[#A8A8A8] mt-1">
            All published projects appear in the Dock Projects window. The first two entries also pin to the home screen.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider hover:opacity-90 transition-opacity self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Messages */}
      {successMsg && (
        <div className="p-4 border border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 border border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Projects List */}
      {loading ? (
        <div className="p-12 text-center text-xs font-mono text-[#666666] dark:text-[#A8A8A8]">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
          Fetching projects from Supabase...
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-[#D8D8D5] dark:border-[#333333] text-xs font-mono text-[#666666]">
          No projects registered yet. Click "New Project" to add one.
        </div>
      ) : (
        <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] divide-y divide-[#D8D8D5] dark:divide-[#333333]">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F9F9F7] dark:hover:bg-[#1D1D1D] transition-colors"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                  <span className="bg-[#EFEFEA] dark:bg-[#2A2A2A] px-2 py-0.5 font-bold">
                    #{String(proj.display_order).padStart(2, '0')}
                  </span>
                  {(proj.id === 'proj-1' || proj.id === 'proj-2' || proj.display_order <= 2) && proj.is_published && (
                    <span className="px-2 py-0.5 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                      DESKTOP PIN
                    </span>
                  )}
                  <span className="text-[#666666] dark:text-[#A8A8A8] uppercase">
                    {proj.category}
                  </span>
                  {proj.is_featured && (
                    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 border border-amber-200 dark:border-amber-800">
                      <Star className="w-3 h-3 fill-current" />
                      <span>FEATURED</span>
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 ${
                      proj.is_published
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {proj.is_published ? 'PUBLISHED' : 'DRAFT'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#111111] dark:text-[#F5F5F2] truncate">
                  {proj.title}
                </h3>
                <p className="text-xs text-[#666666] dark:text-[#A8A8A8] line-clamp-2 leading-relaxed">
                  {proj.description}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {proj.technologies?.slice(0, 5).map((tech, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-mono border border-[#D8D8D5] dark:border-[#333333] px-1.5 py-0.5 text-[#555555] dark:text-[#A8A8A8]"
                    >
                      {tech}
                    </span>
                  ))}
                  {proj.technologies?.length > 5 && (
                    <span className="text-[10px] font-mono text-[#888888]">
                      +{proj.technologies.length - 5}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  onClick={() => handleTogglePublished(proj)}
                  className="p-2 border border-[#D8D8D5] dark:border-[#333333] hover:bg-[#EFEFEA] dark:hover:bg-[#2A2A2A] text-xs"
                  title={proj.is_published ? 'Unpublish' : 'Publish'}
                >
                  {proj.is_published ? (
                    <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-[#888888]" />
                  )}
                </button>

                <button
                  onClick={() => openEditModal(proj)}
                  className="p-2 border border-[#D8D8D5] dark:border-[#333333] hover:bg-[#EFEFEA] dark:hover:bg-[#2A2A2A] text-xs"
                  title="Edit Project"
                >
                  <Edit2 className="w-4 h-4 text-[#111111] dark:text-[#F5F5F2]" />
                </button>

                <button
                  onClick={() => setDeleteConfirmId(proj.id)}
                  className="p-2 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs"
                  title="Delete Project"
                >
                  <Trash2 className="w-4 h-4" />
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
            <h4 className="text-sm font-bold text-[#111111] dark:text-[#F5F5F2]">
              Confirm Project Deletion
            </h4>
            <p className="text-xs text-[#666666] dark:text-[#A8A8A8] leading-relaxed">
              Are you sure you want to permanently remove this project from your database?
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

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-[#181818] border border-[#D8D8D5] dark:border-[#333333] p-6 sm:p-8 max-w-2xl w-full my-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D8D8D5] dark:border-[#333333] pb-4">
              <h3 className="text-lg font-bold text-[#111111] dark:text-[#F5F5F2]">
                {editingProject ? 'Edit Project' : 'Create New Project'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-[#666666] hover:text-[#111111] dark:hover:text-[#F5F5F2]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                    placeholder="e.g. AI Call Auditor"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                    placeholder="e.g. ai-call-auditor"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                    placeholder="e.g. Applied AI & Speech Intelligence"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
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
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                  Short Description / Summary
                </label>
                <input
                  type="text"
                  value={formData.short_description}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  placeholder="Concise single-line summary"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                  Detailed Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                  Technologies (comma-separated) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                  placeholder="Python, FastAPI, PyAnnote Audio, Whisper"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={formData.github_url}
                    onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                    placeholder="https://github.com/peddishiva/..."
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                    Live Demo URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.live_url}
                    onChange={(e) => setFormData({ ...formData, live_url: e.target.value })}
                    className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8]">
                  Project Screenshot / Banner (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    className="flex-1 bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                    placeholder="https://... or upload an image"
                  />
                  <label className="inline-flex items-center gap-1.5 border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono hover:bg-[#F5F5F2] dark:hover:bg-[#222222] cursor-pointer shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      disabled={uploadingImage}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadProjectImage(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                {safeAssetUrl(formData.image_url.trim(), '') && (
                  <div className="overflow-hidden border border-[#D8D8D5] dark:border-[#333333] bg-[#FAFAF8] dark:bg-[#111111] max-h-40">
                    <img
                      src={safeAssetUrl(formData.image_url.trim(), '')}
                      alt="Project preview"
                      className="w-full h-36 object-cover object-center"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                  Key Accomplishments / Verified Facts (one per line)
                </label>
                <textarea
                  rows={3}
                  value={formData.facts}
                  onChange={(e) => setFormData({ ...formData, facts: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-1.5">
                  Visual Flow Steps (one per line)
                </label>
                <textarea
                  rows={3}
                  value={formData.metrics}
                  onChange={(e) => setFormData({ ...formData, metrics: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-mono">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="rounded-none text-[#111111]"
                  />
                  <span>Feature on Hero</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-mono">
                  <input
                    type="checkbox"
                    checked={formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                    className="rounded-none text-[#111111]"
                  />
                  <span>Published (Publicly Visible)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#D8D8D5] dark:border-[#333333]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#D8D8D5] dark:border-[#333333] text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingProject ? 'Save Changes' : 'Create Project'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
