'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/** Leave the photo editor and consultation controls unobstructed on phones. */
export function useContactDockHidden() {
  const pathname = usePathname();
  const [focused, setFocused] = useState(false);
  const [working, setWorking] = useState(false);
  useEffect(() => {
    const updateFocus = () => setFocused(['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName ?? ''));
    document.addEventListener('focusin', updateFocus);
    document.addEventListener('focusout', updateFocus);
    const visible = new Set<Element>();
    setWorking(false);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setWorking(visible.size > 0);
    }, { rootMargin: '-15% 0px -15% 0px' });
    document.querySelectorAll('#colour-studio, #lighting-consultation').forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', updateFocus);
      document.removeEventListener('focusout', updateFocus);
    };
  }, [pathname]);
  return focused || working;
}
