// TÊN KHÓA LƯU TRONG LOCALSTORAGE CỦA TRÌNH DUYỆT
const KEY_POSTS = "edu_posts_v1";
const KEY_REPORTS = "edu_reports_v1";

// 1. HÀM CHỐNG CHÈN HTML ĐỘC HẠI (XSS - Ngày 25)
// Biến <, >, & thành ký tự chữ để người dùng nhập <script> hoặc <b> không chạy được mã HTML
function escapeHTML(text) {
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// 2. HÀM HIỆN THÔNG BÁO TOAST (Ngày 24)
function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.style.display = "block";
  setTimeout(() => {
    toast.style.display = "none";
  }, 2500);
}

// 3. DỮ LIỆU MẪU BAN ĐẦU (SEED DATA)
function seedData(force = false) {
  if (force || !localStorage.getItem(KEY_POSTS)) {
    const samplePosts = [
      {
        id: 1,
        author: "Minh Anh (User)",
        title: "Cách ôn tập HTML/CSS cho người mới bắt đầu",
        subject: "Lập trình Web",
        level: "Cơ bản",
        content: "Nên nắm vững thẻ form, table và cách chia bố cục trước khi làm dự án.",
        likes: 2,
        status: "approved", // approved: đã duyệt | pending: chờ duyệt | rejected: từ chối
        comments: ["Bài viết rất dễ hiểu!"]
      },
      {
        id: 2,
        author: "Hoàng Nam (User)",
        title: "Xin tài liệu ôn thi giữa kỳ Cơ sở dữ liệu",
        subject: "Cơ sở dữ liệu",
        level: "Trung bình",
        content: "Ai có slide phần chuẩn hóa 1NF, 2NF, 3NF cho mình xin với ạ.",
        likes: 1,
        status: "pending",
        comments: []
      }
    ];
    localStorage.setItem(KEY_POSTS, JSON.stringify(samplePosts));
  }

  if (force || !localStorage.getItem(KEY_REPORTS)) {
    const sampleReports = [
      {
        id: 101,
        postTitle: "Cách ôn tập HTML/CSS cho người mới bắt đầu",
        reason: "Kiểm tra thử luồng báo cáo vi phạm",
        status: "chờ xử lý"
      }
    ];
    localStorage.setItem(KEY_REPORTS, JSON.stringify(sampleReports));
  }
}

// Hàm Reset dữ liệu demo cho Admin (Ngày 24)
function resetDemoData() {
  if (!confirm("Bạn có chắc muốn đặt lại toàn bộ dữ liệu demo không?")) return;
  seedData(true);
  showToast("Đã reset dữ liệu demo!");
  if (typeof renderUserPage === "function") renderUserPage();
  if (typeof renderAdminPage === "function") renderAdminPage();
}

function getPosts() {
  return JSON.parse(localStorage.getItem(KEY_POSTS) || "[]");
}

function savePosts(posts) {
  localStorage.setItem(KEY_POSTS, JSON.stringify(posts));
}

function getReports() {
  return JSON.parse(localStorage.getItem(KEY_REPORTS) || "[]");
}

function saveReports(reports) {
  localStorage.setItem(KEY_REPORTS, JSON.stringify(reports));
}

// ==================== PHẦN CỦA THÀNH VIÊN A (USER) ====================

// Đăng bài học tập mới (trạng thái ban đầu là "pending" chờ Admin duyệt)
function addPost(event) {
  event.preventDefault(); // Chặn trang load lại khi bấm gửi form

  const author = document.getElementById("authorInput").value.trim() || "Thành viên A";
  const title = document.getElementById("titleInput").value.trim();
  const subject = document.getElementById("subjectInput").value;
  const level = document.querySelector('input[name="level"]:checked').value;
  const content = document.getElementById("contentInput").value.trim();

  if (!title || !content) {
    showToast("Vui lòng nhập đủ tiêu đề và nội dung!");
    return;
  }

  const posts = getPosts();
  posts.unshift({
    id: Date.now(),
    author,
    title,
    subject,
    level,
    content,
    likes: 0,
    status: "pending",
    comments: []
  });

  savePosts(posts);
  event.target.reset();
  showToast("Đã gửi bài! Chờ Admin duyệt để hiện công khai.");
  renderUserPage();
}

// Thích bài viết
function likePost(id) {
  const posts = getPosts();
  const post = posts.find(p => p.id === id);
  if (!post) return;
  post.likes += 1;
  savePosts(posts);
  showToast("Đã thích bài viết!");
  renderUserPage();
}

// Thêm bình luận
function addComment(id) {
  const input = document.getElementById("cmt-" + id);
  const text = input.value.trim();
  if (!text) {
    showToast("Bạn chưa nhập bình luận!");
    return;
  }

  const posts = getPosts();
  const post = posts.find(p => p.id === id);
  if (!post) return;
  post.comments.push(text);
  savePosts(posts);
  showToast("Đã thêm bình luận!");
  renderUserPage();
}

// Báo cáo bài viết cho Admin
function reportPost(postTitle) {
  const reason = prompt("Nhập lý do báo cáo bài viết này:");
  if (!reason || !reason.trim()) return;

  const reports = getReports();
  reports.unshift({
    id: Date.now(),
    postTitle,
    reason: reason.trim(),
    status: "chờ xử lý"
  });
  saveReports(reports);
  showToast("Đã gửi báo cáo tới Admin!");
}

// Xóa bài viết (có hộp thoại xác nhận - Ngày 24)
function deletePostUser(id) {
  if (!confirm("Xác nhận xóa bài viết này?")) return;
  const posts = getPosts().filter(p => p.id !== id);
  savePosts(posts);
  showToast("Đã xóa bài viết!");
  renderUserPage();
}

