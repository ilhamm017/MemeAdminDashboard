const API_URL = 'http://localhost:3000/api';

// State
let memes = [];
let filters = {
    status: '',
    platform: '',
    search: '',
    sort: 'createdAt',
    order: 'DESC'
};

// DOM Elements
const memeTableBody = document.getElementById('meme-table-body');
const btnAddItem = document.getElementById('btn-add-item');
const modal = document.getElementById('item-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancel = document.getElementById('btn-cancel');
const itemForm = document.getElementById('item-form');
const searchInput = document.getElementById('search-input');
const filterStatus = document.getElementById('filter-status');
const filterPlatform = document.getElementById('filter-platform');
const btnResetFilters = document.getElementById('btn-reset-filters');

// Init
document.addEventListener('DOMContentLoaded', () => {
    fetchMemes();
    setupEventListeners();
});

function setupEventListeners() {
    // Modal
    btnAddItem.addEventListener('click', () => openModal());
    btnCloseModal.addEventListener('click', closeModal);
    btnCancel.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Form
    itemForm.addEventListener('submit', handleFormSubmit);

    // Filters
    // Debounce search
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            filters.search = e.target.value;
            fetchMemes();
        }, 300);
    });

    filterStatus.addEventListener('change', (e) => {
        filters.status = e.target.value;
        fetchMemes();
    });
    filterPlatform.addEventListener('change', (e) => {
        filters.platform = e.target.value;
        fetchMemes();
    });
    btnResetFilters.addEventListener('click', resetFilters);

    // Sort Headers
    document.querySelectorAll('th[data-sort]').forEach(th => {
        th.addEventListener('click', () => {
            const field = th.dataset.sort;
            if (filters.sort === field) {
                filters.order = filters.order === 'ASC' ? 'DESC' : 'ASC';
            } else {
                filters.sort = field;
                filters.order = 'DESC'; // Default new sort to DESC
            }
            updateSortIcons();
            fetchMemes();
        });
        th.style.cursor = 'pointer';
    });
}

function updateSortIcons() {
    document.querySelectorAll('th[data-sort] span').forEach(span => span.textContent = '↕');
    if (filters.sort) {
        const th = document.querySelector(`th[data-sort="${filters.sort}"]`);
        if (th) {
            const icon = filters.order === 'ASC' ? '↑' : '↓';
            th.querySelector('span').textContent = icon;
        }
    }
}

// Toast Notification
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${message}</span>`;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-in forwards';
        toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
}

// API Calls
async function fetchMemes() {
    try {
        const params = new URLSearchParams();
        if (filters.search) params.append('search', filters.search);
        if (filters.status) params.append('status', filters.status);
        if (filters.platform) params.append('platform', filters.platform);
        if (filters.sort) params.append('sort', filters.sort);
        if (filters.order) params.append('order', filters.order);

        const res = await fetch(`${API_URL}/memes?${params.toString()}`);
        if (!res.ok) throw new Error('Failed to fetch');
        memes = await res.json();
        renderTable();
    } catch (error) {
        console.error(error);
        showToast('Failed to load memes', 'error');
    }
}

async function createMeme(data) {
    const res = await fetch(`${API_URL}/memes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Failed to create');
    return result;
}

