import { Form, FormGroup, Tabs, Tab, TextInput, SelectOptionProps } from '@patternfly/react-core';
import React, { ReactElement } from 'react';
import { translate as _ } from 'foremanReact/common/I18n';
import { HybridSearchSelect } from '../../../common/HybridSearchSelect';
import { UseHybridSearchProps } from '../../../../helpers/hooks/useHybridSearch';
import { Identifiable } from '../../../../types/AnsibleExecutionEnvTypes';

interface ContentCredential extends Identifiable {
  name: string;
  content_type: 'cert' | 'gpg_key';
}

const contentCredentialSearchProps: Omit<
  UseHybridSearchProps<ContentCredential, SelectOptionProps>,
  'search'
> = {
  url: '/katello/api/v2/content_credentials?content_type=cert',
  debounce: true,
  localSearchFn: (items, term) =>
    items.filter(i => i.name.toLowerCase().includes(term.toLowerCase())),
  transformationFn: items =>
    items.map(cred => ({ value: cred.id, children: cred.name })),
};

export interface RegistryAuth {
  ssl_ca_certificate_id: number | null;
  ssl_client_certificate_id: number | null;
  ssl_client_key_id: number | null;
  upstream_username: string;
  upstream_password: string;
}

interface ImportModalAuthSectionProps {
  registryAuth: RegistryAuth;
  onRegistryAuthChange: (auth: RegistryAuth) => void;
}

export const ImportModalAuthSection = ({
  registryAuth,
  onRegistryAuthChange,
}: ImportModalAuthSectionProps): ReactElement => {
  const [activeTabKey, setActiveTabKey] = React.useState<string | number>(0);

  const updateRegistryAuth = (patch: Partial<RegistryAuth>): void => {
    onRegistryAuthChange({ ...registryAuth, ...patch });
  };

  return (
    <Tabs
      isFilled
      activeKey={activeTabKey}
      onSelect={(_event, eventKey) => setActiveTabKey(eventKey)}
      isBox
      aria-label={_('Container registry authentication')}
      role="region"
    >
      <Tab eventKey={0} title={_('Content credentials')}>
        <div style={{ paddingTop: 'var(--pf-v5-global--spacer--lg)' }}>

          <Form isHorizontal>
            <FormGroup label={_('SSL CA certificate')}>
              <HybridSearchSelect
                useHybridSearchProps={contentCredentialSearchProps}
                placeholder={_('Select your SSL CA certificate')}
                selectedValue={registryAuth.ssl_ca_certificate_id}
                onChange={value => updateRegistryAuth({ ssl_ca_certificate_id: value as number | null })}
              />
            </FormGroup>
            <FormGroup label={_('SSL client certificate')}>
              <HybridSearchSelect
                useHybridSearchProps={contentCredentialSearchProps}
                placeholder={_('Select your SSL client certificate')}
                selectedValue={registryAuth.ssl_client_certificate_id}
                onChange={value => updateRegistryAuth({ ssl_client_certificate_id: value as number | null })}
              />
            </FormGroup>
            <FormGroup label={_('SSL client key')}>
              <HybridSearchSelect
                useHybridSearchProps={contentCredentialSearchProps}
                placeholder={_('Select your SSL client key')}
                selectedValue={registryAuth.ssl_client_key_id}
                onChange={value => updateRegistryAuth({ ssl_client_key_id: value as number | null })}
              />
            </FormGroup>
          </Form>
        </div>
      </Tab>
      <Tab eventKey={1} title={_('Upstream authentication')}>
        <div style={{ paddingTop: 'var(--pf-v5-global--spacer--lg)' }}>

          <Form isHorizontal>
            <FormGroup label={_('Username')}>
              <TextInput
                value={registryAuth.upstream_username}
                type="text"
                id="upstream-username"
                name="upstream-username"
                autoComplete="username"
                onChange={(_event, value) => updateRegistryAuth({ upstream_username: value })}
              />
            </FormGroup>
            <FormGroup label={_('Password')}>
              <TextInput
                value={registryAuth.upstream_password}
                type="password"
                id="upstream-password"
                name="upstream-password"
                autoComplete="current-password"
                onChange={(_event, value) => updateRegistryAuth({ upstream_password: value })}
              />
            </FormGroup>
          </Form>
        </div>
      </Tab>
    </Tabs>
  );
};
