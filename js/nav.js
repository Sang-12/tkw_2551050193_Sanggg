/**
 * nav.js - Xử lý đóng/mở & tự động đóng Menu Mobile khi bấm chọn liên kết
 */

document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!menuBtn || !mobileMenu) return;

  // 1. Bật / Tắt Menu khi bấm nút Hamburger
  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = mobileMenu.classList.toggle('hidden');
    
    // Cập nhật thuộc tính hỗ trợ Accessibility (ARIA)
    menuBtn.setAttribute('aria-expanded', !isHidden);
  });

  // 2. Tự động ĐÓNG Menu khi người dùng bấm vào bất kỳ lựa chọn (thẻ <a>) nào
  const menuLinks = mobileMenu.querySelectorAll('a');
  menuLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  // 3. Tự động ĐÓNG Menu khi bấm ra ngoài khu vực menu (Click Outside)
  document.addEventListener('click', (event) => {
    const isClickInsideMenu = mobileMenu.contains(event.target);
    const isClickOnBtn = menuBtn.contains(event.target);

    if (!mobileMenu.classList.contains('hidden') && !isClickInsideMenu && !isClickOnBtn) {
      closeMenu();
    }
  });

  // 4. Đóng Menu khi bấm phím ESC
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
      closeMenu();
    }
  });

  // Hàm ẩn Menu
  function closeMenu() {
    mobileMenu.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});