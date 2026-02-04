import type { Preview } from '@storybook/react';
import { setupMockLookAwryApi } from '../src/storybook/mocks/lookAwryMock';
import '../src/renderer/styles/global.css';

// Initialize the mock API before any stories render
setupMockLookAwryApi();

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: 'dark',
      values: [
        { name: 'dark', value: '#1a1a1a' },
        { name: 'light', value: '#ffffff' },
      ],
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
