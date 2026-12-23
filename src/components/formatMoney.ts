const moneyFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
})

export function formatMoney(amount: number): string {
  return `${moneyFormatter.format(amount)} Ar`
}
