const wholeEuros = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 })

export function euros(amount: number): string {
  return `€${wholeEuros.format(amount)}`
}

export function kilowatts(amount: number): string {
  return `${wholeEuros.format(amount)} kW`
}

// Dates have no time, so UTC keeps the day the same in every time zone.
export function longDate(date: string): string {
  return formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })
}

function formatDate(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' })
    .format(new Date(date))
    .replace(',', '')
}
