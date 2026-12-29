// =====================================================================
// GÓI NỘI DUNG SONG NGỮ – TOÁN 10 (KNTT, TẬP 2) – BÀI 22: BA ĐƯỜNG CONIC
// Chương VII. Phương pháp toạ độ trong mặt phẳng – SGK trang 48–57
// Mọi chuỗi có dạng { vi, en }. LaTeX viết bằng String.raw. Xuống dòng thật = tách bước.
// File TypeScript lưu đuôi .txt: chép nguyên văn vào src/data/lessonData.ts
// =====================================================================

export type Bi = { vi: string; en: string };
const r = String.raw;
const T = (vi: string, en: string): Bi => ({ vi, en });
const S = (s: string): Bi => T(s, s);
export type Level = 'basic' | 'standard' | 'advanced';
export type Curve = { expr: string; from: number; to: number; openFrom?: boolean; openTo?: boolean; label?: string };
export type PlotPoint = { x: number; y: number; label?: string };
export type Plot = { title: Bi; xRange: [number, number]; yRange: [number, number]; curves: Curve[]; points?: PlotPoint[] };

export const LESSON_META = {
  id: 'toan10-bai22-ba-duong-conic',
  title: T('Bài 22: Ba đường conic', 'Lesson 22: The Three Conic Sections'),
  chapter: T('Chương VII. Phương pháp toạ độ trong mặt phẳng', 'Chapter VII. Coordinate Method in the Plane'),
  book: T('Toán 10 (tập hai) – Kết nối tri thức với cuộc sống · Trang 48–57', 'Grade 10 Mathematics (Volume 2) – Knowledge Connects with Life · Pages 48–57'),
  pageRange: [48, 57] as [number, number],
  terms: [T('Conic, elip, hypebol, parabol', 'Conic, ellipse, hyperbola, parabola'), T('Tiêu điểm, tiêu cự', 'Focus, focal distance'), T('Phương trình chính tắc', 'Standard equation'), T('Đường chuẩn, tham số tiêu', 'Directrix, focal parameter')],
  skills: [
    T('Nhận biết ba đường conic bằng hình học.', 'Recognise the three conics geometrically.'),
    T('Nhận biết phương trình chính tắc của ba đường conic.', 'Recognise the standard equations of the three conics.'),
    T('Giải quyết một số vấn đề thực tiễn gắn với ba đường conic.', 'Solve real-life problems involving conics.'),
  ],
  openingQuestion: T('Tia nước đài phun, mặt bàn bi-a, tháp giải nhiệt (Hình 7.17) gợi lên những đường cong nào? Phương trình nào mô tả chúng?', 'Which curves do a fountain jet, an oval billiard table and a cooling tower (Figure 7.17) suggest? Which equations describe them?'),
};

export const UI_STRINGS: Record<string, Bi> = {
  appTitle: T('Trợ lý học Toán 10 – Ba đường conic', 'Grade 10 Math Assistant – Conic Sections'),
  tab1: T('Lý thuyết', 'Theory'), tab2: T('Phòng thí nghiệm', 'Conic Lab'), tab3: T('SGK tương tác', 'Interactive Textbook'), tab4: T('Luyện tập', 'Practice'), tab5: T('Gia sư AI', 'AI Tutor'),
  formulaSheet: T('Công thức cần nhớ', 'Key Formulas'), glossary: T('Bảng tra từ vựng', 'Glossary'),
  hint: T('Gợi ý từng bước', 'Step-by-step hint'), nextHint: T('Gợi ý tiếp', 'Next hint'), solution: T('Lời giải chi tiết', 'Full solution'),
  listenProblem: T('Nghe đề', 'Listen to problem'), listenSolution: T('Nghe lời giải', 'Listen to solution'), stop: T('Dừng', 'Stop'),
  readToCheck: T('Đọc để kiểm tra', 'Read to check'), listen: T('Nghe', 'Listen'),
  submit: T('Chấm điểm', 'Check answers'), retry: T('Làm lại', 'Try again'), correct: T('Chính xác!', 'Correct!'), wrong: T('Chưa đúng', 'Not quite'),
  true_: T('Đúng', 'True'), false_: T('Sai', 'False'), yourAnswer: T('Nhập đáp số', 'Type your answer'),
  pitfall: T('Mẹo tránh bẫy', 'Watch out'), simple: T('Hiểu nhanh', 'Quick idea'), page: T('Trang', 'Page'),
  level_basic: T('Cơ bản', 'Basic'), level_standard: T('Chuẩn', 'Standard'), level_advanced: T('Nâng cao', 'Advanced'),
  lv_nb: T('Nhận biết', 'Recall'), lv_th: T('Thông hiểu', 'Comprehension'), lv_vd: T('Vận dụng', 'Application'),
  part1: T('Phần I. Trắc nghiệm nhiều lựa chọn', 'Part I. Multiple choice'), part2: T('Phần II. Trắc nghiệm Đúng/Sai', 'Part II. True/False'), part3: T('Phần III. Trả lời ngắn', 'Part III. Short answer'),
  kind_ch: T('Câu hỏi', 'Question'), kind_eb: T('Em có biết', 'Did you know'),
  speechUnsupported: T('Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge.', 'This browser does not support speech recognition. Please use Chrome or Edge.'),
};

const sec = (id: string, pages: string, canvas: string, title: Bi, theory: Bi[], simple: Bi, pitfall: Bi) => ({ id, pages, canvas, title, theory, simple, pitfall });

