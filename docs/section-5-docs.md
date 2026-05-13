# CHƯƠNG 5. CÀI ĐẶT VÀ ĐÁNH GIÁ THỰC NGHIỆM

Chương này trình bày quá trình cài đặt hệ thống và phương pháp đánh giá thực nghiệm thuật toán A* trong bài toán điều hướng NPC trên bản đồ lưới 2D. Khác với chương giới thiệu sản phẩm, nội dung chương này tập trung vào khía cạnh kỹ thuật: môi trường triển khai, kiến trúc hệ thống, mô hình dữ liệu, cách cài đặt thuật toán, cơ chế benchmark và phương pháp xử lý số liệu.

Mục tiêu chính của chương là làm rõ cách hệ thống được xây dựng để bảo đảm hai yêu cầu: mô phỏng được hành vi điều hướng NPC trong môi trường game 2D và thu thập được dữ liệu định lượng để so sánh A* với Dijkstra trong cùng điều kiện thí nghiệm.

## 5.1. Môi trường và phạm vi cài đặt

Hệ thống được cài đặt dưới dạng ứng dụng web phía client, chạy trực tiếp trên trình duyệt. Toàn bộ logic mô phỏng, tính toán đường đi, benchmark và phân tích kết quả được xử lý trong ứng dụng frontend. Hệ thống không sử dụng backend, database hoặc dịch vụ ngoài cho phần mô phỏng và đánh giá thuật toán.

Các công nghệ chính được sử dụng gồm:

| Thành phần | Công nghệ | Vai trò trong hệ thống |
| --- | --- | --- |
| Ngôn ngữ lập trình | TypeScript | Mô tả rõ kiểu dữ liệu cho node, grid, terrain, cấu hình thuật toán và kết quả benchmark. |
| Giao diện | React | Xây dựng giao diện mô phỏng, control panel, benchmark panel và dashboard phân tích. |
| Định tuyến | React Router | Tổ chức route chính của ứng dụng và route phân tích benchmark. |
| Xử lý nền | Web Worker | Thực thi batch benchmark độc lập với luồng giao diện chính. |
| Kiểm thử | Vitest | Kiểm thử các hàm xử lý benchmark, phân tích kết quả và lưu/đọc dữ liệu. |
| Lưu tạm | sessionStorage | Lưu kết quả benchmark mới nhất trong phiên làm việc của trình duyệt. |

Phạm vi cài đặt của hệ thống bao gồm:

- Mô phỏng bản đồ game 2D dạng tile-based grid.
- Cài đặt A* và Dijkstra trên cùng mô hình dữ liệu.
- Hỗ trợ địa hình có trọng số và vật cản không thể đi qua.
- Hỗ trợ tùy chọn heuristic, di chuyển chéo và trọng số G/H.
- Hỗ trợ benchmark nhanh trên bản đồ hiện tại và batch benchmark trên nhiều bản đồ sinh ngẫu nhiên có seed.
- Hỗ trợ xuất dữ liệu thực nghiệm dưới dạng CSV/JSON và phân tích bằng dashboard.

Trong chương này không đưa cấu hình phần cứng cụ thể hoặc số liệu benchmark cố định nếu chưa có một bộ kết quả được chọn làm nguồn chính thức. Runtime trong trình duyệt có thể chịu ảnh hưởng bởi JavaScript engine, garbage collection, tải hệ thống và các tab đang mở, do đó phần thực nghiệm tập trung trước hết vào phương pháp đo và cách diễn giải số liệu.

## 5.2. Kiến trúc kỹ thuật

Hệ thống được tổ chức theo các khối chức năng tương đối độc lập. Cách phân tách này giúp phần mô phỏng, thuật toán và benchmark có thể phát triển riêng nhưng vẫn dùng chung mô hình dữ liệu.

| Khối kỹ thuật | Trách nhiệm chính |
| --- | --- |
| Simulation reducer | Quản lý state của mô phỏng: grid, NPC, target, path, cấu hình thuật toán, trạng thái runtime và debug data. |
| Pathfinding service | Thực thi A*/Dijkstra, sinh neighbor, tính chi phí di chuyển, quản lý Open Set/Closed Set và trả về pathfinding result. |
| Map generator | Tạo preset map và random map; trong benchmark sử dụng seed để tái lập bản đồ. |
| Benchmark runner | Chạy quick comparison và batch benchmark, thu thập raw run record và tổng hợp thống kê. |
| Benchmark worker | Chạy batch benchmark ở luồng nền, gửi progress và kết quả cuối về UI. |
| Analysis utilities | Tính các chỉ số phái sinh như speedup, visited reduction, memory reduction, cost delta và optimality. |
| Storage/export | Lưu kết quả benchmark mới nhất vào sessionStorage và xuất dữ liệu CSV/JSON. |

