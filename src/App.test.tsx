import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { App } from './App';
import { GameProvider } from './state/GameProvider';

beforeEach(() => localStorage.clear());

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

it('lets a player disable the background and remembers it after a remount', async () => {
  const user = userEvent.setup();
  const { container, unmount } = render(<GameProvider><App /></GameProvider>);
  await user.click(screen.getByText('Display settings'));
  const setting = screen.getByRole('checkbox', { name: 'Animated background' });
  expect(setting).toBeChecked();
  await user.click(setting);
  expect(setting).not.toBeChecked();
  expect(container.querySelector('.game-background')).toHaveAttribute('data-motion', 'static');
  unmount();

  render(<GameProvider><App /></GameProvider>);
  await user.click(screen.getByText('Display settings'));
  expect(screen.getByRole('checkbox', { name: 'Animated background' })).not.toBeChecked();
});
