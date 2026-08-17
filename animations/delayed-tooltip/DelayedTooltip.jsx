// Original snippet as provided — kept as-is for reference.
// See README.md for what was missing (positioning, pointer-events, a11y,
// disabled-button hit-testing) and SKILL.md / demo.html for the complete version.

function DelayedTooltip({ label, children }) {
  const [show, setShow] = useState(false);
  const timer = useRef(null);

  const onEnter = () => { timer.current = setTimeout(() => setShow(true), 400); };
  const onLeave = () => { clearTimeout(timer.current); setShow(false); };

  return (
    <div onMouseEnter={onEnter} onMouseLeave={onLeave} style={{ position: 'relative' }}>
      {children}
      <div style={{
        opacity: show ? 1 : 0,
        transform: `translateX(-50%) scale(${show ? 1 : 0.85})`,
        transition: show ? 'opacity .15s, transform .15s' : 'opacity .1s, transform .1s',
      }}>
        {label}
      </div>
    </div>
  );
}
