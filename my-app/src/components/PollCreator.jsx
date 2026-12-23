import { useRef, useState } from 'react';
import { useDispatch, useStore } from 'react-redux';
import { createPoll } from '../pollSlice836';
import Sheet from './Sheet';

const QUESTION_MAX = 140;
const OPTION_MAX = 60;

// The first problem, with the fields it belongs to (0 is the question, 1 to 4 the options).
function check(question, options) {
  if (!question) return { message: 'Please enter a question.', fields: [0] };
  const empty = options.flatMap((o, i) => (o ? [] : [i + 1]));
  if (empty.length) return { message: 'Please fill in all 4 options.', fields: empty };
  const lower = options.map((o) => o.toLowerCase());
  const repeated = lower.flatMap((o, i) => (lower.indexOf(o) < i ? [i + 1] : []));
  if (repeated.length) return { message: 'Options must all be different.', fields: repeated };
  return null;
}

export default function PollCreator({ onClose, onCreated }) {
  const dispatch = useDispatch();
  const store = useStore();
  const form = useRef(null);
  const [values, setValues] = useState(['', '', '', '', '']);
  const [error, setError] = useState(null);

  const submit = (e) => {
    e.preventDefault();
    const [question, ...options] = values.map((v) => v.trim());
    const problem = check(question, options);
    setError(problem);
    if (problem) {
      form.current.querySelectorAll('input')[problem.fields[0]].focus();
      return;
    }
    dispatch(createPoll({ question, options, category: 'General' }));
    onCreated(store.getState().polls_836.polls.at(-1).id);
  };

  const field = (i, label, max) => {
    const value = values[i];
    const invalid = error?.fields.includes(i);
    const id = `poll-field-${i}`;
    return (
      <div className="field" key={i}>
        <div className="field-top">
          <label htmlFor={id}>{label}</label>
          {value.length >= max - 20 && <span className="counter" aria-live="polite">{max - value.length} left</span>}
        </div>
        <input
          id={id}
          type="text"
          autoComplete="off"
          maxLength={max}
          value={value}
          aria-invalid={invalid || undefined}
          aria-describedby={error?.fields[0] === i ? 'poll-error' : undefined}
          onChange={(e) => { setValues(values.map((v, n) => (n === i ? e.target.value : v))); setError(null); }}
        />
        {error?.fields[0] === i && <p id="poll-error" role="alert" className="form-error">{error.message}</p>}
      </div>
    );
  };

  return (
    <Sheet title="New poll" onClose={onClose}>
      <form ref={form} className="sheet-panel" onSubmit={submit} noValidate>
        {field(0, 'Poll Question', QUESTION_MAX)}
        <p className="form-hint">Exactly 4 different options. The poll stays open for 5 minutes.</p>
        {[1, 2, 3, 4].map((i) => field(i, `Option ${i}`, OPTION_MAX))}
        <button type="submit" className="btn btn-primary wide">Create poll</button>
      </form>
    </Sheet>
  );
}
