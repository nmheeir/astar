# CHƯƠNG 6. SẢN PHẨM ỨNG DỤNG

## 6.1. Giới thiệu sản phẩm

Sản phẩm của đề tài là một ứng dụng web mô phỏng điều hướng NPC trong môi trường game 2D, được xây dựng nhằm minh họa và đánh giá thuật toán A\* trong bài toán tìm đường trên bản đồ dạng lưới. Thay vì chỉ trình bày thuật toán dưới dạng lý thuyết hoặc bảng tính toán tĩnh, hệ thống đưa thuật toán vào một ngữ cảnh gần với Game AI thực tế: có NPC, mục tiêu, địa hình, vật cản, cơ chế tính lại đường đi và bộ công cụ đo lường hiệu năng.

Ứng dụng bao gồm các thành phần chính:

- Frontend web sử dụng React và TypeScript, cung cấp giao diện mô phỏng bản đồ, điều khiển NPC, cấu hình thuật toán và quan sát kết quả.
- Lõi tìm đường sử dụng thuật toán A\* trên lưới trọng số, đồng thời hỗ trợ Dijkstra như thuật toán nền tảng để so sánh đối chứng.
- Hệ thống mô phỏng NPC cho phép nhân vật di chuyển theo danh sách waypoint do thuật toán trả về, có nội suy vị trí để tạo cảm giác chuyển động liên tục giữa các ô.
- Hệ thống benchmark cho phép đo thời gian thực thi, số node đã duyệt, kích thước Open Set, độ dài đường đi, tổng chi phí đường đi và bộ nhớ ước lượng.
- Dashboard phân tích benchmark giúp trực quan hóa sự khác biệt giữa A\* và Dijkstra thông qua các chỉ số tốc độ, nỗ lực tìm kiếm và mức đánh đổi về tính tối ưu.

Mục tiêu sử dụng của sản phẩm là:

- Minh họa trực quan cách A\* được ứng dụng để điều hướng NPC trong game 2D.
- Cho phép người dùng tương tác với bản đồ, thay đổi vật cản, địa hình và vị trí mục tiêu để quan sát việc tính lại đường đi.
- Tạo môi trường thực nghiệm định lượng để so sánh A\* với Dijkstra trên cùng điều kiện bản đồ.
- Hỗ trợ xuất dữ liệu benchmark dưới dạng CSV/JSON để phục vụ báo cáo và phân tích kết quả.

Điểm nổi bật của sản phẩm so với một demo thuật toán đơn giản là hệ thống không chỉ hiển thị đường đi cuối cùng, mà còn mô phỏng toàn bộ bối cảnh sử dụng trong Game AI: bản đồ có trọng số, NPC có trạng thái di chuyển, mục tiêu có thể kéo thả, vật cản có thể thay đổi động, và thuật toán có thể được đánh giá qua benchmark hàng loạt.

## 6.2. Các chức năng chính

Các chức năng chính của sản phẩm được chia theo nhóm nghiệp vụ và mục tiêu sử dụng.

### 6.2.1. Mô phỏng bản đồ game 2D

Hệ thống biểu diễn môi trường game dưới dạng lưới hai chiều. Mỗi ô trên bản đồ tương ứng với một loại địa hình và có chi phí di chuyển riêng:

- Plain: địa hình cơ bản, chi phí thấp.
- Forest: địa hình rừng, chi phí cao hơn plain.
- Water: địa hình nước, chi phí di chuyển lớn hơn.
- Mountain: địa hình núi, chi phí cao, buộc thuật toán cân nhắc đường vòng.
- Wall: vật cản không thể đi qua.

Người dùng có thể chọn các preset bản đồ có sẵn như bản đồ trống, bản đồ có địa hình trọng số, hành lang mê cung hoặc bản đồ phục vụ minh họa vật cản động. Ngoài ra, hệ thống có chức năng random map để tạo bản đồ ngẫu nhiên nhưng vẫn đảm bảo tồn tại một hành lang hợp lệ từ NPC đến mục tiêu.

### 6.2.2. Điều khiển NPC và mục tiêu

Sản phẩm mô phỏng một NPC di chuyển từ vị trí xuất phát đến mục tiêu. Người dùng có thể:

- Kéo thả vị trí NPC trên bản đồ.
- Kéo thả vị trí mục tiêu.
- Chọn chế độ di chuyển mục tiêu hoặc vẽ địa hình.
- Bật/tắt vệt di chuyển để quan sát lịch sử chuyển động của NPC.
- Chạy mô phỏng liên tục hoặc từng bước thông qua các nút Start, Pause, Step và Repath.

