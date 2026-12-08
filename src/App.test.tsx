import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { App } from './App';
import { GameProvider } from './state/GameProvider';

beforeEach(() => localStorage.clear());

it('keeps one main panel and acknowledges Press Start without adding another panel', async () => {
  const user = userEvent.setup();
  render(<GameProvider><App /></GameProvider>);
  expect(screen.getByRole('heading', { level: 1, name: 'CareerQuest' })).toBeVisible();
  expect(screen.queryByText('Your adventure starts here')).not.toBeInTheDocument();
  expect(screen.queryByText('LEARN · BUILD · LEVEL UP')).not.toBeInTheDocument();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Sound' })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Display settings' })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Press Start' })).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('status')).toHaveTextContent('Mission selection is coming next.');
  expect(screen.getByRole('button', { name: 'Press Start' })).toHaveFocus();
});

it('provides a muted-by-default sound preference toggle in the HUD', async () => {
  const user = userEvent.setup();
  render(<GameProvider><App /></GameProvider>);
  const sound = screen.getByRole('button', { name: 'Sound' });
  expect(sound).toHaveAttribute('aria-pressed', 'false');
  await user.click(sound);
  expect(sound).toHaveAttribute('aria-pressed', 'true');
  await user.click(sound);
  expect(sound).toHaveAttribute('aria-pressed', 'false');
});

it('opens a labeled settings dialog and restores focus on close or Escape cancellation', async () => {
  const user = userEvent.setup();
  render(<GameProvider><App /></GameProvider>);
  const trigger = screen.getByRole('button', { name: 'Display settings' });
  expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await user.click(trigger);
  expect(screen.getByRole('dialog', { name: 'Display settings' })).toBeVisible();
  const closeButton = screen.getByRole('button', { name: 'Close display settings' });
  expect(closeButton).toHaveFocus();
  await user.tab({ shift: true });
  expect(screen.getByRole('checkbox', { name: 'Animated background' })).toHaveFocus();
  await user.tab();
  expect(closeButton).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Close display settings' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
  await user.keyboard('{Enter}');
  fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

it('keeps the saved Animated background choice when the dialog closes and after remount', async () => {
  const user = userEvent.setup();
  const { container, unmount } = render(<GameProvider><App /></GameProvider>);
  await user.click(screen.getByRole('button', { name: 'Display settings' }));
  const setting = screen.getByRole('checkbox', { name: 'Animated background' });
  expect(setting).toBeChecked();
  await user.click(setting);
  expect(setting).not.toBeChecked();
  expect(container.querySelector('.game-background')).toHaveAttribute('data-motion', 'static');
  container.querySelectorAll('[data-title-animated]').forEach((node) => expect(node).toHaveStyle({ animationName: 'none' }));
  await user.click(screen.getByRole('button', { name: 'Close display settings' }));
  unmount();
  render(<GameProvider><App /></GameProvider>);
  await user.click(screen.getByRole('button', { name: 'Display settings' }));
  expect(screen.getByRole('checkbox', { name: 'Animated background' })).not.toBeChecked();
});
