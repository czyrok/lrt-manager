const plugin = require('tailwindcss/plugin');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    colors: {
      'red-a': '#e68b8a',
      'red-b': '#dc5c5b',
      'red-c': '#d22e2d',
      'red-d': '#a42423',
      'red-e': '#751919',
      'white-1': '#ffffff',
      'white-2': '#efefef',
      'white-3': '#d2d8dc',
      'white-4': '#cbd0d3',
      'black-1': '#000000',
      'black-2': '#39393b',
      'black-3': '#5a5a5d',
      'black-4': '#7c7c82',
    },
  },
  plugins: [
    plugin(function ({ addVariant }) {
      addVariant('active', ['&:active', '&:not(:hover).active'])
    })
  ]
}