Luồng xử lý chính của mô phỏng có thể mô tả như sau:

1. State hiện tại chứa grid, start, target và cấu hình thuật toán.
2. Pathfinding service nhận dữ liệu này và thực thi thuật toán.
3. Kết quả trả về gồm path, tổng chi phí, số node đã duyệt, frontier/debug data và các chỉ số đo lường.
4. Reducer cập nhật state để giao diện có thể hiển thị trạng thái mới.

Luồng benchmark được tách riêng khỏi luồng mô phỏng:

1. Người dùng cấu hình số lượt chạy, kích thước grid, seed và tham số A*.
2. Benchmark worker nhận cấu hình và chạy độc lập trong nền.
3. Với mỗi iteration, runner sinh cùng một bài toán cho A* và Dijkstra.
4. Runner thu thập kết quả từng thuật toán, tạo raw record và cập nhật thống kê.
5. Worker gửi progress định kỳ và trả về kết quả tổng hợp khi hoàn tất.

Thiết kế này giúp benchmark không làm thay đổi bản đồ đang hiển thị và không phụ thuộc vào animation của NPC. Đây là điểm quan trọng để phép đo tập trung vào chi phí thuật toán thay vì chi phí render giao diện.

## 5.3. Mô hình dữ liệu và bản đồ

### 5.3.1. Biểu diễn grid và node

Bản đồ được biểu diễn dưới dạng ma trận hai chiều gồm `rows x cols` ô. Mỗi ô tương ứng với một node trong bài toán tìm đường. Một node tối thiểu cần thể hiện được:

- Tọa độ hàng và cột.
- Loại địa hình.
- Trạng thái có thể đi qua hay không.
- Chi phí di chuyển tương ứng với địa hình.

Với cách biểu diễn này, bài toán điều hướng NPC được quy về bài toán tìm đường trên đồ thị. Mỗi ô đi được là một đỉnh của đồ thị; quan hệ kề giữa các ô tạo thành cạnh; chi phí cạnh phụ thuộc vào terrain cost và kiểu di chuyển.

### 5.3.2. Terrain cost và vật cản

Hệ thống sử dụng bản đồ có trọng số, tức là không phải mọi bước di chuyển đều có chi phí như nhau. Các terrain như plain, forest, water và mountain có chi phí khác nhau. Điều này làm cho thuật toán phải cân nhắc giữa hai lựa chọn: đi đường ngắn hơn về số ô nhưng qua vùng chi phí cao, hoặc đi đường dài hơn nhưng tổng chi phí thấp hơn.

Riêng wall được xem là ô không thể đi qua. Khi sinh neighbor, các node thuộc loại wall bị loại khỏi danh sách ứng viên. Cách biểu diễn này phù hợp với game 2D dạng lưới, trong đó vật cản như tường, đá hoặc biên map không phải là lựa chọn hợp lệ cho NPC.

### 5.3.3. Start, target và điều kiện hợp lệ

Bài toán tìm đường được xác định bởi ba thành phần: grid, start và target. Start là vị trí hiện tại của NPC, còn target là vị trí đích cần tới. Một lần tính đường chỉ hợp lệ khi:

- Start nằm trong biên grid.
- Target nằm trong biên grid.
- Start và target không nằm trên wall.
- Grid có ít nhất một đường đi hợp lệ nếu xét theo cấu hình di chuyển hiện tại.

Trong benchmark, hệ thống cố gắng sinh bản đồ sao cho tồn tại đường đi từ start đến target. Điều này giúp giảm số trường hợp không có lời giải và làm cho phép đo tập trung hơn vào hiệu quả tìm kiếm của thuật toán.

### 5.3.4. Sinh neighbor và quy tắc di chuyển chéo

Với mỗi node đang xét, pathfinding service sinh danh sách neighbor hợp lệ. Trong cấu hình cơ bản, neighbor gồm bốn hướng: trên, dưới, trái và phải. Khi bật di chuyển chéo, hệ thống bổ sung bốn hướng chéo.

