import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Stop the browser restoring the old scroll position after a refresh or Back.
window.history.scrollRestoration = 'manual';

/** Starts every page at the top, including when the current page's link is clicked again. */
export default function ScrollToTop() {
  const { key } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [key]);

  return null;
}
