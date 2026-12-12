import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

beforeEach(() => {
  vi.stubGlobal('matchMedia', (media: string) => ({
    media, matches: false, addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; },
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('AUTH portal requirements', () => {
  it('shows the customer phone portal with a link to staff', () => {
    render(<MemoryRouter initialEntries={['/dang-nhap']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Đăng nhập hội viên' })).toBeTruthy();
    expect(screen.getByLabelText('Số điện thoại')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Dành cho nhân viên và quản lý' })).toBeTruthy();
  });

  it('shows distinct staff credentials and the customer link', () => {
    render(<MemoryRouter initialEntries={['/noi-bo/dang-nhap']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Đăng nhập nội bộ' })).toBeTruthy();
    expect(screen.getByLabelText('Tên đăng nhập')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Dành cho hội viên' })).toBeTruthy();
  });
});
