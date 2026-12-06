import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { App } from './App';
import { GameProvider } from './state/GameProvider';

it('opens and closes the title preview using only the keyboard', async () => {
  const user = userEvent.setup();
  render(<GameProvider><App /></GameProvider>);

  expect(screen.getByRole('heading', { level: 1, name: 'CareerQuest' })).toBeVisible();
  expect(screen.getByText('SOUND OFF')).toBeVisible();
  expect(screen.queryByRole('region', { name: 'Your adventure starts here' })).not.toBeInTheDocument();

  await user.tab();
  expect(screen.getByRole('button', { name: 'Preview adventure' })).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('region', { name: 'Your adventure starts here' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Close preview' })).toHaveAttribute('aria-expanded', 'true');

  await user.keyboard('{Enter}');
  expect(screen.queryByRole('region', { name: 'Your adventure starts here' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Preview adventure' })).toHaveFocus();
});