Quy tắc di chuyển chéo ảnh hưởng trực tiếp đến không gian tìm kiếm:

- Nếu không cho phép diagonal movement, NPC chỉ di chuyển theo bốn hướng.
- Nếu cho phép diagonal movement theo chế độ nghiêm ngặt, bước chéo có thể bị chặn khi hai ô kề cạnh tạo thành góc bị wall chặn.
- Nếu cho phép diagonal movement lỏng hơn, NPC có thể đi chéo trong nhiều trường hợp hơn.

Chi phí bước chéo thường lớn hơn bước ngang/dọc vì khoảng cách hình học dài hơn. Do đó, khi tính chi phí di chuyển, hệ thống cần kết hợp terrain cost với hệ số diagonal để phản ánh đúng chi phí tương đối.

## 5.4. Cài đặt A* và Dijkstra

### 5.4.1. Hàm đánh giá của A*

Thuật toán A* được cài đặt dựa trên hàm đánh giá:

```text
f(n) = gWeight * g(n) + hWeight * h(n)
```

Trong đó:

| Thành phần | Ý nghĩa |
| --- | --- |
| `g(n)` | Chi phí tốt nhất đã biết từ start đến node `n`. |
| `h(n)` | Chi phí ước lượng từ node `n` đến target theo heuristic. |
| `f(n)` | Giá trị ưu tiên dùng để chọn node tiếp theo. |
| `gWeight` | Trọng số điều chỉnh ảnh hưởng của chi phí đã đi. |
| `hWeight` | Trọng số điều chỉnh ảnh hưởng của heuristic. |

Với cấu hình A* cổ điển, `gWeight` và `hWeight` thường được đặt sao cho thuật toán cân bằng giữa chi phí đã đi và ước lượng còn lại. Khi tăng `hWeight`, thuật toán có xu hướng ưu tiên các node gần target hơn. Cách này có thể giảm số node mở rộng nhưng có nguy cơ làm mất tính tối ưu nếu heuristic bị khuếch đại quá mức.

### 5.4.2. Open Set, Closed Set và priority queue

Trong quá trình thực thi, A* duy trì hai nhóm dữ liệu chính:

- Open Set: tập node đã được phát hiện nhưng chưa xử lý xong.
- Closed Set: tập node đã được lấy ra xử lý.

Open Set được cài đặt bằng priority queue dạng min-heap. Mỗi lần lặp, thuật toán lấy node có `f(n)` nhỏ nhất ra khỏi Open Set. Cách cài đặt bằng min-heap giúp thao tác lấy node ưu tiên có độ phức tạp tốt hơn so với việc quét tuyến tính toàn bộ danh sách.

Ngoài ra, thuật toán duy trì các bảng dữ liệu phụ:

- `gScore`: chi phí tốt nhất đã biết từ start đến từng node.
- `fScore`: điểm ưu tiên của từng node.
- `parent` hoặc `cameFrom`: node trước đó trên đường đi tốt nhất đã biết.
- `visitedOrder`: thứ tự các node được xử lý, phục vụ debug và đo search effort.
- `maxOpenSetSize`: kích thước lớn nhất của Open Set trong suốt quá trình chạy.

Khi target được lấy ra khỏi Open Set hoặc khi không còn node nào để xét, thuật toán kết thúc. Nếu tìm được target, hệ thống truy ngược qua `parent` để dựng lại path từ target về start.

### 5.4.3. Heuristic

Hệ thống hỗ trợ nhiều heuristic để phù hợp với các chế độ di chuyển khác nhau:

| Heuristic | Đặc điểm sử dụng |
| --- | --- |
| Manhattan | Phù hợp với lưới chỉ di chuyển bốn hướng. |
| Euclidean | Mô phỏng khoảng cách đường thẳng giữa hai điểm. |
| Octile | Phù hợp với lưới có di chuyển chéo và chi phí chéo lớn hơn bước thẳng. |
| Chebyshev | Phù hợp khi số bước lớn nhất theo hai trục là yếu tố chính. |

Heuristic ảnh hưởng mạnh đến số node được mở rộng. Heuristic càng gần chi phí thực còn lại thì A* càng có khả năng tìm đến target nhanh hơn. Tuy nhiên, để đảm bảo tối ưu, heuristic cần không đánh giá vượt quá chi phí thực trong mô hình di chuyển tương ứng.

