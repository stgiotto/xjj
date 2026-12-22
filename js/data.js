// 前台只保留地區選項，會員由雲端服務提供。
window.XINXIAN_REGIONS = {
  north: {
    label: "北部",
    pageTitle: "北部妹妹",
    cities: ["台北", "新北", "桃園", "新竹"],
    blurb: "涵蓋台北、新北、桃園、新竹，節奏快、選擇多，適合想在都會裡遇見心動的人。"
  },
  central: {
    label: "中部",
    pageTitle: "中部妹妹",
    cities: ["台中"],
    blurb: "以台中為主，生活步調舒服，適合喜歡溫柔陪伴與輕鬆約會的你。"
  },
  south: {
    label: "南部",
    pageTitle: "南部妹妹",
    cities: ["台南", "高雄"],
    blurb: "台南與高雄在列，陽光、人情味足，適合想找真誠又熱情的對象。"
  }
};
window.XINXIAN_CITIES = Object.values(window.XINXIAN_REGIONS).flatMap(region => region.cities);
