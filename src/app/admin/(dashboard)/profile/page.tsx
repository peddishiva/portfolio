'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { portfolioData } from '@/data/portfolioData';
import { Save, User, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    name: portfolioData.personal.name,
    headline: portfolioData.personal.tagline,
    bio: portfolioData.personal.narrative,
    email: portfolioData.personal.email,
    location: portfolioData.personal.location,
    github_url: portfolioData.personal.github,
    linkedin_url: portfolioData.personal.linkedin,
    availability: portfolioData.personal.availability,
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .limit(1)
          .maybeSingle();

        if (data) {
          setFormData({
            name: data.name || portfolioData.personal.name,
            headline: data.headline || portfolioData.personal.tagline,
            bio: data.bio || portfolioData.personal.narrative,
            email: data.email || portfolioData.personal.email,
            location: data.location || portfolioData.personal.location,
            github_url: data.github_url || portfolioData.personal.github,
            linkedin_url: data.linkedin_url || portfolioData.personal.linkedin,
            availability: data.availability || portfolioData.personal.availability,
          });
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    try {
      const supabase = createClient();
      // Check if profile row exists
      const { data: existing } = await supabase.from('profiles').select('id').limit(1).maybeSingle();

      let error;
      if (existing) {
        const res = await supabase
          .from('profiles')
          .update({
            ...formData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);
        error = res.error;
      } else {
        const res = await supabase.from('profiles').insert([
          {
            ...formData,
          },
        ]);
        error = res.error;
      }

      if (error) throw error;

      setStatusMsg({ type: 'success', text: 'Profile saved successfully to Supabase database!' });
    } catch (err: any) {
      console.error(err);
      setStatusMsg({
        type: 'error',
        text: err.message || 'Failed to save profile. Please verify database connection and admin privileges.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="border-b border-[#D8D8D5] dark:border-[#333333] pb-6 space-y-2">
        <div className="text-[10px] font-mono tracking-widest text-[#666666] dark:text-[#A8A8A8] uppercase">
          [ IDENTITY // ABOUT.TXT &amp; DOCK CONTACTS ]
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111111] dark:text-[#F5F5F2]">
          Profile &amp; Contact Settings
        </h1>
        <p className="text-xs text-[#666666] dark:text-[#A8A8A8]">
          Updates the ABOUT ME window (blank lines split paragraphs), mobile header, Dock GitHub &amp; LinkedIn icons, the Mail Me composer, and the home-screen EMAIL ME Outlook Web redirect.
        </p>
      </div>

      {statusMsg && (
        <div
          className={`p-4 border text-xs flex items-center gap-3 ${
            statusMsg.type === 'success'
              ? 'border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
              : 'border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-xs font-mono text-[#666666] dark:text-[#A8A8A8]">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
          Loading profile parameters...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <div className="border border-[#D8D8D5] dark:border-[#333333] bg-white dark:bg-[#181818] p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2">
                  Full / Display Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2">
                  Contact Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2">
                Headline / Tagline
              </label>
              <input
                type="text"
                required
                value={formData.headline}
                onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2">
                Bio & Engineering Narrative
              </label>
              <textarea
                rows={4}
                required
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2">
                  Availability Status
                </label>
                <input
                  type="text"
                  required
                  value={formData.availability}
                  onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2">
                  GitHub Profile URL
                </label>
                <input
                  type="url"
                  required
                  value={formData.github_url}
                  onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-widest uppercase text-[#666666] dark:text-[#A8A8A8] mb-2">
                  LinkedIn Profile URL
                </label>
                <input
                  type="url"
                  required
                  value={formData.linkedin_url}
                  onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                  className="w-full bg-[#F5F5F2] dark:bg-[#111111] border border-[#D8D8D5] dark:border-[#333333] px-3.5 py-2.5 text-xs text-[#111111] dark:text-[#F5F5F2] font-mono focus:outline-none focus:border-[#111111] dark:focus:border-[#F5F5F2]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-[#111111] text-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#111111] px-6 py-3 text-xs font-mono font-bold uppercase tracking-widest hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Database...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
