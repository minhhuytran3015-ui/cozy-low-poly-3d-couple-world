import {
  MUSEUM_MAX_X,
  MUSEUM_MAX_Z,
  MUSEUM_MIN_X,
  MUSEUM_MIN_Z,
  ROOM1_HALF,
} from './roomConfig';

export type WallType =
  | 'north'
  | 'south'
  | 'east'
  | 'west'
  | 'museum-north'
  | 'museum-south'
  | 'museum-east'
  | 'museum-west';

export function getWallFrameTransform(
  wall: WallType,
  position: [number, number]
): { framePos: [number, number, number]; frameRot: [number, number, number] } {
  const offset = 0.04;
  switch (wall) {
    case 'north':
      return {
        framePos: [position[0], position[1], -(ROOM1_HALF - offset)],
        frameRot: [0, 0, 0],
      };
    case 'south':
      return {
        framePos: [position[0], position[1], ROOM1_HALF - offset],
        frameRot: [0, Math.PI, 0],
      };
    case 'east':
      return {
        framePos: [ROOM1_HALF - offset, position[1], position[0]],
        frameRot: [0, -Math.PI / 2, 0],
      };
    case 'west':
      return {
        framePos: [-(ROOM1_HALF - offset), position[1], position[0]],
        frameRot: [0, Math.PI / 2, 0],
      };
    case 'museum-north':
      return {
        framePos: [position[0], position[1], MUSEUM_MIN_Z + offset],
        frameRot: [0, 0, 0],
      };
    case 'museum-south':
      return {
        framePos: [position[0], position[1], MUSEUM_MAX_Z - offset],
        frameRot: [0, Math.PI, 0],
      };
    case 'museum-east':
      return {
        framePos: [MUSEUM_MAX_X - offset, position[1], position[0]],
        frameRot: [0, -Math.PI / 2, 0],
      };
    case 'museum-west':
      return {
        framePos: [MUSEUM_MIN_X + offset, position[1], position[0]],
        frameRot: [0, Math.PI / 2, 0],
      };
  }
}

export interface Memory {
  id: string;
  title: string;
  description?: string;
  date?: string;
  type: 'image' | 'video';
  src: string | null;
  thumbnail?: string | null;
  wall: WallType;
  position: [number, number]; // [horizontal offset along wall, height Y]
  width: number;
  height: number;
  orientation?: 'landscape' | 'portrait' | 'square';
}

/**
 * 15 Curated Memories distributed thoughtfully across the 4 walls:
 * - North Wall: 4 frames (1.jpg, 2.jpg, 3.mp4, 4.jpg)
 * - South Wall: 3 frames (5.jpg, 6.jpg, 7.jpg)
 * - East Wall:  4 frames (8.jpg, 9.jpg, 10.jpg, 11.jpg)
 * - West Wall:  4 frames (12.mp4, 13.jpg, 14.jpg, 15.jpg)
 */
