async function init() {
    if (document.getElementById('mentorsContainer')) await loadMentors();
    if (document.getElementById('eventsContainer')) await loadEvents();
    await checkNavbarAuth();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

async function checkNavbarAuth() {
    const navAuth = document.getElementById('navAuthButtons');
    const mobileNavAuth = document.getElementById('mobileNavAuthButtons');
    
    try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
            const displayName = session.user.user_metadata?.full_name || session.user.email.split('@')[0];
            
            if (navAuth) {
                navAuth.innerHTML = `
                    <span class="text-sm font-medium text-slate-600 mr-2">Halo, <span class="font-bold text-brand-600">${displayName}</span></span>
                    <a href="dashboard.html" class="text-sm font-medium bg-brand-50 hover:bg-brand-500 text-brand-600 hover:text-white px-4 py-2 rounded-full hover:shadow-md hover:shadow-brand-500/10 transition-all border border-brand-100">Dasbor Saya</a>
                    <button onclick="handleLogout()" class="text-sm font-medium bg-slate-50 text-slate-600 px-4 py-2 rounded-full hover:bg-slate-100 transition-colors ml-1">Logout</button>
                `;
            }
            
            if (mobileNavAuth) {
                mobileNavAuth.innerHTML = `
                    <div class="text-xs text-slate-500 mb-3 px-1">Halo, <span class="font-bold text-brand-600">${displayName}</span></div>
                    <a href="dashboard.html" class="block text-center w-full bg-brand-500 hover:bg-brand-600 text-white font-semibold py-2.5 rounded-xl transition-all shadow-md shadow-brand-500/10 text-sm mb-2">Dasbor Saya</a>
                    <button onclick="handleLogout()" class="block text-center w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl transition-all text-sm">Logout</button>
                `;
            }
        }
    } catch (e) {
        console.error("Gagal memeriksa sesi login:", e);
    }
}

// Global logout handler
async function handleLogout() {
    await supabase.auth.signOut();
    window.location.reload();
}

// Toggle Mobile Menu Drawer
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    if (!menu) return;
    if (menu.classList.contains('hidden')) {
        menu.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    } else {
        menu.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

async function loadMentors() {
    const container = document.getElementById('mentorsContainer');
    
    try {
        const { data, error } = await supabase.from('mentors').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        
        if (data.length === 0) {
            container.innerHTML = '<div class="col-span-full py-8 text-center text-slate-400">Belum ada mentor.</div>';
            return;
        }

        container.innerHTML = data.map(m => `
            <div>
                <div class="w-32 h-32 mx-auto rounded-full overflow-hidden mb-4 border-4 border-slate-50 shadow-lg bg-slate-100 flex items-center justify-center">
                    ${m.image_url 
                        ? `<img src="${m.image_url}" alt="Mentor" class="w-full h-full object-cover">` 
                        : `<i class="fa-solid fa-user text-4xl text-slate-300 mt-4"></i>`}
                </div>
                <h4 class="font-display font-bold text-dark">${m.name}</h4>
                <p class="text-sm text-brand-600 font-medium">${m.title || ''}</p>
            </div>
        `).join('');
    } catch (err) {
        console.error("Gagal memuat mentor:", err);
        container.innerHTML = '<div class="col-span-full py-8 text-center text-red-400">Gagal memuat data mentor.</div>';
    }
}

async function loadEvents() {
    const container = document.getElementById('eventsContainer');
    
    try {
        const { data, error } = await supabase.from('events').select('*, mentors(name, image_url, title)').order('created_at', { ascending: false });
        if (error) throw error;
        
        if (data.length === 0) {
            container.innerHTML = '<div class="col-span-full py-8 text-center text-slate-400">Belum ada kelas atau program.</div>';
            return;
        }

        container.innerHTML = data.map(ev => {
            const badgeType = {
                'ONLINE': 'bg-white/90 text-brand-600',
                'OFFLINE': 'bg-dark/90 text-white',
                'HYBRID': 'bg-blue-500/90 text-white',
                'CAMP': 'bg-amber-500/90 text-white'
            }[ev.event_type] || 'bg-white/90 text-brand-600';

            return `
            <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 group flex flex-col h-full">
                <div class="h-48 bg-slate-200 relative overflow-hidden shrink-0">
                    ${ev.image_url 
                        ? `<img src="${ev.image_url}" alt="Kelas Cover" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">`
                        : `<div class="w-full h-full flex items-center justify-center bg-slate-100 text-slate-300"><i class="fa-solid fa-image text-4xl"></i></div>`
                    }
                    <div class="absolute top-4 left-4 ${badgeType} backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                        ${ev.event_type}
                    </div>
                </div>
                <div class="p-6 flex flex-col grow">
                    <div class="flex items-center gap-2 text-xs font-medium text-slate-500 mb-3">
                        <i class="fa-regular fa-calendar"></i> ${formatDate(ev.event_date)}
                    </div>
                    <h3 class="font-display font-bold text-xl text-dark mb-2 line-clamp-2">${ev.title}</h3>
                    <p class="text-sm text-slate-600 mb-6 line-clamp-2 grow">${ev.description || ''}</p>
                    
                    <div class="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                                ${ev.mentors && ev.mentors.image_url 
                                    ? `<img src="${ev.mentors.image_url}" alt="Mentor" class="w-full h-full object-cover">`
                                    : `<i class="fa-solid fa-user text-slate-400 text-xs"></i>`
                                }
                            </div>
                            <div class="text-xs">
                                <div class="font-bold text-dark truncate max-w-[100px]">${ev.mentors ? ev.mentors.name : "GenZ Syar'ie"}</div>
                                <div class="text-slate-500 truncate max-w-[100px]">${ev.mentors ? (ev.mentors.title || '') : 'Tim Asatidz'}</div>
                            </div>
                        </div>
                        <span class="font-display font-bold text-brand-600">${ev.price > 0 ? formatRupiah(ev.price) : 'GRATIS'}</span>
                    </div>
                    <a href="class-detail.html?id=${ev.id}" class="block text-center w-full mt-6 bg-brand-50 hover:bg-brand-500 text-brand-600 hover:text-white font-medium py-2.5 rounded-xl transition-colors border border-brand-100 hover:border-brand-500 shrink-0">
                        Lihat Detail
                    </a>
                </div>
            </div>
            `;
        }).join('');
    } catch (err) {
        console.error("Gagal memuat event:", err);
        container.innerHTML = '<div class="col-span-full py-8 text-center text-red-400">Gagal memuat data program & kelas.</div>';
    }
}
