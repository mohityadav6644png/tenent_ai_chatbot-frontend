import { useState } from 'react';
import { Modal } from './Modal.jsx';

const GUIDE_STEPS = [
  {
    title: '1. Ask the AI Chatbot',
    detail: 'Click a sample prompt or type your own question. Try follow-ups like "Break that down by region" or cross-file questions across Sales Orders and Warehouse Stock.',
  },
  {
    title: '2. Manage Data & Connections (Company Admin)',
    detail: 'Open Company Data to inspect pre-seeded CSV datasets, view active SKU File Connections, or upload a new CSV file to test ingestion.',
  },
  {
    title: '3. Scheduled Reports & Team (Company Admin)',
    detail: 'Visit Reports to pause or resume automated analytics reports, and Users to review team members and pending invites.',
  },
  {
    title: '4. Platform Console (Platform Admin)',
    detail: 'Sign out and click Platform Admin on the login page to inspect multi-tenant usage, System Health diagnostics, and Audit Logs.',
  },
];

export function DemoGuideButton({ className = '' }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={`demo-guide-trigger ${className}`.trim()}
        onClick={() => setOpen(true)}
      >
        How to test
      </button>
      {open && (
        <Modal title="Interactive Demo Guide" onClose={() => setOpen(false)}>
          <div className="demo-guide-modal">
            <p className="demo-guide-modal__intro">
              Explore all roles end-to-end using the pre-seeded <strong>Acme Traders</strong> workspace.
            </p>
            <ol className="demo-guide-modal__steps">
              {GUIDE_STEPS.map((step) => (
                <li key={step.title}>
                  <strong>{step.title}</strong>
                  <p>{step.detail}</p>
                </li>
              ))}
            </ol>
            <p className="demo-guide-modal__note">
              Sandbox protections: pre-seeded demo files, demo accounts, and the demo organization cannot be deleted or suspended, and chat requests are rate-limited.
            </p>
          </div>
        </Modal>
      )}
    </>
  );
}
