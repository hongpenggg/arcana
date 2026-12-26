import { Link } from 'react-router';
import { RoomShell } from '../ui/RoomShell.js';
import { buttonClass } from '../ui/Button.js';

export default function NotFoundPage() {
  return (
    <RoomShell room="sanctuary" title="There is no page here" lede="The address may be mistyped, or the page may have moved.">
      <p className="flex flex-wrap gap-3">
        <Link to="/" className={buttonClass('primary')}>
          Go to the home page
        </Link>
        <Link to="/oracles" className={buttonClass('quiet')}>
          Browse the Oracle Library
        </Link>
      </p>
    </RoomShell>
  );
}
