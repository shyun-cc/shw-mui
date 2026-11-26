/** 自定义标签色：浅底叠加当前主题承载面，实底文字按对比度选择。 */
export function tagColorStyle(color: string, textColor: string, variant: string): Record<string, string> {
  const style: Record<string, string> = {}
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map(x => x + x).join('') : hex[1]
    const rgb = [0, 2, 4].map(i => parseInt(digits.slice(i, i + 2), 16))
    const channels = rgb.map(x => x / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
    const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
    const tint = `rgba(${rgb.join(',')},0.12)`
    style['--shw-tag-tone'] = color
    style['--shw-tag-outline'] = color
    style['--shw-tag-light'] = `linear-gradient(${tint},${tint}),var(--shw-surface)`
    style['--shw-tag-on'] = luminance > 0.179 ? '#000000' : '#ffffff'
    if (variant !== 'solid') style['--shw-tag-color'] = 'var(--shw-text-primary)'
  }
  if (textColor) style['--shw-tag-color'] = textColor
  return style
}
