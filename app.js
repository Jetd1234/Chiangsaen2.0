// ─────────────── CONFIG ───────────────
const GOOGLE_SCRIPT_URL = window.APP_CONFIG.googleScriptUrl;

// ─────────────── DATA & STATE ───────────────
const products = [
    { id: 1, name: 'เสื้อสี', price: 289, image: 'https://i.ibb.co/rf4K2Jkt/S-13025282.jpg' },
    { id: 2, name: 'เสื้อวอลเลย์บอล', price: 279, image: 'https://i.ibb.co/LdC3mB3d/2.jpg' },
    { id: 3, name: 'เสื้อบาสเกตบอล', price: 279, image: 'https://i.ibb.co/fdJwVwpx/3.jpg' },
    { id: 4, name: 'เสื้อฟุตบอลม.ปลาย', price: 289, image: 'https://i.ibb.co/N6ggpN9K/6.jpg' },
    { id: 5, name: 'เสื้อฟุตบอลม.ต้น', price: 289, image: 'https://i.ibb.co/JjzK1DwN/4.jpg' },
    { id: 6, name: 'เสื้อประตู ม.ต้น', price: 289, image: 'https://i.ibb.co/jZ4sWpd5/5.jpg' },
    { id: 7, name: 'เสื้อประตู ม.ปลาย', price: 289, image: 'https://i.ibb.co/yFd3XFXk/7.jpg' },
    { id: 8, name: 'กางเกง (4 แบบ)', price: 149, image: 'https://i.ibb.co/4Rgd4LFF/CS3.jpg', isPants: true } // 🆕 ใส่ isPants
];
let cart = [];
let allOrders = [];
let adminToken = ""; 

// ─────────────── RENDER PRODUCTS ───────────────
function renderProducts() {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    grid.innerHTML = products.map(p => `
        <div class="product-card">
            <!-- 🆕 เพิ่ม onclick="zoomImage()" ให้รูปภาพ -->
            <img src="${p.image}" alt="${p.name}" class="product-image" onclick="zoomImage('${p.image}')">
            <div class="product-info">
                <div class="product-title">${p.name}</div>
                <div class="product-price">฿${p.price.toLocaleString()}</div>
                <!-- 🆕 ถ้าเป็นกางเกง ให้เปิด Modal ถ้าเป็นเสื้อ ให้เพิ่มลงตะกร้าปกติ -->
                <button class="add-to-cart" onclick="${p.isPants ? 'openPantsModal()' : `addToCart(${p.id})`}">
                    ${p.isPants ? 'เลือกแบบกางเกง' : 'เพิ่มลงตะกร้า'}
                </button>
            </div>
        </div>
    `).join('');
}

// ─────────────── PANT MODAL FUNCTIONS ───────────────
function openPantsModal() {
    document.getElementById('pantsModal').style.display = 'flex';
}
function closePantsModal() {
    document.getElementById('pantsModal').style.display = 'none';
}
function selectPants(name, price) {
    closePantsModal();
    // เพิ่มกางเกงที่เลือกลงตะกร้า
    const pantsProduct = { id: Date.now(), name: name, price: price, image: 'https://i.ibb.co/4Rgd4LFF/CS3.jpg', qty: 1 };
    cart.push(pantsProduct);
    updateCartUI();
    if (!document.getElementById('cartSidebar').classList.contains('open')) toggleCart();
}

// ─────────────── LIGHTBOX ZOOM ───────────────
function zoomImage(src) {
    document.getElementById('lightboxImg').src = src;
    document.getElementById('imageLightbox').style.display = 'flex';
}
function closeLightbox() {
    document.getElementById('imageLightbox').style.display = 'none';
    document.getElementById('lightboxImg').src = '';
}

// ─────────────── CART FUNCTIONS ───────────────
function toggleCart() { document.getElementById('cartSidebar').classList.toggle('open'); }

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ ...product, qty: 1 });
    updateCartUI();
    if (!document.getElementById('cartSidebar').classList.contains('open')) toggleCart();
}

function removeFromCart(id) { cart = cart.filter(item => item.id !== id); updateCartUI(); }

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    document.getElementById('cartCount').textContent = count;
    document.getElementById('cartTotal').textContent = '฿' + total.toLocaleString();
    const cartItems = document.getElementById('cartItems');
    if (cart.length === 0) { cartItems.innerHTML = '<p class="empty-cart">ไม่มีสินค้าในตะกร้า</p>'; return; }
    cartItems.innerHTML = cart.map(item => `
        <div style="display:flex; gap:16px; margin-bottom:16px; background:var(--bg-dark); padding:12px; border-radius:12px; border:1px solid var(--border-color); position:relative;">
            <img src="${item.image}" style="width:64px; height:64px; object-fit:cover; border-radius:8px;">
            <div style="flex:1;"><div style="font-weight:600; font-size:15px;">${item.name}</div><div style="color:var(--brand-red); font-weight:700; margin-top:4px;">฿${item.price}</div><div style="font-size:13px; color:var(--text-muted); margin-top:4px;">จำนวน: ${item.qty}</div></div>
            <button onclick="removeFromCart(${item.id})" style="position:absolute; top:8px; right:8px; background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:20px;">&times;</button>
        </div>
    `).join('');
}

