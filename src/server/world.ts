export const MAPS = {
 "village": {
  "name": "Sơn Thôn",
  "theme": "village"
 },
 "sect": {
  "name": "Cửu Tiêu Tông",
  "theme": "sect"
 },
 "battlefield": {
  "name": "Vực Ngoại Chiến Trường",
  "theme": "battlefield"
 },
 "sea": {
  "name": "Huyết Hải",
  "theme": "sea"
 },
 "cave": {
  "name": "Động Phủ Cá Nhân",
  "theme": "cave"
 },
 "chutuoc": {
  "name": "Hỏa Phượng Quốc",
  "theme": "chutuoc"
 },
 "tuyetvuc": {
  "name": "Tuyết Vực · Luyện Hồn Tông",
  "theme": "tuyetvuc"
 },
 "thienvan": {
  "name": "Thiên Cơ Tinh · Yêu Linh Chi Địa",
  "theme": "thienvan"
 },
 "lathien": {
  "name": "Tinh Hà Vực Tinh Vực · Nhiễm Vân Tinh",
  "theme": "lathien"
 },
 "dongphugioi": {
  "name": "Động Phủ Giới",
  "theme": "dongphugioi"
 },
 "tiencuong": {
  "name": "Thượng Giới Đại Lục",
  "theme": "tiencuong"
 },
 "dapthien": {
  "name": "Cầu Đạp Thiên",
  "theme": "dapthien"
 }
} as const;
export const PORTALS = [
 {
  "id": "p-village-sect",
  "map": "village",
  "x": 800,
  "y": 150,
  "to": "sect",
  "tx": 800,
  "ty": 900,
  "label": "Cửu Tiêu Tông"
 },
 {
  "id": "p-sect-village",
  "map": "sect",
  "x": 800,
  "y": 980,
  "to": "village",
  "tx": 800,
  "ty": 240,
  "label": "Sơn Thôn"
 },
 {
  "id": "p-sect-battle",
  "map": "sect",
  "x": 1450,
  "y": 300,
  "to": "battlefield",
  "tx": 180,
  "ty": 550,
  "label": "Vực Ngoại"
 },
 {
  "id": "p-battle-sect",
  "map": "battlefield",
  "x": 100,
  "y": 550,
  "to": "sect",
  "tx": 1360,
  "ty": 300,
  "label": "Cửu Tiêu Tông"
 },
 {
  "id": "p-battle-sea",
  "map": "battlefield",
  "x": 1480,
  "y": 850,
  "to": "sea",
  "tx": 220,
  "ty": 850,
  "label": "Huyết Hải"
 },
 {
  "id": "p-sea-battle",
  "map": "sea",
  "x": 120,
  "y": 850,
  "to": "battlefield",
  "tx": 1390,
  "ty": 850,
  "label": "Vực Ngoại"
 },
 {
  "id": "p-sea-chutuoc",
  "map": "sea",
  "x": 1450,
  "y": 220,
  "to": "chutuoc",
  "tx": 220,
  "ty": 850,
  "label": "Hỏa Phượng Quốc"
 },
 {
  "id": "p-chutuoc-sea",
  "map": "chutuoc",
  "x": 120,
  "y": 850,
  "to": "sea",
  "tx": 1360,
  "ty": 220,
  "label": "Huyết Hải"
 },
 {
  "id": "p-chutuoc-tuyet",
  "map": "chutuoc",
  "x": 1450,
  "y": 220,
  "to": "tuyetvuc",
  "tx": 220,
  "ty": 850,
  "label": "Tuyết Vực"
 },
 {
  "id": "p-tuyet-chutuoc",
  "map": "tuyetvuc",
  "x": 120,
  "y": 850,
  "to": "chutuoc",
  "tx": 1360,
  "ty": 220,
  "label": "Hỏa Phượng Quốc"
 },
 {
  "id": "p-tuyet-thienvan",
  "map": "tuyetvuc",
  "x": 1450,
  "y": 220,
  "to": "thienvan",
  "tx": 220,
  "ty": 850,
  "label": "Thiên Cơ Tinh"
 },
 {
  "id": "p-thienvan-tuyet",
  "map": "thienvan",
  "x": 120,
  "y": 850,
  "to": "tuyetvuc",
  "tx": 1360,
  "ty": 220,
  "label": "Tuyết Vực"
 },
 {
  "id": "p-thienvan-lathien",
  "map": "thienvan",
  "x": 1450,
  "y": 220,
  "to": "lathien",
  "tx": 220,
  "ty": 850,
  "label": "Tinh Hà Vực"
 },
 {
  "id": "p-lathien-thienvan",
  "map": "lathien",
  "x": 120,
  "y": 850,
  "to": "thienvan",
  "tx": 1360,
  "ty": 220,
  "label": "Thiên Cơ Tinh"
 },
 {
  "id": "p-lathien-dongphu",
  "map": "lathien",
  "x": 1450,
  "y": 220,
  "to": "dongphugioi",
  "tx": 220,
  "ty": 850,
  "label": "Động Phủ Giới"
 },
 {
  "id": "p-dongphu-lathien",
  "map": "dongphugioi",
  "x": 120,
  "y": 850,
  "to": "lathien",
  "tx": 1360,
  "ty": 220,
  "label": "Tinh Hà Vực"
 },
 {
  "id": "p-dongphu-tiencuong",
  "map": "dongphugioi",
  "x": 1450,
  "y": 220,
  "to": "tiencuong",
  "tx": 220,
  "ty": 850,
  "label": "Thượng Giới"
 },
 {
  "id": "p-tiencuong-dongphu",
  "map": "tiencuong",
  "x": 120,
  "y": 850,
  "to": "dongphugioi",
  "tx": 1360,
  "ty": 220,
  "label": "Động Phủ Giới"
 },
 {
  "id": "p-tiencuong-dapthien",
  "map": "tiencuong",
  "x": 1450,
  "y": 220,
  "to": "dapthien",
  "tx": 220,
  "ty": 850,
  "label": "Cầu Đạp Thiên"
 },
 {
  "id": "p-dapthien-tiencuong",
  "map": "dapthien",
  "x": 120,
  "y": 850,
  "to": "tiencuong",
  "tx": 1360,
  "ty": 220,
  "label": "Thượng Giới"
 }
];
export const NPCS = [
 {
  "id": "npc-ly",
  "name": "Diệp Thanh Hòa",
  "role": "Đan sư",
  "map": "village",
  "x": 525,
  "y": 800,
  "color": "#bfe7c8",
  "dialogue": "Đan này cứu được người, không hỏi người đó thuộc phe nào. Linh thảo quanh ruộng đang vào mùa, ta về hái một ít rồi lại đi."
 },
 {
  "id": "npc-vuong",
  "name": "Tàn Hồn",
  "role": "Hồi Ức Châu",
  "map": "village",
  "x": 1330,
  "y": 290,
  "color": "#bfe7df",
  "dialogue": "Ngươi đến rồi. Ta gọi tên ngươi suốt đêm qua, dù ta và ngươi chưa từng gặp nhau."
 },
 {
  "id": "npc-truong",
  "name": "Trưởng Thôn",
  "role": "Sơn Thôn",
  "map": "village",
  "x": 712,
  "y": 585,
  "color": "#d8b078",
  "dialogue": "Đêm qua yêu thú tràn xuống, đúng lúc miếu cổ sau thôn phát sáng. Yêu thỏ còn quanh bìa rừng phía đông, ngươi đuổi bớt giúp bà con."
 },
 {
  "id": "npc-thuong",
  "name": "Thợ Rèn",
  "role": "Lò rèn thôn",
  "map": "village",
  "x": 470,
  "y": 580,
  "color": "#f2d38a",
  "dialogue": "Sau đêm qua nhà nào cũng sập một góc, ta rèn đinh không kịp. Ra bìa rừng thì đánh yêu thỏ trước, linh hồ khó đối phó hơn."
 },
 {
  "id": "npc-tudo",
  "name": "Nam Cung Liệt",
  "role": "Đạo Ảnh · Hỏa Phượng Hỏa",
  "map": "sect",
  "x": 620,
  "y": 360,
  "color": "#ffb08a",
  "dialogue": "Lửa Hỏa Phượng không chỉ để đốt địch, còn để giữ một tia sinh cơ khi nguyên anh sắp tan."
 },
 {
  "id": "npc-hongdiep",
  "name": "Điệp Vũ",
  "role": "Đạo Ảnh · Băng Tốc",
  "map": "sect",
  "x": 980,
  "y": 360,
  "color": "#b9dcff",
  "dialogue": "Tốc độ của băng là khoảnh khắc đối thủ chưa kịp nhận ra mình đã thua."
 },
 {
  "id": "npc-liumi",
  "name": "Tử Mị Nhi",
  "role": "Đạo Ảnh · Mị Thuật",
  "map": "battlefield",
  "x": 520,
  "y": 420,
  "color": "#e7b7ff",
  "dialogue": "Vực Ngoại không có chỗ cho kẻ mềm lòng. Nhưng ảo thuật đôi khi cứu người tốt hơn kiếm."
 },
 {
  "id": "npc-thanhthuy",
  "name": "Thanh Lôi",
  "role": "Đạo Ảnh · Lôi Sát",
  "map": "battlefield",
  "x": 1050,
  "y": 650,
  "color": "#a8c8ff",
  "dialogue": "Lôi đình đến trước tiếng sấm. Ra tay cũng phải như vậy."
 },
 {
  "id": "npc-thacsam",
  "name": "Cự Nham",
  "role": "Đạo Ảnh · Cổ Thần",
  "map": "sea",
  "x": 760,
  "y": 430,
  "color": "#d6a06a",
  "dialogue": "Cổ Thần không cầu thiên đạo ban cho. Cổ Thần tự mở đường bằng thân thể."
 },
 {
  "id": "npc-thienvan",
  "name": "Thiên Cơ Tử",
  "role": "Đạo Ảnh · Nhân Quả",
  "map": "sea",
  "x": 1120,
  "y": 700,
  "color": "#d9d2ff",
  "dialogue": "Mọi lựa chọn đều để lại sợi tơ nhân quả. Chỉ là ngươi chưa nhìn thấy đầu còn lại."
 },
 {
  "id": "npc-hualiquoc",
  "name": "Ma Tiểu Quỷ",
  "role": "Hồn phách dẫn đường",
  "map": "sea",
  "x": 430,
  "y": 650,
  "color": "#b8f2d0",
  "dialogue": "Chủ nhân, Huyết Hải bảo vật nhiều, nhưng yêu thú cũng không ít đâu."
 },
 {
  "id": "npc-chudat",
  "name": "Bạch Kiếm Sinh",
  "role": "Đạo Ảnh · Tiên Kiếm",
  "map": "chutuoc",
  "x": 620,
  "y": 420,
  "color": "#ffffff",
  "dialogue": "Kiếm tiên không tranh danh với đời. Nhưng khi kiếm đã rút, Hỏa Phượng Quốc cũng phải nhường đường."
 },
 {
  "id": "npc-langthienhau",
  "name": "Kim Giáp Hầu",
  "role": "Đạo Ảnh · Chiến Ý",
  "map": "chutuoc",
  "x": 1050,
  "y": 560,
  "color": "#e7bd65",
  "dialogue": "Muốn làm Hỏa Phượng Tử, trước hết phải thắng được chiến ý của chính mình."
 },
 {
  "id": "npc-dontien",
  "name": "Ảnh Vô Tung",
  "role": "Đạo Ảnh · Độn Thuật",
  "map": "tuyetvuc",
  "x": 620,
  "y": 420,
  "color": "#3b4252",
  "dialogue": "Tuyết Vực lạnh không phải vì tuyết, mà vì hồn phách ở đây chưa từng được siêu thoát."
 },
 {
  "id": "npc-dieutichtuyet",
  "name": "Tuyết Vũ Dao",
  "role": "Đạo Ảnh · Tuyết Vũ",
  "map": "tuyetvuc",
  "x": 1050,
  "y": 560,
  "color": "#ffffff",
  "dialogue": "Một đời như tuyết rơi, đẹp nhất là khoảnh khắc chưa chạm đất."
 },
 {
  "id": "npc-tontai",
  "name": "Tôn Thái",
  "role": "Đệ tử Thiên Cơ Tông",
  "map": "thienvan",
  "x": 620,
  "y": 420,
  "color": "#d9d2ff",
  "dialogue": "Thiên Cơ Tinh không thiếu thiên tài. Thiếu nhất là người sống sót sau khi bị thiên tài để mắt."
 },
 {
  "id": "npc-lynguyenphong",
  "name": "Lý Nguyên Phong",
  "role": "Tinh Hà Vực sứ giả",
  "map": "thienvan",
  "x": 1050,
  "y": 560,
  "color": "#a8c8ff",
  "dialogue": "Muốn qua Tinh Hà Vực, trước hết hãy học cách sống sót giữa tinh không."
 },
 {
  "id": "npc-thanhlam",
  "name": "Thanh Lâm",
  "role": "Tiên Quân truyền thừa",
  "map": "lathien",
  "x": 620,
  "y": 420,
  "color": "#b8f2d0",
  "dialogue": "Tiên giới đã vỡ, nhưng truyền thừa của Thanh Lâm vẫn chờ người có duyên."
 },
 {
  "id": "npc-trandao",
  "name": "Trần Đào",
  "role": "Hộ vệ Nhiễm Vân",
  "map": "lathien",
  "x": 1050,
  "y": 560,
  "color": "#f2d38a",
  "dialogue": "Nhiễm Vân Tinh là nhà của chúng ta. Ai muốn xâm phạm, phải bước qua Trần Đào này."
 },
 {
  "id": "npc-chuongton",
  "name": "Chưởng Tôn",
  "role": "Giới Ngoại đại năng",
  "map": "dongphugioi",
  "x": 620,
  "y": 420,
  "color": "#f2d38a",
  "dialogue": "Động Phủ Giới chỉ là một quân cờ. Kẻ đánh cờ thật sự còn ở ngoài Giới Ngoại."
 },
 {
  "id": "npc-mocbangmi",
  "name": "Mộc Băng Mi",
  "role": "Hóa thân hàn băng",
  "map": "dongphugioi",
  "x": 1050,
  "y": 560,
  "color": "#a8dcff",
  "dialogue": "Có những ký ức dù đóng băng ngàn năm, vẫn không tan."
 },
 {
  "id": "npc-thatthai",
  "name": "Thất Thải Tiên Tôn",
  "role": "Tiên Tôn Thượng Giới",
  "map": "tiencuong",
  "x": 620,
  "y": 420,
  "color": "#f2a7c3",
  "dialogue": "Thượng Giới không dung kẻ yếu. Nhưng kẻ yếu biết nghịch thiên thì khác."
 },
 {
  "id": "npc-laonhan",
  "name": "Lão nhân đánh cờ",
  "role": "Cầu Đạp Thiên",
  "map": "tiencuong",
  "x": 1050,
  "y": 560,
  "color": "#ffffff",
  "dialogue": "Chín cây cầu Đạp Thiên ở phía trước. Ngươi đã sẵn sàng bỏ lại mọi thứ chưa?"
 },
 {
  "id": "npc-vuonglam-end",
  "name": "Lâm Nghịch",
  "role": "Đạp Thiên giả",
  "map": "dapthien",
  "x": 800,
  "y": 300,
  "color": "#bfe7df",
  "dialogue": "Thiên đạo bất nhân. Hôm nay, ta đạp thiên mà đi."
 }
];
export const MONSTERS = [
 {
  "id": "mob-0",
  "map": "village",
  "name": "Yêu Thỏ",
  "level": 1,
  "hp": 55,
  "maxHp": 55,
  "color": "#e8e2d4",
  "x": 1250,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-1",
  "map": "village",
  "name": "Yêu Thỏ",
  "level": 1,
  "hp": 55,
  "maxHp": 55,
  "color": "#e8e2d4",
  "x": 1330,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-2",
  "map": "village",
  "name": "Linh Hồ",
  "level": 2,
  "hp": 85,
  "maxHp": 85,
  "color": "#e59a5a",
  "x": 1400,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-3",
  "map": "sect",
  "name": "Thủ Sơn Khôi Lỗi",
  "level": 3,
  "hp": 130,
  "maxHp": 130,
  "color": "#9fb7c9",
  "x": 350,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-4",
  "map": "sect",
  "name": "Hỏa Linh Thú",
  "level": 4,
  "hp": 160,
  "maxHp": 160,
  "color": "#ff8a5c",
  "x": 1200,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-5",
  "map": "sect",
  "name": "Băng Điệp",
  "level": 4,
  "hp": 145,
  "maxHp": 145,
  "color": "#a8dcff",
  "x": 800,
  "y": 520,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-6",
  "map": "battlefield",
  "name": "Hồn Thú",
  "level": 6,
  "hp": 230,
  "maxHp": 230,
  "color": "#b79cff",
  "x": 650,
  "y": 300,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-7",
  "map": "battlefield",
  "name": "Cổ Chiến Hồn",
  "level": 7,
  "hp": 300,
  "maxHp": 300,
  "color": "#8fa3b8",
  "x": 950,
  "y": 420,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-8",
  "map": "battlefield",
  "name": "Huyết Ma",
  "level": 8,
  "hp": 360,
  "maxHp": 360,
  "color": "#d95d6a",
  "x": 1250,
  "y": 600,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-9",
  "map": "sea",
  "name": "Lôi Oa",
  "level": 10,
  "hp": 520,
  "maxHp": 520,
  "color": "#8d7bff",
  "x": 820,
  "y": 560,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-10",
  "map": "sea",
  "name": "Văn Thú",
  "level": 9,
  "hp": 420,
  "maxHp": 420,
  "color": "#d95d8f",
  "x": 1150,
  "y": 360,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-11",
  "map": "sea",
  "name": "Hải Yêu",
  "level": 8,
  "hp": 340,
  "maxHp": 340,
  "color": "#57c7b8",
  "x": 560,
  "y": 820,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-12",
  "map": "chutuoc",
  "name": "Hỏa Phượng Linh",
  "level": 12,
  "hp": 700,
  "maxHp": 700,
  "color": "#ff7a45",
  "x": 850,
  "y": 520,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-13",
  "map": "chutuoc",
  "name": "Hỏa Kỳ Lân",
  "level": 11,
  "hp": 600,
  "maxHp": 600,
  "color": "#e59a5a",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-14",
  "map": "chutuoc",
  "name": "Thủ Mộ Khôi Lỗi",
  "level": 10,
  "hp": 520,
  "maxHp": 520,
  "color": "#9fb7c9",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-15",
  "map": "tuyetvuc",
  "name": "Băng Phượng",
  "level": 13,
  "hp": 820,
  "maxHp": 820,
  "color": "#a8dcff",
  "x": 850,
  "y": 500,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-16",
  "map": "tuyetvuc",
  "name": "Tuyết Linh Hồ",
  "level": 11,
  "hp": 580,
  "maxHp": 580,
  "color": "#ffffff",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-17",
  "map": "tuyetvuc",
  "name": "Luyện Hồn Ma",
  "level": 12,
  "hp": 760,
  "maxHp": 760,
  "color": "#b79cff",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-18",
  "map": "thienvan",
  "name": "Yêu Linh",
  "level": 14,
  "hp": 900,
  "maxHp": 900,
  "color": "#8affb0",
  "x": 850,
  "y": 520,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-19",
  "map": "thienvan",
  "name": "Thiên Cơ Khôi Lỗi",
  "level": 13,
  "hp": 800,
  "maxHp": 800,
  "color": "#d9d2ff",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-20",
  "map": "thienvan",
  "name": "Hồn Thú Vương",
  "level": 15,
  "hp": 1050,
  "maxHp": 1050,
  "color": "#b79cff",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-21",
  "map": "lathien",
  "name": "Tinh Không Thú",
  "level": 16,
  "hp": 1200,
  "maxHp": 1200,
  "color": "#8fa3ff",
  "x": 850,
  "y": 500,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-22",
  "map": "lathien",
  "name": "Tinh Hà Vực Chiến Hồn",
  "level": 15,
  "hp": 1080,
  "maxHp": 1080,
  "color": "#f2d38a",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-23",
  "map": "lathien",
  "name": "Nhiễm Vân Yêu Vương",
  "level": 17,
  "hp": 1400,
  "maxHp": 1400,
  "color": "#57c7b8",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-24",
  "map": "dongphugioi",
  "name": "Giới Ngoại Ma",
  "level": 18,
  "hp": 1600,
  "maxHp": 1600,
  "color": "#b79cff",
  "x": 850,
  "y": 520,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-25",
  "map": "dongphugioi",
  "name": "Thái Cổ Tinh Thú",
  "level": 19,
  "hp": 1850,
  "maxHp": 1850,
  "color": "#8fa3ff",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-26",
  "map": "dongphugioi",
  "name": "Động Phủ Thủ Vệ",
  "level": 18,
  "hp": 1550,
  "maxHp": 1550,
  "color": "#f2d38a",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-27",
  "map": "tiencuong",
  "name": "Thượng Giới Chiến Hồn",
  "level": 20,
  "hp": 2100,
  "maxHp": 2100,
  "color": "#f2a7c3",
  "x": 850,
  "y": 500,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-28",
  "map": "tiencuong",
  "name": "Cổ Tộc Chiến Binh",
  "level": 21,
  "hp": 2400,
  "maxHp": 2400,
  "color": "#d6a06a",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-29",
  "map": "tiencuong",
  "name": "Đạp Thiên Thủ Vệ",
  "level": 22,
  "hp": 2800,
  "maxHp": 2800,
  "color": "#ffffff",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-30",
  "map": "dapthien",
  "name": "Thiên Đạo Hóa Thân",
  "level": 25,
  "hp": 5000,
  "maxHp": 5000,
  "color": "#ffffff",
  "x": 1100,
  "y": 450,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-31",
  "map": "dapthien",
  "name": "Cầu Linh",
  "level": 23,
  "hp": 3200,
  "maxHp": 3200,
  "color": "#d9d2ff",
  "x": 650,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 }
];
