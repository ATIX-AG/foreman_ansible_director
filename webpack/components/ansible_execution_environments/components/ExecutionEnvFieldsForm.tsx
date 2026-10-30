import React, { ReactElement } from 'react';
import { Form, FormGroup, Popover, TextInput } from '@patternfly/react-core';
import styles from '@patternfly/react-styles/css/components/Form/form';
import HelpIcon from '@patternfly/react-icons/dist/esm/icons/help-icon';

import { translate as _ } from 'foremanReact/common/I18n';

import { ExecutionEnvironmentDraft } from '../../../types/AnsibleExecutionEnvTypes';
import { TextInputEditable } from './components/TextInputEditable';
import { ExecutionEnvField } from './executionEnvCardConfig';
import { pfValidationState } from '../../../types/common';

const fieldValidation = (
  value: string | null,
  isEditable: boolean
): pfValidationState => {
  if (!isEditable) {
    return 'default';
  }

  return value === null || value === '' ? 'error' : 'success';
};

export const isDraftValid = (
  draft: ExecutionEnvironmentDraft,
  editableFields: readonly ExecutionEnvField[]
): boolean =>
  editableFields.every(
    field => draft[field] !== null && draft[field] !== ''
  );

interface ExecutionEnvNameFieldProps {
  isEditable: boolean;
  name: string;
  onChange: (name: string) => void;
}

export const ExecutionEnvNameField = ({
  isEditable,
  name,
  onChange,
}: ExecutionEnvNameFieldProps): ReactElement => {
  const [validation, setValidation] = React.useState<pfValidationState>('default');

  const onNameChange = (_event: React.FormEvent<HTMLInputElement>, value: string): void => {
    const v = fieldValidation(value, isEditable);
    setValidation(v);
    onChange(value);
  };

  return (
    <TextInput
      validated={validation}
      value={name}
      onChange={onNameChange}
      readOnlyVariant={isEditable ? undefined : 'plain'}
      aria-label={_('Execution Environment Name')}
      placeholder={_('Execution Environment Name')}
    />
  );
};

const ansibleVersionHelp: ReactElement = (
  <Popover
    headerContent={<div>ansible-core version</div>}
    bodyContent={
      <div>
        {_(
          'The ansible-core version for this Execution Environment.\n' +
            'As ansible-core is installed from PyPi, the version must match one of '
        )}
        <a
          href="https://pypi.org/project/ansible-core/#history"
          target="_blank"
          rel="noreferrer"
        >
          {_('the available releases.')}
        </a>
      </div>
    }
  >
    <button
      type="button"
      aria-label={_('More info for ansible version field')}
      onClick={e => e.preventDefault()}
      className={styles.formGroupLabelHelp}
    >
      <HelpIcon />
    </button>
  </Popover>
);

interface ExecutionEnvFieldsFormProps {
  editableFields: readonly ExecutionEnvField[];
  isEditing: boolean;
  draft: ExecutionEnvironmentDraft;
  onChange: (patch: Partial<ExecutionEnvironmentDraft>) => void;
}

export const ExecutionEnvFieldsForm = ({
  editableFields,
  isEditing,
  draft,
  onChange,
}: ExecutionEnvFieldsFormProps): React.ReactElement => {
  const isFieldEditable = (field: ExecutionEnvField): boolean =>
    isEditing && editableFields.includes(field);

  const imageUrlEditable = isFieldEditable('container_image_url');
  const ansibleVersionEditable = isFieldEditable('ansible_version');

  const [containerImageUrlValidation, setContainerImageUrlValidation] = React.useState<pfValidationState>(
    draft.container_image_url === '' ? 'default' : fieldValidation(draft.container_image_url, isFieldEditable('container_image_url'))
  );
  const [ansibleVersionValidation, setAnsibleVersionValidation] = React.useState<pfValidationState>(
    draft.ansible_version === '' ? 'default' : fieldValidation(draft.ansible_version, isFieldEditable('ansible_version'))
  );

  const onContainerImageUrlChange = (_event: React.FormEvent<HTMLInputElement>, value: string): void => {
    const v = fieldValidation(value, imageUrlEditable);
    setContainerImageUrlValidation(v);
    onChange({ container_image_url: value });
  };

  const onAnsibleVersionChange = (_event: React.FormEvent<HTMLInputElement>, value: string): void => {
    const v = fieldValidation(value, ansibleVersionEditable);
    setAnsibleVersionValidation(v);
    onChange({ ansible_version: value });
  };

  return (
    <Form isHorizontal>
      <FormGroup label={_('Container image URL')} isRequired={imageUrlEditable}>
        <TextInputEditable
          validated={containerImageUrlValidation}
          isEditable={imageUrlEditable}
          value={draft.container_image_url}
          setValue={onContainerImageUrlChange}
        />
      </FormGroup>
      <FormGroup
        label={_('Ansible version')}
        isRequired={ansibleVersionEditable}
        labelIcon={
          editableFields.includes('ansible_version')
            ? ansibleVersionHelp
            : undefined
        }
      >
        <TextInputEditable
          validated={ansibleVersionValidation}
          isEditable={ansibleVersionEditable}
          value={draft.ansible_version ?? _('Unknown')}
          setValue={onAnsibleVersionChange}
        />
      </FormGroup>
    </Form>
  );
};