// Hiển thị giao diện bên User
function renderUserPage() {
  const listEl = document.getElementById("postList");
  if (!listEl) return;

  const keyword = (document.getElementById("searchInput")?.value || "").toLowerCase();
  const filterSub = document.getElementById("filterSubject")?.value || "ALL";
  const posts = getPosts();

  // Chỉ hiện bài đã duyệt (approved) trên bảng tin chung
  const approvedPosts = posts.filter(p => {
    const matchStatus = p.status === "approved";
    const matchSub = filterSub === "ALL" || p.subject === filterSub;
    const matchKey =
      p.title.toLowerCase().includes(keyword) ||
      p.content.toLowerCase().includes(keyword);
    return matchStatus && matchSub && matchKey;
  });

  if (approvedPosts.length === 0) {
    listEl.innerHTML = "<p>Hiện chưa có bài viết nào phù hợp (trạng thái rỗng).</p>";
  } else {
    listEl.innerHTML = approvedPosts.map(p => `
      <div class="box">
        <h3>${escapeHTML(p.title)}</h3>
        <p><b>Người đăng:</b> ${escapeHTML(p.author)} | <b>Môn:</b> ${escapeHTML(p.subject)} | <b>Trình độ:</b> ${escapeHTML(p.level)}</p>
        <p>${escapeHTML(p.content)}</p>
        <div>
          <button onclick="likePost(${p.id})">👍 Thích (${p.likes})</button>
          <button class="danger" onclick="reportPost('${escapeHTML(p.title)}')">🚩 Báo cáo</button>
          <button class="danger" onclick="deletePostUser(${p.id})">🗑️ Xóa</button>
        </div>
        <div style="margin-top:10px;">
          <b>Bình luận:</b>
          <ul>
            ${p.comments.map(c => `<li>${escapeHTML(c)}</li>`).join("")}
          </ul>
          <input type="text" id="cmt-${p.id}" placeholder="Viết bình luận..." style="width:75%;display:inline-block;">
          <button onclick="addComment(${p.id})">Gửi</button>
        </div>
      </div>
    `).join("");
  }
}

// ==================== PHẦN CỦA THÀNH VIÊN B (ADMIN) ====================

// Duyệt hoặc từ chối bài viết
function setPostStatus(id, newStatus) {
  const posts = getPosts();
  const post = posts.find(p => p.id === id);
  if (!post) return;
  post.status = newStatus;
  savePosts(posts);
  showToast(newStatus === "approved" ? "Đã duyệt bài viết!" : "Đã từ chối bài viết!");
  renderAdminPage();
}

// Loại bỏ hẳn bài viết (có xác nhận - Ngày 24)
function removePostAdmin(id) {
  if (!confirm("Loại bỏ vĩnh viễn bài viết này khỏi hệ thống?")) return;
  const posts = getPosts().filter(p => p.id !== id);
  savePosts(posts);
  showToast("Đã loại bỏ nội dung!");
  renderAdminPage();
}

// Đánh dấu báo cáo đã xử lý
function resolveReport(reportId) {
  const reports = getReports();
  const rp = reports.find(r => r.id === reportId);
  if (!rp) return;
  rp.status = "đã xử lý";
  saveReports(reports);
  showToast("Đã đánh dấu báo cáo đã xử lý!");
  renderAdminPage();
}

// Hiển thị giao diện bên Admin
function renderAdminPage() {
  const tbody = document.getElementById("adminPostTable");
  const reportBody = document.getElementById("adminReportTable");
  if (!tbody || !reportBody) return;

  const posts = getPosts();
  const reports = getReports();

  // Cập nhật số liệu thống kê & thanh progress
  const totalCount = posts.length;
  const approvedCount = posts.filter(p => p.status === "approved").length;
  const pendingCount = posts.filter(p => p.status === "pending").length;
  const percent = totalCount === 0 ? 0 : Math.round((approvedCount / totalCount) * 100);

  document.getElementById("statTotal").textContent = totalCount;
  document.getElementById("statApproved").textContent = approvedCount;
  document.getElementById("statPending").textContent = pendingCount;

  const prog = document.getElementById("approveProgress");
  if (prog) prog.value = percent;
  const progText = document.getElementById("approvePercentText");
  if (progText) progText.textContent = percent + "%";

  // Bảng duyệt bài
  if (posts.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">Không có dữ liệu bài viết.</td></tr>`;
  } else {
    tbody.innerHTML = posts.map(p => `
      <tr>
        <td>${escapeHTML(p.title)}</td>
        <td>${escapeHTML(p.author)}</td>
        <td>${escapeHTML(p.subject)}</td>
        <td><b>${escapeHTML(p.status)}</b></td>
        <td>
          <button class="ok" onclick="setPostStatus(${p.id}, 'approved')">Duyệt</button>
          <button class="danger" onclick="setPostStatus(${p.id}, 'rejected')">Từ chối</button>
          <button class="danger" onclick="removePostAdmin(${p.id})">Xóa</button>
        </td>
      </tr>
    `).join("");
  }

  // Bảng báo cáo
  if (reports.length === 0) {
    reportBody.innerHTML = `<tr><td colspan="4">Không có báo cáo vi phạm nào.</td></tr>`;
  } else {
    reportBody.innerHTML = reports.map(r => `
      <tr>
        <td>${escapeHTML(r.postTitle)}</td>
        <td>${escapeHTML(r.reason)}</td>
        <td>${escapeHTML(r.status)}</td>
        <td>
          <button class="ok" onclick="resolveReport(${r.id})">Xử lý xong</button>
        </td>
      </tr>
    `).join("");
  }
}

seedData(false);