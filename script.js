
/* ==========================================
   GIAO DIEN HUAN LUYEN CHIEN SI MOI
   Khong thay the code dang nhap va thi
   ========================================== */

(function () {
  "use strict";

  function khoiTaoGiaoDien() {
    document.body.classList.add("training-modern");

    const main = document.querySelector("main");

    // Them tieu de he thong
    if (main && !document.getElementById("trainingWelcome")) {
      const welcome = document.createElement("section");

      welcome.id = "trainingWelcome";
      welcome.className = "training-welcome";

      welcome.innerHTML = `
        <div class="training-welcome-icon">★</div>
        <div class="training-welcome-content">
          <div class="training-welcome-label">
            TIỂU ĐOÀN 3 • ĐẠI ĐỘI 11
          </div>
          <h2>HỆ THỐNG HUẤN LUYỆN CHIẾN SĨ MỚI</h2>
          <p>
            Chủ động học tập — Nghiêm túc rèn luyện —
            Hoàn thành tốt nhiệm vụ
          </p>
        </div>
      `;

      main.insertBefore(welcome, main.firstChild);
    }

    // Them lop giao dien cho cac khu vuc
    document.querySelectorAll(
      "#loginPanel, #homePanel, #quizPanel, #resultPanel, #attendancePanel"
    ).forEach(function (panel) {
      panel.classList.add("training-panel");
    });

    // Xu ly mo trang diem danh
    const openBtn = document.getElementById("openAttendanceBtn");
    const attendancePanel = document.getElementById("attendancePanel");
    const homePanel = document.getElementById("homePanel");
    const backBtn = document.getElementById("backFromAttendanceBtn");

    if (openBtn && !openBtn.dataset.bound) {
      openBtn.dataset.bound = "true";

      openBtn.addEventListener("click", function () {
        if (!attendancePanel || !homePanel) {
          console.error("Không tìm thấy khu vực điểm danh hoặc trang chủ.");
          return;
        }

        homePanel.classList.add("hidden");
        attendancePanel.classList.remove("hidden");

        // Khoi tao attendance.js neu da duoc nap
        if (typeof window.initAttendance === "function") {
          window.initAttendance("attendanceContent");
        } else {
          const content = document.getElementById("attendanceContent");

          if (content) {
            content.innerHTML = `
              <h2>QUẢN LÝ ĐIỂM DANH</h2>
              <p>Giao diện điểm danh đã mở.</p>
              <p>Hãy kiểm tra file attendance.js để kết nối dữ liệu Supabase.</p>
            `;
          }
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Quay lai trang chu
    if (backBtn && !backBtn.dataset.bound) {
      backBtn.dataset.bound = "true";

      backBtn.addEventListener("click", function () {
        if (attendancePanel) {
          attendancePanel.classList.add("hidden");
        }

        if (homePanel) {
          homePanel.classList.remove("hidden");
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    console.log("Đã khởi tạo giao diện huấn luyện.");
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      khoiTaoGiaoDien,
      { once: true }
    );
  } else {
    khoiTaoGiaoDien();
  }
})();

