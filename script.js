document.addEventListener('DOMContentLoaded', () => {
    // Form Elements
    const fontFamilySelect = document.getElementById('fontFamilySelect');
    const fontSizeInput = document.getElementById('fontSizeInput');
    
    const radioKopUpload = document.querySelector('input[value="upload"]');
    const radioKopManual = document.querySelector('input[value="manual"]');
    const kopUploadSection = document.getElementById('kop-upload-section');
    const kopManualSection = document.getElementById('kop-manual-section');
    const kopImageUpload = document.getElementById('kopImageUpload');
    const logoUpload = document.getElementById('logoUpload');
    
    const instansiAtas = document.getElementById('instansiAtas');
    const instansiBawah = document.getElementById('instansiBawah');
    const alamatSekolah = document.getElementById('alamatSekolah');

    const jabatanKepsek = document.getElementById('jabatanKepsek');
    const namaKepsek = document.getElementById('namaKepsek');
    const nipKepsek = document.getElementById('nipKepsek');

    const namaPegawai = document.getElementById('namaPegawai');
    const nipPegawai = document.getElementById('nipPegawai');
    const pangkatPegawai = document.getElementById('pangkatPegawai');
    const jabatanPegawai = document.getElementById('jabatanPegawai');
    const tingkatPegawai = document.getElementById('tingkatPegawai');

    const noSuratTugas = document.getElementById('noSuratTugas');
    const noSppd = document.getElementById('noSppd');
    const dasarTugas = document.getElementById('dasarTugas');
    const untukTugas = document.getElementById('untukTugas');
    const maksudSppd = document.getElementById('maksudSppd');
    const alatAngkut = document.getElementById('alatAngkut');
    const tempatBerangkat = document.getElementById('tempatBerangkat');
    const tempatTujuan = document.getElementById('tempatTujuan');
    const lamaPerjalanan = document.getElementById('lamaPerjalanan');
    const tglBerangkat = document.getElementById('tglBerangkat');
    const tglKembali = document.getElementById('tglKembali');
    const anggaranSkpd = document.getElementById('anggaranSkpd');
    const kodeRekening = document.getElementById('kodeRekening');
    const keteranganLain = document.getElementById('keteranganLain');
    
    const tempatKeluar = document.getElementById('tempatKeluar');
    const tglKeluar = document.getElementById('tglKeluar');

    const kesimpulanLaporan = document.getElementById('kesimpulanLaporan');
    const saranLaporan = document.getElementById('saranLaporan');
    const tglLaporan = document.getElementById('tglLaporan');

    const btnAddPengikut = document.getElementById('btnAddPengikut');
    const pengikutContainer = document.getElementById('pengikutContainer');

    // State
    let kopImageSrc = null;
    let logoImageSrc = null;
    let pengikutList = [];
    let currentEditId = null;

    // Fields to save
    const fieldsToSave = [
        'fontFamilySelect', 'fontSizeInput',
        'instansiAtas', 'instansiBawah', 'alamatSekolah',
        'jabatanKepsek', 'namaKepsek', 'nipKepsek',
        'namaPegawai', 'nipPegawai', 'pangkatPegawai', 'jabatanPegawai', 'tingkatPegawai',
        'noSuratTugas', 'noSppd', 'dasarTugas', 'untukTugas', 'maksudSppd',
        'alatAngkut', 'tempatBerangkat', 'tempatTujuan', 'lamaPerjalanan',
        'tglBerangkat', 'tglKembali', 'anggaranSkpd', 'kodeRekening', 'keteranganLain',
        'tempatKeluar', 'tglKeluar', 'kesimpulanLaporan', 'saranLaporan', 'tglLaporan'
    ];

    // Data Management
    function getFormData() {
        const data = {};
        fieldsToSave.forEach(id => {
            const el = document.getElementById(id);
            if(el) data[id] = el.value;
        });
        data.kopType = radioKopUpload.checked ? 'upload' : 'manual';
        data.pengikutList = JSON.parse(JSON.stringify(pengikutList));
        data.kopImageSrc = kopImageSrc;
        data.logoImageSrc = logoImageSrc;
        return data;
    }

    window.saveFormData = function() {
        const data = getFormData();
        data.id = currentEditId || Date.now();
        data.title = `${data.namaPegawai} - ${data.tempatTujuan}`;
        
        let saved = JSON.parse(localStorage.getItem('savedSppd') || '[]');
        if (currentEditId) {
            const index = saved.findIndex(item => item.id === currentEditId);
            if (index !== -1) saved[index] = data;
            else saved.push(data);
        } else {
            saved.push(data);
        }
        
        localStorage.setItem('savedSppd', JSON.stringify(saved));
        currentEditId = data.id;
        renderSavedData();
        alert('Data berhasil disimpan!');
    };

    window.loadFormData = function(id) {
        let saved = JSON.parse(localStorage.getItem('savedSppd') || '[]');
        const data = saved.find(item => item.id === id);
        if (!data) return;

        fieldsToSave.forEach(fieldId => {
            const el = document.getElementById(fieldId);
            if(el && data[fieldId] !== undefined) el.value = data[fieldId];
        });

        if (data.kopType === 'upload') {
            radioKopUpload.checked = true;
        } else {
            radioKopManual.checked = true;
        }

        kopImageSrc = data.kopImageSrc || null;
        logoImageSrc = data.logoImageSrc || null;
        pengikutList = data.pengikutList || [];
        
        currentEditId = data.id;

        applyTextSettings();
        toggleKopMode();
        renderPengikutInputs();
        renderPreview();
    };

    window.deleteFormData = function(id) {
        if (!confirm('Hapus data ini?')) return;
        let saved = JSON.parse(localStorage.getItem('savedSppd') || '[]');
        saved = saved.filter(item => item.id !== id);
        localStorage.setItem('savedSppd', JSON.stringify(saved));
        if (currentEditId === id) currentEditId = null;
        renderSavedData();
    };

    function renderSavedData() {
        const container = document.getElementById('savedDataList');
        if (!container) return;
        let saved = JSON.parse(localStorage.getItem('savedSppd') || '[]');
        if (saved.length === 0) {
            container.innerHTML = '<div style="font-size: 13px; color: #6b7280; text-align: center; padding: 10px;">Belum ada data tersimpan.</div>';
            return;
        }

        container.innerHTML = '';
        saved.forEach(item => {
            const div = document.createElement('div');
            div.style.display = 'flex';
            div.style.justifyContent = 'space-between';
            div.style.alignItems = 'center';
            div.style.background = '#f9fafb';
            div.style.padding = '8px 12px';
            div.style.borderRadius = '6px';
            div.style.border = '1px solid #e5e7eb';
            div.style.fontSize = '13px';

            const title = document.createElement('div');
            const dateStr = new Date(item.id).toLocaleDateString('id-ID');
            title.textContent = `${item.title} (${dateStr})`;
            title.style.flex = '1';
            title.style.fontWeight = '500';
            title.style.cursor = 'pointer';
            title.title = 'Klik untuk Edit';
            title.addEventListener('click', () => loadFormData(item.id));

            const btnGroup = document.createElement('div');
            btnGroup.style.display = 'flex';
            btnGroup.style.gap = '6px';

            const btnLoad = document.createElement('button');
            btnLoad.textContent = 'Edit';
            btnLoad.className = 'btn-secondary';
            btnLoad.style.padding = '4px 8px';
            btnLoad.style.fontSize = '12px';
            btnLoad.addEventListener('click', () => loadFormData(item.id));

            const btnDel = document.createElement('button');
            btnDel.textContent = 'Hapus';
            btnDel.style.background = '#fee2e2';
            btnDel.style.color = '#ef4444';
            btnDel.style.border = 'none';
            btnDel.style.padding = '4px 8px';
            btnDel.style.borderRadius = '4px';
            btnDel.style.fontSize = '12px';
            btnDel.style.cursor = 'pointer';
            btnDel.addEventListener('click', () => deleteFormData(item.id));

            btnGroup.appendChild(btnLoad);
            btnGroup.appendChild(btnDel);

            div.appendChild(title);
            div.appendChild(btnGroup);
            container.appendChild(div);
        });
    }

    if(document.getElementById('btnSaveData')) {
        document.getElementById('btnSaveData').addEventListener('click', saveFormData);
    }
    if(document.getElementById('btnSaveAsNew')) {
        document.getElementById('btnSaveAsNew').addEventListener('click', () => {
            currentEditId = null;
            saveFormData();
        });
    }

    // Fonts
    function applyTextSettings() {
        const pages = document.querySelectorAll('.f4-paper');
        pages.forEach(p => {
            p.style.setProperty('--print-font-family', fontFamilySelect.value);
            p.style.setProperty('--print-font-size', `${fontSizeInput.value}pt`);
        });
    }

    fontFamilySelect.addEventListener('change', applyTextSettings);
    fontSizeInput.addEventListener('input', applyTextSettings);

    // KOP Mode
    function toggleKopMode() {
        if (radioKopUpload.checked) {
            kopUploadSection.classList.remove('hidden');
            kopManualSection.classList.add('hidden');
        } else {
            kopUploadSection.classList.add('hidden');
            kopManualSection.classList.remove('hidden');
        }
        renderPreview();
    }
    radioKopUpload.addEventListener('change', toggleKopMode);
    radioKopManual.addEventListener('change', toggleKopMode);

    function handleImageUpload(input, callback) {
        if (input.files && input.files[0]) {
            const reader = new FileReader();
            reader.onload = e => callback(e.target.result);
            reader.readAsDataURL(input.files[0]);
        }
    }
    kopImageUpload.addEventListener('change', function() {
        handleImageUpload(this, src => { kopImageSrc = src; renderPreview(); });
    });
    logoUpload.addEventListener('change', function() {
        handleImageUpload(this, src => { logoImageSrc = src; renderPreview(); });
    });

    // Pengikut Management
    function renderPengikutInputs() {
        pengikutContainer.innerHTML = '';
        pengikutList.forEach((p, index) => {
            const row = document.createElement('div');
            row.className = 'pengikut-row';
            row.innerHTML = `
                <button type="button" class="btn-remove" data-index="${index}">X</button>
                <div class="input-group">
                    <label>Nama Pengikut</label>
                    <input type="text" data-field="nama" data-index="${index}" value="${p.nama}">
                </div>
                <div class="input-group" style="display: flex; gap: 10px;">
                    <div style="flex:1;">
                        <label>Tanggal Lahir</label>
                        <input type="text" data-field="tglLahir" data-index="${index}" value="${p.tglLahir}">
                    </div>
                    <div style="flex:1;">
                        <label>Keterangan</label>
                        <input type="text" data-field="keterangan" data-index="${index}" value="${p.keterangan}">
                    </div>
                </div>
            `;
            pengikutContainer.appendChild(row);
        });

        pengikutContainer.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', e => {
                const idx = e.target.getAttribute('data-index');
                const field = e.target.getAttribute('data-field');
                pengikutList[idx][field] = e.target.value;
                renderPreview();
            });
        });

        pengikutContainer.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', e => {
                const idx = parseInt(e.target.getAttribute('data-index'));
                pengikutList.splice(idx, 1);
                renderPengikutInputs();
                renderPreview();
            });
        });
    }

    btnAddPengikut.addEventListener('click', () => {
        pengikutList.push({ nama: '', tglLahir: '', keterangan: '' });
        renderPengikutInputs();
        renderPreview();
    });

    function setText(id, text) {
        const el = document.getElementById(id);
        if (el) el.textContent = text || '-';
    }

    // Main Render
    function renderPreview() {
        // Render KOP for all 3 pages
        let kopHtml = '';
        if (radioKopUpload.checked) {
            if (kopImageSrc) {
                kopHtml = `<img src="${kopImageSrc}" class="kop-image-uploaded" alt="KOP">`;
            } else {
                kopHtml = `<div style="padding: 20px; color: #aaa;">[Upload Gambar KOP]</div>`;
            }
        } else {
            const logoHtml = logoImageSrc ? `<img src="${logoImageSrc}" class="kop-logo" alt="Logo">` : '<div class="kop-logo" style="background:#eee;"></div>';
            kopHtml = `
                <div class="kop-manual-container">
                    ${logoHtml}
                    <div class="kop-text">
                        <div class="kop-instansi-atas">${instansiAtas.value}</div>
                        <div class="kop-instansi-bawah">${instansiBawah.value}</div>
                        <div class="kop-alamat">${alamatSekolah.value}</div>
                    </div>
                </div>
            `;
        }
        document.querySelectorAll('.kop-surat').forEach(el => el.innerHTML = kopHtml);

        // ST
        setText('prev-noSuratTugas', noSuratTugas.value);
        setText('prev-dasarTugas', dasarTugas.value);
        setText('prev-namaPegawai', namaPegawai.value);
        setText('prev-pangkatPegawai', pangkatPegawai.value);
        setText('prev-nipPegawai', nipPegawai.value);
        setText('prev-jabatanPegawai', jabatanPegawai.value);
        setText('prev-untukTugas', untukTugas.value);
        
        setText('prev-tempatTglKeluarST', `${tempatKeluar.value}, ${tglKeluar.value}`);
        setText('prev-jabatanKepsekST', jabatanKepsek.value);
        setText('prev-namaKepsekST', namaKepsek.value);
        setText('prev-nipKepsekST', nipKepsek.value);

        // SPPD
        setText('prev-noSppd', noSppd.value);
        setText('prev-namaKepsekSPPD', namaKepsek.value);
        setText('prev-namaPegawaiSPPD', namaPegawai.value);
        setText('prev-nipPegawaiSPPD', nipPegawai.value);
        setText('prev-pangkatPegawaiSPPD', pangkatPegawai.value);
        setText('prev-jabatanPegawaiSPPD', jabatanPegawai.value);
        setText('prev-tingkatPegawaiSPPD', tingkatPegawai.value);
        setText('prev-maksudSppd', maksudSppd.value);
        setText('prev-alatAngkut', alatAngkut.value);
        setText('prev-tempatBerangkat', tempatBerangkat.value);
        setText('prev-tempatTujuan', tempatTujuan.value);
        setText('prev-lamaPerjalanan', lamaPerjalanan.value);
        setText('prev-tglBerangkat', tglBerangkat.value);
        setText('prev-tglKembali', tglKembali.value);
        
        // Pengikut
        let listNama = '', listTgl = '', listKet = '';
        if (pengikutList.length === 0) {
            listNama = '1. <br>2. <br>3.';
            listTgl = '1. <br>2. <br>3.';
        } else {
            pengikutList.forEach((p, i) => {
                listNama += `${i+1}. ${p.nama}<br>`;
                listTgl += `${i+1}. ${p.tglLahir}<br>`;
                listKet += `${p.keterangan}<br>`;
            });
        }
        document.getElementById('prev-pengikutNamaList').innerHTML = listNama;
        document.getElementById('prev-pengikutTglList').innerHTML = listTgl;
        document.getElementById('prev-pengikutKetList').innerHTML = listKet;

        setText('prev-anggaranSkpd', anggaranSkpd.value);
        setText('prev-kodeRekening', kodeRekening.value);
        setText('prev-keteranganLain', keteranganLain.value);
        
        setText('prev-tempatKeluarSPPD', tempatKeluar.value);
        setText('prev-tglKeluarSPPD', tglKeluar.value);
        setText('prev-jabatanKepsekSPPD2', jabatanKepsek.value);
        setText('prev-namaKepsekSPPD2', namaKepsek.value);
        setText('prev-nipKepsekSPPD2', nipKepsek.value);

        // Laporan
        setText('prev-noSuratTugasLaporan', noSuratTugas.value);
        setText('prev-namaPegawaiLaporan', namaPegawai.value);
        setText('prev-nipPegawaiLaporan', nipPegawai.value);
        setText('prev-pangkatPegawaiLaporan', pangkatPegawai.value);
        setText('prev-jabatanPegawaiLaporan', jabatanPegawai.value);
        setText('prev-lamaPerjalananLaporan', lamaPerjalanan.value);
        setText('prev-tempatTujuanLaporan', tempatTujuan.value);
        setText('prev-maksudSppdLaporan', maksudSppd.value);
        
        setText('prev-kesimpulanLaporan', kesimpulanLaporan.value);
        setText('prev-saranLaporan', saranLaporan.value);
        
        setText('prev-tempatTglLaporan', `${tempatKeluar.value}, ${tglLaporan.value}`);
        setText('prev-namaPegawaiLaporanTtd', namaPegawai.value);
        setText('prev-nipPegawaiLaporanTtd', nipPegawai.value);
    }

    // Attach generic input listeners
    const genericInputs = document.querySelectorAll('.form-panel input[type="text"], .form-panel textarea');
    genericInputs.forEach(input => {
        input.addEventListener('input', renderPreview);
    });

    // Initialize
    applyTextSettings();
    toggleKopMode();
    renderPengikutInputs();
    renderSavedData();
    renderPreview();
});
