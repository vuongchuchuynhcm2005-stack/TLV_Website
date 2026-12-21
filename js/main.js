document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const projects = Array.isArray(window.projects) ? window.projects : [];

    const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));

    const projectCard = (project) => `
    <div class="col-md-6 col-lg-4">
      <article class="project-card">
        <a class="project-card-image" href="project-detail.html?id=${encodeURIComponent(project.id)}" aria-label="Xem dự án ${escapeHTML(project.name)}">
          <img src="${escapeHTML(project.cover)}" alt="${escapeHTML(project.name)}" loading="lazy">
        </a>
        <div class="project-card-content">
          <span class="project-card-category">${escapeHTML(project.categoryName)}</span>
          <h3>${escapeHTML(project.name)}</h3>
          <p>${escapeHTML(project.description)}</p>
          <a class="project-view-link" href="project-detail.html?id=${encodeURIComponent(project.id)}">XEM CHI TIẾT <span>→</span></a>
        </div>
      </article>
    </div>`;

    // Hiển thị thông báo khi ảnh không tải được, không lặp xử lý vô hạn.
    document.querySelectorAll("img").forEach((img) => {
        img.addEventListener("error", () => {
            img.classList.add("image-unavailable");
            img.alt = img.alt || "Không thể tải hình ảnh";
        }, { once: true });
    });

    // Trang danh sách dự án: tìm kiếm và lọc.
    const projectList = document.getElementById("projectList");
    const projectSearch = document.getElementById("projectSearch");
    const filterButtons = [...document.querySelectorAll(".filter-btn")];
    const projectEmpty = document.getElementById("projectEmpty");

    if (projectList) {
        let activeFilter = "all";

        const renderProjects = () => {
            const keyword = (projectSearch?.value || "").trim().toLocaleLowerCase("vi");
            const filtered = projects.filter((project) => {
                const matchesFilter = activeFilter === "all" || project.category === activeFilter;
                const searchable = `${project.name} ${project.categoryName} ${project.description}`.toLocaleLowerCase("vi");
                return matchesFilter && searchable.includes(keyword);
            });
            projectList.innerHTML = filtered.map(projectCard).join("");
            if (projectEmpty) projectEmpty.hidden = filtered.length > 0;
        };

        projectSearch?.addEventListener("input", renderProjects);
        filterButtons.forEach((button) => {
            button.addEventListener("click", () => {
                filterButtons.forEach((item) => {
                    item.classList.remove("active");
                    item.setAttribute("aria-pressed", "false");
                });
                button.classList.add("active");
                button.setAttribute("aria-pressed", "true");
                activeFilter = button.dataset.filter || "all";
                renderProjects();
            });
        });
        renderProjects();
    }

    // Trang chủ: ba dự án đầu tiên.
    const homeProjectList = document.getElementById("homeProjectList");
    if (homeProjectList) homeProjectList.innerHTML = projects.slice(0, 3).map(projectCard).join("");

    // Trang chi tiết dự án.
    const detailTitle = document.getElementById("detailTitle");
    if (detailTitle) {
        const projectId = new URLSearchParams(window.location.search).get("id");
        const project = projects.find((item) => item.id === projectId);
        const category = document.getElementById("detailCategory");
        const description = document.getElementById("detailDescription");
        const cover = document.getElementById("detailCover");
        const gallery = document.getElementById("detailGallery");

        if (!project) {
            detailTitle.textContent = "Không tìm thấy dự án";
            if (description) description.textContent = "Dự án không tồn tại hoặc đường dẫn không hợp lệ. Vui lòng quay lại danh sách dự án.";
            if (category) category.textContent = "PROJECT NOT FOUND";
            if (cover) cover.hidden = true;
            if (gallery) gallery.innerHTML = "";
        } else {
            document.title = `${project.name} | TRÍ LỰC VIỆT`;
            if (category) category.textContent = project.categoryName;
            detailTitle.textContent = project.name;
            if (description) description.textContent = project.description;
            if (cover) {
                cover.src = project.cover;
                cover.alt = project.name;
                cover.hidden = false;
            }
            if (gallery) {
                gallery.innerHTML = project.images.map((src, index) => `
          <div class="col-md-6">
            <figure class="project-gallery-item">
              <img class="project-gallery-image" src="${escapeHTML(src)}" alt="${escapeHTML(project.name)} - hình ${index + 1}" loading="lazy">
            </figure>
          </div>`).join("");
            }
        }
    }

    // Biểu mẫu liên hệ: chỉ kiểm tra dữ liệu ở trình duyệt, không giả lập gửi email.
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const name = document.getElementById("contactName");
            const phone = document.getElementById("contactPhone");
            const email = document.getElementById("contactEmail");
            const notice = document.getElementById("contactNotice");

            const nameValue = name?.value.trim() || "";
            const phoneValue = phone?.value.trim() || "";
            const emailValue = email?.value.trim() || "";
            const phoneDigits = phoneValue.replace(/[^\d+]/g, "");

            if (!nameValue || !phoneValue) {
                notice.textContent = "Vui lòng nhập họ tên và số điện thoại.";
                notice.className = "form-note text-danger";
                (!nameValue ? name : phone)?.focus();
                return;
            }
            if (phoneDigits.replace(/\D/g, "").length < 9) {
                notice.textContent = "Vui lòng kiểm tra lại số điện thoại.";
                notice.className = "form-note text-danger";
                phone?.focus();
                return;
            }
            if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
                notice.textContent = "Địa chỉ email chưa đúng định dạng.";
                notice.className = "form-note text-danger";
                email?.focus();
                return;
            }

            notice.textContent = "Thông tin đã được kiểm tra trên trình duyệt. Website chưa kết nối máy chủ nhận yêu cầu; vui lòng gửi thông tin qua hotline 0982 739 739.";
            notice.className = "form-note text-success";
        });
    }

    // Tự đóng menu Bootstrap sau khi chọn liên kết trên màn hình nhỏ.
    document.querySelectorAll("#mainNavbar .nav-link").forEach((link) => {
        link.addEventListener("click", () => {
            const menu = document.getElementById("mainNavbar");
            if (menu && menu.classList.contains("show") && window.bootstrap) {
                window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
            }
        });
    });
});
