Dưới đây là nội dung chi tiết của Chương 3, được biên soạn theo văn phong học thuật, tập trung vào việc phân tích và thiết kế một hệ thống điều hướng NPC (Non-Player Character) thực thụ trong bối cảnh Game AI, kết hợp các cơ sở lý thuyết và tiêu chuẩn đo lường từ các tài liệu đã cung cấp.

---

# CHƯƠNG 3: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG ĐIỀU HƯỚNG NPC TRONG GAME 2D

Chương này tập trung vào việc phân tích, thiết kế kiến trúc và cấu trúc dữ liệu cho một hệ thống điều hướng tự động dành cho NPC trong môi trường game 2D. Thay vì chỉ xem A\* như một công cụ tính toán toán học đơn thuần, hệ thống được thiết kế như một module Trí tuệ nhân tạo (Game AI) độc lập, có khả năng xử lý bài toán tìm đường và điều khiển hành vi di chuyển của nhân vật dựa trên các ràng buộc về mặt không gian và hiệu năng.

## 3.1. Phân tích bài toán điều hướng NPC

Trong các trò chơi điện tử 2D, sự tương tác giữa NPC và môi trường là yếu tố then chốt tạo nên trải nghiệm sống động. Bài toán điều hướng NPC không chỉ đơn giản là tìm ra một đường đi từ điểm A đến điểm B, mà còn phải thỏa mãn các đặc thù của môi trường thời gian thực.

Khi một NPC (ví dụ: kẻ thù truy đuổi người chơi) cần di chuyển, hệ thống phải liên tục tính toán tọa độ để tránh các vật cản (tường, hố sâu) và tìm ra lộ trình ngắn nhất. Khác với các hệ thống định vị GPS hay robot công nghiệp nơi thời gian tính toán có thể được nới lỏng, AI trong game yêu cầu tốc độ phản hồi cực kỳ nhanh để không làm sụt giảm tốc độ khung hình (Frame Rate) của trò chơi. Việc sử dụng thuật toán Dijkstra truyền thống với cơ chế tìm kiếm mù sẽ mở rộng hàng loạt các đỉnh không cần thiết theo dạng vòng tròn đồng tâm, gây lãng phí bộ nhớ và tài nguyên CPU.

Do đó, bài toán đặt ra là cần thiết kế một hệ thống tích hợp thuật toán A\* – một phương pháp tìm kiếm có thông tin (informed search) sử dụng hàm heuristic để định hướng không gian. Cơ chế này giúp thu hẹp đáng kể không gian tìm kiếm, đảm bảo NPC đưa ra quyết định di chuyển tối ưu với độ trễ thấp nhất.

## 3.2. Phân tích yêu cầu hệ thống

Hệ thống điều hướng NPC được thiết kế dựa trên các yêu cầu chức năng và phi chức năng khắt khe nhằm đảm bảo tính linh hoạt khi tích hợp vào Engine game.

- **Yêu cầu chức năng:**
- **Cấu hình môi trường:** Hệ thống cho phép khởi tạo lưới tọa độ 2D (Grid), định nghĩa các điểm di chuyển hợp lệ và các điểm bị chặn (Obstacles/Walls).

- **Giao thức tìm đường:** Cho phép truyền vào tọa độ điểm xuất phát (Start node) của NPC và tọa độ mục tiêu (End node).

- **Tùy biến cơ chế di chuyển:** Hỗ trợ cấu hình di chuyển theo 4 hướng (trực giao) hoặc 8 hướng (cho phép đi chéo). Hệ thống phải cho phép thiết lập hệ số chi phí đi chéo, ví dụ $\sqrt{2} \approx 1.41$ nhằm đảm bảo tính tự nhiên khi NPC di chuyển.

- **Lựa chọn Heuristic:** Hỗ trợ thay đổi linh hoạt giữa khoảng cách Manhattan (cho môi trường 4 hướng) và Euclidean (khi cho phép đi chéo).

- **Yêu cầu phi chức năng:**
- **Hiệu năng (Performance):** Thuật toán phải duy trì thời gian thực thi (Runtime) thấp, đảm bảo không gây ra độ trễ (lag) cho game loop.
- **Tiêu thụ bộ nhớ (Memory Constraint):** Không gian lưu trữ đỉnh đang xét và đã duyệt cần được tối ưu để tránh tràn bộ nhớ trong các bản đồ kích thước lớn.

## 3.3. Thiết kế kiến trúc hệ thống

