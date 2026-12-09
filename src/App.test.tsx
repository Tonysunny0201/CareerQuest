import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { App } from './App';
import { GameProvider } from './state/GameProvider';

beforeEach(() => localStorage.clear());

it('shows the title banner, separate start panel and HUD scores, and accepts Enter', async () => {
  const user = userEvent.setup();
  render(<GameProvider><App /></GameProvider>);
  const banner = screen.getByRole('heading', { level: 1, name: /careerquest/i }).closest('.title-banner');
  const start = screen.getByRole('button', { name: /press start/i });
  const panel = start.closest('.title-start-panel');
  expect(banner).toBeVisible();
  expect(banner?.nextElementSibling).toBe(panel);
  expect(banner).toHaveTextContent('8-BIT ENGINEERING SIM');
  expect(banner).toHaveTextContent('Intern → Junior → Mid → Senior Developer');
  expect(panel).toHaveTextContent('Small missions. Real skills. Your next level.');
  expect(screen.getByRole('status')).toHaveTextContent('Click or press Enter');
  expect(screen.getByText('1P').parentElement).toHaveTextContent('1P 000000');
  expect(screen.getByText('TOP RANK').parentElement).toHaveTextContent('TOP RANK SENIOR DEV');
  const blocks = screen.getByText('</>').parentElement!;
  expect(blocks).toHaveAttribute('aria-hidden', 'true');
  expect(within(blocks).getByText('?')).toBeVisible();
  expect(within(blocks).getByText('XP')).toBeVisible();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Sound' })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Display settings' })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Press Start' })).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('heading', { name: 'Select difficulty' })).toHaveFocus();
  expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /advanced/i })).toBeDisabled();
});

it('starts an Intern run, opens a mission placeholder and offers Continue after remount', async () => {
  const user = userEvent.setup();
  const first = render(<GameProvider><App /></GameProvider>);
  expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /press start/i }));
  await user.click(screen.getByRole('button', { name: /beginner/i }));
  expect(screen.getByRole('heading', { name: 'Level map' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Open next mission' }));
  expect(screen.getByRole('heading', { name: 'Mission' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Level map' })).toBeVisible();
  first.unmount();

  render(<GameProvider><App /></GameProvider>);
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.getByRole('heading', { name: 'Level map' })).toBeVisible();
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
