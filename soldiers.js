
/* ============================================
   QUAN LY CHIEN SI VA TIEU DOI
   Supabase table: public.soldiers
   Khong sua code thi hien co
============================================ */

(() => {
  "use strict";

  const SUPABASE_URL = "https://beyopehrjbcvjnidpama.supabase.co";
  const SUPABASE_KEY =
    "sb_publishable_gsITw3UqXP3IyjG2kd3anA_ITx9anIm";

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  const $ = id => document.getElementById(id);

  let soldiers = [];
  let editingId = null;
  let isAdmin = false;
  let initialized = false;

  const moduleHTML = `
    <section class="soldier-module" id="soldierModule">
      <div class="soldier-header">
        <div>
          <p class="soldier-eyebrow">QUẢN LÝ NHÂN SỰ</p>
          <h2>Danh sách chiến sĩ và tiểu đội</h2>
          <p class="soldier-description">
            Quản lý hồ sơ và theo dõi quân số Đại đội 11.
          </p>
        </div>
        <button type="button" class="soldier-primary"
          id="soldierAddBtn">
          + Thêm chiến sĩ
        </button>
      </div>

      <div class="soldier-stats">
        <div class="soldier-stat">
          <span>Tổng hồ sơ</span>
          <strong id="soldierTotal">0</strong>
        </div>
        <div class="soldier-stat">
          <span>Đang hoạt động</span>
          <strong id="soldierActive">0</strong>
        </div>
        <div class="soldier-stat">
          <span>Số tiểu đội</span>
          <strong id="soldierPlatoons">0</strong>
        </div>
      </div>

      <div class="soldier-form-panel" id="soldierFormPanel" hidden>
        <h3 id="soldierFormTitle">Thêm hồ sơ chiến sĩ</h3>
        <form class="soldier-form" id="soldierForm">
          <div class="soldier-field">
            <label for="soldierCode">Mã số chiến sĩ *</label>
            <input id="soldierCode" maxlength="50"
              required placeholder="Ví dụ: CS001">
          </div>

          <div class="soldier-field">
            <label for="soldierName">Họ và tên *</label>
            <input id="soldierName" maxlength="150"
              required placeholder="Nhập họ và tên">
          </div>

          <div class="soldier-field">
            <label for="soldierRank">Cấp bậc</label>
            <input id="soldierRank" maxlength="100"
              placeholder="Ví dụ: Binh nhất">
          </div>

          <div class="soldier-field">
            <label for="soldierPosition">Chức vụ</label>
            <input id="soldierPosition" maxlength="100"
              placeholder="Ví dụ: Chiến sĩ">
          </div>

          <div class="soldier-field">
            <label for="soldierPlatoon">Tiểu đội</label>
            <select id="soldierPlatoon">
              <option value="">Chưa phân tiểu đội</option>
              <option value="Tiểu đội 1">Tiểu đội 1</option>
              <option value="Tiểu đội 2">Tiểu đội 2</option>
              <option value="Tiểu đội 3">Tiểu đội 3</option>
              <option value="Tiểu đội 4">Tiểu đội 4</option>
              <option value="Tiểu đội 5">Tiểu đội 5</option>
              <option value="Tiểu đội 6">Tiểu đội 6</option>
            </select>
          </div>

          <div class="soldier-field">
            <label for="soldierStatus">Trạng thái</label>
            <select id="soldierStatus">
              <option value="active">Đang hoạt động</option>
              <option value="inactive">Ngừng hoạt động</option>
            </select>
          </div>

          <div class="soldier-field soldier-field-full">
            <label for="soldierNote">Ghi chú</label>
            <textarea id="soldierNote" rows="2" maxlength="1000"
              placeholder="Thông tin bổ sung nếu có"></textarea>
          </div>

          <div class="soldier-form-actions">
            <button type="submit" class="soldier-primary"
              id="soldierSaveBtn">Lưu hồ sơ</button>
            <button type="button" class="soldier-secondary"
              id="soldierCancelBtn">Hủy</button>
          </div>
        </form>
      </div>

      <div class="soldier-message" id="soldierMessage"
        role="status" aria-live="polite"></div>

      <div class="soldier-toolbar">
        <input id="soldierSearch" type="search"
          placeholder="Tìm theo mã số hoặc họ tên..."
          aria-label="Tìm chiến sĩ">
        <select id="soldierFilterPlatoon" aria-label="Lọc tiểu đội">
          <option value="">Tất cả tiểu đội</option>
        </select>
        <select id="soldierFilterStatus" aria-label="Lọc trạng thái">
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="inactive">Ngừng hoạt động</option>
        </select>
      </div>

      <div class="soldier-table-wrap">
        <table class="soldier-table">
          <thead>
            <tr>
              <th>Mã số</th>
              <th>Họ và tên</th>
              <th>Cấp bậc</th>
              <th>Chức vụ</th>
              <th>Tiểu đội</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody id="soldierTableBody">
            <tr><td colspan="7" class="soldier-empty">
              Đang tải dữ liệu...
            </td></tr>
          </tbody>
        </table>
      </div>
    </section>
  `;

  function message(text, error = false) {
    const el = $("soldierMessage");
    if (!el) return;
    el.textContent = text || "";
    el.classList.toggle("error", error);
  }

  function makeCell(value) {
    const td = document.createElement("td");
    td.textContent = value == null ? "" : String(value);
    return td;
  }

  function addOption(select, value, label) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  }

  async function checkRole() {
    const { data: sessionData, error: sessionError } =
      await db.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData.session?.user;

    if (!user) {
      isAdmin = false;
      return false;
    }

    const { data, error } = await db
      .from("app_user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    isAdmin = data?.role === "admin";
    return true;
  }

  async function loadSoldiers() {
    const tbody = $("soldierTableBody");
    if (!tbody) return;

    tbody.replaceChildren();

    const loadingRow = document.createElement("tr");
    const loadingCell = makeCell("Đang tải dữ liệu chiến sĩ...");
    loadingCell.colSpan = 7;
    loadingCell.className = "soldier-empty";
    loadingRow.appendChild(loadingCell);
    tbody.appendChild(loadingRow);

    try {
      const { data, error } = await db
        .from("soldiers")
        .select(
          "id, soldier_code, full_name, rank_name, position_name, platoon, status, note"
        )
        .order("full_name");

      if (error) throw error;

      soldiers = data || [];
      updateStats();
      updatePlatoonFilters();
      renderSoldiers();
      message("");
    } catch (error) {
      tbody.replaceChildren();
      const row = document.createElement("tr");
      const cell = makeCell(
        "Không tải được dữ liệu: " + error.message
      );
      cell.colSpan = 7;
      cell.className = "soldier-empty";
      row.appendChild(cell);
      tbody.appendChild(row);
      message(
        "Kiểm tra đăng nhập, quyền truy cập và bảng soldiers trên Supabase.",
        true
      );
    }
  }

  function updateStats() {
    $("soldierTotal").textContent = String(soldiers.length);
    $("soldierActive").textContent = String(
      soldiers.filter(s => s.status === "active").length
    );
    $("soldierPlatoons").textContent = String(
      new Set(soldiers.map(s => s.platoon).filter(Boolean)).size
    );
  }

  function updatePlatoonFilters() {
    const select = $("soldierFilterPlatoon");
    if (!select) return;

    const previous = select.value;
    select.replaceChildren();
    addOption(select, "", "Tất cả tiểu đội");

    const platoons = [...new Set(
      soldiers.map(s => s.platoon).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "vi"));

    platoons.forEach(p => addOption(select, p, p));

    if (platoons.includes(previous)) select.value = previous;
  }

  function renderSoldiers() {
    const tbody = $("soldierTableBody");
    if (!tbody) return;
    tbody.replaceChildren();

    const term = $("soldierSearch").value.trim().toLocaleLowerCase("vi");
    const platoon = $("soldierFilterPlatoon").value;
    const status = $("soldierFilterStatus").value;

    const filtered = soldiers.filter(s => {
      const matchesTerm = [s.soldier_code, s.full_name]
        .some(v => String(v || "").toLocaleLowerCase("vi").includes(term));

      return matchesTerm &&
        (!platoon || s.platoon === platoon) &&
        (!status || s.status === status);
    });

    if (!filtered.length) {
      const row = document.createElement("tr");
      const cell = makeCell(
        soldiers.length
          ? "Không tìm thấy chiến sĩ phù hợp."
          : "Chưa có hồ sơ chiến sĩ. Hãy thêm hồ sơ đầu tiên."
      );
      cell.colSpan = 7;
      cell.className = "soldier-empty";
      row.appendChild(cell);
      tbody.appendChild(row);
      return;
    }

    filtered.forEach(s => {
      const row = document.createElement("tr");

      row.append(
        makeCell(s.soldier_code),
        makeCell(s.full_name),
        makeCell(s.rank_name),
        makeCell(s.position_name),
        makeCell(s.platoon || "Chưa phân")
      );

      const statusCell = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "soldier-badge" +
        (s.status === "active" ? "" : " inactive");
      badge.textContent =
        s.status === "active" ? "Đang hoạt động" : "Ngừng hoạt động";
      statusCell.appendChild(badge);
      row.appendChild(statusCell);

      const actions = document.createElement("td");
      const actionWrap = document.createElement("div");
      actionWrap.className = "soldier-table-actions";

      if (isAdmin) {
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "soldier-edit";
        edit.textContent = "Sửa";
        edit.addEventListener("click", () => editSoldier(s.id));

        const del = document.createElement("button");
        del.type = "button";
        del.className = "soldier-delete";
        del.textContent = "Xóa";
        del.addEventListener("click", () => deleteSoldier(s.id));

        actionWrap.append(edit, del);
      } else {
        actionWrap.textContent = "Chỉ xem";
      }

      actions.appendChild(actionWrap);
      row.appendChild(actions);
      tbody.appendChild(row);
    });
  }

  function resetForm() {
    editingId = null;
    $("soldierForm").reset();
    $("soldierFormTitle").textContent = "Thêm hồ sơ chiến sĩ";
    $("soldierSaveBtn").textContent = "Lưu hồ sơ";
    $("soldierFormPanel").hidden = true;
  }

  function openNewForm() {
    if (!isAdmin) {
      message("Tài khoản của bạn không có quyền thêm hồ sơ.", true);
      return;
    }

    resetForm();
    $("soldierFormPanel").hidden = false;
    $("soldierCode").focus();
  }

  function editSoldier(id) {
    if (!isAdmin) return;

    const s = soldiers.find(item => item.id === id);
    if (!s) return;

    editingId = id;
    $("soldierCode").value = s.soldier_code || "";
    $("soldierName").value = s.full_name || "";
    $("soldierRank").value = s.rank_name || "";
    $("soldierPosition").value = s.position_name || "";
    $("soldierPlatoon").value = s.platoon || "";
    $("soldierStatus").value = s.status || "active";
    $("soldierNote").value = s.note || "";

    $("soldierFormTitle").textContent = "Chỉnh sửa hồ sơ chiến sĩ";
    $("soldierSaveBtn").textContent = "Cập nhật hồ sơ";
    $("soldierFormPanel").hidden = false;
    $("soldierFormPanel").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  async function saveSoldier(event) {
    event.preventDefault();
    if (!isAdmin) {
      message("Bạn không có quyền quản lý hồ sơ.", true);
      return;
    }

    const payload = {
      soldier_code: $("soldierCode").value.trim(),
      full_name: $("soldierName").value.trim(),
      rank_name: $("soldierRank").value.trim(),
      position_name: $("soldierPosition").value.trim(),
      platoon: $("soldierPlatoon").value,
      status: $("soldierStatus").value,
      note: $("soldierNote").value.trim(),
      updated_at: new Date().toISOString()
    };

    if (!payload.soldier_code || !payload.full_name) {
      message("Vui lòng nhập mã số và họ tên chiến sĩ.", true);
      return;
    }

    const saveBtn = $("soldierSaveBtn");
    saveBtn.disabled = true;

    try {
      let result;

      if (editingId !== null) {
        result = await db
          .from("soldiers")
          .update(payload)
          .eq("id", editingId);
      } else {
        result = await db
          .from("soldiers")
          .insert(payload);
      }

      if (result.error) throw result.error;

      resetForm();
      await loadSoldiers();
      message(
        editingId === null
          ? "Đã lưu hồ sơ chiến sĩ."
          : "Đã cập nhật hồ sơ chiến sĩ."
      );
    } catch (error) {
      message(
        "Không lưu được hồ sơ: " + error.message,
        true
      );
    } finally {
      saveBtn.disabled = false;
    }
  }

  async function deleteSoldier(id) {
    if (!isAdmin) return;

    const s = soldiers.find(item => item.id === id);
    if (!s) return;

    const confirmed = window.confirm(
      "Bạn có chắc muốn xóa hồ sơ " +
      s.full_name + " (" + s.soldier_code + ")?"
    );

    if (!confirmed) return;

    try {
      const { error } = await db
        .from("soldiers")
        .delete()
        .eq("id", id);

      if (error) throw error;

      await loadSoldiers();
      message("Đã xóa hồ sơ chiến sĩ.");
    } catch (error) {
      message("Không xóa được hồ sơ: " + error.message, true);
    }
  }

  async function initialize() {
    if (initialized) return;

    const home = $("homePanel");
    if (!home) return;

    initialized = true;

    const section = document.createElement("div");
    section.innerHTML = moduleHTML;
    const module = section.firstElementChild;

    // Đặt phân hệ sau khu vực danh sách đề thi
    const examList = $("examList");
    const note = home.querySelector(".dashboard-note");

    if (note) {
      note.insertAdjacentElement("beforebegin", module);
    } else if (examList) {
      examList.insertAdjacentElement("afterend", module);
    } else {
      home.appendChild(module);
    }

    $("soldierAddBtn").addEventListener("click", openNewForm);
    $("soldierCancelBtn").addEventListener("click", resetForm);
    $("soldierForm").addEventListener("submit", saveSoldier);
    $("soldierSearch").addEventListener("input", renderSoldiers);
    $("soldierFilterPlatoon").addEventListener("change", renderSoldiers);
    $("soldierFilterStatus").addEventListener("change", renderSoldiers);

    try {
      const hasSession = await checkRole();

      if (!hasSession) {
        message("Vui lòng đăng nhập để xem dữ liệu chiến sĩ.", true);
        return;
      }

      if (!isAdmin) {
        $("soldierAddBtn").hidden = true;
        message("Chế độ chỉ xem. Liên hệ quản trị viên để chỉnh sửa.");
      }

      await loadSoldiers();
    } catch (error) {
      message("Không kiểm tra được quyền truy cập: " + error.message, true);
    }
  }

  function start() {
    initialize();

    // Hiển thị dữ liệu khi người dùng đăng nhập hoặc đăng xuất
    db.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        setTimeout(() => {
          checkRole()
            .then(() => {
              if ($("soldierAddBtn")) {
                $("soldierAddBtn").hidden = !isAdmin;
              }
              return loadSoldiers();
            })
            .catch(error => message(error.message, true));
        }, 0);
      }

      if (event === "SIGNED_OUT") {
        soldiers = [];
        isAdmin = false;
        if ($("soldierTableBody")) renderSoldiers();
        if ($("soldierAddBtn")) $("soldierAddBtn").hidden = true;
        message("Đã đăng xuất. Đăng nhập lại để xem dữ liệu.");
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();