Để đảm bảo tính linh hoạt, hệ thống điều hướng được thiết kế theo mô hình kiến trúc phân lớp (Layered Architecture), tách biệt hoàn toàn logic AI khỏi phần hiển thị đồ họa của game. Kiến trúc gồm 3 module chính:

1.  **Lớp Môi trường (Environment/Grid Manager):** Đảm nhiệm việc quản lý và biểu diễn không gian game dưới dạng đồ thị toán học $G = (V, E, w)$. Lớp này duy trì một mảng 2D ánh xạ các ô địa hình thực tế thành các Node, lưu trữ trạng thái vật lý của ô đó (có thể đi qua hay bị chặn).

2.  **Lớp Trí tuệ nhân tạo (Pathfinding Core):** Trái tim của hệ thống. Lớp này nhận dữ liệu đầu vào từ Environment Manager, thực thi thuật toán A\* hoặc Dijkstra. Sau khi tính toán, nó sẽ trả về một chuỗi các tọa độ (Waypoints) tạo thành con đường tối ưu.
3.  **Lớp Thực thi (NPC Controller):** Gắn trực tiếp lên nhân vật. Lớp này tiếp nhận danh sách các Waypoints từ Pathfinding Core và xử lý việc di chuyển NPC một cách mượt mà (interpolation/translation) qua từng điểm ảnh cho đến khi chạm đích.

Sự tách biệt này (Rationale) cho phép các nhà phát triển game thay đổi thuật toán tìm đường hoặc thay đổi cách vẽ đồ họa mà không làm hỏng logic của các thành phần còn lại.

## 3.4. Thiết kế cấu trúc dữ liệu

Sức mạnh và tốc độ của A\* phụ thuộc rất lớn vào cấu trúc dữ liệu được sử dụng để duy trì không gian trạng thái. Hệ thống sử dụng các thành phần sau:

- **Lớp Node (Đỉnh):** Mỗi ô trên lưới 2D được biểu diễn bằng một đối tượng `Node`. Đối tượng này chứa:
- Tọa độ không gian $(x, y)$.
- Biến boolean `isWalkable` xác định vật cản.
- Các biến chi phí định tuyến: $g(n)$ (chi phí từ điểm xuất phát), $h(n)$ (chi phí ước lượng đến đích), và $f(n) = g(n) + h(n)$.

- Con trỏ `parent_node` lưu vết Node trước đó để truy xuất ngược (backtrack) đường đi tối ưu khi chạm đích.

- **Hàng đợi ưu tiên (Priority Queue - Min Binary Heap):** Được sử dụng để quản lý tập hợp các Node đang xét (Frontier / Open Set). Việc sử dụng Binary heap cho phép xem Node có giá trị $f(n)$ nhỏ nhất với chi phí $O(1)$, còn thao tác trích xuất Node nhỏ nhất, thêm Node mới hoặc cập nhật độ ưu tiên có chi phí $O(\log |V|)$. Đây là yếu tố quyết định giúp A\* đạt hiệu suất cao trong môi trường game thời gian thực.

- **Tập Đã duyệt (Closed Set):** Sử dụng cấu trúc dữ liệu Hash Set hoặc một mảng boolean 2D tương ứng với kích thước lưới. Cấu trúc này cho phép kiểm tra trạng thái một Node đã được duyệt hay chưa với thời gian $O(1)$, ngăn chặn vòng lặp vô hạn.

## 3.5. Thiết kế cơ chế điều hướng NPC

Cơ chế điều hướng của NPC được chia thành hai giai đoạn: Lập kế hoạch (Planning) và Thực thi (Locomotion).

**Giai đoạn 1: Lập kế hoạch (A\* Pathfinding)**
Khi NPC nhận lệnh truy đuổi hoặc di chuyển, module AI sẽ gọi hàm tìm đường. Thuật toán A\* đánh giá các ô lân cận dựa trên hàm heuristic. Tại đây, hệ thống sẽ kiểm tra cấu hình cơ chế di chuyển:

- Nếu môi trường chỉ cho phép di chuyển dọc/ngang, chi phí cạnh $c(u,v) = 1$ và hàm heuristic được sử dụng là Khoảng cách Manhattan.

- Nếu cho phép đi chéo, chi phí di chuyển chéo sẽ được cấu hình ở mức $\sqrt{2} \approx 1.41$ để biểu thị đường chéo dài hơn cạnh góc vuông, kết hợp với hàm khoảng cách Euclidean. Việc áp dụng chi phí chính xác này đảm bảo tính "chấp nhận được" (admissible) của heuristic, giữ vững tính tối ưu cho con đường.

