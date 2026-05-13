# CHƯƠNG 3: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG ĐIỀU HƯỚNG NPC TRONG MÔI TRƯỜNG GAME 2D

Chương này trình bày quá trình phân tích và thiết kế hệ thống mô phỏng điều hướng NPC trong môi trường game 2D bằng thuật toán A\*. Trọng tâm của chương không phải là xây dựng một game engine hoàn chỉnh, mà là thiết kế một nguyên mẫu ứng dụng web có khả năng minh họa rõ cách A\* được áp dụng vào bài toán Game AI. Hệ thống được xây dựng trên bản đồ dạng lưới, trong đó NPC cần tìm đường từ vị trí hiện tại đến mục tiêu, tránh các ô không thể đi qua và cân nhắc chi phí di chuyển của từng loại địa hình.

Trong phạm vi đề tài, A\* được đặt trong chuỗi xử lý điều hướng gồm ba bước: nhận biết trạng thái môi trường, lập kế hoạch đường đi và thực thi chuyển động của NPC. Chương này tập trung vào các quyết định thiết kế ở mức mô hình và kiến trúc: vì sao hệ thống dùng weighted grid, vì sao cần tách path planning khỏi chuyển động hiển thị, cách heuristic và diagonal movement ảnh hưởng đến hành vi tìm đường, cũng như cách benchmark được thiết kế để so sánh A\* với Dijkstra trong cùng điều kiện.

## 3.1. Bối cảnh và mục tiêu của bài toán điều hướng NPC

Trong game 2D, NPC thường phải di chuyển trong một không gian có nhiều ràng buộc. Nhân vật không thể đi xuyên qua tường, không nên chọn đường qua vùng có chi phí cao nếu còn đường khác hợp lý hơn, và cần phản ứng khi mục tiêu hoặc môi trường thay đổi. Nếu chỉ điều khiển NPC di chuyển theo đường thẳng từ điểm hiện tại đến mục tiêu, nhân vật có thể bị kẹt ở vật cản hoặc tạo ra hành vi thiếu tự nhiên. Vì vậy, hệ thống cần một cơ chế tìm đường có khả năng đánh giá nhiều lựa chọn di chuyển và chọn ra lộ trình phù hợp.

Bài toán điều hướng NPC có thể được mô hình hóa thành bài toán tìm đường trên đồ thị. Mỗi ô trên bản đồ 2D tương ứng với một đỉnh, còn khả năng di chuyển từ ô này sang ô lân cận tương ứng với một cạnh. Trong bản đồ đơn giản, mọi ô có thể đi qua có cùng chi phí. Tuy nhiên, trong bối cảnh game, các loại địa hình thường không tương đương. Đường bằng có thể dễ đi, rừng hoặc nước có thể làm NPC di chuyển chậm hơn, núi có thể có chi phí cao, còn tường là vùng không thể đi qua. Do đó, mô hình phù hợp hơn là đồ thị có trọng số, trong đó trọng số phản ánh chi phí di chuyển qua từng ô.

Dijkstra là thuật toán kinh điển để tìm đường đi ngắn nhất trong đồ thị có trọng số không âm, nhưng nó mở rộng không gian tìm kiếm chủ yếu dựa trên chi phí đã đi từ điểm xuất phát, không dùng thông tin về vị trí mục tiêu để định hướng. A\* được lựa chọn vì kết hợp chi phí đã đi với heuristic ước lượng khoảng cách còn lại đến target. Nhờ đó, A\* có xu hướng ưu tiên các node có triển vọng dẫn đến mục tiêu hơn, giảm nỗ lực tìm kiếm trong nhiều tình huống. Mục tiêu thiết kế của hệ thống là giúp NPC tìm đường đến target, tránh wall, xét terrain cost, hiển thị visited nodes, frontier, final path, movement trail và cung cấp benchmark để đo runtime, số node đã duyệt, độ dài đường đi và tổng chi phí đường đi.

## 3.2. Phân tích bài toán trong phạm vi đề tài