async function updateMeme(id, data) {
    const res = await fetch(`${API_URL}/memes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Failed to update');
    return result;
}

async function deleteMeme(id) {
    const res = await fetch(`${API_URL}/memes/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete');
}

// Render
function renderTable() {
    memeTableBody.innerHTML = '';

    // Data is already filtered by backend
    const filtered = memes;

    if (filtered.length === 0) {
        memeTableBody.innerHTML = '<tr><td colspan="8" style="text-align:center;">No memes found</td></tr>';
        return;
    }

    filtered.forEach(meme => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${meme.id}</td>
            <td>
                <div style="font-weight:bold;">${meme.title || 'No Title'}</div>
                <div style="font-size:12px; color:var(--text-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:200px;">
                    <a href="${meme.sourceUrl}" target="_blank" style="color:var(--text-secondary); text-decoration:none;">${meme.sourceUrl}</a>
                </div>
            </td>
            <td>${meme.platform || '-'}</td>
            <td>${meme.category || '-'}</td>
            <td><span class="badge badge-${meme.status ? meme.status.toLowerCase() : 'draft'}">${meme.status || 'Draft'}</span></td>
            <td>${meme.viralScore || '-'}</td>
            <td>
                <div class="download-container">
                    <span class="download-status status-${meme.downloadStatus ? meme.downloadStatus.toLowerCase() : 'pending'}">
                        ${meme.downloadStatus || 'Pending'}
                    </span>
                    ${meme.downloadStatus === 'Failed' ?
                `<button class="btn-text" style="font-size:11px; text-decoration:underline;" onclick="retryItem('${meme.id}')">Retry</button>
                         <div class="error-tooltip" title="${meme.errorMessage || 'Unknown error'}">?</div>`
                : ''}
                </div>
            </td>
            <td>
                <button class="btn-text" onclick="editItem(${meme.id})">Edit</button>
                <button class="btn-text" style="color:var(--error-color);" onclick="deleteItem(${meme.id})">Delete</button>
            </td>
        `;
        memeTableBody.appendChild(tr);
    });
}

// Actions
window.retryItem = async (id) => {
    try {
        // Optimistic UI update
        const meme = memes.find(m => m.id == id);
        if (meme) {
            meme.downloadStatus = 'In Progress';
            renderTable();
        }

        const res = await fetch(`${API_URL}/memes/${id}/retry`, { method: 'POST' });
        if (!res.ok) throw new Error('Retry failed to start');

        showToast('Retrying download...', 'info');
        setTimeout(fetchMemes, 3000);
    } catch (e) {
        showToast(e.message, 'error');
        fetchMemes();
    }
};

window.editItem = (id) => {
    const meme = memes.find(m => m.id === id);
    if (meme) openModal(meme);
};

window.deleteItem = async (id) => {
    if (confirm('Are you sure you want to delete this item?')) {
        try {
            await deleteMeme(id);
            showToast('Item deleted successfully', 'success');
            fetchMemes();
        } catch (e) {
            showToast(e.message, 'error');
        }
    }
};

function openModal(item = null) {
    modal.classList.remove('hidden');
    if (item) {
        document.getElementById('modal-title').textContent = 'Edit Meme';
        document.getElementById('item-id').value = item.id;
        document.getElementById('item-source').value = item.sourceUrl;
        document.getElementById('item-title').value = item.title || '';
        document.getElementById('item-platform').value = item.platform || 'Facebook';
        document.getElementById('item-status').value = item.status || 'Draft';
        document.getElementById('item-category').value = item.category || '';
        document.getElementById('item-viral').value = item.viralScore || '';
        document.getElementById('item-notes').value = item.notes || '';
    } else {
        document.getElementById('modal-title').textContent = 'Add New Meme';
        itemForm.reset();
        document.getElementById('item-id').value = '';
    }
}

function closeModal() {
    modal.classList.add('hidden');
}

window.toggleSource = (type) => {
    if (type === 'url') {
        document.getElementById('group-url').classList.remove('hidden');
        document.getElementById('group-file').classList.add('hidden');
        document.getElementById('item-source').required = true;
    } else {
        document.getElementById('group-url').classList.add('hidden');
        document.getElementById('group-file').classList.remove('hidden');
        document.getElementById('item-source').required = false;
        // If file is chosen, we might put a dummy URL or handle validation differently
    }
};

async function handleFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('item-id').value;
    const sourceType = document.querySelector('input[name="sourceType"]:checked').value;

    let sourceUrl = document.getElementById('item-source').value;
    let localPath = null;
    let downloadStatus = 'Pending';
    let uploadedFile = document.getElementById('item-file').files[0];

    // Handle File Upload first if selected
    if (sourceType === 'file' && uploadedFile) {
        const formData = new FormData();
        formData.append('file', uploadedFile);
        try {
            const uploadRes = await fetch(`${API_URL}/upload`, { method: 'POST', body: formData });
            if (!uploadRes.ok) throw new Error('Upload failed');
            const result = await uploadRes.json();
            localPath = result.localPath;
            downloadStatus = 'Success';
            // Use a fake URL or filename as source if empty
            if (!sourceUrl) sourceUrl = `local://${result.filename}`;
        } catch (err) {
            showToast('Upload failed: ' + err.message, 'error');
            return;
        }
    }

    const data = {
        sourceUrl: sourceUrl,
        title: document.getElementById('item-title').value,
        platform: document.getElementById('item-platform').value,
        status: document.getElementById('item-status').value,
        category: document.getElementById('item-category').value,
        viralScore: document.getElementById('item-viral').value,
        notes: document.getElementById('item-notes').value,
        // Only update if we have new values
        ...(localPath && { localPath, downloadStatus })
    };

    try {
        if (id) {
            await updateMeme(id, data);
            showToast('Item updated successfully', 'success');
        } else {
            await createMeme(data);
            showToast('Item created successfully', 'success');
        }
        closeModal();
        fetchMemes();
    } catch (e) {
        if (e.message.includes('URL already exists')) {
            showToast('This URL is already in your library!', 'error');
        } else {
            showToast(e.message, 'error');
        }
    }
}

function resetFilters() {
    filters = { status: '', platform: '', search: '' };
    searchInput.value = '';
    filterStatus.value = '';
    filterPlatform.value = '';
    renderTable();
}