Khi NPC hoặc mục tiêu thay đổi vị trí, hệ thống có thể tự động tính lại đường đi nếu chế độ auto recalculation được bật. Điều này mô phỏng tình huống trong game khi người chơi di chuyển hoặc môi trường thay đổi, buộc AI phải cập nhật quyết định điều hướng.

### 6.2.3. Cấu hình thuật toán tìm đường

Hệ thống cho phép người dùng điều chỉnh các tham số ảnh hưởng trực tiếp đến hành vi của thuật toán:

- Chọn heuristic: Manhattan, Euclidean, Octile hoặc Chebyshev.
- Cấu hình di chuyển chéo: không cho phép, strict hoặc permissive.
- Điều chỉnh hệ số chi phí di chuyển chéo.
- Điều chỉnh G-Weight, tức mức độ ưu tiên chi phí đã đi từ NPC.
- Điều chỉnh H-Weight, tức mức độ ưu tiên heuristic hướng đến mục tiêu.

Với cấu hình mặc định, hệ thống vận hành theo A\* cổ điển. Khi H-Weight bằng 0, thuật toán trở thành Dijkstra, do không còn sử dụng heuristic để định hướng tìm kiếm. Khi H-Weight lớn hơn 1, hệ thống có thể biểu diễn Weighted A\*, giúp tìm đường nhanh hơn trong nhiều trường hợp nhưng có khả năng đánh đổi tính tối ưu.

### 6.2.4. Trực quan hóa đường đi và dữ liệu debug

Giao diện mô phỏng không chỉ hiển thị đường đi cuối cùng mà còn cung cấp debug overlay để quan sát quá trình tìm kiếm:

- Path: đường đi hiện tại từ NPC đến mục tiêu.
- Visited nodes: các node đã được thuật toán duyệt.
- Frontier/Open Set: các node đang được cân nhắc trong hàng đợi ưu tiên.
- Movement trail: vệt di chuyển thực tế của NPC.

Các lớp hiển thị này giúp người dùng hiểu rõ hơn sự khác biệt giữa việc tìm kiếm có định hướng của A\* và việc lan tỏa rộng hơn của Dijkstra.

### 6.2.5. Benchmark A\* và Dijkstra

Sản phẩm có hai cấp độ benchmark:

- Benchmark nhanh trên bản đồ hiện tại: so sánh A\* và Dijkstra trong cùng một trạng thái bản đồ, cùng vị trí NPC và cùng mục tiêu.
- Batch benchmark: chạy nhiều lượt benchmark nền bằng Web Worker, cho phép chọn số lần chạy, kích thước lưới và seed sinh bản đồ.

Các chỉ số được thu thập gồm:

- Execution Time: thời gian thực thi tính bằng milliseconds.
- Visited Nodes: số lượng node đã duyệt, phản ánh nỗ lực tìm kiếm.
- Max Open Set Size: kích thước lớn nhất của hàng đợi ưu tiên.
- Path Length: số ô trong đường đi trả về.
- Total Cost: tổng chi phí đường đi trên địa hình có trọng số.
- Estimated Memory: bộ nhớ ước lượng dựa trên số node đã duyệt, kích thước Open Set và độ dài đường đi.
- Optimality Rate: tỷ lệ các lượt chạy mà A\* trả về đường đi có chi phí không lớn hơn Dijkstra.

Việc chạy batch benchmark trong Web Worker giúp quá trình đo lường không làm đóng băng giao diện chính, phù hợp với yêu cầu trải nghiệm của một ứng dụng web tương tác.

### 6.2.6. Dashboard phân tích kết quả benchmark

Sau khi batch benchmark hoàn tất, kết quả được lưu tạm trong sessionStorage và có thể mở trong route `/benchmark-analysis`. Dashboard phân tích cung cấp các biểu đồ Canvas và bảng dữ liệu để làm rõ quan hệ giữa tốc độ và tính tối ưu:

- KPI tổng hợp: speedup trung bình, speedup trung vị, phần trăm node tiết kiệm, optimality rate và mức cost penalty lớn nhất.
- Scatter chart: biểu diễn quan hệ giữa speedup và cost penalty cho từng lượt benchmark.
- Histogram speedup: quan sát phân phối mức tăng tốc của A\* so với Dijkstra.
- Histogram cost penalty: quan sát mức đánh đổi chi phí đường đi khi A\* không tối ưu.
- Comparison bars: so sánh p50/p95 runtime, visited nodes và estimated memory giữa A\* và Dijkstra.
- Run inspector: bảng top các lượt chạy bất thường hoặc không tối ưu, hỗ trợ sắp xếp theo cost penalty, speedup hoặc visited saved.