Phạm vi của đề tài được giới hạn ở một môi trường game 2D dạng lưới, một NPC và một target. Cách giới hạn này giúp hệ thống tập trung vào bản chất của bài toán tìm đường bằng A\* thay vì mở rộng sang các vấn đề phức tạp khác như collision vật lý, animation nhiều trạng thái, behavior tree hoặc điều phối nhiều agent. Trong mô phỏng, NPC đóng vai trò nhân vật cần điều hướng, còn target đóng vai trò điểm đến. Người dùng có thể thay đổi vị trí NPC, thay đổi vị trí target và chỉnh sửa địa hình để tạo các tình huống tìm đường khác nhau.

Bản đồ được biểu diễn theo dạng tile-based grid. Mỗi tile là một đơn vị không gian rời rạc, có tọa độ hàng và cột; mỗi bước tìm kiếm tương ứng với việc xét một ô, mỗi neighbor tương ứng với một ô lân cận, còn path là danh sách các tọa độ liên tiếp. Điểm quan trọng là bản đồ không chỉ có ô trống và ô tường. Hệ thống có các loại terrain khác nhau: plain, forest, water, mountain và wall. Các terrain passable có chi phí di chuyển khác nhau, còn wall là ô không thể đi qua. Vì vậy, NPC không chỉ cần tìm một đường đi bất kỳ mà cần cân nhắc chi phí tích lũy.

Bài toán trong hệ thống được tách thành hai lớp. Lớp thứ nhất là path planning, tức tìm danh sách waypoint trên grid từ vị trí NPC đến target. Lớp này thuộc về thuật toán A\*, làm việc với tọa độ rời rạc, terrain cost, Open Set, Closed Set và heuristic. Lớp thứ hai là locomotion, tức cách hiển thị NPC di chuyển giữa các waypoint. Lớp này không làm thay đổi kết quả tìm đường, mà giúp chuyển động trên giao diện mượt hơn bằng cách nội suy vị trí hiển thị giữa hai ô liên tiếp.

Các ràng buộc chính của bài toán gồm tính đúng, tính phản hồi và tính quan sát. Tính đúng yêu cầu path không đi qua wall, tôn trọng neighbor hợp lệ và phản ánh chi phí địa hình. Tính phản hồi yêu cầu thao tác của người dùng như kéo target, vẽ terrain hoặc thay đổi heuristic không làm giao diện bị gián đoạn lâu. Tính quan sát yêu cầu hệ thống hiển thị được vì sao thuật toán chọn đường đó, thông qua visited nodes, frontier, path và các chỉ số benchmark.

## 3.3. Phân tích yêu cầu hệ thống

Từ bài toán trên, hệ thống cần đáp ứng nhóm yêu cầu chức năng liên quan trực tiếp đến mô phỏng điều hướng NPC. Trước hết, hệ thống phải cho phép khởi tạo, chọn hoặc tạo bản đồ 2D dạng lưới. Bản đồ có thể đến từ preset hoặc được tạo ngẫu nhiên phục vụ benchmark; mỗi bản đồ cần lưu số hàng, số cột, loại địa hình, chi phí di chuyển và trạng thái passable của từng ô.

Hệ thống phải quản lý được NPC và target. NPC cần có vị trí logic trên grid, vị trí hiển thị để phục vụ nội suy, trạng thái di chuyển và path hiện tại. Target cần có vị trí trên grid và có thể được người dùng thay đổi. Khi NPC hoặc target thay đổi vị trí, hệ thống phải kiểm tra tính hợp lệ của ô được chọn, không cho đặt lên wall và không cho đặt trùng theo cách làm sai bài toán tìm đường.

Hệ thống cũng phải hỗ trợ cấu hình thuật toán. Người dùng cần chọn heuristic gồm Manhattan, Euclidean, Octile và Chebyshev; bật hoặc tắt diagonal movement; chọn quy tắc corner cutting strict hoặc lax; chỉnh diagonal cost multiplier; và điều chỉnh G-Weight, H-Weight để quan sát tác động của chi phí đã đi và heuristic đến hành vi tìm kiếm. Khi target, NPC hoặc terrain thay đổi, hệ thống cần đánh dấu trạng thái cần recalculation và tính lại path nếu auto recalculation được bật.

