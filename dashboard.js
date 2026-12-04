
/* ==================================================
   DASHBOARD.JS
   Bảng điều khiển bổ sung cho hệ thống huấn luyện
   Không thay thế đăng nhập, thi hoặc Supabase
================================================== */

(() => {
  "use strict";

  function khoiTaoBangDieuKhien() {
    const home = document.getElementById("homePanel");
    const metricGrid = home?.querySelector(".metric-grid");

    if (!home || !metricGrid) return;

    // Không tạo giao diện trùng khi khởi tạo lại
    if (document.getElementById("trainingControlCenter")) return;

    const dashboard = document.createElement("section");
    dashboard.id = "trainingControlCenter";
    dashboard.className = "training-control-center";

    dashboard.innerHTML = `
      <div class="tc-heading">
        <div>
          <p class="tc-eyebrow">TRUNG TÂM CHỈ HUY</p>
          <h2>Bảng điều khiển huấn luyện</h2>
          <p class="tc-subtitle">
            Theo dõi hoạt động học tập và truy cập nhanh các chức năng.
          </p>
        </div>
        <div class="tc-status">
          <span class="tc-status-dot"></span>
          Hệ thống trực tuyến
        </div>
      </div>

      <div class="tc-overview">
        <article class="tc-overview-card">
          <div class="tc-icon">▤</div>
          <div>
            <span>Tổng số đề thi</span>
            <strong id="tcExamTotal">0</strong>
            <small>Đề thi tải từ hệ thống</small>
          </div>
        </article>

        <article class="tc-overview-card">
          <div class="tc-icon tc-icon-gold">◎</div>
          <div>
            <span>Tài khoản hiện tại</span>
            <strong class="tc-account-value" id="tcAccountStatus">
              Đang kiểm tra
            </strong>
            <small id="tcAccountEmail">Thông tin phiên đăng nhập</small>
          </div>
        </article>

        <article class="tc-overview-card">
          <div class="tc-icon">✓</div>
          <div>
            <span>Trạng thái học tập</span>
            <strong>Sẵn sàng</strong>
            <small>Chọn đề thi để bắt đầu</small>
          </div>
        </article>
      </div>

      <div class="tc-section-title">
        <div>
          <p class="tc-eyebrow">TRUY CẬP NHANH</p>
          <h3>Chức năng huấn luyện</h3>
        </div>
      </div>

      <div class="tc-action-grid">
        <button type="button" class="tc-action" data-action="exams">
          <span class="tc-action-icon">▤</span>
          <span>
            <strong>Kho đề thi</strong>
            <small>Xem danh sách đề thi</small>
          </span>
          <span class="tc-arrow">›</span>
        </button>

        <button type="button" class="tc-action" data-action="search">
          <span class="tc-action-icon">⌕</span>
          <span>
            <strong>Tìm kiếm đề thi</strong>
            <small>Tìm theo tên hoặc môn học</small>
          </span>
          <span class="tc-arrow">›</span>
        </button>

        <button type="button" class="tc-action" data-action="guide">
          <span class="tc-action-icon">?</span>
          <span>
            <strong>Hướng dẫn làm bài</strong>
            <small>Xem các bước thực hiện</small>
          </span>
          <span class="tc-arrow">›</span>
        </button>
      </div>

      <div class="tc-guide" id="tcGuide" hidden>
        <h3>Hướng dẫn làm bài thi</h3>
        <ol>
          <li>Chọn đề thi phù hợp trong danh sách.</li>
          <li>Đọc kỹ câu hỏi và chọn đáp án cho từng câu.</li>
          <li>Theo dõi đồng hồ và tiến độ trả lời.</li>
          <li>Kiểm tra câu trả lời rồi nhấn “Nộp bài”.</li>
          <li>Chờ hệ thống chấm điểm và hiển thị kết quả.</li>
        </ol>
        <p>
          Lưu ý: Không đóng trang khi đang nộp bài.
          Nếu gặp lỗi, hãy kiểm tra kết nối trước khi thử lại.
        </p>
      </div>

      <div class="tc-footer">
        <span>★</span>
        HỌC TẬP NGHIÊM TÚC · KIỂM TRA TRUNG THỰC · TIẾN BỘ MỖI NGÀY
      </div>
    `;

    // Chèn bảng điều khiển ngay sau các thẻ thống kê cũ
    metricGrid.insertAdjacentElement("afterend", dashboard);

    function capNhatThongTin() {
      const examCount = document.getElementById("examCount");
      const examTotal = document.getElementById("tcExamTotal");
      const userEmail = document.getElementById("userEmail");
      const accountEmail = document.getElementById("tcAccountEmail");
      const accountStatus = document.getElementById("tcAccountStatus");

      if (examCount && examTotal) {
        examTotal.textContent = examCount.textContent || "0";
      }

      if (userEmail && userEmail.textContent.trim()) {
        if (accountEmail) {
          accountEmail.textContent = userEmail.textContent.trim();
        }
        if (accountStatus) {
          accountStatus.textContent = "Đã đăng nhập";
        }
      } else {
        if (accountEmail) {
          accountEmail.textContent = "Chưa có thông tin tài khoản";
        }
        if (accountStatus) {
          accountStatus.textContent = "Chưa xác định";
        }
      }
    }

    dashboard.addEventListener("click", event => {
      const button = event.target.closest("[data-action]");
      if (!button) return;

      const action = button.dataset.action;
      const examList = document.getElementById("examList");
      const examSearch = document.getElementById("examSearch");
      const guide = document.getElementById("tcGuide");

      if (action === "exams") {
        if (examList) {
          examList.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      }

      if (action === "search") {
        if (examSearch) {
          examSearch.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });
          examSearch.focus({ preventScroll: true });
        }
      }

      if (action === "guide" && guide) {
        guide.hidden = !guide.hidden;

        if (!guide.hidden) {
          guide.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
          });
        }

        button.setAttribute(
          "aria-expanded",
          String(!guide.hidden)
        );
      }
    });

    // Đồng bộ số liệu khi danh sách đề thi được tải
    const examCount = document.getElementById("examCount");

    if (examCount) {
      new MutationObserver(capNhatThongTin).observe(examCount, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    // Đồng bộ thông tin tài khoản sau khi đăng nhập
    const userEmail = document.getElementById("userEmail");

    if (userEmail) {
      new MutationObserver(capNhatThongTin).observe(userEmail, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    capNhatThongTin();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      khoiTaoBangDieuKhien,
      { once: true }
    );
  } else {
    khoiTaoBangDieuKhien();
  }
})();

