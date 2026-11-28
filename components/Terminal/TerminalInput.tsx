import { forwardRef } from 'react';
import styles from '@/styles/Terminal.module.css';

interface TerminalInputProps {
  value: string;
  suggestions: string[];
  selectedSuggestionIndex: number;
  onChange: (value: string) => void;
  onSubmit: (input: string) => void;
  onHistoryNavigate: (direction: 'up' | 'down') => void;
  onSuggestionNavigate: (direction: 'up' | 'down') => void;
  onAcceptSuggestion: (suggestion: string) => void;
  onDismissSuggestions: () => void;
  onClear: () => void;
  onCancel: () => void;
}

const TerminalInput = forwardRef<HTMLInputElement, TerminalInputProps>(
  ({ value, suggestions, selectedSuggestionIndex, onChange, onSubmit, onHistoryNavigate, onSuggestionNavigate, onAcceptSuggestion, onDismissSuggestions, onClear, onCancel }, ref) => {
    const hasSuggestions = suggestions.length > 0;
    const selectedSuggestion = suggestions[selectedSuggestionIndex] ?? '';
    const ghostSuffix = selectedSuggestion.toLocaleLowerCase().startsWith(value.toLocaleLowerCase())
      ? selectedSuggestion.slice(value.length)
      : '';

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        onSubmit(value);
      } else if (event.key === 'Tab') {
        if (hasSuggestions) {
          event.preventDefault();
          onAcceptSuggestion(selectedSuggestion);
        }
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        if (hasSuggestions) {
          event.preventDefault();
          onSuggestionNavigate(event.key === 'ArrowUp' ? 'up' : 'down');
        } else {
          event.preventDefault();
          onHistoryNavigate(event.key === 'ArrowUp' ? 'up' : 'down');
        }
      } else if (event.key === 'Escape') {
        if (hasSuggestions) {
          event.preventDefault();
          onDismissSuggestions();
        }
      } else if (event.key === 'c' && event.ctrlKey) {
        event.preventDefault();
        onCancel();
      } else if (event.key === 'l' && event.ctrlKey) {
        event.preventDefault();
        onClear();
      }
    };

    return (
      <div className={styles.inputWrapper}>
        <label className={styles.prompt} htmlFor="portfolio-terminal-input">shantanu@portfolio:~$</label>
        <div className={styles.inputDock}>
          <span className={styles.ghostText} aria-hidden="true"><span className={styles.ghostTyped}>{value}</span>{ghostSuffix}</span>
          <input
            ref={ref}
            id="portfolio-terminal-input"
            type="text"
            className={styles.input}
            placeholder="Type a command..."
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={hasSuggestions}
            aria-controls="portfolio-terminal-suggestions"
            aria-activedescendant={hasSuggestions ? 'terminal-suggestion-' + selectedSuggestionIndex : undefined}
          />
          {hasSuggestions && (
            <div className={styles.suggestionList} id="portfolio-terminal-suggestions" role="listbox" aria-label="Terminal completions">
              {suggestions.map((suggestion, index) => (
                <button
                  type="button"
                  role="option"
                  aria-selected={index === selectedSuggestionIndex}
                  id={'terminal-suggestion-' + index}
                  className={`${styles.suggestion} ${index === selectedSuggestionIndex ? styles.suggestionSelected : ''}`}
                  key={suggestion + '-' + index}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onAcceptSuggestion(suggestion)}
                >
                  <code>{suggestion.slice(0, value.length)}</code><span>{suggestion.slice(value.length)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  },
);

TerminalInput.displayName = 'TerminalInput';

export default TerminalInput;
