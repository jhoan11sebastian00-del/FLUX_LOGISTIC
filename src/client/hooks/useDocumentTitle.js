import { useEffect } from 'react';

/**
 * Actualiza el título único de la pestaña del navegador y la meta description por página/sección.
 */
export function useDocumentTitle(title, description) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }
    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', description);
      }
    }
  }, [title, description]);
}
