import React, { ReactElement } from 'react';

import { ContentResolutionNodeType } from '../../../types/AnsibleContentAssignmentTypes';
import { AnsibleContentAssignmentWrapper } from './AnsibleContentAssignmentWrapper';
import { AnsibleContentSource } from '../../../types/AnsibleContentTypes';
import { AssignmentContextWrapper } from './AssignmentContext';
import { AlertModalProvider } from '../Alerts/AlertContext';
import { Permitted } from '../Permitted';
import { AdPermissions } from '../../../constants/foremanAnsibleDirectorPermissions';

interface AnsibleContentAssignmentWrapperWrapperProps {
  dataInterface: 'api' | 'dom';
  crnId: number | null;
  crnType: ContentResolutionNodeType;
  crnName: string | null;
  contentSource: AnsibleContentSource | null;
}

export const AnsibleContentAssignmentMain = ({
  dataInterface,
  crnType,
  crnId,
  crnName,
}: AnsibleContentAssignmentWrapperWrapperProps): ReactElement => {

  return (
    <AlertModalProvider>
      <AssignmentContextWrapper
        dataInterface={dataInterface}
        crnType={crnType}
        crnName={crnName}
        crnId={crnId}
      >
        <Permitted
          requiredPermissions={[AdPermissions.assignments.view]}
        >
          <AnsibleContentAssignmentWrapper />
        </Permitted>
      </AssignmentContextWrapper>
    </AlertModalProvider>
  );
};
