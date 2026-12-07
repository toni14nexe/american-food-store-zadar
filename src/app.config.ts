export default defineAppConfig({
  ui: {
    colors: {
      primary: 'brand',
      secondary: 'americana',
      neutral: 'cream'
    },
    button: {
      slots: {
        base: 'font-semibold'
      }
    },
    card: {
      slots: {
        root: 'rounded-2xl'
      }
    }
  }
})
