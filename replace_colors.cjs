const fs = require('fs');

const file = 'src/components/BodyMap.tsx';
let content = fs.readFileSync(file, 'utf8');

const replacements = {
  '#16A34A': '#EE7B12',
  '#0EA5A4': '#F5821F',
  '#DCFCE7': '#FFF1E5',
  '#D8E6DF': '#ECE7E3',
  '#123027': '#1F1F1F',
  '#4B6B5F': '#666666',
  '#EEF6F2': '#F0EDE9',
  '#0F2822': '#FFFFFF',
  '#1A3830': '#F6F3F1',
  '#E8F1EC': '#1F1F1F',
  '#8FA69D': '#9A9A9A',
  '#F0Fdf4': '#F6F3F1',
  '#BFD3C8': '#DCD6D1',
  '#23493F': '#F0EDE9',
  '#15803D': '#D66D0E', // darker orange for hover
  '#F6FAF8': '#F6F3F1'
};

for (const [oldColor, newColor] of Object.entries(replacements)) {
  // Case insensitive replace
  const regex = new RegExp(oldColor, 'gi');
  content = content.replace(regex, newColor);
}

fs.writeFileSync(file, content);
console.log('Colors replaced successfully.');