### 5.4.4. Dijkstra trên cùng engine

Dijkstra được dùng làm baseline trong đánh giá thực nghiệm. Thay vì cài đặt một engine riêng, hệ thống chạy Dijkstra bằng cùng pathfinding service với A*, nhưng đặt `hWeight = 0`. Khi đó:

```text
f(n) = gWeight * g(n)
```

Nếu `gWeight = 1`, giá trị ưu tiên chỉ còn phụ thuộc vào chi phí đã đi. Đây chính là đặc trưng của Dijkstra trong đồ thị có trọng số không âm.

Cách dùng chung engine có hai lợi ích:

- A* và Dijkstra dùng cùng logic sinh neighbor, cùng terrain cost và cùng quy tắc diagonal.
- Kết quả benchmark ít bị sai lệch do khác biệt cài đặt giữa hai thuật toán.

Trong đánh giá thực nghiệm, Dijkstra được xem là baseline về chi phí đường đi. A* được xem là tối ưu trong một run nếu tổng chi phí path của A* bằng với tổng chi phí path của Dijkstra trong ngưỡng sai số cho phép.

### 5.4.5. Điều kiện tối ưu của A*

A* không tự động tối ưu trong mọi cấu hình. Tính tối ưu phụ thuộc vào heuristic và trọng số. Trong trường hợp heuristic admissible và consistent, đồng thời không bị khuếch đại bởi trọng số làm vượt quá chi phí thực, A* có thể trả về đường đi tối ưu.

Khi `hWeight > 1`, hệ thống có thể biểu diễn hành vi gần với Weighted A*. Cấu hình này thường làm thuật toán hướng mạnh hơn về target và có thể giảm thời gian chạy hoặc số node đã duyệt. Tuy nhiên, đổi lại, path trả về có thể có tổng chi phí cao hơn baseline Dijkstra. Vì vậy, benchmark cần ghi nhận cả runtime lẫn cost delta, không chỉ đo tốc độ.

## 5.5. Cơ chế mô phỏng runtime

Runtime simulation là lớp biến kết quả pathfinding thành trạng thái mô phỏng có thể quan sát. Tuy nhiên, trong phạm vi kỹ thuật của chương này, phần runtime được xem chủ yếu là cơ chế cập nhật state và kiểm tra lại đường đi, không phải phần mô tả chi tiết giao diện người dùng.

### 5.5.1. State update

Simulation state lưu các thông tin chính:

- Grid hiện tại.
- Vị trí NPC.
- Vị trí target.
- Path hiện tại.
- Cấu hình thuật toán.
- Trạng thái runtime của NPC.
- Dữ liệu debug như visited nodes, frontier và movement trail.

Khi một action làm thay đổi bài toán tìm đường, reducer cập nhật state tương ứng. Nếu thay đổi đó ảnh hưởng đến path, hệ thống có thể kích hoạt tính lại đường. Cách quản lý này giúp mô phỏng duy trì tính nhất quán giữa dữ liệu thuật toán và trạng thái hiển thị.

### 5.5.2. Repath khi state thay đổi

Repath là thao tác tính lại đường đi từ trạng thái hiện tại của NPC đến target. Cơ chế này cần thiết trong môi trường game vì vị trí NPC, mục tiêu hoặc địa hình có thể thay đổi trong khi mô phỏng đang diễn ra.

Về mặt kỹ thuật, mỗi lần repath gồm các bước:

1. Lấy grid, vị trí NPC hiện tại, target và cấu hình thuật toán từ state.
2. Gọi pathfinding service để tính path mới.
3. Cập nhật path, tổng chi phí, debug data và benchmark metrics vào state.
4. Nếu không tìm được đường, state ghi nhận trạng thái thất bại để runtime không tiếp tục đi theo path cũ không hợp lệ.

Cơ chế này giúp hệ thống mô phỏng gần hơn với bài toán game AI thực tế, trong đó agent cần phản ứng với thay đổi môi trường thay vì chỉ chạy một đường cố định từ đầu đến cuối.

### 5.5.3. Trail và debug overlay như dữ liệu quan sát

Movement trail và debug overlay không làm thay đổi kết quả thuật toán. Chúng là các lớp dữ liệu quan sát được sinh ra từ quá trình chạy:

- Trail ghi lại các vị trí NPC đã đi qua.
- Visited nodes cho biết vùng không gian thuật toán đã mở rộng.
- Frontier/Open Set cho biết các node đang được cân nhắc.
- Path cho biết lời giải cuối cùng được chọn.

Các dữ liệu này có giá trị giải thích thuật toán nhưng không được đưa vào phép đo runtime chính của batch benchmark. Khi benchmark hàng loạt, hệ thống không render từng lớp debug để tránh chi phí giao diện ảnh hưởng đến kết quả đo.

## 5.6. Thiết kế benchmark

Phần benchmark được thiết kế nhằm đánh giá A* và Dijkstra trong điều kiện so sánh công bằng. Hệ thống có hai cấp độ benchmark: quick comparison trên bản đồ hiện tại và batch benchmark chạy nền.

### 5.6.1. Quick comparison

Quick comparison dùng để so sánh tức thời A* và Dijkstra trên cùng trạng thái bản đồ hiện tại. Cả hai thuật toán sử dụng cùng grid, start, target và quy tắc di chuyển. Điểm khác biệt là A* dùng cấu hình heuristic hiện tại, còn Dijkstra dùng cùng engine với `hWeight = 0`.

Chế độ này hữu ích để kiểm tra nhanh một tình huống cụ thể, nhưng chưa đủ để kết luận tổng quát vì kết quả của một bản đồ đơn lẻ có thể bị ảnh hưởng mạnh bởi hình dạng vật cản, vị trí target và phân bố terrain.

### 5.6.2. Batch benchmark

Batch benchmark được thiết kế để thu thập dữ liệu trên nhiều bài toán. Người dùng có thể cấu hình:

| Tham số | Vai trò |
| --- | --- |
| `iterations` | Số lượt benchmark cần chạy. |
| `rows`, `cols` | Kích thước grid của mỗi bài toán. |
| `seed` | Giá trị khởi tạo bộ sinh map để tái lập kết quả. |
| `heuristicName` | Heuristic được dùng cho A*. |
| `diagonal` | Quy tắc di chuyển chéo. |
| `weights` | Trọng số G/H của A*. |

Batch benchmark không cập nhật bản đồ đang hiển thị và không animate NPC. Điều này giúp giảm nhiễu từ giao diện và làm cho phép đo tập trung vào thời gian thực thi thuật toán.

### 5.6.3. Seeded random map

Để kết quả có khả năng tái lập, random map trong benchmark sử dụng bộ sinh số giả ngẫu nhiên có seed. Với cùng seed và cùng cấu hình, hệ thống có thể sinh lại cùng chuỗi bài toán. Đây là điều kiện quan trọng khi cần kiểm tra lại kết quả hoặc so sánh nhiều cấu hình thuật toán trên cùng dữ liệu đầu vào.

Random map cũng được thiết kế để hạn chế trường hợp không có đường đi. Nếu quá nhiều iteration không có lời giải, benchmark sẽ bị lệch vì thời gian đo phản ánh việc phát hiện thất bại hơn là hiệu quả tìm đường. Do đó, việc sinh map cần cân bằng giữa tính ngẫu nhiên và khả năng tạo bài toán hợp lệ.

### 5.6.4. Paired benchmark

Trong mỗi iteration, A* và Dijkstra được chạy trên cùng một bài toán: cùng grid, cùng start, cùng target và cùng quy tắc di chuyển. Thiết kế này được gọi là paired benchmark.

Paired benchmark giúp loại bỏ sai lệch do dữ liệu đầu vào khác nhau. Nếu A* chạy trên một map dễ còn Dijkstra chạy trên một map khó, kết quả so sánh sẽ không có ý nghĩa. Khi cả hai cùng giải một bài toán, các chênh lệch về runtime, visited nodes và memory proxy phản ánh tốt hơn sự khác biệt giữa hai thuật toán.

### 5.6.5. Warm-up và progress/cancel

Runtime trong JavaScript có thể chịu ảnh hưởng bởi JIT compilation. Vì vậy, benchmark runner có thể thực hiện một số lượt warm-up nhẹ trước khi đo chính thức. Warm-up không nhằm tạo số liệu báo cáo, mà nhằm giúp môi trường thực thi ổn định hơn trước khi thu thập kết quả.

