import { pl } from '@/i18n/pl'

// Simple i18n composable for Polish translations with interpolation support
export const useI18n = () => {
  const t = (key: string, params?: Record<string, any>): string => {
    const keys = key.split('.')
    let value: any = pl

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        console.warn(`Translation key not found: ${key}`)
        return key // Return the key if translation not found
      }
    }

    let result = typeof value === 'string' ? value : key

    // Handle parameter interpolation
    if (params && typeof result === 'string') {
      Object.keys(params).forEach(param => {
        const regex = new RegExp(`\\{${param}\\}`, 'g')
        result = result.replace(regex, String(params[param]))
      })
    }

    return result
  }

  return { t }
}
