
/* ==========================================
   SCRIPT NANG CAP GIAO DIEN
   HUAN LUYEN CHIEN SI MOI
   Khong thay the code dang nhap va thi
   ========================================== */

(function () {
  "use strict";

  function khoiTaoGiaoDien() {
    // Them lop giao dien hien dai
    document.body.classList.add("training-modern");

    // Them dong vien ban quyen giao dien
    const main = document.querySelector("main");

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

    // Them hieu ung hien thi nhe cho cac khu vuc
    const panels = document.querySelectorAll(
      "#loginPanel, #homePanel, #quizPanel, #resultPanel"
    );

    panels.forEach(function (panel) {
      panel.classList.add("training-panel");
    });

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
