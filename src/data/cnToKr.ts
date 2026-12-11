/**
 * Lookup table for migrating legacy Simplified Chinese (`CN`) default strings
 * stored in earlier content.json files into Korean (`KR`).
 * Any remaining Han characters not listed here automatically fall back to the
 * Korean default value at the same path via `replaceHanWithDefaults`.
 */
export const CN_TO_KR: Record<string, string> = {
  // Floor labels & zones
  '1楼': '1층',
  '2楼': '2층',
  '一楼': '1층',
  '二楼': '2층',
  '1楼大厅': '1층 메인 홀',
  '2楼大厅': '2층 홀',
  '大厅': '메인 홀',
  '户外': '야외',
  '吧台附近': '바(Bar) 근처',
  '靠窗': '창가 자리',
  '包间': '단체석',

  // Booking defaults
  '不限': '무관',
  '无特别要求': '특별 요청 없음',
  '等待安排餐桌': '방문 시 안내',
  '全部': '전체',
  '主菜': '메인 요리',
  '配菜': '사이드 메뉴',
  '下酒干货': '마른안주 · 스낵',
  '甜点': '디저트',
  '米饭与主食': '식사 · 면류',
  '饮品': '음료 · 생맥주',

  // Common UI strings
  '品牌故事': '브랜드 스토리',
  '菜单': '메뉴',
  '立即预订': '예약하기',
  '立即订座': '지금 예약',
  '新闻与故事': '뉴스 & 스토리',
  '雪花啤酒': '눈꽃 맥주',
  '雪花冰啤 (-2°C)': '시그니처 눈꽃 맥주 (-2°C)',
  '鲜椰子生啤': '생코코넛 생맥주',
};
