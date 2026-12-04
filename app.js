const sampleLessons = [
  { id: 1, area: "Chính trị", title: "Truyền thống Quân đội nhân dân Việt Nam", desc: "Bài học mẫu về truyền thống, trách nhiệm và niềm tự hào của quân nhân.", duration: "25 phút" },
  { id: 2, area: "Điều lệnh", title: "Nền nếp chính quy và tác phong quân nhân", desc: "Khái quát các yêu cầu về lễ tiết, tác phong và chấp hành quy định đơn vị.", duration: "20 phút" },
  { id: 3, area: "Thể lực", title: "Rèn luyện thể lực và an toàn tập luyện", desc: "Nguyên tắc khởi động, rèn luyện phù hợp và báo cáo khi có dấu hiệu bất thường.", duration: "15 phút" },
  { id: 4, area: "An toàn", title: "An toàn trong học tập và huấn luyện", desc: "Nhận biết nguy cơ, tuân thủ hướng dẫn và báo cáo tình huống mất an toàn.", duration: "15 phút" },
  { id: 5, area: "Hậu cần", title: "Giữ gìn quân trang và vệ sinh cá nhân", desc: "Nội dung mẫu về quản lý đồ dùng, vệ sinh cá nhân và nơi ở.", duration: "15 phút" }
];

const sampleQuestions = [
  { q: "Khi chưa rõ một quy định của đơn vị, chiến sĩ nên làm gì?", options: ["Tự suy đoán và thực hiện", "Hỏi cán bộ có trách nhiệm để được hướng dẫn", "Bỏ qua quy định", "Làm theo người khác mà không xác minh"], correct: 1, explain: "Cần xác minh với cán bộ có trách nhiệm để thực hiện đúng quy định." },
  { q: "Khi phát hiện nguy cơ mất an toàn trong buổi huấn luyện, cách xử lý phù hợp là gì?", options: ["Tiếp tục như bình thường", "Tự ý thay đổi toàn bộ kế hoạch", "Báo ngay cho cán bộ phụ trách và thực hiện hướng dẫn", "Không cần thông báo"], correct: 2, explain: "Báo cáo kịp thời và tuân thủ hướng dẫn an toàn." },
  { q: "Tài liệu huấn luyện chính thức đưa lên hệ thống cần được xử lý thế nào?", options: ["Đăng công khai mọi tài liệu", "Đăng sau khi được kiểm tra, phê duyệt và phân quyền phù hợp", "Chia sẻ tài khoản cho nhau", "Bỏ qua nguồn tài liệu"], correct: 1, explain: "Chỉ đưa nội dung đã được phê duyệt và được phép phổ biến lên hệ thống." },
  { q: "Mục đích của việc ôn tập sau bài học là gì?", options: ["Chỉ để tăng số lần đăng nhập", "Xác định nội dung đã nắm và phần cần học lại", "Thay thế mọi hình thức thực hành", "Không có mục đích cụ thể"], correct: 1, explain: "Ôn tập giúp tự đánh giá mức độ tiếp thu và củng cố kiến thức." },
  { q: "Khi được giao bài kiểm tra trên hệ thống, người học nên làm gì?", options: ["Đọc hướng dẫn, hoàn thành trung thực và nộp bài", "Nhờ người khác làm thay", "Chia sẻ tài khoản để thi hộ", "Bỏ qua thời hạn"], correct: 0, explain: "Thực hiện đúng hướng dẫn, trung thực và đúng thời hạn." }
];

const program = [
  { phase: "Giai đoạn làm quen", title: "Nền nếp, nội vụ và quy định an toàn", detail: "Lịch và thời lượng do cán bộ nhập theo kế hoạch được phê duyệt." },
  { phase: "Giai đoạn cơ bản", title: "Giáo dục chính trị, điều lệnh, thể lực", detail: "Kết hợp học tài liệu, ôn tập và huấn luyện trực tiếp." },
  { phase: "Giai đoạn củng cố", title: "Ôn tập, kiểm tra và tổng hợp kết quả", detail: "Phân biệt kết quả trực tuyến với các nội dung kiểm tra thực hành." }
];

const state = { name: "", role: "soldier", page: "overview", answers: {}, submitted: false };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

$("loginBtn").addEventListener("click", () => {
  const name = $("displayName").value.trim();
  if (!name) { $("displayName").focus(); alert("Vui lòng nhập tên hiển thị."); return; }
  state.name = name;
  state.role = $("roleSelect").value;
  $("loginView").classList.add("hidden");
  $("appView").classList.remove("hidden");
  $("logoutBtn").classList.remove("hidden");
  document.querySelectorAll(".staff-only").forEach(el => el.classList.toggle("hidden", state.role === "soldier"));
  $("rolePill").textContent = state.role === "soldier" ? "CHIẾN SĨ" : state.role === "instructor" ? "CÁN BỘ HUẤN LUYỆN" : "QUẢN TRỊ";
  $("welcomeSubtitle").textContent = `Xin chào ${state.name}. Đây là dữ liệu minh họa của bản thử nghiệm.`;
  renderPage("overview");
});
$("logoutBtn").addEventListener("click", () => {
  state.name = ""; state.page = "overview"; state.answers = {}; state.submitted = false;
  $("appView").classList.add("hidden"); $("loginView").classList.remove("hidden"); $("logoutBtn").classList.add("hidden");
});
document.querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => renderPage(btn.dataset.page)));

