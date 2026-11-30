import React, { useState, useEffect } from 'react';
import { X, Upload, Sparkles, Image as ImageIcon } from 'lucide-react';
import { uploadMemberPhoto } from '../../../api';
import LoadingSpinner from './LoadingSpinner';

const INITIAL_FORM = {
  nickname: '',
  name: '',
  fullname: '',
  role: 'Member',
  vibe: '',
  theme_color: '#FF1B8D',
  symbol: '',
  birth_date: '',
  instagram: '',
  jiko: '',
  catchphrase: '',
  image_url: '',
  highlight: false
};

const MemberModal = ({
  memberModal,
  setMemberModal,
  onSaveMember,
  isSavingMember,
  getMemberImageSrc,
  getMemberFallbackImage,
  showToast
}) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!memberModal.show) return;

    if (memberModal.mode === 'edit' && memberModal.data) {
      const m = memberModal.data;
      setForm({
        nickname: m.nickname || '',
        name: m.name || '',
        fullname: m.fullname || '',
        role: m.role || 'Member',
        vibe: m.vibe || '',
        theme_color: m.theme_color || m.themeColor || '#FF1B8D',
        symbol: m.symbol || '',
        birth_date: m.birth_date || '',
        instagram: m.instagram || '',
        jiko: m.jiko || '',
        catchphrase: m.catchphrase || '',
        image_url: m.image_url || '',
        highlight: Boolean(m.highlight)
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [memberModal]);

  if (!memberModal.show) return null;

  const closeModal = () => {
    if (isSavingMember || isUploading) return;
    setMemberModal({ show: false, mode: 'add', data: null });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await uploadMemberPhoto(file);
      if (res?.url) {
        setForm(prev => ({ ...prev, image_url: res.url }));
        showToast?.('Foto member berhasil diunggah!');
      }
    } catch (err) {
      showToast?.(err.message || 'Gagal mengunggah foto member', 'error');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nickname.trim()) {
      showToast?.('Nickname member wajib diisi', 'error');
      return;
    }

    const nickname = form.nickname.trim();
    const vibe = form.vibe.trim();
    const computedName = form.name.trim() || form.fullname.trim() || (vibe ? `${nickname}, ${vibe}` : nickname);

    onSaveMember({
      ...form,
      nickname,
      name: computedName,
      symbol: (form.symbol.trim() || nickname.charAt(0)).toUpperCase()
    });
  };

  const previewSrc = form.image_url
    ? form.image_url
    : (memberModal.mode === 'edit' && memberModal.data
        ? getMemberImageSrc(memberModal.data)
        : '/logos/vieos.webp');

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div
        onClick={closeModal}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <form
        onSubmit={handleSubmit}
        className="relative bg-[#121214] border border-white/10 rounded-xl w-full max-w-lg shadow-2xl z-10 flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 pb-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">
              {memberModal.mode === 'add' ? 'Tambah Member Baru' : `Edit Member: ${memberModal.data?.nickname || ''}`}
            </h3>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mt-0.5">
              Kelola profil, foto, dan atribut member VIEOS.
            </p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
          {/* Photo Upload */}
          <div className="flex items-center gap-4 bg-[#0A0A0B] border border-white/10 rounded-xl p-3">
            <div
              className="w-20 h-20 rounded-lg overflow-hidden bg-black/40 border-2 shrink-0 flex items-center justify-center"
              style={{ borderColor: form.theme_color || '#FF1B8D' }}
            >
              {previewSrc ? (
                <img
                  src={previewSrc}
                  alt={form.nickname || 'Preview'}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = memberModal.data ? getMemberFallbackImage(memberModal.data) : '/logos/vieos.webp';
                  }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon size={24} className="text-white/20" />
              )}
            </div>
            <div className="flex-1 space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors">
                  {isUploading ? <LoadingSpinner size={14} /> : <Upload size={14} />}
                  <span>{isUploading ? 'Mengunggah...' : 'Upload Foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={isUploading || isSavingMember}
                    className="hidden"
                  />
                </label>
                {form.image_url && (
                  <button
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, image_url: '' }))}
                    className="px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-[10px] font-bold uppercase tracking-wider transition-colors"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
              <input
                type="text"
                value={form.image_url}
                onChange={(e) => setForm(prev => ({ ...prev, image_url: e.target.value }))}
                placeholder="Atau tempel URL foto (opsional)"
                className="w-full bg-[#121214] border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white/70 outline-none focus:border-white/30"
              />
            </div>
          </div>

          {/* Nickname & Fullname */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Nickname *</label>
              <input
                required
                value={form.nickname}
                onChange={(e) => setForm(prev => ({ ...prev, nickname: e.target.value }))}
                placeholder="Contoh: Maru"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Nama Lengkap</label>
              <input
                value={form.fullname}
                onChange={(e) => setForm(prev => ({ ...prev, fullname: e.target.value }))}
                placeholder="Contoh: Maru Wijaya"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>
          </div>

          {/* Role & Vibe */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Role / Gelar</label>
              <input
                value={form.role}
                onChange={(e) => setForm(prev => ({ ...prev, role: e.target.value }))}
                placeholder="Contoh: Member / Captain"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Vibe / Color Persona</label>
              <input
                value={form.vibe}
                onChange={(e) => setForm(prev => ({ ...prev, vibe: e.target.value }))}
                placeholder="Contoh: Blissful Mint"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>
          </div>

          {/* Theme Color & Symbol */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Warna Tema</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.theme_color || '#FF1B8D'}
                  onChange={(e) => setForm(prev => ({ ...prev, theme_color: e.target.value }))}
                  className="w-10 h-9 rounded-lg bg-[#0A0A0B] border border-white/20 cursor-pointer p-0.5"
                />
                <input
                  value={form.theme_color}
                  onChange={(e) => setForm(prev => ({ ...prev, theme_color: e.target.value }))}
                  placeholder="#FF1B8D"
                  className="flex-1 bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm font-mono outline-none focus:border-vibrant-pink"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Simbol / Inisial</label>
              <input
                maxLength={10}
                value={form.symbol}
                onChange={(e) => setForm(prev => ({ ...prev, symbol: e.target.value }))}
                placeholder="Contoh: M"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>
          </div>

          {/* Birth Date & Instagram */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Tanggal Lahir</label>
              <input
                value={form.birth_date}
                onChange={(e) => setForm(prev => ({ ...prev, birth_date: e.target.value }))}
                placeholder="Contoh: 14 Februari"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Instagram</label>
              <input
                value={form.instagram}
                onChange={(e) => setForm(prev => ({ ...prev, instagram: e.target.value }))}
                placeholder="Contoh: @vieos.maru"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>
          </div>

          {/* Catchphrase */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 ml-1">Catchphrase / Tagline</label>
            <input
              value={form.catchphrase}
              onChange={(e) => setForm(prev => ({ ...prev, catchphrase: e.target.value }))}
              placeholder="Tagline singkat member"
              className="w-full bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-vibrant-pink"
            />
          </div>

          {/* Jikoshoukai */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 ml-1">Jikoshoukai</label>
            <textarea
              rows={3}
              value={form.jiko}
              onChange={(e) => setForm(prev => ({ ...prev, jiko: e.target.value }))}
              placeholder="Perkenalan khas member..."
              className="w-full bg-[#0A0A0B] border border-white/20 rounded-lg px-3 py-2 text-sm outline-none focus:border-vibrant-pink resize-none"
            />
          </div>

          {/* Highlight Toggle */}
          <label className="flex items-center justify-between bg-[#0A0A0B] border border-white/10 rounded-lg px-3 py-2.5 cursor-pointer">
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-vibrant-pink" />
              <span className="text-xs font-semibold text-white/80">Highlight Member</span>
            </div>
            <input
              type="checkbox"
              checked={form.highlight}
              onChange={(e) => setForm(prev => ({ ...prev, highlight: e.target.checked }))}
              className="w-4 h-4 accent-vibrant-pink cursor-pointer"
            />
          </label>
        </div>

        {/* Footer */}
        <div className="p-5 pt-3 border-t border-white/10 flex gap-2">
          <button
            type="button"
            onClick={closeModal}
            disabled={isSavingMember || isUploading}
            className="flex-1 py-2.5 bg-white/5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSavingMember || isUploading}
            className="flex-1 py-2.5 bg-vibrant-pink text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-vibrant-pink/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSavingMember && <LoadingSpinner size={14} />}
            <span>{memberModal.mode === 'add' ? 'Simpan Member' : 'Perbarui Member'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default MemberModal;
