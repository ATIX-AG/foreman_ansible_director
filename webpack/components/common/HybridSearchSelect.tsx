import React, { ReactElement } from 'react';
import {
  Button,
  Label,
  MenuToggle,
  MenuToggleElement,
  Select,
  SelectList,
  SelectOption,
  SelectOptionProps,
  Spinner,
  TextInputGroup,
  TextInputGroupMain,
  TextInputGroupUtilities,
} from '@patternfly/react-core';
import TimesIcon from '@patternfly/react-icons/dist/esm/icons/times-icon';
import { translate as _ } from 'foremanReact/common/I18n';
import { sprintf as __ } from 'foremanReact/common/I18n';
import { useHybridSearch, UseHybridSearchProps } from '../../helpers/hooks/useHybridSearch';

export interface HybridSearchSelectProps<TEntity> {
  useHybridSearchProps: Omit<UseHybridSearchProps<TEntity, SelectOptionProps>, 'search'>;
  placeholder?: string;
  selectedValue: number | string | null;
  onChange: (value: number | string | null, label: string) => void;
  maxMenuHeight?: string;
}

const NO_RESULTS = 'no_results';
const OVERFLOW_ID = 'overflow';

const wrappingOptionStyle: React.CSSProperties = {
  whiteSpace: 'normal',
  overflowWrap: 'anywhere',
};

const optionLabel = (option: SelectOptionProps): string => String(option.children ?? '');

export const HybridSearchSelect = <TEntity,>({
  useHybridSearchProps,
  placeholder = _('Select'),
  selectedValue,
  onChange,
  maxMenuHeight = '25vh',
}: HybridSearchSelectProps<TEntity>): ReactElement => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState<string>('');
  const textInputRef = React.useRef<HTMLInputElement>(null);

  const hybridSearchProps = {
    ...useHybridSearchProps,
    search: inputValue,
  } as UseHybridSearchProps<TEntity, SelectOptionProps>;

  const {
    status,
    options: searchOptions,
    overflow,
    overflowCount,
    effectiveCacheSize,
    total,
    triggerApiSearch,
  } = useHybridSearch<TEntity, SelectOptionProps>(hybridSearchProps);

  const onToggleClick = (): void => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      textInputRef.current?.focus();
    }
  };

  const onInputClick = (): void => {
    if (!isOpen) {
      setIsOpen(true);
    } else if (!inputValue) {
      setIsOpen(false);
    }
  };

  const onClearButtonClick = (): void => {
    onChange(null, '');
    setInputValue('');
    textInputRef.current?.focus();
  };

  React.useEffect(() => {
    if (selectedValue == null || isOpen) return;
    const matched = searchOptions.find(
      o => String(o.value) === String(selectedValue)
    );
    if (matched) {
      setInputValue(optionLabel(matched));
    }
  }, [selectedValue, searchOptions, isOpen]);

  const onSelect = (
    _event: React.MouseEvent<Element, MouseEvent> | undefined,
    value: string | number | undefined
  ): void => {
    if (value === undefined || value === NO_RESULTS || value === OVERFLOW_ID) return;
    const option = searchOptions.find(o => o.value === value);
    if (!option) return;

    const label = optionLabel(option);
    setInputValue(label);
    onChange(value, label);
    setIsOpen(false);
  };

  let renderOptions: SelectOptionProps[] = [...searchOptions];

  if (searchOptions.length === 0 && status === 'RESOLVED') {
    renderOptions = [
      {
        isAriaDisabled: true,
        children: (
          <span style={wrappingOptionStyle}>
            {__('No results found for "%(inputValue)s"', { inputValue })}
          </span>
        ),
        value: NO_RESULTS,
      },
    ];
  }

  if (overflow) {
    renderOptions = [
      ...renderOptions,
      {
        isAriaDisabled: true,
        children: (
          <span style={wrappingOptionStyle}>
            {__(
              '%(overflowCount)s results are hidden due to the search cache size limit (%(effectiveCacheSize)s). Increase this limit in the settings or refine your search.',
              {
                overflowCount,
                effectiveCacheSize,
              }
            )}
          </span>
        ),
        value: OVERFLOW_ID,
      },
    ];
  }

  const toggle = (toggleRef: React.Ref<MenuToggleElement>): ReactElement => (
    <MenuToggle
      ref={toggleRef}
      variant="typeahead"
      aria-label={_('Typeahead select')}
      onClick={onToggleClick}
      isExpanded={isOpen}
      isFullWidth
      isDisabled={status === 'PENDING'}
      badge={
        status === 'PENDING' && (
          <Spinner style={{ margin: 'auto' }} isInline size="md" aria-label={_('API loading')} />
        )
      }
    >
      <TextInputGroup
        isPlain
        onKeyDown={event => {
          if (event.key === 'Enter' && inputValue && status !== 'PENDING') {
            triggerApiSearch();
          }
        }}
      >
        <TextInputGroupMain
          value={inputValue}
          onClick={onInputClick}
          onChange={(_event, value) => setInputValue(value)}
          id="typeahead-select-input"
          autoComplete="off"
          innerRef={textInputRef}
          placeholder={placeholder}
          role="combobox"
          isExpanded={isOpen}
          aria-controls="select-typeahead-listbox"
        />
        <TextInputGroupUtilities
          {...(!inputValue && status !== 'RESOLVED' ? { style: { display: 'none' } } : {})}
        >
          <Button
            variant="plain"
            onClick={onClearButtonClick}
            aria-label={_('Clear input value')}
            {...(!inputValue ? { style: { display: 'none' } } : {})}
          >
            <TimesIcon aria-hidden />
          </Button>
          {status === 'RESOLVED' && (
            <Label variant="outline" isCompact>
              {overflow
                ? `${effectiveCacheSize} / ${total}`
                : `${searchOptions.length} / ${total}`}
            </Label>
          )}
        </TextInputGroupUtilities>
      </TextInputGroup>
    </MenuToggle>
  );

  return (
    <Select
      id="typeahead-select"
      isOpen={isOpen}
      selected={selectedValue ?? null}
      onSelect={onSelect}
      onOpenChange={setIsOpen}
      toggle={toggle}
      isScrollable
      maxMenuHeight={maxMenuHeight}
      popperProps={{ maxWidth: 'trigger' }}
    >
      <SelectList id="select-typeahead-listbox">
        {renderOptions.map(option => (
          <SelectOption
            key={option.value || option.children}
            className={option.className}
            {...option}
          />
        ))}
      </SelectList>
    </Select>
  );
};
