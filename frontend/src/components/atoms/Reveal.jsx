/** Static content remains available to keyboard, assistive technology and
 * crawlers; the containing section owns the lightweight entrance motion. */
export default function Reveal({children,delay,y,once,whileHover,...props}){
  return <div {...props}>{children}</div>;
}
