import { Check } from 'lucide-react';
import useCountUp from '../hooks/useCountUp';
import { percent, votesInWords } from '../results';

// One answer and, once results show, its bar. The bar is always there at its current
// width, so after a vote it grows from the old share to the new one.
export default function Option({ as: Tag = 'div', option, total, mine, results, ...props }) {
  const share = percent(option.votes, total);
  const shown = useCountUp(share);
  return (
    <Tag className={`option${mine ? ' mine' : ''}${results ? ' results' : ''}`} {...props}>
      <span className="option-bar" style={{ width: `${share}%` }} aria-hidden="true" />
      <span className="option-mark" aria-hidden="true">{mine && <Check className="icon" />}</span>
      <span className="option-label">
        {option.label}
        {mine && <strong className="option-mine">Your vote</strong>}
      </span>
      {results && (
        <span className="option-share">
          <strong>{shown}%</strong> <small>{votesInWords(option.votes)}</small>
        </span>
      )}
    </Tag>
  );
}