function checkout() {
    if (cart.length === 0) return alert('ตะกร้าว่างเปล่า');
    const user = localStorage.getItem('googleUser');
    if (!user) { if (confirm('กรุณาเข้าสู่ระบบก่อนสั่งซื้อ?')) openGoogleLogin(); return; }
    window.location.href = 'checkout.html'; 
}

// ─────────────── PROFILE DROPDOWN ───────────────
function toggleProfileMenu(event) {
    if (event) event.stopPropagation();
    document.getElementById('profileDropdown').classList.toggle('show');
}
function logout(event) {
    if (event) event.preventDefault();
    localStorage.removeItem('googleUser');
    document.getElementById('userProfile').style.display = 'none';
    document.getElementById('loginBtn').style.display = 'block';
    document.getElementById('profileDropdown').classList.remove('show');
}
function goToMyOrders(event) {
    if (event) event.preventDefault();
    window.location.href = 'my-orders.html';
}
window.addEventListener('click', function(event) {
    const dropdown = document.getElementById('profileDropdown');
    const container = document.querySelector('.user-profile-container');
    if (dropdown && dropdown.classList.contains('show') && container && !container.contains(event.target)) {
        dropdown.classList.remove('show');
    }
});

// ─────────────── ADMIN FUNCTIONS ───────────────
function openAdminModal() {
    document.getElementById('adminModal').style.display = 'block';
    const session = localStorage.getItem('adminToken');
    if (session) {
        adminToken = session;
        document.getElementById('adminLoginSection').style.display = 'none';
        document.getElementById('adminPanelSection').style.display = 'block';
        loadAdminOrders();
    } else {
        document.getElementById('adminLoginSection').style.display = 'block';
        document.getElementById('adminPanelSection').style.display = 'none';
    }
}

function closeAdmin() {
    document.getElementById('adminModal').style.display = 'none';
}

function loginAdmin() {
    const pass = document.getElementById('adminPass').value;
    
    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'admin_login', password: pass, adminName: 'admin' }),
        headers: { "Content-Type": "text/plain;charset=utf-8" }
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === 'success') {
            adminToken = data.sessionToken;
            localStorage.setItem('adminToken', adminToken);
            document.getElementById('adminLoginSection').style.display = 'none';
            document.getElementById('adminPanelSection').style.display = 'block';
            loadAdminOrders();
        } else {
            alert(data.message || 'รหัสผ่านไม่ถูกต้อง');
        }
    })
    .catch(err => alert('เชื่อมต่อล้มเหลว: ' + err.message));
}

function loadAdminOrders() {
    const list = document.getElementById('adminOrderList');
    list.innerHTML = '<p style="text-align:center;">กำลังโหลด...</p>';
    
    fetch(`${GOOGLE_SCRIPT_URL}?action=get_all_orders&token=${encodeURIComponent(adminToken)}`)
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                allOrders = data.data;
                renderAdminOrders();
                if (document.getElementById('adminTabDashboard').style.display === 'block') renderDashboard();
            } else {
                list.innerHTML = `<p style="text-align:center; color:#dc3545;">โหลดไม่สำเร็จ: ${data.message}</p>`;
            }
        })
        .catch(err => {
            list.innerHTML = `<p style="text-align:center; color:#dc3545;">เชื่อมต่อไม่ได้: ${err.message}</p>`;
        });
}