Ngoài ra, hệ thống phải có công cụ quan sát và benchmark. Người dùng cần nhìn thấy terrain, NPC, target, path hiện tại, visited nodes, frontier và movement trail. Quick comparison cần so sánh A\* và Dijkstra trên bản đồ hiện tại, còn batch benchmark cần chạy nhiều lượt bằng seed để dữ liệu có thể tái lập. Về phi chức năng, hệ thống phải dễ hiểu đối với mục tiêu báo cáo, đủ nhanh để chạy trong trình duyệt, không phụ thuộc backend hoặc game engine thương mại, và giữ điều kiện so sánh thuật toán có kiểm soát.

## 3.4. Thiết kế mô hình môi trường 2D dạng lưới

Môi trường trong đề tài được thiết kế dưới dạng weighted grid. Về mặt lý thuyết, có thể xem bản đồ là đồ thị có trọng số $G = (V, E, w)$, trong đó $V$ là tập các ô trên grid, $E$ là tập quan hệ lân cận có thể di chuyển, và $w$ là hàm chi phí gắn với việc đi qua một ô. Mỗi ô trên bản đồ tương ứng với một cell có tọa độ, loại địa hình, chi phí di chuyển và trạng thái có thể đi qua. Cách biểu diễn này vừa gần với mô hình toán học của A\*, vừa gần với cách nhiều game 2D tile-based tổ chức bản đồ.

Một cell trong mô hình thiết kế có bốn thuộc tính chính: `pos` biểu diễn tọa độ hàng và cột, `terrainType` cho biết ô là plain, forest, water, mountain hay wall, `movementCost` cho biết chi phí khi NPC đi vào ô đó, và `passable` xác định ô có thể đi qua hay không. Plain là địa hình cơ bản với chi phí thấp nhất. Forest, water và mountain tăng dần chi phí, buộc NPC cân nhắc giữa đường ngắn và đường rẻ. Wall có `movementCost = 0` và `passable = false`, tức là ô bị loại khỏi không gian di chuyển.

| Terrain | Vai trò thiết kế | Khả năng đi qua |
| --- | --- | --- |
| Plain | Đường cơ bản, chi phí thấp | Có |
| Forest | Tạo đánh đổi giữa ngắn và rẻ | Có |
| Water | Địa hình chi phí cao | Có |
| Mountain | Địa hình rất tốn chi phí | Có |
| Wall | Vật cản, không thuộc path hợp lệ | Không |

Thiết kế này làm rõ sự khác biệt giữa obstacle và weighted terrain. Nếu chỉ có wall, bài toán chủ yếu là tìm đường tránh vật cản. Khi có terrain cost, bài toán trở thành tìm đường có chi phí nhỏ, trong đó path tốt nhất không nhất thiết là path có ít ô nhất. Điều này giúp báo cáo giải thích rõ hơn vai trò của $g(n)$ trong A\*, vì $g(n)$ không chỉ đếm số bước mà phản ánh tổng chi phí đã tích lũy.

Để thuật toán A\* xử lý bản đồ, world terrain được chuyển thành weight grid. Mỗi cell passable được chuyển thành số dương tương ứng với `movementCost`; wall được xem là ô không hợp lệ cho di chuyển. Trong quá trình sinh neighbor, thuật toán kiểm tra cả biên của grid và trạng thái passable của ô. Nhờ vậy, path được tạo ra không đi ra ngoài bản đồ và không đi xuyên qua wall. Khi người dùng vẽ terrain, hệ thống cập nhật cell tương ứng và đánh dấu path cần được tính lại nếu thay đổi đó ảnh hưởng đến bài toán điều hướng.

## 3.5. Thiết kế lõi tìm đường A\*

