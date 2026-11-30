import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Sparkles } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';

const CmsSection = ({
  membersList,
  getMemberImageSrc,
  getMemberFallbackImage,
  onAddMember,
  onEditMember,
  onDeleteMember,
  deletingId
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMembers = membersList.filter((member) => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return true;
    return (
      (member.nickname || '').toLowerCase().includes(keyword) ||
      (member.fullname || '').toLowerCase().includes(keyword) ||
      (member.name || '').toLowerCase().includes(keyword) ||
      (member.role || '').toLowerCase().includes(keyword) ||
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
          onClick={onAddMember}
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
          placeholder="Cari nickname, nama lengkap, role, atau vibe..."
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

                {member.highlight && (
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-vibrant-pink/90 text-white text-[9px] font-black uppercase tracking-wider shadow">
                    <Sparkles size={10} />
                    Highlight
                  </span>
                )}

                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEditMember(member)}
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
                    {member.role && member.role !== 'Member'
                      ? member.role
                      : (member.fullname || member.name || '').includes(',')
                        ? (member.fullname || member.name).split(',')[1].trim()
                        : (member.vibe || member.role || 'Member')}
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