Kết quả benchmark cũng có thể được xuất ra CSV hoặc JSON để phục vụ phân tích ngoài hệ thống hoặc đưa vào báo cáo thực nghiệm.

## 6.3. Quy trình sử dụng hệ thống

Quy trình sử dụng hệ thống được thiết kế theo workflow trực tiếp trên giao diện frontend.

### 6.3.1. Bước 1 - Khởi động hệ thống

Người dùng cài đặt dependencies và khởi động ứng dụng web. Trong môi trường phát triển, hệ thống có thể chạy bằng lệnh:

```bash
pnpm install
pnpm run dev
```

Sau khi ứng dụng khởi động, người dùng mở trình duyệt và truy cập giao diện mô phỏng. Hệ thống không yêu cầu backend, database hoặc API key bên ngoài, vì toàn bộ logic mô phỏng, tìm đường và benchmark được xử lý trong ứng dụng web.

### 6.3.2. Bước 2 - Chọn hoặc tạo bản đồ

Người dùng vào khu vực Map Preset để chọn một bản đồ có sẵn. Nếu muốn tạo kịch bản mới, người dùng có thể nhấn nút random map để sinh bản đồ ngẫu nhiên.

Ngoài preset và random map, người dùng có thể chuyển sang chế độ Paint để vẽ trực tiếp địa hình hoặc vật cản trên bản đồ. Các ô tường sẽ chặn đường đi, trong khi rừng, nước và núi tạo ra các chi phí di chuyển khác nhau.

### 6.3.3. Bước 3 - Thiết lập NPC, mục tiêu và cấu hình thuật toán

Người dùng có thể kéo thả NPC hoặc mục tiêu đến vị trí mong muốn trên bản đồ. Sau đó, người dùng cấu hình thuật toán thông qua bảng Pathfinding AI:

- Chọn heuristic.
- Chọn chế độ di chuyển chéo.
- Điều chỉnh G-Weight và H-Weight.
- Bật/tắt debug overlay.
- Bật/tắt auto recalculation.

Khi auto recalculation được bật, mỗi thay đổi hợp lệ trên bản đồ sẽ tự động kích hoạt quá trình tính lại đường đi.

### 6.3.4. Bước 4 - Chạy mô phỏng NPC

Người dùng nhấn Start để NPC bắt đầu di chuyển theo đường đi đã tính. Trong quá trình mô phỏng:

- NPC di chuyển qua từng waypoint.
- Đường đi hiện tại được hiển thị trên bản đồ.
- Nếu có thay đổi bản đồ hoặc mục tiêu, hệ thống tính lại đường đi.
- Người dùng có thể Pause để tạm dừng hoặc Step để chạy từng bước.

Chức năng Repath cho phép ép hệ thống tính lại đường đi theo trạng thái hiện tại của bản đồ, kể cả khi NPC chưa bắt đầu di chuyển.

### 6.3.5. Bước 5 - So sánh A\* và Dijkstra trên bản đồ hiện tại

Trong khu vực Benchmark & Analysis, người dùng có thể nhấn Compare để chạy so sánh nhanh giữa A\* và Dijkstra trên cùng bản đồ hiện tại. Hệ thống hiển thị bảng so sánh gồm runtime, visited nodes, path length, open set và estimated memory.

So sánh nhanh này phù hợp để quan sát tức thời sự khác biệt giữa hai thuật toán trong một tình huống cụ thể.

### 6.3.6. Bước 6 - Chạy batch benchmark

Để thu thập dữ liệu có ý nghĩa thống kê hơn, người dùng sử dụng Batch Benchmark:

- Chọn số lượt chạy, mặc định có thể là 1000.
- Chọn kích thước lưới, ví dụ 12x12, 20x20 hoặc 40x40.
- Nhập seed để đảm bảo khả năng tái lập kết quả.
- Nhấn Run Batch.

Hệ thống chạy benchmark nền trong Web Worker. Trong quá trình chạy, giao diện chỉ hiển thị tiến độ, không render từng bản đồ và không làm thay đổi trạng thái mô phỏng đang hiển thị.

### 6.3.7. Bước 7 - Xem dashboard phân tích và xuất dữ liệu

Sau khi batch benchmark hoàn tất, người dùng có thể:

