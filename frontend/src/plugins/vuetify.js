import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { pt } from 'vuetify/locale'

// Paleta inspirada em mel, cera e madeira das caixas de abelha
export default createVuetify({
  components,
  directives,
  locale: {
    locale: 'pt',
    messages: { pt },
  },
  theme: {
    defaultTheme: 'mel',
    themes: {
      mel: {
        dark: false,
        colors: {
          background: '#FFF8E7', // creme (cera)
          surface: '#FFFFFF',
          primary: '#B26A00', // mel escuro
          secondary: '#5D4037', // madeira
          accent: '#FFC107', // âmbar
          success: '#558B2F', // verde folha
          warning: '#EF6C00',
          error: '#C62828',
          info: '#6D4C41',
        },
      },
      // usado no menu lateral (fundo madeira, destaque âmbar)
      melEscuro: {
        dark: true,
        colors: {
          background: '#2A1C14',
          surface: '#3B2A20',
          primary: '#FFC107',
          secondary: '#FFE9A8',
        },
      },
    },
  },
  defaults: {
    VTextField: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VTextarea: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VSelect: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VAutocomplete: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VCard: { rounded: 'lg' },
    VBtn: { rounded: 'lg' },
    VChip: { rounded: 'lg' },
  },
})