export const THEORY_SECTIONS = [
  sec('muc-1', '48–50', 'ellipse', T('1. Elip', '1. Ellipse'), [
    T(r`Cho $F_1, F_2$ cố định, $F_1F_2 = 2c > 0$, và số $a > c$. Elip là tập hợp các điểm $M$ sao cho $MF_1 + MF_2 = 2a$. $F_1, F_2$: hai tiêu điểm; $2c$: tiêu cự.`, r`Let $F_1, F_2$ be fixed with $F_1F_2 = 2c > 0$, and $a > c$. An ellipse is the set of points $M$ with $MF_1 + MF_2 = 2a$. $F_1, F_2$ are the foci; $2c$ is the focal distance.`),
    T(r`Phương trình chính tắc: $\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$ với $a > b > 0$.`, r`Standard equation: $\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1$ with $a > b > 0$.`),
    T(r`Khi đó $c = \sqrt{a^2 - b^2}$, $F_1(-c; 0)$, $F_2(c; 0)$.`, r`Then $c = \sqrt{a^2 - b^2}$, $F_1(-c; 0)$, $F_2(c; 0)$.`),
  ], T('Buộc sợi dây vào hai đinh, kéo căng bằng bút rồi vẽ: tổng hai đoạn dây không đổi, nét vẽ là elip.', 'Tie a string to two pins, pull it tight with a pencil and draw: the two parts have a constant total length, so you get an ellipse.'),
  T(r`Elip dùng $c^2 = a^2 - b^2$ (dấu TRỪ). Mẫu số là $a^2, b^2$, muốn có $a, b$ phải lấy căn.`, r`For an ellipse $c^2 = a^2 - b^2$ (MINUS). The denominators are $a^2, b^2$; take square roots to get $a, b$.`)),
  sec('muc-2', '50–52', 'hyperbola', T('2. Hypebol', '2. Hyperbola'), [
    T(r`Cho $F_1F_2 = 2c$ và số dương $a < c$. Hypebol là tập hợp các điểm $M$ sao cho $|MF_1 - MF_2| = 2a$.`, r`Let $F_1F_2 = 2c$ and $0 < a < c$. A hyperbola is the set of points $M$ with $|MF_1 - MF_2| = 2a$.`),
    T(r`Phương trình chính tắc: $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1$ với $a, b > 0$; $c = \sqrt{a^2 + b^2}$, $F_1(-c; 0)$, $F_2(c; 0)$.`, r`Standard equation: $\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1$ with $a, b > 0$; $c = \sqrt{a^2 + b^2}$, $F_1(-c; 0)$, $F_2(c; 0)$.`),
    T(r`Hypebol có hai nhánh: $MF_1 - MF_2 = 2a$ (nhánh gần $F_2$) và $MF_2 - MF_1 = 2a$ (nhánh gần $F_1$).`, r`It has two branches: $MF_1 - MF_2 = 2a$ (near $F_2$) and $MF_2 - MF_1 = 2a$ (near $F_1$).`),
  ], T('Elip giữ nguyên TỔNG khoảng cách, hypebol giữ nguyên HIỆU khoảng cách (lấy giá trị tuyệt đối).', 'An ellipse keeps the SUM of distances constant; a hyperbola keeps the absolute DIFFERENCE constant.'),
  T(r`Hypebol dùng $c^2 = a^2 + b^2$ (dấu CỘNG). $a$ ứng với phân thức mang dấu dương, không nhất thiết $a > b$.`, r`For a hyperbola $c^2 = a^2 + b^2$ (PLUS). $a$ belongs to the positive fraction; $a > b$ is not required.`)),
  sec('muc-3', '52–53', 'parabola', T('3. Parabol', '3. Parabola'), [
    T(r`Cho điểm $F$ và đường thẳng $\Delta$ không đi qua $F$. Parabol là tập hợp các điểm $M$ cách đều $F$ và $\Delta$. $F$: tiêu điểm; $\Delta$: đường chuẩn; $p = d(F, \Delta)$: tham số tiêu.`, r`Given a point $F$ and a line $\Delta$ not through $F$, a parabola is the set of points $M$ equidistant from $F$ and $\Delta$. $F$: focus; $\Delta$: directrix; $p = d(F, \Delta)$: focal parameter.`),
    T(r`Phương trình chính tắc: $y^2 = 2px$ $(p > 0)$; tiêu điểm $F\left(\dfrac{p}{2}; 0\right)$, đường chuẩn $x = -\dfrac{p}{2}$.`, r`Standard equation: $y^2 = 2px$ $(p > 0)$; focus $F\left(\dfrac{p}{2}; 0\right)$, directrix $x = -\dfrac{p}{2}$.`),
  ], T('Mỗi điểm trên parabol xa tiêu điểm đúng bằng xa đường chuẩn.', 'Each point of a parabola is as far from the focus as from the directrix.'),
  T(r`Hệ số của $x$ là $2p$, không phải $p$. Ví dụ $y^2 = 8x$ có $p = 4$, $F(2; 0)$.`, r`The coefficient of $x$ is $2p$, not $p$. For $y^2 = 8x$: $p = 4$, $F(2; 0)$.`)),
  sec('muc-4', '54–57', 'optics', T('4. Một số ứng dụng của ba đường conic', '4. Applications of conics'), [
    T('Gương elip: tia phát từ một tiêu điểm, sau khi phản xạ, đi qua tiêu điểm còn lại.', 'Elliptical mirror: a ray from one focus reflects through the other focus.'),
    T('Gương hypebol: tia phát từ một tiêu điểm phản xạ theo tia nằm trên đường thẳng đi qua tiêu điểm còn lại.', 'Hyperbolic mirror: a ray from one focus reflects along a line through the other focus.'),
    T('Gương elip, hypebol lồi: tia hướng tới một tiêu điểm phản xạ theo tia nằm trên đường thẳng đi qua tiêu điểm còn lại.', 'Convex elliptical or hyperbolic mirror: a ray aimed at one focus reflects along a line through the other.'),
    T('Gương parabol lõm: tia từ tiêu điểm phản xạ vuông góc với đường chuẩn; tia tới vuông góc với đường chuẩn phản xạ qua tiêu điểm.', 'Concave parabolic mirror: rays from the focus reflect perpendicular to the directrix, and incoming rays perpendicular to it reflect through the focus.'),
    T('Ứng dụng: ăng-ten vệ tinh, đèn pha, kính thiên văn, máy tán sỏi thận, tháp giải nhiệt. Kepler: các hành tinh chuyển động theo elip nhận tâm Mặt Trời là một tiêu điểm.', 'Uses: satellite dishes, headlights, telescopes, kidney stone treatment, cooling towers. Kepler: planets move on ellipses with the Sun at one focus.'),
  ], T('Tiêu điểm là nơi ánh sáng, âm thanh, sóng được gom lại hoặc phát ra.', 'A focus is where light, sound and waves are gathered or sent out.'),
  T('Đèn pha và ăng-ten đều dùng parabol nhưng chiều ngược nhau: đèn phát từ tiêu điểm, ăng-ten thu về tiêu điểm.', 'Headlights and dishes both use parabolas in opposite directions: a lamp sends from the focus, a dish collects into it.')),
];

const row = (name: Bi, tex: string, note: Bi) => ({ name, tex: S(tex), note });
export const FORMULA_SHEET = [
  { group: T('Elip', 'Ellipse'), rows: [
    row(T('Định nghĩa', 'Definition'), r`MF_1 + MF_2 = 2a \quad (a > c)`, T('Tổng không đổi', 'Constant sum')),
    row(T('Phương trình chính tắc', 'Standard equation'), r`\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1 \quad (a > b > 0)`, T('', '')),
    row(T('Tiêu cự', 'Focal distance'), r`2c = 2\sqrt{a^2 - b^2}`, T(r`Tiêu điểm $(\pm c; 0)$`, r`Foci $(\pm c; 0)$`)),
  ] },
  { group: T('Hypebol', 'Hyperbola'), rows: [
    row(T('Định nghĩa', 'Definition'), r`|MF_1 - MF_2| = 2a \quad (0 < a < c)`, T('Trị tuyệt đối của hiệu không đổi', 'Constant absolute difference')),
    row(T('Phương trình chính tắc', 'Standard equation'), r`\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1`, T('', '')),
    row(T('Tiêu cự', 'Focal distance'), r`2c = 2\sqrt{a^2 + b^2}`, T(r`Tiêu điểm $(\pm c; 0)$`, r`Foci $(\pm c; 0)$`)),
  ] },
  { group: T('Parabol', 'Parabola'), rows: [
    row(T('Định nghĩa', 'Definition'), r`MF = d(M, \Delta)`, T('Cách đều', 'Equidistant')),
    row(T('Phương trình chính tắc', 'Standard equation'), r`y^2 = 2px \quad (p > 0)`, T('', '')),
    row(T('Tiêu điểm, đường chuẩn', 'Focus, directrix'), r`F\left(\dfrac{p}{2}; 0\right), \quad x = -\dfrac{p}{2}`, T(r`Với $M(x; y)$ trên parabol: $MF = x + \dfrac{p}{2}$`, r`For $M(x; y)$ on it: $MF = x + \dfrac{p}{2}$`)),
  ] },
];

export type GlossaryEntry = { term: string; ipa: string; viRead: string; vi: string; cat: 'shapes' | 'elements' | 'tasks' | 'apps'; example: string; exampleVi: string };
const g = (cat: GlossaryEntry['cat'], term: string, ipa: string, viRead: string, vi: string, example: string, exampleVi: string): GlossaryEntry => ({ cat, term, ipa, viRead, vi, example, exampleVi });
export const GLOSSARY: GlossaryEntry[] = [
  g('shapes', 'conic section', '/ˌkɑː.nɪk ˈsek.ʃən/', 'ca-ních séc-sần', 'đường conic', 'A circle is closely related to conic sections.', 'Đường tròn liên hệ mật thiết với các đường conic.'),
  g('shapes', 'ellipse', '/ɪˈlɪps/', 'i-líp-s', 'elip', 'This orbit is an ellipse.', 'Quỹ đạo này là một elip.'),
  g('shapes', 'hyperbola', '/haɪˈpɜːr.bəl.ə/', 'hai-pơ-bờ-lờ', 'hypebol', 'A hyperbola has two branches.', 'Hypebol có hai nhánh.'),
  g('shapes', 'parabola', '/pəˈræb.əl.ə/', 'pờ-ra-bờ-lờ', 'parabol', 'The water jet forms a parabola.', 'Tia nước tạo thành parabol.'),
  g('shapes', 'branch', '/bræntʃ/', 'bran-ch', 'nhánh', 'The ship lies on the left branch.', 'Con tàu nằm trên nhánh trái.'),
  g('elements', 'focus', '/ˈfoʊ.kəs/', 'phâu-cờs', 'tiêu điểm', 'Each focus lies on the x-axis.', 'Mỗi tiêu điểm nằm trên trục hoành.'),
  g('elements', 'foci', '/ˈfoʊ.saɪ/', 'phâu-sai', 'các tiêu điểm', 'Find the foci.', 'Tìm các tiêu điểm.'),
  g('elements', 'focal distance', '/ˈfoʊ.kəl ˈdɪs.təns/', 'phâu-cồ đít-tần-s', 'tiêu cự', 'The focal distance is six.', 'Tiêu cự bằng 6.'),
  g('elements', 'directrix', '/dəˈrek.trɪks/', 'đơ-rếch-trích-s', 'đường chuẩn', 'Find the directrix.', 'Tìm đường chuẩn.'),
  g('elements', 'focal parameter', '/ˈfoʊ.kəl pəˈræm.ə.tər/', 'phâu-cồ pờ-ra-mi-tờ', 'tham số tiêu', 'The focal parameter is four.', 'Tham số tiêu bằng 4.'),
  g('elements', 'standard equation', '/ˈstæn.dərd ɪˈkweɪ.ʒən/', 'xten-đớt i-quây-giần', 'phương trình chính tắc', 'Write the standard equation.', 'Viết phương trình chính tắc.'),
  g('elements', 'distance', '/ˈdɪs.təns/', 'đít-tần-s', 'khoảng cách', 'The distance to the focus is three.', 'Khoảng cách đến tiêu điểm bằng 3.'),
  g('elements', 'sum', '/sʌm/', 'săm', 'tổng', 'The sum is constant.', 'Tổng không đổi.'),
  g('elements', 'difference', '/ˈdɪf.ər.əns/', 'đíp-phơ-rần-s', 'hiệu', 'The difference is constant.', 'Hiệu không đổi.'),
  g('elements', 'midpoint', '/ˈmɪd.pɔɪnt/', 'mít-poi-n-t', 'trung điểm', 'O is the midpoint.', 'O là trung điểm.'),
  g('tasks', 'find', '/faɪnd/', 'phai-n-đ', 'tìm', 'Find the focus.', 'Tìm tiêu điểm.'),
  g('tasks', 'prove', '/pruːv/', 'pru-v', 'chứng minh', 'Prove that the points lie on an ellipse.', 'Chứng minh các điểm thuộc một elip.'),
  g('tasks', 'explain', '/ɪkˈspleɪn/', 'ích-xplên', 'giải thích', 'Explain your answer.', 'Giải thích câu trả lời.'),
  g('tasks', 'calculate', '/ˈkæl.kjə.leɪt/', 'kéo-kiu-lết', 'tính', 'Calculate the height.', 'Tính chiều cao.'),
  g('apps', 'mirror', '/ˈmɪr.ər/', 'mi-rờ', 'gương', 'The mirror is parabolic.', 'Gương có dạng parabol.'),
  g('apps', 'reflection', '/rɪˈflek.ʃən/', 'ri-phléc-sần', 'sự phản xạ', 'Reflection changes the direction.', 'Sự phản xạ đổi hướng tia.'),
  g('apps', 'orbit', '/ˈɔːr.bɪt/', 'o-bít', 'quỹ đạo', 'The orbit of the Earth is an ellipse.', 'Quỹ đạo Trái Đất là elip.'),
  g('apps', 'satellite dish', '/ˈsæt.əl.aɪt dɪʃ/', 'xa-tơ-lai đít-sh', 'chảo ăng-ten vệ tinh', 'The receiver is at the focus of the satellite dish.', 'Bộ thu đặt tại tiêu điểm của chảo.'),
  g('apps', 'signal', '/ˈsɪɡ.nəl/', 'xíc-nồ', 'tín hiệu', 'The ship receives the signal.', 'Con tàu nhận tín hiệu.'),
];

