import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createPoll } from '../pollSlice836';
import { PlusCircle } from 'lucide-react';

const PollCreator = () => {
  const dispatch = useDispatch();
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);

  const [error, setError] = useState('');

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    const trimmedQuestion = question.trim();
    const trimmedOptions = options.map(opt => opt.trim());
    if (!trimmedQuestion) {
      setError('Please enter a question.');
      return;
    }
    if (trimmedOptions.some(opt => !opt)) {
      setError('Please fill in all 4 options.');
      return;
    }
    if (new Set(trimmedOptions.map(opt => opt.toLowerCase())).size < trimmedOptions.length) {
      setError('Options must all be different.');
      return;
    }
    setError('');

    dispatch(createPoll({
      question: trimmedQuestion,
      options: trimmedOptions,
      category: 'General'
    }));

    // Reset form
    setQuestion('');
    setOptions(['', '', '', '']);
  };

  return (
    <div className="creator-section glass-panel">
      <h2>Create New Poll</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="poll-question">Poll Question</label>
          <input
            id="poll-question"
            maxLength={140}
            type="text"
            className="form-input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., Best course this semester?"
          />
        </div>
        
        <div className="form-group">
          <div className="form-label" id="options-label">Options (Must provide exactly 4)</div>
          <div role="group" aria-labelledby="options-label" style={{ display: 'grid', gap: '10px' }}>
            {options.map((opt, index) => (
              <input
                key={index}
                aria-label={`Option ${index + 1}`}
                maxLength={60}
                type="text"
                className="form-input"
                value={opt}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                placeholder={`Option ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {error && <p role="alert" className="form-error">{error}</p>}

        <button type="submit" className="btn btn-primary">
          <PlusCircle size={20} /> Deploy Poll
        </button>
      </form>
    </div>
  );
};

export default PollCreator;
