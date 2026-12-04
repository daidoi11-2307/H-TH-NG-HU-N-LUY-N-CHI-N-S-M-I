
(() => {
  "use strict";

  // ==========================================
  // CẤU HÌNH SUPABASE
  // ==========================================
  const SUPABASE_TABLE_SOLDIERS = "soldiers";
  const SUPABASE_TABLE_ATTENDANCE = "attendance_records";

  const $ = (id) => document.getElementById(id);

  const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  const getClient = () => {
    const candidates = [
      window.trainingDb,
      window.supabaseClient,
      window.sb,
      window.supabase
    ];

    return candidates.find(
      (client) => client && typeof client.from === "function"
    ) || null;
  };

  const today = () => {
    const date = new Date();
    return new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
  };

  const normalize = (value) => String(value ?? "").trim();

  const getField = (object, fields, fallback = "") => {
    for (const field of fields) {
      if (
        object[field] !== undefined &&
        object[field] !== null &&
        object[field] !== ""
      ) {
        return object[field];
      }
    }

    return fallback;
  };

  // ==========================================
  // 6 TRẠNG THÁI ĐIỂM DANH
  // ==========================================
  const VALID_STATUSES = [
    "present",
    "absent",
    "late",
    "leave",
    "sick",
    "duty"
  ];

  const STATUS_LABELS = {
    present: "Có mặt",
    absent: "Vắng mặt",
    late: "Đi muộn",
    leave: "Nghỉ phép",
    sick: "Ốm trại",
    duty: "Công tác"
  };

  let soldiers = [];
  let attendance = {};
  let currentDate = today();
  let initialized = false;
  let loading = false;

  // ==========================================
  // GIAO DIỆN ĐIỂM DANH
  // ==========================================
  window.attendancePage = function () {
    return `
      <section class="att-app">

        <header class="att-header">
          <div class="att-heading">
            <span class="att-eyebrow">
              TIỂU ĐOÀN 3 • ĐẠI ĐỘI 11
            </span>

            <h1>QUẢN LÝ ĐIỂM DANH</h1>

            <p>
              Theo dõi quân số và tình hình tham gia huấn luyện
            </p>
          </div>

          <div class="att-emblem">★</div>
        </header>

        <div class="att-toolbar">

          <label>
            <span>Ngày điểm danh</span>
            <input
              id="attDate"
              type="date"
              value="${currentDate}"
              onchange="attChangeDate(this.value)"
            >
          </label>

          <label>
            <span>Đại đội</span>
            <select id="attCompany" onchange="attRender()">
              <option value="">Tất cả đại đội</option>
              <option value="Đại đội 11">Đại đội 11</option>
            </select>
          </label>

          <label>
            <span>Trung đội</span>
            <select id="attPlatoon" onchange="attRender()">
              <option value="">Tất cả trung đội</option>
              ${["7", "8", "9", "HL", "Co60"].map(n => `
                <option value="Trung đội ${n}">
                  Trung đội ${n}
                </option>
              `).join("")}
            </select>
          </label>

          <label>
            <span>Tiểu đội</span>
            <select id="attSquad" onchange="attRender()">
              <option value="">Tất cả tiểu đội</option>
              ${Array.from({ length: 20 }, (_, i) => `
                <option value="Tiểu đội ${i + 1}">
                  Tiểu đội ${i + 1}
                </option>
              `).join("")}
            </select>
          </label>

          <label class="att-search">
            <span>Tìm chiến sĩ</span>
            <input
              id="attSearch"
              type="search"
              placeholder="Nhập họ tên hoặc mã số..."
              oninput="attRender()"
            >
          </label>

        </div>

        <!-- THỐNG KÊ QUÂN SỐ -->
        <div class="att-stats">

          <article class="att-stat">
            <span>Tổng quân số</span>
            <strong id="attTotal">0</strong>
          </article>

          <article class="att-stat present">
            <span>Có mặt</span>
            <strong id="attPresent">0</strong>
          </article>

          <article class="att-stat absent">
            <span>Vắng mặt</span>
            <strong id="attAbsent">0</strong>
          </article>

          <article class="att-stat late">
            <span>Đi muộn</span>
            <strong id="attLate">0</strong>
          </article>

          <article class="att-stat leave">
            <span>Nghỉ phép</span>
            <strong id="attLeave">0</strong>
          </article>

          <article class="att-stat sick">
            <span>Ốm trại</span>
            <strong id="attSick">0</strong>
          </article>

          <article class="att-stat duty">
            <span>Công tác</span>
            <strong id="attDuty">0</strong>
          </article>

        </div>

        <!-- DANH SÁCH CHIẾN SĨ -->
        <div class="att-panel">

          <div class="att-panel-heading">
            <div>
              <h2>Danh sách chiến sĩ</h2>
              <p id="attSubheading">Đang tải dữ liệu...</p>
            </div>

            <button
              class="att-btn att-btn-secondary"
              onclick="hienThiDiemDanh()"
            >
              ↻ Tải lại
            </button>
          </div>

          <div
            id="attMessage"
            class="att-message"
            role="status"
          >
            Đang kết nối dữ liệu...
          </div>

          <div class="att-table-wrap">
            <table class="att-table">

              <thead>
                <tr>
                  <th>STT</th>
                  <th>Chiến sĩ</th>
                  <th>Mã số</th>
                  <th>Đơn vị</th>
                  <th>Trạng thái</th>
                  <th>Ghi chú</th>
                </tr>
              </thead>

              <tbody id="attRows">
                <tr>
                  <td colspan="6">Đang tải...</td>
                </tr>
              </tbody>

            </table>
          </div>

          <div class="att-actions">

            <button
              class="att-btn att-btn-secondary"
              onclick="attMarkAll('present')"
            >
              ✓ Đánh dấu tất cả có mặt
            </button>

            <button
              class="att-btn att-btn-primary"
              id="attSaveButton"
              onclick="attSave()"
            >
              Lưu điểm danh
            </button>

          </div>
        </div>

      </section>
    `;
  };

  // ==========================================
  // THÔNG BÁO
  // ==========================================
  function message(text, type = "info") {
    const element = $("attMessage");
    if (!element) return;

    element.textContent = text;
    element.className = `att-message ${type}`;
  }

  // ==========================================
  // TẢI DANH SÁCH CHIẾN SĨ
  // ==========================================
  async function loadSoldiers() {
    const client = getClient();

    if (!client) {
      throw new Error(
        "Không tìm thấy Supabase client. Hãy kiểm tra file kết nối Supabase."
      );
    }

    const { data, error } = await client
      .from(SUPABASE_TABLE_SOLDIERS)
      .select("*")
      .limit(5000);

    if (error) throw error;

    soldiers = (data || []).map((row, index) => {
      const id = getField(row, [
        "id",
        "soldier_id",
        "ma_so",
        "code",
        "soldier_code",
        "member_id"
      ]);

      return {
        id: String(id ?? ""),

        name: String(getField(row, [
          "full_name",
          "soldier_name",
          "ho_ten",
          "hoten",
          "name",
          "hoTen"
        ], `Chiến sĩ ${index + 1}`)),

        code: String(getField(row, [
          "soldier_code",
          "ma_so",
          "code",
          "military_id",
          "username"
        ], id ?? "")),

        company: String(getField(row, [
          "company_name",
          "company"
        ], "Đại đội 11")),

        platoon: String(getField(row, [
          "platoon_name",
          "platoon"
        ], "Trung đội 1")),

        squad: String(getField(row, [
          "squad_name",
          "squad",
          "tieu_doi"
        ], "Tiểu đội 1"))
      };
    }).filter((soldier) => soldier.id !== "");
  }

  // ==========================================
  // TẢI ĐIỂM DANH THEO NGÀY
  // ==========================================
  async function loadAttendance() {
    const client = getClient();

    if (!client) {
      throw new Error("Chưa kết nối được Supabase.");
    }

    const { data, error } = await client
      .from(SUPABASE_TABLE_ATTENDANCE)
      .select("*")
      .eq("attendance_date", currentDate)
      .limit(10000);

    if (error) throw error;

    attendance = {};

    (data || []).forEach((row) => {
      const status = VALID_STATUSES.includes(row.attendance_status)
        ? row.attendance_status
        : "present";

      attendance[String(row.soldier_id)] = {
        status,
        note: row.note || ""
      };
    });
  }

  // ==========================================
  // KHỞI TẠO / TẢI LẠI
  // ==========================================
  window.hienThiDiemDanh = async function () {
    if (loading) return;

    loading = true;
    initialized = false;

    message("Đang tải danh sách chiến sĩ...", "info");

    try {
      await loadSoldiers();
      await loadAttendance();

      initialized = true;
      render();

      message(
        `Đã tải ${soldiers.length} chiến sĩ.`,
        "success"
      );

    } catch (error) {
      console.error("BBB11 ATTENDANCE ERROR:", error);

      message(
        "Không tải được dữ liệu: " +
        (error.message || "Lỗi không xác định"),
        "error"
      );

    } finally {
      loading = false;
    }
  };

  // ==========================================
  // ĐỔI NGÀY ĐIỂM DANH
  // ==========================================
  window.attChangeDate = async function (value) {
    if (!value) return;

    currentDate = value;
    attendance = {};

    await window.hienThiDiemDanh();
  };

  // ==========================================
  // LỌC DANH SÁCH
  // ==========================================
  function filteredSoldiers() {
    const company = $("attCompany")?.value || "";
    const platoon = $("attPlatoon")?.value || "";
    const squad = $("attSquad")?.value || "";
    const search = normalize(
      $("attSearch")?.value
    ).toLowerCase();

    return soldiers.filter((soldier) => {
      const matchesCompany =
        !company || soldier.company === company;

      const matchesPlatoon =
        !platoon || soldier.platoon === platoon;

      const matchesSquad =
        !squad || soldier.squad === squad;

      const matchesSearch =
        !search ||
        soldier.name.toLowerCase().includes(search) ||
        soldier.code.toLowerCase().includes(search);

      return matchesCompany &&
        matchesPlatoon &&
        matchesSquad &&
        matchesSearch;
    });
  }

  // ==========================================
  // HIỂN THỊ VÀ THỐNG KÊ
  // ==========================================
  function render() {
    const rows = $("attRows");
    if (!rows) return;

    const list = filteredSoldiers();

    const countIds = [
      "attTotal",
      "attPresent",
      "attAbsent",
      "attLate",
      "attLeave",
      "attSick",
      "attDuty"
    ];

    if (!countIds.every((id) => $(id))) return;

    $("attTotal").textContent = list.length;

    $("attSubheading").textContent =
      `Ngày ${currentDate} • ${list.length} chiến sĩ`;

    const counts = {
      present: 0,
      absent: 0,
      late: 0,
      leave: 0,
      sick: 0,
      duty: 0
    };

    list.forEach((soldier) => {
      const status =
        attendance[soldier.id]?.status || "present";

      if (counts[status] !== undefined) {
        counts[status]++;
      }
    });

    $("attPresent").textContent = counts.present;
    $("attAbsent").textContent = counts.absent;
    $("attLate").textContent = counts.late;
    $("attLeave").textContent = counts.leave;
    $("attSick").textContent = counts.sick;
    $("attDuty").textContent = counts.duty;

    if (!list.length) {
      rows.innerHTML = `
        <tr>
          <td colspan="6">
            Chưa có chiến sĩ phù hợp.
            Hãy kiểm tra bảng soldiers và bộ lọc.
          </td>
        </tr>
      `;
      return;
    }

    rows.innerHTML = list.map((soldier, index) => {
      const record = attendance[soldier.id] || {
        status: "present",
        note: ""
      };

      return `
        <tr data-soldier="${escapeHTML(soldier.id)}">

          <td>${index + 1}</td>

          <td>
            <strong>${escapeHTML(soldier.name)}</strong>
          </td>

          <td>${escapeHTML(soldier.code)}</td>

          <td>
            ${escapeHTML(soldier.platoon)}
            <small class="att-unit">
              ${escapeHTML(soldier.squad)}
            </small>
          </td>

          <td>
            <select
              class="att-status"
              aria-label="Trạng thái chiến sĩ"
              onchange="attSetStatus('${escapeHTML(soldier.id)}', this.value)"
            >
              ${VALID_STATUSES.map((status) => `
                <option
                  value="${status}"
                  ${record.status === status ? "selected" : ""}
                >
                  ${STATUS_LABELS[status]}
                </option>
              `).join("")}
            </select>
          </td>

          <td>
            <input
              class="att-note"
              value="${escapeHTML(record.note)}"
              maxlength="300"
              placeholder="Ghi chú..."
              onchange="attSetNote('${escapeHTML(soldier.id)}', this.value)"
            >
          </td>

        </tr>
      `;
    }).join("");
  }

  window.attRender = function () {
    if (initialized) render();
  };

  // ==========================================
  // CẬP NHẬT TRẠNG THÁI
  // ==========================================
  window.attSetStatus = function (id, status) {
    if (!VALID_STATUSES.includes(status)) {
      console.error(
        "Trạng thái điểm danh không hợp lệ:",
        status
      );

      message(
        "Trạng thái điểm danh không hợp lệ!",
        "error"
      );

      return;
    }

    const key = String(id);

    attendance[key] = {
      ...(attendance[key] || {}),
      status,
      note: attendance[key]?.note || ""
    };

    render();
  };

  // ==========================================
  // CẬP NHẬT GHI CHÚ
  // ==========================================
  window.attSetNote = function (id, note) {
    const key = String(id);

    attendance[key] = {
      status: attendance[key]?.status || "present",
      note: String(note ?? "").slice(0, 300)
    };
  };

  // ==========================================
  // ĐÁNH DẤU TẤT CẢ
  // ==========================================
  window.attMarkAll = function (status) {
    if (!VALID_STATUSES.includes(status)) return;

    filteredSoldiers().forEach((soldier) => {
      attendance[soldier.id] = {
        ...(attendance[soldier.id] || {}),
        status,
        note: attendance[soldier.id]?.note || ""
      };
    });

    render();

    message(
      `Đã đánh dấu ${filteredSoldiers().length} chiến sĩ: ${STATUS_LABELS[status]}. Nhấn "Lưu điểm danh" để lưu.`,
      "info"
    );
  };

  // ==========================================
  // LƯU ĐIỂM DANH LÊN SUPABASE
  // ==========================================
  window.attSave = async function () {
    const client = getClient();

    if (!client) {
      message("Chưa kết nối được Supabase.", "error");
      return;
    }

    if (loading) {
      message("Đang tải dữ liệu, vui lòng đợi.", "info");
      return;
    }

    const list = filteredSoldiers();

    if (!list.length) {
      message("Không có chiến sĩ để lưu.", "error");
      return;
    }

    const button = $("attSaveButton");

    if (button) {
      button.disabled = true;
      button.textContent = "Đang lưu...";
    }

    try {
      const payload = list.map((soldier) => {
        const record = attendance[soldier.id] || {
          status: "present",
          note: ""
        };

        const status = record.status || "present";

        if (!VALID_STATUSES.includes(status)) {
          throw new Error(
            `Trạng thái không hợp lệ của chiến sĩ ${soldier.name}: ${status}`
          );
        }

        const soldierId = Number(soldier.id);

        if (
          !Number.isSafeInteger(soldierId) ||
          soldierId <= 0
        ) {
          throw new Error(
            `Mã chiến sĩ không hợp lệ: ${soldier.id}`
          );
        }

        return {
          soldier_id: soldierId,
          attendance_date: currentDate,
          attendance_status: status,
          note: record.note || "",
          updated_at: new Date().toISOString()
        };
      });

      const { error } = await client
        .from(SUPABASE_TABLE_ATTENDANCE)
        .upsert(payload, {
          onConflict: "soldier_id,attendance_date"
        });

      if (error) throw error;

      message(
        `Đã lưu điểm danh ${payload.length} chiến sĩ ngày ${currentDate}.`,
        "success"
      );

    } catch (error) {
      console.error(
        "BBB11 ATTENDANCE SAVE ERROR:",
        error
      );

      message(
        "Lưu thất bại: " +
        (error.message || "Lỗi không xác định"),
        "error"
      );

    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "Lưu điểm danh";
      }
    }
  };

})();

