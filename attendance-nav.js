
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  function showOnly(panelId) {
    [
      "loginPanel",
      "homePanel",
      "quizPanel",
      "resultPanel",
      "attendancePanel"
    ].forEach((id) => {
      const panel = $(id);
      if (panel) {
        panel.classList.toggle("hidden", id !== panelId);
      }
    });
  }

  async function openAttendance() {
    const db = window.trainingDb;

    if (!db || !db.auth) {
      alert("Chưa tìm thấy kết nối Supabase hiện tại.");
      return;
    }

    try {
      const { data, error } = await db.auth.getSession();

      if (error) throw error;

      if (!data.session) {
        showOnly("loginPanel");
        alert("Vui lòng đăng nhập trước khi điểm danh.");
        return;
      }

      const panel = $("attendancePanel");
      const content = $("attendanceContent");

      if (!panel || !content) {
        alert("Không tìm thấy vùng hiển thị điểm danh trong index.html.");
        return;
      }

      if (typeof window.attendancePage !== "function") {
        alert("Chưa tải được attendance.js. Hãy kiểm tra Console.");
        return;
      }

      content.innerHTML = window.attendancePage();
      showOnly("attendancePanel");

      if (typeof window.hienThiDiemDanh === "function") {
        await window.hienThiDiemDanh();
      } else {
        throw new Error("Không tìm thấy hàm tải dữ liệu điểm danh.");
      }
    } catch (error) {
      console.error("BBB11 OPEN ATTENDANCE ERROR:", error);
      alert("Không mở được điểm danh: " + error.message);
    }
  }

  function backToHome() {
    const db = window.trainingDb;

    if (!db) return;

    db.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error(error);
        return;
      }

      if (data.session) {
        showOnly("homePanel");
      } else {
        showOnly("loginPanel");
      }
    }).catch((error) => {
      console.error("BBB11 NAVIGATION ERROR:", error);
    });
  }

  function initAttendanceNavigation() {
    const openButton = $("openAttendanceBtn");
    const backButton = $("backFromAttendanceBtn");

    if (openButton) {
      openButton.addEventListener("click", openAttendance);
    }

    if (backButton) {
      backButton.addEventListener("click", backToHome);
    }

    // Khi đăng xuất, không để trang điểm danh còn hiển thị.
    if (window.trainingDb?.auth) {
      window.trainingDb.auth.onAuthStateChange(
        (_event, session) => {
          if (!session) {
            showOnly("loginPanel");
          }
        }
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initAttendanceNavigation
    );
  } else {
    initAttendanceNavigation();
  }
})();
