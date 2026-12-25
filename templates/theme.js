// Copy to src/themes/ and register in index.js. Add matching CSS custom properties.
import { minimal } from './minimal.js'

export const sample = {
  ...minimal,
  name: '示例主题',
  cost: '极低',
  description: '复用极简布局',
  labels: { ...minimal.labels, gallery: '作品' },
}