- Xem bảng tổng hợp kết quả ngay trong Benchmark Panel.
- Nhấn Analysis để mở dashboard `/benchmark-analysis`.
- Xuất dữ liệu CSV hoặc JSON để lưu lại kết quả thực nghiệm.

Dashboard phân tích giúp người dùng không chỉ biết A\* nhanh hơn hay chậm hơn, mà còn biết tốc độ đó có đi kèm đánh đổi về chi phí đường đi hay không.

## 6.4. Các màn hình giao diện chính

Sản phẩm có hai nhóm màn hình chính: màn hình mô phỏng điều hướng và màn hình phân tích benchmark.

### 6.4.1. Màn hình mô phỏng NPC Navigation Simulation

Đây là màn hình trung tâm của sản phẩm. Thành phần chính bao gồm:

- Bản đồ lưới 2D hiển thị địa hình, NPC, mục tiêu và đường đi.
- Khu vực Simulation Runtime với các nút Start, Pause, Step, Repath và Reset.
- Khu vực Map Preset để chọn bản đồ hoặc sinh random map.
- Khu vực NPC Config để điều chỉnh chế độ tương tác, chọn địa hình và vẽ map.
- Khu vực Pathfinding AI để cấu hình heuristic, diagonal movement, G/H weight và debug overlay.
- Khu vực Benchmark & Analysis để đo lường và so sánh thuật toán.

Ý nghĩa đối với đề tài là màn hình này đóng vai trò như một phòng thí nghiệm trực quan. Người dùng có thể thay đổi môi trường, quan sát hành vi NPC và đánh giá ảnh hưởng của thuật toán trong thời gian thực.

### 6.4.2. Màn hình benchmark nhanh trong control panel

Màn hình benchmark nhanh nằm trong panel bên phải của trang mô phỏng. Thành phần chính bao gồm:

- Các chỉ số benchmark mới nhất của lần tính đường gần nhất.
- Lịch sử trung bình của một số lần chạy gần đây.
- Nút Compare để so sánh A\* và Dijkstra trên bản đồ hiện tại.
- Bảng so sánh trực tiếp giữa A\* và Dijkstra.

Ý nghĩa của màn hình này là giúp người dùng nhanh chóng nhìn thấy hiệu quả của heuristic trong một kịch bản cụ thể, đặc biệt thông qua số visited nodes và runtime.

### 6.4.3. Màn hình batch benchmark

Batch benchmark được đặt trong cùng khu vực Benchmark & Analysis nhưng có vai trò riêng. Thành phần chính gồm:

- Ô nhập iterations.
- Lựa chọn kích thước lưới.
- Ô nhập seed.
- Nút Run Batch và Cancel.
- Thanh tiến độ.
- Bảng tổng hợp kết quả sau khi hoàn tất.
- Nút Analysis, CSV và JSON.

Ý nghĩa đối với đề tài là batch benchmark cung cấp dữ liệu định lượng đáng tin cậy hơn so với một lần chạy đơn lẻ. Việc dùng seed giúp kết quả có khả năng tái lập, còn việc chạy trong Web Worker giúp giao diện vẫn phản hồi trong quá trình đo lường.

### 6.4.4. Màn hình Benchmark Analysis Dashboard

Màn hình `/benchmark-analysis` là dashboard chuyên dùng để phân tích dữ liệu benchmark. Thành phần chính gồm:

- Header mô tả cấu hình benchmark: số lượt chạy, kích thước bản đồ, seed, heuristic và trọng số.
- KPI strip thể hiện các chỉ số tổng hợp quan trọng.
- Các biểu đồ Canvas để phân tích phân phối speedup, cost penalty và so sánh p50/p95 giữa hai thuật toán.
- Run inspector table để xem các lượt chạy có cost penalty cao hoặc có hành vi bất thường.

Ý nghĩa đối với đề tài là dashboard này chuyển dữ liệu benchmark thô thành insight. Người dùng có thể đánh giá A\* không chỉ qua tốc độ trung bình mà còn qua tính ổn định, mức tiết kiệm node và nguy cơ đánh đổi tối ưu khi thay đổi trọng số heuristic.

## 6.5. Khả năng ứng dụng thực tế

Sản phẩm có thể ứng dụng trong nhiều bối cảnh liên quan đến giảng dạy, phát triển game và nghiên cứu thuật toán.

### 6.5.1. Hỗ trợ giảng dạy thuật toán tìm đường

Ứng dụng giúp sinh viên quan sát trực tiếp cách A\* hoạt động trên bản đồ có vật cản và trọng số. Thay vì chỉ xem giả mã, người học có thể thay đổi heuristic, thay đổi địa hình và quan sát sự khác biệt giữa A\* và Dijkstra.