export const memories: Memory[] = [
  // =========================================================================
  // NORTH WALL (Z = -5.0) - 4 Frames
  // Safe horizontal X range: [-2.4 to +3.6] (avoids corner plant at X = -3.8)
  // =========================================================================
  {
    id: 'memory-01',
    title: '',
    description: 'Lúc này tụi mình đi nặn đát sét cùng nhau nè emm',
    date: '29-10-2026',
    type: 'image',
    src: '/memories/1.jpg',
    wall: 'north',
    position: [-2.2, 2.2],
    width: 1.25,
    height: 1.25,
    orientation: 'square',
  },
  {
    id: 'memory-02',
    title: '',
    description: 'Coi cái mặt của em háy ghéc chưa kìaaaaaa',
    date: '29-10-2026',
    type: 'image',
    src: '/memories/2.jpg',
    wall: 'north',
    position: [-0.6, 2.25],
    width: 1.55,
    height: 0.85,
    orientation: 'landscape',
  },
  {
    id: 'memory-03',
    title: '',
    description: 'time-lapse quá trình hai đứa mình nặn đất sét nè zk húi',
    date: '29-10-2026',
    type: 'video',
    src: '/memories/3.mp4',
    thumbnail: '/memories/3_thumb.jpg',
    wall: 'north',
    position: [1.1, 2.2],
    width: 1.55,
    height: 0.88,
    orientation: 'landscape',
  },
  {
    id: 'memory-04',
    title: '',
    description: 'Để đây và hong nói gì hihi',
    date: '29-10-2026',
    type: 'image',
    src: '/memories/4.jpg',
    wall: 'north',
    position: [2.8, 2.25],
    width: 1.50,
    height: 0.85,
    orientation: 'landscape',
  },

  // =========================================================================
  // SOUTH WALL (Z = +5.0) - 3 Frames
  // Safe horizontal X range: [-2.6 to +2.6]
  // =========================================================================
  {
    id: 'memory-05',
    title: '',
    description: 'Dễ thương hahaha',
    date: '22-10-2026',
    type: 'image',
    src: '/memories/5.jpg',
    wall: 'south',
    position: [-2.2, 2.2],
    width: 1.25,
    height: 1.25,
    orientation: 'square',
  },
  {
    id: 'memory-06',
    title: '',
    description: 'Bó hoa đầu tiên anh tặng em',
    date: '20-10-2026',
    type: 'image',
    src: '/memories/6.jpg',
    wall: 'south',
    position: [0.0, 2.25],
    width: 0.88,
    height: 1.56,
    orientation: 'portrait',
  },
  {
    id: 'memory-07',
    title: '',
    description: 'mua charm cho vk iu nèee',
    date: '05-10-2026',
    type: 'image',
    src: '/memories/7.jpg',
    wall: 'south',
    position: [2.2, 2.2],
    width: 1.25,
    height: 1.25,
    orientation: 'square',
  },

  // =========================================================================
  // EAST WALL (X = +5.0) - 4 Frames (avoids doorway at Z in [-0.85, +0.85])
  // =========================================================================
  {
    id: 'memory-08',
    title: '',
    description: 'Lúc này hai đứa mình đi Thảo Cầm Viên nè vkk húi, tấm này em tặng anh với cái ví nè hehe anh thích voãiii. Yêu em nhiều',
    date: '01-10-2026',
    type: 'image',
    src: '/memories/8.jpg',
    wall: 'east',
    position: [-2.05, 2.2],
    width: 1.05,
    height: 1.40,
    orientation: 'portrait',
  },
  {
    id: 'memory-09',
    title: '',
    description: 'Lần đầu chụp photobooth cùng nhau',
    date: '11-09-2026',
    type: 'image',
    src: '/memories/9.jpg',
    wall: 'east',
    position: [1.75, 2.25],
    width: 1.35,
    height: 0.9,
    orientation: 'landscape',
  },
  {
    id: 'memory-10',
    title: '',
    description: 'Chị Hằng xinh đẹp và anh trai may mắn =))))))',
    date: '25-09-2026',
    type: 'image',
    src: '/memories/10.jpg',
    wall: 'east',
    position: [3.0, 2.2],
    width: 0.9,
    height: 1.34,
    orientation: 'portrait',
  },
  {
    id: 'memory-11',
    title: '',
    description: 'thơm em',
    date: '11-09-2026',
    type: 'image',
    src: '/memories/11.jpg',
    wall: 'east',
    position: [4.2, 2.2],
    width: 1.25,
    height: 0.85,
    orientation: 'landscape',
  },

  // =========================================================================
  // WEST WALL (X = -5.0) - 4 Frames
  // Safe horizontal Z range: [-2.0 to +3.4] (avoids corner plant at Z = -3.8)
  // =========================================================================
  {
    id: 'memory-12',
    title: '',
    description: 'dật dật ngầu đét',
    date: '11-09-2026',
    type: 'video',
    src: '/memories/12.mp4',
    thumbnail: '/memories/12_thumb.jpg',
    wall: 'west',
    position: [-1.8, 2.25],
    width: 0.88,
    height: 1.56,
    orientation: 'portrait',
  },
  {
    id: 'memory-13',
    title: '',
    description: 'Lúc này đi chơi mà nước ngập dữ nè, khổ mà có kỉ niệm hihi',
    date: '10-09-2026',
    type: 'image',
    src: '/memories/13.jpg',
    wall: 'west',
    position: [-0.2, 2.2],
    width: 1.25,
    height: 1.25,
    orientation: 'square',
  },
  {
    id: 'memory-14',
    title: '',
    description: 'Những ngày bầu cử nè, lúc này tự nhiên em gửi tấm này cho anh, anh nghĩ em thích tấm này lắm ',
    date: '15-03-2026',
    type: 'image',
    src: '/memories/14.jpg',
    wall: 'west',
    position: [1.3, 2.2],
    width: 1.35,
    height: 1.12,
    orientation: 'landscape',
  },
  {
    id: 'memory-15',
    title: '',
    description: 'này được vk tặng trái banh dễ thương  ớnnnn',
    date: '07-09-2026',
    type: 'image',
    src: '/memories/15.jpg',
    wall: 'west',
    position: [2.8, 2.25],
    width: 1.05,
    height: 1.36,
    orientation: 'portrait',
  },

  // =========================================================================
  // MUSEUM ROOM (X: 5.4..21.4, Z: -8.0..+8.0) - 18 Curated Slots
  // 17 real couple photos + 1 open slot for future memories
  // =========================================================================
  // Museum North Wall (Z = -8.0) - 5 Frames
  {
    id: 'museum-01',
    title: '',
    description: ' Sinh nhật anh neee, anh biết em muốn làm chỉn chu hơn cho anh nhưng mà đối với anh như vậy đã quá là chỉn chu và dễ thương rồi, anh cảm ơn em vì đã tổ chức sinh nhật choa anhh, iuemnhieu ',
    date: '30-11-2026',
    type: 'image',
    src: '/memories/museum_01.jpg',
    wall: 'museum-north',
    position: [7.4, 2.3],
    width: 1.32,
    height: 1.32,
    orientation: 'square',
  },
  {
    id: 'museum-02',
    title: '',
    description: 'Yen cafe, tự nhiên lúc đó anh thấy em dễ thương qá nên anh chụp hahaha, zk thì lúc nào cũng dễ thương gồiii',
    date: '24-11-2026',
    type: 'image',
    src: '/memories/museum_02.jpg',
    wall: 'museum-north',
    position: [10.4, 2.3],
    width: 1.32,
    height: 1.32,
    orientation: 'square',
  },
  {
    id: 'museum-03',
    title: '',
    description: 'Lúc này đi chơi Thảo Cầm Viên với đi bảo tàng nè zk, lúc mà mình đi Thảo Cầm Viên xong đi về đầm sen ăn trưa á, em tựa vào vai anh để ngủ, đáng yêu lắm hihi, anh cũng cảm thấy sướng nữa hè hè',
    date: '18-07-2026',
    type: 'image',
    src: '/memories/museum_03.jpg',
    wall: 'museum-north',
    position: [13.4, 2.3],
    width: 1.32,
    height: 1.32,
    orientation: 'square',
  },
  {
    id: 'museum-04',
    title: '',
    description: 'Tấm này dễ thương ác đạn, anh thích mấy tấm hình daily zk gửi cho anh lắm. Người gì mà ngủ cũng đẹp nữa',
    date: 'hong nhớ zk gửi bao dờ nma anh thấy dth quá à',
    type: 'image',
    src: '/memories/museum_04.jpg',
    wall: 'museum-north',
    position: [16.4, 2.25],
    width: 0.9,
    height: 1.56,
    orientation: 'portrait',
  },
  {
    id: 'museum-05',
    title: '',
    description: 'Lúc này zk đi chạy bộ một mình nè cái zk gửi cho anh tấm nì mà nó live photo đẹp lắm zk đốn tim anh',
    date: 'Sáng thứ 4 của ngày nào đó',
    type: 'image',
    src: '/memories/museum_05.jpg',
    wall: 'museum-north',
    position: [19.4, 2.25],
    width: 1.08,
    height: 1.44,
    orientation: 'portrait',
  },

  // Museum South Wall (Z = +8.0) - 5 Frames
  {
    id: 'museum-06',
    title: '',
    description: 'đi dạo công viên, anh thích cảm giác này ghê, tấm này cũng như mấy tấm khác, anh thấy em dễ thương nên anh chọn tấm này hì hì',
    date: '',
    type: 'image',
    src: '/memories/museum_06.jpg',
    wall: 'museum-south',
    position: [7.4, 2.25],
    width: 1.08,
    height: 1.44,
    orientation: 'portrait',
  },
  {
    id: 'museum-07',
    title: '',
    description: 'Em là cái đồ đáng yeuuuuu',
    date: '',
    type: 'image',
    src: '/memories/museum_07.jpg',
    wall: 'museum-south',
    position: [10.4, 2.25],
    width: 0.9,
    height: 1.56,
    orientation: 'portrait',
  },
  {
    id: 'museum-08',
    title: '',
    description: 'Có những khoảnh khắc như tưởng như nó không có gì đáng kể nhưng mà nhìn thấy em thoải mái như vậy thât sự làm anh rất hạnh phúc đó, dễ thương biết baoo',
    date: '',
    type: 'image',
    src: '/memories/museum_08.jpg',
    wall: 'museum-south',
    position: [13.4, 2.25],
    width: 0.85,
    height: 1.58,
    orientation: 'portrait',
  },
  {
    id: 'museum-09',
    title: '',
    description: 'Quyết tâm phải gắp bằng được, tốn biết nhiêu tiền mà nói hahaa, anh với em sáp lại là mạc kiếp, nhưng mà zui thiệt.',
    date: '08-10-2026',
    type: 'image',
    src: '/memories/museum_09.jpg',
    wall: 'museum-south',
    position: [16.4, 2.25],
    width: 1.08,
    height: 1.44,
    orientation: 'portrait',
  },
  {
    id: 'museum-10',
    title: '',
    description: 'Anh nhớ ngày hôm đó em nói em không được vui, đến kỳ hay gì đó á anh hong nhớ nữa nhưng mà tóm lại là em không vui, nên anh quyết định mua gấu bông cho em hihi, yêu em.',
    date: '19-092026',
    type: 'image',
    src: '/memories/museum_10.jpg',
    wall: 'museum-south',
    position: [19.4, 2.25],
    width: 1.08,
    height: 1.44,
    orientation: 'portrait',
  },

  // Museum East Wall (X = +21.4) - 5 Frames
  {
    id: 'museum-11',
    title: '',
    description: 'vô tình chụp lại được thui nhưng mà anh thấy dễ thương quaaaa điiiiii',
    date: '',
    type: 'image',
    src: '/memories/museum_11.jpg',
    wall: 'museum-east',
    position: [-5.6, 2.25],
    width: 0.9,
    height: 1.56,
    orientation: 'portrait',
  },
  {
    id: 'museum-12',
    title: '',
    description: 'Chở zk đi mua lòng đèn để chửn bị cho đại hội trăng rằm, mua về xong mò cả buổi mới biết ráp hahaa, lúc này mưa gió thì thôi nhé luôn, khổ hơn gì nữa mà có kĩ niệm hé zk',
    date: '14-09-2026',
    type: 'image',
    src: '/memories/museum_12.jpg',
    wall: 'museum-east',
    position: [-2.8, 2.25],
    width: 1.08,
    height: 1.44,
    orientation: 'portrait',
  },
  {
    id: 'museum-13',
    title: '',
    description: 'anh thích tấm này nhất trong máy hehe =)))))',
    date: '07-09-2026',
    type: 'image',
    src: '/memories/museum_13.jpg',
    wall: 'museum-east',
    position: [0, 2.25],
    width: 0.9,
    height: 1.56,
    orientation: 'portrait',
  },
  {
    id: 'museum-14',
    title: '',
    description: 'Muốn thơm anh chư gìiiii',
    date: '',
    type: 'image',
    src: '/memories/museum_14.jpg',
    wall: 'museum-east',
    position: [2.8, 2.25],
    width: 0.85,
    height: 1.58,
    orientation: 'portrait',
  },
  {
    id: 'museum-15',
    title: '',
    description: 'một lượt hai thành tích luôn mới chịu, em bé của anh giỏi quá giỏi.',
    date: '',
    type: 'image',
    src: '/memories/museum_15.jpg',
    wall: 'museum-east',
    position: [5.6, 2.3],
    width: 1.32,
    height: 1.32,
    orientation: 'square',
  },

  // Museum West Wall (X = +5.4, flanking the doorway) - 3 Frames
  {
    id: 'museum-16',
    title: '',
    description: 'Lần đầu thi văn nghệ được giải nhất nè zk, lúc này đi ăn về xong là anh được zk thơm má hố hố, cái thơm má đầu tiên của zk dành cho anh luôn á nó sướng gì đâu hihi',
    date: '04-08-2026',
    type: 'image',
    src: '/memories/museum_16.jpg',
    wall: 'museum-west',
    position: [-4.6, 2.3],
    width: 1.32,
    height: 1.32,
    orientation: 'square',
  },
  {
    id: 'museum-17',
    title: '',
    description: 'tựa vào vai anh đi em, anh sẽ là chỗ dựa vững chắc nếu như em mệt mỏi',
    date: '',
    type: 'image',
    src: '/memories/museum_17.jpg',
    wall: 'museum-west',
    position: [2.8, 2.25],
    width: 1.08,
    height: 1.44,
    orientation: 'portrait',
  },
  {
    id: 'museum-18',
    title: 'Khung chờ kỷ niệm mới',
    description: 'Một khoảng trống nhỏ dành riêng cho những chuyến đi và bức ảnh tiếp theo của hai đứa mình.',
    date: '',
    type: 'image',
    src: null,
    wall: 'museum-west',
    position: [5.6, 2.3],
    width: 1.45,
    height: 1.05,
    orientation: 'landscape',
  },
];

export default memories;
