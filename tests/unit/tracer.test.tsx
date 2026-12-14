import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PathTracer from '../../src/sections/Trace/PathTracer';

const summary = () => screen.getByRole('status');

describe('PathTracer', () => {
  it('shows the sample route on first render', () => {
    render(<PathTracer />);
    expect(summary()).toHaveTextContent('3 hops from Nadia K. to Route Planner.');
    const hops = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(hops.map((li) => li.textContent)).toEqual([
      'Hop 1Nadia K. reports to Procurement',
      'Hop 2Procurement supplies Field Sensor Kit',
      'Hop 3Field Sensor Kit supplies Route Planner',
    ]);
    expect(document.querySelectorAll('.tracer__hop')).toHaveLength(3);
  });

  it('traces a new pair chosen with the keyboard-friendly selects', async () => {
    const user = userEvent.setup();
    render(<PathTracer />);
    await user.selectOptions(screen.getByLabelText('From'), 'p4');
    await user.selectOptions(screen.getByLabelText('To'), 'd4');
    expect(summary()).toHaveTextContent('1 hop from Ben O. to Finance.');
  });

  it('says when there is no connection', async () => {
    const user = userEvent.setup();
    render(<PathTracer />);
    await user.selectOptions(screen.getByLabelText('From'), 'doc5');
    expect(summary()).toHaveTextContent('No connection found between Travel Policy Draft and Route Planner.');
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('finds no path once the needed relationship types are switched off', async () => {
    const user = userEvent.setup();
    render(<PathTracer />);
    for (const name of ['owns', 'reports to', 'supplies']) await user.click(screen.getByRole('checkbox', { name }));
    expect(summary()).toHaveTextContent('No connection found');
  });

  it('handles the same entity in both fields', async () => {
    const user = userEvent.setup();
    render(<PathTracer />);
    await user.selectOptions(screen.getByLabelText('To'), 'p1');
    expect(summary()).toHaveTextContent('Both fields name Nadia K. Pick two different entities.');
  });

  it('swaps the two ends', async () => {
    const user = userEvent.setup();
    render(<PathTracer />);
    await user.click(screen.getByRole('button', { name: 'Swap' }));
    expect(summary()).toHaveTextContent('3 hops from Route Planner to Nadia K.');
  });
});