Lõi tìm đường được thiết kế quanh thuật toán A\*, trong đó mỗi trạng thái ứng viên là một ô trên grid. Với mỗi node, hệ thống theo dõi ba giá trị quan trọng: $g(n)$, $h(n)$ và $f(n)$. Giá trị $g(n)$ biểu diễn chi phí tốt nhất đã biết từ vị trí NPC đến node hiện tại. Giá trị $h(n)$ là ước lượng heuristic từ node hiện tại đến target. Giá trị $f(n)$ là hàm đánh giá dùng để ưu tiên node trong Open Set. Trong hệ thống, $f(n)$ có thể chịu tác động của G-Weight và H-Weight, nhờ đó người dùng quan sát được sự thay đổi giữa ưu tiên chi phí đã đi và ưu tiên hướng đến mục tiêu.

Open Set là tập các node đã được phát hiện nhưng chưa được mở rộng. Vì A\* luôn cần lấy node có $f(n)$ tốt nhất, Open Set được tổ chức bằng priority queue dựa trên min binary heap. Closed Set là tập các node đã được mở rộng, được dùng để tránh xét lặp. Ở mỗi vòng lặp, thuật toán lấy node có $f(n)$ nhỏ nhất, đánh dấu node đó là visited, sinh neighbor hợp lệ, rồi cập nhật chi phí và quan hệ truy vết nếu tìm được đường tốt hơn tới neighbor.

Thiết kế neighbor hỗ trợ di chuyển bốn hướng hoặc tám hướng. Khi diagonal movement bị tắt, thuật toán chỉ sinh neighbor trực giao. Khi diagonal movement được bật, thuật toán sinh thêm neighbor chéo và nhân chi phí di chuyển chéo với diagonal multiplier, thường là $\sqrt{2}$. Corner cutting được xử lý bằng ba chế độ: none tắt đi chéo, strict chặn đi chéo nếu một trong hai ô cạnh bên là wall, còn lax chỉ chặn khi cả hai ô cạnh bên đều là wall.

Hệ thống hỗ trợ bốn heuristic: Manhattan, Euclidean, Octile và Chebyshev. Manhattan phù hợp với môi trường chỉ di chuyển trực giao; Euclidean phản ánh khoảng cách đường thẳng; Octile thường phù hợp với grid có di chuyển chéo và chi phí chéo gần $\sqrt{2}$; Chebyshev đo khoảng cách theo số bước lớn nhất giữa hai trục. Dijkstra được thiết kế như một trường hợp đặc biệt trên cùng engine tìm đường: khi H-Weight bằng 0, heuristic không còn ảnh hưởng đến $f(n)$, thuật toán chỉ ưu tiên chi phí đã đi từ start. Cần lưu ý rằng A\* không tối ưu tuyệt đối trong mọi cấu hình; khi H-Weight lớn hơn 1 hoặc heuristic không phù hợp, hệ thống có thể biểu diễn Weighted A\* và chấp nhận trade-off về tính tối ưu.

## 3.6. Thiết kế điều hướng và chuyển động NPC

Sau khi lõi tìm đường tạo ra path, hệ thống cần chuyển path đó thành hành vi điều hướng của NPC. Thiết kế tổng quát có thể mô tả bằng chu trình `sense - plan - act`. Ở bước sense, hệ thống đọc trạng thái hiện tại của world, vị trí NPC, vị trí target và cấu hình thuật toán. Ở bước plan, hệ thống chuyển world thành weight grid và gọi A\* để tính danh sách waypoint. Ở bước act, NPC đi theo các waypoint đã được tính, đồng thời cập nhật trạng thái di chuyển trên giao diện.

NPC có hai khái niệm vị trí khác nhau. `position` là vị trí logic trên grid, dùng cho pathfinding và kiểm tra waypoint hiện tại. Đây là tọa độ rời rạc, ví dụ hàng 2 cột 3. `renderPosition` là vị trí dùng để hiển thị, có thể nằm giữa hai ô trong quá trình nội suy. Sự phân biệt này giúp thuật toán vẫn hoạt động trên grid rời rạc, trong khi giao diện có thể hiển thị chuyển động mượt hơn.

