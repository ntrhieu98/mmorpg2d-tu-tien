// Pure game rules shared by the room and the client HUD: no imports besides other pure modules.
import { REALMS } from './stats.js';

export const SKILLS: Record<string, Record<string,string>> = {
  'Kiếm':{normal:'Kiếm Khí',q:'Phi Kiếm',w:'Kiếm Vũ',e:'Ngự Kiếm Hộ Thể',r:'Sát Lục Tiên Quyết'},
  'Đao':{normal:'Đao Mang',q:'Liệt Hỏa Đao',w:'Cuồng Đao Trảm',e:'Hỏa Diễm Hộ Thân',r:'Phần Thiên Đao Ý'},
  'Trượng':{normal:'Thủy Tiễn',q:'Băng Phong',w:'Cam Lộ Thuật',e:'Thủy Mạc Thiên Hoa',r:'Huyền Băng Tiên Pháp'},
  'Quyền':{normal:'Cổ Thần Quyền',q:'Sơn Băng Quyền',w:'Địa Liệt',e:'Kim Cương Thể',r:'Cổ Thần Nhất Kích'},
  'Cung':{normal:'Linh Tiễn',q:'Truy Hồn Tiễn',w:'Vạn Tiễn Tề Phát',e:'Phong Hành Thuật',r:'Lý Quảng Thần Tiễn'},
  'Quạt':{normal:'Phong Nhận',q:'Cuồng Phong',w:'Mê Hồn Phiến',e:'Thanh Phong Hộ Thể',r:'Cửu Thiên Cương Phong'},
  'Thương':{normal:'Thương Mang',q:'Phá Quân Thương',w:'Long Nha Đột Thứ',e:'Kim Chung Tráo',r:'Thiên Long Phá'},
  'Bút':{normal:'Mặc Kiếm',q:'Cấm Chế Phù',w:'Sơn Hà Đồ',e:'Định Thân Thuật',r:'Nhân Quả Bút Ý'}
};
export const COOLDOWN_MS: Record<string, number> = { normal: 450, q: 900, w: 1600, e: 5000, r: 9000, artifact: 5000 };
export const TOP_LAYER = 15; // layers of Ngưng Khí, the only realm that has them
export const LAYER_CULTIVATION = 120; // total cultivation needed per layer
export const tribulationNeed = (realmIndex: number) => (realmIndex + 1) * 500;

/** What the character is working towards: `beads` out of TOP_LAYER for the ring, `goal` in words. */
export function realmProgress(realm: string, layer: number, cultivation: number): { beads: number; goal: string } {
  const index = REALMS.indexOf(realm);
  if (index < 0 || index === REALMS.length - 1) return { beads: TOP_LAYER, goal: 'Đỉnh cảnh giới' };
  if (index === REALMS.length - 2) return { beads: TOP_LAYER, goal: 'Vượt đủ 9 cầu' };
  if (index === 0 && layer < TOP_LAYER) {
    const part = cultivation / LAYER_CULTIVATION - (layer - 1);
    return { beads: layer - 1 + Math.max(0, Math.min(1, part)), goal: `${cultivation}/${layer * LAYER_CULTIVATION} tu vi` };
  }
  const need = tribulationNeed(index);
  if (cultivation >= need) return { beads: TOP_LAYER, goal: 'Đủ tu vi độ kiếp' };
  return { beads: index === 0 ? TOP_LAYER - 1 : TOP_LAYER * Math.max(0, cultivation) / need, goal: `${cultivation}/${need} tu vi` };
}
