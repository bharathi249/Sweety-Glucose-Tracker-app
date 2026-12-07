import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ReadingForm from '../components/ReadingForm';

describe('ReadingForm Validation', () => {
  it('shows required error when glucose value is empty', () => {
    const onSubmit = vi.fn();
    render(<ReadingForm onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /save reading/i }));

    expect(
      screen.getByText('Please enter a glucose value.')
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows range error when value is outside 40-600 or decimal', () => {
    const onSubmit = vi.fn();
    render(<ReadingForm onSubmit={onSubmit} />);

    const input = screen.getByLabelText(/glucose value/i);
    fireEvent.change(input, { target: { value: '35' } });
    fireEvent.click(screen.getByRole('button', { name: /save reading/i }));

    expect(
      screen.getByText('Value must be between 40 and 600 mg/dl.')
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid reading payload', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ReadingForm onSubmit={onSubmit} />);

    const input = screen.getByLabelText(/glucose value/i);
    fireEvent.change(input, { target: { value: '125' } });
    fireEvent.click(screen.getByRole('button', { name: /save reading/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].value).toBe(125);
  });
});
