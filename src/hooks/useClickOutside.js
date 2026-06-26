import { useEffect } from 'react';

/**
 * A custom hook that triggers a callback when a click is detected outside of a specified element.
 * @param {React.RefObject<HTMLElement>} ref - The ref object for the element to monitor.
 * @param {() => void} handler - The callback function to execute on an outside click.
 */
export const useClickOutside = (ref, handler) => {
  useEffect(
    () => {
      const listener = (event) => {
        // Do nothing if clicking ref's element or descendent elements
        if (!ref.current || ref.current.contains(event.target)) {
          return;
        }
        handler(event);
      };

      // Using 'mousedown' is often better than 'click' to prevent issues where
      // the user clicks inside, drags outside, and releases, which would still
      // trigger a 'click' on the initial element.
      document.addEventListener('mousedown', listener);
      document.addEventListener('touchstart', listener);

      // Cleanup function to remove the event listeners when the component unmounts
      return () => {
        document.removeEventListener('mousedown', listener);
        document.removeEventListener('touchstart', listener);
      };
    },
    // We pass ref and handler in the dependency array so that the effect is
    // re-created if they change, which is a best practice.
    [ref, handler]
  );
};
