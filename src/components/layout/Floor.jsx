import { floorById, floorDomId } from '../../data/floors';

// One floor of the descent. Its label lives in the anchored FloorAnchor.
export default function Floor({ id, children }) {
  const f = floorById[id];
  return (
    <div className="floor" id={floorDomId(id)} data-floor={f.code}>
      {children}
    </div>
  );
}
