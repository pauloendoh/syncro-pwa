export const zIndexes = {
  navbarFooter: 10,
  loadingPageOverlay: 1001,
  notification: 9999,
  mobileHeader: 100,
  // sticky table headers (e.g. /my-interests): above page content, below desktopHeader
  stickyTableHeader: 101,
  // above page content (e.g. sticky table headers) and below Mantine modals (200)
  desktopHeader: 150,
} as const
