const supabase = require('../supabaseClient');

// Get all members
exports.getMembers = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('members')
            .select('*')
            .order('id', { ascending: true }); // By default, let's keep array order

        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        console.error('getMembers error:', error);
        res.status(500).json({ error: error.message });
    }
};

const MEMBER_FIELDS = [
    'name',
    'nickname',
    'role',
    'fullname',
    'birth_date',
    'instagram',
    'theme_color',
    'image_url',
    'symbol',
    'vibe',
    'catchphrase',
    'jiko',
    'highlight'
];

const sanitizeMemberPayload = (body = {}, { isCreate = false } = {}) => {
    const payload = {};
    for (const key of MEMBER_FIELDS) {
        if (body[key] !== undefined) {
            payload[key] = typeof body[key] === 'string' ? body[key].trim() : body[key];
        }
    }

    if (isCreate) {
        const nickname = payload.nickname || '';
        const vibe = payload.vibe || '';
        if (!payload.name) {
            payload.name = payload.fullname || (vibe ? `${nickname}, ${vibe}` : nickname);
        }
        if (!payload.symbol && nickname) {
            payload.symbol = nickname.charAt(0).toUpperCase();
        }
        if (payload.highlight === undefined) {
            payload.highlight = false;
        }
    }

    return payload;
};

exports.addMember = async (req, res) => {
    try {
        const payload = sanitizeMemberPayload(req.body, { isCreate: true });
        if (!payload.nickname || !payload.name) {
            return res.status(400).json({ error: 'Nickname dan nama member wajib diisi' });
        }

        const { data, error } = await supabase
            .from('members')
            .insert(payload)
            .select()
            .single();

        if (error) throw error;
        res.status(201).json(data);
    } catch (error) {
        console.error('addMember error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.updateMember = async (req, res) => {
    try {
        const { id } = req.params;
        const payload = sanitizeMemberPayload(req.body);

        if (Object.keys(payload).length === 0) {
            return res.status(400).json({ error: 'Tidak ada data yang diperbarui' });
        }

        const { data, error } = await supabase
            .from('members')
            .update(payload)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        if (!data) {
            return res.status(404).json({ error: 'Member tidak ditemukan' });
        }
        res.status(200).json(data);
    } catch (error) {
        console.error('updateMember error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.deleteMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabase
            .from('members')
            .delete()
            .eq('id', id)
            .select();

        if (error) throw error;
        if (!data || data.length === 0) {
            return res.status(404).json({
                error: 'Member tidak ditemukan atau tidak memiliki izin hapus (cek SUPABASE_SERVICE_ROLE_KEY / RLS policy)'
            });
        }
        res.status(200).json({ message: 'Member deleted', deleted: data[0] });
    } catch (error) {
        console.error('deleteMember error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.uploadMemberPhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const fileName = `member_${Date.now()}_${req.file.originalname}`;
        const { data, error } = await supabase.storage
            .from('member-photos')
            .upload(fileName, req.file.buffer, {
                contentType: req.file.mimetype,
                upsert: false
            });

        if (error) throw error;

        const { data: urlData } = supabase.storage
            .from('member-photos')
            .getPublicUrl(fileName);

        res.status(200).json({ url: urlData.publicUrl });
    } catch (error) {
        console.error('uploadMemberPhoto error:', error);
        res.status(500).json({ error: error.message });
    }
};


// Get discography with its embedded songs
exports.getDiscography = async (req, res) => {
    try {
        // Fetch all discography
        const { data: discoData, error: discoErr } = await supabase
            .from('discography')
            .select('*')
            .order('created_at', { ascending: false });
            
        if (discoErr) throw discoErr;

        // Fetch all songs
        const { data: songsData, error: songsErr } = await supabase
            .from('songs')
            .select('*')
            .order('id', { ascending: true });

        if (songsErr) throw songsErr;

        // Map songs back into the discography array to mimic the frontend object exactly
        const finalData = discoData.map(disco => {
            return {
                ...disco,
                songs: songsData.filter(song => song.discography_id === disco.id)
            };
        });

        res.status(200).json(finalData);
    } catch (error) {
        console.error('getDiscography error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Admin Login (Verify username & password via Supabase RPC)
exports.loginAdmin = async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const { data: isValid, error } = await supabase.rpc('verify_admin', {
            p_username: username,
            p_password: password
        });

        if (error) throw error;

        if (isValid) {
            res.status(200).json({ success: true, message: 'Login successful' });
        } else {
            res.status(401).json({ success: false, error: 'Kredensial tidak valid' });
        }
    } catch (error) {
        console.error('loginAdmin error:', error);
        res.status(500).json({ error: error.message });
    }
};

