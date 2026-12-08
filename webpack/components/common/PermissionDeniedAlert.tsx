import React, { ReactElement } from 'react';
import { Alert } from '@patternfly/react-core';
import { translate as _ } from 'foremanReact/common/I18n';

interface PermissionDeniedAlertProps {
  requiredPermissions: string[];
}

export const PermissionDeniedAlert = ({
  requiredPermissions,
}: PermissionDeniedAlertProps): ReactElement => {
  return (
    <Alert
      title={_('Permission missing')}
      variant="warning"
      isInline
    >
      <>
        <span>
          {_('Please request the required permissions listed below from a Foreman administrator:')}
          {requiredPermissions.map(permission => (
            <li key={permission}>
              <strong>{permission}</strong>
            </li>
          ))}
        </span>
      </>
    </Alert>
  );
};