Batch benchmark chạy trong Web Worker để không chặn main thread. Worker chỉ gửi progress theo khoảng thời gian hoặc theo số lượng iteration nhất định, thay vì gửi kết quả sau từng phép tính nhỏ. Cách này giảm chi phí truyền thông điệp giữa worker và UI. Cơ chế cancel cho phép dừng benchmark đang chạy mà không làm hỏng trạng thái mô phỏng chính.

## 5.7. Xử lý số liệu

### 5.7.1. Raw metrics

Mỗi lần chạy thuật toán sinh ra một nhóm metric cơ bản:

| Metric | Ý nghĩa |
| --- | --- |
| Runtime | Thời gian thực thi thuật toán, thường tính bằng milliseconds. |
| Visited nodes | Số node đã được lấy ra xử lý, phản ánh nỗ lực tìm kiếm. |
| Max open set | Kích thước lớn nhất của Open Set trong quá trình chạy. |
| Path length | Số node trong path trả về. |
| Total cost | Tổng chi phí đường đi theo terrain cost và quy tắc di chuyển. |
| Estimated memory | Ước lượng chi phí bộ nhớ dựa trên số lượng dữ liệu thuật toán phải duy trì. |

Runtime phản ánh tốc độ thực thi, trong khi visited nodes và max open set phản ánh đặc điểm tìm kiếm độc lập hơn với máy chạy. Total cost được dùng để kiểm tra chất lượng lời giải, đặc biệt khi A* được cấu hình với heuristic có trọng số cao.

### 5.7.2. Estimated memory

Estimated memory là chỉ số ước lượng, không phải phép đo heap memory thực của trình duyệt. Chỉ số này được xây dựng từ các đại lượng như số node đã duyệt, kích thước Open Set, Closed Set và độ dài path.

Lý do sử dụng memory proxy là vì bộ nhớ thực trong JavaScript chịu ảnh hưởng bởi nhiều yếu tố khó kiểm soát như garbage collection, object layout, engine runtime và công cụ profiling. Trong phạm vi so sánh thuật toán, estimated memory vẫn có ý nghĩa vì nó phản ánh quy mô dữ liệu mà thuật toán cần quản lý.

### 5.7.3. Thống kê tổng hợp

Sau khi batch benchmark hoàn tất, hệ thống tổng hợp số liệu theo từng thuật toán. Các thống kê gồm:

- Average: giá trị trung bình.
- Min/max: giá trị nhỏ nhất và lớn nhất.
- p50: trung vị, phản ánh trường hợp điển hình.
- p95: phân vị 95%, phản ánh nhóm trường hợp chậm hoặc tốn tài nguyên hơn.
- Success rate: tỉ lệ lần chạy tìm được path.

Việc sử dụng p50 và p95 giúp kết quả ổn định hơn so với chỉ dùng average. Trong môi trường trình duyệt, một vài run có thể chậm bất thường do garbage collection hoặc tải hệ thống. Average dễ bị kéo lệch bởi outlier, trong khi p50 và p95 giúp mô tả phân phối rõ hơn.

### 5.7.4. Chỉ số so sánh

Để so sánh A* với Dijkstra, hệ thống tính thêm các chỉ số phái sinh:

| Chỉ số | Ý nghĩa |
| --- | --- |
| Speedup | Runtime của Dijkstra chia cho runtime của A*. |
| Visited reduction | Phần trăm node A* giảm được so với Dijkstra. |
| Memory reduction | Phần trăm estimated memory A* giảm được so với Dijkstra. |
| Cost delta percent | Phần trăm chênh lệch tổng chi phí path của A* so với Dijkstra. |
| Optimality rate | Tỉ lệ run mà A* có total cost bằng baseline Dijkstra trong ngưỡng sai số. |

Speedup lớn hơn 1 cho thấy A* nhanh hơn Dijkstra trong run tương ứng. Tuy nhiên, speedup không đủ để kết luận thuật toán tốt hơn nếu total cost tăng đáng kể. Vì vậy, dashboard phân tích cần xem speedup cùng với cost delta và optimality rate.

### 5.7.5. Xuất dữ liệu CSV/JSON

Kết quả benchmark có thể được xuất dưới dạng CSV hoặc JSON. CSV phù hợp để mở bằng bảng tính hoặc công cụ thống kê. JSON phù hợp để lưu cấu trúc đầy đủ hơn, gồm config, thời điểm chạy, summary và raw compact records.