function renderAdminOrders() {
    const list = document.getElementById('adminOrderList');
    const search = document.getElementById('adminSearch').value.toLowerCase();
    const statusFilter = document.getElementById('adminStatusFilter').value;

    let filtered = allOrders.filter(o => {
        const matchSearch = !search || 
            String(o.name).toLowerCase().includes(search) || 
            String(o.orderId).toLowerCase().includes(search) ||
            String(o.classRoom).toLowerCase().includes(search);
        const matchStatus = !statusFilter || o.status === statusFilter;
        return matchSearch && matchStatus;
    });

    if (filtered.length === 0) {
        list.innerHTML = '<p style="text-align:center; color:var(--text-muted);">ไม่มีรายการ</p>';
        return;
    }

    list.innerHTML = filtered.map(o => {
        let slipImg = o.slipLink && o.slipLink.startsWith('http') 
            ? `<img src="${o.slipLink}" style="width:80px; height:80px; object-fit:cover; border-radius:6px; cursor:pointer;" onclick="window.open('${o.slipLink}', '_blank')">`
            : `<div style="width:80px; height:80px; background:#333; border-radius:6px; display:flex; align-items:center; justify-content:center; font-size:10px;">ไม่มีรูป</div>`;
        
        return `
        <div style="background:var(--bg-dark); border:1px solid var(--border-color); padding:16px; border-radius:12px; display:flex; gap:16px;">
            ${slipImg}
            <div style="flex:1;">
                <div style="font-family:'Kanit'; font-size:18px; color:var(--brand-red); font-weight:600;">${o.orderId}</div>
                <div style="font-size:14px; margin-top:4px;"><span style="color:var(--text-muted);">ชื่อ:</span> ${o.name} (${o.classRoom})</div>
                <div style="font-size:14px; margin-top:4px;"><span style="color:var(--text-muted);">สินค้า:</span> ${o.style} / ไซส์ ${o.size}</div>
                <div style="font-size:14px; margin-top:4px;"><span style="color:var(--text-muted);">ยอด:</span> ฿${o.price}</div>
                <div style="font-size:14px; margin-top:4px;"><span style="color:var(--text-muted);">สถานะ:</span> <strong style="color:var(--brand-red);">${o.status}</strong></div>
            </div>
            <div style="display:flex; flex-direction:column; gap:8px; justify-content:center; min-width:120px;">
                <button onclick="updateAdminStatus(${o.rowIndex}, 'ยืนยันเงินแล้ว')" ${o.status !== 'รอตรวจสอบสลิป' ? 'disabled' : ''} style="padding:8px; background:#17a2b8; color:#fff; border:none; border-radius:6px; cursor:${o.status !== 'รอตรวจสอบสลิป' ? 'not-allowed' : 'pointer'}; opacity:${o.status !== 'รอตรวจสอบสลิป' ? '0.5' : '1'};">ยืนยันเงิน</button>
                <button onclick="updateAdminStatus(${o.rowIndex}, 'กำลังผลิต')" ${o.status !== 'ยืนยันเงินแล้ว' ? 'disabled' : ''} style="padding:8px; background:#0d6efd; color:#fff; border:none; border-radius:6px; cursor:${o.status !== 'ยืนยันเงินแล้ว' ? 'not-allowed' : 'pointer'}; opacity:${o.status !== 'ยืนยันเงินแล้ว' ? '0.5' : '1'};">เริ่มผลิต</button>
                <button onclick="updateAdminStatus(${o.rowIndex}, 'จัดส่งแล้ว')" ${o.status !== 'กำลังผลิต' ? 'disabled' : ''} style="padding:8px; background:#198754; color:#fff; border:none; border-radius:6px; cursor:${o.status !== 'กำลังผลิต' ? 'not-allowed' : 'pointer'}; opacity:${o.status !== 'กำลังผลิต' ? '0.5' : '1'};">จัดส่งแล้ว</button>
            </div>
        </div>
        `;
    }).join('');
}

function updateAdminStatus(rowIndex, newStatus) {
    if (!confirm(`ยืนยันเปลี่ยนสถานะเป็น "${newStatus}" หรือไม่?`)) return;

    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'update_status', sessionToken: adminToken, rowIndex, newStatus, adminName: 'admin' }),
        headers: { "Content-Type": "text/plain;charset=utf-8" }
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === 'success') {
            alert('อัปเดตสถานะสำเร็จ');
            loadAdminOrders();
        } else {
            alert('เกิดข้อผิดพลาด: ' + data.message);
        }
    })
    .catch(err => alert('เชื่อมต่อล้มเหลว: ' + err.message));
}

function switchAdminTab(tab) {
    document.getElementById('adminTabOrders').style.display = tab === 'orders' ? 'block' : 'none';
    document.getElementById('adminTabDashboard').style.display = tab === 'dashboard' ? 'block' : 'none';
    document.getElementById('tabBtnOrders').classList.toggle('active', tab === 'orders');
    document.getElementById('tabBtnDashboard').classList.toggle('active', tab === 'dashboard');
    if (tab === 'dashboard') renderDashboard();
}

function renderDashboard() {
    const orders = allOrders.filter(o => o.status !== 'ยกเลิก');
    const total = orders.length;
    const totalRev = orders.reduce((sum, o) => sum + (o.price || 0), 0);
    const received = orders.filter(o => ['ยืนยันเงินแล้ว', 'กำลังผลิต', 'จัดส่งแล้ว'].includes(o.status)).reduce((sum, o) => sum + (o.price || 0), 0);
    const pending = totalRev - received;

    document.getElementById('dashTotalOrders').textContent = total;
    document.getElementById('dashTotalRevenue').textContent = '฿' + totalRev.toLocaleString();
    document.getElementById('dashExpected').textContent = '฿' + totalRev.toLocaleString();
    document.getElementById('dashReceived').textContent = '฿' + received.toLocaleString();
    document.getElementById('dashPending').textContent = '฿' + pending.toLocaleString();
}

function exportCSV() {
    if (!allOrders.length) return alert('ไม่มีข้อมูล');
    const headers = ["Order ID","ชื่อ","ห้อง","โทร","อีเมล","สินค้า","ไซส์","ราคา","สถานะ"];
    const rows = allOrders.map(o => [o.orderId, o.name, o.classRoom, o.phone, o.email, o.style, o.size, o.price, o.status]);
    const csv = "\uFEFF" + [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "chiangsaen_orders.csv"; a.click();
    URL.revokeObjectURL(url);
}

function generateStatsLink() {
    alert('ฟีเจอร์นี้จะเปิดใช้งานเร็วๆ นี้');
}

// ─────────────── INIT ───────────────
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    
    const logo = document.getElementById('adminTrigger');
    if (logo) {
        logo.addEventListener('dblclick', openAdminModal);
    }
});