import type { Preview } from '@storybook/angular-vite';
import '../styles/viberato.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  beforeEach: () => sessionStorage.clear(),
};

export default preview;
