CHƯƠNG 6. SẢN PHẨM ỨNG DỤNG
6.1. Giới thiệu sản phẩm
Sản phẩm của đề tài là một hệ thống Knowledge QA theo kiến trúc ANN-only RAG (ANN-centric), bao gồm:
Backend API (FastAPI) phục vụ upload tài liệu, lập chỉ mục (chunk + embed + lưu vector), truy xuất top-k bằng vector search và (tuỳ chọn) tạo sinh câu trả lời.
Database PostgreSQL + pgvector lưu trữ dữ liệu quan hệ và embedding vector, hỗ trợ chỉ mục ANN (HNSW/IVFFlat) nhằm tăng tốc truy vấn.
Frontend web (React + TypeScript) cung cấp giao diện thao tác và quan sát kết quả.
Mục tiêu sử dụng: - Demo luồng RAG end-to-end theo hướng sản phẩm. - Cô lập và đo lường tác động của tầng truy xuất ANN tới chất lượng và hiệu năng. - Tạo nền tảng để mở rộng benchmark và tối ưu hệ thống.
Điểm nổi bật của sản phẩm so với một demo đơn giản: - Có luồng quản lý collection/tài liệu và lưu trữ bền vững. - Có quan sát runtime (metrics p50/p95, số lượt search/index). - Có endpoint benchmark để chạy so sánh nhanh.
6.2. Các chức năng chính
Các chức năng chính của sản phẩm được chia theo nhóm nghiệp vụ:
6.2.1. Quản lý dữ liệu (Data Management)
Tạo collection để tách biệt kho tri thức.
Upload tài liệu dạng txt/md/pdf.
Xem preview nội dung tài liệu sau khi parse.
Index collection: chunking + embedding + lưu vào kho vector.
6.2.2. Tìm kiếm tri thức (Knowledge Search)å
Nhập truy vấn, chọn top-k (ở chế độ Dev UI), bật/tắt tạo sinh câu trả lời.
Nhận danh sách top-k chunk cùng score, văn bản, và liên kết tới document.
Hiển thị latency breakdown theo embed/search/generate/total.
6.2.3. Tạo sinh câu trả lời (Generation)
Ghép top-k chunk thành context.
Gọi LLM để sinh câu trả lời.
Ràng buộc prompt theo nguyên tắc: “chỉ trả lời dựa trên context; nếu không đủ thì nói không đủ”.
6.2.4. Quan sát và benchmark
/metrics: thống kê runtime (p50/p95, counts, error_count).
/health: kiểm tra trạng thái backend và DB.
/benchmark/run: chạy benchmark nhanh trên input documents/queries, xuất avg_latency_ms và recall_at_k.
6.3. Quy trình sử dụng hệ thống
Em mô tả quy trình sử dụng theo đúng workflow trên giao diện frontend.
6.3.1. Bước 1 – Khởi động hệ thống
Thiết lập biến môi trường (tuỳ chọn):
Nếu muốn embedding thật: cấu hình OPENAI_API_KEY.
Nếu muốn tạo sinh thật: cấu hình GROQ_API_KEY.
Khởi động Docker Compose để chạy database, backend, frontend.
Mở trình duyệt truy cập frontend và kiểm tra backend /health nếu cần.
6.3.2. Bước 2 – Tạo collection
Vào trang Data Management.
Nhập tên collection (ví dụ knowledge-base-v1).
Nhấn “Create” để nhận collection_id.
6.3.3. Bước 3 – Upload tài liệu
Chọn collection.
Chọn file (txt/md/pdf).
Nhấn “Upload”.
Hệ thống parse và lưu tài liệu vào DB với trạng thái uploaded.
6.3.4. Bước 4 – Index tài liệu
Nhấn “Index Documents”.
Hệ thống thực hiện:
Chunking theo cấu hình mặc định (size=500, overlap=50) hoặc theo cấu hình request.
Embedding batch.
Lưu vào chunks và chunk_embeddings.
Kết quả trả về gồm số lượng chunk đã index và độ trễ embed/persist/total.
6.3.5. Bước 5 – Tìm kiếm và nhận câu trả lời
Vào trang Knowledge Search.
Nhập câu hỏi.
Nhấn Search.
Hệ thống trả về:
Top-k chunk liên quan.
Câu trả lời (nếu bật generate).
Latency breakdown.
6.3.6. Bước 6 – Quan sát metrics
Vào trang Runtime Metrics.
Nhấn “Load Metrics”.
Theo dõi p50/p95 latency và error_count để đánh giá độ ổn định.
6.4. Các màn hình giao diện chính
Sản phẩm có 3 màn hình chính, tương ứng với 3 page trong frontend.
6.4.1. Màn hình quản lý dữ liệu (Data Management)
Thành phần chính: - Khối tạo collection. - Khối upload tài liệu: chọn collection + chọn file + upload. - Khối index: trigger indexing. - Khối status/trace: hiển thị trạng thái và JSON request/response.
Ý nghĩa đối với đề tài: - Tạo dữ liệu đầu vào ổn định cho thực nghiệm. - Quan sát thời gian indexing (embed/persist) để đánh giá chi phí chuẩn bị dữ liệu.
6.4.2. Màn hình tìm kiếm (Knowledge Search)
Thành phần chính: - Ô nhập query. - Chế độ User UI/Dev UI. - Tuỳ chọn top-k và bật generate (Dev UI). - Vùng hiển thị answer, latency, và danh sách top-k chunk.
Ý nghĩa đối với đề tài: - Trực quan hoá tác động của truy xuất (top-k chunk) tới câu trả lời. - Quan sát nhanh độ trễ embed/search/generate.
6.4.3. Màn hình metrics (Runtime Metrics)
Thành phần chính: - Nút tải metrics. - Kết quả JSON hiển thị p50/p95 latency và số lượng calls.
Ý nghĩa đối với đề tài: - Theo dõi tính ổn định của hệ thống trong quá trình chạy thực nghiệm.
6.5. Khả năng ứng dụng thực tế
Sản phẩm có thể ứng dụng vào các bối cảnh sau:
6.5.1. Trợ lý tri thức nội bộ
Doanh nghiệp lưu các tài liệu quy trình, FAQ, guideline.
Người dùng đặt câu hỏi và hệ thống truy xuất ngữ cảnh + tạo sinh câu trả lời.
Dễ triển khai nội bộ vì có thể chạy Docker Compose.
6.5.2. Hỗ trợ học tập và tra cứu tài liệu
Tạo collection theo môn học hoặc chủ đề.
Upload giáo trình/tài liệu.
Hỏi đáp và nhận trích đoạn liên quan.
6.5.3. Hỗ trợ nghiên cứu
Tập trung vào truy xuất nhanh nội dung liên quan trong kho tài liệu.
Dễ mở rộng thành “bảng điều khiển benchmark” cho ANN trong nhiều tình huống.
6.5.4. Tìm kiếm ngữ nghĩa trong hệ thống văn bản
Với yêu cầu truy xuất ANN-only, hệ thống phù hợp như một “semantic search service” có khả năng mở rộng.
6.6. Khả năng mở rộng và thương mại hóa
6.6.1. Mở rộng kỹ thuật
Các hướng mở rộng kỹ thuật vẫn có thể giữ nguyên ràng buộc ANN-only:
Hoàn thiện và tối ưu nhiều lựa chọn ANN:
Tuning tham số HNSW/IVFFlat (n_probe, lists, ef, M, v.v.).
Bổ sung các backend ANN thư viện ngoài (FAISS, hnswlib) ở chế độ benchmark/in-app.
Indexing nâng cao:
Index incremental (chỉ index phần mới).
Background jobs (Celery/RQ) để index async, tránh chặn request.
Tối ưu truy vấn:
Cache embedding cho query lặp.
Giới hạn/chuẩn hoá context length trước khi gửi sang LLM.
Observability:
Xuất metrics theo chuẩn Prometheus.
Trace phân tán (OpenTelemetry).
6.6.2. Mở rộng sản phẩm
Bổ sung xác thực và phân quyền theo collection.
Bổ sung vai trò quản trị (quản lý collection, xoá dữ liệu, audit log).
Bổ sung dashboard benchmark để quản lý thí nghiệm và lưu lịch sử kết quả.
6.6.3. Khả năng thương mại hóa
Hệ thống có thể đóng gói theo các mô hình: - Triển khai on-premise cho doanh nghiệp (Docker Compose hoặc Kubernetes). - Cung cấp dạng dịch vụ nội bộ (internal platform) phục vụ nhiều team.
Với định hướng đề tài, Em nhấn mạnh giá trị “benchmark & tối ưu ANN cho RAG” như một lợi thế cạnh tranh khi triển khai RAG ở quy mô lớn.
