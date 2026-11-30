import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  ArrowLeft,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { uploadMemberPhoto } from '../../../api';
import LoadingSpinner from './LoadingSpinner';

const INITIAL_FORM = {
  nickname: '',
  vibe: '',
  theme_color: '#FF1B8D',
  birth_date: '',
  instagram: '',
  catchphrase: '',
  jiko: '',
  image_url: ''
};

const CmsSection = ({
  membersList,
  getMemberImageSrc,
  getMemberFallbackImage,
  onSaveMember,
  isSavingMember,
  onDeleteMember,
  deletingId,
  showToast
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'add' | 'edit'
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const openAddPage = () => {
    setEditingMember(null);
    setForm(INITIAL_FORM);
    setViewMode('add');
  };

  const openEditPage = (member) => {
    setEditingMember(member);
    setForm({
      nickname: member.nickname || '',
      vibe: member.vibe || '',
      theme_color: member.theme_color || member.themeColor || '#FF1B8D',
      birth_date: member.birth_date || '',
      instagram: member.instagram || '',
      catchphrase: member.catchphrase || '',
      jiko: member.jiko || '',
      image_url: member.image_url || ''
    });
    setViewMode('edit');
  };

  const backToList = () => {
    if (isSavingMember || isUploading) return;
    setViewMode('list');
    setEditingMember(null);
  };

  const processPhotoFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast?.('File harus berupa gambar (JPG, PNG, WEBP)', 'error');
      return;
    }

    setIsUploading(true);
    try {
      const res = await uploadMemberPhoto(file);
      if (res?.url) {
        setForm((prev) => ({ ...prev, image_url: res.url }));
        showToast?.('Foto member berhasil diunggah!');
      }
    } catch (err) {
      showToast?.(err.message || 'Gagal mengunggah foto member', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileInput = async (e) => {
    const file = e.target.files?.[0];
    await processPhotoFile(file);
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isUploading && !isSavingMember) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isUploading || isSavingMember) return;

    const file = e.dataTransfer?.files?.[0];
    await processPhotoFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nickname = form.nickname.trim();
    if (!nickname) {
      showToast?.('Nickname member wajib diisi', 'error');
      return;
    }

    const vibe = form.vibe.trim();
    const autoSymbol = nickname.charAt(0).toUpperCase();
    const computedName = vibe ? `${nickname}, ${vibe}` : nickname;

    const payload = {
      nickname,
      name: computedName,
      role: editingMember?.role || 'Member',
      symbol: autoSymbol,
      vibe,
      theme_color: form.theme_color || '#FF1B8D',
      birth_date: form.birth_date.trim(),
      instagram: form.instagram.trim(),
      catchphrase: form.catchphrase.trim(),
      jiko: form.jiko.trim(),
      image_url: form.image_url.trim(),
      highlight: false
    };

    const success = await onSaveMember(payload, viewMode, editingMember?.id);
    if (success) {
      setViewMode('list');
      setEditingMember(null);
    }
  };

  // =========================================================================
  // FORM PAGE VIEW (ADD / EDIT)
  // =========================================================================
  if (viewMode === 'add' || viewMode === 'edit') {
    const previewSrc = form.image_url
      ? form.image_url
      : (viewMode === 'edit' && editingMember
          ? getMemberImageSrc(editingMember)
          : '/logos/vieos.webp');
    const detectedSymbol = form.nickname.trim()
      ? form.nickname.trim().charAt(0).toUpperCase()
      : '-';

    return (
      <div className="space-y-6 max-w-3xl animate-in fade-in duration-200">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={backToList}
              disabled={isSavingMember || isUploading}
              className="p-2.5 rounded-xl bg-[#121214] border border-white/10 hover:border-white/30 text-white/70 hover:text-white transition-colors disabled:opacity-50"
              title="Kembali ke daftar member"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h2 className="text-2xl font-bold uppercase tracking-tight">
                {viewMode === 'add' ? 'Tambah Member' : `Edit Member: ${editingMember?.nickname || ''}`}
              </h2>
              <p className="text-xs text-white/40 uppercase tracking-widest mt-0.5">
                Lengkapi profil dan foto member VIEOS
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#121214] border border-white/10 rounded-2xl p-5 md:p-7 space-y-6">
          {/* Drag & Drop Photo Upload */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-white/50 ml-1">Foto Member</label>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed p-4 md:p-5 transition-all flex flex-col sm:flex-row items-center gap-5 ${
                isDragging
                  ? 'border-vibrant-pink bg-vibrant-pink/10'
                  : 'border-white/15 bg-[#0A0A0B] hover:border-white/30'
              }`}
            >
              <div
                className="w-24 h-24 rounded-xl overflow-hidden bg-black/40 border-2 shrink-0 flex items-center justify-center"
                style={{ borderColor: form.theme_color || '#FF1B8D' }}
              >
                {previewSrc ? (
                  <img
                    src={previewSrc}
                    alt={form.nickname || 'Preview'}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = editingMember ? getMemberFallbackImage(editingMember) : '/logos/vieos.webp';
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon size={28} className="text-white/20" />
                )}
              </div>

              <div className="flex-1 w-full text-center sm:text-left space-y-2.5">
                <label className="cursor-pointer block">
                  <div className="flex flex-col sm:flex-row items-center gap-2 text-xs text-white/70">
                    {isUploading ? (
                      <LoadingSpinner size={16} />
                    ) : (
                      <Upload size={16} className="text-vibrant-pink shrink-0" />
                    )}
                    <span className="font-semibold">
                      {isUploading
                        ? 'Sedang mengunggah foto...'
                        : 'Drag & drop foto ke sini, atau klik untuk pilih file'}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/35 mt-1">
                    Otomatis dikonversi ke WebP (maks. 5MB)
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInput}
                    disabled={isUploading || isSavingMember}
                    className="hidden"
                  />
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => setForm((prev) => ({ ...prev, image_url: e.target.value }))}
                    placeholder="Atau tempel URL foto (opsional)"
                    className="flex-1 bg-[#121214] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white/70 outline-none focus:border-white/30"
                  />
                  {form.image_url && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, image_url: '' }))}
                      className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-[11px] font-bold uppercase tracking-wider transition-colors shrink-0"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Nickname & Vibe */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <label className="text-xs font-semibold text-white/50">Nickname *</label>
                <span className="text-[10px] text-white/30 uppercase tracking-wider">
                  Inisial: <strong className="text-white/60">{detectedSymbol}</strong>
                </span>
              </div>
              <input
                required
                value={form.nickname}
                onChange={(e) => setForm((prev) => ({ ...prev, nickname: e.target.value }))}
                placeholder="Contoh: Maru"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Vibe / Color Persona</label>
              <input
                value={form.vibe}
                onChange={(e) => setForm((prev) => ({ ...prev, vibe: e.target.value }))}
                placeholder="Contoh: Blissful Mint"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>
          </div>

          {/* Theme Color, Birth Date, Instagram */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Warna Tema</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.theme_color || '#FF1B8D'}
                  onChange={(e) => setForm((prev) => ({ ...prev, theme_color: e.target.value }))}
                  className="w-11 h-10 rounded-xl bg-[#0A0A0B] border border-white/20 cursor-pointer p-0.5 shrink-0"
                />
                <input
                  value={form.theme_color}
                  onChange={(e) => setForm((prev) => ({ ...prev, theme_color: e.target.value }))}
                  placeholder="#FF1B8D"
                  className="w-full bg-[#0A0A0B] border border-white/20 rounded-xl px-3 py-2.5 text-sm font-mono outline-none focus:border-vibrant-pink"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Tanggal Lahir</label>
              <input
                value={form.birth_date}
                onChange={(e) => setForm((prev) => ({ ...prev, birth_date: e.target.value }))}
                placeholder="Contoh: 6 Maret"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/50 ml-1">Instagram</label>
              <input
                value={form.instagram}
                onChange={(e) => setForm((prev) => ({ ...prev, instagram: e.target.value }))}
                placeholder="Contoh: lynxajaa"
                className="w-full bg-[#0A0A0B] border border-white/20 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-vibrant-pink"
              />
            </div>
          </div>

          {/* Catchphrase */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 ml-1">Catchphrase / Tagline</label>
            <input
              value={form.catchphrase}
              onChange={(e) => setForm((prev) => ({ ...prev, catchphrase: e.target.value }))}
              placeholder="Tagline singkat member (opsional)"
              className="w-full bg-[#0A0A0B] border border-white/20 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-vibrant-pink"
            />
          </div>

          {/* Jikoshoukai */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-white/50 ml-1">Jikoshoukai</label>
            <textarea
              rows={3}
              value={form.jiko}
              onChange={(e) => setForm((prev) => ({ ...prev, jiko: e.target.value }))}
              placeholder="Perkenalan khas member..."
              className="w-full bg-[#0A0A0B] border border-white/20 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-vibrant-pink resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={backToList}
              disabled={isSavingMember || isUploading}
              className="px-5 py-2.5 bg-white/5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSavingMember || isUploading}
              className="px-6 py-2.5 bg-vibrant-pink text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-vibrant-pink/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-vibrant-pink/20"
            >
              {isSavingMember && <LoadingSpinner size={14} />}
              <span>{viewMode === 'add' ? 'Simpan Member' : 'Perbarui Member'}</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // LIST VIEW
  // =========================================================================
  const filteredMembers = membersList.filter((member) => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return true;
    return (
      (member.nickname || '').toLowerCase().includes(keyword) ||
      (member.name || '').toLowerCase().includes(keyword) ||
      (member.vibe || '').toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Manajemen Talent</h2>
          <p className="text-xs text-white/40 uppercase tracking-widest mt-1">
            Kelola data member VIEOS ({membersList.length} member)
          </p>
        </div>

        <button
          onClick={openAddPage}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-vibrant-pink hover:bg-vibrant-pink/90 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all active:scale-95 shadow-lg shadow-vibrant-pink/20"
        >
          <Plus size={16} />
          <span>Tambah Member</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari nickname atau vibe..."
          className="w-full bg-[#121214] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-vibrant-pink/60 transition-colors"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredMembers.map((member) => {
          const themeColor = member.theme_color || member.themeColor || '#FF1B8D';
          const isDeleting = deletingId === member.id;

          return (
            <div
              key={member.id}
              className="bg-[#121214] border border-white/10 rounded-xl overflow-hidden transition-colors hover:border-white/20 flex flex-col animate-in fade-in zoom-in-95 duration-300 group"
            >
              <div className="aspect-square bg-black/20 relative">
                <img
                  src={getMemberImageSrc(member)}
                  alt={member.nickname}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = getMemberFallbackImage(member);
                  }}
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-transparent to-transparent" />

                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditPage(member)}
                    title={`Edit ${member.nickname}`}
                    className="p-2 rounded-lg bg-black/70 hover:bg-white/20 text-white border border-white/10 backdrop-blur-sm transition-colors"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMember(member)}
                    disabled={isDeleting}
                    title={`Hapus ${member.nickname}`}
                    className="p-2 rounded-lg bg-black/70 hover:bg-red-600 text-red-400 hover:text-white border border-white/10 backdrop-blur-sm transition-colors disabled:opacity-50"
                  >
                    {isDeleting ? <LoadingSpinner size={13} /> : <Trash2 size={13} />}
                  </button>
                </div>
              </div>

              <div className="p-4 border-t-2 flex-1 flex flex-col justify-between" style={{ borderColor: themeColor }}>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-lg font-black uppercase tracking-tight truncate">{member.nickname}</h4>
                    <span
                      className="w-3 h-3 rounded-full shrink-0 border border-white/20"
                      style={{ backgroundColor: themeColor }}
                      title={themeColor}
                    />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 truncate mt-0.5">
                    {member.vibe || ((member.fullname || member.name || '').includes(',')
                      ? (member.fullname || member.name).split(',')[1].trim()
                      : 'Member')}
                  </p>
                </div>

                {(member.instagram || member.birth_date) && (
                  <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] text-white/40 gap-2">
                    <span className="truncate">{member.instagram || '-'}</span>
                    <span className="shrink-0">{member.birth_date || '-'}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filteredMembers.length === 0 && (
          <div className="col-span-full text-center py-12 bg-[#121214] border border-white/10 rounded-xl">
            <p className="text-xs text-white/30 uppercase tracking-widest">
              {membersList.length === 0 ? 'Belum ada data member di database.' : 'Member tidak ditemukan.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CmsSection;
