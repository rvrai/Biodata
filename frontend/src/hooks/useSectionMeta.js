import { useEffect, useState } from 'react';

/**
 * Scroll-spy ViewModel: tracks which section is in view. The page's canonical
 * title and description stay stable because fragments are not separate pages.
 *
 * @param {string[]} sectionIds - DOM ids to observe, in order
 * @returns {string} the active section id
 */
export default function useSectionMeta(sectionIds) {
  const [activeId, setActiveId] = useState(sectionIds[0] || 'hero');
  const idsKey = sectionIds.join(',');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );
    const entranceObserver = new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.dataset.entered='true';entranceObserver.unobserve(entry.target);
      }
    },{rootMargin:'0px',threshold:0.05});
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {observer.observe(el);if(id!=='hero')entranceObserver.observe(el);}
    });
    return () => {observer.disconnect();entranceObserver.disconnect();};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);


  return activeId;
}
