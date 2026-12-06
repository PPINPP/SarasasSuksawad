export type LocationCategory = 'building' | 'facility' | 'sport';

export interface CampusLocation {
  id: string;
  name: string;
  shortName: string;
  englishName: string;
  category: LocationCategory;
  description: string;
  accentHex: string;
  /** World center of the building/zone (ground y = 0) */
  position: [number, number, number];
  /** World height above position[1] for the floating label */
  labelHeight: number;
  /** Ideal camera eye position relative to the target when zoomed in */
  cameraOffset: [number, number, number];
  /** Slight Y offset on lookAt target so taller buildings stay centered nicely */
  targetYOffset?: number;
  /** Optional panoramic Street View image path */
  streetViewImage?: string;
}

export const OVERVIEW_CAMERA = {
  position: [-38, 46, 52] as [number, number, number],
  target: [0, 1.5, 0] as [number, number, number],
};

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  {
    id: 'building-7',
    name: 'อาคาร 7 (อาคารโดมแดง)',
    shortName: 'อาคาร 7',
    englishName: 'Building 7 · 5 Stories',
    category: 'building',
    description:
      'อาคารเรียน 5 ชั้น ทรงคลาสสิกสีขาว-ชมพูแดง มีระเบียงทางเดินทุกชั้น โดดเด่นด้วยโดมทรงแปดเหลี่ยมและหน้าต่างโค้งขนาดใหญ่ ด้านหน้าติดสนามฟุตบอล',
    accentHex: '#e11d48',
    position: [35.0, 0, -10.5],
    labelHeight: 17.5,
    cameraOffset: [-27, 17, 15],
    targetYOffset: 5.0,
    streetViewImage: '/assets/aistudio/Unknown-80_8e36f096.png',
  },
  {
    id: 'building-2',
    name: 'อาคาร 2 (งานธุรการ)',
    shortName: 'อาคาร 2 งานธุรการ',
    englishName: 'Building 2 · 4 Stories',
    category: 'building',
    description:
      'อาคารอำนวยการและงานธุรการสูง 4 ชั้น ชั้น 1 เป็นใต้ถุนโล่งปลอดโปร่ง พร้อมระเบียงทางเดินทุกชั้น อยู่หน้าลานเสาธงชาติ',
    accentHex: '#f59e0b',
    position: [-4.0, 0, 31.5],
    labelHeight: 9.2,
    cameraOffset: [-10, 13, 19],
    targetYOffset: 3.0,
    streetViewImage: '/assets/aistudio/_____2_df6ea916.jpg',
  },
  {
    id: 'building-3',
    name: 'อาคาร 3',
    shortName: 'อาคาร 3',
    englishName: 'Building 3 · 2 Stories',
    category: 'building',
    description:
      'อาคารเรียน 2 ชั้นทรงโมเดิร์น พร้อมระเบียงทางเดินปลอดโปร่งทั้งสองชั้น ตั้งอยู่ฝั่งตะวันตกใกล้โดมวอลเลย์บอลและฟุตซอล',
    accentHex: '#f97316',
    position: [-34.0, 0, -9.0],
    labelHeight: 5.6,
    cameraOffset: [18, 11, 12],
    targetYOffset: 1.8,
  },
  {
    id: 'building-4',
    name: 'อาคาร 4',
    shortName: 'อาคาร 4',
    englishName: 'Building 4 · 2 Stories',
    category: 'building',
    description:
      'อาคารเรียน 2 ชั้นทรงโมเดิร์น พร้อมระเบียงโปร่งสบายทุกชั้น อยู่ทางทิศเหนือเชื่อมต่อกับทางเดิน Cover Way',
    accentHex: '#fb923c',
    position: [6.25, 0, -31.5],
    labelHeight: 5.6,
    cameraOffset: [-10, 11, 17],
    targetYOffset: 1.8,
    streetViewImage: '/assets/aistudio/_____3_e6883ade.jpg',
  },
  {
    id: 'building-5',
    name: 'อาคาร 5',
    shortName: 'อาคาร 5',
    englishName: 'Building 5 · 2 Stories',
    category: 'building',
    description:
      'อาคารเรียน 2 ชั้นทรงโมเดิร์น มีระเบียงทางเดินหน้าห้องเรียน อยู่ฝั่งตะวันออกเฉียงเหนือใกล้สนามฟุตบอล',
    accentHex: '#0ea5e9',
    position: [28.75, 0, -31.5],
    labelHeight: 5.6,
    cameraOffset: [-11, 11, 17],
    targetYOffset: 1.8,
  },
  {
    id: 'building-6',
    name: 'อาคาร 6',
    shortName: 'อาคาร 6',
    englishName: 'Building 6 · 5 Stories',
    category: 'building',
    description:
      'อาคารเรียน 5 ชั้นรูปตัวแอล (L-Shape) บริเวณมุมตะวันออกเฉียงใต้ ชั้น 1 ช่วงจุดหักมุมเปิดโล่งทะลุถึงกันได้ พร้อมระเบียงทุกชั้น',
    accentHex: '#9333ea',
    position: [31.0, 0, 27.5],
    labelHeight: 11.2,
    cameraOffset: [-18, 15, 16],
    targetYOffset: 3.6,
    streetViewImage: '/assets/aistudio/_____6_2b52bea5.jpg',
  },
  {
    id: 'auditorium',
    name: 'หอประชุม',
    shortName: 'หอประชุม',
    englishName: 'School Auditorium',
    category: 'facility',
    description:
      'หอประชุมอเนกประสงค์สีชมพู-ขาวทรงโค้งทันสมัยขนาดใหญ่ ตั้งอยู่ระหว่างอาคาร 7 และอาคาร 6',
    accentHex: '#ec4899',
    position: [35.0, 0, 11.8],
    labelHeight: 8.2,
    cameraOffset: [-19, 12, 11],
    targetYOffset: 2.4,
    streetViewImage: '/assets/aistudio/_________d9eaeaad.jpg',
  },
  {
    id: 'canteen-1',
    name: 'โรงอาหาร 1',
    shortName: 'โรงอาหาร 1',
    englishName: 'Canteen 1',
    category: 'facility',
    description:
      'โรงอาหารด้านหน้าฝั่งตะวันตก โปร่งสบาย พร้อมโต๊ะอาหารเรียงราย ใกล้ประตูทางเข้า-ออกและโดมสนามบาสเกตบอล 1',
    accentHex: '#16a34a',
    position: [-27.0, 0, 31.5],
    labelHeight: 5.6,
    cameraOffset: [-10, 10, 15],
    targetYOffset: 1.5,
  },
  {
    id: 'canteen-2',
    name: 'โรงอาหาร 2',
    shortName: 'โรงอาหาร 2',
    englishName: 'Canteen 2',
    category: 'facility',
    description:
      'โรงอาหารฝั่งตะวันตกเฉียงเหนือ พร้อมโต๊ะอาหารหลายแถว รองรับนักเรียนบริเวณอาคาร 3 และอาคาร 4',
    accentHex: '#15803d',
    position: [-30.1, 0, -31.5],
    labelHeight: 5.6,
    cameraOffset: [12, 10, 15],
    targetYOffset: 1.5,
  },
  {
    id: 'kindergarten-hall',
    name: 'ลานกิจกรรมอนุบาล',
    shortName: 'ลานกิจกรรมอนุบาล',
    englishName: 'Kindergarten Activity Hall',
    category: 'facility',
    description: '',
    accentHex: '#0ea5e9',
    position: [-13.2, 0, -31.5],
    labelHeight: 6.6,
    cameraOffset: [-8, 10, 15],
    targetYOffset: 1.8,
    streetViewImage: '/assets/aistudio/Colourful_Covered_School_Activity_Hall_507f5000.png',
  },
  {
    id: 'coop',
    name: 'สหกรณ์',
    shortName: 'สหกรณ์',
    englishName: 'School Co-op Shop',
    category: 'facility',
    description:
      'ร้านสหกรณ์โรงเรียน จำหน่ายอุปกรณ์การเรียน เครื่องเขียน และของว่าง ตั้งอยู่ระหว่างอาคาร 2 และอาคาร 6',
    accentHex: '#9f1239',
    position: [13.0, 0, 31.5],
    labelHeight: 5.4,
    cameraOffset: [-8, 9, 14],
    targetYOffset: 1.5,
  },
  {
    id: 'football-field',
    name: 'สนามฟุตบอล',
    shortName: 'สนามฟุตบอล',
    englishName: 'Football Field',
    category: 'sport',
    description:
      'สนามหญ้าฟุตบอลกลางแจ้งขนาดใหญ่พร้อมลานพื้นสีเทาโดยรอบ ใจกลางโรงเรียน',
    accentHex: '#22c55e',
    position: [10.5, 0, -4.0],
    labelHeight: 4.5,
    cameraOffset: [-18, 20, 19],
    targetYOffset: 0.5,
    streetViewImage: '/assets/aistudio/___________d585c115.jpg',
  },
  {
    id: 'cover-way',
    name: 'ทางเดิน Cover Way',
    shortName: 'Cover Way',
    englishName: 'Covered Walkway',
    category: 'facility',
    description:
      'ทางเดินมีหลังคาโค้งคลุมร่มรื่นกลางสวนต้นไม้ เชื่อมระหว่างลานเสาธงด้านหน้ากับอาคาร 4 ด้านหลัง',
    accentHex: '#db2777',
    position: [-6.8, 0, -4.0],
    labelHeight: 4.8,
    cameraOffset: [-13, 10, 14],
    targetYOffset: 1.2,
    streetViewImage: '/assets/aistudio/coverway_9ba54491.jpg',
  },
  {
    id: 'volleyball-court',
    name: 'สนามฟุตซอล',
    shortName: 'สนามฟุตซอล',
    englishName: 'Futsal Court',
    category: 'sport',
    description: '',
    accentHex: '#ea580c',
    position: [-15.5, 0, -10.5],
    labelHeight: 6.8,
    cameraOffset: [-11, 10, 12],
    targetYOffset: 1.6,
    streetViewImage: '/assets/aistudio/____________3f9d9471.jpg',
  },
  {
    id: 'futsal-court',
    name: 'ลานกิจกรรมอเนกประสงค์',
    shortName: 'ลานกิจกรรมอเนกประสงค์',
    englishName: 'Multipurpose Activity Court',
    category: 'facility',
    description: '',
    accentHex: '#0d9488',
    position: [-15.5, 0, 3.5],
    labelHeight: 6.8,
    cameraOffset: [-11, 10, 12],
    targetYOffset: 1.6,
    streetViewImage: '/assets/aistudio/___________06f78d54.jpg',
  },
  {
    id: 'basketball-1',
    name: 'สนามบาสเกตบอล 1 (ในโดม)',
    shortName: 'สนามบาส 1',
    englishName: 'Covered Basketball Dome 1',
    category: 'sport',
    description:
      'สนามบาสเกตบอลฝั่งตะวันตกพร้อมหลังคาโดมโค้ง ใกล้โรงอาหาร 1 และลานเสาธง',
    accentHex: '#d97706',
    position: [-15.0, 0, 15.8],
    labelHeight: 6.8,
    cameraOffset: [-10, 10, 12],
    targetYOffset: 1.6,
    streetViewImage: '/assets/aistudio/_______1_a49c6639.jpg',
  },
  {
    id: 'basketball-2',
    name: 'สนามบาสเกตบอล 2 (ในโดม)',
    shortName: 'สนามบาส 2',
    englishName: 'Covered Basketball Dome 2',
    category: 'sport',
    description:
      'สนามบาสเกตบอลฝั่งตะวันออกพร้อมหลังคาโดมโค้ง ข้างสวนหย่อมและเสาธงชาติ',
    accentHex: '#d97706',
    position: [11.5, 0, 15.8],
    labelHeight: 6.8,
    cameraOffset: [10, 10, 12],
    targetYOffset: 1.6,
    streetViewImage: '/assets/aistudio/_______2_e088bca1.jpg',
  },
  {
    id: 'playground',
    name: 'สนามเด็กเล่นอนุบาล',
    shortName: 'สนามเด็กเล่น',
    englishName: 'Kindergarten Playground',
    category: 'facility',
    description:
      'ลานเครื่องเล่นสำหรับน้องๆ ระดับอนุบาล พร้อมสไลเดอร์และชิงช้าสีสันสดใส',
    accentHex: '#10b981',
    position: [-34.0, 0, 10.0],
    labelHeight: 4.5,
    cameraOffset: [14, 9, 10],
    targetYOffset: 1.0,
  },
  {
    id: 'flagpole',
    name: 'ลานเสาธงชาติและสวนหย่อม',
    shortName: 'เสาธงชาติ',
    englishName: 'Flagpole & Garden',
    category: 'facility',
    description:
      'ลานเคารพธงชาติ ศาลาพักผ่อน และสวนดอกไม้สีชมพู-ขาว บริเวณหน้าอาคาร 2',
    accentHex: '#be185d',
    position: [-2.0, 0, 15.8],
    labelHeight: 8.6,
    cameraOffset: [-10, 10, 12],
    targetYOffset: 2.0,
  },
  {
    id: 'gate',
    name: 'ซุ้มประตูทางเข้า-ออก',
    shortName: 'ทางเข้า-ออก',
    englishName: 'Main School Gate',
    category: 'facility',
    description:
      'ประตูทางเข้า-ออกหลักของโรงเรียนสารสาสน์สุขสวัสดิ์ พร้อมป้ายชื่อโรงเรียนสีชมพู-ขาว',
    accentHex: '#f43f5e',
    position: [-42.5, 0, 23.0],
    labelHeight: 5.5,
    cameraOffset: [-14, 8, 12],
    targetYOffset: 1.5,
  },
];