export const FORMULA_READING = [
  { tex: r`MF_1 + MF_2 = 2a`, say: 'M F one plus M F two equals two a', vi: 'tổng hai khoảng cách bằng 2a' },
  { tex: r`|MF_1 - MF_2| = 2a`, say: 'the absolute value of M F one minus M F two equals two a', vi: 'trị tuyệt đối của hiệu bằng 2a' },
  { tex: r`\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} = 1`, say: 'x squared over a squared plus y squared over b squared equals one', vi: 'phương trình elip' },
  { tex: r`\dfrac{x^2}{a^2} - \dfrac{y^2}{b^2} = 1`, say: 'x squared over a squared minus y squared over b squared equals one', vi: 'phương trình hypebol' },
  { tex: r`y^2 = 2px`, say: 'y squared equals two p x', vi: 'phương trình parabol' },
  { tex: r`c = \sqrt{a^2 - b^2}`, say: 'c equals the square root of a squared minus b squared', vi: 'c của elip' },
  { tex: r`MF = d(M, \Delta)`, say: 'M F equals the distance from M to the line delta', vi: 'M cách đều F và đường chuẩn' },
];

export type SgkItem = { id: string; page: number; sectionId: string; kind: 'khoi-dong' | 'hd' | 'ch' | 'vd' | 'lt' | 'vdung' | 'bt' | 'eb'; name: Bi; level: Level; problem: Bi; hint: Bi; solution: Bi; plots?: Plot[]; teacherNote?: string };
const it = (id: string, page: number, sectionId: string, kind: SgkItem['kind'], level: Level, name: Bi, problem: Bi, hint: Bi, solution: Bi, plots?: Plot[]): SgkItem => ({ id, page, sectionId, kind, level, name, problem, hint, solution, plots });
const half = (k: string, from: number, to: number): Curve[] => [{ expr: k, from, to }, { expr: '-(' + k + ')', from, to }];

