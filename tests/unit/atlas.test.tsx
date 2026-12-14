import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Atlas from '../../src/sections/Atlas/Atlas';

const node = (name: RegExp) => screen.getByRole('button', { name });
const nodeEl = (id: string) => document.querySelector<SVGGElement>(`.atlas__node[data-id="${id}"]`)!;
const status = () => screen.getAllByRole('status').find((el) => el.classList.contains('visually-hidden'))!;

describe('Atlas', () => {
  it('draws every sample entity and relationship', () => {
    render(<Atlas />);
    expect(document.querySelectorAll('.atlas__node')).toHaveLength(19);
    expect(document.querySelectorAll('.ribbon')).toHaveLength(26);
    expect(screen.getByText('Sample data, not a real organization')).toBeInTheDocument();
  });

  it('filters relationship types with toggle buttons', async () => {
    const user = userEvent.setup();
    render(<Atlas />);
    const owns = screen.getByRole('button', { name: 'owns' });
    expect(owns).toHaveAttribute('aria-pressed', 'true');
    await user.click(owns);
    expect(owns).toHaveAttribute('aria-pressed', 'false');
    expect(document.querySelectorAll('.ribbon--owns')).toHaveLength(0);
    expect(document.querySelectorAll('.ribbon')).toHaveLength(16);
    expect(status()).toHaveTextContent('Showing reports to, supplies, documents relationships.');
  });

  it('finds entities by name, category and tag', async () => {
    const user = userEvent.setup();
    render(<Atlas />);
    const search = screen.getByLabelText('Find an entity');
    await user.type(search, 'sensor');
    expect(document.querySelectorAll('.atlas__node.is-match')).toHaveLength(2);
    expect(status()).toHaveTextContent('2 entities match.');
    await user.clear(search);
    await user.type(search, 'Governance');
    expect(nodeEl('d3')).toHaveClass('is-match');
    await user.clear(search);
    await user.type(search, 'buyer');
    expect(status()).toHaveTextContent('1 entity match.');
    await user.clear(search);
    await user.type(search, 'zzz');
    expect(status()).toHaveTextContent('No entities match.');
  });

  it('pins a shape on click, lists its relationships and fades the rest', async () => {
    const user = userEvent.setup();
    render(<Atlas />);
    await user.click(node(/^Procurement, department/));
    const panel = screen.getByRole('complementary');
    expect(within(panel).getByRole('heading', { name: 'Procurement' })).toBeInTheDocument();
    expect(within(panel).getByText('5 relationships')).toBeInTheDocument();
    expect(within(panel).getByText('Larkspur Group owns Procurement')).toBeInTheDocument();
    expect(nodeEl('d1')).toHaveClass('is-selected');
    await user.unhover(nodeEl('d1'));
    fireEvent.blur(nodeEl('d1'));
    expect(nodeEl('d3')).toHaveClass('is-faded');
    expect(nodeEl('p1')).toHaveClass('is-lit');
    expect(status()).toHaveTextContent('Pinned Procurement, department. 5 relationships listed.');
  });

  it('opens a connected entity from the panel', async () => {
    const user = userEvent.setup();
    render(<Atlas />);
    await user.click(node(/^Procurement, department/));
    await user.click(screen.getByRole('button', { name: 'Open Nadia K.' }));
    expect(within(screen.getByRole('complementary')).getByRole('heading', { name: 'Nadia K.' })).toBeInTheDocument();
    expect(nodeEl('p1')).toHaveFocus();
  });

  it('supports Enter to pin, Escape to unpin and arrows to move to a connected shape', async () => {
    const user = userEvent.setup();
    render(<Atlas />);
    nodeEl('o1').focus();
    await user.keyboard('{Enter}');
    expect(nodeEl('o1')).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard('{Escape}');
    expect(nodeEl('o1')).toHaveAttribute('aria-pressed', 'false');
    expect(status()).toHaveTextContent('Selection cleared.');
    // Larkspur Group: Procurement is up and to the left, Customer Support is below.
    await user.keyboard('{ArrowDown}');
    expect(nodeEl('d5')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(nodeEl('p5')).toHaveFocus();
  });

  it('moves between shapes with Tab', async () => {
    const user = userEvent.setup();
    render(<Atlas />);
    nodeEl('o1').focus();
    await user.tab();
    expect(nodeEl('d1')).toHaveFocus();
  });

  it('shows the same data as a table and resets the view', async () => {
    const user = userEvent.setup();
    render(<Atlas />);
    const toggle = screen.getByRole('button', { name: 'Show as list' });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(28);
    expect(within(table).getByText('None recorded yet')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'supplies' }));
    expect(within(table).getAllByRole('row')).toHaveLength(24);
    await user.type(screen.getByLabelText('Find an entity'), 'legal');
    await user.click(screen.getByRole('button', { name: 'Reset view' }));
    expect(screen.getByLabelText('Find an entity')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'supplies' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(table).getAllByRole('row')).toHaveLength(28);
  });
});
