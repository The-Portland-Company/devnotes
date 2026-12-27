import type { CSSProperties } from 'react';

/** Inline styles shared by the panel's tabs. */

export const panelHeadingStyle: CSSProperties = {
  margin: '0 0 6px',
  fontSize: 15,
  fontWeight: 600,
  lineHeight: 1.4,
  color: '#111827',
};

export const panelTextStyle: CSSProperties = {
  margin: '0 0 12px',
  fontSize: 14,
  lineHeight: 1.55,
  color: '#4b5563',
};

export const panelButtonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  minHeight: 40,
  padding: '8px 14px',
  boxSizing: 'border-box',
  border: '1px solid #d1d5db',
  borderRadius: 8,
  background: '#ffffff',
  color: '#1f2937',
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
};

export const panelPrimaryButtonStyle: CSSProperties = {
  ...panelButtonStyle,
  border: '1px solid #1d4ed8',
  background: '#1d4ed8',
  color: '#ffffff',
};