export const SGK_ITEMS: SgkItem[] = [
  it('mo-dau', 48, 'muc-1', 'khoi-dong', 'basic', T('Mở đầu: hình ảnh ba đường conic', 'Opening: pictures of conics'),
    T('Quan sát Hình 7.17: tia nước đài phun, bàn bi-a, tháp giải nhiệt. Mỗi hình gợi đến đường conic nào?', 'Look at Figure 7.17: fountain jets, a billiard table, a cooling tower. Which conic does each suggest?'),
    T('Đường cong hở một nhánh, đường cong kín, đường cong hai bên đối xứng.', 'One open curve, one closed curve, two symmetric side curves.'),
    T('Tia nước: parabol.\nMiệng bàn bi-a: elip.\nHai đường viền của tháp giải nhiệt: hai nhánh hypebol.', 'Water jets: parabola.\nBilliard table rim: ellipse.\nThe two sides of the cooling tower: branches of a hyperbola.')),
  it('hd1', 48, 'muc-1', 'hd', 'basic', T('HĐ1: vẽ elip bằng sợi dây', 'Activity 1: drawing an ellipse with a string'),
    T(r`Đính hai đầu sợi dây không đàn hồi vào $F_1, F_2$ (dây dài hơn $F_1F_2$), kéo căng tại $M$ bằng bút và vẽ một đường khép kín (Hình 7.18).
a) Đường này liên hệ với hình nào ở Hình 7.17?
b) Tổng $MF_1 + MF_2$ có thay đổi không? Vì sao?`, r`Fix the ends of an inelastic string at $F_1, F_2$ (string longer than $F_1F_2$), pull it tight at $M$ with a pen and draw a closed curve (Figure 7.18).
a) Which picture in Figure 7.17 is it related to?
b) Does $MF_1 + MF_2$ change? Why?`),
    T('Hai đoạn dây từ đầu bút đến hai đinh ghép lại thành cả sợi dây.', 'The two string parts from the pen to the pins make up the whole string.'),
    T(r`a) Hình 7.17b (bàn bi-a).
b) Không đổi, vì $MF_1 + MF_2$ luôn bằng độ dài sợi dây.`, r`a) Figure 7.17b (billiard table).
b) No: $MF_1 + MF_2$ always equals the length of the string.`)),
  it('ch1', 49, 'muc-1', 'ch', 'standard', T('Câu hỏi: vì sao a > c?', 'Question: why a > c?'),
    T(r`Tại sao trong định nghĩa elip cần điều kiện $a > c$?`, r`Why does the definition of an ellipse require $a > c$?`),
    T(r`Dùng bất đẳng thức tam giác với $MF_1, MF_2, F_1F_2$.`, r`Use the triangle inequality for $MF_1, MF_2, F_1F_2$.`),
    T(r`Luôn có $MF_1 + MF_2 \ge F_1F_2 = 2c$.
Nếu $a < c$ thì không có điểm $M$ nào. Nếu $a = c$ thì tập hợp là đoạn thẳng $F_1F_2$, không phải elip.
Vậy cần $a > c$.`, r`Always $MF_1 + MF_2 \ge F_1F_2 = 2c$.
If $a < c$ there is no such $M$. If $a = c$ the set is the segment $F_1F_2$, not an ellipse.
So we need $a > c$.`)),
  it('vd1', 49, 'muc-1', 'vd', 'standard', T('Ví dụ 1: lục giác đều', 'Example 1: regular hexagon'),
    T(r`Cho lục giác đều $ABCDEF$. Chứng minh bốn điểm $B, C, E, F$ cùng thuộc một elip có hai tiêu điểm $A$ và $D$.`, r`Let $ABCDEF$ be a regular hexagon. Prove that $B, C, E, F$ lie on one ellipse with foci $A$ and $D$.`),
    T(r`Cần chỉ ra tổng khoảng cách từ mỗi điểm đến $A$ và $D$ bằng nhau và lớn hơn $AD$.
So sánh các tam giác $ABC, BCD, DEF, EFA$.`, r`Show the sum of distances to $A$ and $D$ is the same for each point and greater than $AD$.
Compare triangles $ABC, BCD, DEF, EFA$.`),
    T(r`Các cạnh bằng nhau, các góc bằng $120^\circ$ nên $\triangle ABC, \triangle BCD, \triangle DEF, \triangle EFA$ bằng nhau (c.g.c), suy ra $AC = BD = DF = AE$.
Do đó $BA + BD = CA + CD = EA + ED = FA + FD > AD$.
Vậy $B, C, E, F$ cùng thuộc một elip có tiêu điểm $A, D$.`, r`All sides are equal and all angles are $120^\circ$, so $\triangle ABC, \triangle BCD, \triangle DEF, \triangle EFA$ are congruent (SAS), hence $AC = BD = DF = AE$.
So $BA + BD = CA + CD = EA + ED = FA + FD > AD$.
Thus $B, C, E, F$ lie on an ellipse with foci $A, D$.`)),
  it('lt1', 49, 'muc-1', 'lt', 'standard', T('Luyện tập 1: bàn bi-a elip', 'Practice 1: elliptical billiard table'),
    T('Bàn bi-a hình elip có lỗ thu bi tại một tiêu điểm. Đánh bi đặt tại tiêu điểm còn lại, bi va thành bàn rồi chạy về lỗ (Hình 7.20). Độ dài quãng đường bi lăn có phụ thuộc đường đi không? Vì sao?', 'An elliptical billiard table has a pocket at one focus. A ball at the other focus is struck, bounces off the rim and rolls into the pocket (Figure 7.20). Does the distance travelled depend on the path? Why?'),
    T('Điểm va chạm nằm trên elip. Dùng định nghĩa elip.', 'The bounce point is on the ellipse. Use the definition.'),
    T(r`Gọi $M$ là điểm va chạm trên thành bàn. Quãng đường là $MF_1 + MF_2 = 2a$.
Vậy quãng đường không phụ thuộc hướng đánh.`, r`Let $M$ be the bounce point. The distance is $MF_1 + MF_2 = 2a$.
So it does not depend on the direction of the shot.`)),
  it('hd2', 49, 'muc-1', 'hd', 'standard', T('HĐ2: lập phương trình elip', 'Activity 2: equation of an ellipse'),
    T(r`Chọn hệ $Oxy$ có $O$ là trung điểm $F_1F_2$, tia $Ox$ trùng tia $OF_2$ (Hình 7.21).
a) Nêu toạ độ $F_1, F_2$.
b) Giải thích vì sao $M(x; y)$ thuộc elip khi và chỉ khi $\sqrt{(x+c)^2 + y^2} + \sqrt{(x-c)^2 + y^2} = 2a$.`, r`Choose $Oxy$ with $O$ the midpoint of $F_1F_2$ and ray $Ox$ along $OF_2$ (Figure 7.21).
a) Give the coordinates of $F_1, F_2$.
b) Explain why $M(x; y)$ is on the ellipse if and only if $\sqrt{(x+c)^2 + y^2} + \sqrt{(x-c)^2 + y^2} = 2a$.`),
    T(r`$F_1F_2 = 2c$ và $O$ là trung điểm.
Viết $MF_1, MF_2$ bằng công thức khoảng cách.`, r`$F_1F_2 = 2c$ and $O$ is the midpoint.
Write $MF_1, MF_2$ with the distance formula.`),
    T(r`a) $F_1(-c; 0)$, $F_2(c; 0)$.
b) $MF_1 = \sqrt{(x+c)^2 + y^2}$, $MF_2 = \sqrt{(x-c)^2 + y^2}$.
$M$ thuộc elip $\iff MF_1 + MF_2 = 2a$, chính là đẳng thức đã cho.`, r`a) $F_1(-c; 0)$, $F_2(c; 0)$.
b) $MF_1 = \sqrt{(x+c)^2 + y^2}$, $MF_2 = \sqrt{(x-c)^2 + y^2}$.
$M$ is on the ellipse $\iff MF_1 + MF_2 = 2a$, which is the given equation.`)),
  it('vd2', 50, 'muc-1', 'vd', 'basic', T('Ví dụ 2: tiêu điểm của elip', 'Example 2: foci of an ellipse'),
    T(r`Cho elip $\dfrac{x^2}{25} + \dfrac{y^2}{16} = 1$. Tìm tiêu điểm, tiêu cự và tổng khoảng cách từ mỗi điểm trên elip tới hai tiêu điểm.`, r`For the ellipse $\dfrac{x^2}{25} + \dfrac{y^2}{16} = 1$, find the foci, the focal distance and the sum of distances from any point to the foci.`),
    T(r`Đọc $a^2, b^2$.
$c = \sqrt{a^2 - b^2}$.`, r`Read $a^2, b^2$.
$c = \sqrt{a^2 - b^2}$.`),
    T(r`$a^2 = 25$, $b^2 = 16$ nên $c = 3$.
$F_1(-3; 0)$, $F_2(3; 0)$; tiêu cự $2c = 6$.
$a = 5$ nên tổng khoảng cách bằng $2a = 10$.`, r`$a^2 = 25$, $b^2 = 16$, so $c = 3$.
$F_1(-3; 0)$, $F_2(3; 0)$; focal distance $2c = 6$.
$a = 5$, so the sum is $2a = 10$.`),
    [{ title: T('Elip', 'Ellipse'), xRange: [-6, 6], yRange: [-5, 5], curves: half('4*sqrt(1-x^2/25)', -5, 5), points: [{ x: -3, y: 0, label: 'F1' }, { x: 3, y: 0, label: 'F2' }] }]),
  it('lt2', 50, 'muc-1', 'lt', 'basic', T('Luyện tập 2', 'Practice 2'),
    T(r`Cho elip $\dfrac{x^2}{100} + \dfrac{y^2}{64} = 1$. Tìm các tiêu điểm và tiêu cự.`, r`Find the foci and focal distance of $\dfrac{x^2}{100} + \dfrac{y^2}{64} = 1$.`),
    S(r`$c = \sqrt{100 - 64}$`),
    T(r`$c = \sqrt{100 - 64} = 6$.
$F_1(-6; 0)$, $F_2(6; 0)$, tiêu cự $2c = 12$.`, r`$c = \sqrt{100 - 64} = 6$.
$F_1(-6; 0)$, $F_2(6; 0)$, focal distance $2c = 12$.`)),
  it('vdung1', 50, 'muc-1', 'vdung', 'advanced', T('Vận dụng 1: vòm ô thoáng', 'Application 1: the arched window'),
    T(r`Vòm ô thoáng là nửa trên của elip $\dfrac{x^2}{16} + \dfrac{y^2}{4} = 1$, 1 đơn vị ứng với 30 cm (Hình 7.22). Tính chiều cao $h$ tại điểm cách điểm chính giữa của đế 75 cm.`, r`The arch is the upper half of $\dfrac{x^2}{16} + \dfrac{y^2}{4} = 1$, with 1 unit representing 30 cm (Figure 7.22). Find the height $h$ at 75 cm from the middle of the base.`),
    T(r`Đổi 75 cm ra đơn vị toạ độ.
Thay $x$ vào phương trình, lấy $y > 0$.
Đổi $y$ ra cm.`, r`Convert 75 cm into coordinate units.
Substitute $x$ and take $y > 0$.
Convert $y$ into cm.`),
    T(r`$x = 75 : 30 = 2{,}5$.
$y^2 = 4\left(1 - \dfrac{6{,}25}{16}\right) = \dfrac{39}{16}$ nên $y = \dfrac{\sqrt{39}}{4}$.
$h = 30y = \dfrac{15\sqrt{39}}{2} \approx 46{,}8$ cm.`, r`$x = 75 : 30 = 2.5$.
$y^2 = 4\left(1 - \dfrac{6.25}{16}\right) = \dfrac{39}{16}$, so $y = \dfrac{\sqrt{39}}{4}$.
$h = 30y = \dfrac{15\sqrt{39}}{2} \approx 46.8$ cm.`),
    [{ title: T('Vòm ô thoáng', 'The arch'), xRange: [-5, 5], yRange: [-1, 3], curves: [{ expr: '2*sqrt(1-x^2/16)', from: -4, to: 4 }], points: [{ x: 2.5, y: 1.561 }] }]),
  it('hd3', 50, 'muc-2', 'hd', 'standard', T('HĐ3: định vị nguồn âm', 'Activity 3: locating a sound'),
    T(r`Thiết bị tại $F_2$ nhận tín hiệu âm thanh sớm hơn thiết bị tại $F_1$ là 2 giây; vận tốc âm thanh 343 m/s.
a) Tìm liên hệ giữa khoảng cách từ nguồn âm tới $F_1, F_2$.
b) Việc khoanh vùng nguồn âm có liên quan đến bài toán tìm các điểm $M$ thoả $MF_1 - MF_2 = 686$ (m) không?`, r`The device at $F_2$ receives a sound 2 seconds earlier than the device at $F_1$; sound travels at 343 m/s.
a) Relate the distances from the source to $F_1, F_2$.
b) Is locating the source related to finding all $M$ with $MF_1 - MF_2 = 686$ (m)?`),
    S(r`$343 \cdot 2$`),
    T(r`a) $MF_1 - MF_2 = 343 \cdot 2 = 686$ (m).
b) Có: nguồn âm nằm trong tập hợp các điểm thoả hệ thức đó (một nhánh hypebol).`, r`a) $MF_1 - MF_2 = 343 \cdot 2 = 686$ (m).
b) Yes: the source is in the set of points satisfying it (one branch of a hyperbola).`)),
  it('ch2', 50, 'muc-2', 'ch', 'standard', T('Câu hỏi: vì sao a < c?', 'Question: why a < c?'),
    T(r`Tại sao trong định nghĩa hypebol cần điều kiện $a < c$?`, r`Why does the definition of a hyperbola require $a < c$?`),
    T('Dùng bất đẳng thức tam giác cho hiệu hai cạnh.', 'Use the triangle inequality for a difference of sides.'),
    T(r`Luôn có $|MF_1 - MF_2| \le F_1F_2 = 2c$.
Nếu $a > c$ thì không có điểm nào. Nếu $a = c$ thì $M$ nằm trên đường thẳng $F_1F_2$, ngoài khoảng giữa hai điểm (hai tia), không phải hypebol.`, r`Always $|MF_1 - MF_2| \le F_1F_2 = 2c$.
If $a > c$ there are no points. If $a = c$, $M$ is on line $F_1F_2$ outside the segment (two rays), not a hyperbola.`)),
  it('vd3', 51, 'muc-2', 'vd', 'advanced', T('Ví dụ 3: ranh giới giữa hai đảo', 'Example 3: boundary between two islands'),
    T('Hai đảo hình tròn bán kính khác nhau. Đường ranh giới gồm các vị trí cách đều hai đảo. Đường đó có thuộc một nhánh hypebol không?', 'Two circular islands have different radii. The boundary consists of positions equidistant from both. Does it lie on one branch of a hyperbola?'),
    T(r`Khoảng cách tới đảo = khoảng cách tới tâm trừ bán kính.
Lập hiệu $MO_1 - MO_2$.`, r`Distance to an island = distance to its centre minus its radius.
Form $MO_1 - MO_2$.`),
    T(r`$MO_1 - R_1 = MO_2 - R_2 \iff MO_1 - MO_2 = R_1 - R_2$ (không đổi, khác 0).
Hai đảo ngoài nhau nên $O_1O_2 > R_1 + R_2 > |R_1 - R_2|$.
Vậy ranh giới thuộc một nhánh hypebol tiêu điểm $O_1, O_2$, với $2a = |R_1 - R_2|$.`, r`$MO_1 - R_1 = MO_2 - R_2 \iff MO_1 - MO_2 = R_1 - R_2$ (constant, nonzero).
The islands are separate so $O_1O_2 > R_1 + R_2 > |R_1 - R_2|$.
So the boundary lies on one branch of a hyperbola with foci $O_1, O_2$ and $2a = |R_1 - R_2|$.`)),
  it('lt3', 51, 'muc-2', 'lt', 'advanced', T('Luyện tập 3: hình chữ nhật', 'Practice 3: rectangle'),
    T(r`Cho hình chữ nhật $ABCD$; $M, N$ là trung điểm $AB, CD$. Chứng minh $A, B, C, D$ cùng thuộc một hypebol có tiêu điểm $M, N$.`, r`Let $ABCD$ be a rectangle with $M, N$ the midpoints of $AB, CD$. Prove that $A, B, C, D$ lie on one hyperbola with foci $M, N$.`),
    T(r`Tính $|AM - AN|$ rồi so với ba đỉnh còn lại.
Kiểm tra hiệu đó nhỏ hơn $MN$.`, r`Find $|AM - AN|$ and compare with the other vertices.
Check that it is less than $MN$.`),
    T(r`Đặt $AB = 2h$, $AD = w$. Khi đó $AM = h$, $AN = \sqrt{w^2 + h^2}$, $MN = w$.
Do đối xứng: $|AM - AN| = |BM - BN| = |CN - CM| = |DN - DM| = \sqrt{w^2 + h^2} - h$.
Vì $0 < \sqrt{w^2 + h^2} - h < w = MN$ nên bốn điểm thuộc một hypebol tiêu điểm $M, N$.`, r`Let $AB = 2h$, $AD = w$. Then $AM = h$, $AN = \sqrt{w^2 + h^2}$, $MN = w$.
By symmetry $|AM - AN| = |BM - BN| = |CN - CM| = |DN - DM| = \sqrt{w^2 + h^2} - h$.
Since $0 < \sqrt{w^2 + h^2} - h < w = MN$, the four points lie on a hyperbola with foci $M, N$.`)),
  it('hd4', 51, 'muc-2', 'hd', 'standard', T('HĐ4: lập phương trình hypebol', 'Activity 4: equation of a hyperbola'),
    T(r`Chọn hệ $Oxy$ có $O$ là trung điểm $F_1F_2$, tia $Ox$ trùng tia $OF_2$. Nêu toạ độ $F_1, F_2$ và giải thích vì sao $M(x; y)$ thuộc $(H)$ khi và chỉ khi $\left|\sqrt{(x+c)^2 + y^2} - \sqrt{(x-c)^2 + y^2}\right| = 2a$.`, r`Choose $Oxy$ with $O$ the midpoint of $F_1F_2$ and ray $Ox$ along $OF_2$. Give $F_1, F_2$ and explain why $M(x; y)$ is on $(H)$ if and only if $\left|\sqrt{(x+c)^2 + y^2} - \sqrt{(x-c)^2 + y^2}\right| = 2a$.`),
    T('Viết hai khoảng cách rồi áp dụng định nghĩa.', 'Write the two distances and apply the definition.'),
    T(r`$F_1(-c; 0)$, $F_2(c; 0)$.
$MF_1 = \sqrt{(x+c)^2 + y^2}$, $MF_2 = \sqrt{(x-c)^2 + y^2}$.
$M \in (H) \iff |MF_1 - MF_2| = 2a$.`, r`$F_1(-c; 0)$, $F_2(c; 0)$.
$MF_1 = \sqrt{(x+c)^2 + y^2}$, $MF_2 = \sqrt{(x-c)^2 + y^2}$.
$M \in (H) \iff |MF_1 - MF_2| = 2a$.`)),
  it('vd4', 52, 'muc-2', 'vd', 'basic', T('Ví dụ 4', 'Example 4'),
    T(r`Cho hypebol $\dfrac{x^2}{9} - \dfrac{y^2}{16} = 1$. Tìm tiêu điểm, tiêu cự và $|MF_1 - MF_2|$.`, r`For $\dfrac{x^2}{9} - \dfrac{y^2}{16} = 1$, find the foci, focal distance and $|MF_1 - MF_2|$.`),
    S(r`$c = \sqrt{a^2 + b^2}$`),
    T(r`$a^2 = 9$, $b^2 = 16$ nên $c = 5$.
$F_1(-5; 0)$, $F_2(5; 0)$, tiêu cự $10$.
$|MF_1 - MF_2| = 2a = 6$.`, r`$a^2 = 9$, $b^2 = 16$, so $c = 5$.
$F_1(-5; 0)$, $F_2(5; 0)$, focal distance $10$.
$|MF_1 - MF_2| = 2a = 6$.`),
    [{ title: T('Hypebol', 'Hyperbola'), xRange: [-8, 8], yRange: [-8, 8], curves: [...half('4*sqrt(x^2/9-1)', 3, 8), ...half('4*sqrt(x^2/9-1)', -8, -3)], points: [{ x: -5, y: 0, label: 'F1' }, { x: 5, y: 0, label: 'F2' }] }]),
  it('lt4', 52, 'muc-2', 'lt', 'basic', T('Luyện tập 4', 'Practice 4'),
    T(r`Cho $(H): \dfrac{x^2}{144} - \dfrac{y^2}{25} = 1$. Tìm tiêu điểm và tiêu cự.`, r`Find the foci and focal distance of $(H): \dfrac{x^2}{144} - \dfrac{y^2}{25} = 1$.`),
    S(r`$c = \sqrt{144 + 25}$`),
    T(r`$c = \sqrt{169} = 13$.
$F_1(-13; 0)$, $F_2(13; 0)$, tiêu cự $26$.`, r`$c = \sqrt{169} = 13$.
$F_1(-13; 0)$, $F_2(13; 0)$, focal distance $26$.`)),
  it('hd5', 52, 'muc-3', 'hd', 'standard', T('HĐ5: parabol là tập điểm cách đều', 'Activity 5: equidistant points'),
    T(r`Cho $(P): y = \dfrac{1}{4}x^2$, điểm $F(0; 1)$, đường thẳng $\Delta: y + 1 = 0$. Chứng minh $MF = d(M, \Delta) \iff M \in (P)$.`, r`Let $(P): y = \dfrac{1}{4}x^2$, $F(0; 1)$ and $\Delta: y + 1 = 0$. Prove that $MF = d(M, \Delta) \iff M \in (P)$.`),
    T(r`$MF = \sqrt{x^2 + (y-1)^2}$, $d(M, \Delta) = |y + 1|$.
Bình phương hai vế.`, r`$MF = \sqrt{x^2 + (y-1)^2}$, $d(M, \Delta) = |y + 1|$.
Square both sides.`),
    T(r`$MF = d(M, \Delta) \iff x^2 + (y-1)^2 = (y+1)^2$
$\iff x^2 = 4y \iff y = \dfrac{1}{4}x^2$.`, r`$MF = d(M, \Delta) \iff x^2 + (y-1)^2 = (y+1)^2$
$\iff x^2 = 4y \iff y = \dfrac{1}{4}x^2$.`)),
  it('hd6', 52, 'muc-3', 'hd', 'standard', T('HĐ6: lập phương trình parabol', 'Activity 6: equation of a parabola'),
    T(r`$(P)$ có tiêu điểm $F$, đường chuẩn $\Delta$, tham số tiêu $p$; $H$ là hình chiếu của $F$ trên $\Delta$; $O$ là trung điểm $HF$, tia $Ox$ trùng tia $OF$.
a) Nêu toạ độ $F$, phương trình $\Delta$.
b) Giải thích vì sao $M \in (P) \iff \sqrt{\left(x - \dfrac{p}{2}\right)^2 + y^2} = \left|x + \dfrac{p}{2}\right|$.`, r`$(P)$ has focus $F$, directrix $\Delta$, focal parameter $p$; $H$ is the foot of $F$ on $\Delta$; $O$ is the midpoint of $HF$, ray $Ox$ along $OF$.
a) Give $F$ and the equation of $\Delta$.
b) Explain why $M \in (P) \iff \sqrt{\left(x - \dfrac{p}{2}\right)^2 + y^2} = \left|x + \dfrac{p}{2}\right|$.`),
    T(r`$HF = p$.
Vế trái là $MF$, vế phải là $d(M, \Delta)$.`, r`$HF = p$.
The left side is $MF$, the right side is $d(M, \Delta)$.`),
    T(r`a) $F\left(\dfrac{p}{2}; 0\right)$, $\Delta: x = -\dfrac{p}{2}$.
b) $M \in (P) \iff MF = d(M, \Delta)$, chính là hệ thức đã cho.
Bình phương và rút gọn được $y^2 = 2px$.`, r`a) $F\left(\dfrac{p}{2}; 0\right)$, $\Delta: x = -\dfrac{p}{2}$.
b) $M \in (P) \iff MF = d(M, \Delta)$, which is the given relation.
Squaring and simplifying gives $y^2 = 2px$.`)),
  it('vd5', 53, 'muc-3', 'vd', 'standard', T('Ví dụ 5', 'Example 5'),
    T(r`Cho $(P): y^2 = x$.
a) Tìm tiêu điểm, đường chuẩn.
b) Tìm các điểm trên $(P)$ cách $F$ một khoảng bằng 3.`, r`Let $(P): y^2 = x$.
a) Find the focus and directrix.
b) Find the points of $(P)$ at distance 3 from $F$.`),
    T(r`$2p = 1$.
Dùng $MF = d(M, \Delta)$.`, r`$2p = 1$.
Use $MF = d(M, \Delta)$.`),
    T(r`a) $p = \dfrac{1}{2}$, $F\left(\dfrac{1}{4}; 0\right)$, $\Delta: x = -\dfrac{1}{4}$.
b) $MF = d(M, \Delta) = x_0 + \dfrac{1}{4} = 3$ (vì $x_0 \ge 0$) nên $x_0 = \dfrac{11}{4}$.
$y_0 = \pm\dfrac{\sqrt{11}}{2}$. Có hai điểm $\left(\dfrac{11}{4}; \pm\dfrac{\sqrt{11}}{2}\right)$.`, r`a) $p = \dfrac{1}{2}$, $F\left(\dfrac{1}{4}; 0\right)$, $\Delta: x = -\dfrac{1}{4}$.
b) $MF = d(M, \Delta) = x_0 + \dfrac{1}{4} = 3$ (since $x_0 \ge 0$), so $x_0 = \dfrac{11}{4}$.
$y_0 = \pm\dfrac{\sqrt{11}}{2}$. Two points $\left(\dfrac{11}{4}; \pm\dfrac{\sqrt{11}}{2}\right)$.`),
    [{ title: S('y² = x'), xRange: [-1, 5], yRange: [-3, 3], curves: half('sqrt(x)', 0, 5), points: [{ x: 0.25, y: 0, label: 'F' }, { x: 2.75, y: 1.658 }, { x: 2.75, y: -1.658 }] }]),
  it('vdung2', 53, 'muc-3', 'vdung', 'advanced', T('Vận dụng 2: ranh giới giữa đất liền và đảo', 'Application 2: boundary between coast and island'),
    T('Người ta phân định đường ranh giới cách đều đất liền (bờ biển là đường thẳng) và một đảo hình tròn (Hình 7.28). Đường ranh giới có hình gì? Vì sao?', 'A boundary is equidistant from the mainland (a straight coast) and a circular island (Figure 7.28). What shape is it? Why?'),
    T(r`Gọi $O, R$ là tâm và bán kính đảo: $MO - R = MH$.
Dời bờ biển một đoạn $R$ về phía đất liền.`, r`Let $O, R$ be the island's centre and radius: $MO - R = MH$.
Shift the coast a distance $R$ inland.`),
    T(r`$MH = MO - R$ nên $MO = MH + R$.
Gọi $\Delta$ là đường thẳng song song với bờ, cách bờ một khoảng $R$ về phía đất liền. Khi đó $d(M, \Delta) = MH + R = MO$.
Vậy ranh giới thuộc parabol có tiêu điểm $O$, đường chuẩn $\Delta$.`, r`$MH = MO - R$, so $MO = MH + R$.
Let $\Delta$ be parallel to the coast, $R$ units inland. Then $d(M, \Delta) = MH + R = MO$.
So the boundary lies on a parabola with focus $O$ and directrix $\Delta$.`)),
  it('vdung3', 56, 'muc-4', 'vdung', 'standard', T('Vận dụng 3: máy tán sỏi thận', 'Application 3: kidney stone machine'),
    T(r`Gương elip của máy tán sỏi ứng với $\dfrac{x^2}{400} + \dfrac{y^2}{76} = 1$ (cm). Tính khoảng cách từ đầu phát sóng đến viên sỏi (Hình 7.33).`, r`The elliptical reflector is $\dfrac{x^2}{400} + \dfrac{y^2}{76} = 1$ (cm). Find the distance from the wave source to the stone (Figure 7.33).`),
    T('Đầu phát và viên sỏi đặt tại hai tiêu điểm.', 'The source and the stone are at the two foci.'),
    T(r`$c = \sqrt{400 - 76} = 18$.
Khoảng cách cần tìm là $2c = 36$ cm.`, r`$c = \sqrt{400 - 76} = 18$.
The distance is $2c = 36$ cm.`)),
  it('bt-7-19', 56, 'muc-1', 'bt', 'basic', T('Bài 7.19', 'Exercise 7.19'),
    T(r`Cho elip $\dfrac{x^2}{36} + \dfrac{y^2}{9} = 1$. Tìm tiêu điểm và tiêu cự.`, r`Find the foci and focal distance of $\dfrac{x^2}{36} + \dfrac{y^2}{9} = 1$.`),
    S(r`$c^2 = 36 - 9$`),
    T(r`$c = \sqrt{27} = 3\sqrt{3}$.
$F_1(-3\sqrt{3}; 0)$, $F_2(3\sqrt{3}; 0)$, tiêu cự $6\sqrt{3}$.`, r`$c = \sqrt{27} = 3\sqrt{3}$.
$F_1(-3\sqrt{3}; 0)$, $F_2(3\sqrt{3}; 0)$, focal distance $6\sqrt{3}$.`)),
  it('bt-7-20', 56, 'muc-2', 'bt', 'basic', T('Bài 7.20', 'Exercise 7.20'),
    T(r`Cho hypebol $\dfrac{x^2}{7} - \dfrac{y^2}{9} = 1$. Tìm tiêu điểm và tiêu cự.`, r`Find the foci and focal distance of $\dfrac{x^2}{7} - \dfrac{y^2}{9} = 1$.`),
    S(r`$c^2 = 7 + 9$`),
    T(r`$c = 4$.
$F_1(-4; 0)$, $F_2(4; 0)$, tiêu cự $8$.`, r`$c = 4$.
$F_1(-4; 0)$, $F_2(4; 0)$, focal distance $8$.`)),
  it('bt-7-21', 56, 'muc-3', 'bt', 'basic', T('Bài 7.21', 'Exercise 7.21'),
    T(r`Cho parabol $y^2 = 8x$. Tìm tiêu điểm và đường chuẩn.`, r`Find the focus and directrix of $y^2 = 8x$.`),
    S(r`$2p = 8$`),
    T(r`$p = 4$, $F(2; 0)$, đường chuẩn $x = -2$.`, r`$p = 4$, $F(2; 0)$, directrix $x = -2$.`)),
  it('bt-7-22', 56, 'muc-1', 'bt', 'standard', T('Bài 7.22', 'Exercise 7.22'),
    T(r`Lập phương trình chính tắc của elip đi qua $A(5; 0)$ và có một tiêu điểm $F_2(3; 0)$.`, r`Find the standard equation of the ellipse through $A(5; 0)$ with a focus $F_2(3; 0)$.`),
    T(r`Thay toạ độ $A$ để tìm $a$.
$b^2 = a^2 - c^2$.`, r`Substitute $A$ to find $a$.
$b^2 = a^2 - c^2$.`),
    T(r`$\dfrac{25}{a^2} = 1$ nên $a^2 = 25$; $c = 3$ nên $b^2 = 25 - 9 = 16$.
$\dfrac{x^2}{25} + \dfrac{y^2}{16} = 1$.`, r`$\dfrac{25}{a^2} = 1$ so $a^2 = 25$; $c = 3$ so $b^2 = 25 - 9 = 16$.
$\dfrac{x^2}{25} + \dfrac{y^2}{16} = 1$.`)),
  it('bt-7-23', 56, 'muc-3', 'bt', 'standard', T('Bài 7.23', 'Exercise 7.23'),
    T(r`Lập phương trình chính tắc của parabol đi qua $M(2; 4)$.`, r`Find the standard equation of the parabola through $M(2; 4)$.`),
    S(r`$y^2 = 2px$`),
    T(r`$4^2 = 2p \cdot 2$ nên $p = 4$.
Phương trình: $y^2 = 8x$.`, r`$4^2 = 2p \cdot 2$, so $p = 4$.
Equation: $y^2 = 8x$.`)),
  it('bt-7-24', 56, 'muc-2', 'bt', 'advanced', T('Bài 7.24: định vị tàu thuỷ', 'Exercise 7.24: locating a ship'),
    T('Hai trạm A, B cách nhau 300 km cùng phát tín hiệu vận tốc 292 000 km/s. Tàu nhận tín hiệu từ A sớm hơn từ B là 0,0005 s. Tàu thuộc hypebol nào? Viết phương trình chính tắc (đơn vị km).', 'Stations A, B, 300 km apart, send signals at 292,000 km/s at the same moment. A ship receives A’s signal 0.0005 s before B’s. On which hyperbola is the ship? Give its standard equation (km).'),
    T(r`$MB - MA = v \cdot t$.
Chọn $A, B$ làm tiêu điểm, $O$ là trung điểm $AB$.`, r`$MB - MA = v \cdot t$.
Take $A, B$ as foci and $O$ as the midpoint of $AB$.`),
    T(r`$MB - MA = 292\,000 \cdot 0{,}0005 = 146$ km nên $a = 73$.
$2c = 300$ nên $c = 150$; $b^2 = 150^2 - 73^2 = 17\,171$.
Với $A(-150; 0)$, $B(150; 0)$: $\dfrac{x^2}{5329} - \dfrac{y^2}{17171} = 1$, tàu ở nhánh gần $A$ ($x < 0$).`, r`$MB - MA = 292\,000 \cdot 0.0005 = 146$ km, so $a = 73$.
$2c = 300$ so $c = 150$; $b^2 = 150^2 - 73^2 = 17\,171$.
With $A(-150; 0)$, $B(150; 0)$: $\dfrac{x^2}{5329} - \dfrac{y^2}{17171} = 1$, the ship is on the branch near $A$ ($x < 0$).`)),
  it('bt-7-25', 56, 'muc-3', 'bt', 'advanced', T('Bài 7.25: khúc cua parabol', 'Exercise 7.25: a parabolic bend'),
    T('Khúc cua hình parabol từ A đến B, AB = 400 m; đỉnh cách đường thẳng AB 20 m và cách đều A, B (Hình 7.34). Lập phương trình chính tắc khi 1 đơn vị ứng với: a) 1 m; b) 1 km.', 'A parabolic bend from A to B has AB = 400 m; its vertex is 20 m from line AB and equidistant from A and B (Figure 7.34). Find the standard equation when 1 unit is: a) 1 m; b) 1 km.'),
    T(r`Đặt $O$ tại đỉnh, $Ox$ vuông góc $AB$.
Khi đó $B(20; 200)$ (mét).`, r`Put $O$ at the vertex with $Ox$ perpendicular to $AB$.
Then $B(20; 200)$ (metres).`),
    T(r`a) $200^2 = 2p \cdot 20$ nên $p = 1000$: $y^2 = 2000x$.
b) $B(0{,}02; 0{,}2)$: $0{,}04 = 0{,}04p$ nên $p = 1$: $y^2 = 2x$.`, r`a) $200^2 = 2p \cdot 20$, so $p = 1000$: $y^2 = 2000x$.
b) $B(0.02; 0.2)$: $0.04 = 0.04p$, so $p = 1$: $y^2 = 2x$.`)),
  it('eb-loran', 56, 'muc-4', 'eb', 'advanced', T('Em có biết: hệ thống LORAN', 'Did you know: LORAN'),
    T('Vì sao đo độ lệch thời gian của tín hiệu từ các trạm phát lại xác định được vị trí tàu?', 'Why can a ship be located from differences in signal arrival times?'),
    T('Một cặp trạm cho một nhánh hypebol. Cần thêm một cặp nữa.', 'One pair of stations gives one branch. A second pair is needed.'),
    T('Độ lệch thời gian nhân vận tốc cho hiệu khoảng cách đến hai trạm A, B, nên tàu nằm trên một nhánh hypebol.\nThêm trạm C (hoặc cặp C, D) được nhánh thứ hai. Tàu ở giao điểm hai nhánh (Hình 7.35a).', 'Time difference times speed gives the distance difference to A and B, so the ship is on one branch of a hyperbola.\nStation C (or a pair C, D) gives a second branch. The ship is at their intersection (Figure 7.35a).')),
  it('eb-apollonius', 57, 'muc-4', 'eb', 'advanced', T('Em có biết: bài toán Apollonius', 'Did you know: the problem of Apollonius'),
    T('Bài toán Apollonius là gì và liên hệ với các đường conic thế nào?', 'What is the problem of Apollonius and how is it related to conics?'),
    T('Tâm đường tròn tiếp xúc với hai đường tròn cho trước nằm trên đường nào?', 'Where is the centre of a circle tangent to two given circles?'),
    T(r`Đó là bài toán dựng đường tròn tiếp xúc với ba đường tròn cho trước; nói chung có 8 nghiệm hình.
Tâm đường tròn tiếp xúc với hai đường tròn cho trước thuộc một nhánh hypebol hoặc một elip, nên tâm cần tìm là giao của hai conic.
Với ba đường tròn đôi một tiếp xúc ngoài, Descartes cho công thức:
$$\left(\dfrac{1}{r_1} + \dfrac{1}{r_2} + \dfrac{1}{r_3} + \dfrac{1}{r}\right)^2 = 2\left(\dfrac{1}{r_1^2} + \dfrac{1}{r_2^2} + \dfrac{1}{r_3^2} + \dfrac{1}{r^2}\right)$$
Với đường tròn lớn bán kính $R$, thay $+\dfrac{1}{r}$ bằng $-\dfrac{1}{R}$ ở vế trái và $r^2$ bằng $R^2$ ở vế phải.`, r`It asks for circles tangent to three given circles; in general there are 8 solutions.
The centre of a circle tangent to two given circles lies on a hyperbola branch or an ellipse, so the required centre is an intersection of two conics.
For three mutually externally tangent circles Descartes gave:
$$\left(\dfrac{1}{r_1} + \dfrac{1}{r_2} + \dfrac{1}{r_3} + \dfrac{1}{r}\right)^2 = 2\left(\dfrac{1}{r_1^2} + \dfrac{1}{r_2^2} + \dfrac{1}{r_3^2} + \dfrac{1}{r^2}\right)$$
For the large circle of radius $R$, replace $+\dfrac{1}{r}$ by $-\dfrac{1}{R}$ on the left and $r^2$ by $R^2$ on the right.`)),
];

