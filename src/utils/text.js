// "juan CARLOS  perez" -> "Juan Carlos Perez" (primera letra de cada palabra en mayúscula)
export const capitalizar = (texto = '') =>
  texto
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/(^|[\s'-])(\p{L})/gu, (_, sep, letra) => sep + letra.toUpperCase())
