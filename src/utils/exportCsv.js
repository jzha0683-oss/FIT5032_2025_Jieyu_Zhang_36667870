const escapeCsvValue = (value) => {
  const text = String(value ?? '')
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export const buildCsv = ({ columns, rows }) => {
  const header = columns.map((column) => escapeCsvValue(column.label)).join(',')
  const body = rows
    .map((row) => columns.map((column) => escapeCsvValue(row[column.key])).join(','))
    .join('\n')
  return [header, body].filter(Boolean).join('\n')
}

export const csvToBase64 = (csv) => {
  const bytes = new TextEncoder().encode(csv)
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary)
}

export const downloadCsv = ({ filename, columns, rows }) => {
  const csv = buildCsv({ columns, rows })
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
