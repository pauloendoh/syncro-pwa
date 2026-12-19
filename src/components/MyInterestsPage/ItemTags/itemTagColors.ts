// Mantine's [6] shades: readable with white text on the dark theme
export const itemTagColors = [
  '#BE4BDB', // grape
  '#FA5252', // red
  '#228BE6', // blue
  '#15AABF', // cyan
  '#12B886', // teal
  '#40C057', // green
  '#FAB005', // yellow
  '#FD7E14', // orange
  '#E64980', // pink
  '#7950F2', // violet
  '#4C6EF5', // indigo
  '#868E96', // gray
]

export const getRandomItemTagColor = () =>
  itemTagColors[Math.floor(Math.random() * itemTagColors.length)]