export type Lv = 'nb' | 'th' | 'vd';
const mc = (id: string, lv: Lv, question: Bi, options: string[] | Bi[], correctIndex: number, explanation: Bi) => ({ id, lv, question, options: (options as (string | Bi)[]).map(o => typeof o === 'string' ? S(o) : o), correctIndex, explanation });
const st = (vi: string, en: string, isTrue: boolean, evi: string, een: string) => ({ text: T(vi, en), isTrue, explanation: T(evi, een) });

export const QUIZ = {
  multipleChoice: [
    mc('mcq-1', 'nb', T('Phương trình nào là phương trình chính tắc của elip?', 'Which is a standard equation of an ellipse?'), [r`$\dfrac{x^2}{9} - \dfrac{y^2}{4} = 1$`, r`$\dfrac{x^2}{9} + \dfrac{y^2}{4} = 1$`, r`$y^2 = 4x$`, r`$\dfrac{x^2}{4} + \dfrac{y^2}{9} = 1$`], 1, T(r`Cần $a > b > 0$: $a^2 = 9 > b^2 = 4$.`, r`We need $a > b > 0$: $a^2 = 9 > b^2 = 4$.`)),
    mc('mcq-2', 'nb', T(r`Tiêu điểm của parabol $y^2 = 2px$ là:`, r`The focus of $y^2 = 2px$ is:`), [r`$(p; 0)$`, r`$(0; p)$`, r`$\left(\dfrac{p}{2}; 0\right)$`, r`$\left(-\dfrac{p}{2}; 0\right)$`], 2, S(r`$F\left(\dfrac{p}{2}; 0\right)$.`)),
    mc('mcq-3', 'nb', T('Hypebol là tập hợp điểm M thoả mãn:', 'A hyperbola is the set of points M with:'), [r`$MF_1 + MF_2 = 2a$`, r`$|MF_1 - MF_2| = 2a,\ a < c$`, r`$MF_1 = MF_2$`, r`$MF_1 \cdot MF_2 = 2a$`], 1, T('Theo định nghĩa: trị tuyệt đối của hiệu không đổi.', 'By definition the absolute difference is constant.')),
    mc('mcq-4', 'th', T(r`Tiêu điểm của elip $\dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$ là:`, r`The foci of $\dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$ are:`), [r`$(\pm 5; 0)$`, r`$(\pm 3; 0)$`, r`$(\pm 4; 0)$`, r`$(\pm\sqrt{34}; 0)$`], 2, S(r`$c = \sqrt{25 - 9} = 4$.`)),
    mc('mcq-5', 'th', T(r`Đường chuẩn của parabol $y^2 = 6x$ là:`, r`The directrix of $y^2 = 6x$ is:`), [r`$x = -3$`, r`$x = -\dfrac{3}{2}$`, r`$x = \dfrac{3}{2}$`, r`$y = -\dfrac{3}{2}$`], 1, S(r`$p = 3$, $x = -\dfrac{p}{2} = -\dfrac{3}{2}$.`)),
    mc('mcq-6', 'th', T(r`Hypebol có $a = 3$, tiêu điểm $(\pm 5; 0)$ có phương trình:`, r`The hyperbola with $a = 3$ and foci $(\pm 5; 0)$ is:`), [r`$\dfrac{x^2}{9} - \dfrac{y^2}{25} = 1$`, r`$\dfrac{x^2}{9} + \dfrac{y^2}{16} = 1$`, r`$\dfrac{x^2}{16} - \dfrac{y^2}{9} = 1$`, r`$\dfrac{x^2}{9} - \dfrac{y^2}{16} = 1$`], 3, S(r`$b^2 = c^2 - a^2 = 25 - 9 = 16$.`)),
  ],
  trueFalse: [
    { id: 'tf-1', lv: 'th' as Lv, stem: T(r`Cho $(H): \dfrac{x^2}{16} - \dfrac{y^2}{9} = 1$.`, r`Consider $(H): \dfrac{x^2}{16} - \dfrac{y^2}{9} = 1$.`), statements: [
      st(r`Hai tiêu điểm là $(\pm 5; 0)$.`, r`The foci are $(\pm 5; 0)$.`, true, r`$c = \sqrt{16 + 9} = 5$.`, r`$c = \sqrt{16 + 9} = 5$.`),
      st('Tiêu cự bằng 8.', 'The focal distance is 8.', false, r`Tiêu cự $2c = 10$.`, r`It is $2c = 10$.`),
      st(r`$|MF_1 - MF_2| = 8$ với mọi $M \in (H)$.`, r`$|MF_1 - MF_2| = 8$ for every $M \in (H)$.`, true, r`$2a = 8$.`, r`$2a = 8$.`),
      st(r`Điểm $(0; 3)$ thuộc $(H)$.`, r`The point $(0; 3)$ is on $(H)$.`, false, r`Thay vào được $-1 \ne 1$.`, r`Substituting gives $-1 \ne 1$.`),
    ] },
    { id: 'tf-2', lv: 'vd' as Lv, stem: T(r`Một phòng có mặt bằng là elip $\dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$ (đơn vị: m), tường phản xạ âm.`, r`A room has an elliptical floor plan $\dfrac{x^2}{25} + \dfrac{y^2}{9} = 1$ (metres) with sound-reflecting walls.`), statements: [
      st('Hai tiêu điểm cách nhau 8 m.', 'The foci are 8 m apart.', true, r`$2c = 2\sqrt{25 - 9} = 8$.`, r`$2c = 2\sqrt{25 - 9} = 8$.`),
      st('Âm đi từ một tiêu điểm, phản xạ một lần, đến tiêu điểm kia được 10 m.', 'Sound going from one focus, reflecting once, to the other travels 10 m.', true, r`$2a = 10$.`, r`$2a = 10$.`),
      st('Tại x = 4, tường cách trục lớn 1,8 m.', 'At x = 4 the wall is 1.8 m from the major axis.', true, r`$y = 3\sqrt{1 - \dfrac{16}{25}} = 1{,}8$.`, r`$y = 3\sqrt{1 - \dfrac{16}{25}} = 1.8$.`),
      st('Âm phát từ một tiêu điểm sau khi phản xạ sẽ hội tụ tại tâm phòng.', 'Sound from a focus reflects to the centre of the room.', false, 'Âm hội tụ tại tiêu điểm còn lại.', 'It converges at the other focus.'),
    ] },
  ],
  shortAnswer: [
    { id: 'sa-1', lv: 'th' as Lv, question: T(r`Tiêu cự của elip $\dfrac{x^2}{169} + \dfrac{y^2}{25} = 1$ bằng bao nhiêu?`, r`What is the focal distance of $\dfrac{x^2}{169} + \dfrac{y^2}{25} = 1$?`), answer: '24', acceptedAnswers: ['24'], explanation: S(r`$c = \sqrt{169 - 25} = 12$, $2c = 24$.`) },
    { id: 'sa-2', lv: 'th' as Lv, question: T(r`Hoành độ tiêu điểm của parabol $y^2 = 12x$ là?`, r`What is the x-coordinate of the focus of $y^2 = 12x$?`), answer: '3', acceptedAnswers: ['3'], explanation: S(r`$p = 6$, $F(3; 0)$.`) },
    { id: 'sa-3', lv: 'vd' as Lv, question: T('Cổng hình nửa elip rộng 8 m, cao 3 m. Chiều cao cổng tại điểm cách tâm đáy 2 m là bao nhiêu mét? (Làm tròn đến hàng phần mười.)', 'A half-elliptical gate is 8 m wide and 3 m high. What is its height, in metres, 2 m from the centre of the base? (Round to one decimal place.)'), answer: '2.6', acceptedAnswers: ['2.6', '2,6'], explanation: T(r`$\dfrac{x^2}{16} + \dfrac{y^2}{9} = 1$, $x = 2$: $y = \dfrac{3\sqrt{3}}{2} \approx 2{,}6$.`, r`$\dfrac{x^2}{16} + \dfrac{y^2}{9} = 1$, $x = 2$: $y = \dfrac{3\sqrt{3}}{2} \approx 2.6$.`) },
    { id: 'sa-4', lv: 'vd' as Lv, question: T('Chảo ăng-ten parabol có đường kính miệng 4 m, sâu 0,5 m. Đầu thu đặt tại tiêu điểm, cách đỉnh chảo bao nhiêu mét?', 'A parabolic dish has diameter 4 m and depth 0.5 m. The receiver is at the focus. How far, in metres, is it from the vertex?'), answer: '2', acceptedAnswers: ['2'], explanation: T(r`Điểm $(0{,}5; 2)$ thuộc $y^2 = 2px$ nên $4 = p$. Khoảng cách $\dfrac{p}{2} = 2$ m.`, r`The point $(0.5; 2)$ is on $y^2 = 2px$, so $p = 4$. The distance is $\dfrac{p}{2} = 2$ m.`) },
  ],
};

export const TUTOR_CONTEXT = {
  scope: T('Toán 10 (tập hai) KNTT, Bài 22 Ba đường conic (tr.48–57): định nghĩa, phương trình chính tắc, tiêu điểm, tiêu cự của elip và hypebol; tiêu điểm, đường chuẩn, tham số tiêu của parabol; bài toán thực tế.', 'Grade 10 Mathematics Volume 2, Lesson 22 Conic Sections (pp.48–57): definitions, standard equations, foci and focal distance of ellipses and hyperbolas; focus, directrix and focal parameter of parabolas; real-life problems.'),
  outOfScopeNote: T('Tâm sai, tiếp tuyến của conic, conic tịnh tiến hay xoay là kiến thức mở rộng, cần nói rõ.', 'Eccentricity, tangents, and shifted or rotated conics are extension topics; say so clearly.'),
};