Dữ liệu export giúp việc viết báo cáo thực nghiệm có cơ sở tái kiểm tra. Khi đưa số liệu cụ thể vào báo cáo, cần ghi rõ cấu hình benchmark tương ứng như số iteration, kích thước grid, seed, heuristic, diagonal mode và trọng số G/H.

## 5.8. Thảo luận

### 5.8.1. Nhận xét về A* và search effort

A* thường có khả năng giảm search effort so với Dijkstra khi heuristic phù hợp với mô hình di chuyển. Thay vì mở rộng đều theo chi phí tích lũy như Dijkstra, A* ưu tiên các node có triển vọng gần target hơn. Điều này có thể làm giảm visited nodes và max open set, đặc biệt trong bản đồ lớn hoặc khi target nằm xa start.

Tuy nhiên, mức cải thiện không cố định. Nếu heuristic yếu, bản đồ có nhiều vật cản phức tạp hoặc terrain cost làm đường đi tối ưu phải vòng xa khỏi target, A* có thể phải mở rộng nhiều node hơn dự kiến. Do đó, đánh giá A* cần dựa trên nhiều cấu hình và nhiều bản đồ, không nên chỉ dựa vào một trường hợp đơn lẻ.

### 5.8.2. Trade-off của Weighted A*

Khi tăng trọng số heuristic, A* có xu hướng trở nên tham lam hơn. Trong một số trường hợp, điều này giúp giảm runtime và visited nodes. Tuy nhiên, thuật toán có thể chọn đường đi có tổng chi phí cao hơn Dijkstra.

Vì vậy, việc đánh giá Weighted A* cần nhìn theo trade-off:

- Nếu speedup tăng nhưng cost delta gần bằng 0, cấu hình đó có thể hữu ích.
- Nếu speedup tăng nhưng cost penalty lớn, cấu hình đó không phù hợp với bài toán yêu cầu đường đi tối ưu.
- Nếu optimality rate giảm mạnh, cần cân nhắc giảm `hWeight` hoặc chọn heuristic khác.

Đối với game AI, đôi khi đường đi gần tối ưu nhưng phản hồi nhanh có thể chấp nhận được. Tuy nhiên, trong báo cáo thuật toán, cần phân biệt rõ giữa tối ưu tuyệt đối và đánh đổi hiệu năng.

### 5.8.3. Nhiễu trong benchmark trình duyệt

Benchmark trong trình duyệt có một số nguồn nhiễu:

- JavaScript engine có thể tối ưu mã sau một số lần chạy.
- Garbage collection có thể xảy ra bất kỳ thời điểm nào.
- Main thread và worker chịu ảnh hưởng bởi lịch xử lý của trình duyệt.
- Các tab hoặc tiến trình khác trên máy có thể làm thay đổi runtime.

Vì vậy, runtime nên được xem cùng với các metric cấu trúc như visited nodes, max open set và total cost. Ngoài ra, p50 và p95 nên được ưu tiên hơn một giá trị trung bình đơn lẻ khi mô tả phân phối hiệu năng.

### 5.8.4. Hạn chế hiện tại

Hệ thống hiện tại vẫn có một số hạn chế:

- Chưa đo heap memory thật, chỉ sử dụng estimated memory làm proxy.
- Random map chưa đại diện đầy đủ cho mọi kiểu level design trong game thực tế.
- Mô phỏng chủ yếu dựa trên grid 2D tĩnh, chưa có nhiều NPC hoặc vật cản di chuyển liên tục.
- Benchmark hiện tập trung vào A* và Dijkstra, chưa mở rộng sang các thuật toán khác như Greedy Best-First Search, Jump Point Search hoặc Theta*.
- Dashboard hiện chủ yếu phân tích kết quả benchmark mới nhất; import lại file benchmark để phân tích ngoài phiên làm việc có thể là hướng mở rộng tiếp theo.

Tóm lại, chương này đã trình bày cách hệ thống được cài đặt và cách đánh giá thực nghiệm được thiết kế. Trọng tâm của phần cài đặt là dùng chung mô hình dữ liệu cho A* và Dijkstra, tách benchmark khỏi UI runtime bằng Web Worker, và xử lý kết quả bằng các metric vừa phản ánh tốc độ vừa phản ánh chất lượng lời giải. Cách tiếp cận này giúp kết quả thực nghiệm có cơ sở hơn và giảm trùng lặp với phần giới thiệu sản phẩm ở chương sau.