function renderPage(page) {
  state.page = page;
  document.querySelectorAll(".tab").forEach(btn => btn.classList.toggle("active", btn.dataset.page === page));
  const titles = { overview: "Tổng quan huấn luyện", program: "Chương trình huấn luyện", lessons: "Thư viện bài học", exam: "Thi thử trực tuyến", results: "Kết quả học tập", manage: "Quản lý huấn luyện" };
  $("welcomeTitle").textContent = titles[page] || titles.overview;
  const content = $("pageContent");
  if (page === "overview") content.innerHTML = overviewPage();
  else if (page === "program") content.innerHTML = programPage();
  else if (page === "lessons") content.innerHTML = lessonsPage();
  else if (page === "exam") content.innerHTML = examPage();
  else if (page === "results") content.innerHTML = resultsPage();
  else if (page === "manage") content.innerHTML = managePage();
  bindPageActions();
}
function overviewPage() {
  const score = state.submitted ? `${Math.round(sampleQuestions.reduce((n,q,i)=>n+(Number(state.answers[i])===q.correct?1:0),0)/sampleQuestions.length*100)}%` : "—";
  return `<div class="grid">
    <div class="card"><p class="muted">Chuyên đề mẫu</p><div class="stat">05</div><p class="muted">Có thể bổ sung theo kế hoạch chính thức.</p></div>
    <div class="card"><p class="muted">Bài học mẫu</p><div class="stat">${sampleLessons.length}</div><p class="muted">Nội dung minh họa để kiểm thử giao diện.</p></div>
    <div class="card"><p class="muted">Kết quả thi thử</p><div class="stat">${score}</div><p class="muted">Chỉ tính trên thiết bị hiện tại trong bản mẫu.</p></div>
  </div>
  <div class="section-head"><div><p class="eyebrow">BẮT ĐẦU TỪ ĐÂU?</p><h2>Nhiệm vụ học tập</h2></div></div>
  <div class="list">
    ${item("01","Xem chương trình","Nắm các giai đoạn và nội dung dự kiến.","MỞ CHƯƠNG TRÌNH","program")}
    ${item("02","Học bài mẫu","Đọc mục tiêu và nội dung từng bài học.","MỞ THƯ VIỆN","lessons")}
    ${item("03","Làm bài thi thử","Luyện tập kiến thức cơ bản, xem phản hồi sau khi nộp.","LÀM THI THỬ","exam")}
  </div>`;
}
function item(icon,title,desc,tag,page) { return `<div class="list-item"><div class="list-icon">${icon}</div><div class="list-body"><h3>${title}</h3><p>${desc}</p><span class="tag">${tag}</span></div><button class="btn btn-primary" data-goto="${page}">Mở</button></div>`; }
function programPage() {
  return `<p class="muted">Khung minh họa. Cán bộ cần cập nhật thời gian, nội dung và phân công theo kế hoạch huấn luyện được phê duyệt.</p><div class="list">${program.map((p,i)=>`<div class="list-item"><div class="list-icon">${i+1}</div><div class="list-body"><span class="tag">${p.phase}</span><h3 style="margin-top:8px">${p.title}</h3><p>${p.detail}</p></div></div>`).join("")}</div>`;
}
function lessonsPage() {
  return `<div class="list">${sampleLessons.map(l=>`<article class="list-item"><div class="list-icon">📘</div><div class="list-body"><span class="tag">${l.area} · ${l.duration}</span><h3 style="margin-top:8px">${l.title}</h3><p>${l.desc}</p><p><strong>Mục tiêu:</strong> Nắm kiến thức nền tảng, biết nội dung cần hỏi cán bộ khi chưa rõ.</p></div></article>`).join("")}</div>`;
}
function examPage() {
  if (state.submitted) {
    const correct = sampleQuestions.reduce((n,q,i)=>n+(Number(state.answers[i])===q.correct?1:0),0);
    return `<div class="card"><p class="eyebrow">ĐÃ HOÀN THÀNH BÀI THI THỬ</p><h2>Kết quả: ${correct}/${sampleQuestions.length} câu đúng</h2><div class="stat">${Math.round(correct/sampleQuestions.length*100)}%</div><p class="muted">Kết quả này chỉ dùng thử giao diện; chưa được lưu lên máy chủ.</p><button id="retryExam" class="btn btn-primary">Làm lại bài thi</button></div>
    <div class="section-head"><h2>Đáp án và giải thích</h2></div><div class="list">${sampleQuestions.map((q,i)=>`<div class="list-item"><div class="list-icon">${Number(state.answers[i])===q.correct?"✓":"!"}</div><div class="list-body"><h3>Câu ${i+1}: ${q.q}</h3><p>Đáp án: ${q.options[q.correct]}</p><p>${q.explain}</p></div></div>`).join("")}</div>`;
  }
  return `<div class="question"><p class="eyebrow">BÀI THI THỬ · ${sampleQuestions.length} CÂU</p><h2>Kiến thức nền tảng và an toàn</h2><p class="muted">Chọn một phương án cho mỗi câu. Đây là bộ câu hỏi minh họa, không thay thế đề kiểm tra chính thức.</p>
  ${sampleQuestions.map((q,i)=>`<div style="margin-top:24px"><h3>Câu ${i+1}. ${q.q}</h3>${q.options.map((o,j)=>`<label class="choice"><input type="radio" name="q${i}" value="${j}" ${String(state.answers[i])===String(j)?"checked":""}><span>${String.fromCharCode(65+j)}. ${o}</span></label>`).join("")}</div>`).join("")}
  <button id="submitExam" class="btn btn-primary full">Nộp bài và xem kết quả</button></div>`;
}
function resultsPage() {
  if (!state.submitted) return `<div class="card"><h2>Chưa có kết quả thi thử</h2><p class="muted">Sau khi hoàn thành bài thi thử, kết quả sẽ xuất hiện tại đây trong phiên trình duyệt hiện tại.</p><button class="btn btn-primary" data-goto="exam">Làm bài thi thử</button></div>`;
  const correct = sampleQuestions.reduce((n,q,i)=>n+(Number(state.answers[i])===q.correct?1:0),0);
  return `<div class="grid"><div class="card"><p class="muted">Điểm thi thử</p><div class="stat">${Math.round(correct/sampleQuestions.length*100)}</div><p class="muted">Thang điểm 100</p></div><div class="card"><p class="muted">Số câu đúng</p><div class="stat">${correct}/${sampleQuestions.length}</div></div><div class="card"><p class="muted">Trạng thái</p><div class="stat" style="font-size:22px">${correct/sampleQuestions.length>=.8?"Tốt":"Cần ôn tập"}</div></div></div><p class="notice">Bản mẫu chưa lưu kết quả vào cơ sở dữ liệu và chưa dùng để xếp loại chính thức.</p>`;
}
function managePage() {
  return `<div class="notice">Đây là màn hình mô phỏng cho cán bộ. Chức năng quản trị thật cần đăng nhập xác thực, kiểm tra quyền phía máy chủ và lưu dữ liệu trên cơ sở dữ liệu.</div>
  <div class="section-head"><div><p class="eyebrow">QUẢN LÝ NỘI DUNG</p><h2>Danh mục mẫu</h2></div></div>
  <div class="table-wrap"><table><thead><tr><th>Nhóm</th><th>Số lượng mẫu</th><th>Trạng thái</th></tr></thead><tbody><tr><td>Chương trình</td><td>${program.length}</td><td>Minh họa</td></tr><tr><td>Bài học</td><td>${sampleLessons.length}</td><td>Minh họa</td></tr><tr><td>Câu hỏi thi thử</td><td>${sampleQuestions.length}</td><td>Minh họa</td></tr></tbody></table></div>
  <div class="section-head"><h2>Việc cần hoàn thiện</h2></div><div class="list">${item("1","Kết nối Supabase","Đăng nhập thật, cơ sở dữ liệu và phân quyền.","KẾ HOẠCH","overview")}${item("2","Quản lý đề thi","Tạo, sửa, duyệt câu hỏi và kỳ thi.","KẾ HOẠCH","overview")}${item("3","Báo cáo","Tổng hợp kết quả theo tiểu đội và môn học.","KẾ HOẠCH","overview")}</div>`;
}
function bindPageActions() {
  document.querySelectorAll("[data-goto]").forEach(btn => btn.addEventListener("click", () => renderPage(btn.dataset.goto)));
  document.querySelectorAll('input[type="radio"][name^="q"]').forEach(input => input.addEventListener("change", e => { const i = Number(e.target.name.slice(1)); state.answers[i] = Number(e.target.value); }));
  const submit = $("submitExam");
  if (submit) submit.addEventListener("click", () => {
    const missing = sampleQuestions.findIndex((_,i)=>state.answers[i]===undefined);
    if (missing !== -1) { alert(`Vui lòng trả lời câu ${missing+1} trước khi nộp bài.`); return; }
    state.submitted = true; renderPage("exam");
  });
  const retry = $("retryExam");
  if (retry) retry.addEventListener("click", () => { state.answers = {}; state.submitted = false; renderPage("exam"); });
}
