import './style.css'

const getElement = <T extends Element>(selector: string): T => {
  const element = document.querySelector<T>(selector)

  if (!element) {
    throw new Error(`No se encontró el elemento "${selector}"`)
  }

  return element
}

const form = getElement<HTMLFormElement>('#savings-form')
const goalInput = getElement<HTMLInputElement>('#goal')
const monthlySavingInput = getElement<HTMLInputElement>('#monthly-saving')
const annualRateInput = getElement<HTMLInputElement>('#annual-rate')
const result = getElement<HTMLDivElement>('#result')

/**
 * Calcula el valor futuro de aportaciones realizadas al final de cada mes.
 */
const calculateMonths = (
  goal: number,
  monthlySaving: number,
  annualRate: number,
): number => {
  const monthlyRate = annualRate / 100 / 12

  if (monthlyRate === 0) {
    return Math.ceil(goal / monthlySaving)
  }

  const months =
    Math.log(1 + (goal * monthlyRate) / monthlySaving) /
    Math.log(1 + monthlyRate)

  return Math.ceil(months)
}

const formatDuration = (totalMonths: number): string => {
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  const parts: string[] = []

  if (years > 0) {
    parts.push(`${years} ${years === 1 ? 'año' : 'años'}`)
  }

  if (months > 0) {
    parts.push(`${months} ${months === 1 ? 'mes' : 'meses'}`)
  }

  return parts.join(' y ')
}

const showError = (message: string): void => {
  result.hidden = false
  result.classList.add('result--error')
  result.textContent = message
}

const showResult = (months: number): void => {
  const monthLabel = months === 1 ? 'mes' : 'meses'

  result.hidden = false
  result.classList.remove('result--error')
  result.innerHTML = `
    <strong>Lograrás tu meta en ${months} ${monthLabel}</strong>
    Tiempo aproximado: ${formatDuration(months)}.
  `
}

form.addEventListener('submit', (event: SubmitEvent): void => {
  event.preventDefault()

  if (
    goalInput.value.trim() === '' ||
    monthlySavingInput.value.trim() === '' ||
    annualRateInput.value.trim() === ''
  ) {
    showError('Completa todos los campos para realizar el cálculo.')
    return
  }

  const goal = goalInput.valueAsNumber
  const monthlySaving = monthlySavingInput.valueAsNumber
  const annualRate = annualRateInput.valueAsNumber

  if (
    !Number.isFinite(goal) ||
    !Number.isFinite(monthlySaving) ||
    !Number.isFinite(annualRate) ||
    goal <= 0 ||
    monthlySaving <= 0 ||
    annualRate < 0
  ) {
    showError('Ingresa montos mayores que cero y una tasa igual o mayor que cero.')
    return
  }

  const months = calculateMonths(goal, monthlySaving, annualRate)

  if (!Number.isFinite(months) || months < 1) {
    showError('No fue posible calcular el tiempo con los valores ingresados.')
    return
  }

  showResult(months)
})