**Giai đoạn 2: Thực thi di chuyển (Locomotion)**
Khi A\* hoàn tất, một danh sách các Waypoints được trả về. `NPC Controller` sẽ nội suy vị trí hiện tại của NPC và di chuyển nó tịnh tiến về phía Waypoint tiếp theo. Nếu trong quá trình di chuyển, mục tiêu thay đổi vị trí hoặc xuất hiện vật cản mới (Dynamic obstacles), hệ thống sẽ vô hiệu hóa đường đi cũ và gọi lại Giai đoạn 1.

Trong phần cài đặt web, logic điều hướng vẫn hoạt động trên lưới tile-based để bảo toàn tính rõ ràng của thuật toán A\*. Tuy nhiên, vị trí hiển thị của NPC được nội suy bằng `requestAnimationFrame`, giúp mô phỏng chuyển động mượt giữa hai waypoint liên tiếp mà không cần xây dựng một game engine hoàn chỉnh.

## 3.6. Thiết kế giao diện người dùng và Công cụ Debug

Trong quy trình phát triển game, việc sở hữu một giao diện kiểm thử (Editor UI / Debug Interface) là bắt buộc để các nhà thiết kế màn chơi (Level Designers) cân chỉnh AI. Hệ thống điều hướng sẽ đi kèm một giao diện trực quan hóa, cung cấp các tính năng:

- **Tương tác bản đồ:** Cho phép người dùng trực tiếp dùng chuột tạo ra các bức tường cản (Walls - màu xanh đậm), kéo thả vị trí xuất phát (Start) và đích đến (Goal) để giả lập các kịch bản game phức tạp.

- **Hiển thị trực quan quá trình nội tại (Visual Debugging):** Hệ thống có khả năng hiển thị thời gian thực các "đường viền" thuật toán đang mở rộng. Các Node thuộc Frontier (đang xét) và Visited (đã duyệt) được biểu thị bằng các dải màu riêng biệt. Điều này giúp kỹ sư trực tiếp quan sát được hành vi cắt tỉa không gian của A\* nhờ hàm heuristic hoạt động ra sao so với sự lan tỏa vòng tròn của Dijkstra.

- **Bảng điều khiển trọng số:** Cung cấp thanh trượt (slider) để điều chỉnh hệ số G-Weight và H-Weight, cho phép kiểm thử sự thay đổi hành vi của NPC từ việc "khám phá cẩn trọng" sang "tập trung nhắm thẳng mục tiêu".

## 3.7. Thiết kế benchmark và đánh giá hiệu năng

Để chứng minh tính khả thi và sức mạnh của hệ thống khi tích hợp vào game thực tế, hệ thống được trang bị bộ công cụ thu thập dữ liệu (Benchmark) tự động. Quá trình đánh giá được thiết kế dựa trên các chỉ số khoa học máy tính tiêu chuẩn, tiến hành qua các bước so sánh đối chứng trực tiếp giữa A\* và Dijkstra trên cùng một lưới bản đồ.

Các tiêu chí đánh giá trọng tâm bao gồm:

- **Thời gian thực thi (Runtime):** Đo lường bằng phần nghìn giây (ms) tổng thời gian CPU cần thiết để tìm ra đường đi. Chỉ số này chứng minh tốc độ phản hồi của AI. Các nghiên cứu chỉ ra A\* với heuristic tốt có thể cải thiện tốc độ từ $1.37\times$ đến $1.91\times$ so với Dijkstra.

- **Mức tiêu thụ bộ nhớ (Peak Memory):** Đánh giá lượng RAM cực đại hệ thống cấp phát cho Hàng đợi ưu tiên và Danh sách đã duyệt. Trong phạm vi ứng dụng web phục vụ đồ án, hệ thống sử dụng một chỉ số ước lượng bộ nhớ (estimated memory proxy) dựa trên số Node đã duyệt, kích thước Open Set lớn nhất và độ dài đường đi. Mục tiêu là chứng minh A\* không đòi hỏi thêm tài nguyên không gian bất thường so với Dijkstra.

- **Nỗ lực tìm kiếm (Node Expansions):** Số lượng các đỉnh thực tế mà thuật toán phải lấy ra khỏi Hàng đợi để xét. Đây là thước đo cốt lõi chứng minh tính ưu việt của hàm heuristic trong việc thu gọn không gian đồ thị và tối ưu hóa xử lý vòng lặp so với việc lan truyền mù của Dijkstra.

Quá trình benchmark sẽ được thực hiện trên nhiều kịch bản bản đồ (topology) từ trống trải đến mê cung phức tạp nhằm đảm bảo kết luận có tính toàn vẹn và ứng dụng cao.