Khi NPC đi từ waypoint này sang waypoint kế tiếp, hệ thống tính tiến độ dựa trên thời gian đã trôi qua và tốc độ di chuyển theo đơn vị cells per second. Trong khoảng thời gian đó, `renderPosition` được nội suy giữa ô xuất phát và ô đích; khi tiến độ đạt 100%, `position` logic được cập nhật sang waypoint kế tiếp. `requestAnimationFrame` được dùng để cập nhật chuyển động hiển thị theo frame của trình duyệt. Cơ chế này không biến bài toán thành pathfinding liên tục ở mức pixel; path vẫn là danh sách waypoint trên grid.

Trạng thái của NPC phản ánh tiến trình điều hướng: idle khi chưa chạy, moving khi đang đi theo path, arrived khi đã đến target, no_path khi không tìm được đường hợp lệ, hoặc blocked khi waypoint tiếp theo trở nên không thể đi qua. Khi target, NPC hoặc terrain thay đổi, hệ thống đánh dấu path cần được tính lại. Nếu auto recalculation bật, path được tính lại ngay theo trạng thái mới; nếu không, người dùng có thể chủ động dùng thao tác Repath.

## 3.7. Thiết kế trực quan hóa và công cụ quan sát thuật toán

Một yêu cầu quan trọng của đề tài là làm cho quá trình tìm đường có thể quan sát được. Nếu hệ thống chỉ trả về path cuối cùng, người dùng khó hiểu vì sao A\* chọn đường đó hoặc vì sao A\* khác Dijkstra. Vì vậy, giao diện được thiết kế như một phòng thí nghiệm nhỏ cho thuật toán tìm đường. Grid không chỉ hiển thị địa hình, mà còn hiển thị NPC, target, path, các node đã duyệt, frontier và movement trail.

Trong màn hình mô phỏng chính, thuật ngữ trung tâm là NPC và target. NPC là nhân vật cần di chuyển, target là điểm đến. Điều này phù hợp với chủ đề điều hướng NPC trong game 2D hơn so với cách gọi thuần thuật toán là start và goal. Tuy nhiên, về mặt thuật toán, vị trí NPC vẫn đóng vai trò start node, còn target đóng vai trò goal node. Cách tách thuật ngữ này giúp báo cáo vừa gần với ngữ cảnh Game AI, vừa vẫn liên hệ được với lý thuyết A\*.

Các lớp hiển thị trên grid phục vụ các mục đích khác nhau. Terrain giúp nhận ra chi phí và vật cản; NPC marker cho biết vị trí logic hoặc vị trí nội suy; target marker cho biết điểm đến; path cho biết chuỗi waypoint hiện tại; visited nodes cho biết những ô thuật toán đã mở rộng; frontier cho biết tập node ứng viên; movement trail cho biết lịch sử di chuyển thực tế. Debug overlay giúp người dùng phân biệt giữa kết quả cuối cùng và quá trình tìm kiếm, đồng thời hỗ trợ so sánh cách A\* và Dijkstra mở rộng không gian.

Ngoài simulation board, hệ thống còn có phần Algorithm Visualization để xem từng bước A\* và Dijkstra trên bản đồ hiện tại. Phần này giúp tách hai nhu cầu quan sát: mô phỏng NPC di chuyển theo path và quan sát thuật toán mở rộng node theo từng bước. Thiết kế trực quan hóa cũng cần tránh mô tả sai bản chất dữ liệu: wall là ô vật cản không thể đi qua, không nên gắn cứng với một màu cụ thể; Tick trong simulation là nhịp cập nhật mô phỏng, không phải số bước A\*.

## 3.8. Thiết kế benchmark và tiêu chí đánh giá

