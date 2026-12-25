import { adventure } from './adventure.js'
import { minimal } from './minimal.js'

// One shared interface; no background or animation work for text-only themes.
export const themes = {
  adventure: { ...adventure, name: '异世界冒险', description: '在阳光下逛逛城镇', cost: '轻量' },
  night: { ...minimal, name: '极夜', description: '深色背景，静心浏览', cost: '极低' },
  dawn: { ...minimal, name: '晨曦', description: '浅色纸张，明亮清爽', cost: '极低' },
}
