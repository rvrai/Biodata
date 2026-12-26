/** Show the correct value immediately; section entrance handles motion. */
export default function CountUp({value,suffix=''}) {
  return <span>{value ?? 0}{suffix}</span>;
}