Benchmark được đưa vào hệ thống để chuyển nhận xét về A\* từ cảm tính sang định lượng. Trong một bản đồ nhỏ, người dùng có thể nhìn bằng mắt và thấy A\* dường như đi đúng hướng. Tuy nhiên, để đánh giá thuật toán có cơ sở hơn, hệ thống cần đo các chỉ số liên quan đến thời gian thực thi, nỗ lực tìm kiếm, chi phí đường đi và tài nguyên ước lượng. Vì vậy, benchmark là một phần của thiết kế, không chỉ là tính năng phụ của giao diện.

Hệ thống có hai cấp benchmark. Quick comparison chạy A\* và Dijkstra trên trạng thái bản đồ hiện tại, phù hợp khi người dùng vừa chỉnh terrain, target hoặc heuristic. Batch benchmark chạy nhiều lượt trên các bản đồ được sinh bằng seed, giúp dữ liệu có tính tổng quát và tái lập tốt hơn. Nguyên tắc quan trọng là so sánh có kiểm soát: A\* và Dijkstra phải chạy trên cùng grid, cùng vị trí NPC, cùng target và cùng quy tắc diagonal movement. Dijkstra được tạo bằng cách dùng cùng engine nhưng đặt H-Weight bằng 0.

Các chỉ số đánh giá gồm execution time, visited nodes, path length, total cost, max open set size, closed set size, estimated memory và recalculation count. Execution time cho biết tốc độ phản hồi của pathfinding, nhưng trong trình duyệt chỉ số này có thể bị ảnh hưởng bởi môi trường chạy. Vì vậy, nó cần được đọc cùng với visited nodes và max open set size. Visited nodes thường là chỉ số ổn định hơn để thể hiện mức độ tiết kiệm tìm kiếm của heuristic. Path length và total cost giúp kiểm tra liệu thuật toán có tạo path hợp lý theo chi phí hay không.

Estimated memory trong hệ thống là một proxy, không phải phép đo heap thật của trình duyệt. Proxy này dựa trên số node đã duyệt, kích thước Open Set lớn nhất và độ dài path, đủ để so sánh tương đối A\* và Dijkstra trong phạm vi báo cáo. Benchmark cũng không nên khẳng định trước A\* luôn nhanh hơn Dijkstra trong mọi trường hợp, vì kết quả còn phụ thuộc bản đồ, chi phí địa hình, heuristic, diagonal rule và trọng số.

## 3.9. Giới hạn thiết kế và định hướng mở rộng

Thiết kế hiện tại được chủ động giới hạn để phù hợp với phạm vi đề tài. Hệ thống chỉ mô phỏng một NPC và một target, chưa xử lý nhiều NPC cùng di chuyển trong một không gian. Điều này giúp tập trung vào A\* và tránh các vấn đề bổ sung như tránh va chạm giữa nhiều agent, chia sẻ tài nguyên đường đi hoặc điều phối nhóm. Bản đồ cũng là grid rời rạc, không phải môi trường liên tục có hình học phức tạp.

Môi trường trong hệ thống có thể thay đổi qua thao tác người dùng, nhưng chưa phải dynamic obstacle thời gian thực theo nghĩa đầy đủ của game. Khi terrain hoặc target thay đổi, hệ thống tính lại path, nhưng chưa có cơ chế dự đoán vật cản di chuyển, chưa có replanning theo nhiều tác nhân độc lập và chưa có steering behavior để né tránh ở mức chuyển động liên tục. Chuyển động NPC được nội suy giữa waypoint, chưa phải animation hoặc physics controller hoàn chỉnh.

Các giới hạn trên không làm giảm giá trị của đề tài, vì mục tiêu chính là ứng dụng và minh họa A\* trong điều hướng NPC. Tuy nhiên, chúng tạo ra các hướng mở rộng rõ ràng: hỗ trợ nhiều NPC, so sánh thêm thuật toán như Greedy Best-First Search hoặc Jump Point Search, bổ sung path smoothing, xây dựng dynamic obstacle di chuyển theo thời gian, hoặc nghiên cứu hierarchical pathfinding cho bản đồ lớn hơn. Benchmark cũng có thể được mở rộng để chạy nhiều thuật toán trên cùng tập bản đồ và lưu lịch sử kết quả lâu dài.
