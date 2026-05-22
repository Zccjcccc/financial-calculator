import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Layout } from './Layout';

describe('Layout', () => {
  it('renders sidebar and main content', () => {
    render(<Layout sidebar={<div>导航</div>}><div>内容</div></Layout>);
    expect(screen.getByText('导航')).toBeInTheDocument();
    expect(screen.getByText('内容')).toBeInTheDocument();
  });
});