### 6.5.2. Công cụ minh họa Game AI

Trong phát triển game, pathfinding là một phần quan trọng của AI nhân vật. Sản phẩm có thể dùng để minh họa cách NPC lập kế hoạch đường đi, phản ứng khi mục tiêu thay đổi và xử lý vật cản động. Đây là nền tảng phù hợp để giải thích luồng “sense - plan - act” trong Game AI.

### 6.5.3. Công cụ thử nghiệm level design

Với khả năng vẽ địa hình, tạo vật cản và kéo thả NPC/mục tiêu, sản phẩm có thể đóng vai trò như một công cụ thử nghiệm nhỏ cho level design. Người dùng có thể kiểm tra liệu bố cục bản đồ có khiến NPC bị kẹt, đi vòng quá xa hoặc mở rộng quá nhiều node hay không.

### 6.5.4. Nền tảng benchmark thuật toán

Batch benchmark và dashboard phân tích giúp hệ thống vượt ra ngoài phạm vi demo trực quan. Người dùng có thể chạy nhiều lượt kiểm thử, xuất dữ liệu và phân tích kết quả để đánh giá hiệu năng thuật toán trong nhiều điều kiện khác nhau.

### 6.5.5. Hỗ trợ nghiên cứu và báo cáo thực nghiệm

Kết quả CSV/JSON có thể được sử dụng để lập bảng, vẽ biểu đồ ngoài hệ thống hoặc trích dẫn trong báo cáo. Điều này giúp phần thực nghiệm của đề tài có cơ sở định lượng rõ ràng hơn, đặc biệt khi so sánh runtime, node expansions và memory proxy giữa A\* và Dijkstra.

## 6.6. Khả năng mở rộng và thương mại hóa

### 6.6.1. Mở rộng kỹ thuật

Các hướng mở rộng kỹ thuật của sản phẩm gồm:

- Bổ sung thêm thuật toán tìm đường như Greedy Best-First Search, Jump Point Search hoặc Theta\*.
- Cho phép benchmark nhiều thuật toán trong cùng một lần chạy.
- Bổ sung chế độ lưu lịch sử benchmark thay vì chỉ lưu kết quả gần nhất trong sessionStorage.
- Hỗ trợ import lại file JSON/CSV đã export để mở dashboard phân tích mà không cần chạy benchmark lại.
- Bổ sung bản đồ kích thước lớn hơn và cơ chế sinh map phức tạp hơn.
- Bổ sung profiler chi tiết hơn cho từng giai đoạn: tạo map, tính path, reconstruct path và cập nhật metrics.
- Tối ưu rendering khi số node lớn bằng canvas hoặc WebGL.

### 6.6.2. Mở rộng sản phẩm

Về mặt sản phẩm, hệ thống có thể được phát triển thêm theo các hướng:

- Tạo chế độ classroom mode để giáo viên chuẩn bị trước các kịch bản bản đồ.
- Tạo thư viện bài tập, yêu cầu sinh viên dự đoán hành vi thuật toán trước khi chạy mô phỏng.
- Thêm chế độ so sánh trực quan song song giữa A\* và Dijkstra trên hai bản đồ cùng trạng thái.
- Lưu và chia sẻ cấu hình bản đồ thông qua file hoặc URL.
- Bổ sung phần giải thích tự động cho từng kết quả benchmark để hỗ trợ người học diễn giải số liệu.

### 6.6.3. Khả năng thương mại hóa

Sản phẩm có thể được đóng gói như một công cụ giáo dục hoặc công cụ hỗ trợ phát triển game ở quy mô nhỏ:

- Công cụ học tập trực tuyến cho môn Cấu trúc dữ liệu và Giải thuật, Trí tuệ nhân tạo hoặc Phát triển game.
- Công cụ minh họa thuật toán cho workshop hoặc khóa học về Game AI.
- Prototype cho hệ thống debug pathfinding trong editor nội bộ của game 2D.
- Nền tảng benchmark nhẹ để đánh giá thuật toán tìm đường trên bản đồ lưới.

Với định hướng của đề tài, giá trị cốt lõi của sản phẩm nằm ở khả năng kết hợp giữa mô phỏng trực quan và đánh giá định lượng. Điều này giúp người dùng vừa hiểu được cách A\* vận hành trong bối cảnh NPC navigation, vừa có dữ liệu thực nghiệm để chứng minh hiệu quả của thuật toán so với Dijkstra.
