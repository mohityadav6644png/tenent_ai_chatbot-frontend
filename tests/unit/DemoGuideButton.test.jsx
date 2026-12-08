import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DemoGuideButton } from '../../src/shared/components/DemoGuideButton.jsx';

describe('DemoGuideButton', () => {
  it('opens the interactive demo guide modal with walkthrough steps', () => {
    render(<DemoGuideButton />);

    fireEvent.click(screen.getByRole('button', { name: 'How to test' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Interactive Demo Guide')).toBeInTheDocument();
    expect(screen.getByText('1. Ask the AI Chatbot')).toBeInTheDocument();
    expect(screen.getByText('3. Scheduled Reports & Team (Company Admin)')).toBeInTheDocument();
    expect(screen.queryByText('4. Platform Console (Platform Admin)')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
